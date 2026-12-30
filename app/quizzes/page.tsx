'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

type Student = { id: number; name: string; tutor_name: string };
type ProgressItem = {
  subject_id: number;
  subject_name: string;
  total: number;
  attempted: number;
  correct: number;
  percentage: number;
};

export default function QuizzesPage() {
  const router = useRouter();
  const [student, setStudent] = useState<Student | null>(null);
  const [progress, setProgress] = useState<ProgressItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem('student');
    if (!raw) { router.replace('/login'); return; }
    const parsed = JSON.parse(raw);
    setStudent(parsed);

    fetch(`/api/quizzes/progress?student_id=${parsed.id}`)
      .then((res) => res.json())
      .then((data) => {
        setProgress(data.progress || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [router]);

  if (!student) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-[#c68b59] animate-pulse">Loading...</p>
      </main>
    );
  }

  const icons = ['📖', '📝', '📐', '🔬', '💻', '🤖', '🕌', '🇵🇰'];

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <Link href="/dashboard" className="text-sm text-[#c68b59] hover:text-[#a86e3d] font-medium">
            ← Back to Dashboard
          </Link>
          <span className="text-xs text-[#8c7a6b] font-semibold">
            Student: <span className="text-[#c68b59]">{student.name}</span>
          </span>
        </div>

        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-[#3d2b1f]">Quiz & Test Center</h1>
          <p className="text-sm text-[#8c7a6b]">
            Test your knowledge with 50 questions per subject. Track your progress!
          </p>
        </div>

        {loading ? (
          <p className="text-[#c68b59] animate-pulse text-center">Loading quizzes...</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {progress.map((p, idx) => (
              <Link
                key={p.subject_id}
                href={`/quizzes/${p.subject_id}`}
                className="group p-6 rounded-3xl bg-white border border-[#e6d8c8] hover:border-[#c68b59] transition-all hover:-translate-y-1 shadow-sm hover:shadow-lg hover:shadow-[#c68b59]/10 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-3xl">{icons[idx % icons.length]}</span>
                    <span className="text-xs font-bold text-[#c68b59] bg-[#f9f4ef] px-2.5 py-1 rounded-lg">
                      {p.total} MCQs
                    </span>
                  </div>
                  <h3 className="font-bold text-xl text-[#3d2b1f] group-hover:text-[#a86e3d] transition">
                    {p.subject_name}
                  </h3>

                  {/* Progress bar */}
                  <div className="mt-4 space-y-1.5">
                    <div className="flex justify-between text-xs text-[#8c7a6b]">
                      <span>{p.correct} / {p.total} correct</span>
                      <span className="font-semibold text-[#c68b59]">{p.percentage}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#f9f4ef] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#c68b59] transition-all"
                        style={{ width: `${p.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-[#f3e6d8] flex items-center justify-between text-xs font-semibold text-[#c68b59]">
                  <span>Start Quiz</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}