# 🌍 Smart Air Quality Monitoring System

A complete, production-ready web application that simulates air-quality sensor data using satellite sources and displays it on a real-time, public-friendly dashboard.

## 🎯 System Overview

Smart AI-based air quality monitoring system that:
- **Simulates** air quality sensor data using satellite-based sources (CO₂, PM2.5, Temperature, Humidity)
- **Transmits** live environmental readings to a Firebase Realtime Database
- **Processes** and analyzes the data automatically using cloud services
- **Displays** real-time air quality information through an interactive web dashboard
- **Generates** alerts/notifications when pollution levels cross unsafe thresholds

### Technologies Stack
- **Data Sources**: Sentinel-5P, MODIS, VIIRS (simulated)
- **Backend**: FastAPI (Python) with AI-based data generation
- **Database**: Firebase Realtime Database
- **Frontend**: HTML/CSS/JavaScript + Chart.js + Google Maps API
- **Deployment**: Docker, Render/Railway (backend), Firebase Hosting (frontend)

## 📁 Project Structure

```
air-quality-monitor/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                 # FastAPI application
│   │   ├── satellite_simulator.py  # AI-based data generation
│   │   ├── aqi_calculator.py       # AQI calculation logic
│   │   ├── firebase_service.py     # Firebase integration
│   │   ├── config.py               # Configuration management
│   │   └── models.py               # Data models
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── index.html                  # Main dashboard
│   ├── css/
│   │   └── styles.css              # Styling
│   ├── js/
│   │   ├── app.js                  # Main application logic
│   │   ├── charts.js               # Chart.js configuration
│   │   ├── maps.js                 # Google Maps integration
│   │   ├── alerts.js               # Alert system
│   │   └── firebase-config.js      # Firebase configuration
│   └── assets/
│       └── alert-sound.mp3         # Alert notification sound
├── firebase/
│   ├── firebase.json               # Firebase hosting config
│   ├── .firebaserc
│   └── database.rules.json         # Security rules
├── docs/
│   ├── DEPLOYMENT.md               # Deployment guide
│   ├── FLOWCHART.md                # System flowchart
│   └── CUSTOMIZATION.md            # Customization guide
├── docker-compose.yml
└── README.md
```

## 🚀 Quick Start (Local Development)

### Prerequisites
- Python 3.9+
- Node.js 16+ (for Firebase CLI)
- Firebase account
- Google Maps API key

### 1. Clone and Setup Backend

```powershell
cd backend
cp .env.example .env
# Edit .env and add your Firebase credentials
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 2. Configure Environment Variables

Edit `backend/.env`:
```env
FIREBASE_DATABASE_URL=https://your-project.firebaseio.com
FIREBASE_CREDENTIALS_PATH=./serviceAccountKey.json
GOOGLE_MAPS_API_KEY=YOUR_GOOGLE_MAPS_API_KEY
PM25_THRESHOLD_GOOD=12.0
PM25_THRESHOLD_MODERATE=35.4
PM25_THRESHOLD_UNHEALTHY_SENSITIVE=55.4
PM25_THRESHOLD_UNHEALTHY=150.4
CO2_THRESHOLD_ELEVATED=450
CO2_THRESHOLD_HIGH=1000
```

### 3. Run Backend

```powershell
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be available at: `http://localhost:8000`

### 4. Configure Frontend

Edit `frontend/js/firebase-config.js` with your Firebase config:
```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-app.firebaseapp.com",
  databaseURL: "https://your-app.firebaseio.com",
  projectId: "your-project-id",
  storageBucket: "your-app.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};
```

Edit `frontend/js/maps.js` and add your Google Maps API key.

### 5. Serve Frontend

```powershell
cd frontend
# Option 1: Using Python
python -m http.server 3000

# Option 2: Using Node.js
npx serve -p 3000
```

Frontend will be available at: `http://localhost:3000`

## 🐳 Docker Deployment

### Run with Docker Compose

```powershell
docker-compose up --build
```

This starts:
- Backend API on port 8000
- Frontend on port 3000

## ☁️ Cloud Deployment

