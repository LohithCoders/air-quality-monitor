# New Features Documentation

## Overview

This document describes the 5 new features added to the Air Quality Monitoring system without modifying any existing functionality.

---

## 1. PDF/CSV Report Download Feature

### Description
Users can download comprehensive air quality reports in PDF or CSV format containing today's readings, trends, and health recommendations.

### Implementation

**Backend (`backend/app/routes/reports.py`):**
- New router with `/download/report` endpoint
- Supports `?type=pdf` or `?type=csv` query parameter
- Generates reports using reportlab (PDF) or CSV module
- Includes:
  - Today's AQI values
  - Recent readings table
  - Health recommendations
  - Data trends

**Frontend:**
- Download Report button in header (📄 icon)
- Modal with format selection (PDF/CSV)
- Automatic file download
- Success/error notifications

### Usage
```bash
# From frontend
Click "📄" button → Select format → Download starts

# Direct API call
GET http://localhost:8000/download/report?type=pdf
GET http://localhost:8000/download/report?type=csv
```

### Features
- **PDF Report**: Formatted document with charts, tables, and health advice
- **CSV Report**: Raw data for analysis in Excel/Google Sheets
- **Date-stamped filenames**: `air_quality_report_2024-01-15.pdf`
- **Last 24 hours data**: Comprehensive daily summary

---

## 2. Google Maps Marker Popups With Health Advice

### Description
Interactive map markers display detailed air quality information and context-aware health recommendations when clicked.

### Implementation

**Map Enhancement (`frontend/js/maps-fallback.js`):**
- Existing markers enhanced with rich popups
- Each popup shows:
  - Location name
  - Current AQI (large, color-coded number)
  - AQI category (Good, Moderate, etc.)
  - PM2.5 levels
  - CO₂ levels
  - Health advice specific to current AQI

**Popup Content:**
```html
<popup>
  <city-name>
  <aqi-badge> (color-coded)
  <pollutant-levels>
  <health-advice>
</popup>
```

### Usage
- Click any circular marker on map
- Popup appears with detailed information
- Close popup by clicking X or clicking elsewhere

### Health Advice Examples
- **AQI 0-50**: "Safe to go outside"
- **AQI 51-100**: "Sensitive groups should limit outdoor activity"
- **AQI 101-150**: "Avoid outdoor exercise; consider N95 mask"
- **AQI >200**: "Stay indoors; use air purifiers"

---

## 3. Affiliate Recommendation Card (Monetization)

### Description
Dynamic product recommendations based on current air quality conditions. Shows air purifiers, masks, or plants depending on AQI levels.

### Implementation

**Module (`frontend/js/monetization.js`):**
- `initializeAffiliateRecommendations()` - Setup function
- `updateAffiliateRecommendations()` - Updates based on AQI
- `trackAffiliateClick()` - Analytics tracking

**Frontend (`frontend/index.html`):**
- New "Recommended Products" section
- Grid layout with product cards
- Each card shows:
  - Product image
  - Product name
  - Description
  - "View Product →" link

**Product Logic:**
```javascript
if (AQI > 150) → Show masks & purifiers
if (AQI > 100) → Show air purifiers
if (AQI < 75) → Show indoor plants
Always show → Air quality monitors
```

### Product Structure
```javascript
{
  id: 'purifier1',
  name: 'HEPA Air Purifier Pro',
  image: 'url',
  link: 'affiliate-link',
  category: 'purifier',
  minAQI: 100,
  description: 'Removes 99.97% of pollutants'
}
```

### Customization
1. Edit `affiliateProducts` array in `monetization.js`
2. Add products to Firebase under `affiliate_products/`
3. Set minAQI/maxAQI thresholds
4. Add affiliate tracking IDs to links

### Analytics
- Click tracking via `trackAffiliateClick(productId)`
- Can integrate with Firebase Analytics
- Stores which products convert at different AQI levels

---

## 4. Context-Aware Ads Panel (Monetization)

### Description
Non-intrusive advertising panel in bottom-right corner. Rotates ads every 10 seconds with click tracking.

### Implementation

**Module (`frontend/js/monetization.js`):**
- `initializeAdsPanel()` - Initialize ads
- `startAdRotation()` - Auto-rotate every 10s
- `displayCurrentAd()` - Render current ad
- `trackAdClick()` - Analytics

