/**
 * Maps Module - Fallback Version
 * Uses Leaflet.js (OpenStreetMap) as a free alternative to Google Maps
 * No API key required!
 */

let map;
let heatLayer;
let gHeatmap;
let markers = [];
let circleZones = []; // Store circle zones for animation
let currentLayer = 'pm25';
let timelineData = []; // array of frames; each frame: array of {lat,lng,pm25,co2,aqi}
let currentTimelineIndex = 60;
let isPlaying = false;
let playInterval;

// Default center (Hyderabad, India)
const DEFAULT_CENTER = [17.385, 78.486];

/**
 * Check if Google Maps is available, otherwise use Leaflet
 */
function initMap() {
    if (typeof google !== 'undefined' && google.maps) {
        initGoogleMaps();
    } else {
        console.log('Google Maps not available, using Leaflet (OpenStreetMap) instead');
        initLeafletMap();
    }
}

/**
 * Initialize Leaflet Map (Free, No API Key)
 */
function initLeafletMap() {
    // Load Leaflet CSS and JS dynamically
    if (!document.getElementById('leaflet-css')) {
        const leafletCSS = document.createElement('link');
        leafletCSS.id = 'leaflet-css';
        leafletCSS.rel = 'stylesheet';
        leafletCSS.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(leafletCSS);
    }

    if (typeof L === 'undefined') {
        const leafletJS = document.createElement('script');
        leafletJS.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        leafletJS.onload = () => {
            loadLeafletHeat();
        };
        document.head.appendChild(leafletJS);
    } else {
        loadLeafletHeat();
    }
}

function loadLeafletHeat() {
    // Load Leaflet.heat plugin
    if (!document.getElementById('leaflet-heat')) {
        const heatJS = document.createElement('script');
        heatJS.id = 'leaflet-heat';
        heatJS.src = 'https://unpkg.com/leaflet.heat@0.2.0/dist/leaflet-heat.js';
        heatJS.onload = () => {
            createLeafletMap();
        };
        document.head.appendChild(heatJS);
    } else {
        createLeafletMap();
    }
}

function createLeafletMap() {
    // Create map
    map = L.map('map').setView(DEFAULT_CENTER, 6);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(map);

    // Don't create heatmap layer - we'll use circles instead
    heatLayer = null;

    setupLeafletControls();

    // Hook up global Overlay control if present in page controls
    const overlaySelect = document.getElementById('mapLayer');
    if (overlaySelect) {
        overlaySelect.value = currentLayer;
        overlaySelect.addEventListener('change', (e) => {
            setMapLayer(e.target.value);
        });
    }
    console.log('Leaflet map initialized successfully');
    
    // Load sample data
    loadSampleData();
    
    // Build timeline frames from seeded markers (after short delay to ensure markers loaded)
    setTimeout(() => {
        buildMapTimeline();
        updateMapVisualization();
    }, 100);

    // Recompute heatmap on pan/zoom
    map.on('moveend zoomend', () => {
        updateHeatmapData();
    });
}

/**
 * Initialize Google Maps (if API key is available)
 */
function initGoogleMaps() {
    try {
        map = new google.maps.Map(document.getElementById('map'), {
            center: { lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1] },
            zoom: 12,
            mapTypeControl: true,
            streetViewControl: false,
            fullscreenControl: true,
            styles: [
                {
                    featureType: 'poi',
                    stylers: [{ visibility: 'off' }]
                }
            ]
        });

        const heatmapData = generateHeatmapDataAcrossView().map(point => ({
            location: new google.maps.LatLng(point[0], point[1]),
            weight: point[2]
        }));

        gHeatmap = new google.maps.visualization.HeatmapLayer({
            data: heatmapData,
            map: map,
            radius: 50,
            opacity: 0.7
        });

        setupGoogleMapControls();
        buildMapTimeline();

        // Hook up global Overlay control if present in page controls
        const overlaySelect = document.getElementById('mapLayer');
        if (overlaySelect) {
            overlaySelect.value = currentLayer;
            overlaySelect.addEventListener('change', (e) => {
                setMapLayer(e.target.value);
            });
        }
        console.log('Google Maps initialized successfully');
        loadSampleData();
    } catch (error) {
        console.error('Google Maps error:', error);
        console.log('Falling back to Leaflet...');
        initLeafletMap();
    }
}

