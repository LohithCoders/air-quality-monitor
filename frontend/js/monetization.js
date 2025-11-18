/**
 * Monetization Module
 * Handles affiliate products and context-aware ads
 */

// ===== AFFILIATE PRODUCTS =====
let affiliateProducts = [];
let currentAQI = 0;

/**
 * Initialize affiliate recommendations
 */
function initializeAffiliateRecommendations() {
    // Load products from Firebase or use defaults
    loadAffiliateProducts();
    
    // Update recommendations when AQI changes
    setInterval(() => {
        updateAffiliateRecommendations();
    }, 10000); // Update every 10 seconds
}

/**
 * Load affiliate products (can be from Firebase or static)
 */
function loadAffiliateProducts() {
    // Default affiliate products with actual product images and prices
    affiliateProducts = [
        // Air Purifiers (for high AQI)
        {
            id: 'purifier1',
            name: 'Dyson Pure Cool TP04',
            image: 'https://m.media-amazon.com/images/I/61C04hPquVL._AC_SL1500_.jpg',
            link: 'https://www.amazon.com/dp/B07PVMQP5R',
            category: 'purifier',
            minAQI: 100,
            price: '$549.99',
            description: 'HEPA filter removes 99.97% of allergens & pollutants'
        },
        {
            id: 'purifier2',
            name: 'Levoit Core 400S Smart Purifier',
            image: 'https://m.media-amazon.com/images/I/61rjfCRbqXL._AC_SL1500_.jpg',
            link: 'https://www.amazon.com/dp/B08SXX3K8V',
            category: 'purifier',
            minAQI: 100,
            price: '$219.99',
            description: 'App-controlled, HEPA H13 filter for large rooms'
        },
        {
            id: 'purifier3',
            name: 'Coway Airmega 250 Air Purifier',
            image: 'https://m.media-amazon.com/images/I/61X3VqHfJOL._AC_SL1500_.jpg',
            link: 'https://www.amazon.com/dp/B08T66L788',
            category: 'purifier',
            minAQI: 100,
            price: '$329.99',
            description: 'Captures 99.999% of particles down to 0.01 microns'
        },
        
        // Air Quality Monitors (always relevant)
        {
            id: 'monitor1',
            name: 'Temtop M2000 AQ Monitor',
            image: 'https://m.media-amazon.com/images/I/71pS0VMABXL._AC_SL1500_.jpg',
            link: 'https://www.amazon.com/dp/B07P5GSWQT',
            category: 'monitor',
            minAQI: 0,
            price: '$169.99',
            description: 'Track PM2.5, PM10, CO2, temperature & humidity'
        },
        {
            id: 'monitor2',
            name: 'Airthings Wave Plus',
            image: 'https://m.media-amazon.com/images/I/51mhJ5SSJQL._AC_SL1500_.jpg',
            link: 'https://www.amazon.com/dp/B07JB8QWH6',
            category: 'monitor',
            minAQI: 0,
            price: '$229.99',
            description: 'Smart sensor for radon, CO2 & VOCs with app'
        },
        {
            id: 'monitor3',
            name: 'IQAir AirVisual Pro',
            image: 'https://m.media-amazon.com/images/I/61KxtQY5u7L._AC_SL1500_.jpg',
            link: 'https://www.amazon.com/dp/B0784TZFRW',
            category: 'monitor',
            minAQI: 0,
            price: '$269.00',
            description: 'Professional-grade air quality monitoring station'
        },
        
        // N95 Masks (for very high AQI)
        {
            id: 'mask1',
            name: '3M N95 Respirator Masks (20 Pack)',
            image: 'https://m.media-amazon.com/images/I/71S7qVfKMWL._AC_SL1500_.jpg',
            link: 'https://www.amazon.com/dp/B095FJ36H2',
            category: 'mask',
            minAQI: 150,
            price: '$39.99',
            description: 'NIOSH-approved medical-grade protection'
        },
        {
            id: 'mask2',
            name: 'KN95 Face Masks (50 Pack)',
            image: 'https://m.media-amazon.com/images/I/71vP5G6dOeL._AC_SL1500_.jpg',
            link: 'https://www.amazon.com/dp/B08L7MPV7N',
            category: 'mask',
            minAQI: 150,
            price: '$24.99',
            description: 'Multi-layer filtration for outdoor protection'
        },
        
        // Indoor Plants (for good AQI - maintenance)
        {
            id: 'plant1',
            name: 'Spider Plant - Air Purifier',
            image: 'https://m.media-amazon.com/images/I/71uMQqF0P5L._AC_SL1500_.jpg',
            link: 'https://www.amazon.com/dp/B07YQDHXVS',
            category: 'plant',
            maxAQI: 75,
            price: '$14.99',
            description: 'NASA-approved plant removes formaldehyde & CO'
        },
        {
            id: 'plant2',
            name: 'Peace Lily - Oxygen Booster',
            image: 'https://m.media-amazon.com/images/I/71PQzP4XJSL._AC_SL1500_.jpg',
            link: 'https://www.amazon.com/dp/B0BNW4KB5T',
            category: 'plant',
            maxAQI: 75,
            price: '$22.99',
            description: 'Removes benzene, formaldehyde & trichloroethylene'
        },
        {
            id: 'plant3',
            name: 'Snake Plant (Sansevieria)',
            image: 'https://m.media-amazon.com/images/I/71lQ+C9gB6L._AC_SL1500_.jpg',
            link: 'https://www.amazon.com/dp/B082PSKV96',
            category: 'plant',
            maxAQI: 75,
            price: '$18.99',
            description: 'Converts CO2 to oxygen at night - bedroom perfect'
        },
        {
            id: 'plant4',
            name: 'Aloe Vera - Air Cleanser',
            image: 'https://m.media-amazon.com/images/I/71Y7M+TdwxL._AC_SL1500_.jpg',
            link: 'https://www.amazon.com/dp/B0BW4KQNLL',
            category: 'plant',
            maxAQI: 75,
            price: '$16.99',
            description: 'Filters formaldehyde & benzene from air'
        },
        
        // Air Humidifiers (for moderate AQI)
        {
            id: 'humidifier1',
            name: 'Levoit Ultrasonic Humidifier',
            image: 'https://m.media-amazon.com/images/I/61qANi7HCWL._AC_SL1500_.jpg',
            link: 'https://www.amazon.com/dp/B01MYGNGKK',
            category: 'humidifier',
            minAQI: 50,
            maxAQI: 120,
            price: '$49.99',
            description: 'Maintains optimal humidity for respiratory health'
        },
        {
            id: 'humidifier2',
            name: 'Dyson Pure Humidify+Cool',
            image: 'https://m.media-amazon.com/images/I/51MKZVjLJ+L._AC_SL1500_.jpg',
            link: 'https://www.amazon.com/dp/B084MDB3TT',
            category: 'humidifier',
            minAQI: 50,
            maxAQI: 120,
            price: '$799.99',
            description: '3-in-1: purifies, humidifies & cools your space'
        },
        
        // Air Filters (for moderate to high AQI)
        {
            id: 'filter1',
            name: 'HEPA H13 Replacement Filters',
            image: 'https://m.media-amazon.com/images/I/71hQ0w0KJPL._AC_SL1500_.jpg',
            link: 'https://www.amazon.com/dp/B08T1VQZR9',
            category: 'filter',
            minAQI: 80,
            price: '$34.99',
            description: 'Universal replacement filters for most purifiers'
        },
        {
            id: 'filter2',
            name: 'Activated Carbon Pre-Filters',
            image: 'https://m.media-amazon.com/images/I/71WKMtKqJqL._AC_SL1500_.jpg',
            link: 'https://www.amazon.com/dp/B07VFSQBHF',
            category: 'filter',
            minAQI: 80,
            price: '$19.99',
            description: 'Removes odors, smoke & VOCs effectively'
        }
    ];
}

