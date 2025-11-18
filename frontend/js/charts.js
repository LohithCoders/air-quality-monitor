/**
 * Charts Module
 * Manages all Chart.js visualizations with enhanced animations and styling
 */

// Chart instances
let pm25Chart, co2Chart, tempChart, humidityChart, aqiGauge;

// Data storage for charts (last 60 readings)
const chartData = {
    labels: [],
    pm25: [],
    co2: [],
    temp: [],
    humidity: []
};

const MAX_DATA_POINTS = 60;

// Chart colors with gradients
const CHART_COLORS = {
    pm25: {
        primary: 'rgba(255, 126, 0, 1)',
        gradient: ['rgba(255, 126, 0, 0.8)', 'rgba(255, 126, 0, 0.1)'],
        glow: 'rgba(255, 126, 0, 0.3)'
    },
    co2: {
        primary: 'rgba(45, 106, 79, 1)',
        gradient: ['rgba(45, 106, 79, 0.8)', 'rgba(45, 106, 79, 0.1)'],
        glow: 'rgba(45, 106, 79, 0.3)'
    },
    temp: {
        primary: 'rgba(220, 53, 69, 1)',
        gradient: ['rgba(220, 53, 69, 0.8)', 'rgba(220, 53, 69, 0.1)'],
        glow: 'rgba(220, 53, 69, 0.3)'
    },
    humidity: {
        primary: 'rgba(0, 123, 255, 1)',
        gradient: ['rgba(0, 123, 255, 0.8)', 'rgba(0, 123, 255, 0.1)'],
        glow: 'rgba(0, 123, 255, 0.3)'
    }
};

/**
 * Initialize all charts
 */
function initializeCharts() {
    initPM25Chart();
    initCO2Chart();
    initTempChart();
    initHumidityChart();
    initAQIGauge();
    console.log('All charts initialized');
}

/**
 * Common chart options for consistent styling with enhanced visuals
 */
function getCommonChartOptions(yAxisLabel, color, suffix = '') {
    return {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            mode: 'index',
            intersect: false,
        },
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                backgroundColor: 'rgba(33, 37, 41, 0.95)',
                titleFont: {
                    size: 15,
                    weight: 'bold'
                },
                bodyFont: {
                    size: 14
                },
                padding: 15,
                displayColors: true,
                borderColor: color.primary,
                borderWidth: 2,
                cornerRadius: 8,
                callbacks: {
                    title: function(context) {
                        return '📊 ' + context[0].label;
                    },
                    label: function(context) {
                        const value = context.parsed.y.toFixed(1);
                        return ` ${value} ${suffix}`;
                    },
                    afterLabel: function(context) {
                        const value = context.parsed.y;
                        if (suffix === 'µg/m³') {
                            if (value <= 12) return '✅ Good';
                            if (value <= 35.4) return '⚠️ Moderate';
                            if (value <= 55.4) return '🔶 Unhealthy for Sensitive';
                            if (value <= 150.4) return '🔴 Unhealthy';
                            return '❌ Very Unhealthy';
                        } else if (suffix === 'ppm') {
                            if (value <= 1000) return '✅ Excellent';
                            if (value <= 2000) return '⚠️ Acceptable';
                            return '🔴 Poor Ventilation';
                        } else if (suffix === '°C') {
                            if (value >= 18 && value <= 24) return '✅ Comfortable';
                            if (value < 18) return '❄️ Cool';
                            return '🌡️ Warm';
                        } else if (suffix === '%') {
                            if (value >= 30 && value <= 60) return '✅ Optimal';
                            if (value < 30) return '💨 Dry';
                            return '💧 Humid';
                        }
                        return '';
                    }
                }
            }
        },
        scales: {
            y: {
                beginAtZero: false,
                ticks: {
                    font: {
                        size: 12,
                        weight: '500'
                    },
                    color: '#6C757D',
                    callback: function(value) {
                        return value.toFixed(0) + ' ' + suffix;
                    }
                },
                grid: {
                    color: 'rgba(0, 0, 0, 0.05)',
                    lineWidth: 1,
                    drawBorder: false
                },
                title: {
                    display: true,
                    text: yAxisLabel,
                    font: {
                        size: 14,
                        weight: 'bold'
                    },
                    color: '#212529',
                    padding: { top: 10, bottom: 10 }
                }
            },
            x: {
                ticks: {
                    font: {
                        size: 11
                    },
                    color: '#6C757D',
                    maxRotation: 45,
                    minRotation: 45,
                    autoSkip: true,
                    maxTicksLimit: 8
                },
                grid: {
                    display: false
                }
            }
        },
        animation: {
            duration: 1000,
            easing: 'easeInOutCubic',
            onComplete: function() {
                // Add subtle pulse effect on complete
                this.update('none');
            }
        },
        elements: {
            line: {
                tension: 0.4, // Smooth curves
                borderWidth: 3,
                borderCapStyle: 'round',
                borderJoinStyle: 'round'
            },
            point: {
                radius: 4,
                hoverRadius: 8,
                hitRadius: 10,
                borderWidth: 2,
                hoverBorderWidth: 3,
                backgroundColor: 'white'
            }
        }
    };
}

