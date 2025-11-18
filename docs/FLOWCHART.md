# 🔄 System Flowchart & Methodology

## Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         SATELLITE DATA SOURCES                          │
│                       (Real or Simulated Feeds)                         │
└────────────┬────────────────────┬────────────────────┬─────────────────┘
             │                    │                    │
             ▼                    ▼                    ▼
    ┌────────────────┐   ┌────────────────┐   ┌────────────────┐
    │  Sentinel-5P   │   │     MODIS      │   │     VIIRS      │
    │                │   │                │   │                │
    │  • CO₂         │   │  • AOD → PM2.5 │   │  • Humidity    │
    │  • NO₂         │   │  • Temperature │   │  • Fire Data   │
    │  • PM2.5       │   │  • Land Temp   │   │  • Nightlights │
    └────────┬───────┘   └────────┬───────┘   └────────┬───────┘
             │                    │                    │
             └────────────────────┼────────────────────┘
                                  │
                                  ▼
                    ┌──────────────────────────┐
                    │  DATA INGESTION LAYER    │
                    │  (Backend - FastAPI)     │
                    │                          │
                    │  • Fetch raw data        │
                    │  • Apply QA masks        │
                    │  • Handle missing data   │
                    │  • Retry/fallback logic  │
                    └────────────┬─────────────┘
                                  │
                                  ▼
                    ┌──────────────────────────┐
                    │  PREPROCESSING LAYER     │
                    │                          │
                    │  • Spatial interpolation │
                    │  • Temporal smoothing    │
                    │  • Bias correction       │
                    │  • Unit normalization    │
                    └────────────┬─────────────┘
                                  │
                                  ▼
                    ┌──────────────────────────┐
                    │  AI SIMULATION ENGINE    │
                    │  (satellite_simulator.py)│
                    │                          │
                    │  • Diurnal patterns      │
                    │  • Meteorological models │
                    │  • Spatial variability   │
                    │  • Autocorrelation       │
                    │  • Noise injection       │
                    └────────────┬─────────────┘
                                  │
                                  ▼
                    ┌──────────────────────────┐
                    │   DATA FUSION ENGINE     │
                    │                          │
                    │  • Multi-source weighted │
                    │    averaging             │
                    │  • Uncertainty           │
                    │    quantification        │
                    │  • Quality control flags │
                    └────────────┬─────────────┘
                                  │
                                  ▼
                    ┌──────────────────────────┐
                    │    AQI CALCULATION       │
                    │    (aqi_calculator.py)   │
                    │                          │
                    │  • PM2.5 → AQI (EPA)     │
                    │  • Health categorization │
                    │  • Threshold evaluation  │
                    │  • Guidance generation   │
                    └────────────┬─────────────┘
                                  │
                                  ▼
                    ┌──────────────────────────┐
                    │   ALERT EVALUATION       │
                    │                          │
                    │  • Compare to thresholds │
                    │  • Generate alert records│
                    │  • Severity assignment   │
                    └────────────┬─────────────┘
                                  │
                ┌─────────────────┴─────────────────┐
                │                                   │
                ▼                                   ▼
    ┌─────────────────────┐           ┌─────────────────────┐
    │  FIREBASE REALTIME  │           │    REST API         │
    │      DATABASE       │◄──────────┤    ENDPOINTS        │
    │                     │           │                     │
    │  • /readings        │           │  GET /latest        │
    │  • /latest          │           │  GET /history       │
    │  • /alerts          │           │  POST /simulate     │
    │  • /metadata        │           │  GET /health        │
    └──────────┬──────────┘           └─────────────────────┘
               │
               │ Real-time Sync
               │
               ▼
    ┌──────────────────────────────────────────────────┐
    │              FRONTEND (Web Dashboard)            │
    └──────────────────────────────────────────────────┘
               │
     ┌─────────┼─────────┬─────────┬──────────┐
     │         │         │         │          │
     ▼         ▼         ▼         ▼          ▼
