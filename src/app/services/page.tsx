"use client";

import Header from "../../components/Header";
import ServicesGrid from "../../components/ServicesGrid";
import Footer from "../../components/Footer";

export default function ServicesPage() {
  return (
    <div className="min-h-screen">
      <Header />
      <ServicesGrid />
      <Footer />
    </div>
  );
}