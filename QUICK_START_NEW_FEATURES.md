# Quick Start Guide - New Features

## 🚀 Getting Started in 5 Minutes

### Step 1: Install Dependencies
```bash
cd backend
pip install reportlab==4.0.7
```

### Step 2: Start Backend (if not running)
```bash
cd backend
python -m uvicorn app.main:app --reload
```

### Step 3: Open Frontend
Open `frontend/index.html` in browser or use Live Server

### Step 4: Try New Features

✅ All features work immediately - no configuration needed!

---

## 🎯 Feature Quick Access

### 1. Download Report
- **Location**: Header bar (📄 icon)
- **Action**: Click → Select PDF or CSV → Download
- **Result**: Get comprehensive air quality report

### 2. Map Popups
- **Location**: Real-Time Air Quality Map section
- **Action**: Click any circular marker
- **Result**: See detailed AQI info + health advice

### 3. Product Recommendations
- **Location**: Scroll down to "Recommended Products" section
- **Action**: Automatic - updates based on AQI
- **Result**: See relevant air purifiers, masks, or plants

### 4. Ads Panel
- **Location**: Bottom-right corner
- **Action**: Automatic rotation every 10s
- **Result**: Click ads or close panel with ×

### 5. Health Recommendations
- **Location**: Below AQI gauge
- **Action**: Automatic - updates with new readings
- **Result**: Get specific health advice for current conditions

---

## 📊 Testing Each Feature

### Test 1: Report Download (30 seconds)
```
1. Wait 30 seconds for demo data to generate
2. Click 📄 button in header
3. Click "PDF Report"
4. Check Downloads folder
✅ Success: PDF file with today's data
```

### Test 2: Map Health Popups (10 seconds)
```
1. Scroll to "Real-Time Air Quality Map"
2. Click the marker labeled "New Delhi"
3. Read the popup content
✅ Success: Popup shows AQI 160 + health advice
```

### Test 3: Dynamic Products (15 seconds)
```
1. Scroll to "Recommended Products"
2. Note current products (likely purifiers)
3. Search for "Stockholm" (low AQI)
4. Products change to indoor plants
✅ Success: Products adapt to air quality
```

### Test 4: Ad Rotation (15 seconds)
```
1. Look at bottom-right corner
2. Note the ad title
3. Wait 10 seconds
4. Ad changes to next one
5. Click pagination dots to navigate
✅ Success: Ads rotate automatically
```

### Test 5: Health Guidance (10 seconds)
```
1. Scroll to "Health Recommendations"
2. Note the advice (e.g., "Avoid outdoor exercise")
3. Search for "Reykjavik" (good AQI)
4. Advice changes to "Perfect for outdoor activities"
✅ Success: Advice updates with AQI
```

---

## 🎨 Customization Examples

### Add New Product
Edit `frontend/js/monetization.js`:
```javascript
{
    id: 'my-product',
    name: 'Smart Air Monitor',
    image: 'https://example.com/image.jpg',
    link: 'https://affiliate-link.com',
    category: 'monitor',
    minAQI: 0,  // Always show
    description: 'Track air quality in real-time'
}
```

### Add New Ad
Edit `frontend/js/monetization.js`:
```javascript
{
    id: 'my-ad',
    title: 'Limited Offer',
    description: 'Save 30% on air purifiers',
    link: 'https://advertiser.com',
    backgroundColor: '#FF5733'
}
```

### Customize Health Messages
Edit `frontend/js/health-recommendations.js`:
```javascript
if (aqi <= 50) {
    title = 'Your Custom Title';
    advice = 'Your custom advice message';
    activities = [
        '✨ Your custom recommendation'
    ];
}
```

---

## 🔧 API Examples

### Download PDF Report
```bash
# Direct download
curl -o report.pdf "http://localhost:8000/download/report?type=pdf"
```

### Download CSV Report
```bash
# Direct download
curl -o report.csv "http://localhost:8000/download/report?type=csv"
```

### Check API Documentation
```
Open browser: http://localhost:8000/docs
```

---

## 💡 Pro Tips

### Tip 1: Generate More Data
```javascript
// In browser console
for (let i = 0; i < 60; i++) {
    // Generates 60 minutes of sample data
    // Automatically happens in demo mode
}
```

### Tip 2: Test Different AQI Levels
```
Search these cities:
- Stockholm: AQI ~25 (Good) → Shows plants
- London: AQI ~65 (Moderate) → Shows monitors
- Delhi: AQI ~160 (Unhealthy) → Shows purifiers + masks
```

### Tip 3: Dark Mode Support
```
All new features fully support dark mode!
Click 🌙 in header to toggle
```

### Tip 4: Mobile Responsive
```
All features adapt to mobile screens
- Ads panel moves to bottom
- Products stack vertically
- Health recommendations resize
```

---

## 🐛 Quick Troubleshooting

### Problem: PDF Download Shows Error
**Solution:**
```bash
pip install reportlab==4.0.7
# Restart backend
```

### Problem: No Products Showing
**Solution:**
```javascript
// Check browser console
// Verify monetization.js is loaded
// Look for: "Affiliate recommendations module initialized"
```

### Problem: Ads Not Appearing
**Solution:**
```javascript
// Check element exists
console.log(document.getElementById('adsPanel'));
// Should not be null
```

### Problem: Health Box Empty
**Solution:**
```
Wait 30 seconds for demo data
Or search for a location to trigger update
```

---

## 📱 Mobile Testing

### Responsive Breakpoints
- **Desktop**: Full layout (1200px+)
- **Tablet**: Adjusted layout (768px+)
- **Mobile**: Stacked layout (<768px)

### Mobile-Specific Features
- Ads panel smaller (280px wide)
- Product grid single column
- Health box compact view
- Touch-friendly buttons

---

## 🎯 Success Metrics

After implementing, you should see:
- ✅ Download button in header
- ✅ Map markers with clickable popups
- ✅ "Recommended Products" section
- ✅ Ad panel bottom-right
- ✅ "Health Recommendations" section
- ✅ All features update with AQI changes
- ✅ Dark mode works perfectly
- ✅ Mobile responsive

---

## 📚 Next Steps

1. **Customize Products**: Add your affiliate links
2. **Add Real Ads**: Replace placeholder ads
3. **Firebase Integration**: Set up product/ad management
4. **Analytics**: Track clicks and conversions
5. **Deploy**: Push to production

---

## 🤝 Support

### Documentation
- **Full Guide**: `NEW_FEATURES_DOCUMENTATION.md`
- **Firebase Setup**: `FIREBASE_MONETIZATION_SETUP.md`
- **Original README**: `README.md`

### Debug Mode
```javascript
// Enable in browser console
localStorage.setItem('debug', 'true');
location.reload();
```

---

## ✨ Demo Mode

Everything works without any setup:
- ✅ Sample air quality data
- ✅ Default affiliate products
- ✅ Sample ads
- ✅ Health recommendations
- ✅ PDF/CSV reports
- ✅ No API keys needed
- ✅ No Firebase required

Just open and use! 🎉
