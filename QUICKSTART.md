# 🚀 Quick Start Guide

Get the Air Quality Monitoring System running in 5 minutes!

## Option 1: Run Locally (Recommended for Testing)

### Step 1: Setup Backend

```powershell
# Navigate to backend directory
cd "c:\LOHITH\Hackathons\Vasavi clg hackathon\air-quality-monitor\backend"

# Create Python virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Copy environment template
cp .env.example .env

# IMPORTANT: Edit .env file (optional for demo mode)
# For demo mode, you can skip Firebase setup initially
```

### Step 2: Run Backend

```powershell
# Start the backend API
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Backend is now running at:** `http://localhost:8000`

**Test it:** Open `http://localhost:8000/docs` in browser

---

### Step 3: Setup Frontend

Open a **new PowerShell window**:

```powershell
# Navigate to frontend directory
cd "c:\LOHITH\Hackathons\Vasavi clg hackathon\air-quality-monitor\frontend"

# Serve frontend using Python
python -m http.server 3000
```

**Frontend is now running at:** `http://localhost:3000`

---

### Step 4: Open Dashboard

Open your browser and go to: **`http://localhost:3000`**

🎉 **You should see the dashboard with simulated data!**

The system will work in **demo mode** with simulated data even without Firebase.

---

## Option 2: Run with Docker

If you have Docker installed:

```powershell
cd "c:\LOHITH\Hackathons\Vasavi clg hackathon\air-quality-monitor"

# Start all services
docker-compose up --build
```

- Backend: `http://localhost:8000`
- Frontend: `http://localhost:3000`

---

## Option 3: Full Setup with Firebase (Production-Ready)

### Step 1: Create Firebase Project

1. Go to https://console.firebase.google.com/
2. Click "Add project"
3. Name it: `air-quality-monitor`
4. Enable Google Analytics (optional)
5. Create project

### Step 2: Enable Realtime Database

1. In Firebase Console, click "Realtime Database"
2. Click "Create Database"
3. Choose location (closest to you)
4. Start in **Test Mode** (for now)
5. Click "Enable"

### Step 3: Get Service Account Key

1. Click ⚙️ (Settings) → "Project settings"
2. Go to "Service accounts" tab
3. Click "Generate new private key"
4. Click "Generate key"
5. Save downloaded JSON file as `serviceAccountKey.json`
6. Move it to: `backend/serviceAccountKey.json`

### Step 4: Get Firebase Config

1. In Project settings → "General" tab
2. Scroll to "Your apps"
3. Click web icon (`</>`)
4. Register app: name it "Air Quality Web"
5. Copy the `firebaseConfig` object

### Step 5: Configure Backend

Edit `backend/.env`:

```env
FIREBASE_DATABASE_URL=https://your-project-id-default-rtdb.firebaseio.com
FIREBASE_CREDENTIALS_PATH=./serviceAccountKey.json
ENABLE_SATELLITE_SIMULATION=true
SIMULATION_INTERVAL_SECONDS=5
```

**Replace** `your-project-id` with your actual Firebase project ID.

### Step 6: Configure Frontend

Edit `frontend/js/firebase-config.js`:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "your-project.firebaseapp.com",
    databaseURL: "https://your-project-default-rtdb.firebaseio.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abc123"
};
```

**Paste** the config you copied from Firebase Console.

### Step 7: Get Google Maps API Key (Optional but Recommended)

1. Go to https://console.cloud.google.com/
2. Create a new project or select existing
3. Enable "Maps JavaScript API"
4. Create credentials → API key
5. Copy the API key

Edit `frontend/index.html` (line 17):

```html
<script src="https://maps.googleapis.com/maps/api/js?key=YOUR_ACTUAL_API_KEY&libraries=visualization" defer></script>
```

**Replace** `YOUR_ACTUAL_API_KEY` with your key.

### Step 8: Run with Firebase

```powershell
# Terminal 1: Backend
cd backend
.\venv\Scripts\Activate.ps1
uvicorn app.main:app --reload

# Terminal 2: Frontend
cd frontend
python -m http.server 3000
```

**Open:** `http://localhost:3000`

Now you have **real-time Firebase sync**! 🚀

---

## Verify Everything Works

### ✅ Backend Checklist

1. Open `http://localhost:8000/docs`
2. You should see API documentation
3. Click "GET /health" → "Try it out" → "Execute"
4. Response should show `"status": "healthy"`

### ✅ Frontend Checklist