**Frontend (`frontend/index.html`):**
- Fixed position panel (bottom-right)
- Smooth animations
- Close button (×)
- Pagination dots

**Ad Structure:**
```javascript
{
  id: 'ad1',
  title: 'Breathe Easier',
  description: 'Premium air purifiers on sale!',
  image: 'url',
  link: 'advertiser-url',
  backgroundColor: '#2D6A4F'
}
```

### Features
- **Auto-rotation**: Cycles through ads every 10 seconds
- **Manual navigation**: Click dots to jump to specific ad
- **Closeable**: Users can close panel anytime
- **Responsive**: Adapts to mobile screens
- **Click tracking**: Records ad performance

### Positioning
```css
position: fixed;
bottom: 20px;
right: 20px;
width: 320px;
```

### Customization
1. Edit `adsData` array in `monetization.js`
2. Add ads to Firebase under `ads/`
3. Customize background colors
4. Adjust rotation interval (default: 10s)

---

## 5. Health Recommendation Box

### Description
Real-time health guidance that updates automatically based on current AQI. Provides actionable advice for different pollution levels.

### Implementation

**Module (`frontend/js/health-recommendations.js`):**
- `updateHealthRecommendations(aqi, category)` - Main update function
- `showHealthTip(aqi)` - Toast notifications
- `getHealthColor(aqi)` - Color coding

**Frontend (`frontend/index.html`):**
- New "Health Recommendations" section
- Appears below AQI gauge
- Color-coded border (green → yellow → red → purple → maroon)

**Content Levels:**

| AQI Range | Level | Icon | Advice |
|-----------|-------|------|--------|
| 0-50 | Excellent | ✅ | Safe for outdoor activities |
| 51-100 | Moderate | ⚠️ | Sensitive groups be cautious |
| 101-150 | Unhealthy for Sensitive | 🔶 | Limit outdoor exposure |
| 151-200 | Unhealthy | 🔴 | Avoid prolonged outdoor activities |
| 201-300 | Very Unhealthy | 🟣 | Stay indoors |
| 301+ | Hazardous | 🚨 | HEALTH ALERT - DO NOT GO OUTSIDE |

### Recommended Actions

Each level includes specific, actionable recommendations:

**Good (0-50):**
- 🏃 Perfect for jogging
- 🚴 Great for cycling
- 🧒 Children can play outside
- 🪟 Open windows for fresh air

**Hazardous (301+):**
- 🏠 DO NOT GO OUTSIDE
- 😷 N100 respirator for emergencies only
- 💨 Seal home, run air purifiers
- 🚑 Seek medical attention for symptoms
- 📞 Follow emergency advisories

### Auto-Update
Updates automatically when:
1. New reading arrives from API
2. Demo mode generates new data (every 3s)
3. Location search changes AQI

### Styling
- Color-coded left border
- Large icon indicators
- Clear typography
- Hover effects
- Dark mode support

---

## Integration Points

### App Initialization
```javascript
// In app.js initializeApp()
initializeHealthRecommendations();
initializeAffiliateRecommendations();
initializeAdsPanel();
```

### Data Flow
```
New Reading
    ↓
handleNewReading()
    ↓
├→ updateHealthRecommendations()
├→ updateAQIForRecommendations()
└→ showHealthTip()
```

### Event Handlers
```javascript
// Download button
document.getElementById('downloadReportBtn')
  .addEventListener('click', () => {
    showDownloadModal();
  });

// Ad close
document.getElementById('adClose')
  .addEventListener('click', closeAd);
```

---

## API Endpoints

### New Endpoints

1. **Download Report**
   ```
   GET /download/report?type=pdf
   GET /download/report?type=csv
   ```
   - Returns: File download (PDF or CSV)
   - No authentication required

### Existing Endpoints (Unchanged)
- `GET /latest` - Latest reading
- `GET /history` - Historical data
- `GET /alerts` - Alert notifications
- All existing endpoints work exactly as before

---

## File Structure

### New Files Created
```
backend/
  app/
    routes/
      reports.py          # PDF/CSV generation

frontend/
  js/
    monetization.js       # Affiliate + Ads
    health-recommendations.js  # Health guidance

FIREBASE_MONETIZATION_SETUP.md  # Firebase structure guide
NEW_FEATURES_DOCUMENTATION.md   # This file
```

