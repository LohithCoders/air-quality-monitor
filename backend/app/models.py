"""
Data Models
Pydantic models for request/response validation
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class AirQualityReading(BaseModel):
    """Single air quality reading with all parameters"""
    timestamp: str = Field(..., description="ISO 8601 timestamp")
    latitude: float = Field(..., ge=-90, le=90, description="Latitude coordinate")
    longitude: float = Field(..., ge=-180, le=180, description="Longitude coordinate")
    pm2_5: float = Field(..., ge=0, description="PM2.5 concentration in µg/m³", alias="pm25")
    co2: float = Field(..., ge=0, description="CO2 concentration in ppm")
    temperature: float = Field(..., description="Temperature in °C")
    humidity: float = Field(..., ge=0, le=100, description="Relative humidity in %")
    aqi: int = Field(..., ge=0, le=500, description="Air Quality Index")
    aqi_category: str = Field(..., description="AQI category (Good, Moderate, etc.)")
    health_advice: str = Field(..., description="Plain-language health advice")
    uncertainty: float = Field(default=0.15, description="Estimate uncertainty (0-1)")
    source: str = Field(default="satellite-simulated", description="Data source")
    aqi_color: Optional[str] = Field(None, description="Hex/CSS color representing AQI category")

    class Config:
        populate_by_name = True
        extra = 'ignore'


class HistoricalQuery(BaseModel):
    """Query parameters for historical data"""
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    from_timestamp: Optional[str] = Field(None, description="Start time (ISO 8601)")
    to_timestamp: Optional[str] = Field(None, description="End time (ISO 8601)")
    limit: int = Field(default=100, ge=1, le=1000, description="Max records to return")


class Alert(BaseModel):
    """Alert/notification model"""
    alert_id: str = Field(..., description="Unique alert identifier")
    timestamp: str = Field(..., description="When alert was triggered")
    parameter: str = Field(..., description="Which parameter triggered alert (PM2.5, CO2, etc.)")
    value: float = Field(..., description="The value that triggered the alert")
    threshold: float = Field(..., description="The threshold that was exceeded")
    severity: str = Field(..., description="Alert severity (warning, unhealthy, dangerous)")
    latitude: float = Field(...)
    longitude: float = Field(...)
    message: str = Field(..., description="Human-readable alert message")
    recovery_note: Optional[str] = Field(None, description="What to do")


class HealthResponse(BaseModel):
    """Health check response"""
    status: str = Field(default="healthy")
    timestamp: str = Field(...)
    last_simulation: Optional[str] = Field(None)
    firebase_connected: bool = Field(...)
    uptime_seconds: float = Field(...)


class SimulationResponse(BaseModel):
    """Response from manual simulation trigger"""
    status: str
    message: str
    readings_generated: int
    timestamp: str