1. Open `http://localhost:3000`
2. Check that you see:
   - ✅ 4 cards (PM2.5, CO₂, Temperature, Humidity) with numbers
   - ✅ AQI gauge in center
   - ✅ 4 line charts below
   - ✅ Google Maps (or placeholder if no API key)
   - ✅ No errors in browser console (F12)

3. Wait 10 seconds and verify:
   - ✅ Numbers update automatically
   - ✅ Charts add new points
   - ✅ "Last updated" timestamps change

---

## Common Issues & Solutions

### Issue: `ModuleNotFoundError: No module named 'fastapi'`

**Solution:**
```powershell
# Make sure virtual environment is activated
.\venv\Scripts\Activate.ps1

# Reinstall dependencies
pip install -r requirements.txt
```

---

### Issue: Frontend shows "--" in all cards

**Possible causes:**
1. Backend not running
2. CORS issue
3. Firebase not configured (if not in demo mode)

**Solution:**
```powershell
# Check backend is running
curl http://localhost:8000/health

# Check browser console (F12) for errors
# You should see "Firebase initialized successfully" or "Starting demo mode"
```

---

### Issue: Google Maps shows gray box

**Solution:**

**Option 1:** Add valid API key (see Step 7 above)

**Option 2:** Maps will work anyway, just without satellite imagery

---

### Issue: Port already in use

**Solution:**
```powershell
# Find process using port 8000
netstat -ano | findstr :8000

# Kill process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Or use different port
uvicorn app.main:app --port 8001
```

---

## Next Steps

Once everything is running:

1. **Explore the Dashboard**
   - Watch real-time updates
   - Hover over charts
   - Click markers on map
   - Click ℹ️ button to read "About"

2. **Test Alerts**
   - Open `http://localhost:8000/docs`
   - Use POST `/simulate` with count=20
   - Watch for alert banner if PM2.5 goes high

3. **Customize**
   - See `docs/CUSTOMIZATION.md` for threshold changes
   - Edit colors in `frontend/css/styles.css`
   - Modify advice messages in `backend/app/aqi_calculator.py`

4. **Deploy**
   - See `docs/DEPLOYMENT.md` for cloud deployment
   - Deploy backend to Render/Railway
   - Deploy frontend to Firebase Hosting

---

## Useful Commands

### Backend

```powershell
# Run backend
uvicorn app.main:app --reload

# Run with debug logging
uvicorn app.main:app --reload --log-level debug

# Run on custom port
uvicorn app.main:app --port 8080

# Test health endpoint
Invoke-RestMethod http://localhost:8000/health

# Trigger manual simulation
Invoke-RestMethod -Method Post http://localhost:8000/simulate
```

### Frontend

```powershell
# Serve frontend (option 1)
python -m http.server 3000

# Serve frontend (option 2 - if Node.js installed)
npx serve -p 3000
```

### Docker

```powershell
# Start services
docker-compose up

# Start in background
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild and start
docker-compose up --build
```

---

## Getting Help

- **Documentation:** Check `docs/` folder
- **API Docs:** `http://localhost:8000/docs`
- **Issues:** Check browser console (F12) for errors
- **Logs:** Check backend terminal for error messages

---

## Project Structure Quick Reference

```
air-quality-monitor/
├── backend/               # FastAPI backend
│   ├── app/
│   │   ├── main.py       # Main API application
│   │   ├── satellite_simulator.py  # AI data generation
│   │   ├── aqi_calculator.py       # AQI logic
│   │   └── firebase_service.py     # Firebase integration
│   ├── requirements.txt  # Python dependencies
│   └── .env             # Configuration (create from .env.example)
│
├── frontend/             # Web dashboard
│   ├── index.html       # Main page
│   ├── css/styles.css   # Styling
│   └── js/
│       ├── app.js       # Main logic
│       ├── charts.js    # Chart.js integration
│       ├── maps.js      # Google Maps
│       ├── alerts.js    # Alert system
│       └── firebase-config.js  # Firebase config
│
├── firebase/            # Firebase configuration
├── docs/               # Documentation
│   ├── DEPLOYMENT.md
│   ├── CUSTOMIZATION.md
│   ├── FLOWCHART.md
│   └── TESTING.md
│
├── docker-compose.yml  # Docker setup
└── README.md          # Main documentation
```

---

**You're all set! 🎉**

The Air Quality Monitoring System is now running. Enjoy exploring the real-time dashboard!