/**
 * Generate sample heatmap data
 */
function generateHeatmapDataAcrossView(pointsOverride) {
    const data = [];
    if (!map) return data;

    const bounds = map.getBounds();
    const south = bounds.getSouth();
    const north = bounds.getNorth();
    const west = bounds.getWest();
    const east = bounds.getEast();

    // Grid resolution scales with zoom (more points when zoomed in)
    const zoom = map.getZoom();
    const gridSize = Math.max(12, Math.min(40, Math.floor(zoom * 2.5)));

    // Collect feature points from markers (if any) unless an override is provided
    const features = pointsOverride && pointsOverride.length
        ? pointsOverride
        : markers.map(m => m.featureData).filter(Boolean);

    // Fallback: if no features, synthesize a few representative points
    const seedPoints = features.length > 0 ? features : [
        { lat: DEFAULT_CENTER[0] + 5, lng: DEFAULT_CENTER[1] - 5, pm25: 35, co2: 410, aqi: 60 },
        { lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1], pm25: 75, co2: 520, aqi: 130 },
        { lat: DEFAULT_CENTER[0] - 5, lng: DEFAULT_CENTER[1] + 5, pm25: 20, co2: 390, aqi: 40 }
    ];

    // Helper to normalize values to [0,1]
    function normalize(layer, val) {
        if (layer === 'pm25') {
            // Clamp 0..150 ug/m3
            const v = Math.max(0, Math.min(150, val || 0));
            return v / 150;
        } else if (layer === 'co2') {
            // Clamp 350..2000 ppm
            const v = Math.max(350, Math.min(2000, val || 350));
            return (v - 350) / (2000 - 350);
        } else {
            // AQI 0..500
            const v = Math.max(0, Math.min(500, val || 0));
            return v / 500;
        }
    }

    // Inverse distance weighting from seed points
    for (let i = 0; i <= gridSize; i++) {
        const lat = south + (i / gridSize) * (north - south);
        for (let j = 0; j <= gridSize; j++) {
            const lng = west + (j / gridSize) * (east - west);

            let num = 0;
            let den = 0;
            seedPoints.forEach(p => {
                const dLat = lat - p.lat;
                const dLng = lng - p.lng;
                const dist = Math.max(0.001, Math.sqrt(dLat * dLat + dLng * dLng)); // avoid div by zero
                const w = 1 / Math.pow(dist, 2); // weight
                const value = currentLayer === 'pm25' ? p.pm25 : (currentLayer === 'co2' ? p.co2 : p.aqi);
                num += w * normalize(currentLayer, value);
                den += w;
            });

            const intensity = Math.max(0.05, Math.min(1, den > 0 ? num / den : 0.1));
            data.push([lat, lng, intensity]);
        }
    }

    return data;
}

/**
 * Setup Leaflet controls
 */
function setupLeafletControls() {
    const controlsHTML = `
        <div style="position: absolute; top: 10px; left: 10px; z-index: 1000; background: white; padding: 10px; border-radius: 8px; box-shadow: 0 2px 6px rgba(0,0,0,0.3);">
            <div style="margin-bottom: 8px; font-weight: bold;">Map Layer:</div>
            <select id="leaflet-layer-select" style="padding: 5px; border: 1px solid #ccc; border-radius: 4px;">
                <option value="pm25">PM2.5 Levels</option>
                <option value="co2">CO₂ Levels</option>
                <option value="aqi">AQI Overall</option>
            </select>
        </div>
    `;
    
    document.getElementById('map').insertAdjacentHTML('beforeend', controlsHTML);
    
    document.getElementById('leaflet-layer-select').addEventListener('change', (e) => {
        setMapLayer(e.target.value);
    });
}