/**
 * Create gradient for chart background
 */
function createGradient(ctx, color) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 250);
    gradient.addColorStop(0, color.gradient[0]);
    gradient.addColorStop(1, color.gradient[1]);
    return gradient;
}

/**
 * Initialize PM2.5 chart with enhanced visuals
 */
function initPM25Chart() {
    const ctx = document.getElementById('pm25Chart').getContext('2d');
    const gradient = createGradient(ctx, CHART_COLORS.pm25);
    
    pm25Chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: chartData.labels,
            datasets: [{
                label: 'PM2.5',
                data: chartData.pm25,
                borderColor: CHART_COLORS.pm25.primary,
                backgroundColor: gradient,
                fill: true,
                tension: 0.4,
                borderWidth: 3,
                pointRadius: 4,
                pointHoverRadius: 8,
                pointBackgroundColor: '#FFFFFF',
                pointBorderColor: CHART_COLORS.pm25.primary,
                pointBorderWidth: 2,
                pointHoverBorderWidth: 3,
                shadowOffsetX: 0,
                shadowOffsetY: 4,
                shadowBlur: 10,
                shadowColor: CHART_COLORS.pm25.glow
            }]
        },
        options: getCommonChartOptions('PM2.5 Level', CHART_COLORS.pm25, 'µg/m³')
    });
}

/**
 * Initialize CO2 chart with enhanced visuals
 */
function initCO2Chart() {
    const ctx = document.getElementById('co2Chart').getContext('2d');
    const gradient = createGradient(ctx, CHART_COLORS.co2);
    
    co2Chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: chartData.labels,
            datasets: [{
                label: 'CO₂',
                data: chartData.co2,
                borderColor: CHART_COLORS.co2.primary,
                backgroundColor: gradient,
                fill: true,
                tension: 0.4,
                borderWidth: 3,
                pointRadius: 4,
                pointHoverRadius: 8,
                pointBackgroundColor: '#FFFFFF',
                pointBorderColor: CHART_COLORS.co2.primary,
                pointBorderWidth: 2,
                pointHoverBorderWidth: 3
            }]
        },
        options: getCommonChartOptions('CO₂ Level', CHART_COLORS.co2, 'ppm')
    });
}

/**
 * Initialize Temperature chart with enhanced visuals
 */
function initTempChart() {
    const ctx = document.getElementById('tempChart').getContext('2d');
    const gradient = createGradient(ctx, CHART_COLORS.temp);
    
    tempChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: chartData.labels,
            datasets: [{
                label: 'Temperature',
                data: chartData.temp,
                borderColor: CHART_COLORS.temp.primary,
                backgroundColor: gradient,
                fill: true,
                tension: 0.4,
                borderWidth: 3,
                pointRadius: 4,
                pointHoverRadius: 8,
                pointBackgroundColor: '#FFFFFF',
                pointBorderColor: CHART_COLORS.temp.primary,
                pointBorderWidth: 2,
                pointHoverBorderWidth: 3
            }]
        },
        options: getCommonChartOptions('Temperature', CHART_COLORS.temp, '°C')
    });
}

/**
 * Initialize Humidity chart with enhanced visuals
 */
function initHumidityChart() {
    const ctx = document.getElementById('humidityChart').getContext('2d');
    const gradient = createGradient(ctx, CHART_COLORS.humidity);
    
    humidityChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: chartData.labels,
            datasets: [{
                label: 'Humidity',
                data: chartData.humidity,
                borderColor: CHART_COLORS.humidity.primary,
                backgroundColor: gradient,
                fill: true,
                tension: 0.4,
                borderWidth: 3,
                pointRadius: 4,
                pointHoverRadius: 8,
                pointBackgroundColor: '#FFFFFF',
                pointBorderColor: CHART_COLORS.humidity.primary,
                pointBorderWidth: 2,
                pointHoverBorderWidth: 3
            }]
        },
        options: getCommonChartOptions('Humidity', CHART_COLORS.humidity, '%')
    });
}

/**
 * Initialize AQI Gauge (Enhanced Doughnut chart with needle)
 */
