# Firebase Database Structure for New Features

This document outlines the Firebase Realtime Database structure for the new monetization features.

## Database Structure

```json
{
  "readings": {
    // Existing readings data
  },
  "alerts": {
    // Existing alerts data
  },
  "metadata": {
    // Existing metadata
  },
  
  // ===== NEW: AFFILIATE PRODUCTS =====
  "affiliate_products": {
    "product_1": {
      "id": "purifier1",
      "name": "HEPA Air Purifier Pro",
      "description": "Removes 99.97% of pollutants",
      "image": "https://example.com/images/purifier.jpg",
      "link": "https://affiliate-link.example.com/purifier",
      "category": "purifier",
      "minAQI": 100,
      "priority": 1,
      "active": true
    },
    "product_2": {
      "id": "mask1",
      "name": "N95 Respirator Masks (20 Pack)",
      "description": "Medical-grade protection",
      "image": "https://example.com/images/mask.jpg",
      "link": "https://affiliate-link.example.com/masks",
      "category": "mask",
      "minAQI": 150,
      "priority": 2,
      "active": true
    },
    "product_3": {
      "id": "plant1",
      "name": "Spider Plant - Natural Air Purifier",
      "description": "Removes indoor pollutants naturally",
      "image": "https://example.com/images/plant.jpg",
      "link": "https://affiliate-link.example.com/plant",
      "category": "plant",
      "maxAQI": 75,
      "priority": 3,
      "active": true
    }
  },
  
  // ===== NEW: CONTEXT-AWARE ADS =====
  "ads": {
    "ad_1": {
      "id": "ad1",
      "title": "Breathe Easier",
      "description": "Premium air purifiers on sale!",
      "image": "https://example.com/ads/ad1.jpg",
      "link": "https://advertiser-link.example.com",
      "backgroundColor": "#2D6A4F",
      "active": true,
      "priority": 1,
      "impressions": 0,
      "clicks": 0
    },
    "ad_2": {
      "id": "ad2",
      "title": "Stay Protected",
      "description": "N95 masks - Buy 2 Get 1 Free",
      "image": "https://example.com/ads/ad2.jpg",
      "link": "https://advertiser-link.example.com",
      "backgroundColor": "#FF7E00",
      "active": true,
      "priority": 2,
      "impressions": 0,
      "clicks": 0
    }
  },
  
  // ===== NEW: AD ANALYTICS =====
  "ad_analytics": {
    "clicks": {
      "ad1": {
        "timestamp_1": {
          "timestamp": "2024-01-15T10:30:00Z",
          "adId": "ad1",
          "userAgent": "Mozilla/5.0..."
        }
      }
    },
    "impressions": {
      "ad1": {
        "count": 150,
        "lastUpdated": "2024-01-15T12:00:00Z"
      }
    }
  },
  
  // ===== NEW: AFFILIATE ANALYTICS =====
  "affiliate_analytics": {
    "clicks": {
      "purifier1": {
        "timestamp_1": {
          "timestamp": "2024-01-15T11:00:00Z",
          "productId": "purifier1",
          "aqi": 125
        }
      }
    }
  }
}
```

## Field Descriptions

### Affiliate Products
- **id**: Unique identifier for the product
- **name**: Product display name
- **description**: Short description (shown in card)
- **image**: URL to product image
- **link**: Affiliate link URL
- **category**: Product category (purifier, mask, plant, monitor)
- **minAQI**: Minimum AQI to show this product (optional)
- **maxAQI**: Maximum AQI to show this product (optional)
- **priority**: Display priority (1 = highest)
- **active**: Whether to show this product

### Ads
- **id**: Unique identifier for the ad
- **title**: Ad headline
- **description**: Ad description text
- **image**: URL to ad image (optional)
- **link**: Advertiser landing page URL
- **backgroundColor**: Hex color for ad background
- **active**: Whether to display this ad
- **priority**: Rotation priority
- **impressions**: View count
- **clicks**: Click count

## Setup Instructions

### Option 1: Manual Setup in Firebase Console

1. Go to Firebase Console: https://console.firebase.google.com
2. Select your project
3. Navigate to "Realtime Database"
4. Import the sample data:
   ```json
   {
     "affiliate_products": {
       // Copy sample products from above
     },
     "ads": {
       // Copy sample ads from above
     }
   }
   ```

### Option 2: Using Firebase Admin SDK (Python)

```python
import firebase_admin
from firebase_admin import credentials, db

# Initialize Firebase
cred = credentials.Certificate('path/to/serviceAccountKey.json')
firebase_admin.initialize_app(cred, {
    'databaseURL': 'https://your-project.firebaseio.com'
})

# Add affiliate products
ref = db.reference('affiliate_products')
ref.set({
    'product_1': {
        'id': 'purifier1',
        'name': 'HEPA Air Purifier Pro',
        # ... other fields
    }
})

# Add ads
ref = db.reference('ads')
ref.set({
    'ad_1': {
        'id': 'ad1',
        'title': 'Breathe Easier',
        # ... other fields
    }
})
```

### Option 3: Load from Frontend (Demo Mode)

The app includes default products and ads that work without Firebase. These are defined in:
- `frontend/js/monetization.js` - Default affiliate products and ads

## Security Rules

Update your Firebase Realtime Database security rules:

```json
{
  "rules": {
    "readings": {
      ".read": true,
      ".write": "auth != null"
    },
    "affiliate_products": {
      ".read": true,
      ".write": "auth != null"
    },
    "ads": {
      ".read": true,
      ".write": "auth != null"
    },
    "ad_analytics": {
      ".read": "auth != null",
      ".write": true
    },
    "affiliate_analytics": {
      ".read": "auth != null",
      ".write": true
    }
  }
}
```

## Customization Guide

### Adding New Products

1. Create a new entry in `affiliate_products/`
2. Set appropriate AQI thresholds (minAQI/maxAQI)
3. Use category to group similar products
4. Set priority for display order

### Managing Ads

1. Add new ads to `ads/` node
2. Rotate ads by adjusting priority
3. Track performance using impressions/clicks
4. Disable ads by setting `active: false`

### Product Categories

- **purifier**: Air purifiers (show when AQI > 100)
- **mask**: Face masks and respirators (show when AQI > 150)
- **plant**: Indoor plants (show when AQI < 75)
- **monitor**: Air quality monitors (always show)

## Analytics Integration

To enable analytics tracking, uncomment the Firebase Analytics calls in:
- `frontend/js/monetization.js` - `trackAffiliateClick()` and `trackAdClick()`

Example:
```javascript
function trackAffiliateClick(productId) {
    // Send to Firebase Analytics
    if (typeof firebase !== 'undefined' && firebase.analytics) {
        firebase.analytics().logEvent('affiliate_click', {
            product_id: productId,
            aqi: currentAQI
        });
    }
}
```

## Notes

- The app works perfectly in demo mode without Firebase
- Products and ads can be managed entirely from Firebase Console
- No code changes needed to add/remove/modify products or ads
- Analytics data helps optimize product placement
