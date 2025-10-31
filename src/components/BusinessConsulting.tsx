import Button from "./Button";

export default function BusinessConsulting() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[var(--banner)]">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-xl sm:text-4xl lg:text-4xl font-bold text-white mb-6 animate-slide-in-left">
          Ready to Learn where the industry is heading towards?
        </h2>
        <p className="text-xs sm:text-base text-white/90 leading-relaxed animate-slide-in-right">
          We help businesses navigate complex challenges and seize new
          opportunities. Our expert consultants provide strategic guidance,
          operational excellence, and innovative solutions to drive sustainable
          growth and competitive advantage.
        </p>
      </div>
      <div className="text-center mt-8">
        <Button text="Learn More About Our Services" />
      </div>
    </section>
  );
}
