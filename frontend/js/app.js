/**
 * Main Application Logic
 * Coordinates Firebase listeners, UI updates, and module interactions
 */

// Application state
let isConnected = false;
let lastReading = null;

/**
 * Initialize the application
 */
function initializeApp() {
    console.log('Initializing Air Quality Monitor...');
    
    // Setup Firebase listeners
    setupFirebaseListeners();
    
    // Setup UI event handlers
    setupEventHandlers();
    
    // Load initial data
    loadInitialData();
    
    // ===== INITIALIZE NEW FEATURES =====
    // Initialize health recommendations
    if (typeof initializeHealthRecommendations === 'function') {
        initializeHealthRecommendations();
    }
    
    // Initialize affiliate recommendations
    if (typeof initializeAffiliateRecommendations === 'function') {
        initializeAffiliateRecommendations();
    }
    
    // Initialize ads panel
    if (typeof initializeAdsPanel === 'function') {
        initializeAdsPanel();
    }

    // Seed last-hour sample trends in demo mode (no Firebase)
    if (!window.firebaseDB) {
        console.log('📈 Loading sample trend data...');
        // Wait a bit to ensure charts are fully initialized
        setTimeout(() => {
            loadSampleTrendsLastHour();
            console.log('✅ Sample data loaded successfully');
        }, 500);
    }
    
    console.log('Application initialized successfully');
}

/**
 * Setup Firebase real-time listeners
 */
function setupFirebaseListeners() {
    if (!window.firebaseDB) {
        console.warn('Firebase not initialized. Running in demo mode.');
        // Start demo mode with simulated data
        startDemoMode();
        return;
    }
    
    // Listen for latest reading
    const latestRef = window.firebaseDB.ref('latest');
    latestRef.on('value', (snapshot) => {
        const reading = snapshot.val();
        if (reading) {
            handleNewReading(reading);
        }
    }, (error) => {
        console.error('Error listening to latest:', error);
    });
    
    // Listen for connection state
    const connectedRef = window.firebaseDB.ref('.info/connected');
    connectedRef.on('value', (snapshot) => {
        isConnected = snapshot.val() === true;
        updateConnectionStatus(isConnected);
    });
    
    // Load and listen for alerts
    if (typeof loadRecentAlerts === 'function') {
        loadRecentAlerts();
    }
    
    if (typeof listenForAlerts === 'function') {
        listenForAlerts();
    }
    
    console.log('Firebase listeners established');
}

/**
 * Handle new air quality reading
 */
function handleNewReading(reading) {
    lastReading = reading;
    
    // Update cards
    updateReadingCards(reading);
    
    // Update AQI gauge
    updateAQIDisplay(reading);
    
    // Add to charts
    if (typeof addChartData === 'function') {
        addChartData(reading);
    }

    // Feed map with the latest reading to enrich heatmap
    if (typeof updateMapWithReading === 'function') {
        updateMapWithReading(reading);
    }
    
    // ===== UPDATE NEW FEATURES =====
    // Update health recommendations
    if (typeof updateHealthRecommendations === 'function') {
        updateHealthRecommendations(reading.aqi, reading.aqi_category);
    }
    
    // Update affiliate recommendations based on AQI
    if (typeof updateAQIForRecommendations === 'function') {
        updateAQIForRecommendations(reading.aqi);
    }
    
    // Show health tip if needed
    if (typeof showHealthTip === 'function') {
        showHealthTip(reading.aqi);
    }
    
    // Check for alerts
    if (typeof checkForAlerts === 'function') {
        const alert = checkForAlerts(reading);
        if (alert) {
            // Show alert banner
            if (typeof showAlertBanner === 'function') {
                showAlertBanner(alert.message, alert.severity);
            }
        }
    }
}

/**
 * Update reading cards with new data
 */
