"use client";

import { Settings } from "lucide-react";

export default function SettingsView() {
  return (
    <div className="flex-1 min-h-screen bg-gray-50 p-6 md:ml-15">
      <div className="bg-white rounded-2xl p-6 animate-fade-in-up shadow-lg border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
          <Settings className="w-6 h-6 mr-2 text-purple-600" />
          Settings
        </h2>
        <div className="space-y-6">
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Account Settings
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Notifications
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-purple-600"
                  />
                  <span className="text-gray-600">Receive email updates</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Default Search Radius
                </label>
                <select className="border border-gray-300 rounded-lg px-3 py-2 text-gray-900">
                  <option>500m</option>
                  <option>1km</option>
                  <option>2km</option>
                  <option>5km</option>
                </select>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Privacy & Security
            </h3>
            <div className="p-5 flex gap-5">
              <button className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white px-4 py-2 rounded-lg transition-all duration-200">
                Change Password
              </button>
              <button className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white px-4 py-2 rounded-lg transition-all duration-200">
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
