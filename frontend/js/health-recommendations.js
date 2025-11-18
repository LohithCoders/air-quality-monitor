/**
 * Health Recommendations Module
 * Provides context-aware health advice based on real-time AQI
 */

let currentHealthLevel = 'good';

/**
 * Initialize health recommendations
 */
function initializeHealthRecommendations() {
    console.log('Health recommendations module initialized');
}

/**
 * Update health recommendations based on AQI
 * @param {number} aqi - Current Air Quality Index
 * @param {string} category - AQI category (Good, Moderate, etc.)
 */
function updateHealthRecommendations(aqi, category) {
    const healthBox = document.getElementById('healthRecommendations');
    if (!healthBox) return;
    
    let level, icon, title, advice, activities, backgroundColor;
    
    if (aqi <= 50) {
        level = 'good';
        icon = '✅';
        title = 'Excellent Air Quality';
        advice = 'Safe to go outside and enjoy outdoor activities!';
        activities = [
            '🏃 Perfect for jogging and outdoor exercise',
            '🚴 Great day for cycling',
            '🧒 Children can play outside safely',
            '🪟 Open windows for fresh air'
        ];
        backgroundColor = '#d4edda';
    } else if (aqi <= 100) {
        level = 'moderate';
        icon = '⚠️';
        title = 'Moderate Air Quality';
        advice = 'Sensitive groups should limit prolonged outdoor activity.';
        activities = [
            '👨‍👩‍👧‍👦 Sensitive individuals should reduce outdoor exertion',
            '🏃 Healthy adults can continue normal activities',
            '⏰ Limit outdoor time if you have asthma',
            '😷 Consider wearing a mask during heavy traffic hours'
        ];
        backgroundColor = '#fff3cd';
    } else if (aqi <= 150) {
        level = 'unhealthy-sensitive';
        icon = '🔶';
        title = 'Unhealthy for Sensitive Groups';
        advice = 'Children, elderly, and people with respiratory conditions should limit outdoor exposure.';
        activities = [
            '🏠 Stay indoors if you have respiratory conditions',
            '😷 Wear an N95 mask if you must go outside',
            '🚫 Avoid strenuous outdoor activities',
            '💨 Use air purifiers indoors',
            '🪟 Keep windows closed'
        ];
        backgroundColor = '#f8d7da';
    } else if (aqi <= 200) {
        level = 'unhealthy';
        icon = '🔴';
        title = 'Unhealthy Air Quality';
        advice = 'Everyone should avoid prolonged outdoor exertion.';
        activities = [
            '🏠 Stay indoors as much as possible',
            '😷 N95 masks required for outdoor activities',
            '🚫 Cancel outdoor exercise',
            '💨 Use HEPA air purifiers',
            '🪟 Seal windows and doors',
            '💧 Stay hydrated'
        ];
        backgroundColor = '#f5c6cb';
    } else if (aqi <= 300) {
        level = 'very-unhealthy';
        icon = '🟣';
        title = 'Very Unhealthy';
        advice = 'Everyone should avoid all outdoor exertion and stay indoors.';
        activities = [
            '🏠 Remain indoors at all times',
            '😷 Wear N95/P100 masks even for brief outdoor exposure',
            '🚫 Avoid all physical activities',
            '💨 Run air purifiers continuously',
            '🩺 Monitor health symptoms closely',
            '📞 Consult doctor if breathing difficulties occur'
        ];
        backgroundColor = '#d6d8db';
    } else {
        level = 'hazardous';
        icon = '🚨';
        title = 'Hazardous Conditions';
        advice = 'HEALTH ALERT: Everyone may experience serious health effects. Remain indoors!';
        activities = [
            '🏠 DO NOT GO OUTSIDE',
            '😷 N100 respirator required for emergencies only',
            '💨 Seal home and run air purifiers on high',
            '🚑 Seek medical attention for any symptoms',
            '📞 Follow emergency health advisories',
            '💊 Have medications readily available'
        ];
        backgroundColor = '#c3e6cb';
    }
    
    currentHealthLevel = level;
    
    // Update the health box HTML
    healthBox.innerHTML = `
        <div class="health-header">
            <span class="health-icon">${icon}</span>
            <h3 class="health-title">${title}</h3>
        </div>
        <p class="health-main-advice">${advice}</p>
        <div class="health-activities">
            <h4>Recommended Actions:</h4>
            <ul class="health-activity-list">
                ${activities.map(activity => `<li>${activity}</li>`).join('')}
            </ul>
        </div>
        <div class="health-aqi-display">
            <span class="health-aqi-label">Current AQI:</span>
            <span class="health-aqi-value">${Math.round(aqi)}</span>
        </div>
    `;
    
    // Update background color based on level
    healthBox.style.borderLeftColor = getHealthColor(aqi);
}

/**
 * Get color for health level
 */
function getHealthColor(aqi) {
    if (aqi <= 50) return '#52B788';
    if (aqi <= 100) return '#FFB703';
    if (aqi <= 150) return '#FF7E00';
    if (aqi <= 200) return '#FF0000';
    if (aqi <= 300) return '#8F3F97';
    return '#7E0023';
}

/**
 * Show health tip notification
 */
function showHealthTip(aqi) {
    if (aqi > 100 && typeof showToast === 'function') {
        let message = '';
        if (aqi > 200) {
            message = '🚨 HAZARDOUS: Stay indoors immediately!';
        } else if (aqi > 150) {
            message = '⚠️ Unhealthy air detected. Limit outdoor activities.';
        } else {
            message = '💡 Moderate AQI. Sensitive groups should be cautious.';
        }
        showToast(message, 'warning');
    }
}

// Export functions
window.initializeHealthRecommendations = initializeHealthRecommendations;
window.updateHealthRecommendations = updateHealthRecommendations;
window.showHealthTip = showHealthTip;
