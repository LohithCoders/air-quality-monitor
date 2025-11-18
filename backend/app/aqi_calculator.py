"""
AQI Calculator
Calculates Air Quality Index (AQI) based on PM2.5 levels and provides health guidance
Based on EPA AQI standards and breakpoints
"""

from typing import Tuple
from .config import settings


class AQICalculator:
    """
    Calculates AQI from pollutant concentrations using EPA standard breakpoints
    Currently implements PM2.5 AQI calculation
    """
    
    # EPA AQI Breakpoints for PM2.5 (µg/m³)
    # Format: (C_low, C_high, I_low, I_high, Category, Color, Guidance)
    PM25_BREAKPOINTS = [
        (0.0, 12.0, 0, 50, "Good", "#00E400", 
         "Air quality is great! Perfect for outdoor activities."),
        (12.1, 35.4, 51, 100, "Moderate", "#FFFF00", 
         "Air quality is acceptable. Unusually sensitive people should consider reducing prolonged outdoor exertion."),
        (35.5, 55.4, 101, 150, "Unhealthy for Sensitive Groups", "#FF7E00", 
         "Sensitive groups (children, elderly, people with respiratory conditions) should limit prolonged outdoor exertion."),
        (55.5, 150.4, 151, 200, "Unhealthy", "#FF0000", 
         "Everyone should reduce prolonged outdoor exertion. Sensitive groups should avoid outdoor activities."),
        (150.5, 250.4, 201, 300, "Very Unhealthy", "#8F3F97", 
         "Health alert! Everyone should avoid prolonged outdoor exertion. Stay indoors and keep windows closed."),
        (250.5, 500.4, 301, 500, "Hazardous", "#7E0023", 
         "Health emergency! Everyone should avoid all outdoor activities. Stay indoors and use air purifiers."),
    ]
    
    @staticmethod
    def calculate_pm25_aqi(pm25_concentration: float) -> Tuple[int, str, str, str]:
        """
        Calculate AQI from PM2.5 concentration
        
        Args:
            pm25_concentration: PM2.5 in µg/m³
        
        Returns:
            Tuple of (AQI value, category, color, health advice)
        """
        # Handle edge cases
        if pm25_concentration < 0:
            pm25_concentration = 0
        elif pm25_concentration > 500:
            return (500, "Hazardous", "#7E0023", 
                    "Extreme emergency! Seek shelter immediately. Use air purifiers and avoid all outdoor exposure.")
        
        # Find the appropriate breakpoint
        for c_low, c_high, i_low, i_high, category, color, guidance in AQICalculator.PM25_BREAKPOINTS:
            if c_low <= pm25_concentration <= c_high:
                # Apply EPA AQI formula: I = [(I_high - I_low) / (C_high - C_low)] * (C - C_low) + I_low
                aqi = ((i_high - i_low) / (c_high - c_low)) * (pm25_concentration - c_low) + i_low
                return (int(round(aqi)), category, color, guidance)
        
        # Default fallback (should not reach here with proper breakpoints)
        return (500, "Hazardous", "#7E0023", "Data out of range. Assume hazardous conditions.")
    
    @staticmethod
    def get_co2_status(co2_ppm: float) -> Tuple[str, str, str]:
        """
        Get CO2 status and guidance
        
        Args:
            co2_ppm: CO2 concentration in ppm
        
        Returns:
            Tuple of (category, color, guidance)
        """
        thresholds = settings.get_co2_thresholds()
        
        if co2_ppm < thresholds['normal']:
            return ("Normal", "#00E400", "CO₂ levels are normal. Air is fresh.")
        elif co2_ppm < thresholds['elevated']:
            return ("Elevated", "#FFFF00", "CO₂ is slightly elevated. Ensure good ventilation, especially indoors.")
        elif co2_ppm < thresholds['high']:
            return ("High", "#FF7E00", "CO₂ is high. Improve ventilation immediately. Open windows or use fans.")
        else:
            return ("Very High", "#FF0000", "CO₂ is very high! Ventilate area immediately. May cause drowsiness and discomfort.")
    
    @staticmethod
    def get_temperature_status(temp_celsius: float) -> Tuple[str, str]:
        """
        Get temperature status
        
        Args:
            temp_celsius: Temperature in °C
        
        Returns:
            Tuple of (category, guidance)
        """
        if temp_celsius < 0:
            return ("Very Cold", "Freezing conditions. Dress warmly and limit outdoor exposure.")
        elif temp_celsius < settings.temp_threshold_low:
            return ("Cold", "Cold weather. Dress in warm layers.")
        elif temp_celsius <= settings.temp_threshold_high:
            return ("Comfortable", "Temperature is comfortable.")
        elif temp_celsius <= 40:
            return ("Hot", "Hot weather. Stay hydrated and avoid prolonged sun exposure.")
        else:
            return ("Very Hot", "Extreme heat! Stay indoors if possible. Drink plenty of water and avoid strenuous activities.")
    
    @staticmethod
    def get_humidity_status(humidity_percent: float) -> Tuple[str, str]:
        """
        Get humidity status
        
        Args:
            humidity_percent: Relative humidity %
        
        Returns:
            Tuple of (category, guidance)
        """
        if humidity_percent < settings.humidity_threshold_low:
            return ("Dry", "Air is dry. Stay hydrated and use moisturizer if needed.")
        elif humidity_percent <= settings.humidity_threshold_high:
            return ("Comfortable", "Humidity is comfortable.")
        else:
            return ("Humid", "Air is humid. May feel warmer than actual temperature. Stay hydrated.")
    
    @staticmethod
    def should_trigger_alert(pm25: float, co2: float) -> Tuple[bool, str, str, float, float]:
        """
        Determine if an alert should be triggered
        
        Args:
            pm25: PM2.5 concentration
            co2: CO2 concentration
        
        Returns:
            Tuple of (should_alert, parameter, severity, value, threshold)
        """
        pm25_thresholds = settings.get_pm25_thresholds()
        co2_thresholds = settings.get_co2_thresholds()
        
        # Check PM2.5 (highest priority)
        if pm25 >= pm25_thresholds['very_unhealthy']:
            return (True, "PM2.5", "very_unhealthy", pm25, pm25_thresholds['very_unhealthy'])
        elif pm25 >= pm25_thresholds['unhealthy']:
            return (True, "PM2.5", "unhealthy", pm25, pm25_thresholds['unhealthy'])
        elif pm25 >= pm25_thresholds['unhealthy_sensitive']:
            return (True, "PM2.5", "unhealthy_sensitive", pm25, pm25_thresholds['unhealthy_sensitive'])
        
        # Check CO2
        if co2 >= co2_thresholds['high']:
            return (True, "CO2", "high", co2, co2_thresholds['high'])
        elif co2 >= co2_thresholds['elevated']:
            return (True, "CO2", "elevated", co2, co2_thresholds['elevated'])
        
        return (False, "", "", 0.0, 0.0)
