"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Trophy } from "lucide-react";
import { Business, CompetitorMetrics } from "@/services/businessService";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface CompetitorAnalysisViewProps {
  businesses: Business[];
  onBack: () => void;
}

const CompetitorAnalysisView: React.FC<CompetitorAnalysisViewProps> = ({
  businesses,
  onBack,
}) => {
  const [competitorMetrics, setCompetitorMetrics] = useState<
    CompetitorMetrics[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<
    | "alphabetical"
    | "count-desc"
    | "count-asc"
    | "percentage-desc"
    | "percentage-asc"
  >("count-desc");
  const [activeTab, setActiveTab] = useState<"overview" | "comparison">(
    "overview"
  );

  // Generate competitor metrics based on business properties
  const generateCompetitorMetrics = (
    businesses: Business[]
  ): CompetitorMetrics[] => {
    console.log(
      "Generating competitor metrics for",
      businesses.length,
      "businesses"
    );

    return businesses.map((business, index) => {
      // Generate metrics based on business properties and category
      const categoryMultiplier = getCategoryMultiplier(business.category);
      const baseScore =
        40 + categoryMultiplier * 20 + (Math.random() * 20 - 10); // 30-70 range with category influence

      return {
        businessId: business.placeId,
        name: business.name,
        category: business.category,
        marketShare: Math.max(
          5,
          Math.min(95, baseScore + (Math.random() * 15 - 7.5))
        ),
        customerSatisfaction: Math.max(
          10,
          Math.min(100, baseScore + 5 + (Math.random() * 20 - 10))
        ),
        pricePositioning: Math.max(
          20,
          Math.min(80, baseScore + (Math.random() * 25 - 12.5))
        ),
        brandStrength: Math.max(
          15,
          Math.min(85, baseScore + (Math.random() * 15 - 7.5))
        ),
        digitalPresence: Math.max(
          10,
          Math.min(90, baseScore - 5 + (Math.random() * 20 - 10))
        ),
        growthRate: Math.random() * 15 - 7.5 + categoryMultiplier * 2, // -7.5 to +7.5 with category influence
      };
    });
  };

  // Get category-based multiplier for more realistic metrics
  const getCategoryMultiplier = (category: string): number => {
    const categoryMultipliers: { [key: string]: number } = {
      restaurant: 0.8,
      cafe: 0.7,
      bar: 0.6,
      hotel: 0.9,
      store: 0.5,
      supermarket: 0.6,
      pharmacy: 0.7,
      bank: 0.8,
      hospital: 0.9,
      school: 0.8,
      gym: 0.6,
      salon: 0.5,
      car_dealer: 0.7,
      real_estate: 0.8,
    };

    const lowerCategory = category.toLowerCase();
    for (const [key, multiplier] of Object.entries(categoryMultipliers)) {
      if (lowerCategory.includes(key)) {
        return multiplier;
      }
    }

    return 0.5; // Default multiplier
  };

  const loadAnalysis = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      console.log(
        "Starting competitor analysis for",
        businesses.length,
        "businesses"
      );

      // Generate competitor metrics based on business properties
      const metrics = generateCompetitorMetrics(businesses);

      console.log(
        "Competitor analysis completed, generated",
        metrics.length,
        "metrics"
      );
      setCompetitorMetrics(metrics);
    } catch (error) {
      console.error("Error in basic competitor analysis:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to analyze competitors.";
      setError(errorMessage);
      setCompetitorMetrics([]);
    } finally {
      setLoading(false);
    }
  }, [businesses]);

  useEffect(() => {
    if (businesses.length > 0) {
      loadAnalysis();
    }
  }, [businesses, loadAnalysis]);

  const renderOverview = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {competitorMetrics.map((competitor, index) => (
        <div
          key={competitor.businessId}
          className="bg-gray-50 rounded-xl p-6 border border-gray-200 animate-fade-in-up"
          style={{ animationDelay: `${0.3 + index * 0.1}s` }}
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {competitor.name}
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Market Share</span>
              <span className="text-sm font-medium">
                {competitor.marketShare.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full"
                style={{ width: `${competitor.marketShare}%` }}
              ></div>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">
                Customer Satisfaction
              </span>
              <span className="text-sm font-medium">
                {competitor.customerSatisfaction.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-600 h-2 rounded-full"
                style={{ width: `${competitor.customerSatisfaction}%` }}
              ></div>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Brand Strength</span>
              <span className="text-sm font-medium">
                {competitor.brandStrength.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-purple-600 h-2 rounded-full"
                style={{ width: `${competitor.brandStrength}%` }}
              ></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderComparison = () => {
    // Group businesses by category and count them
    const categoryCounts = businesses.reduce((acc, business) => {
      const category = business.category;
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Convert to chart data format
    const categoryChartData = Object.entries(categoryCounts).map(
      ([category, count]) => ({
        category: category.charAt(0).toUpperCase() + category.slice(1),
        count,
        percentage: ((count / businesses.length) * 100).toFixed(1),
      })
    );

    // Sort the category data based on selected option
    categoryChartData.sort((a, b) => {
      switch (sortBy) {
        case "alphabetical":
          return a.category.localeCompare(b.category);
        case "count-desc":
          return b.count - a.count;
        case "count-asc":
          return a.count - b.count;
        case "percentage-desc":
          return parseFloat(b.percentage) - parseFloat(a.percentage);
        case "percentage-asc":
          return parseFloat(a.percentage) - parseFloat(b.percentage);
        default:
          return b.count - a.count;
      }
    });

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            📊 Business Count by Category
          </h3>
          <div className="mb-4">
            <p className="text-sm text-gray-600">
              Total businesses found:{" "}
              <span className="font-semibold text-blue-600">
                {businesses.length}
              </span>
            </p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <Tooltip
                formatter={(value: any, name: string) => [
                  name === "count" ? `${value} businesses` : `${value}%`,
                  name === "count" ? "Business Count" : "Market Share",
                ]}
                labelFormatter={(label) => `${label} Category`}
              />
              <Bar dataKey="count" fill="#3b82f6" name="count" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Market Insights */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            💡 Market Insights
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <h4 className="font-semibold text-gray-900 mb-2">
                🏆 Dominant Category
              </h4>
              <p className="text-sm text-gray-600">
                {categoryChartData.length > 0
                  ? categoryChartData[0].category
                  : "N/A"}
              </p>
              <p className="text-lg font-bold text-blue-600">
                {categoryChartData.length > 0
                  ? `${categoryChartData[0].percentage}%`
                  : "0%"}
              </p>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <h4 className="font-semibold text-gray-900 mb-2">
                📊 Total Categories
              </h4>
              <p className="text-sm text-gray-600">Business Types</p>
              <p className="text-lg font-bold text-green-600">
                {categoryChartData.length}
              </p>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <h4 className="font-semibold text-gray-900 mb-2">
                🎯 Market Concentration
              </h4>
              <p className="text-sm text-gray-600">Top 3 Categories</p>
              <p className="text-lg font-bold text-purple-600">
                {categoryChartData
                  .slice(0, 3)
                  .reduce((sum, item) => sum + parseFloat(item.percentage), 0)
                  .toFixed(1)}
                %
              </p>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <h4 className="font-semibold text-gray-900 mb-2">
                📈 Average per Category
              </h4>
              <p className="text-sm text-gray-600">Businesses per Type</p>
              <p className="text-lg font-bold text-orange-600">
                {(businesses.length / categoryChartData.length).toFixed(1)}
              </p>
            </div>
          </div>
        </div>

        {/* Pie Chart Visualization */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            🥧 Business Distribution Overview
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ category, percentage }) =>
                      `${category}: ${percentage}%`
                    }
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {categoryChartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={`hsl(${(index * 137.5) % 360}, 70%, 50%)`}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any) => [`${value} businesses`, "Count"]}
                    labelFormatter={(label) => `${label} Category`}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col items-center justify-between">
                <h4 className="font-semibold text-gray-900 text-2xl mb-2">
                  Category Breakdown
                </h4>
                <div className="flex items-center space-x-2 w-80">
                  <span className="text-sm text-gray-600">Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="text-sm border border-gray-300 rounded-lg px-3 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 truncate"
                  >
                    <option value="count-desc">
                      Businesses (Most to Least)
                    </option>
                    <option value="count-asc">
                      Businesses (Least to Most)
                    </option>
                    <option value="percentage-desc">
                      Market Share % (High to Low)
                    </option>
                    <option value="percentage-asc">
                      Market Share % (Low to High)
                    </option>
                    <option value="alphabetical">Industry Name (A-Z)</option>
                  </select>
                </div>
              </div>
              {categoryChartData.map((item, index) => (
                <div
                  key={item.category}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{
                        backgroundColor: `hsl(${
                          (index * 137.5) % 360
                        }, 70%, 50%)`,
                      }}
                    ></div>
                    <span className="font-medium text-gray-900">
                      {item.category}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-blue-600">
                      {item.count}
                    </div>
                    <div className="text-sm text-gray-600">
                      {item.percentage}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (businesses.length === 0) {
    return (
      <div className="flex-1 min-h-screen bg-gray-50 p-6 md:ml-15">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="text-6xl mb-4">🏪</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              No Businesses Found
            </h2>
            <p className="text-gray-600 mb-6">
              Please search for businesses first before analyzing competitors.
            </p>
            <button
              onClick={onBack}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 min-h-screen bg-gray-50 p-6 md:ml-15">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="text-6xl mb-4">❌</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Analysis Failed
            </h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <div className="space-x-4">
              <button
                onClick={() => loadAnalysis()}
              className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white px-6 py-3 rounded-lg font-medium transition-all duration-200"
              >
                🔄 Try Again
              </button>
              <button
                onClick={onBack}
                className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white px-6 py-3 rounded-lg font-medium transition-all duration-200"
              >
                ← Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (competitorMetrics.length === 0 && !loading) {
    return (
      <div className="flex-1 min-h-screen bg-gray-50 p-6 md:ml-15">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="text-6xl mb-4">📊</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Analyzing Competitors...
            </h2>
            <p className="text-gray-600 mb-6">
              Calculating competitor metrics based on business data.
            </p>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-screen bg-gray-50 p-6 md:ml-15">
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl p-6 animate-fade-in-up shadow-lg border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <Trophy className="w-6 h-6 mr-2 text-purple-600" />
              Competitor Analysis
            </h2>
            <div></div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex space-x-8 justify-center">
            <button
              onClick={() => setActiveTab("overview")}
              className={`py-2 px-4 rounded-lg font-medium text-sm transition-all duration-200 ${
                activeTab === "overview"
                  ? "bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] text-white shadow-lg"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab("comparison")}
              className={`py-2 px-4 rounded-lg font-medium text-sm transition-all duration-200 ${
                activeTab === "comparison"
                  ? "bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] text-white shadow-lg"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              Comparison
            </button>
          </nav>
        </div>

        {/* Content */}
        <div className="animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
          {activeTab === "overview" ? renderOverview() : renderComparison()}
        </div>
      </div>
    </div>
  );
};

export default CompetitorAnalysisView;
