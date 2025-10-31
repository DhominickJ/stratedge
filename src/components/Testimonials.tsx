"use client";

import { useState, useEffect } from "react";

export default function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const testimonials = [
    {
      name: "John Doe",
      role: "CEO, Tech Startup",
      content: "Stratedge transformed our business strategy completely. Their insights helped us identify untapped markets and increase our revenue by 40%. The AI-powered recommendations were spot-on and saved us months of research.",
      image: "JD",
      rating: 5,
      company: "TechCorp"
    },
    {
      name: "Jane Smith",
      role: "Founder, Retail Chain",
      content: "The location-based analysis provided by Stratedge was game-changing. We opened our new store in the perfect location thanks to their recommendations. Our foot traffic increased by 60% in the first month!",
      image: "JS",
      rating: 5,
      company: "RetailPlus"
    },
    {
      name: "Mike Johnson",
      role: "Operations Manager",
      content: "Working with Stratedge was a seamless experience. Their team's expertise and dedication to our success is unmatched. The comprehensive reports and strategic insights have been invaluable to our growth.",
      image: "MJ",
      rating: 5,
      company: "LogiFlow"
    },
    {
      name: "Sarah Wilson",
      role: "Business Owner",
      content: "As a small business owner, I was skeptical about expensive consulting. But Stratedge delivered exceptional value. Their affordable plans and actionable insights helped me scale my business efficiently.",
      image: "SW",
      rating: 5,
      company: "CraftWorks"
    }
  ];

  const nextTestimonial = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + testimonials.length) % testimonials.length);
  };

  const goToTestimonial = (index: number) => {
    setCurrentIndex(index);
    setIsAutoPlaying(false);
  };

  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      nextTestimonial();
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, currentIndex]);

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <svg
        key={i}
        className={`w-5 h-5 ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ));
  };

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-white to-gray-50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-[var(--text)] mb-4">
            What Our Clients Say
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Don&apos;t just take our word for it. Here&apos;s what business leaders say about working with Stratedge.
          </p>
        </div>

        <div className="relative">
          <div className="bg-white rounded-2xl p-6 md:p-12 shadow-2xl border border-gray-100 mx-4 md:mx-0">
            <div className="text-center">
              <div className="flex justify-center mb-6">
                {renderStars(testimonials[currentIndex].rating)}
              </div>

              <div className="relative mb-8">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-[var(--primary-purple)] to-[var(--secondary-purple)] rounded-full mx-auto flex items-center justify-center text-white text-xl md:text-2xl font-bold shadow-lg">
                  {testimonials[currentIndex].image}
                </div>
                <div className="absolute inset-0 w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-[var(--primary-purple)] to-[var(--secondary-purple)] rounded-full mx-auto opacity-20 blur-xl -z-10"></div>
              </div>

              <blockquote className="text-lg md:text-xl lg:text-2xl text-[var(--text)] mb-8 leading-relaxed font-medium px-2 md:px-0">
                &ldquo;{testimonials[currentIndex].content}&rdquo;
              </blockquote>

              <div className="border-t border-gray-200 pt-6">
                <h4 className="text-xl font-bold text-[var(--text)] mb-1">
                  {testimonials[currentIndex].name}
                </h4>
                <p className="text-[var(--primary-purple)] font-semibold mb-1">
                  {testimonials[currentIndex].role}
                </p>
                <p className="text-gray-500 text-sm">
                  {testimonials[currentIndex].company}
                </p>
              </div>
            </div>
          </div>

          {/* Navigation Buttons */}
          <button
            onClick={() => {
              prevTestimonial();
              setIsAutoPlaying(false);
            }}
            className="absolute left-2 md:left-0 top-1/2 transform -translate-y-1/2 md:-translate-x-6 bg-white rounded-full p-2 md:p-3 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 border border-gray-200 z-10"
          >
            <svg className="w-5 h-5 md:w-6 md:h-6 text-[var(--primary-purple)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <button
            onClick={() => {
              nextTestimonial();
              setIsAutoPlaying(false);
            }}
            className="absolute right-2 md:right-0 top-1/2 transform -translate-y-1/2 md:translate-x-6 bg-white rounded-full p-2 md:p-3 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 border border-gray-200 z-10"
          >
            <svg className="w-5 h-5 md:w-6 md:h-6 text-[var(--primary-purple)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Indicators */}
        <div className="flex justify-center mt-12 space-x-3">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => goToTestimonial(index)}
              className={`transition-all duration-300 rounded-full ${
                index === currentIndex
                  ? 'w-12 h-3 bg-[var(--primary-purple)]'
                  : 'w-3 h-3 bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>

        {/* Auto-play toggle */}
        <div className="flex justify-center mt-8">
          <button
            onClick={() => setIsAutoPlaying(!isAutoPlaying)}
            className="flex items-center space-x-2 text-gray-600 hover:text-[var(--primary-purple)] transition-colors"
          >
            <div className={`w-3 h-3 rounded-full ${isAutoPlaying ? 'bg-green-500' : 'bg-gray-400'}`}></div>
            <span className="text-sm">
              {isAutoPlaying ? 'Auto-playing' : 'Paused'}
            </span>
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16 text-center">
          <div>
            <div className="text-3xl font-bold text-[var(--primary-purple)] mb-2">500+</div>
            <div className="text-gray-600">Happy Clients</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-[var(--primary-purple)] mb-2">95%</div>
            <div className="text-gray-600">Satisfaction Rate</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-[var(--primary-purple)] mb-2">50+</div>
            <div className="text-gray-600">Cities Covered</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-[var(--primary-purple)] mb-2">24/7</div>
            <div className="text-gray-600">Support</div>
          </div>
        </div>
      </div>
    </section>
  );
}