/**
 * Setup Google Maps controls
 */
function setupGoogleMapControls() {
    const layerControl = document.createElement('div');
    layerControl.style.cssText = 'background: white; padding: 10px; margin: 10px; border-radius: 8px; box-shadow: 0 2px 6px rgba(0,0,0,0.3);';
    layerControl.innerHTML = `
        <div style="margin-bottom: 8px; font-weight: bold;">Map Layer:</div>
        <select id="google-layer-select" style="padding: 5px; border: 1px solid #ccc; border-radius: 4px;">
            <option value="pm25">PM2.5 Levels</option>
            <option value="co2">CO₂ Levels</option>
            <option value="aqi">AQI Overall</option>
        </select>
    `;
    
    map.controls[google.maps.ControlPosition.TOP_LEFT].push(layerControl);
    
    document.getElementById('google-layer-select').addEventListener('change', (e) => {
        setMapLayer(e.target.value);
    });
}

/**
 * Load sample data for demonstration
 */
function loadSampleData() {
    const locations = [
        { lat: 28.6139, lng: 77.2090, name: 'New Delhi', pm25: 90, co2: 520, aqi: 160 },
        { lat: 19.0760, lng: 72.8777, name: 'Mumbai', pm25: 60, co2: 480, aqi: 110 },
        { lat: 13.0827, lng: 80.2707, name: 'Chennai', pm25: 35, co2: 420, aqi: 60 },
        { lat: 12.9716, lng: 77.5946, name: 'Bengaluru', pm25: 30, co2: 410, aqi: 55 },
        { lat: 22.5726, lng: 88.3639, name: 'Kolkata', pm25: 70, co2: 500, aqi: 130 },
        { lat: 17.3850, lng: 78.4867, name: 'Hyderabad', pm25: 55, co2: 470, aqi: 95 }
    ];

    locations.forEach(loc => {
        addMarker(loc);
    });

    // After seeding markers, build initial heatmap
    updateHeatmapData();
}

/**
 * Clear all markers and zones from the map
 */
function clearAllMarkers() {
    if (typeof L !== 'undefined' && map) {
        // Remove all markers
        markers.forEach(marker => {
            if (map.hasLayer(marker)) {
                map.removeLayer(marker);
            }
        });
        markers = [];
        
        // Remove all circle zones
        circleZones.forEach(zone => {
            if (map.hasLayer(zone)) {
                map.removeLayer(zone);
            }
        });
        circleZones = [];
    } else if (typeof google !== 'undefined' && google.maps && markers.length > 0) {
        // Remove Google Maps markers
        markers.forEach(marker => {
            if (marker.setMap) {
                marker.setMap(null);
            }
        });
        markers = [];
    }
    console.log('All markers cleared');
}

/**
 * Add marker to map with clean circular zone
 */
