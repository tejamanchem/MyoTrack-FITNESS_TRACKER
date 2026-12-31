import { useEffect, useMemo, useState } from 'react';
import { Activity, Camera, Droplets, Dumbbell, Flame, History, Play, RefreshCw, TrendingDown, X } from 'lucide-react';
import { MiniSparkline, MotionPreview, WeeklyBarChart } from '../components/Visuals';
import { RICH_EXERCISES } from '../data/richLibrary';
import { useAppStore } from '../store/useAppStore';

function TripleActivityRings({
  calPct,
  walkPct,
  runPct,
}: {
  calPct: number;
  walkPct: number;
  runPct: number;
}) {
  const ring = (r: number, pct: number, color: string) => {
    const c = 2 * Math.PI * r;
    const clamped = Math.min(1, Math.max(0.02, pct));
    return (
      <>
        <circle cx={110} cy={110} r={r} fill="none" stroke="#1E2530" strokeWidth={13} />
        <circle
          cx={110}
          cy={110}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={13}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - clamped)}
          className="transition-all duration-500"
          style={{ filter: `drop-shadow(0 0 8px ${color}55)` }}
        />
      </>
    );
  };

  return (
    <svg viewBox="0 0 220 220" className="h-48 w-48 shrink-0 -rotate-90 sm:h-52 sm:w-52">
      {ring(88, calPct, '#F59E0B')}
      {ring(68, walkPct, '#38BDF8')}
      {ring(48, runPct, '#C6FF00')}
    </svg>
  );
}

