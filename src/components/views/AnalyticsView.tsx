"use client";

import React, { useState } from "react";
import BusinessChart from "@/components/Analysis/BusinessChart";
import { Business, Recommendation } from "@/services/businessService";
import ContextualTrigger from "@/components/ContextualTrigger";
import { BarChart } from "lucide-react";

interface AnalyticsViewProps {
  businesses: Business[];
  recommendations: Recommendation[];
}

export default function AnalyticsView({
  businesses,
  recommendations,
}: AnalyticsViewProps) {
  return (
    <div className="flex-1 min-h-screen bg-gray-50 p-6 md:ml-15">
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl p-6 animate-fade-in-up shadow-lg border border-gray-200">
           <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
             <BarChart className="w-6 h-6 mr-2 text-purple-600" />
             Analytics
           </h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Key Metrics
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Total Searches</span>
                  <span className="text-gray-900 font-semibold">1,234</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Businesses Found</span>
                  <span className="text-gray-900 font-semibold">
                    {businesses.length}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">AI Recommendations</span>
                  <span className="text-gray-900 font-semibold">89</span>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Search Statistics
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Avg. Rating</span>
                  <span className="text-gray-900 font-semibold">
                    {businesses.length > 0
                      ? (
                          businesses.reduce(
                            (sum, b) => sum + (b.rating || 0),
                            0
                          ) / businesses.filter((b) => b.rating).length
                        ).toFixed(1)
                      : "0.0"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Categories Found</span>
                  <span className="text-gray-900 font-semibold">
                    {new Set(businesses.map((b) => b.category)).size}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Data Freshness</span>
                  <span className="text-green-600 font-semibold">Live</span>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Performance
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Response Time</span>
                  <span className="text-gray-900 font-semibold">2.3s</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Data Accuracy</span>
                  <span className="text-green-600 font-semibold">98.5%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">API Status</span>
                  <span className="text-green-600 font-semibold">Online</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Business Analysis */}
        {businesses.length > 0 && (
          <div
            className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in-up"
            style={{ animationDelay: "0.2s" }}
          >
            {/* Business Chart */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
              <h3 className="text-lg font-semibold mb-4 text-gray-900">
                📊 Business Category Distribution
              </h3>
              <BusinessChart businesses={businesses} />
            </div>

            {/* Business List */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
              <h3 className="text-lg font-semibold mb-4 text-gray-900">
                🏢 Businesses Found ({businesses.length})
              </h3>
              <div className="max-h-64 overflow-y-auto space-y-3">
                {businesses.map((business, index) => (
                  <div
                    key={business.placeId}
                    className="bg-gray-50 rounded-lg p-3 border border-gray-200 animate-fade-in-up"
                    style={{ animationDelay: `${0.3 + index * 0.05}s` }}
                  >
                    <h4 className="font-semibold text-gray-900">
                      {business.name}
                    </h4>
                    <p className="text-sm text-gray-600">{business.category}</p>
                    <p className="text-sm text-gray-500">{business.vicinity}</p>
                    {business.rating && (
                      <p className="text-sm text-gray-700">
                        ⭐ Rating: {business.rating}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* AI Recommendations */}
        {recommendations.length > 0 && (
          <div
            className="bg-white rounded-2xl shadow-lg p-6 animate-fade-in-up border border-gray-200"
            style={{ animationDelay: "0.4s" }}
          >
            <h3 className="text-lg font-semibold mb-6 text-gray-900">
              🤖 AI Business Recommendations
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations.map((rec, index) => (
                <div
                  key={index}
                  className="bg-gray-50 rounded-xl p-5 border border-gray-200 hover:bg-gray-100 transition-all duration-200 animate-fade-in-up"
                  style={{ animationDelay: `${0.5 + index * 0.1}s` }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-lg text-gray-900">
                      {rec.businessType}
                    </h4>
                    <span className="bg-green-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                      {rec.confidenceScore}/10
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 mb-3 leading-relaxed">
                    {rec.reasoning}
                  </p>
                  <div className="text-xs text-gray-600 space-y-1">
                    <p>
                      <strong className="text-gray-700">Market Size:</strong>{" "}
                      {rec.estimatedMarketSize}
                    </p>
                    <p>
                      <strong className="text-gray-700">Considerations:</strong>{" "}
                      {rec.localConsiderations}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Additional Analytics */}
        <div
          className="bg-white rounded-2xl p-6 animate-fade-in-up shadow-lg border border-gray-200"
          style={{ animationDelay: "0.6s" }}
        >
          <h3 className="text-lg font-semibold mb-4 text-gray-900">
            📈 Advanced Analytics
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
              <h4 className="text-md font-semibold text-gray-900 mb-3">
                Business Type Breakdown
              </h4>
              <div className="space-y-2">
                {Object.entries(
                  businesses.reduce((acc, business) => {
                    acc[business.category] = (acc[business.category] || 0) + 1;
                    return acc;
                  }, {} as Record<string, number>)
                )
                  .slice(0, 5)
                  .map(([category, count]) => (
                    <div
                      key={category}
                      className="flex justify-between items-center"
                    >
                      <span className="text-sm text-gray-700">{category}</span>
                      <span className="text-sm font-semibold text-gray-900">
                        {count}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
              <h4 className="text-md font-semibold text-gray-900 mb-3">
                Rating Distribution
              </h4>
              <div className="space-y-2">
                {[5, 4, 3, 2, 1].map((rating) => {
                  const count = businesses.filter(
                    (b) => b.rating && Math.floor(b.rating) === rating
                  ).length;
                  return (
                    <div
                      key={rating}
                      className="flex justify-between items-center"
                    >
                      <span className="text-sm text-gray-700">
                        {"⭐".repeat(rating)}
                      </span>
                      <span className="text-sm font-semibold text-gray-900">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
