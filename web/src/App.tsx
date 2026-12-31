import { useEffect, useState } from 'react';
import { Calendar, Dna, Download, Home, LogIn, RotateCcw, Users, Utensils, X } from 'lucide-react';
import { clearStoredTokens, getStoredTokens, setStoredTokens } from './api/client';
import { api } from './api/endpoints';
import { hydrateFromBackend } from './api/liveSync';
import { DashboardPage } from './pages/DashboardPage';
import { DietProgressPage } from './pages/DietProgressPage';
import { GroupsPage } from './pages/GroupsPage';
import { LearnPage } from './pages/LearnPage';
import { SchedulePage } from './pages/SchedulePage';
import { useAppStore } from './store/useAppStore';
import { NavTab } from './types';

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Dashboard', icon: Home },
  { id: 'schedule', label: 'Schedule', icon: Calendar },
  { id: 'learn', label: 'Learn', icon: Dna },
  { id: 'diet', label: 'Diet & Progress', icon: Utensils },
  { id: 'groups', label: 'Groups', icon: Users },
];

export default function App() {
  const { activeTab, setTab, user, apiMode, setApiMode, setUserAuth, toast, clearToast, showToast, resetDemo } = useAppStore();
  const [authOpen, setAuthOpen] = useState(false);
  const [email, setEmail] = useState('demo@myotrack.app');
  const [password, setPassword] = useState('MyoTrack123!');
  const [authErr, setAuthErr] = useState('');

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(clearToast, 2600);
    return () => clearTimeout(t);
  }, [toast, clearToast]);

  const handleExport = () => {
    const state = useAppStore.getState();
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `myotrack-web-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported JSON backup');
  };

  useEffect(() => {
    const { accessToken } = getStoredTokens();
    if (accessToken && apiMode === 'live') {
      void hydrateFromBackend().catch(() => {
        setApiMode('demo');
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = async () => {
    setAuthErr('');
    try {
      const data = await api.login(email, password);
      setStoredTokens(data.accessToken, data.refreshToken);
      setUserAuth(data.user.name, data.user.email);
      setApiMode('live');
      await hydrateFromBackend();
      setAuthOpen(false);
      showToast(`Connected to Live API & hydrated as ${data.user.name}`);
    } catch {
      setAuthErr('Backend not reachable at http://localhost:4000/api/v1 — start Docker + backend first.');
    }
  };

  const handleDisconnect = () => {
    clearStoredTokens();
    setApiMode('demo');
    setAuthOpen(false);
    showToast('Switched to offline Demo Mode');
  };

  return (
    <div className="flex min-h-screen bg-[#0B0D10] text-slate-50">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-[#222933] bg-[#0F1319] p-5 lg:flex">
        <div className="flex items-center gap-3 pb-6">
          <img src="/myotrack-logo.svg" alt="MyoTrack" className="h-10 w-10 rounded-xl shadow-[0_0_24px_rgba(198,255,0,0.2)]" />
          <div>
            <div className="text-lg font-extrabold tracking-tight">
              Myo<span className="text-[#C6FF00]">Track</span>
            </div>
            <div className="text-[11px] font-medium text-slate-400">Web App · v1.0</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? 'bg-[#C6FF00]/15 text-[#C6FF00] ring-1 ring-[#C6FF00]/30'
                    : 'text-slate-400 hover:bg-[#14181F] hover:text-slate-100'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="space-y-2.5 border-t border-[#222933] pt-4">
          <button
            type="button"
            onClick={() => setAuthOpen(true)}
            className="flex w-full items-center justify-between rounded-xl border border-[#222933] bg-[#14181F] px-3 py-2 text-xs font-semibold text-slate-300 hover:border-[#38BDF8]"
          >
            <span className="flex items-center gap-2"><LogIn className="h-3.5 w-3.5 text-[#38BDF8]" /> {apiMode === 'live' ? 'Live API' : 'Demo Mode'}</span>
            <span className={`h-2 w-2 rounded-full ${apiMode === 'live' ? 'bg-emerald-400' : 'bg-[#F59E0B]'}`} />
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={handleExport} className="flex items-center justify-center gap-1 rounded-lg border border-[#222933] bg-[#14181F] py-2 text-[11px] font-semibold text-slate-300 hover:border-[#C6FF00]">
              <Download className="h-3.5 w-3.5" /> Export
            </button>
            <button type="button" onClick={resetDemo} className="flex items-center justify-center gap-1 rounded-lg border border-[#222933] bg-[#14181F] py-2 text-[11px] font-semibold text-slate-300 hover:border-rose-400">
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl bg-[#0B0D10] p-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#38BDF8] text-xs font-extrabold text-[#0B0D10]">
              {user.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-bold">{user.name}</div>
              <div className="truncate text-[10.5px] text-slate-500">{user.email}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden pb-24 lg:pb-10">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          {/* Mobile top header */}
          <div className="mb-5 flex items-center justify-between lg:hidden">
            <div className="flex items-center gap-2.5">
              <img src="/myotrack-logo.svg" alt="MyoTrack" className="h-8 w-8 rounded-lg" />
              <span className="text-base font-extrabold">Myo<span className="text-[#C6FF00]">Track</span></span>
            </div>
            <button type="button" onClick={() => setAuthOpen(true)} className="rounded-full border border-[#222933] bg-[#14181F] px-3 py-1 text-xs font-bold text-slate-300">
              {apiMode === 'live' ? 'Live API' : 'Demo Mode'}
            </button>
          </div>

          {activeTab === 'home' && <DashboardPage />}
          {activeTab === 'schedule' && <SchedulePage />}
          {activeTab === 'learn' && <LearnPage />}
          {activeTab === 'diet' && <DietProgressPage />}
          {activeTab === 'groups' && <GroupsPage />}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-[#222933] bg-[#0F1319]/95 px-2 py-2 backdrop-blur-xl lg:hidden">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button key={id} type="button" onClick={() => setTab(id)} className={`flex flex-col items-center gap-1 py-1 text-[10px] font-semibold ${active ? 'text-[#C6FF00]' : 'text-slate-500'}`}>
              <Icon className="h-5 w-5" />
              {label.split(' ')[0]}
            </button>
          );
        })}
      </nav>

      {/* Toast */}
      {toast && (
        <div className="fixed right-5 top-5 z-50 flex items-center gap-2.5 rounded-2xl border border-[#C6FF00]/40 bg-[#14181F]/95 px-4 py-3 text-sm font-semibold text-slate-100 shadow-2xl backdrop-blur">
          <span className="h-2 w-2 rounded-full bg-[#C6FF00]" />
          {toast}
        </div>
      )}

      {/* Connect Backend Auth Modal */}
      {authOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm space-y-4 rounded-3xl border border-[#2E3745] bg-[#13171E] p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">Connect Backend API</h3>
              <button type="button" onClick={() => setAuthOpen(false)}><X className="h-4 w-4 text-slate-400" /></button>
            </div>
            <p className="text-xs text-slate-400">
              Sign in against <code className="text-[#38BDF8]">/api/v1/auth/login</code> or stay in offline-ready local Demo Mode.
            </p>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-xl border border-[#2E3745] bg-[#0B0D10] px-3.5 py-2.5 text-sm" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full rounded-xl border border-[#2E3745] bg-[#0B0D10] px-3.5 py-2.5 text-sm" />
            {authErr && <p className="text-xs font-semibold text-[#F59E0B]">{authErr}</p>}
            <button type="button" onClick={handleLogin} className="w-full rounded-xl bg-[#C6FF00] py-2.5 text-sm font-extrabold text-[#0B0D10]">Sign In to Live API</button>
            {apiMode === 'live' && (
              <button type="button" onClick={handleDisconnect} className="w-full rounded-xl border border-[#222933] py-2 text-xs font-bold text-slate-400 hover:text-rose-400">
                Disconnect (Demo Mode)
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
