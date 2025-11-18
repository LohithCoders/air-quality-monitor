# ⚙️ Customization Guide

Complete guide for customizing thresholds, parameters, and extending the system.

## Table of Contents

1. [Modifying Thresholds](#modifying-thresholds)
2. [Changing Simulation Parameters](#changing-simulation-parameters)
3. [Adding Real Satellite Data](#adding-real-satellite-data)
4. [Extending to Real Sensors](#extending-to-real-sensors)
5. [Adding New Pollutants](#adding-new-pollutants)
6. [Customizing UI/UX](#customizing-uiux)
7. [Advanced Features](#advanced-features)

---

## Modifying Thresholds

### PM2.5 Thresholds

**Location:** `backend/.env` or `backend/app/config.py`

```env
# In .env file
PM25_THRESHOLD_GOOD=12.0
PM25_THRESHOLD_MODERATE=35.4
PM25_THRESHOLD_UNHEALTHY_SENSITIVE=55.4
PM25_THRESHOLD_UNHEALTHY=150.4
PM25_THRESHOLD_VERY_UNHEALTHY=250.4
```

**To change:**
1. Edit values in `.env` file
2. Restart backend: `uvicorn app.main:app --reload`
3. Thresholds take effect immediately

**Example: Stricter PM2.5 standards**
```env
PM25_THRESHOLD_GOOD=10.0          # More strict
PM25_THRESHOLD_MODERATE=25.0       # More strict
PM25_THRESHOLD_UNHEALTHY_SENSITIVE=40.0
PM25_THRESHOLD_UNHEALTHY=100.0
```

### CO2 Thresholds

```env
CO2_THRESHOLD_NORMAL=450          # ppm
CO2_THRESHOLD_ELEVATED=1000
CO2_THRESHOLD_HIGH=2000
```

**Indoor vs Outdoor:**
- Indoor spaces: Lower thresholds (400-800 ppm normal)
- Outdoor: Use defaults (450-1000 ppm)

### Temperature & Humidity

```env
TEMP_THRESHOLD_LOW=10             # °C
TEMP_THRESHOLD_HIGH=35
HUMIDITY_THRESHOLD_LOW=30         # %
HUMIDITY_THRESHOLD_HIGH=70
```

**Regional adjustments:**

**Hot climate (Middle East, India):**
```env
TEMP_THRESHOLD_HIGH=40
HUMIDITY_THRESHOLD_LOW=20
```

**Cold climate (Northern Europe, Canada):**
```env
TEMP_THRESHOLD_LOW=0
TEMP_THRESHOLD_HIGH=25
```

---

## Changing Simulation Parameters

### Data Generation Frequency

**Location:** `backend/.env`

```env
SIMULATION_INTERVAL_SECONDS=5     # Generate every 5 seconds
```

**Options:**
- Real-time demo: `5` seconds
- Testing: `1` second
- Production (conserve resources): `30` or `60` seconds

### Baseline Values

**Location:** `backend/app/satellite_simulator.py`

```python
# Line ~133-134
co2_base = 420  # ppm (global background)
pm25_base = 35  # µg/m³ (moderate pollution)
```

**Customize for your region:**

**Clean rural area:**
```python
co2_base = 400
pm25_base = 15
```

**Heavily polluted urban area:**
```python
co2_base = 450
pm25_base = 80
```

### Diurnal Pattern Intensity

**Location:** `backend/app/satellite_simulator.py`, `_get_time_factors()` method

```python
# Line ~71: PM2.5 diurnal amplitude
pm25_diurnal = 1.0 + 0.3 * math.sin(...)  # ± 30% variation
```

**Make patterns more extreme:**
```python
pm25_diurnal = 1.0 + 0.5 * math.sin(...)  # ± 50% variation
```

### Noise Level

**Location:** `backend/app/satellite_simulator.py`, constructor

```python
# Line ~39
self.noise_level = 0.15  # 15% noise
```

**Less noisy (cleaner data):**
```python
self.noise_level = 0.05  # 5% noise
```

**More realistic (higher variability):**
```python
self.noise_level = 0.25  # 25% noise
```

---

## Adding Real Satellite Data

### Replace Simulation with Real Sentinel-5P API

**Location:** `backend/app/satellite_simulator.py`, `_simulate_sentinel5p()` method

**Current (simulated):**
```python
def _simulate_sentinel5p(self, lat: float, lon: float) -> Dict[str, float]:
    # TODO: Replace with real Sentinel-5P API call
    # Simulate values...
    return {...}
```

**Replace with real API:**
```python
import httpx

async def _fetch_sentinel5p(self, lat: float, lon: float) -> Dict[str, float]:
    """
    Fetch real Sentinel-5P data from Google Earth Engine or Copernicus API
    """
    # Option 1: Using Google Earth Engine
    import ee
    ee.Initialize()
    
    point = ee.Geometry.Point([lon, lat])
    collection = ee.ImageCollection('COPERNICUS/S5P/NRTI/L3_NO2') \
        .filterBounds(point) \
        .filterDate(ee.Date(datetime.now()).advance(-1, 'day'), ee.Date(datetime.now()))
    
    latest = collection.sort('system:time_start', False).first()
    no2_value = latest.reduceRegion(
        reducer=ee.Reducer.mean(),
        geometry=point,
        scale=1000
    ).getInfo()
    
    # Convert NO2 to PM2.5 estimate (requires calibration model)
    pm25_estimate = estimate_pm25_from_no2(no2_value['NO2_column_number_density'])
    
    return {
        'co2': 420,  # Not directly available, use model
        'pm25': pm25_estimate,
        'source': 'Sentinel-5P (real)',
        'uncertainty': 0.18,
        'quality_flag': 'good'
    }
```

**Required setup:**
1. Install Earth Engine SDK:
   ```bash
   pip install earthengine-api
   ```

2. Authenticate:
   ```bash
   earthengine authenticate
   ```

3. Add credentials to environment

**Alternative: Direct Copernicus API**

```python
async def _fetch_copernicus(self, lat, lon):
    url = "https://s5phub.copernicus.eu/dhus/search"
    params = {
        'start': 0,
        'rows': 1,
        'q': f'footprint:"Intersects({lat}, {lon})"'
    }
    
    async with httpx.AsyncClient() as client:
        response = await client.get(url, params=params, auth=(username, password))
        # Parse XML response and extract data
```

### MODIS Temperature Data

**API Endpoint:** NASA GIBS or AppEEARS

```python
async def _fetch_modis_temp(self, lat, lon):
    # Using NASA AppEEARS API
    url = f"https://appeears.earthdatacloud.nasa.gov/api/point"
    
    payload = {
        'lat': lat,
        'lon': lon,
        'layers': ['MOD11A1.006_LST_Day_1km'],
        'startDate': (datetime.now() - timedelta(days=1)).strftime('%Y-%m-%d'),
        'endDate': datetime.now().strftime('%Y-%m-%d')
    }
    
    async with httpx.AsyncClient() as client:
        response = await client.post(url, json=payload, headers={'Authorization': f'Bearer {token}'})
        data = response.json()
        
        # Extract temperature (Kelvin) and convert to Celsius
        temp_k = data['features'][0]['properties']['LST_Day_1km']
        temp_c = temp_k * 0.02 - 273.15  # Scale factor and conversion
        
        return temp_c
```

---

## Extending to Real Sensors

### Integrate PurpleAir Sensors

**PurpleAir** provides free API for public sensor data.

**1. Get API Key:**
- Sign up at https://develop.purpleair.com/

**2. Add to backend:**

`backend/app/purpleair_service.py`:
```python
import httpx

class PurpleAirService:
    BASE_URL = "https://api.purpleair.com/v1/sensors"
    
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.headers = {"X-API-Key": api_key}
    
    async def get_nearby_sensors(self, lat: float, lon: float, radius_km: int = 5):
        """Get sensors within radius of location"""
        params = {
            'nwlat': lat + (radius_km / 111),
            'nwlon': lon - (radius_km / 111),
            'selat': lat - (radius_km / 111),
            'selon': lon + (radius_km / 111),
            'fields': 'pm2.5_60minute,temperature,humidity'
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.get(self.BASE_URL, headers=self.headers, params=params)
            return response.json()
    
    async def get_reading(self, lat: float, lon: float):
        """Get average reading from nearby sensors"""
        sensors = await self.get_nearby_sensors(lat, lon)
        
        if not sensors['data']:
            return None
        
        # Average readings from all sensors
        pm25_values = [s[2] for s in sensors['data'] if s[2] is not None]
        temp_values = [s[3] for s in sensors['data'] if s[3] is not None]
        
        return {
            'pm25': sum(pm25_values) / len(pm25_values) if pm25_values else None,
            'temperature': sum(temp_values) / len(temp_values) if temp_values else None,
            'source': 'PurpleAir',
            'sensor_count': len(sensors['data'])
        }
```

**3. Blend with satellite data:**

```python
def blend_sensor_and_satellite(sensor_data, satellite_data):
    """Weighted average favoring ground sensors"""
    if sensor_data and sensor_data['pm25']:
        # 80% sensor, 20% satellite
        pm25 = 0.8 * sensor_data['pm25'] + 0.2 * satellite_data['pm25']
        uncertainty = 0.05  # Much lower with ground truth
        source = "PurpleAir + Satellite (blended)"
    else:
        # Fallback to satellite only
        pm25 = satellite_data['pm25']
        uncertainty = satellite_data['uncertainty']
        source = satellite_data['source']
    
    return {'pm25': pm25, 'uncertainty': uncertainty, 'source': source}
```

---

## Adding New Pollutants

### Add O₃ (Ozone) Monitoring

**1. Extend data model:**

`backend/app/models.py`:
```python
class AirQualityReading(BaseModel):
    # ... existing fields ...
    o3: Optional[float] = Field(None, description="Ozone in ppb")
    o3_aqi: Optional[int] = Field(None)
```

**2. Add simulator:**

`backend/app/satellite_simulator.py`:
```python
def _simulate_ozone(self, lat, lon):
    """Simulate O3 levels"""
    # Higher during afternoon (photochemical production)
    hour = datetime.now().hour
    afternoon_factor = 1.0 + 0.4 * math.sin((hour - 14) * math.pi / 12)
    
    o3_base = 40  # ppb baseline
    o3 = o3_base * afternoon_factor * (0.8 + random.random() * 0.4)
    
    return max(0, min(200, o3))
```

**3. Add AQI calculation:**

`backend/app/aqi_calculator.py`:
```python
# O3 AQI Breakpoints (8-hour average, ppm)
O3_BREAKPOINTS = [
    (0.000, 0.054, 0, 50, "Good"),
    (0.055, 0.070, 51, 100, "Moderate"),
    (0.071, 0.085, 101, 150, "Unhealthy for Sensitive"),
    # ... etc
]

@staticmethod
def calculate_o3_aqi(o3_ppb):
    o3_ppm = o3_ppb / 1000
    # Use same formula as PM2.5
    # ...
```

**4. Add to frontend:**

`frontend/index.html` - add new card
`frontend/js/app.js` - update display logic

---

## Customizing UI/UX

### Change Color Theme

**Location:** `frontend/css/styles.css`

```css
:root {
    /* Change primary color from green to blue */
    --primary-green: #1E3A8A;      /* Dark blue */
    --light-green: #3B82F6;        /* Light blue */
}
```

**Dark mode:**
```css
body.dark-mode {
    --bg-light: #1F2937;
    --bg-white: #111827;
    --text-dark: #F9FAFB;
    --text-muted: #D1D5DB;
}
```

### Custom Health Messages

**Location:** `backend/app/aqi_calculator.py`

```python
PM25_BREAKPOINTS = [
    (0.0, 12.0, 0, 50, "Good", "#00E400", 
     "Great day for a walk! Air is clean and fresh."),  # Custom message
    # ...
]
```

### Add Custom Widgets

**Example: Air Quality Score (0-100)**

`frontend/index.html`:
```html
<div class="score-widget">
    <h3>Air Quality Score</h3>
    <div class="score-circle" id="aqScore">
        <span class="score-value">--</span>
    </div>
</div>
```

`frontend/js/app.js`:
```javascript
function updateAQScore(aqi) {
    const score = Math.max(0, 100 - (aqi / 5));
    document.getElementById('aqScore').querySelector('.score-value').textContent = 
        score.toFixed(0);
}
```

---

## Advanced Features

### 1. Predictive Forecasting

Use machine learning to forecast future AQI:

**Install libraries:**
```bash
pip install scikit-learn tensorflow
```

**Create model:**
```python
from sklearn.ensemble import RandomForestRegressor
import joblib

class AQIPredictor:
    def __init__(self):
        self.model = RandomForestRegressor(n_estimators=100)
    
    def train(self, historical_data):
        """Train on historical PM2.5, weather, time features"""
        X = []  # Features: [hour, day_of_week, temp, humidity, prev_pm25]
        y = []  # Target: next_hour_pm25
        
        for record in historical_data:
            features = [
                record['hour'],
                record['day_of_week'],
                record['temperature'],
                record['humidity'],
                record['pm25']
            ]
            X.append(features)
            y.append(record['next_pm25'])
        
        self.model.fit(X, y)
        joblib.dump(self.model, 'aqi_model.pkl')
    
    def predict(self, current_reading):
        """Predict next hour PM2.5"""
        features = [[
            datetime.now().hour,
            datetime.now().weekday(),
            current_reading['temperature'],
            current_reading['humidity'],
            current_reading['pm25']
        ]]
        
        return self.model.predict(features)[0]
```

### 2. Mobile App Integration

**Expo/React Native app:**

```javascript
// App.js
import { database } from './firebase';

export default function App() {
    const [airQuality, setAirQuality] = useState(null);
    
    useEffect(() => {
        const ref = database().ref('/latest');
        ref.on('value', snapshot => {
            setAirQuality(snapshot.val());
        });
        
        return () => ref.off();
    }, []);
    
    return (
        <View>
            <Text>AQI: {airQuality?.aqi}</Text>
            <Text>{airQuality?.health_advice}</Text>
        </View>
    );
}
```

### 3. Email/SMS Alerts

**Using Twilio:**

```python
from twilio.rest import Client

def send_sms_alert(phone_number, message):
    client = Client(account_sid, auth_token)
    client.messages.create(
        to=phone_number,
        from_="+1234567890",
        body=message
    )

# In alert logic:
if pm25 > THRESHOLD_UNHEALTHY:
    send_sms_alert(user_phone, f"High PM2.5: {pm25} µg/m³. Stay indoors!")
```

---

## Testing Customizations

### Test Threshold Changes

```bash
# Trigger manual simulation with high PM2.5
curl -X POST "http://localhost:8000/simulate"

# Check if alert is triggered
curl "http://localhost:8000/alerts"
```

### Verify AQI Calculation

```python
# In Python shell
from app.aqi_calculator import AQICalculator

aqi, category, color, advice = AQICalculator.calculate_pm25_aqi(85)
print(f"AQI: {aqi}, Category: {category}")
# Expected: AQI: 164, Category: Unhealthy
```

---

## Rollback Changes

If customization causes issues:

1. **Restore defaults:**
   ```bash
   git checkout backend/.env
   git checkout backend/app/config.py
   ```

2. **Clear cache:**
   ```bash
   rm -rf backend/__pycache__
   ```

3. **Restart services:**
   ```bash
   docker-compose restart
   ```

---

**End of Customization Guide**

For questions or advanced customization needs, refer to code comments or open an issue.
