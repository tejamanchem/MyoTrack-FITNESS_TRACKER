import { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Plus, Trash2, X } from 'lucide-react';
import { MotionPreview } from '../components/Visuals';
import { AUTO_PLANS, EXERCISES } from '../data/seed';
import { useAppStore } from '../store/useAppStore';

export function SchedulePage() {
  const { scheduleDays, selectedDayIdx, activePlanId, setSelectedDayIdx, applyAutoPlan, addExerciseToDay, moveExercise, removeExercise } = useAppStore();
  const [mode, setMode] = useState<'manual' | 'auto'>('manual');
  const [addOpen, setAddOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const [sets, setSets] = useState('3');
  const [reps, setReps] = useState('10-12');
  const [rest, setRest] = useState('75s');

  const day = scheduleDays[selectedDayIdx] ?? scheduleDays[0];
  const filteredPool = EXERCISES.filter(
    (e) => !filter.trim() || e.name.toLowerCase().includes(filter.toLowerCase()) || e.muscle.toLowerCase().includes(filter.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-400">Weekly Split &amp; Automation</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-50">Schedule</h1>
        </div>
        <div className="flex rounded-xl border border-[#222933] bg-[#14181F] p-1">
          {(['manual', 'auto'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                mode === m ? 'bg-[#C6FF00] text-[#0B0D10]' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {m === 'manual' ? 'Manual Planner' : 'Auto Plan'}
            </button>
          ))}
        </div>
      </header>

      {mode === 'manual' ? (
        <>
          <div className="grid grid-cols-7 gap-2">
            {scheduleDays.map((d, idx) => {
              const active = idx === selectedDayIdx;
              return (
                <button
                  key={d.day}
                  type="button"
                  onClick={() => setSelectedDayIdx(idx)}
                  className={`flex flex-col items-center gap-1 rounded-2xl border py-3 transition ${
                    active
                      ? 'border-[#C6FF00] bg-[#C6FF00] text-[#0B0D10]'
                      : 'border-[#222933] bg-[#14181F] text-slate-200 hover:border-[#344052]'
                  }`}
                >
                  <span className={`text-xs font-semibold ${active ? 'text-[#0B0D10]/80' : 'text-slate-400'}`}>{d.day}</span>
                  <span className="tabular text-base font-extrabold">{d.dateNum}</span>
                  <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-[#0B0D10]' : d.isRest ? 'bg-slate-600' : 'bg-[#38BDF8]'}`} />
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#222933] bg-[#14181F] p-5">
            <div>
              <span className="text-xs font-medium text-slate-400">
                {day.day} · {day.isRest ? 'Recovery Day' : 'Training Day'}
              </span>
              <h2 className="mt-0.5 text-xl font-extrabold text-slate-50">{day.focus}</h2>
            </div>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C6FF00] px-4 py-2 text-xs font-extrabold text-[#0B0D10] hover:brightness-105"
            >
              <Plus className="h-4 w-4" /> Add Exercise
            </button>
          </div>

          {day.exercises.length === 0 ? (
            <div className="rounded-2xl border border-[#222933] bg-[#14181F] p-12 text-center">
              <p className="text-base font-bold text-slate-200">Rest &amp; Recharge Day</p>
              <p className="mt-1 text-sm text-slate-500">Click "+ Add Exercise" to schedule mobility or lifting.</p>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {day.exercises.map((ex, i) => (
                <div key={ex.id} className="flex items-center gap-3.5 rounded-2xl border border-[#222933] bg-[#14181F] p-4">
                  <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#2E3745] bg-[#0B0D10]">
                    <MotionPreview anim={ex.anim} />
                    <span className="absolute bottom-0.5 right-0.5 rounded bg-[#0B0D10]/90 px-1 text-[8px] font-bold text-[#C6FF00]">LOOP</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-slate-100">{ex.name}</div>
                    <div className="tabular mt-1 text-xs text-slate-400">
                      <span className="font-semibold text-[#C6FF00]">{ex.muscle}</span> · {ex.sets} × {ex.reps} · {ex.rest} rest
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => moveExercise(selectedDayIdx, i, -1)} disabled={i === 0} className="rounded-lg border border-[#222933] bg-[#0B0D10] p-1.5 text-slate-400 disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => moveExercise(selectedDayIdx, i, 1)} disabled={i === day.exercises.length - 1} className="rounded-lg border border-[#222933] bg-[#0B0D10] p-1.5 text-slate-400 disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => removeExercise(selectedDayIdx, i)} className="rounded-lg border border-[#222933] bg-[#0B0D10] p-1.5 text-rose-400 hover:border-rose-500/50"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {AUTO_PLANS.map((plan) => {
            const selected = activePlanId === plan.id;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => { applyAutoPlan(plan.id); setMode('manual'); }}
                className={`rounded-2xl border p-5 text-left transition ${
                  selected ? 'border-[#C6FF00] bg-[#161D19]' : 'border-[#222933] bg-[#14181F] hover:border-[#344052]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-50">{plan.name}</h3>
                    <p className="text-xs text-slate-400">{plan.daysPerWeek} · {plan.duration}</p>
                  </div>
                  <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                    selected ? 'bg-[#C6FF00]/15 text-[#C6FF00]' : 'bg-[#1A2029] text-slate-300'
                  }`}>
                    {selected && <Check className="h-3 w-3" />} {selected ? 'Applied' : plan.level}
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-400">{plan.desc}</p>
                <div className="mt-4 grid grid-cols-7 gap-1.5">
                  {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((l, idx) => (
                    <div key={idx} className="rounded-lg border border-[#222933] bg-[#0B0D10] py-1.5 text-center text-[10px]">
                      <div className="font-bold text-slate-200">{l}</div>
                      <div className="text-slate-500">{plan.summary[idx]}</div>
                    </div>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="max-h-[84vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#2E3745] bg-[#13171E] p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold">Add Exercise · {day.day}</h3>
              <button type="button" onClick={() => setAddOpen(false)} className="rounded-lg border border-[#222933] p-1.5 text-slate-400"><X className="h-4 w-4" /></button>
            </div>
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter exercises or muscles..."
              className="mb-3 w-full rounded-xl border border-[#2E3745] bg-[#0B0D10] px-3.5 py-2.5 text-sm outline-none focus:border-[#C6FF00]"
            />
            <div className="mb-4 grid grid-cols-3 gap-2">
              <input value={sets} onChange={(e) => setSets(e.target.value)} placeholder="Sets" className="tabular rounded-xl border border-[#222933] bg-[#0B0D10] px-3 py-2 text-sm" />
              <input value={reps} onChange={(e) => setReps(e.target.value)} placeholder="Reps" className="tabular rounded-xl border border-[#222933] bg-[#0B0D10] px-3 py-2 text-sm" />
              <input value={rest} onChange={(e) => setRest(e.target.value)} placeholder="Rest" className="tabular rounded-xl border border-[#222933] bg-[#0B0D10] px-3 py-2 text-sm" />
            </div>
            <div className="space-y-2">
              {filteredPool.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    addExerciseToDay(selectedDayIdx, { id: `se-${Date.now()}`, name: ex.name, muscle: ex.muscle, sets, reps, rest, anim: ex.anim });
                    setAddOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-xl border border-[#222933] bg-[#0B0D10] px-3.5 py-2.5 text-left transition hover:border-[#C6FF00]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#14181F]"><MotionPreview anim={ex.anim} /></div>
                    <div>
                      <div className="text-sm font-bold">{ex.name}</div>
                      <div className="text-xs text-slate-400">{ex.muscle} · {ex.equipment}</div>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#C6FF00]/15 px-3 py-1 text-xs font-bold text-[#C6FF00]">+ Add</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
