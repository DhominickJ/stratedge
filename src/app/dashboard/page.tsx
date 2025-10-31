"use client";

import { useState, useEffect, useCallback } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import Sidebar from "@/components/Sidebar";
import BottomNavbar from "@/components/BottomNavbar";
import MapContainer from "@/components/Map/MapContainer";
import BusinessChart from "@/components/Analysis/BusinessChart";
import ReportsView from "@/components/views/ReportsView";
import AnalyticsView from "@/components/views/AnalyticsView";
import SettingsView from "@/components/views/SettingsView";
import HelpView from "@/components/views/HelpView";
import CompetitorAnalysisView from "@/components/views/CompetitorAnalysisView";
import SWOTAnalysisView from "@/components/views/SWOTAnalysisView";
import PitchView from "@/components/views/PitchView";
import { useAuth } from "@/contexts/AuthContext";
import GlobalChatbot from "@/components/GlobalChatbot";
import { useIsMobile } from "@/hooks/useIsMobile";
import { Users, BarChart3 } from "lucide-react";
import {
  Business,
  fetchNearbyBusinesses,
  generateRecommendations,
  Recommendation,
  saveUserSearch,
  getUserSavedSearches,
  SavedSearch,
} from "@/services/businessService";

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const isMobile = useIsMobile();
  const [currentView, setCurrentView] = useState("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Check URL parameters for initial view
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const viewParam = urlParams.get("view");
    if (
      viewParam &&
      [
        "dashboard",
        "competitor-analysis",
        "swot-analysis",
        "pitch",
        "reports",
        "analytics",
        "settings",
        "help",
      ].includes(viewParam)
    ) {
      setCurrentView(viewParam);
    }
  }, []);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [loading, setLoading] = useState(false);
  const [generatingRecs, setGeneratingRecs] = useState(false);
  const [savingSearch, setSavingSearch] = useState(false);
  const [showLocationSettings, setShowLocationSettings] = useState(false);
  const [showOverview, setShowOverview] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [center, setCenter] = useState<[number, number]>([122.5621, 10.7202]);
  const [radius, setRadius] = useState(1000);
  const [selectedFilters, setSelectedFilters] = useState<string[]>(["all"]);

  const loadSavedSearches = useCallback(async () => {
    if (!user) return;

    try {
      const searches = await getUserSavedSearches(user.uid);
      setSavedSearches(searches);
    } catch (error) {
      console.error("Failed to load saved searches:", error);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadSavedSearches();
    }
  }, [user, loadSavedSearches]);

  const handleLogout = async () => {
    await logout();
  };

  const handleSearchBusinesses = async () => {
    setLoading(true);
    try {
      console.log("Starting business search with params:", {
        lat: center[1],
        lng: center[0],
        radius,
        filters: selectedFilters,
      });

      const fetchedBusinesses = await fetchNearbyBusinesses(
        center[1],
        center[0],
        radius,
        selectedFilters
      );

      console.log(
        "Business search completed, received:",
        fetchedBusinesses.length,
        "businesses"
      );
      setBusinesses(fetchedBusinesses);

      // Show overview panel after successful search
      if (fetchedBusinesses.length > 0) {
        setShowOverview(true);
      }

      // Clear previous recommendations when new search is performed
      setRecommendations([]);

      console.log("Businesses state updated successfully");

      // Save current search data to localStorage
      if (user) {
        try {
          const searchData = {
            locationName: `Search at ${center[1].toFixed(
              4
            )}, ${center[0].toFixed(4)}`,
            coordinates: { latitude: center[1], longitude: center[0] },
            radius,
            businesses: fetchedBusinesses,
            recommendations: [],
            timestamp: Date.now(),
          };
          localStorage.setItem(
            `stratedge-current-search-${user.uid}`,
            JSON.stringify(searchData)
          );
        } catch (error) {
          console.warn("Failed to save current search to localStorage:", error);
        }
      }
    } catch (error) {
      console.error("Failed to fetch businesses:", error);
      setErrorMessage(
        `Failed to fetch businesses: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateRecommendations = async () => {
    if (businesses.length === 0) {
      alert("Please search for businesses first.");
      return;
    }

    setGeneratingRecs(true);
    try {
      const locationName = `Location at ${center[1].toFixed(
        4
      )}, ${center[0].toFixed(4)}`;
      const fetchedRecommendations = await generateRecommendations(
        businesses,
        locationName
      );
      setRecommendations(fetchedRecommendations);
    } catch (error) {
      console.error("Failed to generate recommendations:", error);
      alert("Failed to generate recommendations. Please try again.");
    } finally {
      setGeneratingRecs(false);
    }
  };

  const handleSaveSearch = async () => {
    if (!user || businesses.length === 0) {
      alert("Please search for businesses first.");
      return;
    }

    setSavingSearch(true);
    try {
      const locationName = `Search at ${center[1].toFixed(
        4
      )}, ${center[0].toFixed(4)}`;
      await saveUserSearch(user.uid, {
        locationName,
        coordinates: { latitude: center[1], longitude: center[0] },
        radius,
        businesses,
        recommendations,
      });
      alert("Search saved successfully!");
      // Refresh saved searches
      loadSavedSearches();
    } catch (error) {
      console.error("Failed to save search:", error);
      alert("Failed to save search. Please try again.");
    } finally {
      setSavingSearch(false);
    }
  };

  const handleLoadSearch = (search: SavedSearch) => {
    setCenter([search.coordinates.longitude, search.coordinates.latitude]);
    setRadius(search.radius);
    setBusinesses(search.searchResults.businesses);
    setRecommendations(search.searchResults.recommendations || []);
  };

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCenter([longitude, latitude]);
        },
        (error) => {
          console.error("Error getting location:", error);
          alert(
            "Unable to get your location. Please enter coordinates manually."
          );
        }
      );
    } else {
      alert("Geolocation is not supported by this browser.");
    }
  };

  const handleFilterChange = (filter: string) => {
    if (filter === "all") {
      setSelectedFilters(["all"]);
    } else {
      let newFilters = selectedFilters.filter((f) => f !== "all");
      if (newFilters.includes(filter)) {
        newFilters = newFilters.filter((f) => f !== filter);
      } else {
        newFilters.push(filter);
      }
      if (newFilters.length === 0) {
        newFilters = ["all"];
      }
      setSelectedFilters(newFilters);
    }
  };

  const [toggleTrigger, setToggleTrigger] = useState(0);
  const [showAnalysisPopup, setShowAnalysisPopup] = useState(false);

  const handleToggleViewMode = () => {
    setToggleTrigger((prev) => prev + 1);
  };

  const handleViewChange = (view: string) => {
    if (view === "analytics" && isMobile) {
      setShowAnalysisPopup(true);
    } else {
      setCurrentView(view === "home" ? "dashboard" : view);
    }
  };

  const filterOptions = [
    { value: "all", label: "All Businesses" },
    { value: "food", label: "Food & Restaurants" },
    { value: "beverage", label: "Beverages" },
    { value: "bars", label: "Bars & Nightlife" },
    { value: "shopping", label: "Shopping" },
    { value: "malls", label: "Malls" },
    { value: "car_rental", label: "Car Rental" },
    { value: "hotels", label: "Hotels & Lodging" },
    { value: "healthcare", label: "Healthcare" },
    { value: "finance", label: "Banks & Finance" },
    { value: "entertainment", label: "Entertainment" },
  ];

  const renderCurrentView = () => {
    switch (currentView) {
      case "dashboard":
        return (
          <div className="flex-1 min-h-screen bg-gray-50">
            {/* Full-screen Map */}
            <div className={`fixed inset-0 ${!isMobile ? (sidebarCollapsed ? 'left-20' : 'left-64') : ''}`}>
              <MapContainer
                center={center}
                businesses={businesses}
                onLocationSelect={(coordinates: [number, number]) => {
                  setCenter([coordinates[0], coordinates[1]]);
                  // Auto-search businesses when pin is dragged
                  setTimeout(() => handleSearchBusinesses(), 300);
                }}
                toggleTrigger={toggleTrigger}
                sidebarCollapsed={sidebarCollapsed}
              />

              {/* Floating Action Buttons */}
              <div className="absolute top-2 right-11 z-10 flex flex-col space-y-2">
                 {/* Location Settings Toggle */}
                 <button
                   onClick={() => setShowLocationSettings(!showLocationSettings)}
                   className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] shadow-lg rounded-full p-3 border border-gray-200 transition-all duration-200 hover:scale-105"
                   title="Location Settings"
                 >
                   <svg
                     className="w-6 h-6 text-white"
                     fill="none"
                     stroke="currentColor"
                     viewBox="0 0 24 24"
                   >
                     <circle cx="4" cy="6" r="2" strokeWidth={2} />
                     <line x1="8" y1="6" x2="20" y2="6" strokeWidth={2} />
                     <circle cx="4" cy="12" r="2" strokeWidth={2} />
                     <line x1="8" y1="12" x2="20" y2="12" strokeWidth={2} />
                     <circle cx="4" cy="18" r="2" strokeWidth={2} />
                     <line x1="8" y1="18" x2="20" y2="18" strokeWidth={2} />
                   </svg>
                 </button>

                {/* White Circle Button */}
                <button
                  className="bg-white shadow-lg rounded-full p-3 border border-gray-200 transition-all duration-200 hover:scale-105"
                  title="Pin Location"
                >
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                </button>
              </div>

               {/* Location Settings Popup */}
               {showLocationSettings && (
                 <div className="absolute top-16 left-1/2 transform -translate-x-1/2 w-full max-w-xs max-h-[calc(100vh-8.5rem)] overflow-y-hidden bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200 p-4 z-20">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 overflow-y-hidden">
                    📍 Location Settings
                  </h3>
                  <div className="space-y-6">
                    {/* Location & Radius */}
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">
                        Location & Radius
                      </h4>
                      <div className="space-y-3">
                        <div className="flex items-center space-x-3">
                          <label
                            htmlFor="radius"
                            className="text-sm font-medium text-gray-700"
                          >
                            Radius (m):
                          </label>
                          <select
                            id="radius"
                            value={radius}
                            onChange={(e) => setRadius(Number(e.target.value))}
                            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                          >
                            <option value={500}>500m</option>
                            <option value={1000}>1km</option>
                            <option value={2000}>2km</option>
                            <option value={5000}>5km</option>
                          </select>
                        </div>
                        <div className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
                          Current: {center[1].toFixed(4)},{" "}
                          {center[0].toFixed(4)}
                        </div>
                      </div>
                    </div>

                    {/* Business Filters */}
                    <div>
                      <h4 className="tex  t-sm font-semibold text-gray-700 mb-3">
                        🎯 Business Filters
                      </h4>
                      <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto">
                        {filterOptions.map((option) => (
                          <label
                            key={option.value}
                            className="flex items-center space-x-2 bg-gray-50 rounded-lg px-3 py-2 hover:bg-gray-100 transition-all duration-200 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={selectedFilters.includes(option.value)}
                              onChange={() => handleFilterChange(option.value)}
                              className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                            />
                            <span className="text-sm text-gray-700">
                              {option.label}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Overview Panel */}
              {showOverview && businesses.length > 0 && (
                <div className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm rounded-t-2xl shadow-lg border-t border-gray-200 p-6 pb-25 animate-in fade-in slide-in-from-bottom duration-500 max-h-[80vh] overflow-y-scroll z-[10000]">
                  {/* Drag Handle */}
                  <div className="flex justify-center mb-4">
                    <div className="w-12 h-1 bg-gray-300 rounded-full"></div>
                  </div>

                  {/* Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900">
                        Location Overview
                      </h2>
                      <p className="text-sm text-gray-600">
                        {center[1].toFixed(4)}, {center[0].toFixed(4)}
                      </p>
                    </div>
                    <button
                      onClick={() => setShowOverview(false)}
                      className="text-gray-400 hover:text-gray-600 transition-colors p-1"
                    >
                      ✕
                    </button>
                  </div>

                  {/* Business Count */}
                  <div className="bg-purple-50 rounded-lg p-4 mb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-bold text-purple-600">
                          {businesses.length}
                        </p>
                        <p className="text-sm text-purple-700">
                          Businesses found
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-purple-700">Search radius</p>
                        <p className="text-lg font-semibold text-purple-600">
                          {radius}m
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Categories */}
                  {businesses.length > 0 && (
                    <div className="mb-4">
                      <h3 className="text-sm font-semibold text-gray-700 mb-2">
                        Business Types
                      </h3>
                      <div className="flex flex-wrap gap-2 overflow-x-auto">
                        {Array.from(new Set(businesses.map((b) => b.category)))
                          .slice(0, 6)
                          .map((cat) => (
                            <span
                              key={cat}
                              className="inline-block bg-gray-100 text-gray-800 text-xs px-3 py-1 rounded-full"
                            >
                              {cat}
                            </span>
                          ))}
                        {Array.from(new Set(businesses.map((b) => b.category)))
                          .length > 6 && (
                          <span className="text-xs text-gray-500 self-center">
                            +
                            {Array.from(
                              new Set(businesses.map((b) => b.category))
                            ).length - 6}{" "}
                            more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Filters */}
                  <div className="mb-4">
                    <h3 className="text-sm font-semibold text-gray-700 mb-2">
                      Active Filters
                    </h3>
                    <p className="text-sm text-gray-600">
                      {selectedFilters.includes("all")
                        ? "All business types"
                        : selectedFilters
                            .map(
                              (f) =>
                                filterOptions.find((opt) => opt.value === f)
                                  ?.label
                            )
                            .join(", ")}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        setShowOverview(false);
                        setCurrentView("analytics");
                      }}
                      className="w-full bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
                    >
                      <svg
                        className="w-5 h-5 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                        />
                      </svg>
                      View Analytics
                    </button>
                    <button
                      onClick={() => {
                        setShowOverview(false);
                        setCurrentView("competitor-analysis");
                      }}
                      className="w-full bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
                    >
                      <svg
                        className="w-5 h-5 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                        />
                      </svg>
                      Competitor Analysis
                    </button>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {errorMessage && (
                <div
                  className={`absolute left-4 z-10 ${
                    isMobile ? "bottom-32" : "bottom-4"
                  }`}
                >
                  <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2 shadow-lg flex gap-2 items-center max-w-xs">
                    <span className="text-sm text-red-700">{errorMessage}</span>
                    <button
                      onClick={() => setErrorMessage(null)}
                      className="text-red-500 hover:text-red-700"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}

              {/* Business Count Badge */}
              {businesses.length > 0 && (
                <div
                  className={`absolute left-20 z-10 ${
                    isMobile ? "bottom-20" : "bottom-4"
                  }`}
                >
                  <div className="bg-white/95 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg border border-gray-200 flex gap-2 items-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="32"
                      height="32"
                      fill="#000000"
                      viewBox="0 0 256 256"
                    >
                      <path d="M248,208H232V96a8,8,0,0,0,0-16H184V48a8,8,0,0,0,0-16H40a8,8,0,0,0,0,16V208H24a8,8,0,0,0,0,16H248a8,8,0,0,0,0-16ZM216,96V208H184V96ZM56,48H168V208H144V160a8,8,0,0,0-8-8H88a8,8,0,0,0-8,8v48H56Zm72,160H96V168h32ZM72,80a8,8,0,0,1,8-8H96a8,8,0,0,1,0,16H80A8,8,0,0,1,72,80Zm48,0a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H128A8,8,0,0,1,120,80ZM72,120a8,8,0,0,1,8-8H96a8,8,0,0,1,0,16H80A8,8,0,0,1,72,120Zm48,0a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H128A8,8,0,0,1,120,120Z"></path>
                    </svg>
                    <span className="text-sm font-medium text-gray-900">
                      <p>{businesses.length} businesses found</p>
                    </span>
                  </div>
                </div>
              )}
              {/* 3D/2D Toggle and Search Buttons */}
              <div
                className={`absolute flex flex-col gap-2 right-4 z-10 ${
                  isMobile ? "bottom-32" : "bottom-25"
                }`}
              >
                {/* Current Location Button */}
                <button
                  onClick={handleGetCurrentLocation}
                  className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white shadow-lg rounded-full p-3 transition-all duration-200 hover:scale-105"
                  title="Use Current Location"
                >
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                </button>

                {/* Analytics Button */}
                {businesses.length > 0 && (
                  <button
                    onClick={() => setCurrentView("analytics")}
                    className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white shadow-lg rounded-full p-3 transition-all duration-200 hover:scale-105"
                    title="View Analytics"
                  >
                    <svg
                      className="w-6 h-6 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                      />
                    </svg>
                  </button>
                )}

                {/* Save Search Button */}
                {businesses.length > 0 && (
                  <button
                    onClick={handleSaveSearch}
                    disabled={savingSearch}
                    className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white shadow-lg rounded-full p-3 transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                    title={savingSearch ? "Saving..." : "Save Search"}
                  >
                    <svg
                      className="w-6 h-6 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
                      />
                    </svg>
                  </button>
                )}
                {/* 3D/2D Toggle Button */}
                <button
                  onClick={handleToggleViewMode}
                  className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] shadow-lg rounded-full p-3 transition-all duration-200 hover:scale-105"
                  title="Toggle 3D/2D View"
                >
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        );
      case "competitor-analysis":
        return (
          <CompetitorAnalysisView
            businesses={businesses}
            onBack={() => setCurrentView("dashboard")}
          />
        );
      case "swot-analysis":
        return (
          <SWOTAnalysisView
            businesses={businesses}
            onBack={() => setCurrentView("dashboard")}
          />
        );
      case "pitch":
        return (
          <PitchView
            businesses={businesses}
            onBack={() => setCurrentView("dashboard")}
          />
        );
      case "reports":
        return <ReportsView businesses={businesses} />;
      case "analytics":
        return (
          <AnalyticsView
            businesses={businesses}
            recommendations={recommendations}
          />
        );
      case "settings":
        return <SettingsView />;
      case "help":
        return <HelpView />;
      default:
        return <ReportsView businesses={businesses} />;
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex bg-white">
        {!isMobile && (
          <Sidebar
            currentView={currentView}
            onViewChange={setCurrentView}
            isCollapsed={sidebarCollapsed}
            onToggleCollapse={setSidebarCollapsed}
          />
        )}
        <div className={isMobile ? "flex-1 pb-16" : "flex-1"}>
          {renderCurrentView()}
        </div>

        {/* Global Chatbot */}
        <GlobalChatbot
          businesses={businesses}
          center={center}
          radius={radius}
          currentView={currentView}
        />

        {/* Analysis Selection Popup */}
        {showAnalysisPopup && (
          <div className="fixed bottom-16 left-1/2 transform -translate-x-1/2 z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-xs w-full p-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-3 text-center">
                Choose Analysis Type
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => {
                    setCurrentView("competitor-analysis");
                    setShowAnalysisPopup(false);
                  }}
                  className="w-full bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white font-medium py-2 px-3 rounded-lg transition-colors duration-200 text-sm flex items-center justify-center"
                >
                  <Users className="w-4 h-4 mr-2" />
                  Competitor Analysis
                </button>
                <button
                  onClick={() => {
                    setCurrentView("swot-analysis");
                    setShowAnalysisPopup(false);
                  }}
                  className="w-full bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white font-medium py-2 px-3 rounded-lg transition-colors duration-200 text-sm flex items-center justify-center"
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  SWOT Analysis
                </button>
              </div>
              <button
                onClick={() => setShowAnalysisPopup(false)}
                className="w-full mt-3 text-gray-500 hover:text-gray-700 font-medium py-1 px-3 rounded-lg transition-colors duration-200 text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {isMobile && (
          <BottomNavbar
            currentView={currentView}
            onViewChange={handleViewChange}
          />
        )}
      </div>
    </ProtectedRoute>
  );
}
