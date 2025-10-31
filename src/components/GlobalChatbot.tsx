"use client";

import React, { useState, useEffect } from "react";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { MessageCircle } from "lucide-react";
import { Business } from "@/services/businessService";

// Declare puter globally
declare global {
  interface Window {
    puter: any;
  }
}

interface ContextualPopup {
  id: string;
  context: string;
  position: { top: number; left: number };
  triggerRect: DOMRect;
}

interface GlobalChatbotProps {
  businesses: Business[];
  center: [number, number];
  radius: number;
  currentView: string;
}

const GlobalChatbot: React.FC<GlobalChatbotProps> = ({
  businesses,
  center,
  radius,
  currentView,
}) => {
  const [buttonRef, setButtonRef] = useState<HTMLButtonElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<
    Array<{
      role: "user" | "assistant";
      content: string;
      clarificationQuestions?: string[];
    }>
  >([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [puterLoaded, setPuterLoaded] = useState(false);
  const [showClarification, setShowClarification] = useState(false);
  const [currentClarificationQuestions, setCurrentClarificationQuestions] =
    useState<string[]>([]);

  // Load Puter.js script
  useEffect(() => {
    if (typeof window !== "undefined" && !window.puter) {
      const script = document.createElement("script");
      script.src = "https://js.puter.com/v2/";
      script.async = true;
      script.onload = () => {
        setPuterLoaded(true);
      };
      document.head.appendChild(script);
    } else if (window.puter) {
      setPuterLoaded(true);
    }
  }, []);

  // Initialize welcome message
  useEffect(() => {
    if (messages.length === 0 && businesses.length > 0) {
      const businessTypes = [...new Set(businesses.map((b) => b.category))];
      const welcomeMessage = `# 🤖 Strategic Business Assistant

Hello! I'm your **AI-powered business assistant** with access to your current business data.

## 📊 Current Data Overview
- **${businesses.length} businesses** found in your area
- **Business types**: ${businessTypes.join(", ")}
- **Location**: ${center[1].toFixed(4)}, ${center[0].toFixed(4)}
- **Search radius**: ${radius}m

## 💡 What I Can Help With
Ask me questions about:
- **Market analysis** and trends
- **Competitive intelligence**
- **Strategic recommendations**
- **Business insights** and opportunities

*Try asking: "What are the most common business types here?" or "Suggest good locations for a new supermarket"*`;

      setMessages([{ role: "assistant", content: welcomeMessage }]);
    }
  }, [businesses, center, radius, messages.length]);

  // Generate clarification questions based on context and user message
  const generateClarificationQuestions = (
    userMessage: string,
    context: string
  ): string[] => {
    const questions: string[] = [];

    // Business analysis questions
    if (
      userMessage.toLowerCase().includes("market") ||
      userMessage.toLowerCase().includes("competition")
    ) {
      questions.push(
        "🔍 Would you like me to analyze **specific competitors** in detail?"
      );
      questions.push("📊 Should I compare this with **industry benchmarks**?");
      questions.push(
        "📈 Would you like **market share analysis** for these businesses?"
      );
    }

    // Location-based questions
    if (
      userMessage.toLowerCase().includes("location") ||
      userMessage.toLowerCase().includes("area")
    ) {
      questions.push("👥 Would you like **demographic analysis** for this location?");
      questions.push("📍 Should I suggest **optimal business locations** nearby?");
      questions.push("🚗 Would you like **traffic pattern analysis** for this area?");
    }

    // Strategic questions
    if (
      userMessage.toLowerCase().includes("strategy") ||
      userMessage.toLowerCase().includes("plan")
    ) {
      questions.push(
        "🎯 Would you like a **detailed SWOT analysis** for this market?"
      );
      questions.push("⚔️ Should I create a **competitive positioning strategy**?");
      questions.push("💰 Would you like **pricing strategy recommendations**?");
    }

    // Business type questions
    if (
      userMessage.toLowerCase().includes("business") ||
      userMessage.toLowerCase().includes("type")
    ) {
      questions.push(
        "📊 Would you like **success metrics** for these business types?"
      );
      questions.push(
        "📈 Should I analyze **growth potential** for specific categories?"
      );
      questions.push("👥 Would you like **customer demographic insights**?");
    }

    // Default questions if none match
    if (questions.length === 0) {
      questions.push("🔍 Would you like me to provide **more specific details**?");
      questions.push("🔄 Should I analyze this from a **different perspective**?");
      questions.push("📚 Would you like **examples or case studies**?");
    }

    return questions.slice(0, 3); // Limit to 3 questions
  };

  const sendMessage = async () => {
    if (!input.trim() || !puterLoaded || !window.puter) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsTyping(true);

    try {
      // Build context from business data
      const businessTypes = [...new Set(businesses.map((b) => b.category))];
      const locationContext = `Location: ${center[1].toFixed(
        4
      )}, ${center[0].toFixed(4)} (${radius}m radius)`;

      const businessContext =
        businesses.length > 0
          ? `Business Data:
- Total businesses: ${businesses.length}
- Business types: ${businessTypes.join(", ")}
- Sample businesses: ${businesses
              .slice(0, 5)
              .map((b) => `${b.name} (${b.category})`)
              .join(", ")}

Business details:
${businesses
  .slice(0, 10)
  .map((b) => `- ${b.name}: ${b.category} at ${b.vicinity}`)
  .join("\n")}`
          : "No business data available yet. Please search for businesses first.";

      const prompt = `${locationContext}

${businessContext}

User question: ${userMessage}

Please provide helpful insights about the businesses, market trends, or strategic recommendations based on the available data. Be concise but informative.

Format your response using markdown for better readability:
- Use **bold** for emphasis and key terms
- Use bullet points (-) for lists
- Use numbered lists (1., 2., 3.) for steps or rankings
- Use ### for section headers when appropriate
- Use \`code\` for specific terms or numbers
- Keep responses structured and easy to scan`;

      const response = await window.puter.ai.chat(prompt, { model: "claude" });

      // Extract only the text content from Claude's response format
      let messageContent = "";

      try {
        console.log(response);
        messageContent = response.message.content[0].text;
        if (!messageContent) {
          messageContent = "No response received from AI.";
        }
      } catch (parseError) {
        console.error("Error parsing AI response:", parseError);
        messageContent = "Error processing AI response. Please try again.";
      }

      // Generate clarification questions
      const clarificationQuestions = generateClarificationQuestions(
        userMessage,
        currentView
      );

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: messageContent,
          clarificationQuestions,
        },
      ]);

      // Show clarification questions after a short delay
      setTimeout(() => {
        setCurrentClarificationQuestions(clarificationQuestions);
        setShowClarification(true);
      }, 1000);
    } catch (error) {
      console.error("Error sending chat message:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I encountered an error. Please try again.",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleClarificationClick = (question: string) => {
    setInput(question);
    setShowClarification(false);
    setCurrentClarificationQuestions([]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Hide chatbot when in map/dashboard view
  if (currentView === "dashboard") {
    return null;
  }

  return (
    <>
      {/* Floating Chat Button */}
      <div className="fixed bottom-20 md:bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-purple-600 hover:bg-purple-700 text-white p-4 rounded-full shadow-lg transition-all duration-200 hover:scale-105"
          title="AI Business Assistant"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      </div>

      {/* Compact Chat Popup */}
      {isOpen && (
        <div className="fixed bottom-32 md:bottom-20 right-6 z-40 w-96 max-w-[calc(100vw-2rem)]">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col h-120 max-h-[90vh]">
            {/* Header */}
            <div className="p-3 border-b border-gray-200 flex justify-between items-center bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-2xl">
              <div className="flex items-center space-x-2">
                <span className="text-lg">🤖</span>
                <div>
                  <h3 className="font-semibold text-gray-900 text-sm">
                    Business Assistant
                  </h3>
                  <p className="text-xs text-gray-600">
                    {businesses.length > 0
                      ? `${businesses.length} businesses loaded`
                      : "No businesses loaded"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setShowClarification(false);
                  setCurrentClarificationQuestions([]);
                }}
                className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100"
              >
                ✕
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 p-3 overflow-y-auto space-y-3 max-h-90">
              {messages.length === 0 ? (
                <div className="text-center text-gray-500 py-4">
                  <div className="text-3xl mb-3">💬</div>
                  <div className="prose prose-sm max-w-none">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        p: ({ children }) => <p className="text-sm mb-2">{children}</p>,
                        em: ({ children }) => <em className="text-gray-400 text-xs not-italic">{children}</em>,
                      }}
                    >
                      {`**Ask me anything about your business data!**

*Try: "What are the most common business types here?"*`}
                    </ReactMarkdown>
                  </div>
                </div>
              ) : (
                messages.map((message, index) => (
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
                        <div className={`prose prose-sm max-w-none ${
                          message.role === "user"
                            ? "prose-invert"
                            : ""
                        }`}>
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                              p: ({ children }) => <p className={`mb-2 last:mb-0 ${
                                message.role === "user" ? "text-white" : ""
                              }`}>{children}</p>,
                              strong: ({ children }) => <strong className={`font-semibold ${
                                message.role === "user" ? "text-white" : "text-gray-900"
                              }`}>{children}</strong>,
                              em: ({ children }) => <em className={`italic ${
                                message.role === "user" ? "text-blue-100" : ""
                              }`}>{children}</em>,
                              ul: ({ children }) => <ul className={`list-disc list-inside mb-2 space-y-1 ${
                                message.role === "user" ? "text-white" : ""
                              }`}>{children}</ul>,
                              ol: ({ children }) => <ol className={`list-decimal list-inside mb-2 space-y-1 ${
                                message.role === "user" ? "text-white" : ""
                              }`}>{children}</ol>,
                              li: ({ children }) => <li className={`text-sm ${
                                message.role === "user" ? "text-white" : ""
                              }`}>{children}</li>,
                              code: ({ children }) => (
                                <code className={`px-1 py-0.5 rounded text-xs font-mono ${
                                  message.role === "user"
                                    ? "bg-blue-700 text-blue-100"
                                    : "bg-gray-200 text-gray-800"
                                }`}>
                                  {children}
                                </code>
                              ),
                              pre: ({ children }) => (
                                <pre className={`p-2 rounded text-xs font-mono overflow-x-auto mb-2 ${
                                  message.role === "user"
                                    ? "bg-blue-700 text-blue-100"
                                    : "bg-gray-200 text-gray-800"
                                }`}>
                                  {children}
                                </pre>
                              ),
                              blockquote: ({ children }) => (
                                <blockquote className={`border-l-4 pl-4 italic mb-2 ${
                                  message.role === "user"
                                    ? "border-blue-300 text-blue-100"
                                    : "border-gray-300 text-gray-700"
                                }`}>
                                  {children}
                                </blockquote>
                              ),
                              h1: ({ children }) => <h1 className={`text-lg font-bold mb-2 ${
                                message.role === "user" ? "text-white" : ""
                              }`}>{children}</h1>,
                              h2: ({ children }) => <h2 className={`text-base font-bold mb-2 ${
                                message.role === "user" ? "text-white" : ""
                              }`}>{children}</h2>,
                              h3: ({ children }) => <h3 className={`text-sm font-bold mb-1 ${
                                message.role === "user" ? "text-white" : ""
                              }`}>{children}</h3>,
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
                      index === messages.length - 1 && (
                        <div className="flex justify-start">
                          <div className="bg-green-50 border border-green-200 rounded-lg p-3 max-w-[85%]">
                            <div className="prose prose-xs max-w-none">
                              <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{
                                  p: ({ children }) => <p className="text-xs font-medium text-green-800 mb-2">{children}</p>,
                                  ul: ({ children }) => <ul className="space-y-1">{children}</ul>,
                                  li: ({ children }) => (
                                    <li className="text-xs">
                                      <button
                                        onClick={() => handleClarificationClick(children?.toString() || "")}
                                        className="w-full text-left text-green-700 hover:text-green-900 hover:bg-green-100 px-2 py-1 rounded transition-colors block"
                                      >
                                        {children}
                                      </button>
                                    </li>
                                  ),
                                }}
                              >
                                {`**💡 Follow-up questions:**

${message.clarificationQuestions.map(q => `- ${q}`).join('\n')}`}
                              </ReactMarkdown>
                            </div>
                          </div>
                        </div>
                      )}
                  </div>
                ))
              )}

              {isTyping && (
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
                      <span className="text-xs text-gray-600">Thinking...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder="Ask about business trends, market analysis..."
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={!puterLoaded}
                />
                <button
                  onClick={sendMessage}
                  disabled={!input.trim() || isTyping || !puterLoaded}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg disabled:opacity-50 text-sm font-medium transition-colors"
                >
                  Send
                </button>
              </div>
              {!puterLoaded && (
                <p className="text-xs text-gray-500 mt-2">
                  Loading AI assistant...
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default GlobalChatbot;
