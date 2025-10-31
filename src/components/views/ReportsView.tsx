"use client";

import React, { useState, useEffect } from "react";
import { FileText } from "lucide-react";
import {
  ReportTemplate,
  generatePDFReport,
  getReportTemplates,
  saveReportTemplate,
} from "@/services/businessService";
import { useAuth } from "@/contexts/AuthContext";

interface ReportsViewProps {
  businesses: any[];
  competitorMetrics?: any[];
  marketPositions?: any[];
  swotAnalyses?: any[];
  intelligence?: any;
}

const ReportsView: React.FC<ReportsViewProps> = ({
  businesses,
  competitorMetrics = [],
  marketPositions = [],
  swotAnalyses = [],
  intelligence,
}) => {
  const { user } = useAuth();
  const [templates, setTemplates] = useState<ReportTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [generating, setGenerating] = useState(false);
  const [hasPaid, setHasPaid] = useState(false); // TODO: Replace with actual subscription check

  useEffect(() => {
    if (user) {
      loadTemplates();
    }
  }, [user]);

  const loadTemplates = async () => {
    try {
      const loadedTemplates = await getReportTemplates(user!.uid);
      setTemplates(loadedTemplates);
      // Set default selected template to the first available template
      if (loadedTemplates.length > 0 && !selectedTemplate) {
        setSelectedTemplate(loadedTemplates[0].id);
      }
    } catch (error) {
      console.error("Error loading templates:", error);
      alert("There was an issue loading report templates. Please refresh the page.");
      setTemplates([]);
    }
  };

  const generateReport = async () => {
    console.log("🚀 Starting PDF report generation");
    console.log("Selected template:", selectedTemplate);
    console.log("User:", user);
    console.log("Available templates:", templates.map(t => ({ id: t.id, name: t.name })));

    if (!selectedTemplate || !user) {
      console.log("❌ Missing selectedTemplate or user");
      return;
    }

    const template = templates.find((t) => t.id === selectedTemplate);
    console.log("Found template:", template);

    if (!template) {
      console.log("❌ Template not found - checking localStorage directly");
      // Debug: Check localStorage directly
      const storageKey = `stratedge-templates-${user.uid}`;
      const storedTemplates = localStorage.getItem(storageKey);
      console.log("Direct localStorage check:", { key: storageKey, data: storedTemplates });
      return;
    }

    setGenerating(true);
    console.log("🔄 Set generating to true");

    try {
      const reportData = {
        businesses,
        competitorMetrics,
        marketPositions,
        swotAnalyses,
        intelligence,
        generatedAt: new Date().toISOString(),
        userId: user.uid,
      };

      console.log("📊 Report data prepared:", {
        businessesCount: businesses?.length || 0,
        competitorMetricsCount: competitorMetrics?.length || 0,
        marketPositionsCount: marketPositions?.length || 0,
        swotAnalysesCount: swotAnalyses?.length || 0,
        hasIntelligence: !!intelligence,
      });

      console.log("📡 Calling generatePDFReport API...");
      const result = await generatePDFReport(reportData, template, user.uid);
      console.log("📄 API response received:", result);

      // Create download link
      const link = document.createElement("a");
      link.href = result.downloadUrl;
      link.download = result.filename;
      console.log("🔗 Created download link:", { href: link.href, download: link.download });

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      console.log("✅ Download initiated");
      alert("Report downloaded successfully!");
    } catch (error) {
      console.error("❌ Error generating report:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      alert(`Failed to generate report: ${errorMessage}. Please try again.`);
    } finally {
      setGenerating(false);
      console.log("🔄 Set generating to false");
    }
  };



  return (
    <div className="flex-1 min-h-screen bg-gray-50 p-6 md:ml-15">
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl p-6 animate-fade-in-up shadow-lg border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <FileText className="w-6 h-6 mr-2 text-purple-600" />
            Reports & Analytics
          </h2>
        </div>

        {/* Content */}
        <div className="max-w-2xl">
          {!hasPaid ? (
            /* Pay Now Section */
            <div
              className="min-h-[400px] flex items-center justify-center animate-fade-in-up"
              style={{ animationDelay: "0.2s" }}
            >
              <div className="w-full max-w-md bg-gray-900/10 backdrop-blur-lg rounded-2xl p-8 border border-gray-300/20 shadow-2xl">
                <div className="text-center">
                  <div className="mb-6">
                    <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">🔒</span>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      Unlock Premium Reports
                    </h2>
                    <p className="text-gray-700 text-sm">
                      Generate comprehensive business reports with advanced analytics and insights.
                    </p>
                  </div>

                  <div className="mb-6">
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      ₱150
                    </div>
                    <div className="text-gray-600 text-sm">
                      ≈ $2.50 USD
                    </div>
                  </div>

                  <button
                    onClick={() => setHasPaid(true)} // TODO: Replace with actual payment flow
                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-6 py-3 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                  >
                    Pay Now to Unlock
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Generate Report */
            <div
              className="bg-gray-50 rounded-xl p-6 animate-fade-in-up border border-gray-200"
              style={{ animationDelay: "0.2s" }}
            >
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                📄 Generate Comprehensive Report
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Report Type
                  </label>
                    <select
                      value={selectedTemplate}
                      onChange={(e) => setSelectedTemplate(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Choose a report type...</option>
                      {templates.map((template) => (
                        <option key={template.id} value={template.id}>
                          {template.name}
                        </option>
                      ))}
                    </select>
                 </div>

                  <button
                    onClick={() => {
                      console.log("🔘 Generate PDF button clicked");
                      generateReport();
                    }}
                    disabled={!selectedTemplate || generating || templates.length === 0}
                     className="w-full bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white px-4 py-2 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                   {generating ? "Generating..." : "Generate & Download PDF"}
                 </button>
               </div>
             </div>
          )}
        </div>

        {/* Available Templates - Only show if paid */}
        {hasPaid && (
          <div
            className="bg-white rounded-2xl p-6 animate-fade-in-up shadow-lg border border-gray-200"
            style={{ animationDelay: "0.4s" }}
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              📋 Available Templates
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map((template, index) => (
                <div
                  key={template.id}
                  className={`rounded-xl p-4 border animate-fade-in-up ${
                    template.userId === 'system'
                      ? 'bg-purple-50 border-purple-200'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                  style={{ animationDelay: `${0.5 + index * 0.1}s` }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-900">
                      {template.name}
                    </h3>
                    {template.userId === 'system' && (
                      <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">
                        System
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    Type: {template.type.charAt(0).toUpperCase() + template.type.slice(1)}
                  </p>
                  <p className="text-sm text-gray-600 mb-2">
                    Sections: {template.sections.length}
                  </p>
                  {template.description && (
                    <p className="text-xs text-gray-500">
                      {template.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsView;