┌────────┐ ┌───────┐ ┌──────┐ ┌──────┐ ┌──────────┐
│ Live   │ │Charts │ │ AQI  │ │ Map  │ │ Alerts   │
│ Cards  │ │(Chart │ │Gauge │ │(GMaps│ │ Panel    │
│        │ │  .js) │ │      │ │  API)│ │          │
└────────┘ └───────┘ └──────┘ └──────┘ └──────────┘
     │         │         │         │          │
     └─────────┴─────────┴─────────┴──────────┘
                        │
                        ▼
                ┌───────────────┐
                │     USER      │
                │               │
                │ • Sees data   │
                │ • Gets alerts │
                │ • Understands │
                │   air quality │
                └───────────────┘
```

---

## Detailed Processing Steps

### 1. **Satellite Data Ingestion**

**Inputs:**
- Sentinel-5P: CO₂, NO₂, aerosol data (simulated)
- MODIS: Aerosol Optical Depth (AOD), surface temperature
- VIIRS: Humidity proxy, fire detection

**Processing:**
```
FOR each satellite source:
    1. Fetch latest available data for location (lat, lon)
    2. Check quality flags (cloud cover, retrieval errors)
    3. IF quality is poor:
        - Use cached previous value
        - OR blend with neighboring grid cells
    4. Apply unit conversions (e.g., AOD → PM2.5 estimate)
    5. Store with timestamp and uncertainty metric
END FOR
```

**Outputs:**
- Raw measurements with QA flags
- Uncertainty estimates per source

---

### 2. **Preprocessing & Smoothing**

**Goal:** Reduce noise and improve accuracy

**Algorithm:**
```python
# Temporal smoothing (exponential moving average)
smoothed_value = α * new_value + (1 - α) * previous_value
# Where α = 0.3 (smoothing factor)

# Spatial smoothing (for grid data)
smoothed_grid = gaussian_filter(raw_grid, sigma=2)

# Bias correction (satellite tends to underestimate)
corrected_value = raw_value * correction_factor
# correction_factor calibrated against ground truth
```

**Outputs:**
- Smoothed, bias-corrected readings

---

### 3. **AI-Based Variation Generation**

**Purpose:** Generate realistic variations reflecting real-world patterns

**Diurnal Pattern Model:**
```
PM2.5(t) = baseline × diurnal_factor(hour) × spatial_factor(location)
           + autocorrelation × previous_value + noise

diurnal_factor(hour) = 1.0 + 0.3 × sin((hour - 6) × π / 12)
                           + 0.2 × sin((hour - 18) × π / 6)
# Higher during morning/evening rush hours

spatial_factor(distance_from_urban_center) = 
    1.0 + 0.4 × exp(-distance × 20)
# Urban areas have higher pollution
```

**Noise Model:**
```
noise = gaussian(μ=0, σ=0.15×baseline) + uniform(-0.3×baseline, 0.3×baseline)
# Combination ensures realistic asymmetric variations
```

**Outputs:**
- Time-series with realistic diurnal patterns
- Spatial variability across grid

---

### 4. **Multi-Source Data Fusion**

**Weighted Averaging:**
```
fused_value = Σ(wi × valuei) / Σ(wi)

where wi = 1 / uncertaintyi²
# Lower uncertainty → higher weight
```

**Uncertainty Propagation:**
```
combined_uncertainty = √(Σ(uncertaintyi²) / N)
```

**Quality Control:**
```
IF any source has critical error flag:
    - Exclude from fusion
    - Mark output with "degraded quality" flag
IF all sources unavailable:
    - Use last known good value
    - Increase uncertainty
```

**Outputs:**
- Fused estimate with combined uncertainty
- Source attribution metadata

---

### 5. **AQI Calculation (EPA Standard)**

**EPA AQI Formula:**
```
AQI = [(I_high - I_low) / (C_high - C_low)] × (C - C_low) + I_low

Where:
  C = PM2.5 concentration
  I_low, I_high = AQI breakpoints
  C_low, C_high = Concentration breakpoints