function updateReadingCards(reading) {
    // PM2.5 Card
    updateCard('pm25', reading.pm2_5, 'µg/m³', reading.aqi_category, reading.health_advice, reading.timestamp);
    
    // CO2 Card
    const co2Status = getCO2Status(reading.co2);
    updateCard('co2', reading.co2, 'ppm', co2Status.category, co2Status.advice, reading.timestamp);
    
    // Temperature Card
    const tempStatus = getTempStatus(reading.temperature);
    updateCard('temp', reading.temperature, '°C', tempStatus.category, tempStatus.advice, reading.timestamp);
    
    // Humidity Card
    const humidityStatus = getHumidityStatus(reading.humidity);
    updateCard('humidity', reading.humidity, '%', humidityStatus.category, humidityStatus.advice, reading.timestamp);
}

/**
 * Update individual card
 */
function updateCard(type, value, unit, status, advice, timestamp) {
    // Update value
    const valueEl = document.getElementById(`${type}Value`);
    if (valueEl) {
        valueEl.textContent = value.toFixed(type === 'humidity' || type === 'co2' ? 0 : 1);
        
        // Add animation
        valueEl.style.animation = 'none';
        setTimeout(() => {
            valueEl.style.animation = 'fadeIn 0.3s ease-out';
        }, 10);
    }
    
    // Update status badge
    const statusEl = document.getElementById(`${type}Status`);
    if (statusEl) {
        statusEl.textContent = status;
        
        // Remove all status classes
        statusEl.classList.remove('status-good', 'status-moderate', 'status-unhealthy');
        
        // Add appropriate class
        if (status.toLowerCase().includes('good') || status.toLowerCase().includes('normal') || status.toLowerCase().includes('comfortable')) {
            statusEl.classList.add('status-good');
        } else if (status.toLowerCase().includes('moderate') || status.toLowerCase().includes('elevated')) {
            statusEl.classList.add('status-moderate');
        } else {
            statusEl.classList.add('status-unhealthy');
        }
    }
    
    // Update advice
    const adviceEl = document.getElementById(`${type}Advice`);
    if (adviceEl) {
        adviceEl.textContent = advice;
    }
    
    // Update timestamp
    const updatedEl = document.getElementById(`${type}Updated`);
    if (updatedEl) {
        const time = new Date(timestamp);
        const timeStr = time.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        });
        updatedEl.textContent = `Last updated: ${timeStr}`;
    }
}

/**
 * Update AQI display
 */
function updateAQIDisplay(reading) {
    const aqiValue = document.getElementById('aqiValue');
    const aqiCategory = document.getElementById('aqiCategory');
    const aqiAdvice = document.getElementById('aqiAdvice');
    const aqiLocationText = document.getElementById('aqiLocationText');
    
    if (aqiValue) {
        aqiValue.textContent = reading.aqi || '--';
        aqiValue.style.color = getColorForAQI(reading.aqi);
    }
    
    if (aqiCategory) {
        aqiCategory.textContent = reading.aqi_category || 'Unknown';
    }
    
    if (aqiAdvice) {
        aqiAdvice.textContent = reading.health_advice || 'Waiting for data...';
    }
    
    // Update location display
    if (aqiLocationText && reading.latitude && reading.longitude) {
        // Format coordinates
        const lat = parseFloat(reading.latitude).toFixed(4);
        const lng = parseFloat(reading.longitude).toFixed(4);
        const latDir = reading.latitude >= 0 ? 'N' : 'S';
        const lngDir = reading.longitude >= 0 ? 'E' : 'W';
        
        // Try to get city name from reading, otherwise use coordinates
        if (reading.location_name) {
            aqiLocationText.textContent = reading.location_name;
        } else {
            aqiLocationText.textContent = `${Math.abs(lat)}°${latDir}, ${Math.abs(lng)}°${lngDir}`;
        }
    }
    
    // Send notification if AQI is unhealthy
    if (typeof window.sendAQINotification === 'function' && reading.aqi) {
        window.sendAQINotification(reading.aqi, reading.aqi_category);
    }
}

/**
 * Get CO2 status and advice
 */
function getCO2Status(co2) {
    if (co2 < 450) {
        return {
            category: 'Normal',
            advice: 'CO₂ levels are normal. Air is fresh.'
        };
    } else if (co2 < 1000) {
        return {
            category: 'Elevated',
            advice: 'CO₂ is slightly elevated. Ensure good ventilation, especially indoors.'
        };
    } else if (co2 < 2000) {
        return {
            category: 'High',
            advice: 'CO₂ is high. Improve ventilation immediately. Open windows or use fans.'
        };
    } else {
        return {
            category: 'Very High',
            advice: 'CO₂ is very high! Ventilate area immediately. May cause drowsiness and discomfort.'
        };
    }
}

