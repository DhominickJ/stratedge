## Stratedge MVP Development

## Project Overview

You are tasked with building **Stratedge**, a location-based business intelligence platform that provides AI-powered insights about business topology and market opportunities within specific geographic areas.

## Core Application Requirements

### Primary Features to Implement:

1. **Interactive Business Mapping System**

   - Location selection via map interface or address input
   - Real-time business discovery and visualization
   - Business categorization and filtering
   - Radius-based area selection (0.5km - 5km)

2. **Business Topology Analysis**

   - Generate business density heatmaps
   - Calculate business type distribution charts
   - Identify market gaps and oversaturated categories
   - Visual analytics dashboard

3. **AI Recommendation Engine**

   - Analyze existing business mix in selected areas
   - Generate intelligent business type suggestions
   - Provide reasoning and confidence scores for recommendations
   - Compare with similar demographic areas

4. **User Management & Data Persistence**
   - User authentication and profiles
   - Save favorite locations and search history
   - Export reports and analysis data

## Technical Stack Requirements

### Frontend:

- **Framework**: React.js with TypeScript
- **Mapping**: MapLibre GL JS with OpenFreeMap tiles
- **UI Components**: Tailwind CSS or Material-UI
- **State Management**: React Context API or Redux Toolkit
- **Charts**: Chart.js or Recharts for data visualization

### Backend:

- **Runtime**: Node.js with Express.js
- **Database**: PostgreSQL with PostGIS extension for geographic data
- **Authentication**: JWT-based authentication
- **API Integration**: Google Places API, Foursquare API
- **Caching**: In-memory caching for API responses

### AI/ML Integration:

- **LLM Integration**: OpenAI GPT-4 API for generating business recommendations
- **Data Analysis**: Basic statistical analysis for market gap identification
- **Recommendation Logic**: Rule-based system combined with AI insights

## Detailed Implementation Instructions

### Phase 1: Project Setup & Authentication

```bash
# Create the project structure
mkdir stratedge-mvp
cd stratedge-mvp
mkdir frontend backend
```

**Backend Setup:**

1. Initialize Firebase project and configure Firestore
2. Set up Firebase Authentication (email/password, Google OAuth)
3. Configure Firebase Security Rules for data access
4. Create Firestore collections for users, searches, business cache
5. Set up Firebase Functions for server-side business logic
6. Configure environment variables for API keys

**Firebase Configuration:**

```bash
npm install firebase firebase-admin
npm install firebase-functions
```

```javascript
// Firebase configuration
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
```

**Frontend Setup:**

1. Create React TypeScript application
2. Install MapLibre GL JS and configure OpenFreeMap tiles
3. Install Google Maps Services for business data
4. Set up routing with React Router
5. Implement authentication pages (login, register)
6. Create protected route components
7. Set up API client with authentication headers

### Phase 2: Core Mapping & Business Discovery

**Firebase Integration Examples:**

```javascript
// User authentication with Firebase
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import {
  doc,
  setDoc,
  getDoc,
  collection,
  addDoc,
  query,
  where,
  getDocs,
} from "firebase/firestore";

// Save user search
const saveUserSearch = async (userId, searchData) => {
  try {
    const docRef = await addDoc(collection(db, "savedSearches"), {
      userId,
      locationName: searchData.locationName,
      coordinates: searchData.coordinates,
      radius: searchData.radius,
      searchResults: searchData.results,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error saving search:", error);
    throw error;
  }
};

// Get user's saved searches
const getUserSearches = async (userId) => {
  try {
    const q = query(
      collection(db, "savedSearches"),
      where("userId", "==", userId)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error("Error fetching searches:", error);
    throw error;
  }
};

// Cache business data to optimize API usage
const cacheBusinessData = async (businesses) => {
  const batch = writeBatch(db);

  businesses.forEach((business) => {
    const docRef = doc(db, "businessCache", business.placeId);
    batch.set(docRef, {
      ...business,
      cachedAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    });
  });

  await batch.commit();
};
```

**Google Places API Integration:**