function addMarker(location) {
    if (typeof L !== 'undefined' && L.marker) {
        // Get color based on AQI
        const markerColor = getColorForAQI(location.aqi);
        const category = getAQICategoryFromValue(location.aqi);
        const aqiValue = Math.round(location.aqi);
        
        // Create transparent circle zone showing pollution area
        const circleZone = L.circle([location.lat, location.lng], {
            radius: 50000, // 50km radius
            fillColor: markerColor,
            fillOpacity: 0.15,
            color: markerColor,
            weight: 2,
            opacity: 0.6
        }).addTo(map);
        
        // Create main marker circle
        const marker = L.circleMarker([location.lat, location.lng], {
            radius: 18,
            fillColor: markerColor,
            color: '#000000',
            weight: 3,
            opacity: 1,
            fillOpacity: 0.95
        }).addTo(map);
        
        // Bind popup with detailed info
        marker.bindPopup(`
            <div style="font-family: Arial, sans-serif; min-width: 240px;">
                <h3 style="margin: 0 0 12px 0; color: #2D6A4F; border-bottom: 3px solid ${markerColor}; padding-bottom: 6px; font-size: 17px;">${location.name}</h3>
                <div style="background: ${markerColor}; color: ${aqiValue > 150 ? 'white' : '#000'}; padding: 15px; border-radius: 10px; margin-bottom: 12px; text-align: center;">
                    <div style="font-size: 36px; font-weight: bold; margin-bottom: 4px;">${aqiValue}</div>
                    <div style="font-size: 15px; font-weight: 600; letter-spacing: 0.5px;">${category}</div>
                </div>
                <div style="background: #f5f5f5; padding: 10px; border-radius: 6px; margin-bottom: 8px;">
                    <p style="margin: 4px 0; font-size: 14px;"><strong>🌫️ PM2.5:</strong> ${Math.round(location.pm25)} µg/m³</p>
                    <p style="margin: 4px 0; font-size: 14px;"><strong>💨 CO₂:</strong> ${Math.round(location.co2)} ppm</p>
                </div>
                <p style="margin: 8px 0 0 0; font-size: 13px; color: #555; font-style: italic; line-height: 1.4;">${getHealthAdvice(aqiValue)}</p>
            </div>
        `);
        
        // Create permanent label with modern styling
        const label = L.divIcon({
            className: 'marker-label',
            html: `
                <div class="air-quality-label" style="background: linear-gradient(135deg, ${markerColor} 0%, ${markerColor}dd 100%); color: ${aqiValue > 150 ? 'white' : '#000'}; backdrop-filter: blur(10px);">
                    <div class="label-city">${location.name.split(',')[0]}</div>
                    <div class="label-aqi" style="background: rgba(${aqiValue > 150 ? '255,255,255,0.2' : '0,0,0,0.15'});">AQI ${aqiValue}</div>
                </div>
            `,
            iconSize: [null, null],
            iconAnchor: [0, -30]
        });
        
        const labelMarker = L.marker([location.lat, location.lng], {
            icon: label,
            interactive: false
        }).addTo(map);
        
        marker.featureData = { lat: location.lat, lng: location.lng, pm25: location.pm25, co2: location.co2, aqi: location.aqi };
        circleZone.featureData = { lat: location.lat, lng: location.lng, pm25: location.pm25, co2: location.co2, aqi: location.aqi };
        
        markers.push(marker);
        markers.push(labelMarker);
        circleZones.push(circleZone);
    } else if (typeof google !== 'undefined' && google.maps) {
        // Google Maps marker
        const marker = new google.maps.Marker({
            position: { lat: location.lat, lng: location.lng },
            map: map,
            title: location.name
        });

        const infoWindow = new google.maps.InfoWindow({
            content: `
                <div style="font-family: Arial, sans-serif;">
                    <h4 style="margin: 0 0 8px 0;">${location.name}</h4>
                    <p style="margin: 4px 0;"><strong>PM2.5:</strong> ${location.pm25} µg/m³</p>
                    <p style="margin: 4px 0;"><strong>CO₂:</strong> ${location.co2} ppm</p>
                    <p style="margin: 4px 0;"><strong>AQI:</strong> ${location.aqi}</p>
                </div>
            `
        });

        marker.addListener('click', () => {
            infoWindow.open(map, marker);
        });

        marker.featureData = { lat: location.lat, lng: location.lng, pm25: location.pm25, co2: location.co2, aqi: location.aqi };
        markers.push(marker);
    }
}

/**
 * Update heatmap when new data arrives
 */
function updateHeatmapData() {
    // Use timeline frame if available, otherwise use current markers
    const frame = (timelineData && timelineData.length > currentTimelineIndex) 
        ? timelineData[currentTimelineIndex] 
        : null;
    const newData = generateHeatmapDataAcrossView(frame);

    if (typeof L !== 'undefined' && heatLayer) {
        heatLayer.setLatLngs(newData);
    } else if (typeof google !== 'undefined' && gHeatmap) {
        const googleData = newData.map(point => ({
            location: new google.maps.LatLng(point[0], point[1]),
            weight: point[2]
        }));
        gHeatmap.setData(googleData);
    }
}

