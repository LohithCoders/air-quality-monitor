# 🚀 Deployment Guide

Complete guide for deploying the Air Quality Monitoring System to production.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Backend Deployment (Render/Railway)](#backend-deployment)
3. [Frontend Deployment (Firebase Hosting)](#frontend-deployment)
4. [Docker Deployment](#docker-deployment)
5. [Environment Variables](#environment-variables)
6. [Security Considerations](#security-considerations)
7. [Monitoring & Maintenance](#monitoring--maintenance)
8. [Local Development](#local-development)
9. [CI/CD Pipeline](#cicd-pipeline)

---

## Prerequisites

Before deploying, ensure you have:

- ✅ Firebase project created
- ✅ Firebase Realtime Database enabled
- ✅ Firebase service account key downloaded
- ✅ Google Maps API key obtained
- ✅ Git repository (for Render/Railway deployment)

---

## Backend Deployment

### Option 1: Deploy to Render

**Render** offers free tier for web services with automatic deployments from Git.

#### Steps:

1. **Create Render Account**
   - Go to https://render.com
   - Sign up with GitHub

2. **Create New Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select the `air-quality-monitor` repository

3. **Configure Service**
   ```
   Name: air-quality-backend
   Environment: Python 3
   Region: Choose closest to your users
   Branch: main
   Root Directory: backend
   Build Command: pip install -r requirements.txt
   Start Command: uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```

4. **Add Environment Variables**
   
   Go to "Environment" tab and add:
   
   ```
   FIREBASE_DATABASE_URL=https://your-project-id.firebaseio.com
   FIREBASE_CREDENTIALS_PATH=./serviceAccountKey.json
   GOOGLE_MAPS_API_KEY=your_google_maps_api_key
   PM25_THRESHOLD_GOOD=12.0
   PM25_THRESHOLD_MODERATE=35.4
   PM25_THRESHOLD_UNHEALTHY_SENSITIVE=55.4
   PM25_THRESHOLD_UNHEALTHY=150.4
   CO2_THRESHOLD_NORMAL=450
   CO2_THRESHOLD_ELEVATED=1000
   CO2_THRESHOLD_HIGH=2000
   SIMULATION_INTERVAL_SECONDS=5
   ENABLE_SATELLITE_SIMULATION=true
   LOG_LEVEL=INFO
   ALLOWED_ORIGINS=https://your-frontend-url.web.app,http://localhost:3000
   ```

5. **Add Firebase Service Account**
   
   - Copy contents of `serviceAccountKey.json`
   - Add as a **Secret File** in Render:
     - Go to "Environment" → "Secret Files"
     - Add file: `serviceAccountKey.json`
     - Paste contents

6. **Deploy**
   - Click "Create Web Service"
   - Render will automatically build and deploy
   - Note your service URL: `https://air-quality-backend.onrender.com`
   - Test quickly: `curl https://air-quality-backend.onrender.com/health`

---

### Option 2: Deploy to Railway

**Railway** offers simple deployments with generous free tier.

#### Steps:

1. **Create Railway Account**
   - Go to https://railway.app
   - Sign up with GitHub

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Configure Service**
   - Railway auto-detects Python
   - Add environment variables (same as Render above)
   - Add `serviceAccountKey.json` as a volume or secret

4. **Custom Start Command**
   
   Add to `railway.toml` or set in Railway dashboard:
   ```
   [build]
   builder = "NIXPACKS"
   
   [deploy]
   startCommand = "uvicorn app.main:app --host 0.0.0.0 --port $PORT"
   ```

5. **Deploy**
   - Railway automatically builds and deploys
   - Note your service URL: `https://your-app.railway.app`

---

## Frontend Deployment

### Deploy to Firebase Hosting

Firebase Hosting provides fast, secure hosting for static web apps.

#### Steps:

1. **Install Firebase CLI**
   
   ```powershell
   npm install -g firebase-tools
   ```

2. **Login to Firebase**
   
   ```powershell
   firebase login
   ```

3. **Initialize Firebase Hosting**
   
   Navigate to project root:
   
   ```powershell
   cd c:\LOHITH\Hackathons\Vasavi clg hackathon\air-quality-monitor
   firebase init hosting
   ```
   
   Configuration:
   - Select your Firebase project
   - Public directory: `frontend`
   - Single-page app: `No`
   - Overwrite index.html: `No`

4. **Update Firebase Config**
   
   Edit `frontend/js/firebase-config.js`:
   
   ```javascript
   const firebaseConfig = {
       apiKey: "YOUR_ACTUAL_API_KEY",
       authDomain: "your-project.firebaseapp.com",
       databaseURL: "https://your-project.firebaseio.com",
       projectId: "your-project-id",
       storageBucket: "your-project.appspot.com",
       messagingSenderId: "123456789",
       appId: "1:123456789:web:abc123"
   };
   ```

5. **Update Google Maps API Key**
   
   Edit `frontend/index.html`:
   
   Replace `YOUR_GOOGLE_MAPS_API_KEY` with your actual key

6. **Update Backend URL**
   
   Edit `frontend/js/app.js`:
   
   ```javascript
   const backendURL = 'https://air-quality-backend.onrender.com'; // fallback to local if needed
   // const backendURL = window.location.hostname === 'localhost' ? 'http://localhost:8000' : 'https://air-quality-backend.onrender.com';
   ```

7. **Deploy**
   
   ```powershell
   firebase deploy --only hosting
   ```

8. **Access Your App**
   
   Your app will be live at:
   ```
   https://your-project-id.web.app
   ```

---

## Docker Deployment

### Local Docker Deployment

1. **Setup Environment**
   
   ```powershell
   cd backend
   cp .env.example .env
   # Edit .env with your credentials
   ```

2. **Add Firebase Credentials**
   
   Place `serviceAccountKey.json` in `backend/` directory

3. **Build and Run**
   
   ```powershell
   cd ..
   docker-compose up --build
   ```

4. **Access Services**
   - Backend: http://localhost:8000
   - Frontend: http://localhost:3000

### Production Docker Deployment (VPS/Cloud)

1. **On your server:**
   
   ```bash
   # Clone repository
   git clone https://github.com/your-username/air-quality-monitor.git
   cd air-quality-monitor
   
   # Setup environment
   cd backend
   cp .env.example .env
   nano .env  # Edit with production values
   
   # Add Firebase credentials
   # Upload serviceAccountKey.json to backend/
   
   # Start services
   cd ..
   docker-compose up -d
   ```

2. **Setup Nginx Reverse Proxy** (recommended)
   
   ```nginx
   server {
       listen 80;
       server_name api.yourdomain.com;
       
       location / {
           proxy_pass http://localhost:8000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
   }
   
   server {
       listen 80;
       server_name yourdomain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_set_header Host $host;
       }
   }
   ```

3. **Setup SSL with Let's Encrypt**
   
   ```bash
   sudo apt-get install certbot python3-certbot-nginx
   sudo certbot --nginx -d yourdomain.com -d api.yourdomain.com
   ```

---

## Environment Variables

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `FIREBASE_DATABASE_URL` | Firebase Realtime Database URL | `https://my-app.firebaseio.com` |
| `FIREBASE_CREDENTIALS_PATH` | Path to service account JSON | `./serviceAccountKey.json` |
| `GOOGLE_MAPS_API_KEY` | Google Maps API key | `AIza...` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PM25_THRESHOLD_GOOD` | PM2.5 good threshold | `12.0` |
| `PM25_THRESHOLD_MODERATE` | PM2.5 moderate threshold | `35.4` |
| `CO2_THRESHOLD_ELEVATED` | CO2 elevated threshold | `1000` |
| `SIMULATION_INTERVAL_SECONDS` | Data generation interval | `5` |
| `ENABLE_SATELLITE_SIMULATION` | Enable background simulation | `true` |
| `LOG_LEVEL` | Logging level | `INFO` |
| `ALLOWED_ORIGINS` | CORS origins | `http://localhost:3000` |
| `PORT` | Container/platform port override | `8000` |

---

## Security Considerations

### Firebase Security Rules

Deploy these rules to your Firebase Realtime Database:

```json
{
  "rules": {
    ".read": true,
    ".write": false,
    "readings": {
      ".write": "auth != null"
    },
    "alerts": {
      ".write": "auth != null"
    }
  }
}
```

**Deploy rules:**
```powershell
firebase deploy --only database
```

### API Keys Security

1. **Google Maps API Key:**
   - Restrict to your domain in Google Cloud Console
   - Set HTTP referrer restrictions
   - Enable only required APIs (Maps JavaScript API, Places API)

2. **Firebase API Key:**
   - Already restricted by Firebase security rules
   - Don't expose service account key in frontend

3. **Backend Service Account:**
   - Never commit `serviceAccountKey.json` to Git
   - Use environment variables in production
   - Rotate keys if compromised

---

## Monitoring & Maintenance

### Health Checks

**Backend health endpoint:**
```
GET https://your-backend.com/health
```

**Monitor response time and uptime** using:
- UptimeRobot (free)
- Pingdom
- New Relic

### Logging

**View logs:**

Render:
```
Dashboard → Your Service → Logs
```

Railway:
```
Dashboard → Your Project → Deployments → View Logs
```

Docker:
```powershell
docker-compose logs -f backend
```

### Database Cleanup
---

## Local Development

Start backend (with auto-reload):

```powershell
cd backend
"./venv/Scripts/python.exe" -m uvicorn app.main:app --reload
```

Serve frontend (simple static, e.g. using Python):

```powershell
cd frontend
python -m http.server 3000
```

Visit: `http://localhost:3000` (frontend) and it will call `http://localhost:8000` (backend) if you enable the dynamic backend URL snippet above.

Offline mode: If Firebase credentials are absent, backend falls back to in-memory storage (history & alerts still work for the session).

Smoke test endpoints manually:

```powershell
curl http://localhost:8000/health
curl http://localhost:8000/latest
curl "http://localhost:8000/aqi/calculate?pm25=22"
```

---

## CI/CD Pipeline

The repo includes GitHub Actions workflows:

- `deploy-frontend.yml` – Builds and deploys static frontend (GitHub Pages).
- `backend-ci.yml` – Lints (flake8), type-checks (mypy), runs pytest, then a smoke script verifying `/health`, `/latest`, and AQI calculation.
- `backend-docker.yml` – Builds and pushes Docker image to GHCR plus dry-run container test.

To add more tests, place files under `backend/tests/` using `TestClient`. Example structure:

```python
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)
def test_latest():
   r = client.get('/latest')
   assert r.status_code == 200
```

Caching dependencies: Add `actions/cache` keyed by `requirements.txt` hash for faster installs.

Deployment progression suggestion:
1. CI green (lint/type/tests) →
2. Docker image build & tag release →
3. Deploy to Render/Railway automatically on tag push.

Rollback: redeploy previous Docker image tag or Render previous deployment.


Firebase may accumulate old readings. Clean up periodically:

```javascript
// Run monthly to delete readings older than 7 days
const cutoff = Date.now() - (7 * 24 * 60 * 60 * 1000);
const ref = firebase.database().ref('readings');
ref.orderByChild('timestamp').endAt(cutoff).once('value', snapshot => {
    snapshot.forEach(child => child.ref.remove());
});
```

### Updates & Scaling

1. **Monitor Firebase usage:**
   - Check Firebase Console → Usage tab
   - Free tier: 1GB stored, 10GB downloaded/month

2. **Scale backend:**
   - Render: Upgrade to paid tier for more resources
   - Railway: Automatically scales with usage
   - Docker: Use orchestration (Kubernetes, Docker Swarm)

3. **CDN for frontend:**
   - Firebase Hosting includes CDN automatically
   - For custom domains, consider Cloudflare

---

## Troubleshooting

### Backend won't start

- Check environment variables are set correctly
- Verify `serviceAccountKey.json` exists and is valid
- Check logs for Python errors

### Frontend not updating

- Verify Firebase config is correct
- Check browser console for JavaScript errors
- Ensure CORS is enabled in backend

### Google Maps not loading

- Verify API key is correct
- Check API key restrictions
- Ensure billing is enabled in Google Cloud

---

## Support

For issues or questions:
1. Check logs for error messages
2. Review environment variables
3. Test API endpoints directly
4. Check Firebase Console for database issues

---

**Deployment complete! 🎉**

Your Air Quality Monitoring System is now live and ready to serve users.