/**
 * Get temperature status and advice
 */
function getTempStatus(temp) {
    if (temp < 0) {
        return {
            category: 'Very Cold',
            advice: 'Freezing conditions. Dress warmly and limit outdoor exposure.'
        };
    } else if (temp < 10) {
        return {
            category: 'Cold',
            advice: 'Cold weather. Dress in warm layers.'
        };
    } else if (temp <= 35) {
        return {
            category: 'Comfortable',
            advice: 'Temperature is comfortable.'
        };
    } else if (temp <= 40) {
        return {
            category: 'Hot',
            advice: 'Hot weather. Stay hydrated and avoid prolonged sun exposure.'
        };
    } else {
        return {
            category: 'Very Hot',
            advice: 'Extreme heat! Stay indoors if possible. Drink plenty of water and avoid strenuous activities.'
        };
    }
}

/**
 * Get humidity status and advice
 */
function getHumidityStatus(humidity) {
    if (humidity < 30) {
        return {
            category: 'Dry',
            advice: 'Air is dry. Stay hydrated and use moisturizer if needed.'
        };
    } else if (humidity <= 70) {
        return {
            category: 'Comfortable',
            advice: 'Humidity is comfortable.'
        };
    } else {
        return {
            category: 'Humid',
            advice: 'Air is humid. May feel warmer than actual temperature. Stay hydrated.'
        };
    }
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
 * Update connection status indicator
 */
function updateConnectionStatus(connected) {
    // You can add a connection indicator to the UI if desired
    console.log('Connection status:', connected ? 'Connected' : 'Disconnected');
}

/**
 * Setup UI event handlers
 */
function setupEventHandlers() {
    // ===== DOWNLOAD REPORT BUTTON (NEW FEATURE) =====
    const downloadReportBtn = document.getElementById('downloadReportBtn');
    if (downloadReportBtn) {
        downloadReportBtn.addEventListener('click', () => {
            const modal = document.getElementById('downloadModal');
            if (modal) {
                modal.style.display = 'flex';
            }
        });
    }
    
    // About button
    const aboutBtn = document.getElementById('aboutButton');
    const aboutModal = document.getElementById('aboutModal');
    const closeModal = document.getElementById('closeModal');
    
    if (aboutBtn && aboutModal) {
        aboutBtn.addEventListener('click', () => {
            aboutModal.classList.remove('hidden');
        });
    }
    
    if (closeModal && aboutModal) {
        closeModal.addEventListener('click', () => {
            aboutModal.classList.add('hidden');
        });
        
        // Close on background click
        aboutModal.addEventListener('click', (e) => {
            if (e.target === aboutModal) {
                aboutModal.classList.add('hidden');
            }
        });
    }
    
    // Keyboard accessibility
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && aboutModal && !aboutModal.classList.contains('hidden')) {
            aboutModal.classList.add('hidden');
        }
    });

    // Timeline controls
    const playBtn = document.getElementById('playTimeline');
    const timeSlider = document.getElementById('timeSlider');
    const timeLabel = document.getElementById('timeLabel');

    if (timeLabel) timeLabel.textContent = 'Now';

    if (playBtn) {
        playBtn.addEventListener('click', () => {
            if (typeof window.mapTogglePlay === 'function') {
                window.mapTogglePlay();
                // Button text toggled by map module for consistency
            }
        });
    }

    if (timeSlider) {
        timeSlider.addEventListener('input', (e) => {
            const idx = parseInt(e.target.value, 10);
            if (typeof window.mapSetTimelineIndex === 'function') {
                window.mapSetTimelineIndex(idx);
            }
            // Update label
            if (timeLabel) {
                const minutesAgo = 60 - idx;
                timeLabel.textContent = idx === 60 ? 'Now' : `${minutesAgo} min ago`;
            }
        });
    }

    // Map layer selector
    const layerSelect = document.getElementById('mapLayer');
    if (layerSelect) {
        layerSelect.addEventListener('change', (e) => {
            if (typeof window.mapSetLayer === 'function') {
                window.mapSetLayer(e.target.value);
            }
        });
    }
}