/**
 * Update map with new reading
 */
function updateMapWithReading(reading) {
    if (!reading || !reading.latitude || !reading.longitude) return;

    const location = {
        lat: reading.latitude,
        lng: reading.longitude,
        name: 'Latest Reading',
        pm25: reading.pm25 || 0,
        co2: reading.co2 || 0,
        aqi: reading.aqi || 0
    };

    // Optionally add/update a marker and refresh heatmap using new reading
    if (typeof L !== 'undefined' && map) {
        // Add a lightweight marker for the latest reading without popup
        const marker = L.circleMarker([location.lat, location.lng], { radius: 4, color: '#2D6A4F', weight: 2 }).addTo(map);
        marker.featureData = { lat: location.lat, lng: location.lng, pm25: location.pm25, co2: location.co2, aqi: location.aqi };
        markers.push(marker);
        // Keep markers list reasonable
        if (markers.length > 200) {
            const old = markers.shift();
            if (map.hasLayer(old)) map.removeLayer(old);
        }
        // Update latest frame with new point approximation and recompute heatmap
        if (timelineData.length) {
            const latest = [...timelineData[timelineData.length - 1]];
            latest.push({ lat: location.lat, lng: location.lng, pm25: location.pm25, co2: location.co2, aqi: location.aqi });
            timelineData[timelineData.length - 1] = latest;
        }
        updateHeatmapData(); // do not forcibly recenter the map
    } else if (typeof google !== 'undefined' && map) {
        updateHeatmapData();
    }
}

// ----- Timeline helpers -----
function buildMapTimeline() {
    // Build 61 frames (0..60), 0 = 60 minutes ago, 60 = now
    const frames = [];
    const now = Date.now();
    const basePoints = markers.map(m => m.featureData).filter(Boolean);
    
    if (basePoints.length === 0) {
        console.warn('No markers available for timeline generation');
        return;
    }
    
    console.log(`Building timeline with ${basePoints.length} marker points`);
    for (let idx = 0; idx <= 60; idx++) {
        const minutesAgo = 60 - idx;
        const t = (now - minutesAgo * 60_000) / 1000; // seconds
        const hourFactor = 0.8 + 0.4 * Math.sin((t / 3600) * Math.PI * 2); // daily cycle
        const frame = basePoints.map(p => {
            const rand = (Math.sin((p.lat + p.lng + t) * 0.01) + 1) * 0.5; // deterministic-ish noise
            const pm25 = Math.max(5, Math.min(180, p.pm25 * hourFactor * (0.9 + 0.2 * rand)));
            const co2 = Math.max(380, Math.min(800, p.co2 * (0.95 + 0.1 * rand)));
            const aqi = calculateAQIFromPM25(pm25);
            return { lat: p.lat, lng: p.lng, pm25, co2, aqi };
        });
        frames.push(frame);
    }
    timelineData = frames;
    currentTimelineIndex = 60;
    console.log(`Timeline built: ${timelineData.length} frames`);
}

function calculateAQIFromPM25(pm25) {
    if (pm25 <= 12.0) return Math.round((50 / 12.0) * pm25);
    if (pm25 <= 35.4) return Math.round(50 + ((100 - 50) / (35.4 - 12.1)) * (pm25 - 12.1));
    if (pm25 <= 55.4) return Math.round(100 + ((150 - 100) / (55.4 - 35.5)) * (pm25 - 35.5));
    if (pm25 <= 150.4) return Math.round(150 + ((200 - 150) / (150.4 - 55.5)) * (pm25 - 55.5));
    if (pm25 <= 250.4) return Math.round(200 + ((300 - 200) / (250.4 - 150.5)) * (pm25 - 150.5));
    return Math.min(500, Math.round(300 + ((500 - 300) / (500.4 - 250.5)) * (pm25 - 250.5)));
}

