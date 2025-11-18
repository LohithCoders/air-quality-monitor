# Deployment Guide - Air Quality Monitor

## 🚀 Quick Deploy Options

Your Air Quality Monitor can be deployed in multiple ways. Choose the option that works best for you:

---

## Option 1: GitHub Pages (Frontend Only - Recommended for Demo)

### Prerequisites
- GitHub account
- Git installed

### Steps

1. **Initialize Git (if not already done)**
```powershell
cd "c:\LOHITH\Hackathons\Vasavi clg hackathon\air-quality-monitor"
git init
git add .
git commit -m "Initial commit - Air Quality Monitor"
```

2. **Create GitHub Repository**
- Go to https://github.com/new
- Name it: `air-quality-monitor`
- Don't initialize with README
- Click "Create repository"

3. **Push to GitHub**
```powershell
git remote add origin https://github.com/YOUR_USERNAME/air-quality-monitor.git
git branch -M main
git push -u origin main
```

4. **Enable GitHub Pages**
- Go to your repository settings
- Click "Pages" in the sidebar
- Source: Deploy from a branch
- Branch: `main` → `/frontend` folder
- Click "Save"

5. **Your site will be live at:**
```
https://YOUR_USERNAME.github.io/air-quality-monitor/
```

**Note:** Backend features (PDF/CSV reports) won't work with GitHub Pages alone. Use demo mode.

---

## Option 2: Vercel (Full Stack - Easiest)