```javascript
// Backend service for business data
import { Client } from "@googlemaps/google-maps-services-js";

const googleMapsClient = new Client({});

// Places Nearby Search for Iloilo area
const searchNearbyBusinesses = async (lat, lng, radius = 1000) => {
  try {
    const response = await googleMapsClient.placesNearby({
      params: {
        location: { lat, lng },
        radius,
        type: "establishment",
        key: process.env.GOOGLE_PLACES_API_KEY,
      },
    });

    return response.data.results.map((place) => ({
      placeId: place.place_id,
      name: place.name,
      category: place.types[0],
      lat: place.geometry.location.lat,
      lng: place.geometry.location.lng,
      rating: place.rating,
      priceLevel: place.price_level,
      vicinity: place.vicinity,
      isOpen: place.opening_hours?.open_now,
    }));
  } catch (error) {
    console.error("Google Places API error:", error);
    throw error;
  }
};
```

**Frontend Components:**

1. **MapComponent**: Interactive map with business markers using MapLibre GL JS
2. **LocationSelector**: Search bar and current location detection
3. **BusinessList**: Sidebar with business details and filters
4. **RadiusSelector**: Control for adjusting search area

**Mapping Integration Requirements:**

- Integrate MapLibre GL JS with OpenFreeMap tile service
- Use Google Places API for business data (separate from mapping)
- Implement geocoding for address-to-coordinates conversion
- Create business data normalization and categorization system
- Add map clustering for dense business areas

### Phase 3: Business Analysis & Visualization

**Analytics Features to Implement:**

1. **Business Distribution Analysis**

   - Count businesses by category
   - Calculate market saturation metrics
   - Generate percentage breakdowns

2. **Data Visualization Components**

   - Pie charts for business category distribution
   - Bar charts for density comparison
   - Heatmap overlay on map for business concentration

3. **Comparative Analysis**
   - Compare selected area with similar neighborhoods
   - Show market gap opportunities
   - Display competition density warnings

### Phase 4: AI Recommendation System

**AI Integration Requirements:**

1. **Data Preparation Service**

   - Aggregate business data for AI analysis
   - Prepare demographic and economic context
   - Format data for LLM consumption

2. **Recommendation Engine**

   - Send structured prompts to PuterAI API
   - Process AI responses and extract actionable insights
   - Score recommendations by feasibility and market potential

3. **Recommendation Display**
   - Show top 5 business type suggestions
   - Display reasoning and supporting data
   - Include confidence scores and market size estimates

**AI Prompt Template for Business Recommendations:**

```javascript
const recommendationPrompt = `
Analyze this business landscape data for Iloilo City location ${location}:
- Existing businesses: ${businessData}
- Local market context: ${demographics}
- Area characteristics: ${areaInfo}

Based on this analysis, recommend the top 5 business types that would have the highest success potential in the Iloilo/Philippines market. Consider:
1. Market gaps and underserved segments
2. Local Filipino consumer preferences and spending power
3. Competition density and saturation
4. Seasonal patterns and local economic factors
5. Cultural preferences and business practices in the Philippines

Format response as JSON with: businessType, confidenceScore (1-10), reasoning, estimatedMarketSize, localConsiderations.
`;
```

## Specific Code Implementation Guidelines

### Database Schema:

```javascript
// Firebase Firestore Collections Structure

// Users Collection (handled by Firebase Auth + custom user data)
const userDocument = {
  uid: 'firebase-auth-uid',
  email: 'user@example.com',
  displayName: 'User Name',
  subscription: 'free', // or 'premium'
  createdAt: firestore.Timestamp,
  lastLogin: firestore.Timestamp
};

// Saved Searches Collection
const savedSearchDocument = {
  id: 'auto-generated-id',
  userId: 'firebase-auth-uid',
  locationName: 'SM City Iloilo Area',
  coordinates: {
    latitude: 10.7202,
    longitude: 122.5621
  },
  radius: 1000,
  searchResults: {
    businesses: [...], // Cached business data
    analysis: {...}, // Generated insights
    recommendations: [...] // AI recommendations
  },
  createdAt: firestore.Timestamp,
  updatedAt: firestore.Timestamp
};

// Business Cache Collection (for API optimization)
const businessCacheDocument = {
  placeId: 'google-place-id',
  name: 'Business Name',
  category: 'restaurant',
  coordinates: new firestore.GeoPoint(10.7202, 122.5621),
  address: 'Complete address',
  rating: 4.5,
  priceLevel: 2,
  details: {
    phone: '+63...',
    website: 'https://...',
    hours: [...],
    reviews: [...]
  },
  cachedAt: firestore.Timestamp,
  expiresAt: firestore.Timestamp // 24 hours from cache
};

// User Analytics Collection
const analyticsDocument = {
  id: 'auto-generated-id',
  userId: 'firebase-auth-uid',
  action: 'search_performed', // or 'recommendation_generated'
  location: {
    latitude: 10.7202,
    longitude: 122.5621,
    area: 'Iloilo City'
  },
  metadata: {...}, // Additional context
  timestamp: firestore.Timestamp
};
```

