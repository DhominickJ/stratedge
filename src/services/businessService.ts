
// Firebase imports removed as we're using localStorage now

// Declare puter globally for client-side usage
declare global {
  interface Window {
    puter: any;
  }
}

export interface Business {
  placeId: string;
  name: string;
  category: string;
  lat: number;
  lng: number;
  rating?: number;
  priceLevel?: number;
  vicinity: string;
  isOpen?: boolean;
}

export interface Recommendation {
  businessType: string;
  confidenceScore: number;
  reasoning: string;
  estimatedMarketSize: string;
  localConsiderations: string;
}

export interface CompetitorMetrics {
  businessId: string;
  name: string;
  category: string;
  marketShare: number;
  customerSatisfaction: number;
  pricePositioning: number;
  brandStrength: number;
  digitalPresence: number;
  growthRate: number;
}

export interface SWOTAnalysis {
  id: string;
  businessId: string;
  businessName: string;
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MarketPosition {
  businessId: string;
  name: string;
  x: number; // Price positioning
  y: number; // Quality/Service positioning
  size: number; // Market share/size
  category: string;
  color: string;
}

export interface CompetitiveIntelligence {
  industry: string;
  totalMarketSize: number;
  growthRate: number;
  keyPlayers: CompetitorMetrics[];
  marketTrends: string[];
  emergingThreats: string[];
  opportunities: string[];
  lastUpdated: Date;
}

export interface ReportTemplate {
  id: string;
  name: string;
  type: 'competitor' | 'market' | 'swot' | 'intelligence';
  description?: string;
  sections: ReportSection[];
  createdAt: Date;
  userId: string;
}

export interface ReportSection {
  id: string;
  title: string;
  type: 'chart' | 'table' | 'text' | 'map' | 'metrics';
  data: any;
  config: Record<string, any>;
}

export interface SavedSearch {
  id: string;
  userId: string;
  locationName: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  radius: number;
  searchResults: {
    businesses: Business[];
    analysis?: Record<string, unknown>;
    recommendations?: Recommendation[];
  };
  createdAt: Date;
  updatedAt: Date;
}

export async function fetchNearbyBusinesses(lat: number, lng: number, radius: number = 1000, filters: string[] = ['all']): Promise<Business[]> {
  try {
    const filtersParam = filters.length > 0 ? `&filters=${filters.join(',')}` : '';
    const response = await fetch(`/api/businesses?lat=${lat}&lng=${lng}&radius=${radius}${filtersParam}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error Response:', response.status, errorText);
      throw new Error(`Failed to fetch businesses: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Fetched businesses:', data.businesses?.length || 0, 'businesses');

    // Validate the response structure
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid response format: expected object');
    }

    if (!Array.isArray(data.businesses)) {
      console.warn('Businesses data is not an array:', data.businesses);
      return [];
    }

    return data.businesses as Business[];
  } catch (error) {
    console.error('Error fetching businesses:', error);
    throw error;
  }
}

export async function generateRecommendations(businesses: Business[], location: string, demographics?: string): Promise<Recommendation[]> {
  // Check if puter.js is available
  if (typeof window === 'undefined' || !window.puter || !window.puter.ai || !window.puter.ai.chat) {
    throw new Error('AI service not available. Please refresh the page.');
  }

  try {
    const prompt = `
      Analyze this business landscape data for ${location}:

      Existing businesses: ${JSON.stringify(businesses)}

      ${demographics ? `Local demographics: ${demographics}` : ''}

      Based on this analysis, recommend the top 5 business types that would have the highest success potential. Consider:
      1. Market gaps and underserved segments
      2. Local consumer preferences
      3. Competition density and saturation
      4. Seasonal patterns and economic factors

      Format response as JSON array with objects containing: businessType, confidenceScore (1-10), reasoning, estimatedMarketSize, localConsiderations.

      Example format:
      [
        {
          "businessType": "Coffee Shop",
          "confidenceScore": 8,
          "reasoning": "High demand for specialty coffee with low competition",
          "estimatedMarketSize": "Medium",
          "localConsiderations": "Young professional demographic prefers quality coffee"
        }
      ]
    `;

    console.log('Sending recommendations request to puter.js...');
    const response = await window.puter.ai.chat(prompt, { model: "claude" });
    console.log('Puter.js response received for recommendations');

    // Extract the text content from puter.js response format
    let text = "";
    try {
      if (response.message && response.message.content) {
        if (Array.isArray(response.message.content)) {
          text = response.message.content[0]?.text || response.message.content[0];
        } else {
          text = response.message.content;
        }
      } else if (response.content) {
        text = response.content;
      } else if (typeof response === 'string') {
        text = response;
      } else {
        console.error("Unexpected response format:", response);
        throw new Error("Unexpected AI response format.");
      }

      if (!text || text.trim() === '') {
        throw new Error("Empty response received from AI.");
      }

      console.log("Extracted text from recommendations response:", text.substring(0, 200) + "...");
    } catch (parseError) {
      console.error("Error extracting text from recommendations AI response:", parseError);
      throw new Error("Failed to extract response from AI. Please try again.");
    }

    // Parse the JSON response
    let data;
    try {
      const cleanedText = text.replace(/```json\n?|\n?```/g, "").trim();
      console.log("Attempting to parse recommendations JSON:", cleanedText.substring(0, 200) + "...");

      data = JSON.parse(cleanedText);

      if (!Array.isArray(data)) {
        console.error("Invalid recommendations response format - expected array:", data);
        throw new Error("Invalid response format from AI.");
      }

      console.log("Recommendations JSON parsing successful, received", data.length, "recommendations");
      return data;
    } catch (jsonError) {
      console.error("Recommendations JSON parsing error:", jsonError);
      console.error("Raw text that failed to parse:", text);
      throw new Error("Failed to parse AI response as JSON. Please try again.");
    }
  } catch (error) {
    console.error('Error generating recommendations:', error);
    throw error;
  }
}

export async function saveUserSearch(userId: string, searchData: {
  locationName: string;
  coordinates: { latitude: number; longitude: number };
  radius: number;
  businesses: Business[];
  recommendations?: Recommendation[];
}): Promise<string> {
  try {
    const savedSearch: SavedSearch = {
      id: Date.now().toString(),
      userId,
      locationName: searchData.locationName,
      coordinates: searchData.coordinates,
      radius: searchData.radius,
      searchResults: {
        businesses: searchData.businesses,
        recommendations: searchData.recommendations || [],
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const existingSearches = JSON.parse(localStorage.getItem(`stratedge-searches-${userId}`) || '[]');
    existingSearches.push(savedSearch);
    localStorage.setItem(`stratedge-searches-${userId}`, JSON.stringify(existingSearches));

    return savedSearch.id;
  } catch (error) {
    console.error('Error saving search:', error);
    throw error;
  }
}

export async function getUserSavedSearches(userId: string): Promise<SavedSearch[]> {
  try {
    const searches = JSON.parse(localStorage.getItem(`stratedge-searches-${userId}`) || '[]');

    // Validate and clean search data
    const validSearches = searches
      .filter((search: any) => {
        // Check if search has required fields
        if (!search.id || !search.locationName || !search.coordinates) {
          console.warn('Invalid saved search found, skipping:', search);
          return false;
        }
        return true;
      })
      .map((search: any) => ({
        ...search,
        createdAt: new Date(search.createdAt),
        updatedAt: new Date(search.updatedAt),
        // Ensure searchResults has required structure
        searchResults: {
          businesses: Array.isArray(search.searchResults?.businesses) ? search.searchResults.businesses : [],
          recommendations: Array.isArray(search.searchResults?.recommendations) ? search.searchResults.recommendations : [],
          analysis: search.searchResults?.analysis || {},
        },
      }));

    // If we filtered out invalid searches, save the cleaned data
    if (validSearches.length !== searches.length) {
      console.log('Cleaned up invalid saved searches, saving cleaned data');
      localStorage.setItem(`stratedge-searches-${userId}`, JSON.stringify(validSearches));
    }

    return validSearches;
  } catch (error) {
    console.error('Error fetching saved searches:', error);
    return [];
  }
}

export async function deleteSavedSearch(searchId: string): Promise<void> {
  try {
    // Since we don't have userId here, we'll need to search all localStorage keys
    // This is a limitation of localStorage approach
    const keys = Object.keys(localStorage).filter(key => key.startsWith('stratedge-searches-'));
    for (const key of keys) {
      const searches = JSON.parse(localStorage.getItem(key) || '[]');
      const filtered = searches.filter((search: SavedSearch) => search.id !== searchId);
      if (filtered.length !== searches.length) {
        localStorage.setItem(key, JSON.stringify(filtered));
        break;
      }
    }
  } catch (error) {
    console.error('Error deleting saved search:', error);
    throw error;
  }
}

// Competitor Analysis Functions
export async function analyzeCompetitors(businesses: Business[]): Promise<CompetitorMetrics[]> {
  // Check if puter.js is available
  if (typeof window === 'undefined' || !window.puter || !window.puter.ai || !window.puter.ai.chat) {
    throw new Error('AI service not available. Please refresh the page.');
  }

  try {
    console.log('🤖 Starting competitor analysis for', businesses.length, 'businesses');

    const prompt = `
      Analyze these businesses and generate detailed competitor metrics for each one.

      Businesses: ${JSON.stringify(businesses)}

      For each business, provide competitor metrics including:
      - businessId: string (use the placeId)
      - name: string
      - category: string
      - marketShare: number (0-100, estimated market share percentage)
      - customerSatisfaction: number (0-100, customer satisfaction score)
      - pricePositioning: number (0-100, where 0 is budget/low-price, 100 is premium/high-price)
      - brandStrength: number (0-100, brand recognition and strength)
      - digitalPresence: number (0-100, online presence and digital marketing effectiveness)
      - growthRate: number (0-100, annual growth rate percentage)

      Consider:
      - Business type and category
      - Rating and price level
      - Location and market context
      - Competitive landscape
      - Industry trends

      Format as JSON array:
      [
        {
          "businessId": "placeId",
          "name": "Business Name",
          "category": "category",
          "marketShare": 25.5,
          "customerSatisfaction": 85.2,
          "pricePositioning": 60.0,
          "brandStrength": 70.5,
          "digitalPresence": 55.0,
          "growthRate": 12.3
        }
      ]
    `;

    console.log('🤖 Sending competitor analysis request to puter.js...');
    const response = await window.puter.ai.chat(prompt, { model: "claude" });
    console.log('🤖 Received response from puter.js');

    // Extract the text content from puter.js response format
    let text = "";
    try {
      if (response.message && response.message.content) {
        if (Array.isArray(response.message.content)) {
          text = response.message.content[0]?.text || response.message.content[0];
        } else {
          text = response.message.content;
        }
      } else if (response.content) {
        text = response.content;
      } else if (typeof response === 'string') {
        text = response;
      } else {
        console.error("Unexpected response format:", response);
        throw new Error("Unexpected AI response format.");
      }

      if (!text || text.trim() === '') {
        throw new Error("Empty response received from AI.");
      }

      console.log("Extracted text from competitor analysis response:", text.substring(0, 200) + "...");
    } catch (parseError) {
      console.error("Error extracting text from competitor analysis AI response:", parseError);
      throw new Error("Failed to extract response from AI. Please try again.");
    }

    // Parse the JSON response
    let data;
    try {
      const cleanedText = text.replace(/```json\n?|\n?```/g, "").trim();
      console.log("Attempting to parse competitor analysis JSON:", cleanedText.substring(0, 200) + "...");

      data = JSON.parse(cleanedText);

      if (!Array.isArray(data)) {
        console.error("Invalid competitor analysis response format - expected array:", data);
        throw new Error("Invalid response format from AI.");
      }

      console.log("Competitor analysis JSON parsing successful, received", data.length, "metrics");
      return data;
    } catch (jsonError) {
      console.error("Competitor analysis JSON parsing error:", jsonError);
      console.error("Raw text that failed to parse:", text);
      throw new Error("Failed to parse AI response as JSON. Please try again.");
    }
  } catch (error) {
    console.error('Error analyzing competitors:', error);
    throw error;
  }
}

// SWOT Analysis Functions
export async function createSWOTAnalysis(businessId: string, businessName: string, competitorMetrics?: CompetitorMetrics[]): Promise<SWOTAnalysis> {
  // Check if puter.js is available
  if (typeof window === 'undefined' || !window.puter || !window.puter.ai || !window.puter.ai.chat) {
    throw new Error('AI service not available. Please refresh the page.');
  }

  try {
    const competitorContext = competitorMetrics && competitorMetrics.length > 0 ? `
      Competitor Analysis Data:

      Use this competitor data to inform the SWOT analysis:
      - Compare the business's market share, customer satisfaction, and brand strength against competitors
      - Identify competitive advantages and disadvantages
      - Consider market positioning and competitive threats
      - Factor in industry trends and competitor growth rates

      Competitor Data: ${JSON.stringify(competitorMetrics)}
      ` : `
      No competitor data available - focus on general industry analysis and business fundamentals.
      `;

    const prompt = `
      Create a comprehensive SWOT analysis for the business: ${businessName}

      ${competitorContext}

      Consider the business type, location, market position, and industry trends. Provide:

      1. Strengths: Internal positive attributes and competitive advantages
      2. Weaknesses: Internal challenges and areas for improvement
      3. Opportunities: External factors and market possibilities for growth
      4. Threats: External challenges and potential risks

      For each category, provide 3-5 specific, actionable points based on the available data.

      Format the response as JSON:
      {
        "swotAnalysis": {
          "id": "${businessId}",
          "businessId": "${businessId}",
          "businessName": "${businessName}",
          "strengths": ["strength1", "strength2", ...],
          "weaknesses": ["weakness1", "weakness2", ...],
          "opportunities": ["opportunity1", "opportunity2", ...],
          "threats": ["threat1", "threat2", ...],
          "createdAt": "${new Date().toISOString()}",
          "updatedAt": "${new Date().toISOString()}"
        }
      }
    `;

    console.log('Sending SWOT analysis request to puter.js...');
    console.log('Puter.js availability check:', {
      puter: !!window.puter,
      ai: !!window.puter?.ai,
      chat: !!window.puter?.ai?.chat
    });

    try {
      const response = await window.puter.ai.chat(prompt, { model: "claude" });
      console.log('Puter.js response received for SWOT analysis:', response);

    // Extract the text content from puter.js response format
    let text = "";
    try {
      if (response.message && response.message.content) {
        if (Array.isArray(response.message.content)) {
          text = response.message.content[0]?.text || response.message.content[0];
        } else {
          text = response.message.content;
        }
      } else if (response.content) {
        text = response.content;
      } else if (typeof response === 'string') {
        text = response;
      } else {
        console.error("Unexpected response format:", response);
        throw new Error("Unexpected AI response format.");
      }

      if (!text || text.trim() === '') {
        throw new Error("Empty response received from AI.");
      }

      console.log("Extracted text from SWOT response:", text.substring(0, 200) + "...");
    } catch (parseError) {
      console.error("Error extracting text from SWOT AI response:", parseError);
      console.error("Full response object:", response);
      throw new Error("Failed to extract response from AI. Please try again.");
    }

    // Parse the JSON response
    let data;
    try {
      const cleanedText = text.replace(/```json\n?|\n?```/g, "").trim();
      console.log("Attempting to parse SWOT JSON:", cleanedText.substring(0, 200) + "...");

      data = JSON.parse(cleanedText);

      if (!data.swotAnalysis) {
        console.error("Invalid SWOT response format - missing swotAnalysis:", data);
        throw new Error("Invalid response format from AI.");
      }

      console.log("SWOT analysis JSON parsing successful");
      return data.swotAnalysis;
    } catch (jsonError) {
      console.error("SWOT JSON parsing error:", jsonError);
      console.error("Raw text that failed to parse:", text);
      throw new Error("Failed to parse AI response as JSON. Please try again.");
    }
  } catch (error) {
    console.error('Error creating SWOT analysis:', error);
    console.error('Error type:', typeof error);
    console.error('Error message:', error instanceof Error ? error.message : 'Unknown error');
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');

    // Create a more informative error
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred during SWOT analysis';
    throw new Error(`SWOT Analysis failed: ${errorMessage}`);
  }
      } catch (puterError) {
      console.error('Puter.js chat error:', puterError);
      throw new Error('AI service error: ' + (puterError instanceof Error ? puterError.message : 'Unknown AI error'));
    }
}

export async function saveSWOTAnalysis(analysis: SWOTAnalysis, userId: string): Promise<string> {
  try {
    const swotAnalysis = {
      ...analysis,
      id: Date.now().toString(),
      userId,
    };

    const existingAnalyses = JSON.parse(localStorage.getItem(`stratedge-swot-${userId}`) || '[]');
    existingAnalyses.push(swotAnalysis);
    localStorage.setItem(`stratedge-swot-${userId}`, JSON.stringify(existingAnalyses));

    return swotAnalysis.id;
  } catch (error) {
    console.error('Error saving SWOT analysis:', error);
    throw error;
  }
}

export async function getSWOTAnalyses(userId: string): Promise<SWOTAnalysis[]> {
  try {
    const analyses = JSON.parse(localStorage.getItem(`stratedge-swot-${userId}`) || '[]');

    // Validate and clean SWOT data
    const validAnalyses = analyses
      .filter((analysis: any) => {
        // Check if analysis has required fields
        if (!analysis.id || !analysis.businessId || !analysis.businessName) {
          console.warn('Invalid SWOT analysis found, skipping:', analysis);
          return false;
        }
        return true;
      })
      .map((analysis: any) => ({
        ...analysis,
        createdAt: new Date(analysis.createdAt),
        updatedAt: new Date(analysis.updatedAt),
        // Ensure arrays exist
        strengths: Array.isArray(analysis.strengths) ? analysis.strengths : [],
        weaknesses: Array.isArray(analysis.weaknesses) ? analysis.weaknesses : [],
        opportunities: Array.isArray(analysis.opportunities) ? analysis.opportunities : [],
        threats: Array.isArray(analysis.threats) ? analysis.threats : [],
      }));

    // If we filtered out invalid analyses, save the cleaned data
    if (validAnalyses.length !== analyses.length) {
      console.log('Cleaned up invalid SWOT analyses, saving cleaned data');
      localStorage.setItem(`stratedge-swot-${userId}`, JSON.stringify(validAnalyses));
    }

    return validAnalyses;
  } catch (error) {
    console.error('Error fetching SWOT analyses:', error);
    return [];
  }
}

// Market Positioning Functions
export async function calculateMarketPositions(businesses: Business[]): Promise<MarketPosition[]> {
  // Check if puter.js is available
  if (typeof window === 'undefined' || !window.puter || !window.puter.ai || !window.puter.ai.chat) {
    throw new Error('AI service not available. Please refresh the page.');
  }

  try {
    const prompt = `
      Analyze these businesses and create market positioning coordinates for a 2D positioning map.

      Businesses: ${JSON.stringify(businesses)}

      Create positioning coordinates where:
      - X-axis represents Price Position (Low Price = 0, High Price = 100)
      - Y-axis represents Quality/Service Level (Basic = 0, Premium = 100)

      For each business, provide:
      - businessId: string
      - name: string
      - x: number (0-100, price positioning)
      - y: number (0-100, quality/service positioning)
      - category: string
      - color: string (hex color based on category)

      Consider:
      - Restaurant pricing and service levels
      - Business category typical positioning
      - Competitive landscape
      - Target market segments

      Format as JSON array:
      [
        {
          "businessId": "123",
          "name": "Business Name",
          "x": 75,
          "y": 60,
          "category": "restaurant",
          "color": "#FF6B6B"
        }
      ]
    `;

    console.log('Sending market positioning request to puter.js...');
    const response = await window.puter.ai.chat(prompt, { model: "claude" });
    console.log('Puter.js response received for market positioning');

    // Extract the text content from puter.js response format
    let text = "";
    try {
      if (response.message && response.message.content) {
        if (Array.isArray(response.message.content)) {
          text = response.message.content[0]?.text || response.message.content[0];
        } else {
          text = response.message.content;
        }
      } else if (response.content) {
        text = response.content;
      } else if (typeof response === 'string') {
        text = response;
      } else {
        console.error("Unexpected response format:", response);
        throw new Error("Unexpected AI response format.");
      }

      if (!text || text.trim() === '') {
        throw new Error("Empty response received from AI.");
      }

      console.log("Extracted text from market positioning response:", text.substring(0, 200) + "...");
    } catch (parseError) {
      console.error("Error extracting text from market positioning AI response:", parseError);
      throw new Error("Failed to extract response from AI. Please try again.");
    }

    // Parse the JSON response
    let data;
    try {
      const cleanedText = text.replace(/```json\n?|\n?```/g, "").trim();
      console.log("Attempting to parse market positioning JSON:", cleanedText.substring(0, 200) + "...");

      data = JSON.parse(cleanedText);

      if (!Array.isArray(data)) {
        console.error("Invalid market positioning response format - expected array:", data);
        throw new Error("Invalid response format from AI.");
      }

      console.log("Market positioning JSON parsing successful, received", data.length, "positions");
      return data;
    } catch (jsonError) {
      console.error("Market positioning JSON parsing error:", jsonError);
      console.error("Raw text that failed to parse:", text);
      throw new Error("Failed to parse AI response as JSON. Please try again.");
    }
  } catch (error) {
    console.error('Error calculating market positions:', error);
    throw error;
  }
}

// Competitive Intelligence Functions
export async function getCompetitiveIntelligence(industry: string, location: string): Promise<CompetitiveIntelligence> {
  // Check if puter.js is available
  if (typeof window === 'undefined' || !window.puter || !window.puter.ai || !window.puter.ai.chat) {
    throw new Error('AI service not available. Please refresh the page.');
  }

  try {
    console.log('🤖 Getting competitive intelligence for', industry, 'in', location);

    const prompt = `
      Generate comprehensive competitive intelligence for the ${industry} industry in ${location}.

      Provide detailed analysis including:
      - industry: string (the industry name)
      - totalMarketSize: number (estimated total market size in millions USD)
      - growthRate: number (annual growth rate percentage)
      - keyPlayers: array of top competitors (use mock data with realistic names and metrics)
      - marketTrends: array of 4-6 current market trends
      - emergingThreats: array of 3-5 emerging threats or challenges
      - opportunities: array of 4-6 market opportunities
      - lastUpdated: current date

      For keyPlayers, provide objects with:
      - businessId: string (generate unique IDs)
      - name: string
      - category: string
      - marketShare: number
      - customerSatisfaction: number
      - pricePositioning: number
      - brandStrength: number
      - digitalPresence: number
      - growthRate: number

      Consider local market conditions, economic factors, and industry-specific trends.

      Format as JSON object matching the CompetitiveIntelligence interface.
    `;

    console.log('🤖 Sending competitive intelligence request to puter.js...');
    const response = await window.puter.ai.chat(prompt, { model: "claude" });
    console.log('🤖 Received response from puter.js');

    // Extract the text content from puter.js response format
    let text = "";
    try {
      if (response.message && response.message.content) {
        if (Array.isArray(response.message.content)) {
          text = response.message.content[0]?.text || response.message.content[0];
        } else {
          text = response.message.content;
        }
      } else if (response.content) {
        text = response.content;
      } else if (typeof response === 'string') {
        text = response;
      } else {
        console.error("Unexpected response format:", response);
        throw new Error("Unexpected AI response format.");
      }

      if (!text || text.trim() === '') {
        throw new Error("Empty response received from AI.");
      }

      console.log("Extracted text from competitive intelligence response:", text.substring(0, 200) + "...");
    } catch (parseError) {
      console.error("Error extracting text from competitive intelligence AI response:", parseError);
      throw new Error("Failed to extract response from AI. Please try again.");
    }

    // Parse the JSON response
    let data;
    try {
      const cleanedText = text.replace(/```json\n?|\n?```/g, "").trim();
      console.log("Attempting to parse competitive intelligence JSON:", cleanedText.substring(0, 200) + "...");

      data = JSON.parse(cleanedText);

      // Ensure lastUpdated is a Date object
      if (data.lastUpdated) {
        data.lastUpdated = new Date(data.lastUpdated);
      } else {
        data.lastUpdated = new Date();
      }

      console.log("Competitive intelligence JSON parsing successful");
      return data;
    } catch (jsonError) {
      console.error("Competitive intelligence JSON parsing error:", jsonError);
      console.error("Raw text that failed to parse:", text);
      throw new Error("Failed to parse AI response as JSON. Please try again.");
    }
  } catch (error) {
    console.error('Error getting competitive intelligence:', error);
    throw error;
  }
}

// Report Generation Functions
export async function generatePDFReport(
  reportData: any,
  template: ReportTemplate,
  userId: string
): Promise<{ downloadUrl: string; filename: string }> {
  try {
    const response = await fetch('/api/generate-report', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ reportData, template, userId }),
    });

    if (!response.ok) {
      throw new Error('Failed to generate PDF report');
    }

    const data = await response.json();
    return { downloadUrl: data.downloadUrl, filename: data.filename };
  } catch (error) {
    console.error('Error generating PDF report:', error);
    throw error;
  }
}

