import { FormEvent, useState } from 'react';
import { Activity, AlertCircle, Dumbbell, Loader2, Lock, Mail, User } from 'lucide-react';
import { setStoredTokens } from '../api/client';
import { api } from '../api/endpoints';
import { hydrateFromBackend } from '../api/liveSync';
import { useAppStore } from '../store/useAppStore';

export function LoginPage({ onAuthenticated }: { onAuthenticated: () => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('demo@myotrack.app');
  const [password, setPassword] = useState('MyoTrack123!');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { setUserAuth, setApiMode, showToast } = useAppStore();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data =
        mode === 'login'
          ? await api.login(email.trim(), password)
          : await api.register(name.trim(), email.trim(), password);

      setStoredTokens(data.accessToken, data.refreshToken);
      setUserAuth(data.user.name, data.user.email);
      setApiMode('live');
      await hydrateFromBackend();
      showToast(`Welcome, ${data.user.name}! Connected to live backend.`);
      onAuthenticated();
    } catch (err: any) {
      setError(
        err?.response?.data?.error?.message ??
          'Unable to sign in. Confirm the MyoTrack backend is running on http://localhost:4000.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-[#0B0D10] text-slate-50 lg:grid-cols-12">
      {/* Left Hero Showcase */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-[#222933] bg-[#0F1319] p-12 lg:col-span-6 lg:flex">
        <img
          src="/images/bench-press.jpg"
          alt="MyoTrack dark gym"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D10] via-[#0B0D10]/70 to-transparent" />

        <div className="relative z-10 flex items-center gap-3">
          <img src="/myotrack-logo.svg" alt="MyoTrack" className="h-12 w-12 rounded-2xl shadow-[0_0_28px_rgba(198,255,0,0.3)]" />
          <div>
            <div className="text-2xl font-extrabold tracking-tight">
              Myo<span className="text-[#C6FF00]">Track</span>
            </div>
            <div className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Live Fitness Platform
            </div>
          </div>
        </div>

        <div className="relative z-10 space-y-5">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-50">
            Train smarter. Track live. <span className="text-[#C6FF00]">Coach anyone anywhere.</span>
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-slate-300">
            Full-stack live telemetry, Upper/Mid/Lower Chest anatomy guides, global raw/cooked nutrition lookup, encrypted progress photos, and live online coaching rooms with video training.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C6FF00]/30 bg-[#C6FF00]/10 px-3 py-1 text-xs font-bold text-[#C6FF00]">
              <Dumbbell className="h-3.5 w-3.5" /> 46+ Exercises
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3 py-1 text-xs font-bold text-[#38BDF8]">
              <Activity className="h-3.5 w-3.5" /> Live Postgres + Redis + Kafka
            </span>
          </div>
        </div>
      </div>

      {/* Right Auth Form */}
      <div className="flex flex-col items-center justify-center p-6 sm:p-10 lg:col-span-6">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <img src="/myotrack-logo.svg" alt="MyoTrack" className="h-10 w-10 rounded-xl" />
            <div className="text-2xl font-extrabold">
              Myo<span className="text-[#C6FF00]">Track</span>
            </div>
          </div>

          <div className="rounded-3xl border border-[#222933] bg-[#14181F] p-8 shadow-2xl">
            <h2 className="text-2xl font-extrabold tracking-tight">
              {mode === 'login' ? 'Sign in to MyoTrack' : 'Create your account'}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {mode === 'login'
                ? 'Authenticate to open your live synced fitness workspace.'
                : 'Start tracking workouts, macros, anatomy & live sessions.'}
            </p>

            <div className="mt-6 flex rounded-xl border border-[#222933] bg-[#0B0D10] p-1">
              <button
                type="button"
                onClick={() => { setMode('login'); setError(''); }}
                className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
                  mode === 'login' ? 'bg-[#C6FF00] text-[#0B0D10]' : 'text-slate-400'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setMode('register'); setError(''); }}
                className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
                  mode === 'register' ? 'bg-[#C6FF00] text-[#0B0D10]' : 'text-slate-400'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={submit} className="mt-6 space-y-4">
              {mode === 'register' && (
                <label className="block">
                  <span className="text-xs font-semibold text-slate-400">Full Name</span>
                  <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-[#2E3745] bg-[#0B0D10] px-3.5 py-3 focus-within:border-[#C6FF00]">
                    <User className="h-4 w-4 text-slate-500" />
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Teja Manchem"
                      className="flex-1 bg-transparent text-sm text-slate-50 outline-none"
                    />
                  </div>
                </label>
              )}

              <label className="block">
                <span className="text-xs font-semibold text-slate-400">Email</span>
                <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-[#2E3745] bg-[#0B0D10] px-3.5 py-3 focus-within:border-[#C6FF00]">
                  <Mail className="h-4 w-4 text-slate-500" />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@myotrack.app"
                    className="flex-1 bg-transparent text-sm text-slate-50 outline-none"
                  />
                </div>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-slate-400">Password</span>
                <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-[#2E3745] bg-[#0B0D10] px-3.5 py-3 focus-within:border-[#C6FF00]">
                  <Lock className="h-4 w-4 text-slate-500" />
                  <input
                    required
                    type="password"
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="flex-1 bg-transparent text-sm text-slate-50 outline-none"
                  />
                </div>
              </label>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs font-medium text-rose-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#C6FF00] py-3.5 text-sm font-extrabold text-[#0B0D10] shadow-[0_8px_28px_rgba(198,255,0,0.22)] transition hover:brightness-105 disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === 'login' ? 'Sign In to Live App' : 'Create Live Account'}
              </button>
            </form>

            {mode === 'login' && (
              <p className="mt-5 text-center text-xs text-slate-500">
                Seeded account: <code className="text-slate-300">demo@myotrack.app</code> · <code className="text-slate-300">MyoTrack123!</code>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