/**
 * Load initial data
 */
function loadInitialData() {
    // Try to fetch from backend API as fallback
    fetchLatestFromAPI();
}

/**
 * Fetch latest reading from backend API
 */
let apiPollingActive = false;
async function fetchLatestFromAPI() {
    if (apiPollingActive) return; // Prevent multiple polling loops
    apiPollingActive = true;
    
    try {
        // Replace with your backend URL
        const backendURL = 'http://localhost:8000';
        const response = await fetch(`${backendURL}/latest?lat=17.385&lon=78.486`);
        
        if (response.ok) {
            const reading = await response.json();
            console.log('✓ API data received:', reading);
            handleNewReading(reading);
            // Poll every 3 seconds for smoother updates
            setTimeout(fetchLatestFromAPI, 3000);
        } else {
            console.log('Backend returned non-OK status, switching to demo mode');
            apiPollingActive = false;
            startDemoMode();
        }
    } catch (error) {
        console.log('Could not fetch from API, starting demo mode', error);
        apiPollingActive = false;
        startDemoMode();
    }
}

/**
 * Start demo mode with simulated data
 */
let demoModeActive = false;
function startDemoMode() {
    if (demoModeActive) return; // Prevent multiple demo loops
    demoModeActive = true;
    
    console.log('Starting demo mode with simulated data...');
    
    // Generate initial demo reading
    generateDemoReading();
    
    // Update every 3 seconds for smoother updates
    setInterval(generateDemoReading, 3000);
}

/**
 * Seed last-hour sample trends into charts (61 points, 60 minutes ago -> now)
 */
function loadSampleTrendsLastHour() {
    if (typeof clearCharts === 'function') {
        clearCharts();
    }
    
    const now = new Date();
    const readings = [];
    
    console.log('📊 Generating 61 sample data points for last hour...');
    
    for (let i = 60; i >= 0; i--) {
        const ts = new Date(now.getTime() - i * 60_000);
        const hour = ts.getHours();
        const baseTraffic = ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 20)) ? 1.35 : 1.0;
        const phase = Math.sin(((hour - 14) * Math.PI) / 12);
        const pm25 = Math.max(5, Math.min(160, 28 * baseTraffic + 14 * phase + (Math.random() - 0.5) * 10));
        const co2 = Math.max(380, Math.min(750, 420 * baseTraffic + 40 * (Math.random() - 0.5)));
        const temp = 26 + phase * 7 + (Math.random() - 0.5) * 1.8;
        const humidity = 55 - phase * 12 + (Math.random() - 0.5) * 6;
        const aqi = calculateAQI(pm25);
        const reading = {
            timestamp: ts.toISOString(),
            latitude: 17.385,
            longitude: 78.486,
            pm2_5: pm25,
            co2,
            temperature: temp,
            humidity,
            aqi,
            aqi_category: getAQICategory(aqi),
            health_advice: getHealthAdvice(aqi)
        };
        readings.push(reading);
    }
    
    console.log(`✅ Generated ${readings.length} sample readings`);
    
    // Push into charts
    readings.forEach((r, index) => {
        if (typeof addChartData === 'function') {
            addChartData(r);
        }
    });
    
    console.log(`📈 Sample data loaded into charts. Total points: ${readings.length}`);
}

/**
 * Generate demo reading
 */
