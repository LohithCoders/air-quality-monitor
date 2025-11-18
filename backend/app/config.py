"""
Configuration Management
Loads environment variables and manages application settings
"""

from pydantic_settings import BaseSettings
from typing import Optional
import os


class Settings(BaseSettings):
    """Application settings loaded from environment variables"""
    
    # Firebase Configuration
    firebase_database_url: str = "https://your-project-id.firebaseio.com"
    firebase_credentials_path: str = "./serviceAccountKey.json"
    
    # Google Maps API
    google_maps_api_key: str = "YOUR_GOOGLE_MAPS_API_KEY_HERE"
    
    # PM2.5 Thresholds (µg/m³) - EPA AQI Standards
    pm25_threshold_good: float = 12.0
    pm25_threshold_moderate: float = 35.4
    pm25_threshold_unhealthy_sensitive: float = 55.4
    pm25_threshold_unhealthy: float = 150.4
    pm25_threshold_very_unhealthy: float = 250.4
    
    # CO2 Thresholds (ppm)
    co2_threshold_normal: float = 450
    co2_threshold_elevated: float = 1000
    co2_threshold_high: float = 2000
    
    # Temperature Thresholds (°C)
    temp_threshold_low: float = 10
    temp_threshold_high: float = 35
    
    # Humidity Thresholds (%)
    humidity_threshold_low: float = 30
    humidity_threshold_high: float = 70
    
    # Simulation Settings
    simulation_interval_seconds: int = 5
    enable_satellite_simulation: bool = True
    use_real_satellite_data: bool = False
    
    # Server Configuration
    host: str = "0.0.0.0"
    port: int = 8000
    debug: bool = True
    log_level: str = "INFO"
    
    # CORS Settings
    allowed_origins: str = "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5500,http://127.0.0.1:5500,file://"
    
    class Config:
        env_file = ".env"
        case_sensitive = False
    
    def get_allowed_origins_list(self) -> list:
        """Convert comma-separated origins to list"""
        return [origin.strip() for origin in self.allowed_origins.split(",")]
    
    def get_pm25_thresholds(self) -> dict:
        """Get PM2.5 thresholds as dictionary"""
        return {
            'good': self.pm25_threshold_good,
            'moderate': self.pm25_threshold_moderate,
            'unhealthy_sensitive': self.pm25_threshold_unhealthy_sensitive,
            'unhealthy': self.pm25_threshold_unhealthy,
            'very_unhealthy': self.pm25_threshold_very_unhealthy
        }
    
    def get_co2_thresholds(self) -> dict:
        """Get CO2 thresholds as dictionary"""
        return {
            'normal': self.co2_threshold_normal,
            'elevated': self.co2_threshold_elevated,
            'high': self.co2_threshold_high
        }


# Global settings instance
settings = Settings()