export async function saveReportTemplate(template: ReportTemplate): Promise<string> {
  try {
    const reportTemplate = {
      ...template,
      createdAt: new Date(),
    };

    // If no ID provided, generate one
    if (!reportTemplate.id) {
      reportTemplate.id = Date.now().toString();
    }

    const existingTemplates = JSON.parse(localStorage.getItem(`stratedge-templates-${template.userId}`) || '[]');

    // Check if template already exists, update it; otherwise add new
    const existingIndex = existingTemplates.findIndex((t: ReportTemplate) => t.id === reportTemplate.id);
    if (existingIndex >= 0) {
      existingTemplates[existingIndex] = reportTemplate;
    } else {
      existingTemplates.push(reportTemplate);
    }

    localStorage.setItem(`stratedge-templates-${template.userId}`, JSON.stringify(existingTemplates));

    return reportTemplate.id;
  } catch (error) {
    console.error('Error saving report template:', error);
    // Fallback: try to save with a simplified version
    try {
      const simplifiedTemplate = {
        id: template.id || Date.now().toString(),
        name: template.name,
        type: template.type,
        sections: [],
        createdAt: new Date(),
        userId: template.userId,
      };
      localStorage.setItem(`stratedge-templates-${template.userId}`, JSON.stringify([simplifiedTemplate]));
      return simplifiedTemplate.id;
    } catch (fallbackError) {
      console.error('Fallback save also failed:', fallbackError);
      throw new Error('Failed to save report template. Please try again.');
    }
  }
}