### Deploy Backend (Render/Railway)

1. Create a new Web Service
2. Connect your repository
3. Set build command: `pip install -r requirements.txt`
4. Set start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables from `.env.example`
6. Deploy!

### Deploy Frontend (Firebase Hosting)

```powershell
cd frontend
npm install -g firebase-tools
firebase login
firebase init hosting
# Select your project, set public directory to "." (current directory)
firebase deploy --only hosting
```

Your app will be live at: `https://your-project.firebaseapp.com`

## 📊 Features

### ✅ Live Reading Cards
- Real-time CO₂, PM2.5, Temperature, Humidity
- Color-coded status (Good/Moderate/Unhealthy)
- Plain-language health advice
- Accessible, colorblind-safe design

### ✅ Interactive Charts
- Line charts for each parameter (last 1 hour)
- AQI gauge with color bands
- Hover tooltips with plain-language descriptions
- Mobile-responsive, large fonts

### ✅ Real-Time Map
- Google Maps with AQI heatmap overlay
- Clickable markers with sensor readings
- Time-slider animation (last 1 hour)
- Toggle between PM2.5, CO₂, and AQI layers

### ✅ Smart Alerts
- Threshold-based notifications
- Browser push notifications
- Optional sound alerts
- Alert history panel
- Persistent logs in Firebase

## 🔧 Customization

### Modify Thresholds

Edit `backend/.env` or `backend/app/config.py`:

```python
PM25_THRESHOLDS = {
    'good': 12.0,
    'moderate': 35.4,
    'unhealthy_sensitive': 55.4,
    'unhealthy': 150.4
}
```

### Add Real Satellite Data

Replace stub functions in `backend/app/satellite_simulator.py`:

```python
# TODO: Replace with real satellite ingestion
def fetch_sentinel5p_data(lat, lon):
    # Implement real Sentinel-5P API call
    pass
```

See `docs/CUSTOMIZATION.md` for detailed instructions.

## 🧪 Testing & Validation

### Test Backend API

```powershell
# Health check
curl http://localhost:8000/health

# Get latest reading
curl "http://localhost:8000/latest?lat=17.385&lon=78.486"

# Trigger simulation
curl -X POST http://localhost:8000/simulate
```

### Test Frontend Real-Time Updates

1. Open dashboard in browser
2. Watch cards update every few seconds
3. Check chart animations
4. Verify map heatmap updates

### Test Alerts

1. Manually set high PM2.5 value in Firebase
2. Verify alert banner appears
3. Check browser notification
4. Confirm alert logged in Firebase

## 📈 API Documentation

Once backend is running, visit: `http://localhost:8000/docs` for interactive API documentation.

### Key Endpoints

- `GET /latest?lat={lat}&lon={lon}` - Latest air quality estimate
- `GET /history?lat={lat}&lon={lon}&from={timestamp}&to={timestamp}` - Historical data
- `POST /simulate` - Trigger simulation step
- `GET /health` - Service health status

## 🎨 Design Philosophy

- **Public-Friendly**: All text written for non-technical users
- **Accessible**: WCAG 2.1 AA compliant, colorblind-safe palette
- **Real-Time**: Sub-2-second update latency via Firebase listeners
- **Transparent**: Clear disclaimers about satellite-derived estimates
- **Extensible**: Modular architecture for adding real sensors later

## ⚠️ Important Notes

**Data Disclaimer**: Estimates are satellite-derived. They are intended for awareness and educational use only. For critical decisions, use local government data.

**Privacy**: No personal data collected. Location data used only for air quality estimation.

## 🤝 Contributing

Contributions welcome! See extension notes in `docs/CUSTOMIZATION.md` for ideas:
- Add real sensor integration
- Build mobile app
- Implement advanced ML forecasting
- Add more pollutants (O₃, NO₂, SO₂)

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

- Check `docs/` folder for detailed guides
- Review inline code comments
- Open an issue for bugs or questions

---

**Built with ❤️ for public health awareness and education**
#   a i r - q u a l i t y - m o n i t o r 
 
 
