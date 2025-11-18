"""
Satellite Data Simulator with AI-based Variation
Simulates realistic air quality data based on satellite sources (Sentinel-5P, MODIS, VIIRS)
Implements diurnal patterns, meteorological variations, and intelligent noise generation
"""

import numpy as np
from datetime import datetime, timedelta
from typing import Dict, Tuple, List
import random
import math


class SatelliteSimulator:
    """
    AI-based satellite data simulator for air quality parameters
    Simulates realistic variations with:
    - Diurnal (daily) patterns
    - Weather-influenced fluctuations
    - Spatial variability
    - Temporal autocorrelation
    - Multi-source data fusion (Sentinel-5P, MODIS, VIIRS)
    """
    
    def __init__(self, base_lat: float = 17.385, base_lon: float = 78.486):
        """
        Initialize simulator with base location (default: Hyderabad, India)
        
        Args:
            base_lat: Base latitude
            base_lon: Base longitude
        """
        self.base_lat = base_lat
        self.base_lon = base_lon
        
        # State variables for temporal continuity (autoregressive model)
        self.last_pm25 = 45.0
        self.last_co2 = 420.0
        self.last_temp = 28.0
        self.last_humidity = 55.0
        
        # Trend factors for realistic drift
        self.pm25_trend = 0.0
        self.co2_trend = 0.0
        
        # Simulation parameters
        self.noise_level = 0.15  # 15% noise
        self.autocorrelation = 0.85  # Strong temporal correlation
        
        # Random seed for reproducibility in testing (can be removed for production)
        random.seed(datetime.now().microsecond)
    
    def _get_time_factors(self) -> Dict[str, float]:
        """
        Calculate time-based modulation factors (diurnal patterns)
        
        Returns:
            Dictionary with time-based multipliers for each parameter
        """
        now = datetime.now()
        hour = now.hour
        minute = now.minute
        
        # Smooth hour with minutes for continuous variation
        hour_decimal = hour + minute / 60.0
        
        # PM2.5: Higher in morning (traffic rush) and evening (cooking, traffic)
        # Lower during midday (atmospheric mixing, dispersion)
        pm25_diurnal = 1.0 + 0.3 * math.sin((hour_decimal - 6) * math.pi / 12)
        pm25_diurnal += 0.2 * math.sin((hour_decimal - 18) * math.pi / 6)
        
        # CO2: Higher during rush hours and night (less plant uptake)
        # Lower during day (photosynthesis)
        co2_diurnal = 1.0 + 0.15 * math.sin((hour_decimal - 8) * math.pi / 12)
        if 6 <= hour_decimal <= 18:
            co2_diurnal *= 0.95  # Daytime reduction due to photosynthesis
        
        # Temperature: Peaks in afternoon, lowest in early morning
        temp_diurnal = 1.0 + 0.25 * math.sin((hour_decimal - 14) * 2 * math.pi / 24)
        
        # Humidity: Inverse of temperature (higher at night, lower during day)
        humidity_diurnal = 1.0 - 0.2 * math.sin((hour_decimal - 14) * 2 * math.pi / 24)
        
        return {
            'pm25': max(0.7, min(1.4, pm25_diurnal)),
            'co2': max(0.9, min(1.15, co2_diurnal)),
            'temp': max(0.75, min(1.25, temp_diurnal)),
            'humidity': max(0.8, min(1.2, humidity_diurnal))
        }
    
    def _get_spatial_variation(self, lat: float, lon: float) -> Dict[str, float]:
        """
        Calculate spatial variation based on distance from base location
        Simulates urban/rural differences
        
        Args:
            lat, lon: Query location
        
        Returns:
            Dictionary with spatial multipliers
        """
        # Calculate distance from base (approximate, in degrees)
        distance = math.sqrt((lat - self.base_lat)**2 + (lon - self.base_lon)**2)
        
        # Urban areas (near base) have higher PM2.5 and CO2
        # Rural areas have lower pollution
        urban_factor = math.exp(-distance * 20)  # Decreases with distance
        
        pm25_spatial = 1.0 + 0.4 * urban_factor
        co2_spatial = 1.0 + 0.2 * urban_factor
        temp_spatial = 1.0 + 0.05 * urban_factor  # Urban heat island
        humidity_spatial = 1.0 - 0.1 * urban_factor  # Urban areas slightly drier
        
        return {
            'pm25': pm25_spatial,
            'co2': co2_spatial,
            'temp': temp_spatial,
            'humidity': humidity_spatial
        }
    
    def _apply_ai_noise(self, base_value: float, noise_level: float) -> float:
        """
        Apply intelligent noise using a combination of Gaussian and Perlin-like noise
        
        Args:
            base_value: The base value to add noise to
            noise_level: Noise magnitude (as fraction of base_value)
        
        Returns:
            Noisy value
        """
        # Gaussian noise component
        gaussian_noise = np.random.normal(0, noise_level * base_value * 0.5)
        
        # Uniform noise component (for asymmetry)
        uniform_noise = np.random.uniform(-noise_level * base_value * 0.3, 
                                          noise_level * base_value * 0.3)
        
        return base_value + gaussian_noise + uniform_noise
    
    def _simulate_sentinel5p(self, lat: float, lon: float) -> Dict[str, float]:
        """
        Simulate Sentinel-5P satellite data (CO, NO2, O3, aerosols)
        TODO: Replace with real Sentinel-5P API call
        https://developers.google.com/earth-engine/datasets/catalog/COPERNICUS_S5P_NRTI_L3_NO2
        
        Args:
            lat, lon: Location coordinates
        
        Returns:
            Dictionary with simulated Sentinel-5P measurements
        """
        # Baseline values (typical for urban area)
        co2_base = 420  # ppm (global background + urban enhancement)
        pm25_base = 35  # µg/m³ (moderate pollution)
        
        # Apply time and spatial factors
        time_factors = self._get_time_factors()
        spatial_factors = self._get_spatial_variation(lat, lon)
        
        # Simulate with trends and autocorrelation
        co2 = co2_base * time_factors['co2'] * spatial_factors['co2']
        co2 = self.autocorrelation * self.last_co2 + (1 - self.autocorrelation) * co2
        co2 = self._apply_ai_noise(co2, self.noise_level)
        
        pm25 = pm25_base * time_factors['pm25'] * spatial_factors['pm25']
        pm25 = self.autocorrelation * self.last_pm25 + (1 - self.autocorrelation) * pm25
        pm25 = self._apply_ai_noise(pm25, self.noise_level)
        
        return {
            'co2': max(380, min(600, co2)),  # Clamp to realistic range
            'pm25': max(5, min(300, pm25)),
            'source': 'Sentinel-5P (simulated)',
            'uncertainty': 0.12,
            'quality_flag': 'good'
        }
    
    def _simulate_modis(self, lat: float, lon: float) -> Dict[str, float]:
        """
        Simulate MODIS satellite data (aerosol optical depth, temperature)
        TODO: Replace with real MODIS API call
        https://modis.gsfc.nasa.gov/data/
        
        Args:
            lat, lon: Location coordinates
        
        Returns:
            Dictionary with simulated MODIS measurements
        """
        time_factors = self._get_time_factors()
        spatial_factors = self._get_spatial_variation(lat, lon)
        
        # Temperature baseline (Hyderabad climate)
        temp_base = 28  # °C (annual average)
        
        temp = temp_base * time_factors['temp'] * spatial_factors['temp']
        temp = self.autocorrelation * self.last_temp + (1 - self.autocorrelation) * temp
        temp = self._apply_ai_noise(temp, self.noise_level * 0.5)  # Lower noise for temp
        
        # Derive PM2.5 estimate from AOD (Aerosol Optical Depth)
        # AOD to PM2.5 conversion (simplified)
        aod_estimate = 0.5  # Typical moderate AOD
        pm25_from_aod = aod_estimate * 60  # Rough conversion factor
        
        return {
            'temperature': max(15, min(45, temp)),
            'pm25_estimate': max(10, min(200, pm25_from_aod)),
            'source': 'MODIS (simulated)',
            'uncertainty': 0.18,
            'quality_flag': 'good'
        }
    
    def _simulate_viirs(self, lat: float, lon: float) -> Dict[str, float]:
        """
        Simulate VIIRS satellite data (fire detection, nighttime lights - pollution proxy)
        TODO: Replace with real VIIRS API call
        https://www.earthdata.nasa.gov/learn/find-data/near-real-time/viirs
        
        Args:
            lat, lon: Location coordinates
        
        Returns:
            Dictionary with simulated VIIRS measurements
        """
        time_factors = self._get_time_factors()
        spatial_factors = self._get_spatial_variation(lat, lon)
        
        # Humidity baseline
        humidity_base = 60  # % (typical for Hyderabad)
        
        humidity = humidity_base * time_factors['humidity'] * spatial_factors['humidity']
        humidity = self.autocorrelation * self.last_humidity + (1 - self.autocorrelation) * humidity
        humidity = self._apply_ai_noise(humidity, self.noise_level * 0.6)
        
        return {
            'humidity': max(20, min(95, humidity)),
            'source': 'VIIRS (simulated)',
            'uncertainty': 0.10,
            'quality_flag': 'good'
        }
    
    def _fuse_satellite_data(self, sentinel_data: dict, modis_data: dict, 
                            viirs_data: dict) -> Dict[str, float]:
        """
        Fuse data from multiple satellite sources with quality-weighted averaging
        Apply smoothing and bias correction
        
        Args:
            sentinel_data, modis_data, viirs_data: Data from each satellite
        
        Returns:
            Fused, quality-controlled measurements
        """
        # Weighted fusion (lower uncertainty = higher weight)
        pm25_weights = [1/sentinel_data['uncertainty'], 1/modis_data['uncertainty']]
        pm25_values = [sentinel_data['pm25'], modis_data['pm25_estimate']]
        
        pm25_fused = np.average(pm25_values, weights=pm25_weights)
        
        # Apply simple bias correction (satellite data often underestimates)
        pm25_corrected = pm25_fused * 1.05
        
        # Apply smoothing filter (exponential moving average)
        pm25_final = 0.7 * pm25_corrected + 0.3 * self.last_pm25
        
        # Update state for next iteration
        self.last_pm25 = pm25_final
        self.last_co2 = sentinel_data['co2']
        self.last_temp = modis_data['temperature']
        self.last_humidity = viirs_data['humidity']
        
        # Calculate combined uncertainty
        combined_uncertainty = np.sqrt(
            (sentinel_data['uncertainty']**2 + 
             modis_data['uncertainty']**2 + 
             viirs_data['uncertainty']**2) / 3
        )
        
        return {
            'pm25': round(pm25_final, 2),
            'co2': round(sentinel_data['co2'], 1),
            'temperature': round(modis_data['temperature'], 1),
            'humidity': round(viirs_data['humidity'], 1),
            'uncertainty': round(combined_uncertainty, 3),
            'source': 'Sentinel-5P + MODIS + VIIRS (fused)'
        }
    
    def generate_reading(self, lat: float = None, lon: float = None) -> Dict[str, float]:
        """
        Generate a complete air quality reading for a location
        
        Args:
            lat, lon: Location coordinates (defaults to base location)
        
        Returns:
            Dictionary with all air quality parameters
        """
        if lat is None:
            lat = self.base_lat
        if lon is None:
            lon = self.base_lon
        
        # Fetch data from simulated satellite sources
        sentinel_data = self._simulate_sentinel5p(lat, lon)
        modis_data = self._simulate_modis(lat, lon)
        viirs_data = self._simulate_viirs(lat, lon)
        
        # Fuse and quality-control the data
        fused_data = self._fuse_satellite_data(sentinel_data, modis_data, viirs_data)
        
        # Add metadata
        fused_data['timestamp'] = datetime.now().isoformat()
        fused_data['latitude'] = lat
        fused_data['longitude'] = lon
        
        return fused_data
    
    def generate_grid_readings(self, lat_range: Tuple[float, float], 
                              lon_range: Tuple[float, float], 
                              grid_size: int = 10) -> List[Dict[str, float]]:
        """
        Generate readings for a spatial grid (for heatmap visualization)
        
        Args:
            lat_range: (min_lat, max_lat)
            lon_range: (min_lon, max_lon)
            grid_size: Number of points per dimension
        
        Returns:
            List of readings across the grid
        """
        readings = []
        
        lats = np.linspace(lat_range[0], lat_range[1], grid_size)
        lons = np.linspace(lon_range[0], lon_range[1], grid_size)
        
        for lat in lats:
            for lon in lons:
                reading = self.generate_reading(lat, lon)
                readings.append(reading)
        
        return readings


# Global simulator instance
simulator = SatelliteSimulator()
