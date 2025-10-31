"use client";

import React, { useState, useEffect } from "react";
import { Business } from "@/services/businessService";
import { Lightbulb, TrendingUp, AlertTriangle, CheckCircle, MessageSquare, Send, RefreshCw } from "lucide-react";

interface PitchViewProps {
  businesses: Business[];
  onBack: () => void;
}

interface InterviewQuestion {
  id: string;
  question: string;
  type: 'text' | 'multiple_choice' | 'scale';
  options?: string[];
  required: boolean;
}

interface BusinessPlanData {
  businessName: string;
  businessType: string;
  targetMarket: string;
  uniqueValueProp: string;
  pricingStrategy: string;
  marketingApproach: string;
  financialProjections: string;
  competitiveAdvantage: string;
  riskAssessment: string;
  growthStrategy: string;
}

interface ViabilityMetrics {
  overallScore: number;
  marketViability: number;
  competitivePosition: number;
  financialFeasibility: number;
  operationalReadiness: number;
  recommendations: string[];
  strengths: string[];
  weaknesses: string[];
  risks: string[];
}

const PitchView: React.FC<PitchViewProps> = ({ businesses, onBack }) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [currentStep, setCurrentStep] = useState<'welcome' | 'interview' | 'analysis' | 'results'>('welcome');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [viabilityMetrics, setViabilityMetrics] = useState<ViabilityMetrics | null>(null);

  // Load saved progress on component mount
  useEffect(() => {
    if (typeof window === 'undefined') {
      setIsInitialized(true);
      return;
    }

    try {
      const savedAnswers = localStorage.getItem('pitchAnswers');
      const savedStep = localStorage.getItem('pitchCurrentStep');
      const savedQuestionIndex = localStorage.getItem('pitchQuestionIndex');
      const savedMetrics = localStorage.getItem('pitchViabilityMetrics');

      if (savedAnswers) {
        const parsed = JSON.parse(savedAnswers);
        if (parsed && typeof parsed === 'object') {
          setAnswers(parsed);
        }
      }
      if (savedStep && ['welcome', 'interview', 'analysis', 'results'].includes(savedStep)) {
        setCurrentStep(savedStep as any);
      }
      if (savedQuestionIndex) {
        const index = parseInt(savedQuestionIndex);
        if (!isNaN(index) && index >= 0 && index < interviewQuestions.length) {
          setCurrentQuestionIndex(index);
        }
      }
      if (savedMetrics) {
        const parsed = JSON.parse(savedMetrics);
        if (parsed && typeof parsed === 'object') {
          setViabilityMetrics(parsed);
        }
      }
    } catch (error) {
      // Silently fail - localStorage issues shouldn't break the component
    } finally {
      setIsInitialized(true);
    }
  }, []);

  // Save progress whenever answers or step changes
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem('pitchAnswers', JSON.stringify(answers));
      localStorage.setItem('pitchCurrentStep', currentStep);
      localStorage.setItem('pitchQuestionIndex', currentQuestionIndex.toString());
      if (viabilityMetrics) {
        localStorage.setItem('pitchViabilityMetrics', JSON.stringify(viabilityMetrics));
      }
    } catch (error) {
      // Silently fail - localStorage issues shouldn't break the component
    }
  }, [answers, currentStep, currentQuestionIndex, viabilityMetrics]);

  const interviewQuestions: InterviewQuestion[] = [
    {
      id: 'businessName',
      question: 'What is the name of your business or business idea?',
      type: 'text',
      required: true
    },
    {
      id: 'businessType',
      question: 'What type of business is this?',
      type: 'multiple_choice',
      options: ['Restaurant/Cafe', 'Retail Store', 'Service Business', 'E-commerce', 'Manufacturing', 'Technology', 'Healthcare', 'Education', 'Other'],
      required: true
    },
    {
      id: 'targetMarket',
      question: 'What is your primary target demographic?',
      type: 'multiple_choice',
      options: ['Young adults (18-34)', 'Middle-aged adults (35-54)', 'Seniors (55+)', 'Families with children', 'Students', 'Business professionals', 'General consumers', 'Other'],
      required: true
    },
    {
      id: 'uniqueValueProp',
      question: 'What is your main competitive advantage?',
      type: 'multiple_choice',
      options: ['Superior quality', 'Lower pricing', 'Better customer service', 'Innovation/technology', 'Convenience/location', 'Personalization/customization', 'Brand reputation', 'Other'],
      required: true
    },
    {
      id: 'pricingStrategy',
      question: 'What is your pricing strategy? How will you price your products/services?',
      type: 'multiple_choice',
      options: ['Premium pricing (high-end)', 'Competitive pricing (market rate)', 'Value pricing (budget-friendly)', 'Dynamic pricing', 'Freemium model'],
      required: true
    },
    {
      id: 'marketingApproach',
      question: 'What is your primary marketing channel?',
      type: 'multiple_choice',
      options: ['Social media marketing', 'Online advertising (Google, Facebook)', 'Local advertising (print, radio)', 'Word of mouth/referrals', 'Partnerships and collaborations', 'Website/SEO optimization', 'Events and networking', 'Other'],
      required: true
    },
     {
       id: 'financialProjections',
       question: 'What is your estimated startup cost range?',
       type: 'multiple_choice',
       options: ['Under ₱10,000', '₱10,000 - ₱50,000', '₱50,000 - ₱100,000', '₱100,000 - ₱250,000', 'Over ₱250,000'],
       required: true
     },
    {
      id: 'competitiveAdvantage',
      question: 'What is your primary competitive strategy?',
      type: 'multiple_choice',
      options: ['Cost leadership (lowest price)', 'Product differentiation (unique features)', 'Customer service excellence', 'Innovation and technology', 'Convenient location/accessibility', 'Brand and reputation', 'Other'],
      required: true
    },
    {
      id: 'riskAssessment',
      question: 'What is your biggest potential risk?',
      type: 'multiple_choice',
      options: ['Intense market competition', 'Cash flow/financial challenges', 'Operational difficulties', 'Regulatory or legal issues', 'Supply chain disruptions', 'Customer acquisition and retention', 'Other'],
      required: true
    },
    {
      id: 'growthStrategy',
      question: 'What is your primary growth strategy?',
      type: 'multiple_choice',
      options: ['Organic growth (increase sales in current market)', 'Market expansion (new locations/customers)', 'Product/service line expansion', 'Strategic partnerships', 'Franchising/licensing', 'Digital/online expansion', 'Other'],
      required: true
    }
  ];

  const handleAnswer = (questionId: string, answer: any, customText?: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: customText !== undefined ? { value: answer, custom: customText } : answer
    }));
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < interviewQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // All questions answered, move to analysis
      setCurrentStep('analysis');
      performAnalysis();
    }
  };

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const canProceed = () => {
    const currentQuestion = interviewQuestions[currentQuestionIndex];
    const answer = answers[currentQuestion.id];
    if (!currentQuestion.required) return true;

    if (!answer) return false;

    if (typeof answer === 'object' && answer.value === 'Other') {
      return answer.custom && answer.custom.toString().trim() !== '';
    }

    return answer.toString().trim() !== '';
  };

  const performAnalysis = async () => {
    try {
      // Simulate AI analysis delay
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Normalize answers for analysis
      const normalizedAnswers = Object.keys(answers).reduce((acc, key) => {
        const answer = answers[key];
        acc[key] = typeof answer === 'object' && answer.value === 'Other' ? answer.custom : answer;
        return acc;
      }, {} as any);

      // Analyze business plan against nearby businesses
      const safeBusinesses = Array.isArray(businesses) ? businesses : [];
      const metrics = analyzeBusinessPlan(normalizedAnswers as BusinessPlanData, safeBusinesses);

      setViabilityMetrics(metrics);
      setCurrentStep('results');
    } catch (error) {
      console.error('Error during analysis:', error);
      alert('An error occurred during analysis. Please try again.');
      setCurrentStep('interview');
    }
  };

  const analyzeBusinessPlan = (planData: BusinessPlanData, nearbyBusinesses: Business[]): ViabilityMetrics => {
    // Enhanced business type matching
    const businessType = planData.businessType.toLowerCase();
    const categoryKeywords = {
      'restaurant/cafe': ['restaurant', 'cafe', 'food', 'dining', 'bar', 'pub'],
      'retail store': ['store', 'shop', 'retail', 'shopping', 'boutique'],
      'service business': ['service', 'consulting', 'agency', 'professional'],
      'e-commerce': ['online', 'ecommerce', 'web', 'digital'],
      'manufacturing': ['manufacturing', 'production', 'factory', 'industrial'],
      'technology': ['tech', 'software', 'app', 'digital', 'it'],
      'healthcare': ['health', 'medical', 'clinic', 'care'],
      'education': ['education', 'school', 'training', 'learning'],
      'other': []
    };

    const relevantKeywords = categoryKeywords[businessType as keyof typeof categoryKeywords] || [businessType];
    const similarBusinesses = nearbyBusinesses.filter(b =>
      relevantKeywords.some(keyword =>
        b.category.toLowerCase().includes(keyword) ||
        keyword.includes(b.category.toLowerCase())
      )
    );

    // Calculate market saturation with more nuanced approach
    const totalNearbyBusinesses = nearbyBusinesses.length;
    const marketSaturation = totalNearbyBusinesses > 0 ? Math.min(similarBusinesses.length / Math.max(totalNearbyBusinesses * 0.3, 3), 1) : 0;

    // Analyze competitive positioning based on ratings and reviews
    const avgRating = similarBusinesses.length > 0
      ? similarBusinesses.reduce((sum, b) => sum + (b.rating || 3.5), 0) / similarBusinesses.length
      : 3.5;

    // Industry-specific scoring multipliers
    const industryMultipliers = {
      'restaurant/cafe': { market: 1.0, competitive: 0.9, financial: 1.1, operational: 1.0 },
      'retail store': { market: 1.0, competitive: 1.0, financial: 1.0, operational: 1.0 },
      'service business': { market: 1.1, competitive: 1.2, financial: 0.9, operational: 1.0 },
      'e-commerce': { market: 1.2, competitive: 1.1, financial: 0.8, operational: 0.9 },
      'manufacturing': { market: 0.9, competitive: 0.8, financial: 1.2, operational: 1.1 },
      'technology': { market: 1.3, competitive: 1.4, financial: 0.7, operational: 0.8 },
      'healthcare': { market: 0.8, competitive: 0.9, financial: 1.0, operational: 1.2 },
      'education': { market: 0.9, competitive: 1.0, financial: 1.0, operational: 1.1 },
      'other': { market: 1.0, competitive: 1.0, financial: 1.0, operational: 1.0 }
    };

    const multipliers = industryMultipliers[businessType as keyof typeof industryMultipliers] || industryMultipliers.other;

    // Enhanced scoring algorithms with industry adjustments
    const baseMarketViability = Math.max(10, 100 - (marketSaturation * 50) - (similarBusinesses.length > 8 ? 20 : 0));
    const marketViability = Math.max(0, Math.min(100, Math.round(baseMarketViability * multipliers.market)));

    const baseCompetitivePosition = Math.min(95, Math.max(40,
      (planData.uniqueValueProp?.length > 50 ? 25 : 10) +
      (avgRating < 3.8 ? 15 : 5) + // Lower competition rating helps
      (similarBusinesses.length < 5 ? 20 : 0) // Less competition is better
    ));
    const competitivePosition = Math.max(0, Math.min(100, Math.round(baseCompetitivePosition * multipliers.competitive)));

    const baseFinancialFeasibility = Math.min(95, Math.max(30,
      (planData.financialProjections?.length > 100 ? 30 : 10) +
      (planData.pricingStrategy === 'Competitive pricing (market rate)' ? 20 : 10) +
      (planData.financialProjections?.toLowerCase().includes('break-even') ? 15 : 5)
    ));
    const financialFeasibility = Math.max(0, Math.min(100, Math.round(baseFinancialFeasibility * multipliers.financial)));

    const baseOperationalReadiness = Math.min(90, Math.max(35,
      (planData.riskAssessment?.length > 50 ? 25 : 10) +
      (planData.growthStrategy?.length > 50 ? 20 : 10) +
      (planData.marketingApproach?.length > 50 ? 15 : 5) +
      (planData.targetMarket?.length > 50 ? 10 : 5)
    ));
    const operationalReadiness = Math.max(0, Math.min(100, Math.round(baseOperationalReadiness * multipliers.operational)));

    const overallScore = Math.max(0, Math.min(100, Math.round(
      (marketViability * 0.3) +
      (competitivePosition * 0.25) +
      (financialFeasibility * 0.25) +
      (operationalReadiness * 0.2)
    )));

    // Generate intelligent recommendations
    const recommendations = [];

    // Market-based recommendations
    if (marketSaturation > 0.6) {
      recommendations.push("High market saturation detected. Consider niche specialization or unique positioning to differentiate from " + similarBusinesses.length + " similar businesses in the area");
    } else if (marketSaturation < 0.2) {
      recommendations.push("Low market competition presents a strong opportunity. Focus on establishing market presence quickly");
    }

    // Competitive positioning recommendations
    if (avgRating > 4.2) {
      recommendations.push("Strong local competition with high ratings. Focus on superior customer service and unique experiences");
    }
    if (planData.uniqueValueProp.length < 50) {
      recommendations.push("Develop a stronger unique value proposition. What makes your business truly different from the " + similarBusinesses.length + " competitors nearby?");
    }

    // Financial recommendations
    if (financialFeasibility < 70) {
      recommendations.push("Enhance financial planning. Consider consulting with financial experts and creating detailed cash flow projections");
    }
    if (planData.pricingStrategy === 'Premium pricing (high-end)' && marketSaturation > 0.5) {
      recommendations.push("Premium pricing strategy may be challenging in a saturated market. Consider value-based pricing or cost leadership");
    }

    // Operational recommendations
    if (operationalReadiness < 70) {
      recommendations.push("Strengthen operational foundation. Develop detailed marketing plans, risk assessments, and growth strategies");
    }
    if (planData.targetMarket.length < 50) {
      recommendations.push("Refine your target market definition. Clear customer segmentation will improve marketing effectiveness");
    }

    // Growth and scalability
    if (planData.growthStrategy.length < 50) {
      recommendations.push("Develop a comprehensive growth strategy. Consider digital marketing, partnerships, and expansion plans");
    }

    // Industry-specific recommendations
    if (businessType === 'restaurant/cafe') {
      recommendations.push("For food service businesses, focus on food safety certifications, location visibility, and consistent quality control");
      if (marketSaturation > 0.4) {
        recommendations.push("Consider unique cuisine concepts or specialty menus to differentiate in a competitive food market");
      }
    } else if (businessType === 'technology') {
      recommendations.push("Technology businesses should prioritize intellectual property protection and scalable technical architecture");
      recommendations.push("Consider MVP development approach and agile methodologies for faster market validation");
    } else if (businessType === 'e-commerce') {
      recommendations.push("E-commerce success depends on digital marketing expertise and reliable fulfillment systems");
      recommendations.push("Focus on customer acquisition cost optimization and conversion rate improvements");
    } else if (businessType === 'healthcare') {
      recommendations.push("Healthcare businesses require extensive regulatory compliance and professional licensing");
      recommendations.push("Build strong referral networks and focus on patient experience and outcomes");
    } else if (businessType === 'service business') {
      recommendations.push("Service businesses thrive on reputation and network effects. Invest heavily in customer relationships");
      recommendations.push("Consider subscription models or retainer agreements for stable recurring revenue");
    }

    // Ensure all arrays are defined
    const safeStrengths = [
      planData.uniqueValueProp?.length > 50 ? "Strong unique value proposition that differentiates from competitors" : null,
      planData.targetMarket?.length > 50 ? "Well-defined target market with clear customer segmentation" : null,
      planData.growthStrategy?.length > 50 ? "Comprehensive growth strategy for long-term scalability" : null,
      marketSaturation < 0.3 ? "Favorable market conditions with low competition saturation" : null,
      avgRating < 4.0 ? "Opportunity to capture market share from lower-rated competitors" : null,
      planData.financialProjections?.length > 100 ? "Detailed financial planning with realistic projections" : null,
      planData.riskAssessment?.length > 50 ? "Proactive risk assessment and mitigation strategies" : null,
    ].filter(Boolean) as string[];

    const safeWeaknesses = [
      marketSaturation > 0.7 ? "High market competition with " + similarBusinesses.length + " similar businesses nearby" : null,
      planData.financialProjections?.length < 100 ? "Limited financial planning and projections" : null,
      planData.riskAssessment?.length < 50 ? "Insufficient risk assessment and contingency planning" : null,
      planData.marketingApproach?.length < 50 ? "Unclear or underdeveloped marketing strategy" : null,
      planData.uniqueValueProp?.length < 50 ? "Weak unique value proposition that may not differentiate from competitors" : null,
      avgRating > 4.2 ? "Strong local competition with high customer ratings" : null,
    ].filter(Boolean) as string[];

    const safeRisks = [
      marketSaturation > 0.5 ? "Market saturation may impact initial customer acquisition and traction" : null,
      avgRating > 4.0 ? "Competitive pricing pressure from established businesses with strong reputations" : null,
      planData.targetMarket?.length < 50 ? "Unclear target market may lead to inefficient marketing spend" : null,
      planData.financialProjections?.length < 100 ? "Insufficient financial planning increases funding and cash flow risks" : null,
      "Potential regulatory or licensing requirements specific to " + (planData.businessType || 'your business type'),
      "Economic factors and local market conditions may affect business performance",
      // Industry-specific risks
      businessType === 'restaurant/cafe' ? "Food safety regulations, seasonal demand fluctuations, and labor costs in hospitality industry" : null,
      businessType === 'technology' ? "Rapid technological changes, cybersecurity threats, and intellectual property challenges" : null,
      businessType === 'e-commerce' ? "Supply chain disruptions, payment processing complexities, and digital security concerns" : null,
      businessType === 'healthcare' ? "Stringent regulatory compliance, malpractice risks, and insurance requirements" : null,
      businessType === 'retail store' ? "Foot traffic dependency, inventory management challenges, and online competition" : null,
      businessType === 'manufacturing' ? "Supply chain vulnerabilities, equipment costs, and quality control requirements" : null,
    ].filter(Boolean) as string[];

    return {
      overallScore: isNaN(overallScore) ? 0 : overallScore,
      marketViability: isNaN(marketViability) ? 0 : Math.round(marketViability),
      competitivePosition: isNaN(competitivePosition) ? 0 : Math.round(competitivePosition),
      financialFeasibility: isNaN(financialFeasibility) ? 0 : Math.round(financialFeasibility),
      operationalReadiness: isNaN(operationalReadiness) ? 0 : Math.round(operationalReadiness),
      recommendations: recommendations || [],
      strengths: safeStrengths,
      weaknesses: safeWeaknesses,
      risks: safeRisks
    };
  };

  const resetInterview = () => {
    setCurrentStep('welcome');
    setCurrentQuestionIndex(0);
    setAnswers({});
    setViabilityMetrics(null);
    // Clear saved progress
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('pitchAnswers');
        localStorage.removeItem('pitchCurrentStep');
        localStorage.removeItem('pitchQuestionIndex');
        localStorage.removeItem('pitchViabilityMetrics');
      } catch (error) {
        // Silently fail
      }
    }
  };

  const exportResults = () => {
    if (!viabilityMetrics) return;

    // Normalize answers for export
    const normalizedAnswers = Object.keys(answers).reduce((acc, key) => {
      const answer = answers[key];
      acc[key] = typeof answer === 'object' && answer.value === 'Other' ? answer.custom : answer;
      return acc;
    }, {} as any);

    const exportData = {
      businessPlan: normalizedAnswers,
      analysis: viabilityMetrics,
      generatedAt: new Date().toISOString(),
      version: '1.0'
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `business-pitch-analysis-${normalizedAnswers.businessName || 'unnamed'}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const shareResults = async () => {
    if (!viabilityMetrics) return;

    // Normalize answers for sharing
    const normalizedAnswers = Object.keys(answers).reduce((acc, key) => {
      const answer = answers[key];
      acc[key] = typeof answer === 'object' && answer.value === 'Other' ? answer.custom : answer;
      return acc;
    }, {} as any);

    const shareText = `Business Pitch Analysis Results:\n\nBusiness: ${normalizedAnswers.businessName || 'Unnamed'}\nViability Score: ${viabilityMetrics.overallScore}/100\n\nMarket Viability: ${viabilityMetrics.marketViability}%\nCompetitive Position: ${viabilityMetrics.competitivePosition}%\nFinancial Feasibility: ${viabilityMetrics.financialFeasibility}%\nOperational Readiness: ${viabilityMetrics.operationalReadiness}%\n\nGenerated by StratEdge AI`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Business Pitch Analysis',
          text: shareText,
        });
      } catch {
        // Fallback to clipboard
        navigator.clipboard.writeText(shareText);
        alert('Results copied to clipboard!');
      }
    } else {
      // Fallback for browsers without Web Share API
      navigator.clipboard.writeText(shareText);
      alert('Results copied to clipboard!');
    }
  };

  const hasSavedProgress = () => {
    if (typeof window === 'undefined') return false;

    try {
      return localStorage.getItem('pitchAnswers') && localStorage.getItem('pitchCurrentStep') !== 'welcome';
    } catch (error) {
      return false;
    }
  };

  const resumeInterview = () => {
    if (typeof window === 'undefined') return;

    try {
      const savedStep = localStorage.getItem('pitchCurrentStep');
      const savedQuestionIndex = localStorage.getItem('pitchQuestionIndex');
      if (savedStep && ['welcome', 'interview', 'analysis', 'results'].includes(savedStep)) {
        setCurrentStep(savedStep as any);
      }
      if (savedQuestionIndex) {
        const index = parseInt(savedQuestionIndex);
        if (!isNaN(index) && index >= 0 && index < interviewQuestions.length) {
          setCurrentQuestionIndex(index);
        }
      }
    } catch (error) {
      // Silently fail
    }
  };

  const renderWelcome = () => (
    <div className="flex-1 min-h-full bg-purple-50 md:bg-gradient-to-br md:from-purple-50 md:to-blue-50 p-4 md:p-6 overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-600 rounded-full mb-4">
            <Lightbulb className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Business Pitch Analysis
          </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Get AI-powered insights on your business idea&apos;s viability. Our intelligent analysis considers market conditions,
              competition, and your business plan to provide actionable recommendations.
            </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
            <div className="flex items-center mb-4">
              <TrendingUp className="w-8 h-8 text-green-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">Market Analysis</h3>
            </div>
            <p className="text-gray-600">
              Evaluate market saturation and demand based on nearby businesses and your target market.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
            <div className="flex items-center mb-4">
              <CheckCircle className="w-8 h-8 text-blue-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">Competitive Assessment</h3>
            </div>
            <p className="text-gray-600">
              Analyze your competitive positioning and unique value proposition against local competitors.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
            <div className="flex items-center mb-4">
              <AlertTriangle className="w-8 h-8 text-orange-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">Risk Evaluation</h3>
            </div>
            <p className="text-gray-600">
              Identify potential risks and challenges with mitigation strategies and recommendations.
            </p>
          </div>
        </div>

        <div className="text-center">
          {hasSavedProgress() && (
            <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-yellow-800 font-medium">You have saved progress from a previous session!</p>
              <button
                onClick={resumeInterview}
                className="mt-2 bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white px-4 py-2 rounded-lg font-medium transition-all duration-200"
              >
                Resume Previous Analysis
              </button>
            </div>
          )}
          <button
            onClick={() => setCurrentStep('interview')}
            className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            {hasSavedProgress() ? 'Start New Analysis' : 'Start Business Pitch Analysis'}
          </button>
          <p className="text-sm text-gray-500 mt-4">
            This will take approximately 10-15 minutes to complete
          </p>
        </div>
      </div>
    </div>
  );

  const renderInterview = () => {
    const currentQuestion = interviewQuestions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / interviewQuestions.length) * 100;

    return (
      <div className="flex-1 min-h-full bg-gray-50 p-4 md:p-6 overflow-y-auto">
        <div className="max-w-2xl mx-auto">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">
                Question {currentQuestionIndex + 1} of {interviewQuestions.length}
              </span>
              <span className="text-sm text-gray-500">{Math.round(progress)}% complete</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Question Card */}
          <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
            <div className="flex items-start mb-6">
              <div className="flex-shrink-0 w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mr-4">
                <MessageSquare className="w-6 h-6 text-purple-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  {currentQuestion.question}
                </h2>
                {currentQuestion.required && (
                  <span className="text-sm text-red-500 font-medium">* Required</span>
                )}
              </div>
            </div>

            {/* Answer Input */}
            {currentQuestion.type === 'text' && (
              <textarea
                value={answers[currentQuestion.id] || ''}
                onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                placeholder="Type your answer here..."
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                rows={4}
              />
            )}

            {currentQuestion.type === 'multiple_choice' && currentQuestion.options && (
              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => (
                  <div key={index}>
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="radio"
                        name={currentQuestion.id}
                        value={option}
                        checked={
                          typeof answers[currentQuestion.id] === 'object'
                            ? answers[currentQuestion.id]?.value === option
                            : answers[currentQuestion.id] === option
                        }
                        onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                        className="w-4 h-4 text-purple-600 focus:ring-purple-500"
                      />
                      <span className="text-gray-700">{option}</span>
                    </label>
                    {option === 'Other' && (
                      (typeof answers[currentQuestion.id] === 'object' &&
                        answers[currentQuestion.id]?.value === 'Other') ||
                      answers[currentQuestion.id] === 'Other'
                    ) && (
                      <div className="ml-7 mt-2">
                        <input
                          type="text"
                          value={
                            typeof answers[currentQuestion.id] === 'object'
                              ? answers[currentQuestion.id]?.custom || ''
                              : ''
                          }
                          onChange={(e) => handleAnswer(currentQuestion.id, 'Other', e.target.value)}
                          placeholder="Please specify..."
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between">
            <button
              onClick={previousQuestion}
              disabled={currentQuestionIndex === 0}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              Previous
            </button>
            <button
              onClick={nextQuestion}
              disabled={!canProceed()}
              className="px-6 py-3 bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center"
            >
              {currentQuestionIndex === interviewQuestions.length - 1 ? 'Analyze My Pitch' : 'Next'}
              <Send className="w-4 h-4 ml-2" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderAnalysis = () => (
    <div className="flex-1 min-h-full bg-gray-50 p-4 md:p-6 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Analyzing Your Business Pitch</h2>
        <p className="text-gray-600">
          Our AI is evaluating your business plan against market data and competition...
        </p>
      </div>
    </div>
  );

  const renderResults = () => {
    if (!viabilityMetrics) {
      return (
        <div className="flex-1 min-h-full bg-gray-50 p-4 md:p-6 overflow-y-auto flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-600 mb-4">Results not available</p>
            <button
              onClick={() => setCurrentStep('welcome')}
              className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white px-6 py-3 rounded-lg font-semibold transition-all duration-200"
            >
              Start New Analysis
            </button>
          </div>
        </div>
      );
    }

    const getScoreColor = (score: number) => {
      if (isNaN(score)) return 'text-gray-600';
      if (score >= 80) return 'text-green-600';
      if (score >= 60) return 'text-yellow-600';
      return 'text-red-600';
    };

    const getScoreBg = (score: number) => {
      if (isNaN(score)) return 'bg-gray-100';
      if (score >= 80) return 'bg-green-100';
      if (score >= 60) return 'bg-yellow-100';
      return 'bg-red-100';
    };

    return (
      <div className="flex-1 min-h-full bg-gray-50 p-4 md:p-6 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Business Pitch Analysis Results</h1>
            <div className={`inline-flex items-center px-6 py-3 rounded-full text-2xl font-bold ${getScoreBg(viabilityMetrics.overallScore)} ${getScoreColor(viabilityMetrics.overallScore)}`}>
              Viability Score: {isNaN(viabilityMetrics.overallScore) ? 'N/A' : viabilityMetrics.overallScore}/100
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
             <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
               <h3 className="text-lg font-semibold text-gray-900 mb-2">Market Viability</h3>
               <div className={`text-3xl font-bold ${getScoreColor(viabilityMetrics.marketViability)}`}>
                 {isNaN(viabilityMetrics.marketViability) ? 'N/A' : viabilityMetrics.marketViability}%
               </div>
               <p className="text-sm text-gray-600 mt-2">
                 Based on local market saturation and demand
               </p>
             </div>

             <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
               <h3 className="text-lg font-semibold text-gray-900 mb-2">Competitive Position</h3>
               <div className={`text-3xl font-bold ${getScoreColor(viabilityMetrics.competitivePosition)}`}>
                 {isNaN(viabilityMetrics.competitivePosition) ? 'N/A' : viabilityMetrics.competitivePosition}%
               </div>
               <p className="text-sm text-gray-600 mt-2">
                 Your unique value proposition strength
               </p>
             </div>

             <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
               <h3 className="text-lg font-semibold text-gray-900 mb-2">Financial Feasibility</h3>
               <div className={`text-3xl font-bold ${getScoreColor(viabilityMetrics.financialFeasibility)}`}>
                 {isNaN(viabilityMetrics.financialFeasibility) ? 'N/A' : viabilityMetrics.financialFeasibility}%
               </div>
               <p className="text-sm text-gray-600 mt-2">
                 Financial planning and projections quality
               </p>
             </div>

             <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
               <h3 className="text-lg font-semibold text-gray-900 mb-2">Operational Readiness</h3>
               <div className={`text-3xl font-bold ${getScoreColor(viabilityMetrics.operationalReadiness)}`}>
                 {isNaN(viabilityMetrics.operationalReadiness) ? 'N/A' : viabilityMetrics.operationalReadiness}%
               </div>
               <p className="text-sm text-gray-600 mt-2">
                 Risk assessment and operational planning
               </p>
             </div>
          </div>

          {/* Strengths and Weaknesses */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
              <h3 className="text-xl font-semibold text-green-700 mb-4 flex items-center">
                <CheckCircle className="w-6 h-6 mr-2" />
                Strengths
              </h3>
               <ul className="space-y-2">
                 {viabilityMetrics.strengths?.map((strength, index) => (
                   <li key={index} className="flex items-start">
                     <span className="text-green-500 mr-2">✓</span>
                     <span className="text-gray-700">{strength}</span>
                   </li>
                 )) || <li className="text-gray-500">No strengths identified</li>}
               </ul>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
              <h3 className="text-xl font-semibold text-orange-700 mb-4 flex items-center">
                <AlertTriangle className="w-6 h-6 mr-2" />
                Areas for Improvement
              </h3>
               <ul className="space-y-2">
                 {viabilityMetrics.weaknesses?.map((weakness, index) => (
                   <li key={index} className="flex items-start">
                     <span className="text-orange-500 mr-2">⚠</span>
                     <span className="text-gray-700">{weakness}</span>
                   </li>
                 )) || <li className="text-gray-500">No weaknesses identified</li>}
               </ul>
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 mb-8">
            <h3 className="text-xl font-semibold text-blue-700 mb-4 flex items-center">
              <Lightbulb className="w-6 h-6 mr-2" />
              Recommendations
            </h3>
             <ul className="space-y-3">
               {viabilityMetrics.recommendations?.map((recommendation, index) => (
                 <li key={index} className="flex items-start">
                   <span className="text-blue-500 mr-2 font-bold">{index + 1}.</span>
                   <span className="text-gray-700">{recommendation}</span>
                 </li>
               )) || <li className="text-gray-500">No recommendations available</li>}
             </ul>
          </div>

          {/* Risks */}
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 mb-8">
            <h3 className="text-xl font-semibold text-red-700 mb-4 flex items-center">
              <AlertTriangle className="w-6 h-6 mr-2" />
              Potential Risks
            </h3>
             <ul className="space-y-2">
               {viabilityMetrics.risks?.map((risk, index) => (
                 <li key={index} className="flex items-start">
                   <span className="text-red-500 mr-2">⚠</span>
                   <span className="text-gray-700">{risk}</span>
                 </li>
               )) || <li className="text-gray-500">No risks identified</li>}
             </ul>
          </div>

          {/* Action Buttons */}
          <div className="text-center space-y-4">
            <div className="flex justify-center space-x-4">
              <button
                onClick={exportResults}
                className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white px-6 py-3 rounded-lg font-semibold transition-all duration-200 inline-flex items-center"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export Results
              </button>
              <button
                onClick={shareResults}
                className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white px-6 py-3 rounded-lg font-semibold transition-all duration-200 inline-flex items-center"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                </svg>
                Share Results
              </button>
            </div>
            <div className="flex justify-center space-x-4">
              <button
                onClick={resetInterview}
                className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white px-6 py-3 rounded-lg font-semibold transition-all duration-200 inline-flex items-center"
              >
                <RefreshCw className="w-5 h-5 mr-2" />
                Start New Analysis
              </button>
              <button
                onClick={onBack}
                className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white px-6 py-3 rounded-lg font-semibold transition-all duration-200"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (!isInitialized) {
    return (
      <div className="flex-1 min-h-full bg-gray-50 p-4 md:p-6 overflow-y-auto flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-2"></div>
          <p className="text-gray-600 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {currentStep === 'welcome' && renderWelcome()}
      {currentStep === 'interview' && renderInterview()}
      {currentStep === 'analysis' && renderAnalysis()}
      {currentStep === 'results' && renderResults()}
    </>
  );
};

export default PitchView;