/**
 * Update affiliate recommendations based on current AQI
 */
function updateAffiliateRecommendations() {
    const container = document.getElementById('affiliateProducts');
    if (!container) return;
    
    // Filter products based on AQI
    const relevantProducts = affiliateProducts.filter(product => {
        if (product.minAQI && currentAQI < product.minAQI) return false;
        if (product.maxAQI && currentAQI > product.maxAQI) return false;
        return true;
    });
    
    // Show top 3 relevant products
    const productsToShow = relevantProducts.slice(0, 3);
    
    if (productsToShow.length === 0) {
        container.innerHTML = '<p class="no-products">No recommendations available</p>';
        return;
    }
    
    container.innerHTML = productsToShow.map(product => `
        <div class="affiliate-product-card">
            <img src="${product.image}" alt="${product.name}" class="product-image" onerror="this.src='https://via.placeholder.com/300x220/2D6A4F/FFFFFF?text=Product+Image'">
            <div class="product-info">
                <h4 class="product-name">${product.name}</h4>
                <p class="product-price">${product.price}</p>
                <p class="product-description">${product.description}</p>
                <a href="${product.link}" 
                   class="product-link" 
                   target="_blank" 
                   rel="noopener noreferrer"
                   onclick="trackAffiliateClick('${product.id}'); return true;">
                    Buy on Amazon →
                </a>
            </div>
        </div>
    `).join('');
}

