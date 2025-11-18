/**
 * Additional Features Module
 * - Data Export to CSV
 * - Browser Notifications
 * - Location Search with Geocoding
 * - Dark Mode Toggle
 */

// Notification permission state
let notificationsEnabled = false;

/**
 * Initialize additional features
 */
function initializeFeatures() {
    setupDataExport();
    setupNotifications();
    setupLocationSearch();
    setupDarkMode();
    console.log('Additional features initialized');
}

/**
 * Setup Data Export functionality
 */
function setupDataExport() {
    const exportBtn = document.getElementById('exportData');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportDataToCSV);
    }
}

/**
 * Export chart data to CSV
 */
function exportDataToCSV() {
    if (!chartData || !chartData.labels || chartData.labels.length === 0) {
        alert('No data available to export');
        return;
    }

    // Create CSV content
    let csvContent = 'Time,PM2.5 (µg/m³),CO2 (ppm),Temperature (°C),Humidity (%)\n';
    
    for (let i = 0; i < chartData.labels.length; i++) {
        csvContent += `${chartData.labels[i]},${chartData.pm25[i]},${chartData.co2[i]},${chartData.temp[i].toFixed(1)},${chartData.humidity[i].toFixed(1)}\n`;
    }

    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `air-quality-data-${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Show success notification
    showToast('Data exported successfully!', 'success');
}

/**
 * Setup Browser Notifications
 */
function setupNotifications() {
    const notifBtn = document.getElementById('notifToggle');
    if (notifBtn) {
        notifBtn.addEventListener('click', toggleNotifications);
    }
    
    // Check if already granted
    if ('Notification' in window && Notification.permission === 'granted') {
        notificationsEnabled = true;
        updateNotificationButton(true);
    }
}

/**
 * Toggle browser notifications
 */
async function toggleNotifications() {
    if (!('Notification' in window)) {
        alert('This browser does not support notifications');
        return;
    }

    if (Notification.permission === 'granted') {
        notificationsEnabled = !notificationsEnabled;
        updateNotificationButton(notificationsEnabled);
        showToast(notificationsEnabled ? 'Notifications enabled' : 'Notifications muted', 'info');
    } else if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
            notificationsEnabled = true;
            updateNotificationButton(true);
            showToast('Notifications enabled', 'success');
            
            // Send test notification
            new Notification('Air Quality Monitor', {
                body: 'You will now receive air quality alerts',
                icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="0.9em" font-size="90">🌍</text></svg>'
            });
        }
    } else {
        alert('Notifications are blocked. Please enable them in browser settings.');
    }
}

/**
 * Update notification button appearance
 */
function updateNotificationButton(enabled) {
    const btn = document.getElementById('notifToggle');
    if (btn) {
        const icon = btn.querySelector('.icon');
        if (icon) {
            icon.textContent = enabled ? '🔔' : '🔕';
        }
    }
}

/**
 * Send notification for air quality alert
 */
function sendAQINotification(aqi, category) {
    if (!notificationsEnabled || !('Notification' in window) || Notification.permission !== 'granted') {
        return;
    }

    if (aqi > 100) { // Only notify for unhealthy conditions
        new Notification('Air Quality Alert', {
            body: `AQI is ${aqi} (${category}). Check the dashboard for details.`,
            icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="0.9em" font-size="90">⚠️</text></svg>',
            badge: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="0.9em" font-size="90">🌫️</text></svg>'
        });
    }
}

/**
 * Setup Location Search with Geocoding
 */
function setupLocationSearch() {
    const searchInput = document.getElementById('locationSearch');
    const searchBtn = document.getElementById('searchLocation');
    
    if (searchInput && searchBtn) {
        searchBtn.addEventListener('click', () => searchLocation(searchInput.value));
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                searchLocation(searchInput.value);
            }
        });
    }
}

/**
 * Search for location and update map
 */
async function searchLocation(query) {
    if (!query || query.trim() === '') {
        showToast('Please enter a location', 'warning');
        return;
    }

    showToast('Searching location...', 'info');

    try {
        // Use Nominatim (OpenStreetMap) geocoding API - free, no API key needed
        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`
        );
        
        if (!response.ok) {
            throw new Error('Geocoding failed');
        }

        const results = await response.json();
        
        if (results && results.length > 0) {
            const location = results[0];
            const lat = parseFloat(location.lat);
            const lng = parseFloat(location.lon);
            
            // Generate realistic air quality data based on location type
            const locationName = location.display_name.toLowerCase();
            const isUrban = locationName.includes('city') || 
                           locationName.includes('metro') || 
                           locationName.includes('urban') ||
                           ['delhi', 'mumbai', 'beijing', 'shanghai', 'tokyo', 'london', 'new york', 'los angeles'].some(city => locationName.includes(city));
            
            const isIndustrial = locationName.includes('industrial') || 
                                locationName.includes('factory') ||
                                ['beijing', 'delhi', 'dhaka', 'lahore'].some(city => locationName.includes(city));
            
            // Generate data with realistic variation based on location characteristics
            const urbanFactor = isUrban ? 1.5 : 1.0;
            const industrialFactor = isIndustrial ? 1.8 : 1.0;
            
            const pm25 = Math.round(15 * urbanFactor * industrialFactor + Math.random() * 40);
            const co2 = Math.round(400 + (50 * urbanFactor * industrialFactor) + Math.random() * 100);
            const aqi = calculateAQIFromPM25(pm25);
            
            // Update map view
            if (typeof map !== 'undefined' && map) {
                if (typeof L !== 'undefined' && L.map) {
                    // Leaflet map
                    map.setView([lat, lng], 12);
                } else if (typeof google !== 'undefined' && google.maps) {
                    // Google Maps
                    map.setCenter({ lat, lng });
                    map.setZoom(12);
                }
                
                showToast(`📍 ${location.display_name.split(',')[0]} - AQI: ${aqi}`, 'success');
                
                // Clear existing markers before adding new ones
                if (typeof clearAllMarkers === 'function') {
                    clearAllMarkers();
                }
                
                // Add multiple markers around the location to show variation
                if (typeof addMarker === 'function') {
                    // Main location marker
                    addMarker({
                        lat,
                        lng,
                        name: location.display_name.split(',')[0],
                        pm25,
                        co2,
                        aqi
                    });
                    
                    // Add surrounding points with variation
                    for (let i = 0; i < 8; i++) {
                        const angle = (i * Math.PI * 2) / 8;
                        const distance = 0.05 + Math.random() * 0.1; // 5-15km radius
                        const newLat = lat + Math.cos(angle) * distance;
                        const newLng = lng + Math.sin(angle) * distance;
                        
                        const variation = 0.7 + Math.random() * 0.6; // 70-130% of base value
                        addMarker({
                            lat: newLat,
                            lng: newLng,
                            name: `${location.display_name.split(',')[0]} Area ${i + 1}`,
                            pm25: Math.round(pm25 * variation),
                            co2: Math.round(co2 * variation),
                            aqi: calculateAQIFromPM25(Math.round(pm25 * variation))
                        });
                    }
                    
                    // Rebuild timeline with new data
                    if (typeof buildMapTimeline === 'function') {
                        setTimeout(() => {
                            buildMapTimeline();
                            if (typeof updateMapVisualization === 'function') {
                                updateMapVisualization();
                            }
                        }, 200);
                    }
                }
            }
        } else {
            showToast('Location not found. Try a different search.', 'warning');
        }
    } catch (error) {
        console.error('Location search error:', error);
        showToast('Error searching location. Please try again.', 'error');
    }
}

