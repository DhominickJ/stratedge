"use client";
import Image from "next/image";
import Link from "next/link";

import { useState } from "react";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-[linear-gradient(to_bottom,#E6DBFF_20%,#ffffff_80%,#ffffff80_100%)] shadow-sm sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            {/* <h1 className="text-2xl font-bold text-[var(--primary-purple)]">
              StratEdge
            </h1> */}
            <Image
              src={"/assets/headerIcon.png"}
              width={150}
              height={100}
              alt="logo"
            />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              <Link
                href="/"
                className="text-[var(--text)] hover:text-[var(--primary-purple)] px-3 py-2 text-sm font-medium transition-colors"
              >
                Home
              </Link>
              <Link
                href="/services"
                className="text-[var(--text)] hover:text-[var(--primary-purple)] px-3 py-2 text-sm font-medium transition-colors"
              >
                Services
              </Link>
              <Link
                href="/pricing"
                className="text-[var(--text)] hover:text-[var(--primary-purple)] px-3 py-2 text-sm font-medium transition-colors"
              >
                Pricing
              </Link>
              <Link
                href="/founders"
                className="text-[var(--text)] hover:text-[var(--primary-purple)] px-3 py-2 text-sm font-medium transition-colors"
              >
                Founders
              </Link>
              <Link
                href="/pitch"
                className="text-[var(--text)] hover:text-[var(--primary-purple)] px-3 py-2 text-sm font-medium transition-colors"
              >
                Pitch Analysis
              </Link>
            </div>
          </div>

          {/* Sign Up Button */}
          <div className="hidden md:block">
            <Link
              href={"/splash"}
              className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] text-white px-6 py-2 rounded-lg font-medium hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] transition-all duration-200 w-full mt-4"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-[var(--text)] hover:text-[var(--primary-purple)] p-2"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                {isMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t">
              <Link
                href="/"
                className="text-[var(--text)] hover:text-[var(--primary-purple)] block px-3 py-2 text-base font-medium"
              >
                Home
              </Link>
              <Link
                href="/services"
                className="text-[var(--text)] hover:text-[var(--primary-purple)] block px-3 py-2 text-base font-medium"
              >
                Services
              </Link>
              <Link
                href="/pricing"
                className="text-[var(--text)] hover:text-[var(--primary-purple)] block px-3 py-2 text-base font-medium"
              >
                Pricing
              </Link>
              <Link
                href="/founders"
                className="text-[var(--text)] hover:text-[var(--primary-purple)] block px-3 py-2 text-base font-medium"
              >
                Founders
              </Link>
              <Link
                href="/pitch"
                className="text-[var(--text)] hover:text-[var(--primary-purple)] block px-3 py-2 text-base font-medium"
              >
                Pitch Analysis
              </Link>
              <Link
                href={"/splash"}
                className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] text-white px-6 py-2 rounded-lg font-medium hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] transition-all duration-200 w-full mt-8"
              >
                Get Started
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