// Define system templates directly in code
const systemTemplates: ReportTemplate[] = [
  {
    id: "competitor-analysis",
    name: "Competitor Analysis Report",
    type: "competitor",
    description: "Comprehensive competitor analysis including market positioning, SWOT analysis, and competitive metrics",
    sections: [
      {
        id: "executive-summary",
        title: "Executive Summary",
        type: "text",
        data: "This report provides a comprehensive analysis of the competitive landscape, including business locations, competitor metrics, SWOT analyses, and market positioning insights.",
        config: {}
      },
      {
        id: "business-locations",
        title: "Business Locations Analyzed",
        type: "table",
        data: "businesses",
        config: {}
      },
      {
        id: "competitor-metrics",
        title: "Competitor Analysis Summary",
        type: "metrics",
        data: "competitorMetrics",
        config: { "displayType": "grid" }
      },
      {
        id: "swot-analysis",
        title: "SWOT Analysis Results",
        type: "text",
        data: "swotAnalyses",
        config: {}
      },
      {
        id: "market-positioning",
        title: "Market Positioning Map",
        type: "chart",
        data: "marketPositions",
        config: { "chartType": "scatter", "xAxis": "Price", "yAxis": "Quality" }
      },
      {
        id: "competitive-intelligence",
        title: "Competitive Intelligence",
        type: "text",
        data: "intelligence",
        config: {}
      }
    ],
    createdAt: new Date("2024-01-01T00:00:00.000Z"),
    userId: "system"
  },
  {
    id: "swot-analysis",
    name: "SWOT Analysis Report",
    type: "swot",
    description: "Detailed SWOT analysis report for selected businesses including strengths, weaknesses, opportunities, and threats",
    sections: [
      {
        id: "executive-summary",
        title: "Executive Summary",
        type: "text",
        data: "This SWOT analysis report provides a comprehensive evaluation of the selected business's strategic position, including internal strengths and weaknesses, and external opportunities and threats.",
        config: {}
      },
      {
        id: "selected-business",
        title: "Business Profile",
        type: "text",
        data: "selectedBusiness",
        config: {}
      },
      {
        id: "swot-analysis",
        title: "SWOT Analysis",
        type: "text",
        data: "swotAnalyses",
        config: {}
      },
      {
        id: "competitor-positioning",
        title: "Competitor Positioning",
        type: "text",
        data: "competitorMetrics",
        config: {}
      },
      {
        id: "strategic-recommendations",
        title: "Strategic Recommendations",
        type: "text",
        data: "strategicRecommendations",
        config: {}
      }
    ],
    createdAt: new Date("2024-01-01T00:00:00.000Z"),
    userId: "system"
  },
  {
    id: "market-analysis",
    name: "Market Analysis Report",
    type: "market",
    description: "Detailed market analysis focusing on industry trends, market size, and growth opportunities",
    sections: [
      {
        id: "executive-summary",
        title: "Executive Summary",
        type: "text",
        data: "This market analysis report provides insights into industry trends, market size, growth opportunities, and competitive landscape.",
        config: {}
      },
      {
        id: "market-overview",
        title: "Market Overview",
        type: "text",
        data: "intelligence",
        config: {}
      },
      {
        id: "business-locations",
        title: "Business Locations in Market",
        type: "table",
        data: "businesses",
        config: {}
      },
      {
        id: "market-trends",
        title: "Market Trends & Opportunities",
        type: "chart",
        data: "intelligence.marketTrends",
        config: { "chartType": "bar", "title": "Market Trends" }
      },
      {
        id: "emerging-threats",
        title: "Emerging Threats & Challenges",
        type: "text",
        data: "intelligence.emergingThreats",
        config: {}
      },
      {
        id: "recommendations",
        title: "Strategic Recommendations",
        type: "text",
        data: "recommendations",
        config: {}
      }
    ],
    createdAt: new Date("2024-01-01T00:00:00.000Z"),
    userId: "system"
  }
];

