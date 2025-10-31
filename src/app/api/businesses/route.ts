import { NextRequest, NextResponse } from 'next/server';
import { Business } from '@/services/businessService';

// Define Overpass API response types
interface OverpassElement {
  id: number;
  lat: number;
  lon: number;
  tags?: {
    name?: string;
    amenity?: string;
    shop?: string;
    tourism?: string;
    leisure?: string;
    ["addr:street"]?: string;
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = parseFloat(searchParams.get('lat') || '0');
  const lng = parseFloat(searchParams.get('lng') || '0');
  const radius = parseInt(searchParams.get('radius') || '1000');
  const filters = searchParams.get('filters')?.split(',') || [];

  if (!lat || !lng) {
    return NextResponse.json({ error: 'Latitude and longitude are required' }, { status: 400 });
  }

  try {
    console.log(`Fetching businesses from Overpass API... (lat: ${lat}, lng: ${lng}, radius: ${radius})`);

    // Build Overpass query for businesses
    const overpassQuery = `
      [out:json][timeout:25];
      (
        node(around:${radius},${lat},${lng})["amenity"~"restaurant|cafe|bar|fast_food|pub|ice_cream"];
        node(around:${radius},${lat},${lng})["shop"~"supermarket|mall|convenience|clothes|electronics"];
        node(around:${radius},${lat},${lng})["tourism"~"hotel|motel"];
        node(around:${radius},${lat},${lng})["leisure"~"sports_centre|fitness_centre"];
      );
      out;
    `;

    console.log('Making request to Overpass API...');
    console.log('Query:', overpassQuery);

    // Create AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

    let response;
    try {
      console.log('Attempting to fetch from Overpass API...');
      response = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `data=${encodeURIComponent(overpassQuery)}`,
        signal: controller.signal,
      });
      console.log('Fetch completed, response status:', response.status);
    } catch (fetchError) {
      clearTimeout(timeoutId);
      console.error('Fetch error details:', fetchError);

      if (fetchError instanceof Error && fetchError.name === 'AbortError') {
        throw new Error('Request to Overpass API timed out after 30 seconds');
      }

      // Try alternative Overpass API endpoint
      console.log('Trying alternative Overpass API endpoint...');
      try {
        response = await fetch('https://overpass.kumi.systems/api/interpreter', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: `data=${encodeURIComponent(overpassQuery)}`,
          signal: controller.signal,
        });
        console.log('Alternative API response status:', response.status);
      } catch (altError) {
        console.error('Alternative API also failed:', altError);
        throw new Error(`Network error: ${fetchError instanceof Error ? fetchError.message : 'Unknown network error'}`);
      }
    }

    clearTimeout(timeoutId);

    console.log('Overpass API response status:', response.status);
    console.log('Overpass API response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Overpass API error response:', errorText);
      throw new Error(`Overpass API returned ${response.status}: ${errorText}`);
    }

    // const data: OverpassResponse = await response.json();
    const data = await response.json();

    if (!data.elements) {
      throw new Error('No results from Overpass API');
    }

    let businesses: Business[] = data.elements.map((element: OverpassElement) => ({
      placeId: element.id.toString(),
      name: element.tags?.name || 'Unnamed Business',
      category: element.tags?.amenity || element.tags?.shop || element.tags?.tourism || element.tags?.leisure || 'establishment',
      lat: element.lat,
      lng: element.lon,
      vicinity: element.tags?.['addr:street'] || 'Unknown location',
      rating: Math.round((3.5 + Math.random() * 1.5) * 10) / 10, // Random rating between 3.5-5.0
      // Overpass doesn't provide price level or opening hours
    }));

    // Filter based on selected filters
    if (filters.length > 0 && !filters.includes('all')) {
      businesses = businesses.filter(business => {
        if (filters.includes('food') && ['restaurant', 'cafe', 'bar', 'fast_food', 'pub', 'ice_cream'].includes(business.category)) return true;
        if (filters.includes('beverage') && ['cafe', 'bar', 'pub'].includes(business.category)) return true;
        if (filters.includes('shopping') && ['supermarket', 'mall', 'convenience', 'clothes', 'electronics'].includes(business.category)) return true;
        return false;
      });
    }

    console.log(`Found ${businesses.length} businesses`);
    console.log('Sample businesses:', businesses.slice(0, 2));
    return NextResponse.json({ businesses });
  } catch (error) {
    console.error('Error fetching businesses:', error);
    return NextResponse.json({
      error: 'Failed to fetch businesses',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}