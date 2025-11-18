# 🧪 Testing & Validation Guide

Complete testing procedures to validate the Air Quality Monitoring System.

## Table of Contents

1. [Backend API Testing](#backend-api-testing)
2. [Frontend Testing](#frontend-testing)
3. [Real-Time Updates Testing](#real-time-updates-testing)
4. [Alerts System Testing](#alerts-system-testing)
5. [Map Visualization Testing](#map-visualization-testing)
6. [Performance Testing](#performance-testing)
7. [Automated Tests](#automated-tests)

---

## Backend API Testing

### Prerequisites

Start the backend server:
```powershell
cd backend
uvicorn app.main:app --reload
```

Backend should be running at: `http://localhost:8000`

---

### Test 1: Health Check

**Endpoint:** `GET /health`

**Using PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/health" -Method Get
```

**Using curl:**
```bash
curl http://localhost:8000/health
```

**Expected Response:**
```json
{
    "status": "healthy",
    "timestamp": "2024-01-15T10:30:45.123456",
    "last_simulation": "2024-01-15T10:30:40.000000",
    "firebase_connected": true,
    "uptime_seconds": 125.45
}
```

**✅ Pass criteria:**
- Status code: 200
- `status`: "healthy" or "degraded"
- `firebase_connected`: true (if Firebase configured)
- Response time: < 500ms

---

### Test 2: Get Latest Reading

**Endpoint:** `GET /latest?lat=17.385&lon=78.486`

**Using PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/latest?lat=17.385&lon=78.486" -Method Get
```

**Expected Response:**
```json
{
    "timestamp": "2024-01-15T10:30:45.123456",
    "latitude": 17.385,
    "longitude": 78.486,
    "pm2_5": 45.2,
    "co2": 425.5,
    "temperature": 28.3,
    "humidity": 62.0,
    "aqi": 124,
    "aqi_category": "Unhealthy for Sensitive Groups",
    "health_advice": "Sensitive groups should limit prolonged outdoor exertion.",
    "uncertainty": 0.15,
    "source": "Sentinel-5P + MODIS + VIIRS (fused)"
}
```

**✅ Pass criteria:**
- Status code: 200
- All fields present and valid
- PM2.5 range: 0-500 µg/m³
- CO2 range: 350-1000 ppm
- Temperature range: -50 to 60 °C
- Humidity range: 0-100%
- AQI range: 0-500

---

### Test 3: Get Historical Data

**Endpoint:** `GET /history?lat=17.385&lon=78.486&limit=10`

**Using PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/history?lat=17.385&lon=78.486&limit=10" -Method Get
```

**Expected Response:**
```json
{
    "count": 10,
    "data": [
        {
            "timestamp": "2024-01-15T10:30:00.000000",
            "pm2_5": 42.1,
            "co2": 420.0,
            ...
        },
        ...
    ]
}
```

**✅ Pass criteria:**
- Status code: 200
- `count` matches number of records
- Records sorted by timestamp (newest first)
- Each record has complete data

---

### Test 4: Manual Simulation Trigger

**Endpoint:** `POST /simulate?count=5`

**Using PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/simulate?count=5" -Method Post
```

**Expected Response:**
```json
{
    "status": "success",
    "message": "Generated 5 readings",
    "readings_generated": 5,
    "timestamp": "2024-01-15T10:35:00.000000"
}
```

**✅ Pass criteria:**
- Status code: 200
- `readings_generated` matches requested count
- New readings appear in Firebase

---

### Test 5: Get Recent Alerts

**Endpoint:** `GET /alerts?limit=5`

**Using PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/alerts?limit=5" -Method Get
```

**Expected Response:**
```json
{
    "count": 2,
    "alerts": [
        {
            "alert_id": "uuid-here",
            "timestamp": "2024-01-15T10:25:00.000000",
            "parameter": "PM2.5",
            "value": 165.3,
            "threshold": 150.4,
            "severity": "unhealthy",
            "message": "High PM2.5 detected! Level: 165.3",
            ...
        }
    ]
}
```

**✅ Pass criteria:**
- Status code: 200
- Alerts sorted by timestamp
- Each alert has required fields

---

### Test 6: AQI Calculator

**Endpoint:** `GET /aqi/calculate?pm25=85`

**Using PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/aqi/calculate?pm25=85" -Method Get
```

**Expected Response:**
```json
{
    "pm25": 85.0,
    "aqi": 164,
    "category": "Unhealthy",
    "color": "#FF0000",
    "health_advice": "Everyone should reduce prolonged outdoor exertion..."
}
```

**✅ Pass criteria:**
- AQI calculation matches EPA formula
- Category is correct for AQI value
- Color code is valid hex

---

### Test 7: API Documentation

**Endpoint:** `GET /docs`

**In browser:**
Open: `http://localhost:8000/docs`

**✅ Pass criteria:**
- Interactive Swagger UI loads
- All endpoints listed
- Can test endpoints directly

---

## Frontend Testing

### Prerequisites

Serve frontend:
```powershell
cd frontend
python -m http.server 3000
```

Open in browser: `http://localhost:3000`

---

### Test 1: Page Load

**Steps:**
1. Open `http://localhost:3000` in browser
2. Check browser console (F12)

**✅ Pass criteria:**
- Page loads without errors
- All sections visible:
  - Live reading cards
  - AQI gauge
  - Charts
  - Map
  - Alerts panel
- No JavaScript errors in console
- No 404 errors for resources

---

### Test 2: Live Reading Cards

**Steps:**
1. Observe the 4 reading cards (PM2.5, CO₂, Temperature, Humidity)
2. Wait 5-10 seconds

**✅ Pass criteria:**
- All cards show values (not "--")
- Values update automatically
- Status badges show appropriate colors:
  - Green for "Good"
  - Yellow for "Moderate"
  - Red/Orange for "Unhealthy"
- Advice text changes based on values
- "Last updated" timestamp updates
- Smooth fade-in animation on value change

---

### Test 3: AQI Gauge

**Steps:**
1. Check AQI gauge section
2. Verify AQI value and category display

**✅ Pass criteria:**
- AQI gauge renders (doughnut chart)
- AQI number displays (large, bold)
- Category label matches AQI value
- Health advice text is readable
- Color matches category severity

---

### Test 4: Charts

**Steps:**
1. Scroll to charts section
2. Observe 4 line charts
3. Hover over data points

**✅ Pass criteria:**
- All 4 charts render correctly
- Lines are smooth and continuous
- X-axis shows time labels (e.g., "10:30 AM")
- Y-axis shows appropriate units
- Charts update every ~5 seconds with new point
- Hover tooltip shows:
  - Time
  - Value with unit
  - Clear, readable text
- Chart description text is visible

---

### Test 5: Google Maps

**Steps:**
1. Scroll to map section
2. Interact with map controls

**✅ Pass criteria:**
- Map loads (not gray box)
- Heatmap overlay visible
- Color gradient visible on map
- Layer selector works (PM2.5, CO₂, AQI)
- Markers appear on map
- Clicking marker shows info window with:
  - AQI value
  - PM2.5, CO₂, Temp, Humidity
  - Timestamp
  - Health advice
- Legend shows color scale
- Map is draggable and zoomable

---

### Test 6: Time Slider

**Steps:**
1. Click "Play Timeline" button
2. Observe animation
3. Drag slider manually

**✅ Pass criteria:**
- Button changes to "Pause Timeline" when playing
- Time label updates (e.g., "30 min ago")
- Slider moves automatically
- Map updates during playback
- Pausing stops animation
- Manual dragging works smoothly

---

### Test 7: About Modal

**Steps:**
1. Click ℹ️ (info) button in header
2. Read modal content
3. Close modal

**✅ Pass criteria:**
- Modal opens smoothly
- Content is readable and formatted
- Close button (×) works
- Clicking outside modal closes it
- ESC key closes modal
- Modal is scrollable

---

### Test 8: Sound Toggle

**Steps:**
1. Click 🔊 button in header
2. Observe icon change

**✅ Pass criteria:**
- Icon toggles between 🔊 and 🔇
- Toast notification shows "Sound alerts enabled/disabled"
- Preference persists after page reload

---

## Real-Time Updates Testing

### Test: Firebase Real-Time Sync

**Prerequisites:**
- Backend running with Firebase configured
- Frontend open in browser

**Steps:**
1. Open browser DevTools → Network tab
2. Filter by "websocket" or "firebase"
3. Observe WebSocket connection
4. Watch cards update automatically

**✅ Pass criteria:**
- WebSocket connection established
- No polling requests (efficient)
- Cards update within 1-2 seconds of backend generating data
- No page refresh needed
- Updates continue smoothly for 5+ minutes

---

### Test: Multiple Browser Tabs

**Steps:**
1. Open frontend in two browser tabs side-by-side
2. Observe both tabs

**✅ Pass criteria:**
- Both tabs receive same data
- Updates are synchronized (within 1-2 sec)
- Both tabs update independently without interfering

---

## Alerts System Testing

### Test 1: Alert Banner

**Setup:**
Manually set high PM2.5 in Firebase or trigger via simulation

**Method 1: Via Firebase Console**
1. Go to Firebase Console
2. Navigate to Realtime Database
3. Edit `/latest/pm2_5` to `160`
4. Save

**Method 2: Via API**
```powershell
# Trigger multiple simulations until high value appears
Invoke-RestMethod -Uri "http://localhost:8000/simulate?count=10" -Method Post
```

**✅ Pass criteria:**
- Red banner appears at top
- Message shows: "High PM2.5 — Unhealthy (XXX µg/m³) — ..."
- Close button (×) works
- Sound plays (if sound enabled)

---

### Test 2: Browser Notifications

**Prerequisites:**
- Allow notifications when prompted

**Steps:**
1. Trigger high PM2.5 alert (see Test 1)
2. Check system notifications

**✅ Pass criteria:**
- Browser notification appears (Windows notification center or browser)
- Title: "Air Quality Alert"
- Body: Alert message
- Icon shows (🌍 or ⚠️)
- Clicking notification focuses window
- Notification auto-closes after ~10 seconds

---

### Test 3: Alerts Panel

**Steps:**
1. Scroll to "Recent Alerts" section
2. Trigger several alerts
3. Observe panel

**✅ Pass criteria:**
- New alerts appear at top
- Each alert shows:
  - Timestamp (e.g., "Jan 15, 10:30 AM")
  - Parameter (PM2.5 or CO₂)
  - Value and threshold
  - Recovery note
- Panel scrollable if > 3 alerts
- Max 10 alerts shown (older ones removed)

---

## Map Visualization Testing

### Test 1: Heatmap Overlay

**Steps:**
1. Observe map heatmap
2. Change layer (PM2.5 → CO₂ → AQI)

**✅ Pass criteria:**
- Heatmap colors match legend
- High intensity near center (urban area)
- Lower intensity at edges (rural)
- Gradient is smooth (no sharp boundaries)
- Changing layer updates colors appropriately

---

### Test 2: Markers

**Steps:**
1. Wait for several readings to generate
2. Observe markers appearing on map
3. Click markers

**✅ Pass criteria:**
- Markers appear at reading locations
- Marker color matches AQI category
- Max ~20 markers (older ones removed)
- Info window shows complete data
- Clicking multiple markers closes previous info windows

---

### Test 3: Map Interactions

**Steps:**
1. Drag map
2. Zoom in/out
3. Try street view (if available)

**✅ Pass criteria:**
- Dragging is smooth
- Zoom works with mouse wheel
- Heatmap scales appropriately
- No performance issues
- Map controls work (zoom, full screen)

---

## Performance Testing

### Test 1: Page Load Time

**Using Browser DevTools:**
1. Open DevTools → Network tab
2. Reload page (Ctrl+Shift+R)
3. Check "Load" time at bottom

**✅ Pass criteria:**
- Initial load: < 3 seconds
- DOMContentLoaded: < 1 second
- All resources loaded: < 5 seconds

---

### Test 2: Memory Usage

**Using Browser DevTools:**
1. Open DevTools → Performance → Memory
2. Record for 2 minutes
3. Stop and analyze

**✅ Pass criteria:**
- Memory stays relatively stable
- No significant memory leaks
- Heap size < 50 MB after 5 minutes
- No continuous growth

---

### Test 3: CPU Usage

**Using Browser DevTools:**
1. Open DevTools → Performance
2. Record for 30 seconds
3. Analyze CPU usage

**✅ Pass criteria:**
- Idle CPU: < 5%
- During updates: < 20%
- No continuous 100% spikes
- Smooth 60 FPS rendering

---

### Test 4: Network Efficiency

**Using Browser DevTools:**
1. Open DevTools → Network
2. Monitor for 1 minute

**✅ Pass criteria:**
- No repeated HTTP polling
- Only WebSocket traffic for updates
- Minimal bandwidth usage (< 10 KB/min)
- No failed requests

---

## Automated Tests

### Backend Unit Tests

**Create:** `backend/tests/test_aqi_calculator.py`

```python
import pytest
from app.aqi_calculator import AQICalculator

def test_pm25_aqi_good():
    aqi, category, color, advice = AQICalculator.calculate_pm25_aqi(10.0)
    assert aqi >= 0 and aqi <= 50
    assert category == "Good"
    assert color == "#00E400"

def test_pm25_aqi_moderate():
    aqi, category, color, advice = AQICalculator.calculate_pm25_aqi(25.0)
    assert aqi >= 51 and aqi <= 100
    assert category == "Moderate"

def test_pm25_aqi_unhealthy():
    aqi, category, color, advice = AQICalculator.calculate_pm25_aqi(85.0)
    assert aqi >= 151 and aqi <= 200
    assert category == "Unhealthy"

def test_edge_cases():
    # Negative value
    aqi, _, _, _ = AQICalculator.calculate_pm25_aqi(-5)
    assert aqi == 0
    
    # Very high value
    aqi, category, _, _ = AQICalculator.calculate_pm25_aqi(600)
    assert aqi == 500
    assert category == "Hazardous"
```

**Run tests:**
```powershell
cd backend
pytest tests/
```

---

### Integration Tests

**Create:** `backend/tests/test_api.py`

```python
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    assert "status" in response.json()

def test_latest_endpoint():
    response = client.get("/latest?lat=17.385&lon=78.486")
    assert response.status_code == 200
    data = response.json()
    assert "pm2_5" in data
    assert "aqi" in data
    assert data["latitude"] == 17.385

def test_simulate_endpoint():
    response = client.post("/simulate?count=3")
    assert response.status_code == 200
    data = response.json()
    assert data["readings_generated"] == 3
```

**Run:**
```powershell
pytest tests/test_api.py
```

---

## Testing Checklist

Use this checklist to verify complete system functionality:

### Backend
- [ ] Health endpoint responds
- [ ] Latest reading returns valid data
- [ ] Historical data retrieves correctly
- [ ] Simulation generates readings
- [ ] Alerts are stored in Firebase
- [ ] AQI calculation is accurate
- [ ] CORS headers allow frontend
- [ ] API documentation loads

### Frontend
- [ ] Page loads without errors
- [ ] All cards display and update
- [ ] AQI gauge renders
- [ ] All 4 charts render and update
- [ ] Google Maps loads
- [ ] Heatmap overlay visible
- [ ] Markers appear and are clickable
- [ ] Time slider works
- [ ] About modal opens/closes
- [ ] Sound toggle works

### Real-Time
- [ ] Firebase WebSocket connected
- [ ] Updates appear within 2 seconds
- [ ] Multiple tabs sync
- [ ] No polling (efficient)

### Alerts
- [ ] Alert banner appears
- [ ] Browser notifications work
- [ ] Alerts panel populates
- [ ] Sound plays (when enabled)
- [ ] Alerts persist in Firebase

### Performance
- [ ] Load time < 3 seconds
- [ ] No memory leaks
- [ ] CPU usage reasonable
- [ ] Network traffic minimal

### Mobile
- [ ] Responsive on phone (< 768px)
- [ ] Cards stack vertically
- [ ] Map is usable
- [ ] Touch interactions work

---

## Troubleshooting Common Issues

### Issue: "Firebase not connected"

**Solution:**
1. Check `serviceAccountKey.json` exists
2. Verify `FIREBASE_DATABASE_URL` in `.env`
3. Check Firebase Console for database status

### Issue: Google Maps shows gray box

**Solution:**
1. Verify API key in `index.html`
2. Check API key restrictions in Google Cloud Console
3. Enable "Maps JavaScript API"

### Issue: Charts not updating

**Solution:**
1. Check browser console for errors
2. Verify Chart.js loaded (check Network tab)
3. Ensure backend is generating data

### Issue: High memory usage

**Solution:**
1. Limit chart data points (already set to 60)
2. Clear markers periodically
3. Check for JavaScript errors causing loops

---

**Testing Complete! ✅**

If all tests pass, your Air Quality Monitoring System is production-ready.
