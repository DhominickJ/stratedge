import Button from "./Button";
export default function FooterCTA() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[var(--banner)]">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl sm:text-4xl lg:text-4xl font-bold text-white mb-8 animate-typewriter">
          Ready to Make your Data-Backed Business Idea?
        </h2>
        <p className="text-lg sm:text-xl text-white/90 mb-12 max-w-2xl mx-auto">
          Join hundreds of successful businesses that have transformed their
          operations with StratEdge. Lets build something amazing together.
        </p>
      </div>
      <div className="text-center">
        <Button text={"Start Your Journey Today"} />
      </div>
    </section>
  );
}
