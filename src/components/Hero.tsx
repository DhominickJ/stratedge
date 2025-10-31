// import backgroundImage from ;
import Image from "next/image";

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8">
      {/* Background Image using Next.js Image component */}
      <Image
        src="/assets/background.png"
        alt="StratEdge Business Consulting Background"
        fill
        className="object-cover -z-10"
        priority
      />

      <div className="w-full max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center min-h-screen">
          {/* Left Side - Text Content with Linear Gradient Glass Overlay */}
          <div
            className="text-left p-8 rounded-2xl backdrop-blur shadow-2xl"
            style={{
              background:
                "linear-gradient(to right, rgba(255, 255, 255, 0.08)) 0%, rgba(139, 95, 246, 0.06) 30%, rgba(107, 70, 193, 0.52)",
            }}
          >
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-[var(--accent-gray)] drop-shadow-[0_1.2px_1.2px_rgba(255,255,255,0.8)] mb-6 leading-tight animate-fade-in-up">
              Ready to Start your Business?
            </h1>
            <p
              className="text-base sm:text-lg md:text-xs lg:text-base text-white/90 mb-8 leading-relaxed animate-fade-in-up max-w-lg"
              style={{ animationDelay: "0.2s" }}
            >
              Transform your business ideas into reality with our expert
              consulting services. We provide data-driven insights, strategic
              guidance, and innovative solutions to help you build and scale
              your business successfully.
            </p>

            {/* Search Bar */}
            <div
              className="max-w-sm animate-fade-in-up"
              style={{ animationDelay: "0.4s" }}
            >
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search for services..."
                  className="w-full px-6 py-4 pr-12 text-base sm:text-lg border-2 border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white backdrop-blur-sm text-white placeholder-white/70 shadow-xl hover:shadow-2xl transition-all duration-300"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.02))",
                  }}
                />
                <button className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/80 hover:text-white transition-colors">
                  <svg
                    className="h-6 w-6"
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

          {/* Right Side - Empty for now */}
          <div className="hidden lg:block">
            {/* Space for future content or visual elements */}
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
