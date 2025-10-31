"use client";

import React, { useState, useRef, useEffect } from "react";

interface ContextualTriggerProps {
  context: string;
  onClick: () => void;
  children?: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

const ContextualTrigger: React.FC<ContextualTriggerProps> = ({
  context,
  onClick,
  children,
  className = "",
  disabled = false,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleClick = () => {
    if (!disabled) {
      onClick();
    }
  };

  return (
    <div className="relative inline-block">
      <button
        ref={buttonRef}
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        disabled={disabled}
        className={`
          inline-flex items-center justify-center
          w-8 h-8 rounded-full
          bg-blue-50 hover:bg-blue-100
          border border-blue-200 hover:border-blue-300
          text-blue-600 hover:text-blue-700
          transition-all duration-200
          disabled:opacity-50 disabled:cursor-not-allowed
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1
          ${className}
        `}
        title={`AI Assistant for ${context}`}
      >
        {children || "🤖"}
      </button>

      {/* Tooltip */}
      {isHovered && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 z-50">
          <div className="bg-gray-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
            Ask AI Assistant
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContextualTrigger;