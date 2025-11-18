/**
 * Alerts Module
 * Manages alert notifications, browser notifications, and sound alerts
 */

// Sound settings
let soundEnabled = true;
let alertSound = null;

// Browser notification permission
let notificationPermission = 'default';

/**
 * Initialize alerts system
 */
function initializeAlerts() {
    setupSoundToggle();
    requestNotificationPermission();
    setupAlertBannerClose();
    
    // Load sound alert
    alertSound = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBzKH0fPTgjMGHm7A7+OZSA0PVqvm7KdXEwtGnN/xwWsgBzKH0fPTgjMGHm7A7+OZSA0PVqvm7KdXEwtGnN/xwWsgBzKH0fPTgjMGHm7A7+OZSA0PVqvm7KdXEwtGnN/xwWsgBzKH0fPTgjMGHm7A7+OZSA0PVqvm7KdXEwtGnN/xwWsgBzKH0fPTgjMGHm7A7+OZSA0PVqvm7KdXEwtGnN/xwWsgBzKH0fPTgjMGHm7A7+OZSA0PVqvm7KdXEwtGnN/xwWsgBzKH0fPTgjMGHm7A7+OZSA0PVqvm7KdXEw==');
    
    console.log('Alerts system initialized');
}

/**
 * Setup sound toggle button
 */
function setupSoundToggle() {
    const soundToggle = document.getElementById('soundToggle');
    const soundIcon = document.getElementById('soundIcon');
    
    if (soundToggle) {
        soundToggle.addEventListener('click', () => {
            soundEnabled = !soundEnabled;
            soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
            localStorage.setItem('soundEnabled', soundEnabled);
            
            if (soundEnabled) {
                showToast('Sound alerts enabled');
            } else {
                showToast('Sound alerts disabled');
            }
        });
    }
    
    // Load saved preference
    const savedPref = localStorage.getItem('soundEnabled');
    if (savedPref !== null) {
        soundEnabled = savedPref === 'true';
        soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
    }
}

/**
 * Request browser notification permission
 */
async function requestNotificationPermission() {
    if (!('Notification' in window)) {
        console.log('This browser does not support notifications');
        return;
    }
    
    notificationPermission = Notification.permission;
    
    if (notificationPermission === 'default') {
        // Request permission after user interaction
        setTimeout(async () => {
            notificationPermission = await Notification.requestPermission();
            console.log('Notification permission:', notificationPermission);
        }, 3000);
    }
}

/**
 * Show alert banner
 */
function showAlertBanner(message, severity = 'unhealthy') {
    const banner = document.getElementById('alertBanner');
    const messageEl = document.getElementById('alertMessage');
    
    if (banner && messageEl) {
        messageEl.textContent = message;
        
        // Set color based on severity
        if (severity === 'very_unhealthy' || severity === 'hazardous') {
            banner.style.backgroundColor = '#8F3F97';
        } else {
            banner.style.backgroundColor = '#FF0000';
        }
        
        banner.classList.remove('hidden');
        
        // Play sound if enabled
        if (soundEnabled && alertSound) {
            alertSound.play().catch(err => console.log('Could not play sound:', err));
        }
        
        // Show browser notification
        showBrowserNotification('Air Quality Alert', message);
    }
}

/**
 * Hide alert banner
 */
function hideAlertBanner() {
    const banner = document.getElementById('alertBanner');
    if (banner) {
        banner.classList.add('hidden');
    }
}

/**
 * Setup alert banner close button
 */
function setupAlertBannerClose() {
    const closeBtn = document.getElementById('closeAlert');
    if (closeBtn) {
        closeBtn.addEventListener('click', hideAlertBanner);
    }
}

/**
 * Show browser notification
 */
function showBrowserNotification(title, body) {
    if (notificationPermission === 'granted') {
        const notification = new Notification(title, {
            body: body,
            icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="0.9em" font-size="90">🌍</text></svg>',
            badge: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="0.9em" font-size="90">⚠️</text></svg>',
            tag: 'air-quality-alert',
            requireInteraction: false,
            silent: !soundEnabled
        });
        
        // Auto-close after 10 seconds
        setTimeout(() => notification.close(), 10000);
        
        notification.onclick = () => {
            window.focus();
            notification.close();
        };
    }
}

/**
 * Add alert to the alerts panel
 */
