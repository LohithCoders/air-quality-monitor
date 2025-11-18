# 🎯 Visual Feature Guide

## Where to Find Each New Feature

```
┌─────────────────────────────────────────────────────────────┐
│                    HEADER BAR                                │
│  🌍 Air Quality Monitor    [📄][🌙][🔕][📥][🔊][ℹ️]       │
│                              ↑                                │
│                         NEW BUTTON!                           │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│              CURRENT READINGS (Unchanged)                     │
│   [PM2.5]  [CO2]  [Temperature]  [Humidity]                 │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│            AIR QUALITY INDEX (Enhanced)                       │
│   📍 Hyderabad, India                                        │
│   [Gauge]      AQI: 122                                      │
│                Unhealthy for Sensitive Groups                │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│     ✨ HEALTH RECOMMENDATIONS (NEW FEATURE #5)               │
│   ⚠️ Unhealthy for Sensitive Groups                          │
│   Sensitive groups should limit outdoor exposure.            │
│   Recommended Actions:                                       │
│   • 🏠 Stay indoors if you have respiratory conditions       │
│   • 😷 Wear an N95 mask if you must go outside              │
│   • 🚫 Avoid strenuous outdoor activities                   │
│   Current AQI: 122                                           │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│     💡 RECOMMENDED PRODUCTS (NEW FEATURE #3)                 │
│   Based on current air quality conditions                    │
│   ┌─────────┐  ┌─────────┐  ┌─────────┐                    │
│   │[Image]  │  │[Image]  │  │[Image]  │                    │
│   │Purifier │  │N95 Mask │  │Monitor  │                    │
│   │$199     │  │$39      │  │$89      │                    │
│   │[View→]  │  │[View→]  │  │[View→]  │                    │
│   └─────────┘  └─────────┘  └─────────┘                    │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│          TRENDS - LAST HOUR (Unchanged)                       │
│   [PM2.5 Chart]  [CO2 Chart]  [Temp]  [Humidity]            │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│      REAL-TIME MAP (Enhanced - Feature #2)                    │
│   ┌───────────────────────────────────────────┐             │
│   │  Map with markers                          │             │
│   │  Click marker → Popup shows:               │             │
│   │  • AQI: 160                                │             │
│   │  • PM2.5: 128 µg/m³                        │             │
│   │  • CO₂: 445 ppm                            │             │
│   │  • Health: "Avoid outdoor exercise"        │  ← ENHANCED!│
│   └───────────────────────────────────────────┘             │
└─────────────────────────────────────────────────────────────┘

                                          ┌───────────────────┐
                                          │ 📺 AD PANEL       │
                                          │ (NEW FEATURE #4)  │
                                          │                   │
                                          │ Breathe Easier    │
                                          │ Premium purifiers │
                                          │ [Learn More]      │
                                          │                   │
                                          │ • • ○            │ ← Dots
                                          │ [×]              │ ← Close
                                          └───────────────────┘
                                          Bottom-right corner!
```

---

## Feature Locations at a Glance

### 1. Download Report Button (Feature #1)
```
Location: Header bar, left of dark mode button
Icon: 📄
Action: Click → Choose PDF or CSV
```

### 2. Map Popups (Feature #2)
```
Location: Real-Time Air Quality Map section
Icon: Circular markers on map
Action: Click any marker → Popup with health advice
```

### 3. Product Recommendations (Feature #3)
```
Location: Between AQI section and Charts
Title: "💡 Recommended Products"
Layout: 3-column grid (responsive)
```

### 4. Ads Panel (Feature #4)
```
Location: Bottom-right corner (fixed)
Size: 320px × auto
Animation: Slides in from right, rotates every 10s
```

### 5. Health Recommendations (Feature #5)
```
Location: Right after AQI gauge
Title: "Health Recommendations"
Layout: Full-width box with border
```

---

## Interaction Flow

### Download Report
```
1. Click 📄 button
   ↓
2. Modal appears with 2 options
   ↓
3. Click "PDF Report" or "CSV Data"
   ↓
4. File downloads automatically
   ↓
5. Success toast notification
```

### View Map Health Advice
```
1. Scroll to map section
   ↓
2. Click circular marker
   ↓
3. Popup appears showing:
   - Location name
   - AQI (color-coded)
   - Pollutant levels
   - Health advice
   ↓
4. Click elsewhere to close
```

### Product Recommendations
```
1. Scroll to "Recommended Products"
   ↓
2. See 3 products relevant to current AQI
   ↓
3. Click "View Product →"
   ↓
4. Opens affiliate link in new tab
   ↓
5. Click tracked for analytics
```

### Ads Panel
```
1. Look at bottom-right corner
   ↓
2. Ad visible automatically
   ↓
3. Wait 10 seconds → Next ad
   OR
   Click pagination dots → Jump to ad
   OR
   Click × → Close panel
```