### Prerequisites
- Vercel account (sign up at https://vercel.com)
- GitHub repository (see Option 1, steps 1-3)

### Steps

1. **Install Vercel CLI**
```powershell
npm install -g vercel
```

2. **Login to Vercel**
```powershell
vercel login
```

3. **Deploy**
```powershell
cd "c:\LOHITH\Hackathons\Vasavi clg hackathon\air-quality-monitor"
vercel
```

4. **Follow the prompts:**
- Set up and deploy? **Y**
- Which scope? Select your account
- Link to existing project? **N**
- What's your project's name? `air-quality-monitor`
- In which directory is your code located? **./frontend**
- Want to override settings? **N**

5. **Deploy to production**
```powershell
vercel --prod
```

**Your site will be live at:** `https://air-quality-monitor-YOUR_USERNAME.vercel.app`

---

## Option 3: Netlify (Full Stack)

### Prerequisites
- Netlify account (sign up at https://netlify.com)

### Steps

1. **Install Netlify CLI**
```powershell
npm install -g netlify-cli
```

2. **Login to Netlify**
```powershell
netlify login
```

3. **Initialize and Deploy**
```powershell
cd "c:\LOHITH\Hackathons\Vasavi clg hackathon\air-quality-monitor"
netlify init
```

4. **Follow the prompts:**
- Create & configure a new site
- Team: Select your team
- Site name: `air-quality-monitor` (or leave blank for random)
- Build command: Leave empty (press Enter)
- Publish directory: `frontend`

5. **Deploy**
```powershell
netlify deploy --prod
```

**Your site will be live at:** `https://air-quality-monitor.netlify.app`

---

## Option 4: Render (Backend + Frontend)

### For Backend API

1. **Go to https://render.com**
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - Name: `air-quality-api`
   - Environment: `Python 3`
   - Build Command: `pip install -r backend/requirements.txt`
   - Start Command: `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Instance Type: `Free`

5. Add Environment Variables:
   - `PYTHON_VERSION`: `3.11.0`

6. Click "Create Web Service"

### For Frontend

1. Click "New +" → "Static Site"
2. Connect same repository
3. Configure:
   - Name: `air-quality-monitor`
   - Publish directory: `frontend`
4. Click "Create Static Site"

**Update frontend to use your API URL:**
Edit `frontend/js/app.js` and update the API endpoint to your Render backend URL.

---

## Option 5: Railway (Full Stack - Fastest)

### Prerequisites
- Railway account (sign up at https://railway.app)

### Steps

1. **Go to https://railway.app**
2. Click "Start a New Project"
3. Select "Deploy from GitHub repo"
4. Connect and select your `air-quality-monitor` repository
5. Railway auto-detects Python and deploys backend
6. Click "Generate Domain" for public URL

**Your backend API will be live immediately!**

For frontend, add a new service:
1. Click "+ New"
2. Select "GitHub Repo"
3. Choose same repository
4. Set Root Directory: `frontend`
5. Click "Generate Domain"

---

## 🔧 Configuration After Deployment

### Update API Endpoints

If you deployed backend and frontend separately, update the frontend to point to your backend:

**Edit `frontend/js/app.js`:**
```javascript
// Add this at the top of the file
const API_BASE_URL = 'https://your-backend-url.com';

// Update fetch calls to use API_BASE_URL
// Example:
fetch(`${API_BASE_URL}/download/report?type=pdf`)
```

### Environment Variables Needed

For backend deployment, you may need:
- `PORT`: Auto-provided by hosting platform
- `FIREBASE_CREDENTIALS`: If using Firebase (optional)

---

## 📱 Quick Deploy Commands Summary

### GitHub Pages
```powershell
git init
git add .
git commit -m "Deploy Air Quality Monitor"
git remote add origin https://github.com/YOUR_USERNAME/air-quality-monitor.git
git push -u origin main
# Then enable in GitHub Settings → Pages
```

### Vercel
```powershell
npm install -g vercel
vercel login
vercel --prod
```

### Netlify
```powershell
npm install -g netlify-cli
netlify login
netlify init
netlify deploy --prod
```

### Railway
Just connect your GitHub repo at https://railway.app - zero config needed!

---

## 🎯 Recommended Deployment Strategy

**For Hackathon/Demo:**
- **Frontend**: GitHub Pages (free, fast, reliable)
- **Backend**: Railway (free tier, auto-deploy, zero config)

**For Production:**
- **Full Stack**: Vercel (serverless, fast, generous free tier)
- **Alternative**: Netlify (similar to Vercel)

---

## 🔍 Testing Your Deployment

After deployment, test these features:

1. ✅ Homepage loads with AQI gauge
2. ✅ Map displays with markers
3. ✅ Charts show historical data
4. ✅ Health recommendations update
5. ✅ Product recommendations display
6. ✅ Dark mode toggle works
7. ✅ Location search functions
8. ✅ PDF/CSV download (if backend deployed)

---

## 🐛 Troubleshooting

### Frontend loads but no data
- Check if backend is running (visit backend URL directly)
- Verify API endpoint in `frontend/js/app.js`
- Check browser console for CORS errors

### PDF downloads not working
- Ensure backend is deployed and accessible
- Check backend has `reportlab` installed
- Verify API endpoint in download button

### Images not loading
- Check image URLs are accessible
- Look for CORS issues in console
- Verify CDN links are working

### Dark mode not persisting
- Clear browser localStorage
- Check `styles.css` is loading correctly

---

## 🔐 Security Notes

Before deploying to production:

1. **Remove sensitive data** from code
2. **Use environment variables** for API keys
3. **Enable HTTPS** (auto-enabled on most platforms)
4. **Set up CORS** properly in backend
5. **Add rate limiting** to prevent abuse

---

## 📊 Post-Deployment

### Custom Domain (Optional)

All platforms support custom domains:

**Vercel/Netlify:**
1. Go to project settings
2. Add custom domain
3. Update DNS records with your domain provider

**GitHub Pages:**
1. Add `CNAME` file to frontend folder
2. Update DNS records

### Monitoring

- **Vercel/Netlify**: Built-in analytics available
- **Railway**: View logs in dashboard
- **GitHub Pages**: Use Google Analytics

---

## 🎉 You're Done!

Your Air Quality Monitor is now live and accessible worldwide!

Share your deployment URL:
- **GitHub Pages**: `https://YOUR_USERNAME.github.io/air-quality-monitor/`
- **Vercel**: `https://air-quality-monitor.vercel.app`
- **Netlify**: `https://air-quality-monitor.netlify.app`
- **Railway**: `https://air-quality-monitor.up.railway.app`

---

## 📞 Need Help?

Check documentation in:
- `QUICK_START_NEW_FEATURES.md`
- `NEW_FEATURES_DOCUMENTATION.md`
- `README.md`

Happy Deploying! 🚀