function initAQIGauge() {
    const ctx = document.getElementById('aqiGauge').getContext('2d');
    
    aqiGauge = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Good', 'Moderate', 'Unhealthy (Sensitive)', 'Unhealthy', 'Very Unhealthy', 'Hazardous'],
            datasets: [{
                data: [50, 50, 50, 50, 100, 200],
                backgroundColor: [
                    '#00E400',
                    '#FFFF00',
                    '#FF7E00',
                    '#FF0000',
                    '#8F3F97',
                    '#7E0023'
                ],
                borderWidth: 3,
                borderColor: '#FFFFFF',
                hoverBorderWidth: 5,
                hoverBorderColor: '#FFFFFF',
                circumference: 180,
                rotation: 270
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            cutout: '75%',
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(33, 37, 41, 0.95)',
                    titleFont: {
                        size: 15,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 14
                    },
                    padding: 15,
                    cornerRadius: 8,
                    borderWidth: 2,
                    borderColor: '#FFFFFF',
                    callbacks: {
                        label: function(context) {
                            const ranges = ['0-50', '51-100', '101-150', '151-200', '201-300', '301-500'];
                            return `${context.label}: ${ranges[context.dataIndex]} AQI`;
                        }
                    }
                }
            },
            animation: {
                animateRotate: true,
                animateScale: true,
                duration: 2000,
                easing: 'easeInOutElastic'
            }
        }
    });
}

/**
 * Add new data point to charts with smooth animation
 */
function addChartData(reading) {
    // Format timestamp for display
    const timestamp = new Date(reading.timestamp);
    const timeLabel = timestamp.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
    });
    
    // Add data
    chartData.labels.push(timeLabel);
    chartData.pm25.push(reading.pm2_5);
    chartData.co2.push(reading.co2);
    chartData.temp.push(reading.temperature);
    chartData.humidity.push(reading.humidity);
    
    // Keep only last N points
    if (chartData.labels.length > MAX_DATA_POINTS) {
        chartData.labels.shift();
        chartData.pm25.shift();
        chartData.co2.shift();
        chartData.temp.shift();
        chartData.humidity.shift();
    }
    
    console.log(`📊 Chart data added: ${timeLabel} - PM2.5: ${reading.pm2_5.toFixed(1)}, Points: ${chartData.labels.length}`);
    
    // Update all charts with smooth animation
    updateChartsAnimated();
    
    // Update history strips
    if (typeof renderAllHistoryStrips === 'function') {
        renderAllHistoryStrips();
    }
}

/**
 * Update all chart displays with animation
 */
function updateChartsAnimated() {
    if (pm25Chart) {
        pm25Chart.data.labels = chartData.labels;
        pm25Chart.data.datasets[0].data = chartData.pm25;
        pm25Chart.update('active');
    }
    if (co2Chart) {
        co2Chart.data.labels = chartData.labels;
        co2Chart.data.datasets[0].data = chartData.co2;
        co2Chart.update('active');
    }
    if (tempChart) {
        tempChart.data.labels = chartData.labels;
        tempChart.data.datasets[0].data = chartData.temp;
        tempChart.update('active');
    }
    if (humidityChart) {
        humidityChart.data.labels = chartData.labels;
        humidityChart.data.datasets[0].data = chartData.humidity;
        humidityChart.update('active');
    }
    renderAllHistoryStrips();
}

/**
 * Update all charts without animation (for bulk updates)
 */
function updateCharts() {
    if (pm25Chart) pm25Chart.update('none');
    if (co2Chart) co2Chart.update('none');
    if (tempChart) tempChart.update('none');
    if (humidityChart) humidityChart.update('none');
}

/**
 * Update AQI gauge with current value
 */
function updateAQIGauge(aqi) {
    // Update the gauge visualization if needed
    // For now, we just update the display text (handled in app.js)
}

/**
 * Clear all chart data
 */
function clearCharts() {
    console.log('🗑️ Clearing all chart data');
    chartData.labels = [];
    chartData.pm25 = [];
    chartData.co2 = [];
    chartData.temp = [];
    chartData.humidity = [];
    
    updateCharts();
}

window.clearCharts = clearCharts;

// Initialize charts when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeCharts);
} else {
    initializeCharts();
}

// Render compact time-value history chips under each chart (last 5 points)
function renderAllHistoryStrips() {
    const configs = [
        { id: 'pm25', series: chartData.pm25, unit: 'µg/m³' },
        { id: 'co2', series: chartData.co2, unit: 'ppm' },
        { id: 'temp', series: chartData.temp, unit: '°C' },
        { id: 'humidity', series: chartData.humidity, unit: '%' }
    ];
    const labels = chartData.labels;
    configs.forEach(cfg => {
        const host = document.getElementById(cfg.id + 'History');
        if (!host) return;
        const maxItems = 5;
        const start = Math.max(0, labels.length - maxItems);
        let html = '';
        for (let i = start; i < labels.length; i++) {
            const val = cfg.series[i];
            if (val === undefined) continue;
            html += `<span class="chart-history-item"><span class="time">${labels[i]}</span><span class="sep">·</span><span class="val">${val.toFixed(1)} ${cfg.unit}</span></span>`;
        }
        host.innerHTML = html || '<span class="chart-history-empty">No data yet</span>';
    });
}

window.renderAllHistoryStrips = renderAllHistoryStrips;