### Health Recommendations
```
1. Scroll to health section (below AQI)
   ↓
2. Read current health level
   ↓
3. Review recommended actions
   ↓
4. Updates automatically with new AQI
```

---

## Visual Indicators

### Health Recommendation Colors
```
✅ Good (0-50)           → Green border
⚠️ Moderate (51-100)     → Yellow border
🔶 Unhealthy Sens (101-150) → Orange border
🔴 Unhealthy (151-200)   → Red border
🟣 Very Unhealthy (201-300) → Purple border
🚨 Hazardous (301+)      → Maroon border
```

### Product Card States
```
Default:   White background, subtle shadow
Hover:     Lifted (translateY -5px), larger shadow
           Product link slides right →
```

### Ad Panel States
```
Slide In:  Animates from right (400px → 0)
Active:    Solid indicator dot (white)
Inactive:  Translucent dot (50% opacity)
Hover:     Scale 1.1 on close button
```

---

## Responsive Breakpoints

### Desktop (1200px+)
```
Products:  3 columns
Ads:       320px wide, bottom-right
Health:    Full width with padding
```

### Tablet (768-1199px)
```
Products:  2 columns
Ads:       280px wide, bottom-right
Health:    Full width, reduced padding
```

### Mobile (<768px)
```
Products:  1 column
Ads:       240px wide, bottom-center
Health:    Full width, compact spacing
```

---

## Keyboard Shortcuts

### Download Modal
```
ESC → Close modal
TAB → Navigate between PDF/CSV buttons
ENTER → Download selected format
```

### Map Popups
```
CLICK → Open popup
ESC → Close popup
TAB → Navigate to next marker
```

### Ads Panel
```
Click × → Close panel
Click dot → Jump to specific ad
```

---

## Animation Timings

```
Download Modal:  0.3s fade in
Product Hover:   0.3s ease
Ad Rotation:     10s interval
Ad Slide In:     0.5s from right
Health Update:   0.3s fade
Map Popup:       0.2s scale in
```

---

## Color Palette (New Features)

```
Primary Green:   #2D6A4F
Light Green:     #52B788
Success:         #00E676
Warning:         #FFB703
Error:           #FF0000
Purple:          #8F3F97
Maroon:          #7E0023

Background (Light): #FFFFFF
Background (Dark):  #1E1E2E
```

---

## Z-Index Layers

```
Layer 1000: Ads Panel
Layer 900:  Download Modal
Layer 800:  Toast Notifications
Layer 700:  Map Popups
Layer 600:  Map Markers
Layer 100:  Page Content
```

---

## Mobile Optimizations

### Touch Targets
```
Minimum size: 44×44px
Product cards: Full width tap area
Ad close: Larger touch target
Health box: Scrollable on small screens
```

### Viewport Adjustments
```
Products:     Stack vertically
Ads:          Move to bottom-center
Health:       Reduce font sizes slightly
Download:     Full-width buttons in modal
```

---

## Accessibility Features

### ARIA Labels
```
Download button:  aria-label="Download Report"
Product links:    aria-label="View [Product Name]"
Ad close:         aria-label="Close advertisement"
Health section:   aria-label="Health recommendations"
```

### Keyboard Navigation
```
✅ All interactive elements focusable
✅ Logical tab order
✅ Visible focus indicators
✅ ESC key closes modals
```

### Screen Reader Support
```
✅ Semantic HTML structure
✅ Alt text on images
✅ Descriptive link text
✅ Status updates announced
```

---

## Print Styling

### When User Prints Page
```
Hidden in print:
- Ads panel
- Download button
- Interactive controls

Visible in print:
- Health recommendations (expanded)
- Product recommendations
- Current readings
- Charts
```

---

## Quick Reference Card

```
┌─────────────────────────────────────────┐
│  FEATURE              LOCATION   ICON   │
├─────────────────────────────────────────┤
│  Download Report      Header     📄     │
│  Map Popups          Map        Click  │
│  Products            Below AQI   💡     │
│  Ads                 Bottom-R    📺     │
│  Health              Below AQI   ⚠️     │
└─────────────────────────────────────────┘
```

---

## Testing Quick Checklist

```
□ Header has 📄 button
□ Clicking 📄 opens modal
□ PDF downloads work
□ CSV downloads work
□ Map markers clickable
□ Popups show health advice
□ Products section visible
□ Products change with AQI
□ Ads panel bottom-right
□ Ads rotate every 10s
□ Health box shows advice
□ Health updates with AQI
□ All features work in dark mode
□ Mobile responsive
```

---

## Enjoy Your Enhanced Dashboard! 🎉

All features are visually integrated and work seamlessly together!