```

**Breakpoints Table (PM2.5):**
| PM2.5 Range (µg/m³) | AQI Range | Category |
|---------------------|-----------|----------|
| 0.0 - 12.0          | 0 - 50    | Good     |
| 12.1 - 35.4         | 51 - 100  | Moderate |
| 35.5 - 55.4         | 101 - 150 | Unhealthy for Sensitive |
| 55.5 - 150.4        | 151 - 200 | Unhealthy |
| 150.5 - 250.4       | 201 - 300 | Very Unhealthy |
| 250.5 - 500.4       | 301 - 500 | Hazardous |

**Outputs:**
- AQI value (0-500)
- Category label
- Health guidance message

---

### 6. **Alert Threshold Evaluation**

**Logic:**
```python
def evaluate_alert(pm25, co2):
    if pm25 >= THRESHOLD_VERY_UNHEALTHY:
        trigger_alert(
            severity="critical",
            message="Very Unhealthy air! Avoid all outdoor activity.",
            parameter="PM2.5",
            value=pm25
        )
    elif pm25 >= THRESHOLD_UNHEALTHY:
        trigger_alert(
            severity="warning",
            message="Unhealthy air. Reduce outdoor exertion.",
            parameter="PM2.5",
            value=pm25
        )
    
    if co2 >= THRESHOLD_HIGH:
        trigger_alert(
            severity="warning",
            message="High CO₂. Ventilate immediately.",
            parameter="CO2",
            value=co2
        )
```

**Alert Actions:**
1. Log alert to Firebase (`/alerts`)
2. Trigger browser notification
3. Play sound alert (if enabled)
4. Display banner on UI

---

### 7. **Real-Time Updates**

**Firebase Listeners:**
```javascript
// Frontend listens for changes
firebase.database().ref('latest').on('value', snapshot => {
    const reading = snapshot.val();
    updateUI(reading);
    updateCharts(reading);
    updateMap(reading);
});
```

**Update Frequency:**
- Backend generates new reading every 5 seconds
- Frontend receives update instantly via WebSocket
- UI updates with smooth animations

---

## Performance Optimizations

### Caching Strategy

```
┌─────────────┐
│   Backend   │
│             │
│ • Cache last│──► IF satellite API fails,
│   100 reads │    use cached data
│             │
│ • Cache     │──► Avoid redundant
│   API calls │    API requests
│   (1 min)   │
└─────────────┘
```

### Frontend Optimizations

1. **Data Aggregation:**
   - Store max 60 points in charts (1 hour)
   - Remove old data points automatically

2. **Map Performance:**
   - Downsample heatmap grid (15×15 instead of 100×100)
   - Use clustering for markers if >50 points

3. **Lazy Loading:**
   - Charts render only when visible
   - Map loads on scroll into view

---

## Accuracy & Uncertainty

### Sources of Uncertainty

1. **Satellite retrieval error:** ±10-20%
2. **Spatial interpolation:** ±5-10%
3. **Temporal sampling:** ±5%
4. **Bias correction residual:** ±3-5%

**Combined Typical Uncertainty:** ±15-20%

### Validation (when real sensors available)

```
IF ground_sensor_data_available:
    1. Compare satellite estimate vs. ground truth
    2. Calculate RMSE (Root Mean Square Error)
    3. Adjust bias correction factor
    4. Update uncertainty estimate
```

---

## Future Enhancements

### 1. Machine Learning Forecasting

```
Train LSTM model on historical data:
  Input: [PM2.5(t-24h), ..., PM2.5(t-1h), weather, traffic]
  Output: PM2.5(t+1h), PM2.5(t+3h), PM2.5(t+6h)
```

### 2. Real Sensor Integration

```
Hybrid approach:
  IF ground_sensor_available:
      weight = 0.8 × ground_sensor + 0.2 × satellite
  ELSE:
      weight = 1.0 × satellite
```

### 3. Additional Pollutants

Expand to: O₃, NO₂, SO₂, CO using same methodology

---

**End of Flowchart Documentation**

This methodology ensures satellite data is processed, quality-controlled, and presented in a user-friendly, actionable format with appropriate uncertainty quantification.
