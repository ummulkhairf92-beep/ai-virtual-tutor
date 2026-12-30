'use client';

import Link from 'next/link';

export default function HomePage() {
  const features = [
    {
      icon: '🧠',
      title: 'AI Virtual Tutor',
      desc: 'Ali and Fatima act as real human-like teachers who explain every concept clearly and interactively.',
    },
    {
      icon: '💬',
      title: 'Interactive Learning',
      desc: 'Ask questions, receive instant answers, get corrections in real time, and continue learning from chat history.',
    },
    {
      icon: '📚',
      title: 'Subject Chat History',
      desc: 'Every subject keeps its own saved sessions so students can reopen and continue anytime.',
    },
    {
      icon: '✨',
      title: 'Smart Correction',
      desc: 'The tutor immediately corrects mistakes, explains the right concept, and keeps the student on track.',
    },
    {
      icon: '🌐',
      title: 'Bilingual Support',
      desc: 'Urdu and Islamiyat are explained in Urdu script, while other subjects adapt to the student’s language.',
    },
    {
      icon: '🎓',
      title: 'Free Education',
      desc: 'Academy of Learning provides free, accessible education for every student—anywhere, anytime.',
    },
  ];

  return (
    <main className="min-h-screen">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-[#e6d8c8]">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#c68b59] flex items-center justify-center text-white font-bold text-lg">
              AL
            </div>
            <div>
              <h1 className="font-bold text-[#3d2b1f] leading-tight">Academy of Learning</h1>
              <p className="text-[10px] text-[#8c7a6b]">AI Virtual Tutor Platform</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm text-[#6b5747]">
            <a href="#vision" className="hover:text-[#c68b59] transition">Professional Vision</a>
            <a href="#professions" className="hover:text-[#c68b59] transition">Professions</a>
            <a href="#contact" className="hover:text-[#c68b59] transition">Contact</a>
          </div>
          <Link
            href="/login"
            className="px-5 py-2.5 rounded-xl bg-[#c68b59] hover:bg-[#a86e3d] text-white text-sm font-semibold transition shadow-lg shadow-[#c68b59]/30"
          >
            Start Learning Free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <div className="inline-block px-4 py-1.5 rounded-full bg-[#f9f4ef] border border-[#e6d8c8] text-[#a86e3d] text-xs font-semibold">
            ★ Free Education · Smart Tutoring · Interactive Platform
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold text-[#3d2b1f] leading-tight">
            Learn Smarter with your own{' '}
            <span className="text-[#c68b59]">AI Virtual Tutor</span>
          </h2>
          <p className="text-[#6b5747] text-lg leading-relaxed">
            Academy of Learning provides a personal AI teacher that explains every subject clearly,
            interactively, and step-by-step—just like a real human teacher.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/login"
              className="px-6 py-3 rounded-xl bg-[#c68b59] hover:bg-[#a86e3d] text-white font-semibold transition shadow-lg shadow-[#c68b59]/30"
            >
              Start Learning Free →
            </Link>
            <a
              href="#professions"
              className="px-6 py-3 rounded-xl bg-white border border-[#e6d8c8] text-[#3d2b1f] font-semibold hover:border-[#c68b59] transition"
            >
              Explore Professions
            </a>
          </div>
          <div className="flex items-center gap-6 pt-4">
            <div>
              <p className="text-2xl font-bold text-[#c68b59]">8</p>
              <p className="text-xs text-[#8c7a6b]">Subjects</p>
            </div>
            <div className="w-px h-10 bg-[#e6d8c8]" />
            <div>
              <p className="text-2xl font-bold text-[#c68b59]">100%</p>
              <p className="text-xs text-[#8c7a6b]">Free Education</p>
            </div>
            <div className="w-px h-10 bg-[#e6d8c8]" />
            <div>
              <p className="text-2xl font-bold text-[#c68b59]">24/7</p>
              <p className="text-xs text-[#8c7a6b]">Tutor Support</p>
            </div>
          </div>
        </div>

        {/* Hero Image */}
        <div className="relative">
          <div className="bg-white border border-[#e6d8c8] rounded-3xl p-3 shadow-xl shadow-[#c68b59]/10 overflow-hidden relative">
            <img
              src="/hero.jpg"
              alt="Happy students in different professions with male and female teachers"
              className="w-full h-[400px] object-cover object-top rounded-2xl"
            />
          </div>
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-[#c68b59]/10 rounded-full blur-2xl" />
          <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-[#a86e3d]/10 rounded-full blur-2xl" />
        </div>
      </section>

      {/* Professional Vision */}
      <section id="vision" className="bg-white border-y border-[#e6d8c8] py-20">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-4">
            <h2 className="text-3xl font-bold text-[#3d2b1f]">Professional Vision</h2>
            <div className="w-16 h-1 bg-[#c68b59] rounded-full" />
            <p className="text-[#6b5747] leading-relaxed">
              Our vision is to provide world-class, free, and AI-powered education to every student
              in Pakistan and beyond. We aim to create an environment where students learn at their own
              pace, ask questions without hesitation, and achieve their full academic potential.
            </p>
            <p className="text-[#6b5747] leading-relaxed">
              Academy of Learning combines modern AI technology with human-friendly teaching methods
              to deliver a professional, reliable, and engaging learning experience.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-3xl font-bold text-[#3d2b1f]">Our Mission</h2>
            <div className="w-16 h-1 bg-[#c68b59] rounded-full" />
            <ul className="space-y-3 text-sm text-[#6b5747]">
              <li className="flex items-start gap-2">
                <span className="text-[#c68b59]">✓</span> Provide free, accessible education for all students
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#c68b59]">✓</span> Deliver concept-based learning instead of rote memorization
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#c68b59]">✓</span> Support both English and Urdu-medium students
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#c68b59]">✓</span> Maintain a safe, friendly, and professional learning space
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Professions */}
      <section id="professions" className="max-w-6xl mx-auto px-6 py-20 space-y-10">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-bold text-[#3d2b1f]">Professions & Features</h2>
          <p className="text-[#8c7a6b] max-w-2xl mx-auto">
            Everything required for a modern, professional online school—all in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <div
              key={f.title}
              className="p-6 rounded-2xl bg-white border border-[#e6d8c8] hover:border-[#c68b59] transition-all hover:-translate-y-1 shadow-sm hover:shadow-lg hover:shadow-[#c68b59]/10"
            >
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-[#3d2b1f] text-lg">{f.title}</h3>
              <p className="text-sm text-[#8c7a6b] mt-2 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Free Education Highlight */}
      <section className="bg-[#f9f4ef] border-y border-[#e6d8c8] py-14">
        <div className="max-w-6xl mx-auto px-6 text-center space-y-4">
          <h2 className="text-2xl font-bold text-[#3d2b1f]">100% Free Education</h2>
          <p className="text-[#6b5747] max-w-2xl mx-auto">
            We believe education should not be a privilege. Academy of Learning is free to use for all students.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {['English', 'Urdu', 'Mathematics', 'Science', 'Technology', 'Artificial Intelligence', 'Islamiyat', 'Pakistan Studies'].map((s) => (
              <span
                key={s}
                className="px-4 py-2 rounded-full bg-white border border-[#e6d8c8] text-sm font-medium text-[#3d2b1f]"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="max-w-6xl mx-auto px-6 py-20">
        <div className="bg-white border border-[#e6d8c8] rounded-3xl p-10 text-center space-y-4 shadow-lg shadow-[#c68b59]/10">
          <h2 className="text-3xl font-bold text-[#3d2b1f]">Get in Touch</h2>
          <p className="text-[#8c7a6b] max-w-xl mx-auto">
            If you have any questions, suggestions, or feedback, feel free to email us. We will be happy to help.
          </p>
          <a
            href="mailto:ummulkhairf92@gmail.com"
            className="inline-block px-6 py-3 rounded-xl bg-[#c68b59] hover:bg-[#a86e3d] text-white font-semibold transition shadow-lg shadow-[#c68b59]/30"
          >
            ✉️ ummulkhairf92@gmail.com
          </a>
          <p className="text-xs text-[#8c7a6b] pt-2">Academy of Learning · AI Virtual Tutor Platform</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#e6d8c8] py-8 text-center text-xs text-[#8c7a6b]">
        © 2026 Academy of Learning · AI Virtual Tutor Platform
      </footer>
    </main>
  );
}