/**
 * Calculate AQI from PM2.5
 */
function calculateAQIFromPM25(pm25) {
    if (pm25 <= 12.0) return Math.round((50 / 12.0) * pm25);
    if (pm25 <= 35.4) return Math.round(50 + ((100 - 50) / (35.4 - 12.1)) * (pm25 - 12.1));
    if (pm25 <= 55.4) return Math.round(100 + ((150 - 100) / (55.4 - 35.5)) * (pm25 - 35.5));
    if (pm25 <= 150.4) return Math.round(150 + ((200 - 150) / (150.4 - 55.5)) * (pm25 - 55.5));
    if (pm25 <= 250.4) return Math.round(200 + ((300 - 200) / (250.4 - 150.5)) * (pm25 - 150.5));
    return Math.min(500, Math.round(300 + ((500 - 300) / (500.4 - 250.5)) * (pm25 - 250.5)));
}

/**
 * Setup Dark Mode Toggle
 */
function setupDarkMode() {
    const darkModeToggle = document.getElementById('darkModeToggle');
    
    // Check saved preference
    const isDark = localStorage.getItem('darkMode') === 'true';
    if (isDark) {
        document.body.classList.add('dark-mode');
        updateDarkModeButton(true);
    }
    
    if (darkModeToggle) {
        darkModeToggle.addEventListener('click', toggleDarkMode);
    }
}

/**
 * Toggle dark mode
 */
function toggleDarkMode() {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', isDark);
    updateDarkModeButton(isDark);
    showToast(`${isDark ? 'Dark' : 'Light'} mode enabled`, 'info');
}

/**
 * Update dark mode button appearance
 */
function updateDarkModeButton(isDark) {
    const btn = document.getElementById('darkModeToggle');
    if (btn) {
        const icon = btn.querySelector('.icon');
        if (icon) {
            icon.textContent = isDark ? '☀️' : '🌙';
        }
    }
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
    // Remove existing toast
    const existingToast = document.querySelector('.toast-notification');
    if (existingToast) {
        existingToast.remove();
    }

    // Create toast
    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${getToastIcon(type)}</span>
        <span class="toast-message">${message}</span>
    `;
    
    document.body.appendChild(toast);
    
    // Show toast
    setTimeout(() => toast.classList.add('show'), 10);
    
    // Hide and remove after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/**
 * Get icon for toast type
 */
function getToastIcon(type) {
    const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
    };
    return icons[type] || icons.info;
}

// Make functions globally available
window.sendAQINotification = sendAQINotification;
window.exportDataToCSV = exportDataToCSV;
window.showToast = showToast;

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeFeatures);
} else {
    initializeFeatures();
}