### Key Frontend Components Structure:

```
src/
├── components/
│   ├── Map/
│   │   ├── MapContainer.tsx
│   │   ├── BusinessMarker.tsx
│   │   └── HeatmapLayer.tsx
│   ├── Analysis/
│   │   ├── BusinessChart.tsx
│   │   ├── RecommendationCard.tsx
│   │   └── AnalyticsDashboard.tsx
│   ├── UI/
│   │   ├── LocationSearch.tsx
│   │   ├── FilterPanel.tsx
│   │   └── ExportButton.tsx
│   └── Auth/
├── pages/
│   ├── Dashboard.tsx
│   ├── Login.tsx
│   └── Analysis.tsx
├── services/
│   ├── api.ts
│   ├── maps.ts
│   └── auth.ts
└── types/
    └── business.ts
```

## Critical Implementation Notes

### API Integration Best Practices:

1. **Rate Limiting**: Implement caching for Google Places API to avoid exceeding quotas
2. **Error Handling**: Add comprehensive error handling for all external API calls
3. **Data Validation**: Validate all user inputs and API responses
4. **Security**: Sanitize all database inputs and implement proper CORS settings
5. **Map Tiles**: OpenFreeMap provides free tile service with no API key required

### Performance Optimizations:

1. **Map Performance**: Implement marker clustering for areas with many businesses
2. **API Caching**: Cache business data for 24 hours to reduce API calls
3. **Lazy Loading**: Load charts and heavy components only when needed
4. **Database Indexing**: Add proper indexes on geographic queries
5. **Tile Caching**: Leverage browser caching for OpenFreeMap tiles

### Environment Variables Required:

```bash
# Frontend .env.local file
NEXT_PUBLIC_FIREBASE_API_KEY=your-firebase-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id

# Backend/Firebase Functions .env file
GOOGLE_PLACES_API_KEY=your-google-places-api-key
FIREBASE_PROJECT_ID=your-project-id

# Note: No API key required for OpenFreeMap tiles or PuterAI
# Google provides $200/month free credit for Places API (28,500 requests)
# PuterAI provides AI services without API key requirements
# Firebase has generous free tier (1GB storage, 50K reads/day, 20K writes/day)
```

## Testing & Deployment Requirements

### Testing Strategy:

1. **Unit Tests**: Test business logic and utility functions
2. **API Tests**: Test all backend endpoints with various scenarios
3. **Integration Tests**: Test complete user workflows
4. **Manual Testing**: Test mapping functionality and AI recommendations

### Deployment Preparation:

1. **Docker Configuration**: Create Dockerfile for both frontend and backend
2. **Environment Setup**: Prepare production environment variables
3. **Database Migration**: Create database setup and migration scripts
4. **Build Optimization**: Optimize bundle size and implement code splitting

## Success Criteria

The MVP should successfully:

1. Allow users to select any location and visualize all businesses within a radius
2. Generate accurate business category breakdowns and market analysis
3. Provide AI-powered business recommendations with clear reasoning
4. Save user searches and export analysis reports
5. Handle 50+ concurrent users without performance degradation
6. Maintain responsive design across desktop and mobile devices

## Post-Development Tasks

1. **Performance Testing**: Load test with realistic user scenarios
2. **Security Audit**: Check for common vulnerabilities and data leaks
3. **User Acceptance Testing**: Test with real users for usability feedback
4. **Documentation**: Create API documentation and user guides
5. **Monitoring Setup**: Implement error tracking and performance monitoring

Begin implementation with Phase 1 (authentication and basic structure) and progress systematically through each phase. Focus on creating working, testable functionality at each stage before moving to the next phase.
