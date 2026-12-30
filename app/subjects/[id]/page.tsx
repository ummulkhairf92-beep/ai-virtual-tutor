'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

type Topic = { id: number; subject_id: number; name: string; order_index: number };
type Conversation = {
  id: number;
  title: string;
  updated_at: string;
  topic_id: number;
  topic_name: string;
};
type Student = { id: number; name: string; tutor_name: string };

export default function SubjectTopicsPage() {
  const params = useParams();
  const router = useRouter();
  const subjectId = params.id as string;

  const [student, setStudent] = useState<Student | null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem('student');
    if (!raw) { router.push('/onboarding'); return; }
    const parsed = JSON.parse(raw);
    setStudent(parsed);

    if (!subjectId) return;

    fetch(`/api/topics?subject_id=${subjectId}`)
      .then((res) => res.json())
      .then((data) => { setTopics(data.topics || []); setLoading(false); })
      .catch(() => setLoading(false));

    fetch(`/api/conversations?student_id=${parsed.id}&subject_id=${subjectId}`)
      .then((res) => res.json())
      .then((data) => setConversations(data.conversations || []))
      .catch(() => {});
  }, [subjectId, router]);

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-6">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-[#c68b59] hover:text-[#a86e3d] font-medium">
          ← Back to Dashboard
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Topics */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-[#3d2b1f]">Choose a Topic</h1>
              <div className="h-px flex-1 bg-gradient-to-r from-[#e6d8c8] to-transparent" />
            </div>

            {loading ? (
              <p className="text-[#c68b59] animate-pulse">Loading topics...</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {topics.map((t) => (
                  <Link
                    key={t.id}
                    href={`/learn/${t.id}`}
                    className="group p-4 rounded-2xl bg-white border border-[#e6d8c8] hover:border-[#c68b59] transition-all hover:-translate-y-0.5 flex items-center justify-between shadow-sm hover:shadow-md"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-[#c68b59] bg-[#f9f4ef] px-2 py-1 rounded-lg">
                        {t.order_index.toString().padStart(2, '0')}
                      </span>
                      <span className="text-[#3d2b1f] group-hover:text-[#a86e3d] font-medium">
                        {t.name}
                      </span>
                    </div>
                    <span className="text-[#8c7a6b] group-hover:text-[#c68b59] transition">→</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Right: Chat History for this subject */}
          <aside className="bg-white border border-[#e6d8c8] rounded-3xl p-5 h-fit shadow-sm">
            <h2 className="text-sm font-bold text-[#3d2b1f] mb-3">Chat History</h2>
            {conversations.length === 0 ? (
              <p className="text-xs text-[#8c7a6b]">No previous chats in this subject yet.</p>
            ) : (
              <div className="space-y-2">
                {conversations.map((c) => (
                  <Link
                    key={c.id}
                    href={`/learn/${c.topic_id}?conversation=${c.id}`}
                    className="block p-3 rounded-xl bg-[#f9f4ef] border border-[#e6d8c8] hover:border-[#c68b59] transition"
                  >
                    <p className="text-xs font-semibold text-[#c68b59]">{c.topic_name}</p>
                    <p className="text-sm text-[#3d2b1f] font-medium truncate">{c.title}</p>
                    <p className="text-[10px] text-[#8c7a6b] mt-1">
                      {new Date(c.updated_at).toLocaleString()}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}