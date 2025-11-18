"""
FastAPI Main Application
Air Quality Monitoring System Backend
"""

from fastapi import FastAPI, HTTPException, Query, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from datetime import datetime, timedelta
import asyncio
import logging
import time
import uuid
from typing import Optional

from .config import settings
from .models import (
    AirQualityReading, 
    HistoricalQuery, 
    Alert, 
    HealthResponse, 
    SimulationResponse
)
from .satellite_simulator import simulator
from .aqi_calculator import AQICalculator
from .firebase_service import firebase_service

# Import report routes
from .routes import reports

# Configure logging
logging.basicConfig(
    level=getattr(logging, settings.log_level),
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title="Air Quality Monitoring API",
    description="Real-time air quality data from satellite sources with AI-based simulation",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_allowed_origins_list(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global state
app_start_time = time.time()
last_simulation_time = None
simulation_running = False


@app.on_event("startup")
async def startup_event():
    """Initialize services and start background simulation"""
    logger.info("Starting Air Quality Monitoring API...")
    
    # Check Firebase connection
    if firebase_service.is_connected():
        logger.info("Firebase connected successfully")
    else:
        logger.warning("Firebase not connected - running in offline mode")
    
    # Update metadata
    firebase_service.update_metadata({
        'system_version': '1.0.0',
        'started_at': datetime.now().isoformat(),
        'simulation_enabled': settings.enable_satellite_simulation
    })
    
    # Start background simulation if enabled
    if settings.enable_satellite_simulation:
        asyncio.create_task(run_continuous_simulation())
        logger.info("Background simulation started")


async def run_continuous_simulation():
    """
    Continuous background task that generates and stores air quality readings
    Runs every few seconds to simulate real-time satellite data ingestion
    """
    global last_simulation_time, simulation_running
    
    simulation_running = True
    logger.info("Continuous simulation loop started")
    
    # Base location for grid generation
    base_lat = 17.385
    base_lon = 78.486
    
    while simulation_running:
        try:
            # Generate reading for base location
            reading = simulator.generate_reading(base_lat, base_lon)
            
            # Calculate AQI and health guidance
            aqi, category, color, advice = AQICalculator.calculate_pm25_aqi(reading['pm25'])
            
            # Augment reading with AQI info
            full_reading = {
                **reading,
                'aqi': aqi,
                'aqi_category': category,
                'aqi_color': color,
                'health_advice': advice
            }
            
            # Store in Firebase
            firebase_service.store_reading(full_reading)
            
            # Update reports cache
            reports.update_recent_readings(full_reading)
            
            # Check if alert should be triggered
            should_alert, param, severity, value, threshold = AQICalculator.should_trigger_alert(
                reading['pm25'], 
                reading['co2']
            )
            
            if should_alert:
                # Create alert
                alert = {
                    'alert_id': str(uuid.uuid4()),
                    'timestamp': datetime.now().isoformat(),
                    'parameter': param,
                    'value': value,
                    'threshold': threshold,
                    'severity': severity,
                    'latitude': base_lat,
                    'longitude': base_lon,
                    'message': f"High {param} detected! Level: {value:.1f}",
                    'recovery_note': advice
                }
                firebase_service.store_alert(alert)
                logger.warning(f"Alert triggered: {param} = {value:.1f}")
            
            last_simulation_time = datetime.now().isoformat()
            
            # Wait for next interval
            await asyncio.sleep(settings.simulation_interval_seconds)
            
        except Exception as e:
            logger.error(f"Error in simulation loop: {e}")
            await asyncio.sleep(5)  # Wait before retrying


# ===== INCLUDE REPORT ROUTES =====
# Include the report download router
app.include_router(reports.router)


@app.get("/", tags=["General"])
async def root():
    """Root endpoint with API information"""
    return {
        "name": "Air Quality Monitoring API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
        "health": "/health"
    }


@app.get("/health", response_model=HealthResponse, tags=["General"])
async def health_check():
    """
    Health check endpoint
    Returns system status and connectivity information
    """
    uptime = time.time() - app_start_time
    
    return HealthResponse(
        status="healthy" if firebase_service.is_connected() else "degraded",
        timestamp=datetime.now().isoformat(),
        last_simulation=last_simulation_time,
        firebase_connected=firebase_service.is_connected(),
        uptime_seconds=round(uptime, 2)
    )


@app.get("/latest", response_model=AirQualityReading, tags=["Air Quality"])
async def get_latest_reading(
    lat: float = Query(17.385, ge=-90, le=90, description="Latitude"),
    lon: float = Query(78.486, ge=-180, le=180, description="Longitude")
):
    """
    Get the latest air quality reading for a location
    
    Parameters:
    - lat: Latitude (-90 to 90)
    - lon: Longitude (-180 to 180)
    
    Returns:
    - Complete air quality reading with AQI and health advice
    """
    try:
        # Try to get from Firebase first
        latest = firebase_service.get_latest_reading()
        
        if latest and abs(latest.get('latitude', 0) - lat) < 0.1 and abs(latest.get('longitude', 0) - lon) < 0.1:
            # Return cached reading if location is close
            return AirQualityReading(**latest)
        
        # Generate new reading for this specific location
        reading = simulator.generate_reading(lat, lon)
        
        # Calculate AQI
        aqi, category, color, advice = AQICalculator.calculate_pm25_aqi(reading['pm25'])
        
        # Build complete response
        response_data = {
            'timestamp': reading['timestamp'],
            'latitude': lat,
            'longitude': lon,
            'pm2_5': reading['pm25'],
            'co2': reading['co2'],
            'temperature': reading['temperature'],
            'humidity': reading['humidity'],
            'aqi': aqi,
            'aqi_category': category,
            'health_advice': advice,
            'uncertainty': reading['uncertainty'],
            'source': reading['source'],
            'aqi_color': color
        }
        
        return AirQualityReading(**response_data)
        
    except Exception as e:
        logger.error(f"Error getting latest reading: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/history", tags=["Air Quality"])
async def get_historical_data(
    lat: float = Query(17.385, ge=-90, le=90),
    lon: float = Query(78.486, ge=-180, le=180),
    from_time: Optional[str] = Query(None, description="Start time (ISO 8601)"),
    to_time: Optional[str] = Query(None, description="End time (ISO 8601)"),
    limit: int = Query(100, ge=1, le=1000, description="Max records")
):
    """
    Get historical air quality data for charting
    
    Parameters:
    - lat, lon: Location coordinates
    - from_time: Start timestamp (ISO 8601 format)
    - to_time: End timestamp (ISO 8601 format)
    - limit: Maximum number of records to return
    
    Returns:
    - List of air quality readings
    """
    try:
        # Get history from Firebase
        history = firebase_service.get_history(limit=limit)
        
        # Filter by time if specified
        if from_time:
            from_dt = datetime.fromisoformat(from_time.replace('Z', '+00:00'))
            history = [r for r in history if datetime.fromisoformat(r['timestamp'].replace('Z', '+00:00')) >= from_dt]
        
        if to_time:
            to_dt = datetime.fromisoformat(to_time.replace('Z', '+00:00'))
            history = [r for r in history if datetime.fromisoformat(r['timestamp'].replace('Z', '+00:00')) <= to_dt]
        
        return {
            'count': len(history),
            'data': history
        }
        
    except Exception as e:
        logger.error(f"Error getting history: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/simulate", response_model=SimulationResponse, tags=["Simulation"])
async def trigger_simulation(
    count: int = Query(1, ge=1, le=10, description="Number of readings to generate")
):
    """
    Manually trigger simulation step (for debugging)
    
    Parameters:
    - count: Number of readings to generate
    
    Returns:
    - Simulation status
    """
    try:
        generated = 0
        
        for _ in range(count):
            # Generate reading
            reading = simulator.generate_reading()
            
            # Calculate AQI
            aqi, category, color, advice = AQICalculator.calculate_pm25_aqi(reading['pm25'])
            
            full_reading = {
                **reading,
                'aqi': aqi,
                'aqi_category': category,
                'health_advice': advice,
                'aqi_color': color
            }
            
            # Store
            if firebase_service.store_reading(full_reading):
                generated += 1
        
        return SimulationResponse(
            status="success",
            message=f"Generated {generated} readings",
            readings_generated=generated,
            timestamp=datetime.now().isoformat()
        )
        
    except Exception as e:
        logger.error(f"Error in manual simulation: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/alerts", tags=["Alerts"])
async def get_recent_alerts(
    limit: int = Query(10, ge=1, le=50, description="Max alerts to return")
):
    """
    Get recent alerts
    
    Parameters:
    - limit: Maximum number of alerts
    
    Returns:
    - List of recent alerts
    """
    try:
        alerts = firebase_service.get_recent_alerts(limit=limit)
        
        return {
            'count': len(alerts),
            'alerts': alerts
        }
        
    except Exception as e:
        logger.error(f"Error getting alerts: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/aqi/calculate", tags=["Utilities"])
async def calculate_aqi(
    pm25: float = Query(..., ge=0, description="PM2.5 concentration in µg/m³")
):
    """
    Calculate AQI from PM2.5 concentration
    
    Parameters:
    - pm25: PM2.5 concentration in µg/m³
    
    Returns:
    - AQI value, category, and health advice
    """
    aqi, category, color, advice = AQICalculator.calculate_pm25_aqi(pm25)
    
    return {
        'pm25': pm25,
        'aqi': aqi,
        'category': category,
        'color': color,
        'health_advice': advice
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.host,
        port=settings.port,
        reload=settings.debug,
        log_level=settings.log_level.lower()
    )
