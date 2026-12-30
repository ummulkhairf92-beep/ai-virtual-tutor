'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import Link from 'next/link';

export default function LoginPage() {
  const [mode, setMode] = useState<'choice' | 'email-login' | 'email-signup'>('choice');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | ''>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleCredentialsSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter email and password.');
      return;
    }

    setLoading(true);

    if (mode === 'email-signup') {
      if (!name.trim() || !gender) {
        setError('Please enter name and select gender.');
        setLoading(false);
        return;
      }

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password, gender }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed');
        setLoading(false);
        return;
      }
    }

    const result = await signIn('credentials', {
      email: email.trim(),
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError(result.error === 'CredentialsSignin' ? 'Invalid email or password.' : result.error);
      return;
    }

    const checkRes = await fetch(`/api/students/check?email=${encodeURIComponent(email.trim())}`);
    const checkData = await checkRes.json();
    if (checkData.exists && checkData.student) {
      localStorage.setItem('student', JSON.stringify(checkData.student));
      window.location.href = '/dashboard';
    } else {
      window.location.href = '/onboarding';
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[#e6d8c8] rounded-3xl p-8 space-y-6 shadow-xl shadow-[#c68b59]/10">
        <Link href="/" className="text-xs text-[#c68b59] hover:underline">
          ← Back to Home
        </Link>

        <div className="text-center space-y-2">
          <div className="inline-block px-3 py-1 rounded-full bg-[#f9f4ef] border border-[#e6d8c8] text-[#a86e3d] text-xs font-semibold">
            AI Virtual Tutor
          </div>
          <h1 className="text-2xl font-bold text-[#3d2b1f]">Sign in to Academy of Learning</h1>
          <p className="text-sm text-[#8c7a6b]">
            Continue with Google or use email/password.
          </p>
        </div>

        {mode === 'choice' && (
          <div className="space-y-4">
            <button
              onClick={() => signIn('google', { callbackUrl: '/onboarding' })}
              className="w-full flex items-center justify-center gap-3 py-3 rounded-xl bg-white border border-[#e6d8c8] hover:border-[#c68b59] font-semibold text-[#3d2b1f] transition shadow-sm"
            >
              <svg width="20" height="20" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.5 2.5 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.2 17.7 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/>
                <path fill="#FBBC05" d="M10.4 28.7c-.5-1.5-.8-3.1-.8-4.7s.3-3.2.8-4.7l-7.8-6.1C1 16.5 0 20.1 0 24s1 7.5 2.6 10.8l7.8-6.1z"/>
                <path fill="#34A853" d="M24 48c6.2 0 11.5-2 15.3-5.5l-7.5-5.8c-2.1 1.4-4.8 2.3-7.8 2.3-6.3 0-11.7-3.7-13.6-9.1l-7.8 6.1C6.5 42.6 14.6 48 24 48z"/>
              </svg>
              Continue with Google
            </button>

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-[#e6d8c8]" />
              <span className="text-xs text-[#8c7a6b]">OR</span>
              <div className="h-px flex-1 bg-[#e6d8c8]" />
            </div>

            <button
              onClick={() => setMode('email-login')}
              className="w-full py-3 rounded-xl bg-[#f9f4ef] border border-[#e6d8c8] hover:border-[#c68b59] font-semibold text-[#3d2b1f] transition"
            >
              Sign in with Email
            </button>

            <button
              onClick={() => setMode('email-signup')}
              className="w-full py-3 rounded-xl bg-[#c68b59] hover:bg-[#a86e3d] font-semibold text-white transition shadow-lg shadow-[#c68b59]/30"
            >
              Create New Account
            </button>
          </div>
        )}

        {(mode === 'email-login' || mode === 'email-signup') && (
          <form onSubmit={handleCredentialsSubmit} className="space-y-4">
            {mode === 'email-signup' && (
              <>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-[#3d2b1f]">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ahmed"
                    className="w-full px-4 py-3 rounded-xl bg-[#f9f4ef] border border-[#e6d8c8] text-[#3d2b1f] focus:outline-none focus:border-[#c68b59]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-[#3d2b1f]">Gender (cannot be changed later)</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'male' | 'female' | '')}
                    className="w-full px-4 py-3 rounded-xl bg-[#f9f4ef] border border-[#e6d8c8] text-[#3d2b1f] focus:outline-none focus:border-[#c68b59]"
                  >
                    <option value="" disabled>Select Gender</option>
                    <option value="male">Male (Ali)</option>
                    <option value="female">Female (Fatima)</option>
                  </select>
                </div>
              </>
            )}

            <div className="space-y-1">
              <label className="text-sm font-medium text-[#3d2b1f]">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl bg-[#f9f4ef] border border-[#e6d8c8] text-[#3d2b1f] focus:outline-none focus:border-[#c68b59]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-[#3d2b1f]">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl bg-[#f9f4ef] border border-[#e6d8c8] text-[#3d2b1f] focus:outline-none focus:border-[#c68b59]"
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#c68b59] hover:bg-[#a86e3d] disabled:opacity-50 font-semibold text-white transition shadow-lg shadow-[#c68b59]/30"
            >
              {loading ? 'Please wait...' : mode === 'email-signup' ? 'Create Account & Continue' : 'Sign In'}
            </button>

            <button
              type="button"
              onClick={() => { setMode('choice'); setError(''); }}
              className="w-full text-xs text-[#8c7a6b] hover:text-[#c68b59] transition"
            >
              ← Back to all options
            </button>
          </form>
        )}
      </div>
    </main>
  );
}