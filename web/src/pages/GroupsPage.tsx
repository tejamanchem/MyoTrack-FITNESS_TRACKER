import { FormEvent, useEffect, useState } from 'react';
import { Check, ChevronLeft, Copy, Flame, Key, Minus, Pause, Play, Plus, RotateCcw, Send, Trophy, Video, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { ChallengeItem, ChallengeRoom } from '../types';

function fmtTime(sec: number) {
  return `${Math.floor(sec / 60)}m ${String(sec % 60).padStart(2, '0')}s`;
}

function genCode() {
  const pre = ['MYO', 'IRON', 'LIFT', 'REP', 'BLR'];
  return `${pre[Math.floor(Math.random() * pre.length)]}-${Math.floor(100 + Math.random() * 899)}`;
}

export function GroupsPage() {
  const { rooms, user, createRoom, joinRoom, submitChallengeAttempt, toggleReaction, postFeedMessage, showToast } = useAppStore();
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [sub, setSub] = useState<'challenges' | 'leaderboard' | 'feed'>('challenges');
  const [lbFilter, setLbFilter] = useState<'week' | 'all'>('week');

  const [createOpen, setCreateOpen] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [inviteCode, setInviteCode] = useState(genCode());
  const [starters, setStarters] = useState({ push: true, pull: true, squat: true, plank: true });

  const [joinOpen, setJoinOpen] = useState(false);
  const [joinInput, setJoinInput] = useState('IRON-402');

  const [attempt, setAttempt] = useState<ChallengeItem | null>(null);
  const [reps, setReps] = useState(43);
  const [plankSec, setPlankSec] = useState(0);
  const [running, setRunning] = useState(false);
  const [attachProof, setAttachProof] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setPlankSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  const activeRoom = rooms.find((r) => r.id === activeRoomId);

  const handleCreate = () => {
    const chList: ChallengeItem[] = [];
    if (starters.push) chList.push({ id: `nc1-${Date.now()}`, title: 'Max Push-ups', type: 'reps', myBest: 0, leaderScore: 0, leaderName: 'Unclaimed', timeLeft: '29d 23h', pointsPerUnit: 5 });
    if (starters.pull) chList.push({ id: `nc2-${Date.now()}`, title: 'Strict Pull-ups', type: 'reps', myBest: 0, leaderScore: 0, leaderName: 'Unclaimed', timeLeft: '29d 23h', pointsPerUnit: 15 });
    if (starters.squat) chList.push({ id: `nc3-${Date.now()}`, title: 'Air Squats (2 min)', type: 'reps', myBest: 0, leaderScore: 0, leaderName: 'Unclaimed', timeLeft: '29d 23h', pointsPerUnit: 3 });
    if (starters.plank) chList.push({ id: `nc4-${Date.now()}`, title: 'Plank Hold', type: 'time', myBest: 0, leaderScore: 0, leaderName: 'Unclaimed', timeLeft: '29d 23h', pointsPerUnit: 2 });

    const newRoom: ChallengeRoom = {
      id: `r-${Date.now()}`,
      name: roomName.trim() || 'MyoTrack Squad',
      code: inviteCode,
      daysLeft: 30,
      members: [{ id: 'me', name: `You (${user.name})`, init: user.name.slice(0, 2).toUpperCase(), color: '#38BDF8', weekPts: 100, allPts: 100, streak: user.streakDays }],
      challenges: chList.length ? chList : [{ id: `nc-def-${Date.now()}`, title: 'Max Push-ups', type: 'reps', myBest: 0, leaderScore: 0, leaderName: 'Unclaimed', timeLeft: '29d 23h', pointsPerUnit: 5 }],
      feed: [{ id: `nf-${Date.now()}`, user: user.name, init: user.name.slice(0, 2).toUpperCase(), color: '#38BDF8', text: `created room with code ${inviteCode}`, time: 'Just now', reactions: [{ emoji: '🔥', count: 1, active: true }] }],
    };
    createRoom(newRoom);
    setCreateOpen(false);
    setRoomName('');
    setInviteCode(genCode());
    setActiveRoomId(newRoom.id);
  };

  const handleFeedSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!note.trim() || !activeRoom) return;
    postFeedMessage(activeRoom.id, note.trim());
    setNote('');
  };

  if (!activeRoom) {
    return (
      <div className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-400">Accountability &amp; Friendly Rivalry</p>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-50">Challenge Rooms</h1>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setCreateOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#C6FF00] px-4 py-2.5 text-xs font-extrabold text-[#0B0D10] hover:brightness-105">
              <Plus className="h-4 w-4" /> Create Room
            </button>
            <button type="button" onClick={() => setJoinOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl border border-[#2E3745] bg-[#14181F] px-4 py-2.5 text-xs font-bold text-slate-100 hover:border-[#38BDF8]">
              <Key className="h-3.5 w-3.5" /> Join via Code
            </button>
          </div>
        </header>

        <div className="grid gap-4 md:grid-cols-2">
          {rooms.map((r) => {
            const sorted = [...r.members].sort((a, b) => b.weekPts - a.weekPts);
            const rank = sorted.findIndex((m) => m.id === 'me') + 1;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => { setActiveRoomId(r.id); setSub('challenges'); }}
                className="rounded-2xl border border-[#222933] bg-[#14181F] p-5 text-left transition hover:border-[#C6FF00]/50"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-50">{r.name}</h3>
                    <p className="mt-1 text-xs text-slate-400">{r.challenges.length} active challenges · {r.daysLeft} days left · Code {r.code}</p>
                  </div>
                  <span className="tabular rounded-full border border-[#C6FF00]/35 bg-[#C6FF00]/15 px-3 py-1 text-xs font-extrabold text-[#C6FF00]">
                    #{rank} of {r.members.length}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {r.members.slice(0, 5).map((m) => (
                      <div key={m.id} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#14181F] text-[10px] font-extrabold text-[#0B0D10]" style={{ backgroundColor: m.color }}>
                        {m.init}
                      </div>
                    ))}
                    {r.members.length > 5 && (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#14181F] bg-[#1F2631] text-[10px] font-bold text-slate-300">
                        +{r.members.length - 5}
                      </div>
                    )}
                  </div>
                  <span className="text-xs font-bold text-[#C6FF00]">Open Room →</span>
                </div>
              </button>
            );
          })}
        </div>

        <p className="rounded-xl border border-[#222933] bg-[#14181F]/60 px-4 py-3 text-xs text-slate-400">
          Tip: test <b className="text-slate-200">Join via Code</b> using sample invite code <code className="text-[#C6FF00]">IRON-402</code>.
        </p>

        {/* Create Room Modal */}
        {createOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md space-y-4 rounded-3xl border border-[#2E3745] bg-[#13171E] p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold">Create Challenge Room</h3>
                <button type="button" onClick={() => setCreateOpen(false)}><X className="h-4 w-4 text-slate-400" /></button>
              </div>
              <input value={roomName} onChange={(e) => setRoomName(e.target.value)} placeholder="Room name (e.g., Morning Barbell Crew)" className="w-full rounded-xl border border-[#2E3745] bg-[#0B0D10] px-3.5 py-2.5 text-sm outline-none focus:border-[#C6FF00]" />
              <div className="flex items-center justify-between rounded-xl border border-[#222933] bg-[#0B0D10] px-4 py-3">
                <div>
                  <div className="text-[11px] text-slate-500">Invite Code</div>
                  <div className="tabular text-lg font-extrabold tracking-wider text-[#C6FF00]">{inviteCode}</div>
                </div>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => setInviteCode(genCode())} className="rounded-lg border border-[#222933] p-2 text-slate-300"><RotateCcw className="h-4 w-4" /></button>
                  <button type="button" onClick={() => { navigator.clipboard?.writeText(inviteCode); showToast(`Copied ${inviteCode}`); }} className="rounded-lg border border-[#222933] p-2 text-slate-300"><Copy className="h-4 w-4" /></button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {([['push', 'Push-ups'], ['pull', 'Pull-ups'], ['squat', 'Squats'], ['plank', 'Plank']] as const).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setStarters((s) => ({ ...s, [k]: !s[k] }))}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-bold ${starters[k] ? 'border-[#C6FF00]/40 bg-[#C6FF00]/15 text-[#C6FF00]' : 'border-[#222933] bg-[#0B0D10] text-slate-400'}`}
                  >
                    {lbl}
                    {starters[k] && <Check className="h-3.5 w-3.5" />}
                  </button>
                ))}
              </div>
              <button type="button" onClick={handleCreate} className="w-full rounded-xl bg-[#C6FF00] py-3 text-sm font-extrabold text-[#0B0D10]">Create Room</button>
            </div>
          </div>
        )}

        {/* Join Modal */}
        {joinOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm space-y-4 rounded-3xl border border-[#2E3745] bg-[#13171E] p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold">Join via Code</h3>
                <button type="button" onClick={() => setJoinOpen(false)}><X className="h-4 w-4 text-slate-400" /></button>
              </div>
              <input value={joinInput} onChange={(e) => setJoinInput(e.target.value)} className="tabular w-full rounded-xl border border-[#2E3745] bg-[#0B0D10] px-4 py-3 text-center text-lg font-bold uppercase tracking-widest" />
              <button type="button" onClick={() => { const r = joinRoom(joinInput); setJoinOpen(false); setActiveRoomId(r.id); }} className="w-full rounded-xl bg-[#C6FF00] py-3 text-sm font-extrabold text-[#0B0D10]">Join Room</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  const sortedLb = [...activeRoom.members].sort((a, b) => (lbFilter === 'week' ? b.weekPts - a.weekPts : b.allPts - a.allPts));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => setActiveRoomId(null)} className="rounded-xl border border-[#222933] bg-[#14181F] p-2 text-slate-200 hover:border-[#C6FF00]">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-extrabold text-slate-50">{activeRoom.name}</h1>
          <p className="tabular text-xs text-slate-400">Code: <b className="text-[#38BDF8]">{activeRoom.code}</b> · {activeRoom.members.length} members · {activeRoom.daysLeft}d left</p>
        </div>
        <div className="flex rounded-xl border border-[#222933] bg-[#14181F] p-1">
          {(['challenges', 'leaderboard', 'feed'] as const).map((t) => (
            <button key={t} type="button" onClick={() => setSub(t)} className={`rounded-lg px-3.5 py-1.5 text-xs font-bold capitalize ${sub === t ? 'bg-[#C6FF00] text-[#0B0D10]' : 'text-slate-400'}`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {sub === 'challenges' && (
        <div className="grid gap-4 md:grid-cols-2">
          {activeRoom.challenges.map((ch) => {
            const pct = Math.min(100, (ch.myBest / Math.max(1, ch.leaderScore)) * 100);
            return (
              <div key={ch.id} className="rounded-2xl border border-[#222933] bg-[#14181F] p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-base font-extrabold">{ch.title}</h3>
                    <p className="text-xs text-slate-400">Leader: {ch.leaderName} · {ch.timeLeft} left</p>
                  </div>
                  <span className="rounded-full bg-[#0B0D10] px-2.5 py-1 text-[10.5px] font-bold text-slate-300">{ch.type === 'time' ? 'Duration' : 'Reps'}</span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#222933] bg-[#0B0D10] p-3">
                    <div className="text-[10px] font-bold uppercase text-slate-500">Your Best</div>
                    <div className="tabular mt-0.5 text-lg font-extrabold text-[#C6FF00]">{ch.type === 'time' ? fmtTime(ch.myBest) : `${ch.myBest} reps`}</div>
                  </div>
                  <div className="rounded-xl border border-[#222933] bg-[#0B0D10] p-3">
                    <div className="text-[10px] font-bold uppercase text-slate-500">Leader</div>
                    <div className="tabular mt-0.5 text-lg font-extrabold text-[#F59E0B]">{ch.type === 'time' ? fmtTime(ch.leaderScore) : `${ch.leaderScore} reps`}</div>
                  </div>
                </div>
                <div className="my-3 h-2 overflow-hidden rounded-full bg-[#0B0D10]">
                  <div className="h-full rounded-full bg-[#C6FF00]" style={{ width: `${pct}%` }} />
                </div>
                <button
                  type="button"
                  onClick={() => { setAttempt(ch); setReps(Math.max(10, ch.myBest + 1)); setPlankSec(0); setRunning(false); setAttachProof(false); }}
                  className="w-full rounded-xl bg-[#C6FF00] py-2.5 text-xs font-extrabold text-[#0B0D10]"
                >
                  + Log Attempt
                </button>
              </div>
            );
          })}
        </div>
      )}

      {sub === 'leaderboard' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            {(['week', 'all'] as const).map((w) => (
              <button key={w} type="button" onClick={() => setLbFilter(w)} className={`rounded-full border px-4 py-1.5 text-xs font-bold ${lbFilter === w ? 'border-[#C6FF00] bg-[#C6FF00] text-[#0B0D10]' : 'border-[#222933] bg-[#14181F] text-slate-400'}`}>
                {w === 'week' ? 'This Week' : 'All Time'}
              </button>
            ))}
          </div>
          <div className="space-y-2.5">
            {sortedLb.map((m, idx) => {
              const r = idx + 1;
              const ring = r === 1 ? 'border-yellow-400/50 bg-yellow-400/5' : r === 2 ? 'border-slate-300/40 bg-slate-300/5' : r === 3 ? 'border-amber-600/50 bg-amber-600/5' : 'border-[#222933] bg-[#14181F]';
              return (
                <div key={m.id} className={`flex items-center gap-3.5 rounded-2xl border p-4 ${ring} ${m.id === 'me' ? 'ring-1 ring-[#C6FF00]/40' : ''}`}>
                  <div className="tabular w-9 text-center text-base font-extrabold text-slate-300">#{r}</div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full text-xs font-extrabold text-[#0B0D10]" style={{ backgroundColor: m.color }}>{m.init}</div>
                  <div className="flex-1">
                    <div className="text-sm font-bold">{m.name}</div>
                    <div className="inline-flex items-center gap-1 text-xs text-slate-400"><Flame className="h-3 w-3 text-[#C6FF00]" /> {m.streak}d streak</div>
                  </div>
                  <div className="tabular text-right">
                    <div className="text-lg font-extrabold text-[#C6FF00]">{(lbFilter === 'week' ? m.weekPts : m.allPts).toLocaleString()}</div>
                    <div className="text-[10px] text-slate-500">PTS</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {sub === 'feed' && (
        <div className="space-y-4">
          <form onSubmit={handleFeedSubmit} className="flex gap-2 rounded-2xl border border-[#222933] bg-[#14181F] p-2.5">
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Share a PR, milestone, or hype note..." className="flex-1 bg-transparent px-2 text-sm outline-none" />
            <button type="submit" className="rounded-xl bg-[#C6FF00] px-4 py-2 text-[#0B0D10]"><Send className="h-4 w-4" /></button>
          </form>
          <div className="space-y-3">
            {activeRoom.feed.map((f) => (
              <div key={f.id} className="flex gap-3 rounded-2xl border border-[#222933] bg-[#14181F] p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-[#0B0D10]" style={{ backgroundColor: f.color }}>{f.init}</div>
                <div className="flex-1">
                  <p className="text-sm"><b>{f.user}</b> {f.text}</p>
                  <p className="text-xs text-slate-500">{f.time}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {['🔥', '💪', '👏', '⚡'].map((em) => {
                      const found = f.reactions.find((x) => x.emoji === em);
                      return (
                        <button key={em} type="button" onClick={() => toggleReaction(activeRoom.id, f.id, em)} className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${found?.active ? 'border-[#C6FF00]/40 bg-[#C6FF00]/15 text-[#C6FF00]' : 'border-[#222933] bg-[#0B0D10] text-slate-400'}`}>
                          {em} {found?.count ?? 0}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Log Attempt Modal */}
      {attempt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md space-y-4 rounded-3xl border border-[#2E3745] bg-[#13171E] p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold">{attempt.title}</h3>
              <button type="button" onClick={() => { setRunning(false); setAttempt(null); }}><X className="h-4 w-4 text-slate-400" /></button>
            </div>
            {attempt.type === 'reps' ? (
              <div className="flex items-center justify-center gap-6 rounded-2xl border border-[#222933] bg-[#0B0D10] py-6">
                <button type="button" onClick={() => setReps((r) => Math.max(0, r - 1))} className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#2E3745] bg-[#14181F]"><Minus className="h-5 w-5" /></button>
                <span className="tabular text-5xl font-extrabold text-[#C6FF00]">{reps}</span>
                <button type="button" onClick={() => setReps((r) => r + 1)} className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#2E3745] bg-[#14181F]"><Plus className="h-5 w-5" /></button>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#222933] bg-[#0B0D10] p-6 text-center">
                <div className="tabular text-5xl font-extrabold text-[#C6FF00]">
                  {String(Math.floor(plankSec / 60)).padStart(2, '0')}:{String(plankSec % 60).padStart(2, '0')}
                </div>
                <div className="mt-4 flex justify-center gap-2">
                  <button type="button" onClick={() => setRunning((r) => !r)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#C6FF00] px-4 py-2 text-xs font-extrabold text-[#0B0D10]">
                    {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />} {running ? 'Pause' : 'Start Timer'}
                  </button>
                  <button type="button" onClick={() => { setRunning(false); setPlankSec(0); }} className="rounded-xl border border-[#2E3745] px-4 py-2 text-xs font-bold">Reset</button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setAttachProof((v) => !v)}
              className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left ${attachProof ? 'border-[#C6FF00]/40 bg-[#C6FF00]/10' : 'border-[#222933] bg-[#0B0D10]'}`}
            >
              <span className="flex items-center gap-2.5 text-xs font-bold">
                <Video className="h-4 w-4 text-[#38BDF8]" /> Attach proof photo / clip
              </span>
              <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${attachProof ? 'bg-[#C6FF00] text-[#0B0D10]' : 'bg-[#1F2631] text-slate-400'}`}>
                {attachProof ? 'Attached' : 'Off'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                submitChallengeAttempt(activeRoom.id, attempt.id, attempt.type === 'time' ? Math.max(15, plankSec) : reps, attachProof);
                setRunning(false);
                setAttempt(null);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#C6FF00] py-3 text-sm font-extrabold text-[#0B0D10]"
            >
              <Trophy className="h-4 w-4" /> Submit &amp; Update Leaderboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
