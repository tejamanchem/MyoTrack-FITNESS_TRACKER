import { useEffect, useState } from 'react';
import { Activity, Camera, Dumbbell, Flame, History, Play, RefreshCw, TrendingDown, X } from 'lucide-react';
import { KpiRing, MiniSparkline, MotionPreview, WeeklyBarChart } from '../components/Visuals';
import { useAppStore } from '../store/useAppStore';

export function DashboardPage() {
  const { user, walked, ran, caloriesBurned, weekly, recentSessions, scheduleDays, weights, bumpKpi, syncHealth, completeWorkout, logTodayWeight, setTab, showToast } = useAppStore();
  const [workoutOpen, setWorkoutOpen] = useState(false);
  const [doneSets, setDoneSets] = useState<Record<string, boolean>>({});
  const [restSec, setRestSec] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [startedAt, setStartedAt] = useState<number>(Date.now());
  const [qWalk, setQWalk] = useState(String(walked.value));
  const [qRun, setQRun] = useState(String(ran.value));
  const [qCal, setQCal] = useState(String(caloriesBurned.value));
  const [qWeight, setQWeight] = useState(String(weights[weights.length - 1].kg));

  const todayDay = scheduleDays[3] ?? scheduleDays[0]; // Thu
  const activeWorkout = todayDay.exercises.length ? todayDay : scheduleDays[0];
  const currW = weights[weights.length - 1].kg;
  const prevW = weights[Math.max(0, weights.length - 8)].kg;
  const delta = (currW - prevW).toFixed(1);

  useEffect(() => {
    if (restSec <= 0) return;
    const t = setInterval(() => setRestSec((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [restSec]);

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => {
      syncHealth();
      setSyncing(false);
    }, 650);
  };

  const finishWorkout = () => {
    const setsCount = Object.values(doneSets).filter(Boolean).length || activeWorkout.exercises.length * 3;
    const mins = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
    completeWorkout(activeWorkout.focus, setsCount, setsCount * 22 + 90, mins);
    setDoneSets({});
    setRestSec(0);
    setWorkoutOpen(false);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-400">Thursday, 31 Dec · Synced {user.lastSynced}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-50">Welcome back, {user.name}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C6FF00]/35 bg-[#C6FF00]/15 px-3 py-1 text-xs font-bold text-[#C6FF00]">
              <Flame className="h-3.5 w-3.5" /> {user.streakDays}-day streak
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/15 px-3 py-1 text-xs font-bold text-[#38BDF8]">
              Readiness 88%
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleSync}
          className="inline-flex items-center gap-2 rounded-full border border-[#2E3745] bg-[#14181F] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-[#38BDF8]"
        >
          <RefreshCw className={`h-4 w-4 text-[#38BDF8] ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Syncing...' : 'Sync Health'}
        </button>
      </header>

      {/* Top Grid: 3 KPI Rings + Hero Workout */}
      <div className="grid gap-5 xl:grid-cols-12">
        <div className="grid grid-cols-3 gap-4 xl:col-span-7">
          <KpiRing label="Walked" value={walked.value} goal={walked.goal} unit="km" color="#38BDF8" decimals={1} onClick={() => bumpKpi('walked')} />
          <KpiRing label="Ran" value={ran.value} goal={ran.goal} unit="km" color="#38BDF8" decimals={1} onClick={() => bumpKpi('ran')} />
          <KpiRing label="Calories Burned" value={caloriesBurned.value} goal={caloriesBurned.goal} unit="kcal" color="#F59E0B" onClick={() => bumpKpi('calories')} />
        </div>

        <section className="relative overflow-hidden rounded-2xl border border-[#C6FF00]/30 bg-gradient-to-br from-[#171E28] to-[#11151C] p-6 xl:col-span-5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C6FF00]">
            <Dumbbell className="h-3.5 w-3.5" /> Today's Workout
          </div>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-50">{activeWorkout.focus}</h2>
          <p className="mt-1 text-sm text-slate-400">
            {activeWorkout.exercises.length} exercises · ~{Math.max(35, activeWorkout.exercises.length * 10)} min · Hypertrophy
          </p>
          <button
            type="button"
            onClick={() => { setStartedAt(Date.now()); setWorkoutOpen(true); }}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C6FF00] px-5 py-3 text-sm font-extrabold text-[#0B0D10] shadow-[0_6px_24px_rgba(198,255,0,0.22)] transition hover:brightness-105 active:scale-[0.98]"
          >
            <Play className="h-4 w-4 fill-current" /> Start Workout
          </button>
        </section>
      </div>

      {/* Unified Live Daily Tracker */}
      <section className="rounded-2xl border border-[#222933] bg-[#14181F] p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-50">
              <Activity className="h-4 w-4 text-[#C6FF00]" /> Unified Daily Tracker
            </h3>
            <p className="text-xs text-slate-400">Log walk, run, calories &amp; weight in one place — updates rings, weekly chart &amp; DB live.</p>
          </div>
          <span className="rounded-full bg-[#C6FF00]/15 px-2.5 py-0.5 text-[10.5px] font-bold text-[#C6FF00]">Single Logger</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="block">
            <span className="text-[11px] font-semibold text-[#38BDF8]">Walked (km)</span>
            <input type="number" step="0.1" value={qWalk} onChange={(e) => setQWalk(e.target.value)} className="tabular mt-1 w-full rounded-xl border border-[#2E3745] bg-[#0B0D10] px-3 py-2 text-sm outline-none focus:border-[#38BDF8]" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#38BDF8]">Ran (km)</span>
            <input type="number" step="0.1" value={qRun} onChange={(e) => setQRun(e.target.value)} className="tabular mt-1 w-full rounded-xl border border-[#2E3745] bg-[#0B0D10] px-3 py-2 text-sm outline-none focus:border-[#38BDF8]" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#F59E0B]">Burned (kcal)</span>
            <input type="number" step="10" value={qCal} onChange={(e) => setQCal(e.target.value)} className="tabular mt-1 w-full rounded-xl border border-[#2E3745] bg-[#0B0D10] px-3 py-2 text-sm outline-none focus:border-[#F59E0B]" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-emerald-400">Weight (kg)</span>
            <input type="number" step="0.1" value={qWeight} onChange={(e) => setQWeight(e.target.value)} className="tabular mt-1 w-full rounded-xl border border-[#2E3745] bg-[#0B0D10] px-3 py-2 text-sm outline-none focus:border-emerald-400" />
          </label>
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => {
                const wVal = Math.max(0, parseFloat(qWalk) || 0);
                const rVal = Math.max(0, parseFloat(qRun) || 0);
                const cVal = Math.max(0, parseInt(qCal, 10) || 0);
                const wt = parseFloat(qWeight) || currW;
                useAppStore.setState((s) => ({
                  walked: { ...s.walked, value: Number(wVal.toFixed(1)) },
                  ran: { ...s.ran, value: Number(rVal.toFixed(1)) },
                  caloriesBurned: { ...s.caloriesBurned, value: cVal },
                  weekly: s.weekly.map((d) =>
                    d.day === 'Thu' ? { ...d, distance: Number((wVal + rVal).toFixed(1)), calories: cVal } : d,
                  ),
                }));
                logTodayWeight(wt);
                syncHealth();
                showToast('All daily metrics logged & synced!');
              }}
              className="w-full rounded-xl bg-[#C6FF00] py-2.5 text-xs font-extrabold text-[#0B0D10] transition hover:brightness-105"
            >
              Save Today's Log
            </button>
          </div>
        </div>
      </section>

      {/* Middle Grid: Weekly Bar Chart + Body Progress & History */}
      <div className="grid gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <WeeklyBarChart weekly={weekly} />
        </div>

        <div className="space-y-5 xl:col-span-4">
          <div className="rounded-2xl border border-[#222933] bg-[#14181F] p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-400">Body Progress</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="tabular text-3xl font-extrabold text-slate-50">{currW.toFixed(1)}</span>
                  <span className="text-sm font-semibold text-slate-400">kg</span>
                </div>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-400">
                  <TrendingDown className="h-3 w-3" /> {delta} kg vs last week
                </span>
              </div>
              <MiniSparkline weights={weights} />
            </div>
            <button
              type="button"
              onClick={() => setTab('diet', 'progress')}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#2E3745] bg-[#1A2029] px-4 py-2.5 text-xs font-bold text-slate-100 transition hover:border-[#C6FF00]"
            >
              <Camera className="h-4 w-4 text-[#C6FF00]" /> Weight &amp; Photo Progress
            </button>
          </div>

          <div className="rounded-2xl border border-[#222933] bg-[#14181F] p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-100">
                <History className="h-4 w-4 text-[#38BDF8]" /> Recent Sessions
              </h3>
              <span className="tabular text-xs text-slate-500">{recentSessions.length} logged</span>
            </div>
            <div className="space-y-2">
              {recentSessions.slice(0, 3).map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-xl border border-[#222933] bg-[#0B0D10] px-3 py-2.5">
                  <div>
                    <div className="text-xs font-bold text-slate-100">{s.title}</div>
                    <div className="text-[11px] text-slate-500">{s.date} · {s.sets} sets · {s.duration}</div>
                  </div>
                  <span className="tabular rounded-full bg-[#F59E0B]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#F59E0B]">{s.kcal} kcal</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Live Workout Modal */}
      {workoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="max-h-[86vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#2E3745] bg-[#13171E] p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-slate-50">{activeWorkout.focus}</h3>
              <button type="button" onClick={() => setWorkoutOpen(false)} className="rounded-xl border border-[#222933] p-2 text-slate-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>

            {restSec > 0 && (
              <div className="mb-4 flex items-center justify-between rounded-xl border border-[#38BDF8]/40 bg-[#38BDF8]/15 px-4 py-3">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#38BDF8]">Rest Timer</div>
                  <div className="tabular text-2xl font-extrabold text-[#38BDF8]">
                    {String(Math.floor(restSec / 60)).padStart(2, '0')}:{String(restSec % 60).padStart(2, '0')}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setRestSec((s) => s + 15)} className="rounded-lg border border-[#2E3745] bg-[#14181F] px-3 py-1.5 text-xs font-bold">+15s</button>
                  <button type="button" onClick={() => setRestSec(0)} className="rounded-lg border border-[#222933] px-3 py-1.5 text-xs font-semibold text-slate-400">Skip</button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {activeWorkout.exercises.map((ex) => {
                const count = Math.max(1, parseInt(ex.sets, 10) || 3);
                return (
                  <div key={ex.id} className="flex items-center gap-3 rounded-2xl border border-[#222933] bg-[#0B0D10] p-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#2E3745] bg-[#14181F]">
                      <MotionPreview anim={ex.anim} />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-bold text-slate-100">{ex.name}</div>
                      <div className="tabular text-xs text-slate-400">{ex.sets} × {ex.reps} · {ex.rest} rest</div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {Array.from({ length: count }).map((_, i) => {
                          const k = `${ex.id}-${i}`;
                          const done = !!doneSets[k];
                          return (
                            <button
                              key={k}
                              type="button"
                              onClick={() => {
                                setDoneSets((prev) => ({ ...prev, [k]: !prev[k] }));
                                if (!done) setRestSec(parseInt(ex.rest, 10) || 60);
                              }}
                              className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                                done ? 'border-[#C6FF00] bg-[#C6FF00] text-[#0B0D10]' : 'border-[#222933] bg-[#14181F] text-slate-400'
                              }`}
                            >
                              Set {i + 1}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={finishWorkout}
              className="mt-5 w-full rounded-xl bg-[#C6FF00] py-3 text-sm font-extrabold text-[#0B0D10] transition hover:brightness-105"
            >
              Complete Workout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
