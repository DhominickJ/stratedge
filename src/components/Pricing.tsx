"use client";

import { useState } from "react";

export default function Pricing() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">(
    "monthly"
  );

  const plans = [
    {
      name: "Free",
      price: "₱0",
      period: "/month",
      description: "Get started with basic features",
      features: [
        "Basic market insights",
        "Limited analytics access",
        "Community support",
        "1 business analysis per month"
      ]
    },
    {
      name: "Professional",
      monthlyPrice: 499,
      yearlyPrice: 5388, // 499 * 12 * 0.9 (10% discount)
      period: billingCycle === 'monthly' ? "/month" : "/year",
      description: "Perfect for growing businesses",
      features: [
        "Advanced consulting sessions",
        "Comprehensive market analysis",
        "Priority email support",
        "Advanced analytics dashboard",
        "Custom strategy development",
        "Monthly performance reviews"
      ],
      popular: true,
      priceIdMonthly: 'price_professional_monthly', // Replace with actual Stripe price ID
      priceIdYearly: 'price_professional_yearly'
    },
    {
      name: "Premium",
      monthlyPrice: 999,
      yearlyPrice: 10788, // 999 * 12 * 0.9 (10% discount)
      period: billingCycle === 'monthly' ? "/month" : "/year",
      description: "For established businesses needing premium support",
      features: [
        "Unlimited consulting sessions",
        "Full business intelligence suite",
        "24/7 priority support",
        "Custom analytics & reporting",
        "Strategic partnership development",
        "Executive coaching sessions",
        "Advanced competitor analysis"
      ],
      priceIdMonthly: 'price_premium_monthly', // Replace with actual Stripe price ID
      priceIdYearly: 'price_premium_yearly'
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "",
      description: "Tailored solutions for large organizations",
      features: [
        "Dedicated consulting team",
        "Full-suite business analysis",
        "24/7 premium support",
        "Custom analytics platform",
        "Strategic partnership development",
        "Executive coaching sessions",
        "On-site consulting available"
      ]
    }
  ];

  const handlePayment = (event: React.MouseEvent) => {
    // Redirect to contact for all plans since Stripe is removed
    window.location.href = '#contact';
  };

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 to-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-[var(--text)] mb-4">
            Choose Your Plan
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Select the perfect plan for your business growth
          </p>

          {/* Billing Toggle */}
          <div className="inline-flex items-center bg-gray-100 rounded-lg p-1 mb-8">
            <button
              onClick={() => setBillingCycle("monthly")}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
                billingCycle === "monthly"
                  ? "bg-white text-[var(--primary-purple)] shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle("yearly")}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-all relative ${
                billingCycle === "yearly"
                  ? "bg-white text-[var(--primary-purple)] shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Yearly
              <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                Save 10%
              </span>
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 pb-8">
          {plans.map((plan, index) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl shadow-xl p-8 text-center transform hover:scale-105 transition-all duration-500 hover:shadow-2xl ${
                plan.popular
                  ? "bg-white border-2 border-[var(--primary-purple)] ring-4 ring-[var(--primary-purple)]/20"
                  : "bg-white border border-gray-200 hover:border-gray-300"
              }`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-[var(--primary-purple)] text-white px-6 py-2 rounded-full text-sm font-semibold shadow-lg">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-2xl font-bold text-[var(--text)] mb-2">
                  {plan.name}
                </h3>
                 <div className="text-5xl font-bold text-[var(--primary-purple)] mb-2">
                   {plan.price ||
                     (billingCycle === "monthly"
                       ? `₱${plan.monthlyPrice?.toLocaleString()}`
                       : `₱${plan.yearlyPrice?.toLocaleString()}`)}
                   <span className="text-lg text-gray-500 font-normal">
                     {plan.period}
                   </span>
                 </div>
                <p className="text-gray-600">{plan.description}</p>
              </div>

              <ul className="text-left space-y-4 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start">
                    <div className="flex-shrink-0 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mt-0.5">
                      <svg
                        className="w-4 h-4 text-green-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                    <span className="text-gray-700 ml-3">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={handlePayment}
                className={`w-full py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 ${
                  plan.popular
                    ? "bg-gradient-to-r from-[var(--primary-purple)] to-[var(--secondary-purple)] text-white hover:shadow-lg hover:shadow-[var(--primary-purple)]/30"
                    : "bg-gray-100 text-[var(--text)] hover:bg-gray-200"
                }`}
              >
                Get Started
              </button>
            </div>
          ))}
        </div>

        {/* Additional Info */}
        <div className="mt-[2rem] text-center">
          <p className="text-gray-600 mb-4">
            All plans include a 30-day money-back guarantee
          </p>
          <p className="text-sm text-gray-500">
            Need a custom solution?{" "}
            <a
              href="#contact"
              className="text-[var(--primary-purple)] hover:underline"
            >
              Contact us
            </a>{" "}
            for enterprise pricing.
          </p>
        </div>
      </div>
    </section>
  );
}
