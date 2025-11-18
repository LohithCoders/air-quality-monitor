/**
 * Maps Module
 * Integrates Google Maps with heatmap visualization, markers, and time-slider animation
 * IMPORTANT: Replace YOUR_GOOGLE_MAPS_API_KEY in index.html with your actual API key
 */

let map;
let heatmap;
let markers = [];
let currentLayer = 'pm25';
let timelineData = [];
let isPlaying = false;
let playInterval;

// Default center (Hyderabad, India)
const DEFAULT_CENTER = { lat: 17.385, lng: 78.486 };

/**
 * Initialize Google Maps
 */
function initMap() {
    // Create map
    map = new google.maps.Map(document.getElementById('map'), {
        center: DEFAULT_CENTER,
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
    
    // Initialize heatmap layer
    heatmap = new google.maps.visualization.HeatmapLayer({
        data: [],
        map: map,
        radius: 50,
        opacity: 0.7
    });
    
    setupMapControls();
    setupTimeSlider();
    
    console.log('Google Maps initialized');
    
    // Load initial data
    loadMapData();
}

/**
 * Setup map control buttons
 */
function setupMapControls() {
    const layerSelect = document.getElementById('mapLayer');
    
    if (layerSelect) {
        layerSelect.addEventListener('change', (e) => {
            currentLayer = e.target.value;
            updateHeatmapLayer();
        });
    }
}

/**
 * Setup time slider and play button
 */
function setupTimeSlider() {
    const playBtn = document.getElementById('playTimeline');
    const slider = document.getElementById('timeSlider');
    const timeLabel = document.getElementById('timeLabel');
    
    if (playBtn) {
        playBtn.addEventListener('click', () => {
            isPlaying = !isPlaying;
            playBtn.textContent = isPlaying ? '⏸️ Pause Timeline' : '▶️ Play Timeline';
            
            if (isPlaying) {
                playTimeline();
            } else {
                stopTimeline();
            }
        });
    }
    
    if (slider) {
        slider.addEventListener('input', (e) => {
            const minutes = parseInt(e.target.value);
            updateTimelinePosition(minutes);
            
            if (minutes === 60) {
                timeLabel.textContent = 'Now';
            } else {
                timeLabel.textContent = `${60 - minutes} min ago`;
            }
        });
    }
}

/**
 * Play timeline animation
 */
function playTimeline() {
    const slider = document.getElementById('timeSlider');
    
    playInterval = setInterval(() => {
        let currentValue = parseInt(slider.value);
        
        if (currentValue > 0) {
            currentValue -= 1;
            slider.value = currentValue;
            updateTimelinePosition(currentValue);
            
            // Update label
            const timeLabel = document.getElementById('timeLabel');
            if (currentValue === 60) {
                timeLabel.textContent = 'Now';
            } else {
                timeLabel.textContent = `${60 - currentValue} min ago`;
            }
        } else {
            // Reset to end
            slider.value = 60;
            updateTimelinePosition(60);
            stopTimeline();
        }
    }, 500); // Update every 500ms
}

/**
 * Stop timeline animation
 */
function stopTimeline() {
    if (playInterval) {
        clearInterval(playInterval);
        playInterval = null;
    }
    
    const playBtn = document.getElementById('playTimeline');
    if (playBtn) {
        playBtn.textContent = '▶️ Play Timeline';
        isPlaying = false;
    }
}

/**
 * Update timeline position
 */
function updateTimelinePosition(minutes) {
    // This would filter historical data based on time
    // For now, we'll just update with current data
    updateHeatmapLayer();
}

/**
 * Load map data from Firebase
 */
function loadMapData() {
    if (!window.firebaseDB) {
        console.log('Firebase not initialized, using sample data');
        generateSampleHeatmapData();
        return;
    }
    
    // Listen for latest reading
    const latestRef = window.firebaseDB.ref('latest');
    latestRef.on('value', (snapshot) => {
        const reading = snapshot.val();
        if (reading) {
            addMarker(reading);
            updateHeatmapLayer();
        }
    });
    
    // Also generate some sample grid data for heatmap
    generateSampleHeatmapData();
}

/**
 * Add marker to map
 */
function addMarker(reading) {
    const position = { 
        lat: reading.latitude, 
        lng: reading.longitude 
    };
    
    // Create marker
    const marker = new google.maps.Marker({
        position: position,
        map: map,
        icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: getColorForAQI(reading.aqi || 50),
            fillOpacity: 0.8,
            strokeColor: '#ffffff',
            strokeWeight: 2
        },
        title: `AQI: ${reading.aqi || 'N/A'}`
    });
    
    // Create info window
    const infoWindow = new google.maps.InfoWindow({
        content: createInfoWindowContent(reading)
    });
    
    marker.addListener('click', () => {
        // Close other info windows
        markers.forEach(m => {
            if (m.infoWindow) m.infoWindow.close();
        });
        
        infoWindow.open(map, marker);
    });
    
    // Store marker with info window reference
    marker.infoWindow = infoWindow;
    markers.push(marker);
    
    // Keep only last 20 markers
    if (markers.length > 20) {
        const oldMarker = markers.shift();
        oldMarker.setMap(null);
    }
}

/**
 * Create info window content
 */
function createInfoWindowContent(reading) {
    const timestamp = new Date(reading.timestamp);
    const timeStr = timestamp.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
    
    return `
        <div style="padding: 10px; min-width: 200px;">
            <h3 style="margin: 0 0 10px 0; color: #2D6A4F;">Air Quality Reading</h3>
            <p style="margin: 5px 0; font-size: 0.9em; color: #6C757D;">${timeStr}</p>
            <div style="margin: 10px 0;">
                <strong style="font-size: 1.2em; color: ${getColorForAQI(reading.aqi)}">
                    AQI: ${reading.aqi || 'N/A'}
                </strong>
                <p style="margin: 5px 0;">${reading.aqi_category || 'Unknown'}</p>
            </div>
            <table style="width: 100%; font-size: 0.9em;">
                <tr>
                    <td><strong>PM2.5:</strong></td>
                    <td>${reading.pm2_5 ? reading.pm2_5.toFixed(1) : '--'} µg/m³</td>
                </tr>
                <tr>
                    <td><strong>CO₂:</strong></td>
                    <td>${reading.co2 ? reading.co2.toFixed(0) : '--'} ppm</td>
                </tr>
                <tr>
                    <td><strong>Temp:</strong></td>
                    <td>${reading.temperature ? reading.temperature.toFixed(1) : '--'} °C</td>
                </tr>
                <tr>
                    <td><strong>Humidity:</strong></td>
                    <td>${reading.humidity ? reading.humidity.toFixed(0) : '--'} %</td>
                </tr>
            </table>
            <p style="margin: 10px 0 0 0; font-size: 0.85em; font-style: italic;">
                ${reading.health_advice || 'No specific advice available'}
            </p>
        </div>
    `;
}

/**
 * Generate sample heatmap data for visualization
 */
function generateSampleHeatmapData() {
    const heatmapData = [];
    
    // Create a grid of points around the center
    const gridSize = 15;
    const latRange = 0.1; // ~11km
    const lonRange = 0.1;
    
    for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
            const lat = DEFAULT_CENTER.lat + (latRange * (i / gridSize - 0.5));
            const lon = DEFAULT_CENTER.lng + (lonRange * (j / gridSize - 0.5));
            
            // Calculate distance from center for gradient effect
            const distFromCenter = Math.sqrt(
                Math.pow(lat - DEFAULT_CENTER.lat, 2) + 
                Math.pow(lon - DEFAULT_CENTER.lng, 2)
            );
            
            // Higher pollution near center (urban area)
            const intensity = Math.max(0.1, 1 - (distFromCenter / (latRange / 2)));
            
            // Add some random variation
            const randomVariation = 0.5 + Math.random() * 0.5;
            const finalIntensity = intensity * randomVariation;
            
            heatmapData.push({
                location: new google.maps.LatLng(lat, lon),
                weight: finalIntensity
            });
        }
    }
    
    timelineData = heatmapData;
    updateHeatmapLayer();
}

/**
 * Update heatmap layer based on selected parameter
 */
function updateHeatmapLayer() {
    if (!heatmap) return;
    
    // Set gradient colors based on layer type
    let gradient;
    
    switch (currentLayer) {
        case 'pm25':
            gradient = [
                'rgba(0, 228, 0, 0)',      // Good (transparent)
                'rgba(0, 228, 0, 1)',      // Good
                'rgba(255, 255, 0, 1)',    // Moderate
                'rgba(255, 126, 0, 1)',    // Unhealthy for Sensitive
                'rgba(255, 0, 0, 1)',      // Unhealthy
                'rgba(143, 63, 151, 1)',   // Very Unhealthy
                'rgba(126, 0, 35, 1)'      // Hazardous
            ];
            break;
        case 'co2':
            gradient = [
                'rgba(0, 228, 0, 0)',
                'rgba(0, 228, 0, 1)',
                'rgba(255, 255, 0, 1)',
                'rgba(255, 126, 0, 1)',
                'rgba(255, 0, 0, 1)'
            ];
            break;
        case 'aqi':
        default:
            gradient = [
                'rgba(0, 228, 0, 0)',
                'rgba(0, 228, 0, 1)',
                'rgba(255, 255, 0, 1)',
                'rgba(255, 126, 0, 1)',
                'rgba(255, 0, 0, 1)',
                'rgba(143, 63, 151, 1)',
                'rgba(126, 0, 35, 1)'
            ];
    }
    
    heatmap.setOptions({
        gradient: gradient,
        data: timelineData
    });
}

/**
 * Get color for AQI value
 */
function getColorForAQI(aqi) {
    if (aqi <= 50) return '#00E400';
    if (aqi <= 100) return '#FFFF00';
    if (aqi <= 150) return '#FF7E00';
    if (aqi <= 200) return '#FF0000';
    if (aqi <= 300) return '#8F3F97';
    return '#7E0023';
}

/**
 * Center map on a specific location
 */
function centerMapOn(lat, lon) {
    if (map) {
        map.setCenter({ lat, lng: lon });
        map.setZoom(13);
    }
}

// Initialize map when Google Maps API is loaded
// Note: This is called automatically by the Google Maps API callback
window.initMap = initMap;

// Fallback: Initialize when DOM is ready if Google Maps is already loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (typeof google !== 'undefined' && google.maps) {
            // Wait a bit for other scripts to load
            setTimeout(initMap, 1000);
        }
    });
} else if (typeof google !== 'undefined' && google.maps) {
    setTimeout(initMap, 1000);
}
