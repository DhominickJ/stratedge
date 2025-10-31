"use client";

import React, { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { BarChart3 } from "lucide-react";
import {
  SWOTAnalysis,
  createSWOTAnalysis,
  getSWOTAnalyses,
  saveSWOTAnalysis,
  analyzeCompetitors,
  CompetitorMetrics,
  generatePDFReport,
  getReportTemplates,
} from "@/services/businessService";
import { useAuth } from "@/contexts/AuthContext";

// Declare puter globally
declare global {
  interface Window {
    puter: any;
  }
}

interface SWOTAnalysisViewProps {
  businesses: any[];
  onBack: () => void;
}

const SWOTAnalysisView: React.FC<SWOTAnalysisViewProps> = ({
  businesses,
  onBack,
}) => {
  const { user } = useAuth();
  const [swotAnalyses, setSwotAnalyses] = useState<SWOTAnalysis[]>([]);
  const [selectedBusiness, setSelectedBusiness] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [aiInsights, setAiInsights] = useState<any>(null);
  const [generatingInsights, setGeneratingInsights] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedAnalysis, setSelectedAnalysis] = useState<SWOTAnalysis | null>(
    null
  );
  const [competitorMetrics, setCompetitorMetrics] = useState<
    CompetitorMetrics[]
  >([]);

  // Report generation state
  const [generatingReport, setGeneratingReport] = useState(false);

  // SWOT AI Chatbot state
  const [activeTab, setActiveTab] = useState<"analysis" | "chat">("analysis");
  const [selectedChatBusiness, setSelectedChatBusiness] = useState<string>("");
  const [chatMessages, setChatMessages] = useState<
    Array<{
      role: "user" | "assistant";
      content: string;
      clarificationQuestions?: string[];
    }>
  >([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [showClarification, setShowClarification] = useState(false);
  const [puterLoaded, setPuterLoaded] = useState(false);

  // SWOT Chart Data
  const [swotChartData, setSwotChartData] = useState<{
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  }>({
    strengths: [],
    weaknesses: [],
    opportunities: [],
    threats: [],
  });

  // Load Puter.js script
  useEffect(() => {
    const loadPuter = async () => {
      if (typeof window !== "undefined") {
        if (window.puter) {
          console.log("Puter.js already available");
          setPuterLoaded(true);
          return;
        }

        console.log("Loading puter.js script...");
        const script = document.createElement("script");
        script.src = "https://js.puter.com/v2/";
        script.async = true;

        const loadPromise = new Promise<void>((resolve, reject) => {
          script.onload = () => {
            console.log(
              "Puter.js script loaded, waiting for initialization..."
            );
            // Wait for puter to fully initialize
            setTimeout(() => {
              if (window.puter && window.puter.ai && window.puter.ai.chat) {
                console.log("Puter.js fully initialized");
                resolve();
              } else {
                console.warn("Puter.js loaded but not fully initialized");
                resolve(); // Still resolve, might work later
              }
            }, 2000);
          };
          script.onerror = () => {
            console.error("Failed to load puter.js script");
            reject(new Error("Failed to load AI service"));
          };
        });

        document.head.appendChild(script);

        try {
          await loadPromise;
          setPuterLoaded(true);
        } catch (error) {
          console.error("Error loading puter.js:", error);
          setPuterLoaded(false);
        }
      }
    };

    loadPuter();
  }, []);

  useEffect(() => {
    if (user) {
      loadSWOTAnalyses();
    }
  }, [user]);

  useEffect(() => {
    if (businesses.length > 0) {
      loadCompetitorMetrics();
    }
  }, [businesses]);

  const loadSWOTAnalyses = async () => {
    try {
      const analyses = await getSWOTAnalyses(user!.uid);
      setSwotAnalyses(analyses);
    } catch (error) {
      console.error("Error loading SWOT analyses:", error);
    }
  };

  // Optional: Load competitor metrics if available (no longer required for SWOT)
  const loadCompetitorMetrics = async () => {
    try {
      console.log(
        "Loading competitor metrics for",
        businesses.length,
        "businesses (optional)"
      );
      const metrics = await analyzeCompetitors(businesses);
      console.log(
        "Competitor metrics loaded successfully:",
        metrics.length,
        "metrics"
      );
      setCompetitorMetrics(metrics);
    } catch (error) {
      console.error("Error loading competitor metrics:", error);
      // Don't set error - competitor data is optional now
      console.log(
        "Competitor data not available - SWOT analysis will proceed without it"
      );
    }
  };

  const handleGenerateSWOT = async () => {
    if (!selectedBusiness) {
      setError("Please select a business first.");
      return;
    }

    const business = businesses.find((b) => b.placeId === selectedBusiness);
    if (!business) {
      setError("Selected business not found.");
      return;
    }

    if (
      !puterLoaded ||
      !window.puter ||
      !window.puter.ai ||
      !window.puter.ai.chat
    ) {
      setError("AI service not loaded. Please wait a moment and try again.");
      return;
    }

    setGenerating(true);
    setError(null);
    try {
      console.log("Starting SWOT analysis for business:", business.name);
      console.log(
        "Using competitor data:",
        competitorMetrics?.length || 0,
        "metrics"
      );

      const analysis = await createSWOTAnalysis(
        business.placeId,
        business.name,
        competitorMetrics // Optional - will work without it
      );
      console.log("SWOT analysis completed successfully");

      // Save the analysis to the database
      try {
        const savedId = await saveSWOTAnalysis(analysis, user!.uid);
        const savedAnalysis = { ...analysis, id: savedId };
        setSwotAnalyses((prev) => [savedAnalysis, ...prev]);
        console.log("SWOT analysis saved to database with ID:", savedId);
      } catch (saveError) {
        console.error("Error saving SWOT analysis to database:", saveError);
        // Still add to local state even if save fails
        setSwotAnalyses((prev) => [analysis, ...prev]);
      }

      setSelectedBusiness("");
    } catch (error) {
      console.error("Error generating SWOT analysis:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";

      // Try to create a fallback analysis if AI fails
      try {
        const fallbackAnalysis = {
          id: business.placeId,
          businessId: business.placeId,
          businessName: business.name,
          strengths: [
            "Established business presence",
            "Local market knowledge",
            "Customer loyalty base",
            "Operational experience",
          ],
          weaknesses: [
            "Limited digital presence",
            "Resource constraints",
            "Market competition",
            "Economic factors",
          ],
          opportunities: [
            "Digital transformation",
            "Market expansion",
            "Service diversification",
            "Partnership opportunities",
          ],
          threats: [
            "Economic uncertainty",
            "Increasing competition",
            "Changing customer preferences",
            "Regulatory changes",
          ],
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        // Save the fallback analysis to the database
        const savedId = await saveSWOTAnalysis(fallbackAnalysis, user!.uid);
        const savedFallback = { ...fallbackAnalysis, id: savedId };
        setSwotAnalyses((prev) => [savedFallback, ...prev]);
        setSelectedBusiness("");
        console.log("Fallback SWOT analysis saved to database");
      } catch (fallbackError) {
        console.error("Error creating fallback SWOT analysis:", fallbackError);
        setError(`Failed to generate SWOT analysis: ${errorMessage}`);
        alert(`Failed to generate SWOT analysis: ${errorMessage}`);
      }
    } finally {
      setGenerating(false);
    }
  };

  // AI-powered strategic insights generation
  const generateStrategicInsights = async (analysis: SWOTAnalysis) => {
    if (!analysis) return;

    if (
      !puterLoaded ||
      !window.puter ||
      !window.puter.ai ||
      !window.puter.ai.chat
    ) {
      console.log("Puter.js not ready for strategic insights");
      return;
    }

    setGeneratingInsights(true);
    try {
      const competitorContext =
        competitorMetrics.length > 0
          ? `
Competitor Analysis Data:
${JSON.stringify(competitorMetrics, null, 2)}

Use this competitor data to inform your strategic recommendations:
- Compare the business's performance against competitors
- Identify specific competitive advantages and disadvantages
- Consider market positioning relative to competitors
- Factor in competitor growth rates and market share
`
          : "";

      const prompt = `
Based on this SWOT analysis for ${
        analysis.businessName
      }, provide comprehensive strategic insights and recommendations:

SWOT Analysis:
Strengths: ${analysis.strengths.join(", ")}
Weaknesses: ${analysis.weaknesses.join(", ")}
Opportunities: ${analysis.opportunities.join(", ")}
Threats: ${analysis.threats.join(", ")}

${competitorContext}

Please provide:
1. **Strategic Recommendations**: 3-5 actionable strategies based on the SWOT and competitor analysis
2. **Competitive Advantages**: How to leverage strengths and opportunities against competitors
3. **Risk Mitigation**: Strategies to address weaknesses and threats, considering competitive landscape
4. **Market Opportunities**: Specific opportunities to pursue, including market gaps identified from competitor analysis
5. **Action Plan**: Prioritized next steps (short-term and long-term) with competitive considerations
6. **Success Metrics**: How to measure the effectiveness of strategies against competitors

Format the response as a JSON object with these keys: strategicRecommendations, competitiveAdvantages, riskMitigation, marketOpportunities, actionPlan, successMetrics
`;

      const response = await window.puter.ai.chat(prompt, { model: "claude" });

      // Extract the text content from Claude's response format
      let text = "";
      try {
        text = response.message.content[0].text;
        if (!text) {
          throw new Error("No response received from AI.");
        }
      } catch (parseError) {
        console.error("Error parsing AI response:", parseError);
        throw new Error("Error processing AI response. Please try again.");
      }

      // Parse the JSON response
      const insights = JSON.parse(text.replace(/```json\n?|\n?```/g, ""));
      setAiInsights(insights);
    } catch (error) {
      console.error("Error generating AI insights:", error);
      alert("Failed to generate strategic insights. Please try again.");
    } finally {
      setGeneratingInsights(false);
    }
  };

  // AI-powered competitive analysis
  const generateCompetitiveAnalysis = async (analysis: SWOTAnalysis) => {
    if (!analysis) return;

    if (
      !puterLoaded ||
      !window.puter ||
      !window.puter.ai ||
      !window.puter.ai.chat
    ) {
      console.log("Puter.js not ready for competitive analysis");
      return;
    }

    setGeneratingInsights(true);
    try {
      const competitorContext =
        competitorMetrics.length > 0
          ? `
Detailed Competitor Metrics:
${JSON.stringify(competitorMetrics, null, 2)}

Use this specific competitor data to provide detailed analysis:
- Compare market share, customer satisfaction, brand strength, and growth rates
- Identify direct competitors and their relative strengths
- Analyze pricing and positioning strategies
- Consider digital presence and market trends
`
          : `
No specific competitor data available - provide general competitive analysis based on:
- Industry trends and market conditions
- General competitive landscape for this business type
- Common challenges and opportunities in the sector
- Strategic positioning recommendations
`;

      const prompt = `
Analyze the competitive landscape for ${
        analysis.businessName
      } based on this SWOT analysis and competitor data:

SWOT Analysis:
Strengths: ${analysis.strengths.join(", ")}
Weaknesses: ${analysis.weaknesses.join(", ")}
Opportunities: ${analysis.opportunities.join(", ")}
Threats: ${analysis.threats.join(", ")}

${competitorContext}

Provide a detailed competitive analysis including:
1. **Market Position**: Current competitive position relative to key competitors
2. **Competitive Threats**: Key competitors, their advantages, and specific threats they pose
3. **Differentiation Strategy**: How to stand out from competitors based on data
4. **Market Gaps**: Unmet customer needs or underserved segments identified from competitor analysis
5. **Competitive Intelligence**: What competitors are likely doing and how to counter them

Format as JSON with keys: marketPosition, competitiveThreats, differentiationStrategy, marketGaps, competitiveIntelligence
`;

      const response = await window.puter.ai.chat(prompt, { model: "claude" });

      // Extract the text content from Claude's response format
      let text = "";
      try {
        text = response.message.content[0].text;
        if (!text) {
          throw new Error("No response received from AI.");
        }
      } catch (parseError) {
        console.error("Error parsing AI response:", parseError);
        throw new Error("Error processing AI response. Please try again.");
      }

      const competitiveAnalysis = JSON.parse(
        text.replace(/```json\n?|\n?```/g, "")
      );
      setAiInsights((prev: any) => ({ ...prev, competitiveAnalysis }));
    } catch (error) {
      console.error("Error generating competitive analysis:", error);
    } finally {
      setGeneratingInsights(false);
    }
  };

  const renderSWOTMatrix = (analysis: SWOTAnalysis) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Strengths */}
      <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-green-800 mb-4 flex items-center">
          <span className="text-2xl mr-2">💪</span>
          Strengths
        </h3>
        <ul className="space-y-2">
          {analysis.strengths.map((strength, index) => (
            <li key={index} className="flex items-start">
              <span className="text-green-600 mr-2">•</span>
              <span className="text-green-700">{strength}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Weaknesses */}
      <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-red-800 mb-4 flex items-center">
          <span className="text-2xl mr-2">⚠️</span>
          Weaknesses
        </h3>
        <ul className="space-y-2">
          {analysis.weaknesses.map((weakness, index) => (
            <li key={index} className="flex items-start">
              <span className="text-red-600 mr-2">•</span>
              <span className="text-red-700">{weakness}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Opportunities */}
      <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-blue-800 mb-4 flex items-center">
          <span className="text-2xl mr-2">🚀</span>
          Opportunities
        </h3>
        <ul className="space-y-2">
          {analysis.opportunities.map((opportunity, index) => (
            <li key={index} className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              <span className="text-blue-700">{opportunity}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Threats */}
      <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-yellow-800 mb-4 flex items-center">
          <span className="text-2xl mr-2">⚡</span>
          Threats
        </h3>
        <ul className="space-y-2">
          {analysis.threats.map((threat, index) => (
            <li key={index} className="flex items-start">
              <span className="text-yellow-600 mr-2">•</span>
              <span className="text-yellow-700">{threat}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  const generateSWOTClarificationQuestions = (
    userMessage: string
  ): string[] => {
    const questions: string[] = [];

    if (
      userMessage.toLowerCase().includes("strength") ||
      userMessage.toLowerCase().includes("strong")
    ) {
      questions.push(
        "💪 How can we **leverage these strengths** more effectively?"
      );
      questions.push("📊 What **metrics** show the impact of these strengths?");
      questions.push("🔄 How do these strengths **compare to competitors**?");
    }

    if (
      userMessage.toLowerCase().includes("weakness") ||
      userMessage.toLowerCase().includes("weak")
    ) {
      questions.push("🎯 What **action plan** can address these weaknesses?");
      questions.push("⏰ What's the **timeline** for improvement?");
      questions.push("💰 What **resources** are needed to fix these issues?");
    }

    if (
      userMessage.toLowerCase().includes("opportunity") ||
      userMessage.toLowerCase().includes("opportunit")
    ) {
      questions.push(
        "🚀 What's the **priority order** for these opportunities?"
      );
      questions.push(
        "📈 What are the **expected outcomes** of pursuing these?"
      );
      questions.push(
        "⚡ What's the **implementation timeline** for these opportunities?"
      );
    }

    if (
      userMessage.toLowerCase().includes("threat") ||
      userMessage.toLowerCase().includes("risk")
    ) {
      questions.push(
        "🛡️ What **mitigation strategies** can reduce these threats?"
      );
      questions.push("📊 How **likely** are these threats to occur?");
      questions.push("🔍 What **early warning signs** should we monitor?");
    }

    if (
      userMessage.toLowerCase().includes("strategy") ||
      userMessage.toLowerCase().includes("recommend")
    ) {
      questions.push("📋 Can you create a **detailed action plan**?");
      questions.push("📊 What **KPIs** should we track for success?");
      questions.push("👥 Who should be **responsible** for implementation?");
    }

    if (questions.length === 0) {
      questions.push(
        "🔍 Would you like me to analyze this from a **different angle**?"
      );
      questions.push("📊 Should I provide **specific examples** or data?");
      questions.push("🎯 Would you like **actionable recommendations**?");
    }

    return questions.slice(0, 3);
  };

  const sendSWOTMessage = async () => {
    if (!chatInput.trim() || !selectedChatBusiness) return;

    const userMessage = chatInput.trim();
    setChatInput("");
    setChatMessages((prev) => [
      ...prev,
      { role: "user", content: userMessage },
    ]);
    setChatLoading(true);

    try {
      const business = businesses.find(
        (b) => b.placeId === selectedChatBusiness
      );
      if (!business) return;

      // Get existing SWOT analysis if available
      const existingAnalysis = swotAnalyses.find(
        (analysis) => analysis.businessName === business.name
      );

      const swotContext = existingAnalysis
        ? `
## 📋 Existing SWOT Analysis
**Strengths:**
${existingAnalysis.strengths.map((s) => `- ${s}`).join("\n")}

**Weaknesses:**
${existingAnalysis.weaknesses.map((w) => `- ${w}`).join("\n")}

**Opportunities:**
${existingAnalysis.opportunities.map((o) => `- ${o}`).join("\n")}

**Threats:**
${existingAnalysis.threats.map((t) => `- ${t}`).join("\n")}
`
        : "";

      const competitorContext =
        competitorMetrics.length > 0
          ? `
## 🏢 Competitor Analysis
${competitorMetrics
  .slice(0, 3)
  .map((comp) => `- **${comp.name}**: ${comp.category}`)
  .join("\n")}
`
          : "";

      const prompt = `# SWOT Analysis Assistant

## 🎯 Business Details
- **Business**: ${business.name}
- **Category**: ${business.category}
- **Location**: ${business.vicinity}
- **Rating**: ${business.rating || "Not rated"}
- **Total businesses in area**: ${businesses.length}

${swotContext}
${competitorContext}

## 💬 User Question
${userMessage}

## 📋 Instructions
Provide a comprehensive SWOT analysis response focusing on the user's question. Use markdown formatting for better readability:

- Use **bold** for SWOT items that should appear in the chart (e.g., **strong brand reputation**, **limited marketing budget**)
- Use bullet points (-) for lists
- Use numbered lists (1., 2., 3.) for steps
- Use ### for section headers
- Be specific and actionable
- Reference the business data provided
- Keep responses focused and relevant

**IMPORTANT**: Enclose specific SWOT items in **double asterisks** so they appear in the visual chart alongside the chat.

Format your response professionally and provide actionable insights.`;

      const response = await window.puter.ai.chat(prompt, { model: "claude" });

      // Extract only the text content from Claude's response format
      let aiResponse = "";
      try {
        aiResponse = response.message.content[0].text;
        if (!aiResponse) {
          aiResponse = "No response received from AI.";
        }
      } catch (parseError) {
        console.error("Error parsing AI response:", parseError);
        aiResponse = "Error processing AI response. Please try again.";
      }

      // Extract SWOT data from response and update chart
      extractSWOTFromResponse(aiResponse);

      // Generate clarification questions
      const clarificationQuestions =
        generateSWOTClarificationQuestions(userMessage);

      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: aiResponse,
          clarificationQuestions,
        },
      ]);

      // Show clarification questions after a delay
      setTimeout(() => {
        setShowClarification(true);
      }, 1000);
    } catch (error) {
      console.error("Error sending SWOT chat message:", error);
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Sorry, I encountered an error analyzing this business. Please try again.",
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleSWOTClarificationClick = (question: string) => {
    setChatInput(question);
    setShowClarification(false);
  };

  const handleDownloadSWOTReport = async (analysis: SWOTAnalysis) => {
    if (!user) {
      setError("User not authenticated.");
      return;
    }

    const selectedBusiness = businesses.find(b => b.placeId === analysis.businessId);
    if (!selectedBusiness) {
      setError("Selected business not found.");
      return;
    }

    setGeneratingReport(true);
    setError(null);

    try {
      // Get the SWOT template
      const templates = await getReportTemplates(user.uid);
      const swotTemplate = templates.find(t => t.type === 'swot');

      if (!swotTemplate) {
        throw new Error("SWOT report template not found.");
      }

      // Prepare report data for SWOT report
      const reportData = {
        selectedBusiness,
        swotAnalyses: [analysis],
        competitorMetrics: competitorMetrics.slice(0, 5), // Include top competitors
        generatedAt: new Date().toISOString(),
        userId: user.uid,
      };

      console.log("📊 Generating SWOT report with data:", {
        selectedBusiness: selectedBusiness.name,
        swotAnalysis: analysis.businessName,
        competitorCount: competitorMetrics.length,
      });

      const result = await generatePDFReport(reportData, swotTemplate, user.uid);
      console.log("📄 SWOT report generated successfully:", result);

      // Create download link
      const link = document.createElement("a");
      link.href = result.downloadUrl;
      link.download = result.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

    } catch (error) {
      console.error("Error generating SWOT report:", error);
      setError("Failed to generate SWOT report. Please try again.");
    } finally {
      setGeneratingReport(false);
    }
  };

  const initializeSWOTChat = (businessId: string) => {
    const business = businesses.find((b) => b.placeId === businessId);
    if (!business) return;

    const welcomeMessage = `# 🎯 SWOT Analysis Assistant

Hello! I'm here to help you analyze **${business.name}** using SWOT methodology.

## 📊 Business Overview
- **Name**: ${business.name}
- **Type**: ${business.category}
- **Location**: ${business.vicinity}
- **Rating**: ${business.rating || "Not available"}

## 💡 What I Can Help With
Ask me questions about:
- **Strengths** - What makes this business strong?
- **Weaknesses** - Areas for improvement
- **Opportunities** - Growth potential
- **Threats** - External challenges
- **Strategic recommendations** based on the analysis

*Try asking: "What are the main strengths of this business?" or "What opportunities exist for growth?"*`;

    setChatMessages([{ role: "assistant", content: welcomeMessage }]);
    setSelectedChatBusiness(businessId);

    // Reset chart data for new business
    setSwotChartData({
      strengths: [],
      weaknesses: [],
      opportunities: [],
      threats: [],
    });

    // Automatically generate initial SWOT analysis
    setTimeout(() => {
      performInitialSWOTAnalysis(business);
    }, 1000);
  };

  const performInitialSWOTAnalysis = async (business: any) => {
    console.log("Starting initial SWOT analysis for:", business.name);
    console.log("Puter.js status:", {
      puterLoaded,
      puterAvailable: !!window.puter,
      aiAvailable: !!window.puter?.ai,
      chatAvailable: !!window.puter?.ai?.chat,
    });

    if (
      !puterLoaded ||
      !window.puter ||
      !window.puter.ai ||
      !window.puter.ai.chat
    ) {
      console.log("Puter.js not ready for SWOT analysis - skipping");
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `I've prepared the SWOT analysis interface for **${business.name}**. The AI service is still loading, but you can ask me questions about this business directly!`,
        },
      ]);
      return;
    }

    setChatLoading(true);

    try {
      // Check if we already have a SWOT analysis for this business
      const existingAnalysis = swotAnalyses.find(
        (analysis) => analysis.businessName === business.name
      );

      let analysisData: SWOTAnalysis;
      if (existingAnalysis) {
        analysisData = existingAnalysis;
      } else {
        // Generate new analysis if none exists
        try {
          analysisData = await createSWOTAnalysis(
            business.placeId,
            business.name,
            competitorMetrics
          );

          // Save the analysis to the database
          try {
            const savedId = await saveSWOTAnalysis(analysisData, user!.uid);
            analysisData = { ...analysisData, id: savedId };
            console.log("SWOT analysis saved to database with ID:", savedId);
          } catch (saveError) {
            console.error("Error saving SWOT analysis to database:", saveError);
          }

          setSwotAnalyses((prev) => [analysisData, ...prev]);
        } catch (aiError) {
          console.warn("AI SWOT analysis failed, using fallback:", aiError);
          // Create a basic fallback analysis
          analysisData = {
            id: business.placeId,
            businessId: business.placeId,
            businessName: business.name,
            strengths: [
              "Established business presence",
              "Local market knowledge",
              "Customer loyalty base",
              "Operational experience",
            ],
            weaknesses: [
              "Limited digital presence",
              "Resource constraints",
              "Market competition",
              "Economic factors",
            ],
            opportunities: [
              "Digital transformation",
              "Market expansion",
              "Service diversification",
              "Partnership opportunities",
            ],
            threats: [
              "Economic uncertainty",
              "Increasing competition",
              "Changing customer preferences",
              "Regulatory changes",
            ],
            createdAt: new Date(),
            updatedAt: new Date(),
          };

          // Save the fallback analysis to the database
          try {
            const savedId = await saveSWOTAnalysis(analysisData, user!.uid);
            analysisData = { ...analysisData, id: savedId };
            console.log("Fallback SWOT analysis saved to database with ID:", savedId);
          } catch (saveError) {
            console.error("Error saving fallback SWOT analysis to database:", saveError);
          }

          setSwotAnalyses((prev) => [analysisData, ...prev]);
        }
      }

      // Create formatted response with bold text for chart extraction
      const formattedResponse = `# 📊 Initial SWOT Analysis for **${
        business.name
      }**

## 💪 **Strengths**
${analysisData.strengths.map((s) => `- **${s}**`).join("\n")}

## ⚠️ **Weaknesses**
${analysisData.weaknesses.map((w) => `- **${w}**`).join("\n")}

## 🚀 **Opportunities**
${analysisData.opportunities.map((o) => `- **${o}**`).join("\n")}

## 🛡️ **Threats**
${analysisData.threats.map((t) => `- **${t}**`).join("\n")}

---
*This analysis is automatically generated. Ask me specific questions for more detailed insights!*`;

      // Extract SWOT data from the formatted response
      extractSWOTFromResponse(formattedResponse);

      // Add the analysis to chat
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: formattedResponse,
          clarificationQuestions: [
            "💪 What are the most important **strengths** to focus on?",
            "🎯 How can we address these **weaknesses**?",
            "🚀 What **opportunities** should we prioritize?",
            "🛡️ How can we mitigate these **threats**?",
          ],
        },
      ]);
    } catch (error) {
      console.error("Error performing initial SWOT analysis:", error);
      console.error("Error details:", {
        message: error instanceof Error ? error.message : "Unknown error",
        stack: error instanceof Error ? error.stack : "No stack trace",
        error,
      });

      // Provide fallback message
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `I've prepared the SWOT analysis interface for **${business.name}**. There was an issue with the AI service, but you can still ask me questions about this business directly! Try asking: "What are the main strengths of this business?"`,
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  // Extract SWOT data from AI response and update chart
  const extractSWOTFromResponse = (aiResponse: string) => {
    const extractedData = {
      strengths: [] as string[],
      weaknesses: [] as string[],
      opportunities: [] as string[],
      threats: [] as string[],
    };

    // Extract only text enclosed in **bold** markdown
    const boldTextRegex = /\*\*([^*]+)\*\*/g;
    const boldTexts: string[] = [];
    let match;

    while ((match = boldTextRegex.exec(aiResponse)) !== null) {
      boldTexts.push(match[1].trim());
    }

    // Categorize bold text based on context and content
    boldTexts.forEach((text) => {
      const lowerText = text.toLowerCase();

      // Skip if it's just a category header
      if (
        [
          "strengths",
          "weaknesses",
          "opportunities",
          "threats",
          "strength",
          "weakness",
          "opportunity",
          "threat",
        ].includes(lowerText)
      ) {
        return;
      }

      // Determine category based on surrounding context or content analysis
      const contextBefore = aiResponse
        .substring(
          Math.max(0, aiResponse.indexOf(`**${text}**`) - 200),
          aiResponse.indexOf(`**${text}**`)
        )
        .toLowerCase();

      if (
        contextBefore.includes("strength") ||
        lowerText.includes("strong") ||
        lowerText.includes("advantage") ||
        lowerText.includes("capability")
      ) {
        extractedData.strengths.push(text);
      } else if (
        contextBefore.includes("weakness") ||
        lowerText.includes("weak") ||
        lowerText.includes("limitation") ||
        lowerText.includes("disadvantage")
      ) {
        extractedData.weaknesses.push(text);
      } else if (
        contextBefore.includes("opportunit") ||
        lowerText.includes("growth") ||
        lowerText.includes("potential") ||
        lowerText.includes("expand")
      ) {
        extractedData.opportunities.push(text);
      } else if (
        contextBefore.includes("threat") ||
        lowerText.includes("risk") ||
        lowerText.includes("competition") ||
        lowerText.includes("challenge")
      ) {
        extractedData.threats.push(text);
      } else {
        // If no clear category, try to infer from content
        if (
          lowerText.includes("strong") ||
          lowerText.includes("good at") ||
          lowerText.includes("excellent")
        ) {
          extractedData.strengths.push(text);
        } else if (
          lowerText.includes("weak") ||
          lowerText.includes("poor") ||
          lowerText.includes("lacking")
        ) {
          extractedData.weaknesses.push(text);
        } else if (
          lowerText.includes("opportunity") ||
          lowerText.includes("potential") ||
          lowerText.includes("market")
        ) {
          extractedData.opportunities.push(text);
        } else if (
          lowerText.includes("threat") ||
          lowerText.includes("risk") ||
          lowerText.includes("competition")
        ) {
          extractedData.threats.push(text);
        }
      }
    });

    // Update chart data if we found any SWOT items
    if (
      extractedData.strengths.length > 0 ||
      extractedData.weaknesses.length > 0 ||
      extractedData.opportunities.length > 0 ||
      extractedData.threats.length > 0
    ) {
      setSwotChartData((prevData) => ({
        strengths: [
          ...new Set([...prevData.strengths, ...extractedData.strengths]),
        ],
        weaknesses: [
          ...new Set([...prevData.weaknesses, ...extractedData.weaknesses]),
        ],
        opportunities: [
          ...new Set([
            ...prevData.opportunities,
            ...extractedData.opportunities,
          ]),
        ],
        threats: [...new Set([...prevData.threats, ...extractedData.threats])],
      }));
    }
  };

  // SWOT Chart Component
  const SWOTChart = ({ data }: { data: typeof swotChartData }) => {
    const totalItems =
      data.strengths.length +
      data.weaknesses.length +
      data.opportunities.length +
      data.threats.length;

    if (totalItems === 0) {
      return (
        <div className="flex items-center justify-center h-full text-gray-500">
          <div className="text-center">
            <div className="text-4xl mb-2">📊</div>
            <p className="text-sm">SWOT Analysis Chart</p>
            <p className="text-xs mt-1">Ask questions to populate the chart</p>
          </div>
        </div>
      );
    }

    return (
      <div className="h-full flex flex-col">
        <div className="text-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            📊 SWOT Analysis
          </h3>
          <p className="text-sm text-gray-600">
            {totalItems} insights collected
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 flex-1">
          {/* Strengths */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <div className="flex items-center mb-2">
              <span className="text-green-600 text-lg mr-2">💪</span>
              <h4 className="text-sm font-semibold text-green-800">
                Strengths
              </h4>
              <span className="ml-auto bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                {data.strengths.length}
              </span>
            </div>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {data.strengths.map((item, index) => (
                <div
                  key={index}
                  className="text-xs text-green-700 bg-green-100 px-2 py-1 rounded"
                  title={item.length > 40 ? item : undefined}
                >
                  {item.length > 40 ? `${item.substring(0, 40)}...` : item}
                </div>
              ))}
            </div>
          </div>

          {/* Weaknesses */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <div className="flex items-center mb-2">
              <span className="text-red-600 text-lg mr-2">⚠️</span>
              <h4 className="text-sm font-semibold text-red-800">Weaknesses</h4>
              <span className="ml-auto bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
                {data.weaknesses.length}
              </span>
            </div>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {data.weaknesses.map((item, index) => (
                <div
                  key={index}
                  className="text-xs text-red-700 bg-red-100 px-2 py-1 rounded"
                  title={item.length > 40 ? item : undefined}
                >
                  {item.length > 40 ? `${item.substring(0, 40)}...` : item}
                </div>
              ))}
            </div>
          </div>

          {/* Opportunities */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center mb-2">
              <span className="text-blue-600 text-lg mr-2">🚀</span>
              <h4 className="text-sm font-semibold text-blue-800">
                Opportunities
              </h4>
              <span className="ml-auto bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                {data.opportunities.length}
              </span>
            </div>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {data.opportunities.map((item, index) => (
                <div
                  key={index}
                  className="text-xs text-blue-700 bg-blue-100 px-2 py-1 rounded"
                  title={item.length > 40 ? item : undefined}
                >
                  {item.length > 40 ? `${item.substring(0, 40)}...` : item}
                </div>
              ))}
            </div>
          </div>

          {/* Threats */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <div className="flex items-center mb-2">
              <span className="text-yellow-600 text-lg mr-2">🛡️</span>
              <h4 className="text-sm font-semibold text-yellow-800">Threats</h4>
              <span className="ml-auto bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
                {data.threats.length}
              </span>
            </div>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {data.threats.map((item, index) => (
                <div
                  key={index}
                  className="text-xs text-yellow-700 bg-yellow-100 px-2 py-1 rounded"
                  title={item.length > 40 ? item : undefined}
                >
                  {item.length > 40 ? `${item.substring(0, 40)}...` : item}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="mt-4 pt-3 border-t border-gray-200">
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="text-xs">
              <div className="font-semibold text-green-600">
                {data.strengths.length}
              </div>
              <div className="text-gray-500">Strengths</div>
            </div>
            <div className="text-xs">
              <div className="font-semibold text-red-600">
                {data.weaknesses.length}
              </div>
              <div className="text-gray-500">Weaknesses</div>
            </div>
            <div className="text-xs">
              <div className="font-semibold text-blue-600">
                {data.opportunities.length}
              </div>
              <div className="text-gray-500">Opportunities</div>
            </div>
            <div className="text-xs">
              <div className="font-semibold text-yellow-600">
                {data.threats.length}
              </div>
              <div className="text-gray-500">Threats</div>
           </div>

           {/* Saved SWOT Analyses */}
           {swotAnalyses.length > 0 && (
             <div className="bg-white rounded-2xl shadow-lg p-6 animate-fade-in-up border border-gray-200">
               <div className="flex items-center justify-between mb-6">
                 <h2 className="text-2xl font-bold text-gray-900">
                   📋 Saved SWOT Analyses
                 </h2>
               </div>

               <div className="space-y-4">
                 {swotAnalyses.map((analysis) => (
                   <div key={analysis.id} className="border border-gray-200 rounded-lg p-4">
                     <div className="flex items-center justify-between mb-4">
                       <div>
                         <h3 className="text-lg font-semibold text-gray-900">
                           {analysis.businessName}
                         </h3>
                         <p className="text-sm text-gray-600">
                           Created: {new Date(analysis.createdAt).toLocaleDateString()}
                         </p>
                       </div>
                       <button
                         onClick={() => handleDownloadSWOTReport(analysis)}
                         disabled={generatingReport}
                          className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center space-x-2"
                       >
                         {generatingReport ? (
                           <>
                             <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                             <span>Generating...</span>
                           </>
                         ) : (
                           <>
                             <span>📄</span>
                             <span>Download Report</span>
                           </>
                         )}
                       </button>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                         <h4 className="text-sm font-semibold text-green-800 mb-2">💪 Strengths</h4>
                         <ul className="text-xs text-green-700 space-y-1">
                           {analysis.strengths.slice(0, 3).map((item, index) => (
                             <li key={index}>• {item}</li>
                           ))}
                           {analysis.strengths.length > 3 && (
                             <li className="text-green-600">...and {analysis.strengths.length - 3} more</li>
                           )}
                         </ul>
                       </div>

                       <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                         <h4 className="text-sm font-semibold text-red-800 mb-2">⚠️ Weaknesses</h4>
                         <ul className="text-xs text-red-700 space-y-1">
                           {analysis.weaknesses.slice(0, 3).map((item, index) => (
                             <li key={index}>• {item}</li>
                           ))}
                           {analysis.weaknesses.length > 3 && (
                             <li className="text-red-600">...and {analysis.weaknesses.length - 3} more</li>
                           )}
                         </ul>
                       </div>

                       <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                         <h4 className="text-sm font-semibold text-blue-800 mb-2">🚀 Opportunities</h4>
                         <ul className="text-xs text-blue-700 space-y-1">
                           {analysis.opportunities.slice(0, 3).map((item, index) => (
                             <li key={index}>• {item}</li>
                           ))}
                           {analysis.opportunities.length > 3 && (
                             <li className="text-blue-600">...and {analysis.opportunities.length - 3} more</li>
                           )}
                         </ul>
                       </div>

                       <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                         <h4 className="text-sm font-semibold text-yellow-800 mb-2">⚡ Threats</h4>
                         <ul className="text-xs text-yellow-700 space-y-1">
                           {analysis.threats.slice(0, 3).map((item, index) => (
                             <li key={index}>• {item}</li>
                           ))}
                           {analysis.threats.length > 3 && (
                             <li className="text-yellow-600">...and {analysis.threats.length - 3} more</li>
                           )}
                         </ul>
                       </div>
                     </div>
                   </div>
                 ))}
               </div>
             </div>
           )}
         </div>
       </div>
     </div>
   );
 };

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
              Please search for businesses first before creating SWOT analyses.
            </p>
            <button
              onClick={onBack}
              className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white px-6 py-3 rounded-lg font-medium transition-all duration-200"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-screen bg-gray-50 p-6 md:ml-15">
      <div className="space-y-6">
        {/* Main SWOT Content */}
        <div className="space-y-6">
          {/* Header */}
          <div className="bg-white rounded-2xl p-6 animate-fade-in-up shadow-lg border border-gray-200">
            <div className="flex items-center justify-between mb-6">
               <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                 <BarChart3 className="w-6 h-6 mr-2 text-purple-600" />
                 SWOT Analysis
               </h2>
              <div></div>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-center">
                <div className="text-red-600 text-lg mr-3">⚠️</div>
                <div>
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <p className="text-sm text-red-700">{error}</p>
                </div>
                <button
                  onClick={() => setError(null)}
                  className="ml-auto text-red-600 hover:text-red-800"
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {/* SWOT AI Chatbot Tab */}
          <div className="bg-white rounded-2xl shadow-lg p-6 animate-fade-in-up border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  🤖 SWOT AI Assistant
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Generate comprehensive SWOT analysis (competitor data
                  optional)
                </p>
              </div>
            </div>

            {/* Business Selector */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select a business to analyze:
                <span className="text-xs text-gray-500 ml-2">
                  (competitor data optional)
                </span>
              </label>
              <select
                value={selectedChatBusiness}
                onChange={(e) => {
                  setSelectedChatBusiness(e.target.value);
                  if (e.target.value) {
                    initializeSWOTChat(e.target.value);
                  } else {
                    setChatMessages([]);
                  }
                }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Choose a business...</option>
                {businesses.map((business) => (
                  <option key={business.placeId} value={business.placeId}>
                    {business.name} - {business.category}
                  </option>
                ))}
              </select>
            </div>

            {/* Chat Interface with Chart */}
            {selectedChatBusiness && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Chat Section */}
                <div className="lg:col-span-[50%] border border-gray-200 rounded-lg">
                  {/* Messages */}
                  <div className="h-96 overflow-y-auto p-4 space-y-4">
                    {chatMessages.map((message, index) => (
                      <div key={index} className="space-y-2">
                        <div
                          className={`flex ${
                            message.role === "user"
                              ? "justify-end"
                              : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[85%] px-3 py-2 rounded-lg text-sm ${
                              message.role === "user"
                                ? "bg-blue-600 text-white"
                                : "bg-gray-100 text-gray-900"
                            }`}
                          >
                            <div className="prose prose-sm max-w-none">
                              <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{
                                  p: ({ children }) => (
                                    <p
                                      className={`mb-2 last:mb-0 ${
                                        message.role === "user"
                                          ? "text-white"
                                          : ""
                                      }`}
                                    >
                                      {children}
                                    </p>
                                  ),
                                  strong: ({ children }) => (
                                    <strong
                                      className={`font-semibold ${
                                        message.role === "user"
                                          ? "text-white"
                                          : "text-gray-900"
                                      }`}
                                    >
                                      {children}
                                    </strong>
                                  ),
                                  em: ({ children }) => (
                                    <em
                                      className={`italic ${
                                        message.role === "user"
                                          ? "text-blue-100"
                                          : ""
                                      }`}
                                    >
                                      {children}
                                    </em>
                                  ),
                                  ul: ({ children }) => (
                                    <ul
                                      className={`list-disc list-inside mb-2 space-y-1 ${
                                        message.role === "user"
                                          ? "text-white"
                                          : ""
                                      }`}
                                    >
                                      {children}
                                    </ul>
                                  ),
                                  ol: ({ children }) => (
                                    <ol
                                      className={`list-decimal list-inside mb-2 space-y-1 ${
                                        message.role === "user"
                                          ? "text-white"
                                          : ""
                                      }`}
                                    >
                                      {children}
                                    </ol>
                                  ),
                                  li: ({ children }) => (
                                    <li
                                      className={`text-sm ${
                                        message.role === "user"
                                          ? "text-white"
                                          : ""
                                      }`}
                                    >
                                      {children}
                                    </li>
                                  ),
                                  code: ({ children }) => (
                                    <code
                                      className={`px-1 py-0.5 rounded text-xs font-mono ${
                                        message.role === "user"
                                          ? "bg-blue-700 text-blue-100"
                                          : "bg-gray-200 text-gray-800"
                                      }`}
                                    >
                                      {children}
                                    </code>
                                  ),
                                  pre: ({ children }) => (
                                    <pre
                                      className={`p-2 rounded text-xs font-mono overflow-x-auto mb-2 ${
                                        message.role === "user"
                                          ? "bg-blue-700 text-blue-100"
                                          : "bg-gray-200 text-gray-800"
                                      }`}
                                    >
                                      {children}
                                    </pre>
                                  ),
                                  h1: ({ children }) => (
                                    <h1
                                      className={`text-lg font-bold mb-2 ${
                                        message.role === "user"
                                          ? "text-white"
                                          : ""
                                      }`}
                                    >
                                      {children}
                                    </h1>
                                  ),
                                  h2: ({ children }) => (
                                    <h2
                                      className={`text-base font-bold mb-2 ${
                                        message.role === "user"
                                          ? "text-white"
                                          : ""
                                      }`}
                                    >
                                      {children}
                                    </h2>
                                  ),
                                  h3: ({ children }) => (
                                    <h3
                                      className={`text-sm font-bold mb-1 ${
                                        message.role === "user"
                                          ? "text-white"
                                          : ""
                                      }`}
                                    >
                                      {children}
                                    </h3>
                                  ),
                                }}
                              >
                                {message.content}
                              </ReactMarkdown>
                            </div>
                          </div>
                        </div>

                        {/* Clarification Questions */}
                        {message.role === "assistant" &&
                          message.clarificationQuestions &&
                          showClarification &&
                          index === chatMessages.length - 1 && (
                            <div className="flex justify-start">
                              <div className="bg-green-50 border border-green-200 rounded-lg p-3 max-w-[85%]">
                                <div className="prose prose-xs max-w-none">
                                  <ReactMarkdown
                                    remarkPlugins={[remarkGfm]}
                                    components={{
                                      p: ({ children }) => (
                                        <p className="text-xs font-medium text-green-800 mb-2">
                                          {children}
                                        </p>
                                      ),
                                      ul: ({ children }) => (
                                        <ul className="space-y-1">
                                          {children}
                                        </ul>
                                      ),
                                      li: ({ children }) => {
                                        // Extract text content from React children
                                        const extractText = (
                                          children: any
                                        ): string => {
                                          if (typeof children === "string")
                                            return children;
                                          if (Array.isArray(children)) {
                                            return children
                                              .map((child) =>
                                                extractText(child)
                                              )
                                              .join("");
                                          }
                                          if (
                                            children &&
                                            typeof children === "object" &&
                                            "props" in children
                                          ) {
                                            return extractText(
                                              children.props.children
                                            );
                                          }
                                          return "";
                                        };

                                        const textContent =
                                          extractText(children);

                                        return (
                                          <li className="text-xs">
                                            <button
                                              onClick={() =>
                                                handleSWOTClarificationClick(
                                                  textContent
                                                )
                                              }
                                              className="w-full text-left text-green-700 hover:text-green-900 hover:bg-green-100 px-2 py-1 rounded transition-colors block"
                                            >
                                              {children}
                                            </button>
                                          </li>
                                        );
                                      },
                                    }}
                                  >
                                    {`**💡 Follow-up questions:**

${message.clarificationQuestions.map((q) => `- ${q}`).join("\n")}`}
                                  </ReactMarkdown>
                                </div>
                              </div>
                            </div>
                          )}
                      </div>
                    ))}

                    {chatLoading && (
                      <div className="flex justify-start">
                        <div className="bg-gray-100 text-gray-900 px-3 py-2 rounded-lg">
                          <div className="flex items-center space-x-2">
                            <div className="flex space-x-1">
                              <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                              <div
                                className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
                                style={{ animationDelay: "0.1s" }}
                              ></div>
                              <div
                                className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
                                style={{ animationDelay: "0.2s" }}
                              ></div>
                            </div>
                            <span className="text-xs text-gray-600">
                              Analyzing...
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Input */}
                  <div className="p-4 border-t border-gray-200 bg-gray-50 rounded-b-lg">
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            sendSWOTMessage();
                          }
                        }}
                        placeholder="Ask about SWOT analysis, strengths, weaknesses..."
                        className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        disabled={chatLoading}
                      />
                      <button
                        onClick={sendSWOTMessage}
                        disabled={!chatInput.trim() || chatLoading}
                        className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white px-3 py-2 rounded-lg disabled:opacity-50 text-sm font-medium transition-colors"
                      >
                        Send
                      </button>
                    </div>
                  </div>
                </div>

                {/* Chart Section */}
                <div className="lg:col-span-1">
                  <div className="border border-gray-200 rounded-lg h-[500px] overflow-hidden">
                    <SWOTChart data={swotChartData} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default SWOTAnalysisView;