export function DashboardPage() {
  const {
    user,
    walked,
    ran,
    caloriesBurned,
    weekly,
    recentSessions,
    scheduleDays,
    weights,
    meals,
    proteinTarget,
    bumpKpi,
    syncHealth,
    completeWorkout,
    logTodayWeight,
    setTab,
    showToast,
  } = useAppStore();

  const [workoutOpen, setWorkoutOpen] = useState(false);
  const [doneSets, setDoneSets] = useState<Record<string, boolean>>({});
  const [restSec, setRestSec] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [startedAt, setStartedAt] = useState<number>(Date.now());
  const [waterMl, setWaterMl] = useState<number>(() => Number(localStorage.getItem('mt_water_ml') || 1750));

  const [qWalk, setQWalk] = useState(String(walked.value));
  const [qRun, setQRun] = useState(String(ran.value));
  const [qCal, setQCal] = useState(String(caloriesBurned.value));
  const [qWeight, setQWeight] = useState(String(weights[weights.length - 1].kg));

  const todayDay = scheduleDays[3] ?? scheduleDays[0];
  const activeWorkout = todayDay.exercises.length ? todayDay : scheduleDays[0];
  const currW = weights[weights.length - 1].kg;
  const prevW = weights[Math.max(0, weights.length - 8)].kg;
  const delta = (currW - prevW).toFixed(1);

  const proteinToday = useMemo(
    () => Math.round(Object.values(meals).flat().reduce((s, m) => s + m.p, 0)),
    [meals],
  );
  const stepsToday = Math.round((walked.value + ran.value) * 1250);
  const activeMin = Math.round(caloriesBurned.value / 9.5);

  useEffect(() => {
    if (restSec <= 0) return;
    const t = setInterval(() => setRestSec((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [restSec]);

  const addWater = (ml: number) => {
    const next = waterMl + ml;
    setWaterMl(next);
    localStorage.setItem('mt_water_ml', String(next));
    showToast(`Logged +${ml} ml water (${(next / 1000).toFixed(2)} L today)`);
  };

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => {
      syncHealth();
      setSyncing(false);
    }, 600);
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
            <span className="tabular inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/30 bg-[#F59E0B]/15 px-3 py-1 text-xs font-bold text-[#F59E0B]">
              Protein {Math.round((proteinToday / Math.max(1, proteinTarget)) * 100)}%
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

      {/* BIG Triple Activity Rings Hero Card + Today's Workout */}
      <div className="grid gap-5 xl:grid-cols-12">
        <section className="flex flex-col items-center justify-between gap-6 rounded-3xl border border-[#222933] bg-gradient-to-br from-[#14181F] via-[#11161D] to-[#0D1015] p-6 sm:flex-row xl:col-span-7">
          <div className="relative flex items-center justify-center">
            <TripleActivityRings
              calPct={caloriesBurned.value / Math.max(1, caloriesBurned.goal)}
              walkPct={walked.value / Math.max(1, walked.goal)}
              runPct={ran.value / Math.max(1, ran.goal)}
            />
            <div className="absolute text-center">
              <div className="tabular text-3xl font-extrabold text-slate-50">{caloriesBurned.value}</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#F59E0B]">kcal</div>
            </div>
          </div>

          <div className="w-full flex-1 space-y-3">
            <button type="button" onClick={() => bumpKpi('calories')} className="flex w-full items-center justify-between rounded-2xl border border-[#222933] bg-[#0B0D10] px-4 py-3 text-left transition hover:border-[#F59E0B]">
              <div>
                <div className="text-xs font-bold text-[#F59E0B]">BURN (+50 kcal)</div>
                <div className="tabular text-lg font-extrabold text-slate-50">{caloriesBurned.value} / {caloriesBurned.goal} kcal</div>
              </div>
              <span className="tabular text-sm font-bold text-[#F59E0B]">{Math.round((caloriesBurned.value / Math.max(1, caloriesBurned.goal)) * 100)}%</span>
            </button>

            <button type="button" onClick={() => bumpKpi('walked')} className="flex w-full items-center justify-between rounded-2xl border border-[#222933] bg-[#0B0D10] px-4 py-3 text-left transition hover:border-[#38BDF8]">
              <div>
                <div className="text-xs font-bold text-[#38BDF8]">WALKED (+0.5 km)</div>
                <div className="tabular text-lg font-extrabold text-slate-50">{walked.value.toFixed(1)} / {walked.goal} km</div>
              </div>
              <span className="tabular text-sm font-bold text-[#38BDF8]">{Math.round((walked.value / Math.max(1, walked.goal)) * 100)}%</span>
            </button>

            <button type="button" onClick={() => bumpKpi('ran')} className="flex w-full items-center justify-between rounded-2xl border border-[#222933] bg-[#0B0D10] px-4 py-3 text-left transition hover:border-[#C6FF00]">
              <div>
                <div className="text-xs font-bold text-[#C6FF00]">RAN (+0.5 km)</div>
                <div className="tabular text-lg font-extrabold text-slate-50">{ran.value.toFixed(1)} / {ran.goal} km</div>
              </div>
              <span className="tabular text-sm font-bold text-[#C6FF00]">{Math.round((ran.value / Math.max(1, ran.goal)) * 100)}%</span>
            </button>
          </div>
        </section>

        <section className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#C6FF00]/30 bg-gradient-to-br from-[#171E28] to-[#11151C] p-6 xl:col-span-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C6FF00]">
              <Dumbbell className="h-3.5 w-3.5" /> Today's Workout
            </div>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-50">{activeWorkout.focus}</h2>
            <p className="mt-1 text-sm text-slate-400">
              {activeWorkout.exercises.length} exercises · ~{Math.max(35, activeWorkout.exercises.length * 10)} min
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-[#222933] bg-[#0B0D10]/70 py-2">
                <div className="tabular text-base font-extrabold text-slate-50">{stepsToday.toLocaleString()}</div>
                <div className="text-[10px] text-slate-400">Steps</div>
              </div>
              <div className="rounded-xl border border-[#222933] bg-[#0B0D10]/70 py-2">
                <div className="tabular text-base font-extrabold text-[#38BDF8]">{activeMin}m</div>
                <div className="text-[10px] text-slate-400">Active</div>
              </div>
              <div className="rounded-xl border border-[#222933] bg-[#0B0D10]/70 py-2">
                <div className="tabular text-base font-extrabold text-[#C6FF00]">{proteinToday}g</div>
                <div className="text-[10px] text-slate-400">Protein</div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => { setStartedAt(Date.now()); setWorkoutOpen(true); }}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C6FF00] px-5 py-3 text-sm font-extrabold text-[#0B0D10] shadow-[0_6px_24px_rgba(198,255,0,0.22)] transition hover:brightness-105 active:scale-[0.98]"
          >
            <Play className="h-4 w-4 fill-current" /> Start Workout
          </button>
        </section>
      </div>

      {/* Unified Live Daily Tracker + Hydration */}
      <div className="grid gap-5 xl:grid-cols-12">
        <section className="rounded-2xl border border-[#222933] bg-[#14181F] p-5 xl:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-50">
                <Activity className="h-4 w-4 text-[#C6FF00]" /> Unified Daily Tracker
              </h3>
              <p className="text-xs text-slate-400">Log all daily metrics together — updates rings, chart &amp; Postgres live.</p>
            </div>
            <span className="rounded-full bg-[#C6FF00]/15 px-2.5 py-0.5 text-[10.5px] font-bold text-[#C6FF00]">Single Logger</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#38BDF8]">Walked (km)</span>
              <input type="number" step="0.1" value={qWalk} onChange={(e) => setQWalk(e.target.value)} className="tabular mt-1 w-full rounded-xl border border-[#2E3745] bg-[#0B0D10] px-3 py-2 text-sm outline-none focus:border-[#38BDF8]" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#C6FF00]">Ran (km)</span>
              <input type="number" step="0.1" value={qRun} onChange={(e) => setQRun(e.target.value)} className="tabular mt-1 w-full rounded-xl border border-[#2E3745] bg-[#0B0D10] px-3 py-2 text-sm outline-none focus:border-[#C6FF00]" />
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
                  showToast('Saved & synced all daily metrics!');
                }}
                className="w-full rounded-xl bg-[#C6FF00] py-2.5 text-xs font-extrabold text-[#0B0D10] transition hover:brightness-105"
              >
                Save Log
              </button>
            </div>
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-2xl border border-[#38BDF8]/30 bg-[#14181F] p-5 xl:col-span-4">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-50">
                <Droplets className="h-4 w-4 text-[#38BDF8]" /> Hydration Tracker
              </h3>
              <span className="tabular text-xs font-bold text-[#38BDF8]">{(waterMl / 1000).toFixed(2)} / 3.00 L</span>
            </div>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#0B0D10]">
              <div className="h-full rounded-full bg-[#38BDF8] transition-all" style={{ width: `${Math.min(100, (waterMl / 3000) * 100)}%` }} />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button type="button" onClick={() => addWater(250)} className="flex-1 rounded-xl border border-[#38BDF8]/30 bg-[#38BDF8]/10 py-2 text-xs font-bold text-[#38BDF8]">+250 ml</button>
            <button type="button" onClick={() => addWater(500)} className="flex-1 rounded-xl border border-[#38BDF8]/30 bg-[#38BDF8]/10 py-2 text-xs font-bold text-[#38BDF8]">+500 ml</button>
          </div>
        </section>
      </div>

      {/* Weekly Chart + Body Progress & History */}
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
              <button type="button" onClick={() => setWorkoutOpen(false)} className="rounded-xl border border-[#222933] p-2 text-slate-400 hover:text-white"><X className="h-4 w-4" /></button>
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
                const rich = RICH_EXERCISES.find((r) => r.name.toLowerCase() === ex.name.toLowerCase());
                return (
                  <div key={ex.id} className="flex items-center gap-3 rounded-2xl border border-[#222933] bg-[#0B0D10] p-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#2E3745] bg-[#14181F]">
                      {rich?.image ? <img src={rich.image} alt={ex.name} className="h-full w-full object-cover" /> : <MotionPreview anim={ex.anim} />}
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
            <button type="button" onClick={finishWorkout} className="mt-5 w-full rounded-xl bg-[#C6FF00] py-3 text-sm font-extrabold text-[#0B0D10] hover:brightness-105">
              Complete Workout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
