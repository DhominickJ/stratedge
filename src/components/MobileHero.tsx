import Image from "next/image";

export default function MobileHero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center px-4">
      {/* Background Image using Next.js Image component */}
      <Image
        src="/assets/background.png"
        alt="StratEdge Business Consulting Background"
        fill
        className="object-cover -z-10"
        priority
      />

      <div className="w-full max-w-md mx-auto relative z-10 text-center">
        <div
          className="p-6 rounded-2xl shadow-2xl"
          style={{
            background:
              "linear-gradient(to bottom, rgba(255, 255, 255, 0.08), rgba(139, 95, 246, 0.06))",
          }}
        >
          <h1 className="text-3xl font-bold text-[var(--accent-gray)] drop-shadow-[0_1.2px_1.2px_rgba(255,255,255,0.8)] mb-4 leading-tight">
            Ready to Start your Business?
          </h1>
          <p className="text-base text-white/90 mb-6 leading-relaxed">
            Transform your business ideas into a viable study with our expert
            consulting services.
          </p>

          {/* Search Bar */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search for services..."
              className="w-full px-4 py-3 pr-10 text-base border-2 border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white text-white placeholder-white/70 shadow-xl"
              style={{
                background:
                  "linear-gradient(135deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.02))",
              }}
            />
            <button className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/80 hover:text-white">
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <svg
          className="w-6 h-6 text-white/80"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 14l-7 7m0 0l-7-7m7 7V3"
          />
        </svg>
      </div>
    </section>
  );
}