function setTimelineIndex(index) {
    currentTimelineIndex = Math.max(0, Math.min(60, parseInt(index, 10)));
    // Update UI slider and label if present
    const slider = document.getElementById('timeSlider');
    const label = document.getElementById('timeLabel');
    if (slider && slider.value !== String(currentTimelineIndex)) {
        slider.value = String(currentTimelineIndex);
    }
    if (label) {
        const minutesAgo = 60 - currentTimelineIndex;
        label.textContent = currentTimelineIndex === 60 ? 'Now' : `${minutesAgo} min ago`;
    }
    console.log(`Timeline index: ${currentTimelineIndex} (${60 - currentTimelineIndex} min ago)`);
    updateMapVisualization();
}

function togglePlayTimeline() {
    const btn = document.getElementById('playTimeline');
    
    if (!timelineData || timelineData.length === 0) {
        console.warn('Timeline data not available');
        return;
    }
    
    if (isPlaying) {
        clearInterval(playInterval);
        isPlaying = false;
        if (btn) btn.textContent = '▶️ Play Timeline';
        console.log('Timeline paused');
        return;
    }
    
    isPlaying = true;
    if (btn) btn.textContent = '⏸️ Pause Timeline';
    console.log('Timeline playing');
    
    playInterval = setInterval(() => {
        let next = currentTimelineIndex + 1;
        if (next > 60) next = 0;
        setTimelineIndex(next);
    }, 600); // ~0.6s per minute step
}

// Export controls for app.js
window.mapSetTimelineIndex = setTimelineIndex;
window.mapTogglePlay = togglePlayTimeline;
window.mapSetLayer = setMapLayer;

function setMapLayer(layer) {
    currentLayer = layer;
    // sync the global select if present
    const overlaySelect = document.getElementById('mapLayer');
    if (overlaySelect && overlaySelect.value !== layer) {
        overlaySelect.value = layer;
    }
    updateMapVisualization();
}

// Initialize map when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMap);
} else {
    // Wait a bit for Google Maps to load if it's available
    setTimeout(initMap, 500);
}

// Periodically refresh map for smoother visual updates (every 5 seconds)
setInterval(() => {
    if (!isPlaying && currentTimelineIndex === 60) {
        // Only auto-refresh when at "Now" and not playing timeline
        updateMapVisualization();
    }
}, 5000);

// Helper function to get color based on AQI value
function getColorForAQI(aqi) {
    if (aqi <= 50) return '#00E400';        // Good - Green
    if (aqi <= 100) return '#FFFF00';       // Moderate - Yellow
    if (aqi <= 150) return '#FF7E00';       // Unhealthy for Sensitive - Orange
    if (aqi <= 200) return '#FF0000';       // Unhealthy - Red
    if (aqi <= 300) return '#8F3F97';       // Very Unhealthy - Purple
    return '#7E0023';                        // Hazardous - Maroon
}

// Helper function to get AQI category
function getAQICategoryFromValue(aqi) {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    return 'Hazardous';
}

// Helper function to get health advice
function getHealthAdvice(aqi) {
    if (aqi <= 50) return '✓ Great air quality! Perfect for all outdoor activities.';
    if (aqi <= 100) return '⚠ Acceptable. Sensitive people should limit prolonged outdoor exertion.';
    if (aqi <= 150) return '⚠ Sensitive groups should reduce prolonged outdoor activities.';
    if (aqi <= 200) return '⛔ Everyone should reduce outdoor exertion. Avoid prolonged activities.';
    if (aqi <= 300) return '⛔ Health alert! Everyone should avoid outdoor activities.';
    return '🚨 Emergency! Stay indoors and use air purifiers.';
}

// Export functions for use in other modules
window.updateMapWithReading = updateMapWithReading;
window.initMap = initMap;
window.addMarker = addMarker;
window.buildMapTimeline = buildMapTimeline;
window.updateMapVisualization = updateMapVisualization;
window.getColorForAQI = getColorForAQI;
window.getAQICategoryFromValue = getAQICategoryFromValue;
