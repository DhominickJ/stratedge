export default function Contributions() {
  const contributions = [
    {
      title: "Industry Expertise",
      content: "Over 15 years of experience in business consulting across various industries including technology, healthcare, and finance.",
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      )
    },
    {
      title: "Proven Results",
      content: "Our clients have seen an average of 35% improvement in operational efficiency and 25% increase in revenue growth.",
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      )
    },
    {
      title: "Innovation Focus",
      content: "We leverage cutting-edge technologies and methodologies to deliver innovative solutions that drive competitive advantage.",
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      )
    },
    {
      title: "Client Satisfaction",
      content: "98% of our clients report high satisfaction with our services and recommend us to other businesses.",
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      )
    }
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 to-white relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%236B46C1' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      <div className="max-w-6xl mx-auto relative">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-[var(--text)] mb-4">
            Our Contributions
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Delivering exceptional value through expertise, innovation, and proven results
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {contributions.map((contribution, index) => (
            <div
              key={contribution.title}
              className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-gray-100 overflow-hidden"
              style={{ animationDelay: `${index * 0.2}s` }}
            >
              {/* Consistent Violet Background */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{
                background: 'linear-gradient(135deg, rgba(107, 70, 193, 0.1), rgba(139, 95, 246, 0.1))'
              }} />

              {/* Content */}
              <div className="relative z-10 text-center">
                {/* Centered Icon */}
                <div className="flex items-center justify-center w-16 h-16 text-white rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300 mx-auto mb-6" style={{
                  background: 'linear-gradient(135deg, #6B46C1, #8B5CF6)'
                }}>
                  {contribution.icon}
                </div>

                <h3 className="text-xl font-bold text-[var(--text)] mb-4 group-hover:text-[var(--primary-purple)] transition-colors duration-300">
                  {contribution.title}
                </h3>

                <p className="text-gray-600 leading-relaxed group-hover:text-gray-700 transition-colors duration-300">
                  {contribution.content}
                </p>

                {/* Decorative Element */}
                <div className="absolute bottom-4 right-4 w-16 h-16 rounded-full opacity-20 group-hover:opacity-30 transition-opacity duration-300" style={{
                  background: 'linear-gradient(135deg, rgba(107, 70, 193, 0.1), rgba(139, 95, 246, 0.1))'
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}