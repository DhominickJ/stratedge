"use client";

import { HelpCircle } from "lucide-react";

export default function HelpView() {
  return (
    <div className="flex-1 min-h-screen bg-gray-50 p-6 md:ml-15">
      <div className="bg-white rounded-2xl p-6 animate-fade-in-up shadow-lg border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
          <HelpCircle className="w-6 h-6 mr-2 text-purple-600" />
          Help & Support
        </h2>
        <div className="space-y-6">
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Getting Started
            </h3>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <span className="text-purple-600 font-bold">1.</span>
                <div>
                  <p className="text-gray-900 font-medium">Set your location</p>
                  <p className="text-gray-600 text-sm">
                    Manually Set Coordinates
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-purple-600 font-bold">2.</span>
                <div>
                  <p className="text-gray-900 font-medium">
                    Search for businesses
                  </p>
                  <p className="text-gray-600 text-sm">
                    Click &quot; Search Businesses &quot; to find nearby
                    establishments
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-purple-600 font-bold">3.</span>
                <div>
                  <p className="text-gray-900 font-medium">
                    Get AI recommendations
                  </p>
                  <p className="text-gray-600 text-sm">
                    Generate business recommendations based on your search
                    results
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Frequently Asked Questions
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-gray-900 font-medium">
                  How do I save my searches?
                </p>
                <p className="text-gray-600 text-sm">
                  After performing a search, click the &quot;Save Search&quot;
                  button to store your results.
                </p>
              </div>
              <div>
                <p className="text-gray-900 font-medium">
                  What data sources do you use?
                </p>
                <p className="text-gray-600 text-sm">
                  We use an mapping and business APIs for reliable business data
                  sources.
                </p>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Contact Support
            </h3>
            <div className="space-y-3">
              <p className="text-gray-600">
                Need help? Contact our support team:
              </p>
              <div className="flex space-x-4">
                <button className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white px-4 py-2 rounded-lg transition-all duration-200">
                  📧 Email Support
                </button>
                <button className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white px-4 py-2 rounded-lg transition-all duration-200">
                  💬 Live Chat
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