function addAlertToPanel(alert) {
    const panel = document.getElementById('alertsPanel');
    if (!panel) return;
    
    // Remove "no alerts" message if present
    const noAlertsMsg = panel.querySelector('.no-alerts');
    if (noAlertsMsg) {
        noAlertsMsg.remove();
    }
    
    // Create alert item
    const alertItem = document.createElement('div');
    alertItem.className = 'alert-item';
    
    const timestamp = new Date(alert.timestamp);
    const timeStr = timestamp.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
    
    alertItem.innerHTML = `
        <div class="alert-timestamp">${timeStr}</div>
        <div class="alert-title">${alert.message}</div>
        <div class="alert-details">
            ${alert.parameter}: ${alert.value.toFixed(1)} (Threshold: ${alert.threshold.toFixed(1)})
        </div>
        ${alert.recovery_note ? `<div class="alert-details"><strong>Action:</strong> ${alert.recovery_note}</div>` : ''}
    `;
    
    // Add to top of panel
    panel.insertBefore(alertItem, panel.firstChild);
    
    // Keep only last 10 alerts
    const alerts = panel.querySelectorAll('.alert-item');
    if (alerts.length > 10) {
        alerts[alerts.length - 1].remove();
    }
}

/**
 * Load recent alerts from Firebase
 */
function loadRecentAlerts() {
    if (!window.firebaseDB) return;
    
    const alertsRef = window.firebaseDB.ref('alerts');
    alertsRef.orderByChild('timestamp').limitToLast(10).once('value')
        .then(snapshot => {
            const alerts = [];
            snapshot.forEach(child => {
                alerts.push(child.val());
            });
            
            // Reverse to show newest first
            alerts.reverse();
            
            // Display each alert
            alerts.forEach(alert => {
                addAlertToPanel(alert);
            });
        })
        .catch(error => {
            console.error('Error loading alerts:', error);
        });
}

/**
 * Listen for new alerts from Firebase
 */
function listenForAlerts() {
    if (!window.firebaseDB) return;
    
    const alertsRef = window.firebaseDB.ref('alerts');
    
    // Listen for new alerts
    alertsRef.limitToLast(1).on('child_added', (snapshot) => {
        const alert = snapshot.val();
        
        // Check if this is a new alert (within last minute)
        const alertTime = new Date(alert.timestamp);
        const now = new Date();
        const diffMs = now - alertTime;
        
        if (diffMs < 60000) { // Within last minute
            // Show banner
            showAlertBanner(alert.message, alert.severity);
            
            // Add to panel
            addAlertToPanel(alert);
        }
    });
    
    console.log('Listening for alerts...');
}

/**
 * Check if alert should be triggered for current reading
 */
function checkForAlerts(reading) {
    // PM2.5 thresholds
    if (reading.pm2_5 >= 150.4) {
        return {
            parameter: 'PM2.5',
            value: reading.pm2_5,
            threshold: 150.4,
            severity: 'very_unhealthy',
            message: `High PM2.5 — Very Unhealthy (${reading.pm2_5.toFixed(1)} µg/m³) — Avoid outdoor activities`,
            recovery_note: reading.health_advice
        };
    } else if (reading.pm2_5 >= 55.5) {
        return {
            parameter: 'PM2.5',
            value: reading.pm2_5,
            threshold: 55.5,
            severity: 'unhealthy',
            message: `High PM2.5 — Unhealthy (${reading.pm2_5.toFixed(1)} µg/m³) — Reduce outdoor exertion`,
            recovery_note: reading.health_advice
        };
    }
    
    // CO2 thresholds
    if (reading.co2 >= 2000) {
        return {
            parameter: 'CO2',
            value: reading.co2,
            threshold: 2000,
            severity: 'unhealthy',
            message: `Very High CO₂ (${reading.co2.toFixed(0)} ppm) — Ventilate immediately`,
            recovery_note: 'Open windows and doors. Use fans to improve air circulation.'
        };
    } else if (reading.co2 >= 1000) {
        return {
            parameter: 'CO2',
            value: reading.co2,
            threshold: 1000,
            severity: 'elevated',
            message: `High CO₂ (${reading.co2.toFixed(0)} ppm) — Improve ventilation`,
            recovery_note: 'Increase ventilation by opening windows or using fans.'
        };
    }
    
    return null;
}

/**
 * Show a temporary toast notification
 */
function showToast(message, duration = 3000) {
    // Create toast element
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: rgba(45, 106, 79, 0.95);
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        z-index: 10000;
        font-weight: 600;
        animation: slideIn 0.3s ease-out;
    `;
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    // Remove after duration
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeAlerts);
} else {
    initializeAlerts();
}
