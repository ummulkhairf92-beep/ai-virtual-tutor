'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

type Quiz = {
  id: number;
  subject_id: number;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: string;
  difficulty: string;
};

type Attempt = {
  quiz_id: number;
  selected_option: string;
  is_correct: number | boolean;
};

function QuizContent() {
  const params = useParams();
  const router = useRouter();
  const subjectId = Number(params.subjectId);

  const [student, setStudent] = useState<any>(null);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [stats, setStats] = useState({ total: 0, attempted: 0, correct: 0, percentage: 0 });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [locked, setLocked] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem('student');
    if (!raw) { router.replace('/login'); return; }
    const parsed = JSON.parse(raw);
    setStudent(parsed);

    fetch(`/api/quizzes?subject_id=${subjectId}&student_id=${parsed.id}`)
      .then((res) => res.json())
      .then((data) => {
        setQuizzes(data.quizzes || []);
        setAttempts(data.attempts || []);
        setStats(data.stats || { total: 0, attempted: 0, correct: 0, percentage: 0 });

        const firstAttempt = (data.attempts || []).find((a: Attempt) => a.is_correct);
        if (firstAttempt) {
          const idx = (data.quizzes || []).findIndex((q: Quiz) => q.id === firstAttempt.quiz_id);
          if (idx >= 0) {
            setCurrentIndex(idx);
            setSelected(firstAttempt.selected_option);
            setFeedback('correct');
            setLocked(true);
          }
        }

        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [subjectId, router]);

  async function handleSelect(option: string) {
    if (locked) return;
    setSelected(option);

    const quiz = quizzes[currentIndex];
    try {
      const res = await fetch('/api/quizzes/answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: student.id,
          quizId: quiz.id,
          selectedOption: option,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      if (data.isCorrect) {
        setFeedback('correct');
        setLocked(true);

        const newAttempt: Attempt = {
          quiz_id: quiz.id,
          selected_option: option,
          is_correct: true,
        };

        setAttempts((prev) => {
          const filtered = prev.filter((a) => a.quiz_id !== quiz.id);
          return [...filtered, newAttempt];
        });

        setStats((prev) => {
          const alreadyAttempted = attempts.some((a) => a.quiz_id === quiz.id && a.is_correct);
          const prevCorrect = attempts.find((a) => a.quiz_id === quiz.id && a.is_correct);
          const newCorrect = prev.correct - (prevCorrect ? 1 : 0) + 1;
          const newAttempted = alreadyAttempted ? prev.attempted : prev.attempted + 1;
          return {
            ...prev,
            attempted: newAttempted,
            correct: newCorrect,
            percentage: prev.total > 0 ? Math.round((newCorrect / prev.total) * 100) : 0,
          };
        });
      } else {
        setFeedback('wrong');
        setLocked(false);
      }
    } catch (err) {
      console.error(err);
    }
  }

  function nextQuestion() {
    if (currentIndex < quizzes.length - 1) {
      const nextQuiz = quizzes[currentIndex + 1];
      const existing = attempts.find((a) => a.quiz_id === nextQuiz.id && a.is_correct);
      setCurrentIndex(currentIndex + 1);
      if (existing) {
        setSelected(existing.selected_option);
        setFeedback('correct');
        setLocked(true);
      } else {
        setSelected(null);
        setFeedback(null);
        setLocked(false);
      }
    }
  }

  function prevQuestion() {
    if (currentIndex > 0) {
      const prevQuiz = quizzes[currentIndex - 1];
      const existing = attempts.find((a) => a.quiz_id === prevQuiz.id && a.is_correct);
      setCurrentIndex(currentIndex - 1);
      if (existing) {
        setSelected(existing.selected_option);
        setFeedback('correct');
        setLocked(true);
      } else {
        setSelected(null);
        setFeedback(null);
        setLocked(false);
      }
    }
  }

  if (!student) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-[#c68b59] animate-pulse">Loading...</p>
      </main>
    );
  }

  if (loading || quizzes.length === 0) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-[#c68b59] animate-pulse">
          {loading ? 'Loading quiz...' : 'No quizzes available for this subject yet.'}
        </p>
      </main>
    );
  }

  const quiz = quizzes[currentIndex];

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Link href="/quizzes" className="text-sm text-[#c68b59] hover:text-[#a86e3d] font-medium">
            ← Back to Quizzes
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-[#8c7a6b]">
              Question <span className="font-bold text-[#3d2b1f]">{currentIndex + 1}</span> / {quizzes.length}
            </span>
            <span className="px-3 py-1 rounded-full bg-[#c68b59] text-white font-semibold text-xs">
              {stats.percentage}% Complete
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 rounded-full bg-[#f9f4ef] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#c68b59] transition-all"
            style={{ width: `${((currentIndex + 1) / quizzes.length) * 100}%` }}
          />
        </div>

        {/* Question Card */}
        <div className="bg-white border border-[#e6d8c8] rounded-3xl p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#c68b59] bg-[#f9f4ef] px-3 py-1 rounded-full">
              {quiz.difficulty.toUpperCase()}
            </span>
            {locked && (
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-green-100 text-green-700">
                ✓ Correct
              </span>
            )}
          </div>

          <h2 className="text-xl md:text-2xl font-bold text-[#3d2b1f] leading-relaxed">
            {quiz.question}
          </h2>

          <div className="space-y-3">
            {(['A', 'B', 'C', 'D'] as const).map((opt) => {
              const text =
                opt === 'A' ? quiz.option_a :
                opt === 'B' ? quiz.option_b :
                opt === 'C' ? quiz.option_c : quiz.option_d;

              const isSelected = selected === opt;
              const isCorrect = quiz.correct_option === opt;
              const showCorrect = locked && isCorrect;
              const showWrong = feedback === 'wrong' && isSelected && !isCorrect;

              return (
                <button
                  key={opt}
                  onClick={() => handleSelect(opt)}
                  disabled={locked}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-3 ${
                    showCorrect
                      ? 'bg-green-50 border-green-500 text-green-900'
                      : showWrong
                      ? 'bg-red-50 border-red-500 text-red-900'
                      : isSelected
                      ? 'bg-[#f9f4ef] border-[#c68b59] text-[#3d2b1f]'
                      : 'bg-white border-[#e6d8c8] text-[#3d2b1f] hover:border-[#c68b59] hover:bg-[#f9f4ef]/50'
                  } ${locked ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                      showCorrect
                        ? 'bg-green-500 text-white'
                        : showWrong
                        ? 'bg-red-500 text-white'
                        : isSelected
                        ? 'bg-[#c68b59] text-white'
                        : 'bg-[#f9f4ef] text-[#c68b59]'
                    }`}
                  >
                    {opt}
                  </span>
                  <span className="flex-1">{text}</span>
                </button>
              );
            })}
          </div>

          {feedback === 'correct' && (
            <p className="text-sm font-semibold text-green-700">
              🎉 Correct! Well done. Please continue to the next question.
            </p>
          )}
          {feedback === 'wrong' && !locked && (
            <p className="text-sm font-semibold text-red-700">
              ✗ Incorrect answer. Please try again and select the right option.
            </p>
          )}
        </div>

        {/* Navigation */}
        <div className="flex justify-between gap-3">
          <button
            onClick={prevQuestion}
            disabled={currentIndex === 0}
            className="px-6 py-3 rounded-xl bg-white border border-[#e6d8c8] text-[#3d2b1f] font-semibold disabled:opacity-40 hover:border-[#c68b59] transition"
          >
            ← Previous
          </button>
          <button
            onClick={nextQuestion}
            disabled={currentIndex === quizzes.length - 1 || !locked}
            className="px-6 py-3 rounded-xl bg-[#c68b59] hover:bg-[#a86e3d] text-white font-semibold disabled:opacity-40 transition shadow-lg shadow-[#c68b59]/30"
          >
            Next →
          </button>
        </div>
      </div>
    </main>
  );
}

export default function QuizPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-[#c68b59] animate-pulse">Loading...</p>
      </main>
    }>
      <QuizContent />
    </Suspense>
  );
}