/**
 * AI Chatbot for Air Quality Monitor
 * Provides help and answers questions about air quality data
 */

class AirQualityChatbot {
    constructor() {
        this.isOpen = false;
        this.messages = [];
        this.init();
    }

    init() {
        this.createChatbotUI();
        this.attachEventListeners();
        this.addWelcomeMessage();
    }

    createChatbotUI() {
        const chatbotHTML = `
            <div id="chatbot-container" class="chatbot-container chatbot-closed">
                <!-- Chatbot Toggle Button -->
                <button id="chatbot-toggle" class="chatbot-toggle" aria-label="Open chat assistant">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                    <span class="chatbot-badge" id="chatbot-badge">!</span>
                </button>

                <!-- Chatbot Window -->
                <div id="chatbot-window" class="chatbot-window chatbot-hidden">
                    <div class="chatbot-header">
                        <div class="chatbot-header-info">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="12" cy="12" r="10"></circle>
                                <path d="M8 14s1.5 2 4 2 4-2 4-2"></path>
                                <line x1="9" y1="9" x2="9.01" y2="9"></line>
                                <line x1="15" y1="9" x2="15.01" y2="9"></line>
                            </svg>
                            <div>
                                <h3>Air Quality Assistant</h3>
                                <p class="chatbot-status">Online</p>
                            </div>
                        </div>
                        <button id="chatbot-close" class="chatbot-close-btn" aria-label="Close chat">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        </button>
                    </div>

                    <div id="chatbot-messages" class="chatbot-messages">
                        <!-- Messages will be added here dynamically -->
                    </div>

                    <div class="chatbot-quick-questions">
                        <button class="quick-question-btn" data-question="What is AQI?">What is AQI?</button>
                        <button class="quick-question-btn" data-question="What does PM2.5 mean?">PM2.5 meaning?</button>
                        <button class="quick-question-btn" data-question="Is the air safe today?">Air safe today?</button>
                    </div>

                    <div class="chatbot-input-area">
                        <input 
                            type="text" 
                            id="chatbot-input" 
                            class="chatbot-input" 
                            placeholder="Ask me about air quality..."
                            aria-label="Type your question"
                        />
                        <button id="chatbot-send" class="chatbot-send-btn" aria-label="Send message">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="22" y1="2" x2="11" y2="13"></line>
                                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', chatbotHTML);
    }

    attachEventListeners() {
        const toggleBtn = document.getElementById('chatbot-toggle');
        const closeBtn = document.getElementById('chatbot-close');
        const sendBtn = document.getElementById('chatbot-send');
        const input = document.getElementById('chatbot-input');
        const quickQuestionBtns = document.querySelectorAll('.quick-question-btn');

        toggleBtn.addEventListener('click', () => this.toggleChatbot());
        closeBtn.addEventListener('click', () => this.closeChatbot());
        sendBtn.addEventListener('click', () => this.sendMessage());
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });

        quickQuestionBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const question = e.target.dataset.question;
                this.handleQuickQuestion(question);
            });
        });
    }

    toggleChatbot() {
        this.isOpen = !this.isOpen;
        const container = document.getElementById('chatbot-container');
        const window = document.getElementById('chatbot-window');
        const badge = document.getElementById('chatbot-badge');

        if (this.isOpen) {
            container.classList.remove('chatbot-closed');
            container.classList.add('chatbot-open');
            window.classList.remove('chatbot-hidden');
            badge.style.display = 'none';
            document.getElementById('chatbot-input').focus();
        } else {
            this.closeChatbot();
        }
    }

    closeChatbot() {
        this.isOpen = false;
        const container = document.getElementById('chatbot-container');
        const window = document.getElementById('chatbot-window');

        container.classList.remove('chatbot-open');
        container.classList.add('chatbot-closed');
        window.classList.add('chatbot-hidden');
    }

    addWelcomeMessage() {
        const welcomeMsg = "👋 Hi! I'm your Air Quality Assistant. Ask me anything about air quality, AQI, pollutants, or how to interpret the data!";
        this.addMessage(welcomeMsg, 'bot');
    }

    addMessage(text, sender = 'user') {
        const messagesContainer = document.getElementById('chatbot-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `chatbot-message chatbot-message-${sender}`;
        
        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        messageDiv.innerHTML = `
            <div class="chatbot-message-content">
                <p>${text}</p>
                <span class="chatbot-message-time">${timestamp}</span>
            </div>
        `;

        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        this.messages.push({ text, sender, timestamp: new Date() });
    }

    sendMessage() {
        const input = document.getElementById('chatbot-input');
        const message = input.value.trim();

        if (!message) return;

        this.addMessage(message, 'user');
        input.value = '';

        // Show typing indicator
        this.showTypingIndicator();

        // Simulate AI response (in production, this would call an AI API)
        setTimeout(() => {
            this.hideTypingIndicator();
            const response = this.generateResponse(message);
            this.addMessage(response, 'bot');
        }, 1000);
    }

    handleQuickQuestion(question) {
        document.getElementById('chatbot-input').value = question;
        this.sendMessage();
    }

    showTypingIndicator() {
        const messagesContainer = document.getElementById('chatbot-messages');
        const typingDiv = document.createElement('div');
        typingDiv.className = 'chatbot-message chatbot-message-bot chatbot-typing';
        typingDiv.id = 'typing-indicator';
        typingDiv.innerHTML = `
            <div class="chatbot-message-content">
                <div class="typing-dots">
                    <span></span><span></span><span></span>
                </div>
            </div>
        `;
        messagesContainer.appendChild(typingDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) typingIndicator.remove();
    }

    generateResponse(message) {
        const lowerMsg = message.toLowerCase();

        // Knowledge base responses
        const responses = {
            // AQI Questions
            'aqi': 'The Air Quality Index (AQI) is a standardized indicator of air quality. It ranges from 0-500:<br><br>🟢 <b>0-50 Good</b> - Air quality is satisfactory<br>🟡 <b>51-100 Moderate</b> - Acceptable for most people<br>🟠 <b>101-150 Unhealthy for Sensitive Groups</b><br>🔴 <b>151-200 Unhealthy</b> - Everyone may experience health effects<br>🟣 <b>201-300 Very Unhealthy</b> - Health alert<br>🔴 <b>301-500 Hazardous</b> - Emergency conditions',
            
            // PM2.5 Questions
            'pm2.5': 'PM2.5 refers to fine particulate matter with a diameter of 2.5 micrometers or smaller. These tiny particles can:<br><br>• Penetrate deep into lungs and bloodstream<br>• Come from vehicle exhaust, industrial emissions, and wildfires<br>• Cause respiratory and cardiovascular problems<br><br><b>Safe levels:</b><br>• 0-12 µg/m³: Good<br>• 12.1-35.4 µg/m³: Moderate<br>• Above 35.5 µg/m³: Unhealthy',
            
            // CO2 Questions
            'co2|carbon dioxide': 'CO₂ (Carbon Dioxide) levels indicate indoor air quality and ventilation:<br><br>• <b>400-1000 ppm:</b> Excellent<br>• <b>1000-2000 ppm:</b> Acceptable<br>• <b>2000-5000 ppm:</b> Poor (drowsiness, stuffiness)<br>• <b>>5000 ppm:</b> Unhealthy<br><br>Higher CO₂ indoors means poor ventilation. Open windows or use air circulation to reduce levels.',
            
            // Temperature & Humidity
            'temperature|temp': 'Comfortable indoor temperature is typically 18-24°C (64-75°F). Temperature affects:<br><br>• Air quality perception<br>• Pollutant formation (ozone increases with heat)<br>• Comfort and health<br><br>High temperatures can worsen air pollution and increase health risks.',
            
            'humidity': 'Ideal indoor humidity is 30-60%. Effects of humidity:<br><br>• <b>Too Low (<30%):</b> Dry skin, irritated airways, static electricity<br>• <b>Optimal (30-60%):</b> Comfortable and healthy<br>• <b>Too High (>60%):</b> Mold growth, dust mites, stuffiness<br><br>Use humidifiers or dehumidifiers to maintain optimal levels.',
            
            // Safety Questions
            'safe|safety|dangerous|risk': () => {
                // Get current readings from the dashboard
                const currentAQI = parseInt(document.getElementById('aqiValue')?.textContent) || 0;
                const currentPM25 = parseFloat(document.getElementById('pm25Value')?.textContent) || 0;
                
                if (currentAQI <= 50) {
                    return `✅ <b>Yes, the air is safe!</b><br><br>Current AQI: <b>${currentAQI}</b> (Good)<br>PM2.5: <b>${currentPM25} µg/m³</b><br><br>Air quality is excellent. It's safe for all outdoor activities!`;
                } else if (currentAQI <= 100) {
                    return `⚠️ <b>Air quality is moderate.</b><br><br>Current AQI: <b>${currentAQI}</b><br>PM2.5: <b>${currentPM25} µg/m³</b><br><br>Acceptable for most people. Sensitive individuals should limit prolonged outdoor exertion.`;
                } else if (currentAQI <= 150) {
                    return `🔶 <b>Unhealthy for sensitive groups.</b><br><br>Current AQI: <b>${currentAQI}</b><br>PM2.5: <b>${currentPM25} µg/m³</b><br><br>People with respiratory conditions, children, and elderly should reduce outdoor activities.`;
                } else {
                    return `❌ <b>Air quality is unhealthy.</b><br><br>Current AQI: <b>${currentAQI}</b><br>PM2.5: <b>${currentPM25} µg/m³</b><br><br>Everyone should avoid prolonged outdoor exposure. Consider using air purifiers indoors.`;
                }
            },
            
            // Data Source
            'satellite|data|source': 'This system uses simulated satellite data from:<br><br>• <b>Sentinel-5P:</b> Atmospheric composition (CO, NO₂, O₃)<br>• <b>MODIS:</b> Temperature and aerosol data<br>• <b>VIIRS:</b> Air quality and fire detection<br><br>The data is processed with AI to provide real-time air quality estimates for your location.',
            
            // Health Advice
            'health|sick|cough|asthma': 'Air quality health tips:<br><br>🏃 <b>Exercise outdoors:</b> Only when AQI < 100<br>🪟 <b>Ventilation:</b> Open windows when AQI < 50<br>😷 <b>Masks:</b> Use N95 masks when AQI > 150<br>🏠 <b>Air purifiers:</b> Recommended for AQI > 100<br>👶 <b>Children/Elderly:</b> Extra caution at AQI > 50<br><br>If you have asthma or respiratory issues, consult your doctor about air quality precautions.',
            
            // Map Features
            'map|location|heatmap': 'The map shows:<br><br>🗺️ <b>Heatmap:</b> Color-coded air quality (green=good, red=poor)<br>📍 <b>Markers:</b> Click for detailed readings at each location<br>⏱️ <b>Timeline:</b> Use the slider to see how air quality changes over time<br>🔄 <b>Updates:</b> Refreshes every 5 seconds with new satellite data',
            
            // Charts
            'chart|graph|trend': 'The dashboard shows 5 charts:<br><br>1. <b>PM2.5 Trend:</b> Particulate matter over time<br>2. <b>CO₂ Levels:</b> Carbon dioxide concentration<br>3. <b>Temperature:</b> Temperature changes<br>4. <b>Humidity:</b> Relative humidity levels<br>5. <b>AQI Gauge:</b> Current overall air quality<br><br>Hover over charts to see exact values at any point.',
            
            // Alerts
            'alert|notification|warning': 'Alert system features:<br><br>🔔 <b>Browser Notifications:</b> When AQI exceeds thresholds<br>🔊 <b>Sound Alerts:</b> Optional audio notifications (toggle with speaker icon)<br>📱 <b>Visual Banner:</b> Warning appears at top of page<br>⚙️ <b>Thresholds:</b><br>  • PM2.5 > 35 µg/m³<br>  • CO₂ > 2000 ppm<br>  • Temperature > 30°C<br><br>Enable browser notifications for the best experience!',
            
            // How it works
            'how|work': 'How this system works:<br><br>1. <b>Satellite Data:</b> Multiple satellites continuously monitor Earth\'s atmosphere<br>2. <b>AI Processing:</b> Machine learning algorithms process and fuse data from different sources<br>3. <b>Real-time Updates:</b> Data refreshes every 5 seconds<br>4. <b>AQI Calculation:</b> EPA-standard formulas calculate air quality index<br>5. <b>Visualization:</b> Charts, maps, and cards display the data clearly<br><br>All data is stored in Firebase for historical tracking.',
            
            // Features
            'feature|capability|can': 'Dashboard features:<br><br>✅ Real-time air quality monitoring<br>✅ Historical trends with interactive charts<br>✅ Google Maps heatmap visualization<br>✅ Automated health alerts<br>✅ EPA-standard AQI calculation<br>✅ Multi-pollutant tracking (PM2.5, CO₂, temp, humidity)<br>✅ Mobile-responsive design<br>✅ Offline demo mode<br>✅ 24/7 monitoring<br><br>Ask me about any specific feature!'
        };

        // Try to find matching response
        for (const [key, value] of Object.entries(responses)) {
            const regex = new RegExp(key, 'i');
            if (regex.test(lowerMsg)) {
                return typeof value === 'function' ? value() : value;
            }
        }

        // Current readings
        if (lowerMsg.includes('current') || lowerMsg.includes('now') || lowerMsg.includes('today')) {
            const aqi = document.getElementById('aqiValue')?.textContent || '--';
            const pm25 = document.getElementById('pm25Value')?.textContent || '--';
            const co2 = document.getElementById('co2Value')?.textContent || '--';
            const temp = document.getElementById('tempValue')?.textContent || '--';
            const humidity = document.getElementById('humidityValue')?.textContent || '--';
            const category = document.getElementById('aqiCategory')?.textContent || 'Unknown';

            return `📊 <b>Current Air Quality Readings:</b><br><br>` +
                   `🎯 AQI: <b>${aqi}</b> (${category})<br>` +
                   `💨 PM2.5: <b>${pm25}</b> µg/m³<br>` +
                   `💨 CO₂: <b>${co2}</b> ppm<br>` +
                   `🌡️ Temperature: <b>${temp}</b>°C<br>` +
                   `💧 Humidity: <b>${humidity}</b>%<br><br>` +
                   `Ask me "Is the air safe?" for health advice!`;
        }

        // Default response
        return '🤔 I\'m here to help with air quality questions! Try asking:<br><br>' +
               '• "What is AQI?"<br>' +
               '• "What does PM2.5 mean?"<br>' +
               '• "Is the air safe today?"<br>' +
               '• "Show current readings"<br>' +
               '• "How does the map work?"<br>' +
               '• "Tell me about health effects"<br><br>' +
               'You can also click the quick question buttons below!';
    }
}

// Initialize chatbot when page loads
let chatbot;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        chatbot = new AirQualityChatbot();
    });
} else {
    chatbot = new AirQualityChatbot();
}