/**
 * Track affiliate link clicks (can send to Firebase)
 */
function trackAffiliateClick(productId) {
    console.log(`Affiliate click tracked: ${productId}`);
    // Optional: Send to Firebase analytics
    // firebase.analytics().logEvent('affiliate_click', { product_id: productId });
}

/**
 * Update current AQI for recommendations
 */
function updateAQIForRecommendations(aqi) {
    currentAQI = aqi;
    updateAffiliateRecommendations();
}

// ===== CONTEXT-AWARE ADS =====
let adsData = [];
let currentAdIndex = 0;
let adRotationInterval;

/**
 * Initialize ads panel
 */
function initializeAdsPanel() {
    loadAds();
    startAdRotation();
}

/**
 * Load ads from Firebase or use defaults
 */
function loadAds() {
    // Default ads (can be loaded from Firebase)
    adsData = [
        {
            id: 'ad1',
            title: 'Breathe Easier',
            description: 'Premium air purifiers on sale!',
            image: 'https://via.placeholder.com/300x100/2D6A4F/FFFFFF?text=Ad+1',
            link: '#',
            backgroundColor: '#2D6A4F'
        },
        {
            id: 'ad2',
            title: 'Stay Protected',
            description: 'N95 masks - Buy 2 Get 1 Free',
            image: 'https://via.placeholder.com/300x100/FF7E00/FFFFFF?text=Ad+2',
            link: '#',
            backgroundColor: '#FF7E00'
        },
        {
            id: 'ad3',
            title: 'Green Living',
            description: 'Indoor plants that purify air',
            image: 'https://via.placeholder.com/300x100/52B788/FFFFFF?text=Ad+3',
            link: '#',
            backgroundColor: '#52B788'
        }
    ];
}

/**
 * Start rotating ads every 10 seconds
 */
function startAdRotation() {
    displayCurrentAd();
    
    adRotationInterval = setInterval(() => {
        currentAdIndex = (currentAdIndex + 1) % adsData.length;
        displayCurrentAd();
    }, 10000); // Rotate every 10 seconds
}

/**
 * Display current ad
 */
function displayCurrentAd() {
    const adPanel = document.getElementById('adsPanel');
    if (!adPanel || adsData.length === 0) return;
    
    const ad = adsData[currentAdIndex];
    
    adPanel.innerHTML = `
        <div class="ad-content" style="background: ${ad.backgroundColor}">
            <div class="ad-close" onclick="closeAd()">×</div>
            <h4 class="ad-title">${ad.title}</h4>
            <p class="ad-description">${ad.description}</p>
            <a href="${ad.link}" 
               class="ad-button" 
               target="_blank" 
               rel="noopener noreferrer"
               onclick="trackAdClick('${ad.id}')">
                Learn More
            </a>
        </div>
        <div class="ad-indicators">
            ${adsData.map((_, idx) => `
                <span class="ad-dot ${idx === currentAdIndex ? 'active' : ''}" 
                      onclick="jumpToAd(${idx})"></span>
            `).join('')}
        </div>
    `;
}

/**
 * Jump to specific ad
 */
function jumpToAd(index) {
    currentAdIndex = index;
    displayCurrentAd();
}

/**
 * Close ad panel
 */
function closeAd() {
    const adPanel = document.getElementById('adsPanel');
    if (adPanel) {
        adPanel.style.display = 'none';
    }
    // Stop rotation
    if (adRotationInterval) {
        clearInterval(adRotationInterval);
    }
}

/**
 * Track ad clicks (can send to Firebase)
 */
function trackAdClick(adId) {
    console.log(`Ad click tracked: ${adId}`);
    // Optional: Send to Firebase analytics
    // firebase.analytics().logEvent('ad_click', { ad_id: adId });
}

// ===== EXPORT FUNCTIONS =====
window.initializeAffiliateRecommendations = initializeAffiliateRecommendations;
window.updateAQIForRecommendations = updateAQIForRecommendations;
window.initializeAdsPanel = initializeAdsPanel;
window.closeAd = closeAd;
window.jumpToAd = jumpToAd;
window.trackAffiliateClick = trackAffiliateClick;
window.trackAdClick = trackAdClick;