// Load system templates
function loadSystemTemplates(): ReportTemplate[] {
  try {
    return systemTemplates;
  } catch (error) {
    console.error('Error loading system templates:', error);
    return [];
  }
}

export async function getReportTemplates(userId: string): Promise<ReportTemplate[]> {
  try {
    // Load system templates
    const systemTemplates = loadSystemTemplates();

    // Load user templates from localStorage
    const userTemplates = JSON.parse(localStorage.getItem(`stratedge-templates-${userId}`) || '[]');

    // Validate and clean user template data
    const validUserTemplates = userTemplates
      .filter((template: any) => {
        // Check if template has required fields
        if (!template.id || !template.name || !template.type) {
          console.warn('Invalid user template found, skipping:', template);
          return false;
        }
        return true;
      })
      .map((template: any) => ({
        ...template,
        createdAt: new Date(template.createdAt),
        // Ensure sections is an array
        sections: Array.isArray(template.sections) ? template.sections : [],
      }));

    // If we filtered out invalid templates, save the cleaned data
    if (validUserTemplates.length !== userTemplates.length) {
      localStorage.setItem(`stratedge-templates-${userId}`, JSON.stringify(validUserTemplates));
    }

    // Combine system and user templates, with user templates taking precedence for same IDs
    const allTemplates = [...systemTemplates];
    const systemTemplateIds = new Set(systemTemplates.map(t => t.id));

    // Add user templates, but don't override system templates with same ID
    for (const userTemplate of validUserTemplates) {
      if (!systemTemplateIds.has(userTemplate.id)) {
        allTemplates.push(userTemplate);
      }
    }

    return allTemplates;
  } catch (error) {
    console.error('Error fetching report templates:', error);
    // Return system templates as fallback
    return loadSystemTemplates();
  }
}