### Modified Files
```
backend/
  app/
    main.py              # Added reports router
  requirements.txt       # Added reportlab

frontend/
  index.html            # Added new sections + modal + scripts
  js/
    app.js              # Added initialization + event handlers
  css/
    styles.css          # Added styles for new features
```

---

## Dependencies

### Backend
```bash
# New dependency
pip install reportlab==4.0.7

# Install all
cd backend
pip install -r requirements.txt
```

### Frontend
No new dependencies - uses vanilla JavaScript

---

## Configuration

### Environment Variables (Optional)
```bash
# .env (if using Firebase for products/ads)
FIREBASE_DATABASE_URL=https://your-project.firebaseio.com
```

### Default Mode
All features work in **demo mode** without any configuration:
- Uses built-in sample products
- Uses built-in sample ads
- Generates reports from demo data
- No API keys needed

---

## Testing

### Feature 1: Report Download
1. Click 📄 button in header
2. Select PDF or CSV
3. Check Downloads folder
4. Verify file contains today's data

### Feature 2: Map Popups
1. Go to map section
2. Click any circular marker
3. Verify popup shows AQI + health advice
4. Try different locations

### Feature 3: Affiliate Products
1. Scroll to "Recommended Products"
2. Change location to high AQI area (Delhi)
3. Verify masks/purifiers appear
4. Change to low AQI area
5. Verify plants appear

### Feature 4: Ads Panel
1. Check bottom-right corner
2. Wait 10 seconds
3. Verify ad rotates
4. Click pagination dots
5. Click close button

### Feature 5: Health Recommendations
1. Scroll to "Health Recommendations"
2. Change location (affects AQI)
3. Verify advice updates
4. Check color-coded border changes

---

## Troubleshooting

### PDF Download Not Working
```bash
# Install reportlab
pip install reportlab

# Restart backend
cd backend
uvicorn app.main:app --reload
```

### Products Not Showing
- Check browser console for errors
- Verify `monetization.js` is loaded
- Check `affiliateProducts` array has data

### Ads Not Rotating
- Check `adsData` array in `monetization.js`
- Verify `initializeAdsPanel()` is called
- Check browser console

### Health Box Not Updating
- Verify `health-recommendations.js` is loaded
- Check `updateHealthRecommendations()` is called in `handleNewReading()`
- Inspect element ID: `healthRecommendations`

---

## Performance

### Bundle Size Impact
- `monetization.js`: ~8 KB
- `health-recommendations.js`: ~5 KB
- Total CSS additions: ~12 KB
- **Total increase: ~25 KB** (minimal impact)

### Load Time
- All features load asynchronously
- No blocking operations
- Ads/products cached in memory

### Network Requests
- Report download: 1 request per download
- Products/Ads: Loaded once at startup
- No continuous polling

---

## Security Considerations

### Affiliate Links
- Use `rel="noopener noreferrer"` on all links
- Sanitize product data if loading from Firebase
- Implement click fraud detection

### Ad Content
- Validate ad URLs before loading
- Restrict ad sources
- Implement content security policy

### Report Downloads
- Rate limiting recommended (backend)
- Validate date ranges
- Sanitize user inputs

---

## Future Enhancements

### Possible Additions
1. **A/B Testing**: Test different product placements
2. **Personalization**: Remember user preferences
3. **Email Reports**: Schedule daily/weekly reports
4. **Comparison Reports**: Compare different time periods
5. **Custom Ad Targeting**: Based on location/time

### Scaling Considerations
- Implement Redis for ad caching
- Use CDN for product images
- Add database indices for analytics
- Implement report queue for heavy usage

---

## Support

### Common Issues
1. **Reports empty**: Wait for demo data to generate (30s)
2. **Ads not showing**: Check `#adsPanel` element exists
3. **Products wrong for AQI**: Check AQI thresholds in product data

### Debug Mode
```javascript
// Enable debug logging
localStorage.setItem('debug', 'true');

// Check feature initialization
console.log('Features initialized:', {
  health: typeof updateHealthRecommendations,
  affiliate: typeof updateAQIForRecommendations,
  ads: typeof initializeAdsPanel
});
```

---

## License
All new features maintain the same license as the original project.

## Author
Added to existing Air Quality Monitoring System

## Version
1.1.0 - New Features Release