function generateDemoReading() {
    const now = new Date();
    const hour = now.getHours();
    
    // Simulate diurnal pattern
    const trafficFactor = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19) ? 1.3 : 1.0;
    
    // Generate realistic values with some randomness
    const pm25 = Math.max(5, Math.min(150, 35 * trafficFactor + (Math.random() - 0.5) * 20));
    const co2 = Math.max(380, Math.min(600, 420 + (Math.random() - 0.5) * 80));
    const temp = 25 + Math.sin((hour - 14) * Math.PI / 12) * 8 + (Math.random() - 0.5) * 3;
    const humidity = 60 - Math.sin((hour - 14) * Math.PI / 12) * 15 + (Math.random() - 0.5) * 10;
    
    // Calculate AQI
    const aqi = calculateAQI(pm25);
    const category = getAQICategory(aqi);
    const advice = getHealthAdvice(aqi);
    
    const reading = {
        timestamp: now.toISOString(),
        latitude: 17.385044,
        longitude: 78.486671,
        location_name: 'Hyderabad, India',
        pm2_5: pm25,
        co2: co2,
        temperature: temp,
        humidity: humidity,
        aqi: aqi,
        aqi_category: category,
        health_advice: advice,
        uncertainty: 0.15,
        source: 'Demo Mode (Simulated)'
    };
    
    handleNewReading(reading);
}

/**
 * Calculate AQI from PM2.5 (simplified)
 */
function calculateAQI(pm25) {
    if (pm25 <= 12.0) return Math.round((50 / 12.0) * pm25);
    if (pm25 <= 35.4) return Math.round(50 + ((100 - 50) / (35.4 - 12.1)) * (pm25 - 12.1));
    if (pm25 <= 55.4) return Math.round(100 + ((150 - 100) / (55.4 - 35.5)) * (pm25 - 35.5));
    if (pm25 <= 150.4) return Math.round(150 + ((200 - 150) / (150.4 - 55.5)) * (pm25 - 55.5));
    if (pm25 <= 250.4) return Math.round(200 + ((300 - 200) / (250.4 - 150.5)) * (pm25 - 150.5));
    return Math.min(500, Math.round(300 + ((500 - 300) / (500.4 - 250.5)) * (pm25 - 250.5)));
}

/**
 * Get AQI category
 */
function getAQICategory(aqi) {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    return 'Hazardous';
}

/**
 * Get health advice based on AQI
 */
function getHealthAdvice(aqi) {
    if (aqi <= 50) return 'Air quality is great! Perfect for outdoor activities.';
    if (aqi <= 100) return 'Air quality is acceptable. Unusually sensitive people should consider reducing prolonged outdoor exertion.';
    if (aqi <= 150) return 'Sensitive groups (children, elderly, people with respiratory conditions) should limit prolonged outdoor exertion.';
    if (aqi <= 200) return 'Everyone should reduce prolonged outdoor exertion. Sensitive groups should avoid outdoor activities.';
    if (aqi <= 300) return 'Health alert! Everyone should avoid prolonged outdoor exertion. Stay indoors and keep windows closed.';
    return 'Health emergency! Everyone should avoid all outdoor activities. Stay indoors and use air purifiers.';
}

// ===== DOWNLOAD REPORT FUNCTIONS (NEW FEATURE) =====
/**
 * Close download modal
 */
function closeDownloadModal() {
    const modal = document.getElementById('downloadModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

/**
 * Download report in specified format
 * @param {string} format - 'pdf' or 'csv'
 */
async function downloadReport(format) {
    const API_BASE = 'http://localhost:8000';
    
    try {
        // Show loading state
        if (typeof showToast === 'function') {
            showToast(`Generating ${format.toUpperCase()} report...`, 'info');
        }
        
        // Call backend API
        const response = await fetch(`${API_BASE}/download/report?type=${format}`);
        
        if (!response.ok) {
            throw new Error(`Failed to generate report: ${response.statusText}`);
        }
        
        // Get blob from response
        const blob = await response.blob();
        
        // Create download link
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `air_quality_report_${new Date().toISOString().split('T')[0]}.${format}`;
        document.body.appendChild(a);
        a.click();
        
        // Cleanup
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        // Close modal
        closeDownloadModal();
        
        // Show success message
        if (typeof showToast === 'function') {
            showToast(`${format.toUpperCase()} report downloaded successfully!`, 'success');
        }
        
    } catch (error) {
        console.error('Error downloading report:', error);
        if (typeof showToast === 'function') {
            showToast(`Failed to download report. Please try again.`, 'error');
        }
    }
}

// Export functions to window
window.closeDownloadModal = closeDownloadModal;
window.downloadReport = downloadReport;

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}
