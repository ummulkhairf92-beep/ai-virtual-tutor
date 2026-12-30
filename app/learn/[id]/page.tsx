'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { GoogleGenAI } from '@google/genai';

type Student = { id: number; name: string; tutor_name: string; gender: string };
type Msg = { role: 'student' | 'tutor'; content: string };
type TopicInfo = { topic_name: string; subject_name: string };

function LearnContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const topicId = Number(params.id);
  const initialConversationId = searchParams.get('conversation');

  const [student, setStudent] = useState<Student | null>(null);
  const [topicInfo, setTopicInfo] = useState<TopicInfo | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [conversationId, setConversationId] = useState<number | null>(
    initialConversationId ? Number(initialConversationId) : null
  );
  const [loading, setLoading] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('Tap to start voice');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const playbackCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<any>(null);
  const sessionRef = useRef<any>(null);
  const sessionIdRef = useRef(0);
  const startedRef = useRef(false);

  const nextPlayTimeRef = useRef(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const isTutorSpeakingRef = useRef(false);
  const tutorSpeakingTimerRef = useRef<any>(null);

  useEffect(() => {
    const raw = localStorage.getItem('student');
    if (!raw) { router.replace('/login'); return; }
    setStudent(JSON.parse(raw));

    fetch(`/api/topics?id=${topicId}`)
      .then((res) => res.json())
      .then((data) => setTopicInfo(data.topic || null))
      .catch(() => {});

    if (initialConversationId) {
      fetch(`/api/conversations/${initialConversationId}`)
        .then((res) => res.json())
        .then((data) => {
          const loaded: Msg[] = (data.messages || []).map((m: any) => ({
            role: m.role === 'student' ? 'student' : 'tutor',
            content: m.content,
          }));
          setMessages(loaded);
        })
        .catch(() => {});
    }

    return () => {
      stopVoiceCleanup();
    };
  }, [router, topicId, initialConversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Video: sirf tab play jab tutor bol raha ho, warna pause
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isSpeaking) {
      video.currentTime = 0;
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isSpeaking]);

  function stopVoiceCleanup() {
    startedRef.current = false;
    sessionIdRef.current++;
    processorRef.current?.disconnect?.();
    mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    activeSourcesRef.current.forEach((s) => {
      try { s.stop(); } catch {}
    });
    activeSourcesRef.current.clear();
    playbackCtxRef.current?.close();
    playbackCtxRef.current = null;
    sessionRef.current?.close?.();
    sessionRef.current = null;
    isTutorSpeakingRef.current = false;
    setIsSpeaking(false);
    nextPlayTimeRef.current = 0;
    if (tutorSpeakingTimerRef.current) {
      clearTimeout(tutorSpeakingTimerRef.current);
    }
  }

  function stopVoiceMode() {
    stopVoiceCleanup();
    setVoiceMode(false);
    setVoiceStatus('Tap to start voice');
  }

  async function sendMessage(textToSend?: string) {
    const userMsg = (textToSend ?? input).trim();
    if (!userMsg || !student || loading) return;

    setInput('');
    setMessages((prev) => [...prev, { role: 'student', content: userMsg }]);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: student.id,
          topicId,
          conversationId,
          message: userMsg,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Chat failed');
      setConversationId(data.conversationId);
      setMessages((prev) => [...prev, { role: 'tutor', content: data.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'tutor', content: `Error: ${(err as Error).message}` },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function startVoiceMode() {
    if (!student || voiceMode || startedRef.current) return;
    startedRef.current = true;
    const currentSessionId = ++sessionIdRef.current;
    setVoiceMode(true);
    setVoiceStatus('Connecting...');

    try {
      const tokenRes = await fetch('/api/gemini/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gender: student.gender }),
      });
      const { token, error } = await tokenRes.json();
      if (error) throw new Error(error);

      const ai = new GoogleGenAI({
        apiKey: token,
        httpOptions: { apiVersion: 'v1beta' },
      });

      const voiceName = student.gender === 'male' ? 'Puck' : 'Leda';

      const playbackCtx = new AudioContext({ sampleRate: 24000 });
      playbackCtxRef.current = playbackCtx;
      nextPlayTimeRef.current = playbackCtx.currentTime;

      const scheduleChunk = (pcm16: Int16Array) => {
        if (pcm16.length === 0) return;
        const float32 = new Float32Array(pcm16.length);
        for (let i = 0; i < pcm16.length; i++) {
          float32[i] = pcm16[i] / 32768;
        }
        const buffer = playbackCtx.createBuffer(1, float32.length, 24000);
        buffer.copyToChannel(float32, 0);
        const source = playbackCtx.createBufferSource();
        source.buffer = buffer;
        source.connect(playbackCtx.destination);

        const now = playbackCtx.currentTime;
        if (nextPlayTimeRef.current < now) {
          nextPlayTimeRef.current = now + 0.04;
        }

        source.start(nextPlayTimeRef.current);
        nextPlayTimeRef.current += buffer.duration;

        activeSourcesRef.current.add(source);
        source.onended = () => {
          activeSourcesRef.current.delete(source);
        };
      };

      const session = await ai.live.connect({
        model: process.env.NEXT_PUBLIC_GEMINI_LIVE_MODEL || 'gemini-4-live',
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName } },
          },
        },
        callbacks: {
          onopen: () => {
            if (sessionIdRef.current !== currentSessionId) return;
            setVoiceStatus('Listening... Speak now');
          },
          onmessage: async (message: any) => {
            if (sessionIdRef.current !== currentSessionId) return;

            const parts = message.serverContent?.modelTurn?.parts || [];
            for (const part of parts) {
              if (part.inlineData?.data) {
                isTutorSpeakingRef.current = true;
                setIsSpeaking(true);
                if (tutorSpeakingTimerRef.current) {
                  clearTimeout(tutorSpeakingTimerRef.current);
                }

                const binary = atob(part.inlineData.data);
                const bytes = new Uint8Array(binary.length);
                for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
                const pcm16 = new Int16Array(bytes.buffer);
                scheduleChunk(pcm16);
              }
              if (part.text) {
                setMessages((prev) => [...prev, { role: 'tutor', content: part.text }]);
              }
            }

            if (message.serverContent?.turnComplete) {
              if (tutorSpeakingTimerRef.current) clearTimeout(tutorSpeakingTimerRef.current);
              const drainMs = Math.max(
                0,
                (nextPlayTimeRef.current - playbackCtx.currentTime) * 1000
              );
              tutorSpeakingTimerRef.current = setTimeout(() => {
                isTutorSpeakingRef.current = false;
                setIsSpeaking(false);
              }, drainMs + 150);
            }
          },
          onerror: (err: any) => {
            if (sessionIdRef.current !== currentSessionId) return;
            console.error('Live error:', err);
            setVoiceStatus('Error occurred');
          },
          onclose: () => {
            if (sessionIdRef.current !== currentSessionId) return;
            setVoiceStatus('Voice ended');
            stopVoiceMode();
          },
        },
      });
      sessionRef.current = session;

      const micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 16000,
        },
      });
      mediaStreamRef.current = micStream;

      const micCtx = new AudioContext({ sampleRate: 16000 });
      const source = micCtx.createMediaStreamSource(micStream);

      const workletCode = `
        class MicProcessor extends AudioWorkletProcessor {
          process(inputs) {
            const input = inputs[0][0];
            if (!input) return true;
            const pcm16 = new Int16Array(input.length);
            for (let i = 0; i < input.length; i++) {
              pcm16[i] = Math.max(-1, Math.min(1, input[i])) * 0x7fff;
            }
            this.port.postMessage(pcm16.buffer, [pcm16.buffer]);
            return true;
          }
        }
        registerProcessor("mic-processor", MicProcessor);
      `;
      const blob = new Blob([workletCode], { type: 'application/javascript' });
      const url = URL.createObjectURL(blob);
      await micCtx.audioWorklet.addModule(url);

      const node = new AudioWorkletNode(micCtx, 'mic-processor');
      processorRef.current = node;

      node.port.onmessage = (e) => {
        if (sessionIdRef.current !== currentSessionId) return;
        if (isTutorSpeakingRef.current) return;

        const pcm16 = new Int16Array(e.data);
        const base64 = btoa(String.fromCharCode(...new Uint8Array(pcm16.buffer)));
        sessionRef.current?.sendRealtimeInput({
          audio: { data: base64, mimeType: 'audio/pcm;rate=16000' },
        });
      };

      source.connect(node);
    } catch (err) {
      console.error('Voice mode error:', err);
      setVoiceStatus('Failed to start voice');
      stopVoiceMode();
    }
  }

  if (!student) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-[#c68b59] animate-pulse">Loading...</p>
      </main>
    );
  }

  return (
    <main className="h-screen flex flex-col p-4 md:p-6 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/dashboard" className="text-sm text-[#c68b59] hover:text-[#a86e3d] font-medium">
          ← Back to Dashboard
        </Link>

        {topicInfo && (
          <div className="flex items-center gap-2 text-sm">
            <span className="px-3 py-1 rounded-full bg-[#f9f4ef] border border-[#e6d8c8] text-[#8c7a6b]">
              {topicInfo.subject_name}
            </span>
            <span className="text-[#c68b59]">/</span>
            <span className="px-3 py-1 rounded-full bg-[#c68b59] text-white font-semibold">
              {topicInfo.topic_name}
            </span>
          </div>
        )}

        <span className="text-xs font-semibold text-[#8c7a6b]">
          Tutor: <span className="text-[#c68b59]">{student.tutor_name}</span>
        </span>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-10 gap-4 min-h-0">
        {/* Visual / Tutor Area — video */}
        <section className="lg:col-span-7 bg-white border border-[#e6d8c8] rounded-3xl overflow-hidden shadow-sm min-h-[300px] relative flex flex-col">
          <div className="relative flex-1 overflow-hidden bg-gradient-to-b from-[#f9f4ef] to-[#f1e3d3] flex items-center justify-center">
            <video
              ref={videoRef}
              src={student.gender === 'male' ? '/videoali.mp4' : '/videofatima.mp4'}
              muted
              playsInline
              poster={student.gender === 'male' ? '/ali.jpg' : '/fatima.jpg'}
              className={`w-full h-full object-contain transition-transform duration-700 ${
                isSpeaking ? 'scale-105' : 'scale-100'
              }`}
            />

            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white via-white/50 to-transparent pointer-events-none" />

            {isSpeaking && (
              <div className="absolute top-4 left-4 flex items-center gap-2 bg-white/85 backdrop-blur-sm px-3 py-1.5 rounded-full border border-[#e6d8c8] shadow-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs font-semibold text-[#3d2b1f]">Speaking…</span>
              </div>
            )}
          </div>

          <div className="p-5 flex flex-wrap items-center justify-between gap-3 bg-white border-t border-[#e6d8c8]">
            <div>
              <h2 className="text-lg font-bold text-[#3d2b1f]">{student.tutor_name}</h2>
              <p className="text-xs text-[#8c7a6b]">
                Your AI Virtual Tutor · {voiceMode ? '🎙️ Live Voice' : 'Online'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {isSpeaking && (
                <div className="flex items-end gap-1 h-5 mr-2">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <span
                      key={i}
                      className="w-1.5 bg-[#c68b59] rounded-full animate-pulse"
                      style={{
                        height: `${8 + ((i * 37) % 12)}px`,
                        animationDelay: `${i * 0.12}s`,
                      }}
                    />
                  ))}
                </div>
              )}

              <button
                onClick={voiceMode ? stopVoiceMode : startVoiceMode}
                disabled={startedRef.current && !voiceMode}
                className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition shadow-md ${
                  voiceMode
                    ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/30 animate-pulse'
                    : 'bg-[#c68b59] hover:bg-[#a86e3d] text-white shadow-[#c68b59]/30 disabled:opacity-50'
                }`}
              >
                {voiceMode ? '⏹ Stop Voice' : '🎤 Start Voice Conversation'}
              </button>
            </div>
          </div>

          <p className="px-5 pb-3 text-[11px] text-[#8c7a6b]">{voiceStatus}</p>
        </section>

        {/* Conversation Area */}
        <section className="lg:col-span-3 bg-white border border-[#e6d8c8] rounded-3xl flex flex-col min-h-0 shadow-sm">
          <div className="p-4 border-b border-[#e6d8c8] font-bold text-[#3d2b1f]">
            Conversation
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 && (
              <p className="text-sm text-[#8c7a6b] text-center mt-6">
                Start by typing or using voice mode.
              </p>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={`p-3 rounded-2xl text-sm max-w-[90%] whitespace-pre-wrap ${
                  m.role === 'student'
                    ? 'bg-[#c68b59] text-white ml-auto'
                    : 'bg-[#f9f4ef] border border-[#e6d8c8] text-[#3d2b1f]'
                }`}
              >
                {m.content}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-1.5 p-3 rounded-2xl bg-[#f9f4ef] border border-[#e6d8c8] w-fit">
                <span className="w-2 h-2 rounded-full bg-[#c68b59] animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-[#c68b59] animate-bounce [animation-delay:0.15s]" />
                <span className="w-2 h-2 rounded-full bg-[#c68b59] animate-bounce [animation-delay:0.3s]" />
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="p-3 border-t border-[#e6d8c8] flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question..."
              className="flex-1 px-3 py-2 rounded-xl bg-[#f9f4ef] border border-[#e6d8c8] text-sm text-[#3d2b1f] focus:outline-none focus:border-[#c68b59]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-4 py-2 rounded-xl bg-[#c68b59] hover:bg-[#a86e3d] text-white text-sm font-semibold disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}

export default function LearnPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-[#c68b59] animate-pulse">Loading...</p>
      </main>
    }>
      <LearnContent />
    </Suspense>
  );
}