'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signOut } from 'next-auth/react';

type Student = { id: number; name: string; gender: string; tutor_name: string };
type Subject = { id: number; name: string; slug: string };
type Progress = {
  subject_id: number;
  subject_name: string;
  total: number;
  correct: number;
  percentage: number;
};

export default function DashboardPage() {
  const router = useRouter();
  const [student, setStudent] = useState<Student | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [dateStr, setDateStr] = useState('');

  useEffect(() => {
    const raw = localStorage.getItem('student');
    if (!raw) { router.replace('/login'); return; }
    const parsed = JSON.parse(raw);
    setStudent(parsed);

    setDateStr(
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    );

    fetch('/api/subjects')
      .then((res) => res.json())
      .then((data) => setSubjects(data.subjects || []))
      .catch(() => {});

    fetch(`/api/quizzes/progress?student_id=${parsed.id}`)
      .then((res) => res.json())
      .then((data) => setProgress(data.progress || []))
      .catch(() => {});
  }, [router]);

  if (!student) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-[#c68b59] animate-pulse">Loading...</p>
      </main>
    );
  }

  const subjectIcons = ['📖', '📝', '📐', '🔬', '💻', '🤖', '🕌', '🇵🇰'];

  return (
    <main className="min-h-screen">
      {/* Top Navbar */}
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

          <div className="flex items-center gap-3">
            <Link
              href="/quizzes"
              className="px-4 py-2 text-sm rounded-xl bg-[#c68b59] hover:bg-[#a86e3d] text-white font-semibold transition shadow-md"
            >
              🎯 Quizzes
            </Link>
            <button
              onClick={async () => {
                localStorage.removeItem('student');
                await signOut({ callbackUrl: '/login' });
              }}
              className="px-4 py-2 text-sm rounded-xl border border-[#e6d8c8] text-[#8c7a6b] hover:border-red-400 hover:text-red-500 transition bg-[#f9f4ef]"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* Welcome Banner */}
        <header className="bg-gradient-to-r from-white to-[#f9f4ef] border border-[#e6d8c8] rounded-3xl p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#c68b59]">● Welcome Back</p>
            <h2 className="text-3xl font-extrabold text-[#3d2b1f]">
              Hi, {student.name} 👋
            </h2>
            <p className="text-sm text-[#8c7a6b]">{dateStr}</p>
            <p className="text-sm text-[#6b5747] pt-1">
              Assigned Tutor:{' '}
              <span className="text-[#c68b59] font-bold">{student.tutor_name}</span>
            </p>
          </div>
          <div className="flex items-center gap-3 bg-white border border-[#e6d8c8] rounded-2xl px-5 py-3">
            <div className="w-12 h-12 rounded-full bg-[#f9f4ef] border-2 border-[#c68b59] flex items-center justify-center text-xl font-bold text-[#c68b59]">
              {student.tutor_name[0]}
            </div>
            <div>
              <p className="text-xs text-[#8c7a6b]">Your AI Tutor</p>
              <p className="font-bold text-[#3d2b1f]">{student.tutor_name}</p>
            </div>
            <span className="ml-2 w-3 h-3 rounded-full bg-green-500 animate-pulse" />
          </div>
        </header>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#e6d8c8] rounded-2xl p-5 flex items-center gap-4 shadow-sm">
            <div className="text-3xl">📚</div>
            <div>
              <p className="text-2xl font-bold text-[#c68b59]">8</p>
              <p className="text-xs text-[#8c7a6b]">Subjects Available</p>
            </div>
          </div>
          <div className="bg-white border border-[#e6d8c8] rounded-2xl p-5 flex items-center gap-4 shadow-sm">
            <div className="text-3xl">🎯</div>
            <div>
              <p className="text-2xl font-bold text-[#c68b59]">400+</p>
              <p className="text-xs text-[#8c7a6b]">Quiz MCQs</p>
            </div>
          </div>
          <div className="bg-white border border-[#e6d8c8] rounded-2xl p-5 flex items-center gap-4 shadow-sm">
            <div className="text-3xl">💬</div>
            <div>
              <p className="text-2xl font-bold text-[#c68b59]">24/7</p>
              <p className="text-xs text-[#8c7a6b]">AI Tutor Support</p>
            </div>
          </div>
        </div>

        {/* Subjects Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-[#3d2b1f]">Choose a Subject</h2>
            <div className="h-px flex-1 bg-gradient-to-r from-[#e6d8c8] to-transparent" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {subjects.map((s, idx) => (
              <Link
                key={s.id}
                href={`/subjects/${s.id}`}
                className="group relative p-6 rounded-3xl bg-white border border-[#e6d8c8] hover:border-[#c68b59] transition-all hover:-translate-y-1.5 hover:shadow-xl hover:shadow-[#c68b59]/10 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-3xl">{subjectIcons[idx % subjectIcons.length]}</span>
                    <span className="text-xs font-bold text-[#c68b59] bg-[#f9f4ef] px-2.5 py-1 rounded-lg">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="font-bold text-xl text-[#3d2b1f] group-hover:text-[#a86e3d] transition">
                    {s.name}
                  </h3>
                  <p className="text-xs text-[#8c7a6b] mt-1">
                    Interactive lessons with {student.tutor_name}
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-[#f3e6d8] flex items-center justify-between text-xs font-semibold text-[#c68b59]">
                  <span>Open Subject</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Quizzes & Tests Section — right below subjects */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-[#3d2b1f]">Quizzes & Tests</h2>
            <div className="h-px flex-1 bg-gradient-to-r from-[#e6d8c8] to-transparent" />
            <Link href="/quizzes" className="text-xs font-semibold text-[#c68b59] hover:text-[#a86e3d]">
              View All →
            </Link>
          </div>

          {/* Big orange banner */}
          <Link
            href="/quizzes"
            className="block bg-gradient-to-r from-[#c68b59] to-[#a86e3d] rounded-3xl p-8 text-white shadow-lg shadow-[#c68b59]/20 hover:scale-[1.01] transition"
          >
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-2xl font-bold">Test Your Knowledge 🎯</h3>
                <p className="text-sm text-white/90 mt-1">
                  400 hard-level MCQs across 8 subjects. Track your progress!
                </p>
              </div>
              <span className="px-6 py-3 rounded-xl bg-white text-[#c68b59] font-bold shadow-md shrink-0">
                Start Quiz →
              </span>
            </div>
          </Link>

          {/* Per-subject quick quiz cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {progress.map((p, idx) => (
              <Link
                key={p.subject_id}
                href={`/quizzes/${p.subject_id}`}
                className="p-4 rounded-2xl bg-white border border-[#e6d8c8] hover:border-[#c68b59] transition-all shadow-sm hover:shadow-md"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xl">{subjectIcons[idx % subjectIcons.length]}</span>
                  <span className="text-xs font-bold text-[#c68b59]">{p.percentage}%</span>
                </div>
                <p className="font-semibold text-sm text-[#3d2b1f] truncate">{p.subject_name}</p>
                <div className="mt-2 h-1.5 rounded-full bg-[#f9f4ef] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#c68b59]"
                    style={{ width: `${p.percentage}%` }}
                  />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}