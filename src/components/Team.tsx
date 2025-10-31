"use client";

import { useState } from "react";

export default function Team() {
  const [expandedBio, setExpandedBio] = useState<number | null>(null);

  const teamMembers = [
    {
      name: "Dhomii",
      role: "Chief Executive Officer",
      bio: "With over 20 years in business consulting, Dhomii leads StratEdge with a vision for innovative solutions that drive real results. Passionate about leveraging technology to transform traditional businesses.",
      image: "DJ",
      linkedin: "#",
      email: "dhomii@stratedge.com"
    },
    {
      name: "RJ",
      role: "Chief Strategy Officer",
      bio: "RJ brings deep expertise in market analysis and strategic planning, helping clients navigate complex business landscapes. Former consultant at top-tier firms with a track record of successful transformations.",
      image: "RJ",
      linkedin: "#",
      email: "rj@stratedge.com"
    },
    {
      name: "Reeca",
      role: "Head of Operations",
      bio: "Reeca ensures seamless execution of our consulting projects, maintaining the highest standards of quality and client satisfaction. Expert in operational excellence and process optimization.",
      image: "RG",
      linkedin: "#",
      email: "reeca@stratedge.com"
    },
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[var(--accent-gray)] to-gray-100">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-[var(--text)] mb-4">
            Meet Our Founders
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Our experienced team combines decades of business expertise with cutting-edge technology to deliver exceptional results.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {teamMembers.map((member, index) => (
            <div
              key={member.name}
              className="bg-white rounded-2xl shadow-xl p-8 text-center transform hover:-translate-y-4 transition-all duration-500 hover:shadow-2xl group"
              style={{ animationDelay: `${index * 0.2}s` }}
            >
              <div className="relative mb-6">
                <div className="w-32 h-32 bg-gradient-to-br from-[var(--primary-purple)] to-[var(--secondary-purple)] rounded-full mx-auto flex items-center justify-center text-white text-3xl font-bold shadow-lg group-hover:scale-110 transition-transform duration-300">
                  {member.image}
                </div>
                <div className="absolute inset-0 w-32 h-32 bg-gradient-to-br from-[var(--primary-purple)] to-[var(--secondary-purple)] rounded-full mx-auto opacity-0 group-hover:opacity-20 transition-opacity duration-300 -z-10 blur-xl"></div>
              </div>

              <h3 className="text-2xl font-bold text-[var(--text)] mb-2">
                {member.name}
              </h3>
              <p className="text-[var(--primary-purple)] font-semibold text-lg mb-4">
                {member.role}
              </p>

              <div className="flex justify-center space-x-4 mb-6">
                 <a
                   href={member.linkedin}
                   className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 hover:text-white transition-all duration-300 hover:shadow-lg"
                   style={{
                     background: "linear-gradient(135deg, #6B46C1, #8B5CF6)",
                   }}
                 >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                </a>
                 <a
                   href={`mailto:${member.email}`}
                   className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 hover:text-white transition-all duration-300 hover:shadow-lg"
                   style={{
                     background: "linear-gradient(135deg, #6B46C1, #8B5CF6)",
                   }}
                 >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </a>
              </div>

               <button
                 onClick={() =>
                   setExpandedBio(expandedBio === index ? null : index)
                 }
                 className="inline-flex items-center px-4 py-2 bg-gray-100 hover:text-white text-[var(--text)] rounded-lg transition-all duration-300 hover:shadow-lg"
                 style={{
                   background: "linear-gradient(135deg, #6B46C1, #8B5CF6)",
                 }}
               >
                <span className="mr-2">
                  {expandedBio === index ? "Show Less" : "Read Bio"}
                </span>
                <svg
                  className={`w-4 h-4 transition-transform duration-300 ${
                    expandedBio === index ? "rotate-180" : ""
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {expandedBio === index && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg animate-fade-in">
                  <p className="text-gray-700 leading-relaxed">
                    {member.bio}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Call to Action */}
        <div className="mt-16 text-center">
          <h3 className="text-2xl font-bold text-[var(--text)] mb-4">
            Ready to Work with Our Team?
          </h3>
            <p className="text-gray-600 mb-6">
              Let&apos;s discuss how we can help transform your business.
            </p>
          <button className="bg-gradient-to-r from-[var(--primary-purple)] to-[var(--secondary-purple)] text-white px-8 py-3 rounded-lg font-semibold hover:shadow-lg hover:shadow-[var(--primary-purple)]/30 transition-all duration-300">
            Get in Touch
          </button>
        </div>
      </div>
    </section>
  );
}
