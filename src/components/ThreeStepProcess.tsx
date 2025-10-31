import StratEdgeLogo from "./StratEdgeLogo";
import { useIsMobile } from "@/hooks/useIsMobile";

export default function ThreeStepProcess() {
  const isMobile = useIsMobile();

  const steps = [
    {
      number: 1,
      title: "Analyze & Strategize",
      description:
        "We analyze your business data and develop comprehensive strategies to achieve your goals.",
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9.663
17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4
12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072
0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4
0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
          />
        </svg>
      ),
    },
    {
      number: 2,
      title: "Implement & Execute",
      description:
        "Our team executes the strategy with precision, ensuring smooth implementation and measurable results.",
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9
            19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2
            2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6
            0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2
            0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
      ),
    },
    {
      number: 3,
      title: "Optimize & Scale",
      description:
        "We continuously optimize processes and scale your business for long-term success and growth.",
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13
10V3L4 14h7v7l9-11h-7z"
          />
        </svg>
      ),
    },
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-center text-[var(--text)] mb-16">
          How {StratEdgeLogo()} gives you that{" "}
          <span className="text-[var(--secondary-purple)]"> EDGE</span>?
        </h2>
        {/* Numbered Circles with Connecting Lines - Hidden on mobile */}
        {!isMobile && (
          <div className="flex items-center justify-center space-x-4 mb-12">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center">
                {/* Step Circle */}
                <div className="flex flex-col items-center group">
                   <div
                     className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-xl mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg group-hover:shadow-xl"
                     style={{
                       background: "linear-gradient(135deg, #6B46C1, #8B5CF6)",
                     }}
                   >
                     {step.number}
                   </div>
                  <h3 className="text-lg font-semibold text-[var(--text)] text-center max-w-32 group-hover:text-[var(--primary-purple)] transition-colors">
                    {step.title}
                  </h3>
                </div>

                {/* Connecting Line (not for last item) */}
                {index < steps.length - 1 && (
                   <div
                     className="w-16 h-0.5 mx-4 mt-[-32px] opacity-60"
                     style={{
                       background: "linear-gradient(135deg, #6B46C1, #8B5CF6)",
                     }}
                   ></div>
                )}
              </div>
            ))}
          </div>
        )}
        {/* Step Descriptions */}
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <div
              key={step.number}
              className="bg-white border border-gray-200 rounded-lg p-6 text-center shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 animate-fade-in-up"
              style={{ animationDelay: `${index * 0.2}s` }}
            >
               <div
                 className="inline-flex items-center justify-center w-12 h-12 text-white rounded-full mb-4"
                 style={{
                   background: "linear-gradient(135deg, #6B46C1, #8B5CF6)",
                 }}
               >
                 {step.icon}
               </div>
              <h3 className="text-lg font-semibold text-[var(--text)] mb-4">
                {step.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
