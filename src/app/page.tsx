"use client";

import Header from "../components/Header";
import Hero from "../components/Hero";
import MobileHero from "../components/MobileHero";
import BusinessConsulting from "../components/BusinessConsulting";
import ThreeStepProcess from "../components/ThreeStepProcess";
import ServicesGrid from "../components/ServicesGrid";
import Contributions from "../components/Contributions";
import WhoWeServe from "../components/WhoWeServe";
import Testimonials from "../components/Testimonials";
import FooterCTA from "../components/FooterCTA";
import Footer from "../components/Footer";
import { useIsMobile } from "../hooks/useIsMobile";

export default function Home() {
  const isMobile = useIsMobile();

  return (
    <div className="min-h-screen">
      <Header />
      {isMobile ? <MobileHero /> : <Hero />}
      <BusinessConsulting />
      <ThreeStepProcess />
      <ServicesGrid />
      <Contributions />
      <WhoWeServe />
      <Testimonials />
      <FooterCTA />
      <Footer />
    </div>
  );
}
