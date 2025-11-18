"""
Firebase Service
Handles all interactions with Firebase Realtime Database
"""

import firebase_admin
from firebase_admin import credentials, db
from datetime import datetime
from typing import Dict, List, Optional
import json
import os
from .config import settings
import logging

logger = logging.getLogger(__name__)


class FirebaseService:
    """
    Service class for Firebase Realtime Database operations
    Handles data storage, retrieval, and real-time updates
    """
    
    def __init__(self):
        """Initialize Firebase Admin SDK"""
        self.initialized = False
        self.db_ref = None
        # In-memory fallback stores when Firebase is unavailable
        self._memory_readings: List[Dict] = []
        self._memory_alerts: List[Dict] = []
        self._memory_metadata: Dict = {}
        self._max_memory_items = 1000
        self._initialize()
    
    def _initialize(self):
        """Initialize Firebase connection"""
        try:
            # Check if already initialized
            if firebase_admin._apps:
                logger.info("Firebase already initialized")
                self.initialized = True
                self.db_ref = db.reference()
                return
            
            # Load credentials
            cred_path = settings.firebase_credentials_path
            
            if not os.path.exists(cred_path):
                logger.warning(f"Firebase credentials not found at {cred_path}. Using default credentials.")
                # For development, you can initialize without credentials
                # This will use GOOGLE_APPLICATION_CREDENTIALS env var if set
                try:
                    cred = credentials.ApplicationDefault()
                except Exception as e:
                    logger.error(f"Could not load default credentials: {e}")
                    # Initialize with a dummy credential for testing
                    self.initialized = False
                    return
            else:
                cred = credentials.Certificate(cred_path)
            
            # Initialize Firebase app
            firebase_admin.initialize_app(cred, {
                'databaseURL': settings.firebase_database_url
            })
            
            self.db_ref = db.reference()
            self.initialized = True
            logger.info("Firebase initialized successfully")
            
        except Exception as e:
            logger.error(f"Failed to initialize Firebase: {e}")
            self.initialized = False
    
    def is_connected(self) -> bool:
        """Check if Firebase is connected"""
        return self.initialized
    
    def store_reading(self, reading: Dict) -> bool:
        """
        Store an air quality reading in Firebase
        
        Args:
            reading: Dictionary with air quality data
        
        Returns:
            True if successful, False otherwise
        """
        if not self.initialized:
            # Fallback: keep recent readings in memory so endpoints still function
            reading_copy = reading.copy()
            timestamp = reading_copy.get('timestamp', datetime.now().isoformat())
            reading_copy.setdefault('timestamp', timestamp)
            reading_copy.setdefault('latitude', reading_copy.get('latitude', 0))
            reading_copy.setdefault('longitude', reading_copy.get('longitude', 0))
            reading_copy.setdefault('pm2_5', reading_copy.get('pm25', 0))
            reading_copy.setdefault('co2', reading_copy.get('co2', 0))
            reading_copy.setdefault('temperature', reading_copy.get('temperature', 0))
            reading_copy.setdefault('humidity', reading_copy.get('humidity', 0))
            reading_copy.setdefault('aqi', reading_copy.get('aqi', 0))
            reading_copy.setdefault('aqi_category', reading_copy.get('aqi_category', 'Unknown'))
            reading_copy.setdefault('health_advice', reading_copy.get('health_advice', ''))
            reading_copy.setdefault('uncertainty', reading_copy.get('uncertainty', 0.15))
            reading_copy.setdefault('source', reading_copy.get('source', 'satellite-simulated'))

            self._memory_readings.append(reading_copy)
            if len(self._memory_readings) > self._max_memory_items:
                # Remove oldest to prevent unbounded growth
                self._memory_readings.pop(0)
            return True
        
        try:
            # Generate unique key based on timestamp and location
            timestamp = reading.get('timestamp', datetime.now().isoformat())
            lat = reading.get('latitude', 0)
            lon = reading.get('longitude', 0)
            
            # Store in time-series format: readings/{timestamp}
            readings_ref = self.db_ref.child('readings')
            reading_data = {
                'timestamp': timestamp,
                'latitude': lat,
                'longitude': lon,
                'pm2_5': reading.get('pm25', 0),
                'co2': reading.get('co2', 0),
                'temperature': reading.get('temperature', 0),
                'humidity': reading.get('humidity', 0),
                'aqi': reading.get('aqi', 0),
                'aqi_category': reading.get('aqi_category', 'Unknown'),
                'health_advice': reading.get('health_advice', ''),
                'uncertainty': reading.get('uncertainty', 0.15),
                'source': reading.get('source', 'satellite-simulated')
            }
            
            # Push to Firebase (generates unique key)
            new_reading_ref = readings_ref.push(reading_data)
            
            # Also update "latest" for quick access
            latest_ref = self.db_ref.child('latest')
            latest_ref.set(reading_data)
            
            logger.info(f"Stored reading: {new_reading_ref.key}")
            return True
            
        except Exception as e:
            logger.error(f"Error storing reading: {e}")
            return False
    
    def get_latest_reading(self) -> Optional[Dict]:
        """
        Get the most recent reading from Firebase
        
        Returns:
            Latest reading dictionary or None
        """
        if not self.initialized:
            return self._memory_readings[-1] if self._memory_readings else None
        
        try:
            latest_ref = self.db_ref.child('latest')
            data = latest_ref.get()
            return data
        except Exception as e:
            logger.error(f"Error getting latest reading: {e}")
            return None
    
    def get_history(self, limit: int = 100) -> List[Dict]:
        """
        Get historical readings from Firebase
        
        Args:
            limit: Maximum number of records to retrieve
        
        Returns:
            List of readings (most recent first)
        """
        if not self.initialized:
            # Return newest first, slice to limit
            return list(reversed(self._memory_readings[-limit:]))
        
        try:
            readings_ref = self.db_ref.child('readings')
            # Get last N readings
            readings_query = readings_ref.order_by_child('timestamp').limit_to_last(limit)
            data = readings_query.get()
            
            if not data:
                return []
            
            # Convert to list and reverse (newest first)
            readings_list = [value for key, value in data.items()]
            readings_list.reverse()
            
            return readings_list
            
        except Exception as e:
            logger.error(f"Error getting history: {e}")
            return []
    
    def store_alert(self, alert: Dict) -> bool:
        """
        Store an alert in Firebase
        
        Args:
            alert: Alert dictionary
        
        Returns:
            True if successful, False otherwise
        """
        if not self.initialized:
            alert_copy = alert.copy()
            alert_copy.setdefault('timestamp', datetime.now().isoformat())
            self._memory_alerts.append(alert_copy)
            if len(self._memory_alerts) > self._max_memory_items:
                self._memory_alerts.pop(0)
            return True
        
        try:
            alerts_ref = self.db_ref.child('alerts')
            alert_data = {
                'alert_id': alert.get('alert_id', ''),
                'timestamp': alert.get('timestamp', datetime.now().isoformat()),
                'parameter': alert.get('parameter', ''),
                'value': alert.get('value', 0),
                'threshold': alert.get('threshold', 0),
                'severity': alert.get('severity', ''),
                'latitude': alert.get('latitude', 0),
                'longitude': alert.get('longitude', 0),
                'message': alert.get('message', ''),
                'recovery_note': alert.get('recovery_note', '')
            }
            
            alerts_ref.push(alert_data)
            
            # Update active alerts count
            active_ref = self.db_ref.child('active_alerts')
            active_ref.set(alert_data)
            
            logger.info(f"Stored alert: {alert_data['alert_id']}")
            return True
            
        except Exception as e:
            logger.error(f"Error storing alert: {e}")
            return False
    
    def get_recent_alerts(self, limit: int = 10) -> List[Dict]:
        """
        Get recent alerts from Firebase
        
        Args:
            limit: Maximum number of alerts to retrieve
        
        Returns:
            List of alerts (most recent first)
        """
        if not self.initialized:
            return list(reversed(self._memory_alerts[-limit:]))
        
        try:
            alerts_ref = self.db_ref.child('alerts')
            alerts_query = alerts_ref.order_by_child('timestamp').limit_to_last(limit)
            data = alerts_query.get()
            
            if not data:
                return []
            
            # Convert to list and reverse
            alerts_list = [value for key, value in data.items()]
            alerts_list.reverse()
            
            return alerts_list
            
        except Exception as e:
            logger.error(f"Error getting alerts: {e}")
            return []
    
    def update_metadata(self, metadata: Dict) -> bool:
        """
        Update system metadata (last update time, version, etc.)
        
        Args:
            metadata: Metadata dictionary
        
        Returns:
            True if successful, False otherwise
        """
        if not self.initialized:
            self._memory_metadata.update(metadata)
            return True
        
        try:
            metadata_ref = self.db_ref.child('metadata')
            metadata_ref.update(metadata)
            return True
        except Exception as e:
            logger.error(f"Error updating metadata: {e}")
            return False


# Global Firebase service instance
firebase_service = FirebaseService()
