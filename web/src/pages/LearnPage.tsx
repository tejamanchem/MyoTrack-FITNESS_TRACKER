import { useState } from 'react';
import { ChevronRight, Pause, Play, Plus, X } from 'lucide-react';
import { MotionPreview, MuscleDiagram } from '../components/Visuals';
import { EXERCISES, MUSCLES } from '../data/seed';
import { useAppStore } from '../store/useAppStore';
import { ExerciseGuide } from '../types';

export function LearnPage() {
  const { selectedDayIdx, scheduleDays, addExerciseToDay } = useAppStore();
  const [selectedMuscle, setSelectedMuscle] = useState('Chest');
  const [selectedSub, setSelectedSub] = useState<string | null>(null);
  const [side, setSide] = useState<'front' | 'back'>('front');
  const [detail, setDetail] = useState<ExerciseGuide | null>(null);
  const [paused, setPaused] = useState(false);
  const [slow, setSlow] = useState(false);

  const info = MUSCLES.find((m) => m.id === selectedMuscle) ?? MUSCLES[0];
  const filtered = EXERCISES.filter(
    (e) => e.muscle === selectedMuscle && (!selectedSub || e.subMuscle === selectedSub),
  );

  const pickMuscle = (m: string) => {
    setSelectedMuscle(m);
    setSelectedSub(null);
    const found = MUSCLES.find((x) => x.id === m);
    if (found) setSide(found.defaultSide);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-400">Muscle Anatomy &amp; Form Guides</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-50">Learn</h1>
        </div>
        <span className="rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/15 px-3 py-1 text-xs font-bold text-[#38BDF8]">
          {filtered.length} guides
        </span>
      </header>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {MUSCLES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => pickMuscle(m.id)}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${
              selectedMuscle === m.id
                ? 'border-[#C6FF00] bg-[#C6FF00] text-[#0B0D10]'
                : 'border-[#222933] bg-[#14181F] text-slate-400 hover:border-[#344052] hover:text-slate-100'
            }`}
          >
            {m.name}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Anatomy Diagram Card */}
        <section className="rounded-2xl border border-[#222933] bg-[#14181F] p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-50">{info.name} Anatomy</h2>
              <p className="text-xs text-slate-400">Click regions or sub-muscles</p>
            </div>
            <div className="flex rounded-lg border border-[#222933] bg-[#0B0D10] p-1">
              {(['front', 'back'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSide(s)}
                  className={`rounded-md px-3 py-1 text-xs font-bold capitalize ${
                    side === s ? 'bg-[#C6FF00] text-[#0B0D10]' : 'text-slate-400'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="grid items-center gap-4 sm:grid-cols-2">
            <div className="flex items-center justify-center rounded-2xl border border-[#222933] bg-[#0B0D10] p-3">
              <MuscleDiagram side={side} selected={selectedMuscle} onSelect={pickMuscle} />
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setSelectedSub(null)}
                className={`w-full rounded-xl border p-3 text-left transition ${
                  !selectedSub ? 'border-[#C6FF00]/40 bg-[#C6FF00]/10' : 'border-[#222933] bg-[#0B0D10]'
                }`}
              >
                <div className={`text-xs font-bold ${!selectedSub ? 'text-[#C6FF00]' : 'text-slate-200'}`}>All {info.name}</div>
                <div className="text-[11px] text-slate-500">Full muscle group</div>
              </button>
              {info.subMuscles.map((sm) => (
                <button
                  key={sm.id}
                  type="button"
                  onClick={() => setSelectedSub(sm.id)}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    selectedSub === sm.id ? 'border-[#C6FF00]/40 bg-[#C6FF00]/10' : 'border-[#222933] bg-[#0B0D10]'
                  }`}
                >
                  <div className={`text-xs font-bold ${selectedSub === sm.id ? 'text-[#C6FF00]' : 'text-slate-200'}`}>{sm.name}</div>
                  <div className="text-[11px] text-slate-500">{sm.role}</div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Exercise Grid */}
        <section className="space-y-3 lg:col-span-7">
          <h3 className="text-base font-bold text-slate-100">{info.name} Exercises</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {filtered.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => { setDetail(ex); setPaused(false); setSlow(false); }}
                className="flex items-center gap-3.5 rounded-2xl border border-[#222933] bg-[#14181F] p-4 text-left transition hover:border-[#C6FF00]/50"
              >
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#2E3745] bg-[#0B0D10]">
                  <MotionPreview anim={ex.anim} />
                  <span className="absolute bottom-0.5 right-0.5 rounded bg-[#0B0D10]/90 px-1 text-[8px] font-bold text-[#C6FF00]">MP4</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold text-slate-100">{ex.name}</div>
                  <div className="mt-1 text-xs text-slate-400">
                    <span className="font-semibold text-[#C6FF00]">{ex.sets}</span> · {ex.equipment}
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-600" />
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Exercise Detail Modal */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#2E3745] bg-[#13171E] p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-slate-50">{detail.name}</h3>
              <button type="button" onClick={() => setDetail(null)} className="rounded-lg border border-[#222933] p-1.5 text-slate-400"><X className="h-4 w-4" /></button>
            </div>

            <div className="relative flex h-48 items-center justify-center rounded-2xl border border-[#2E3745] bg-[radial-gradient(circle_at_50%_40%,#1C2431,#0B0D10)]">
              <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#C6FF00]/40 bg-[#0B0D10]/85 px-2.5 py-1 text-[10.5px] font-bold text-[#C6FF00]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#C6FF00]" /> MP4 / Animation Preview
              </span>
              <MotionPreview anim={detail.anim} size="lg" paused={paused} slow={slow} />
              <button
                type="button"
                onClick={() => setSlow((s) => !s)}
                className={`absolute bottom-3 left-3 rounded-full border px-3 py-1 text-xs font-bold ${
                  slow ? 'border-[#38BDF8] text-[#38BDF8]' : 'border-[#2E3745] text-slate-300'
                } bg-[#0B0D10]/85`}
              >
                {slow ? '0.5× Slow' : '1× Speed'}
              </button>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full border border-[#2E3745] bg-[#0B0D10]/85 px-3 py-1 text-xs font-bold text-slate-100"
              >
                {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />} {paused ? 'Play' : 'Pause'}
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full border border-[#C6FF00]/35 bg-[#C6FF00]/15 px-3 py-1 text-xs font-bold text-[#C6FF00]">{detail.muscle}</span>
              {detail.secondary.map((s) => (
                <span key={s} className="rounded-full border border-[#222933] bg-[#0B0D10] px-3 py-1 text-xs font-semibold text-slate-300">{s}</span>
              ))}
              <span className="tabular rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/15 px-3 py-1 text-xs font-bold text-[#38BDF8]">{detail.sets} · {detail.rest} rest</span>
            </div>

            <div className="mt-4 rounded-2xl border border-[#C6FF00]/25 bg-gradient-to-br from-[#C6FF00]/10 to-[#38BDF8]/5 p-4">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#C6FF00]">How the muscle fibers work</div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{detail.fibers}</p>
            </div>

            <h4 className="mt-5 text-sm font-bold text-slate-100">Step-by-Step Form Cues</h4>
            <div className="mt-2.5 space-y-2">
              {detail.cues.map((c, idx) => (
                <div key={idx} className="flex items-start gap-3 text-sm text-slate-300">
                  <span className="tabular mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#C6FF00]/15 text-[11px] font-extrabold text-[#C6FF00]">{idx + 1}</span>
                  <span>{c}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                const parts = detail.sets.split('×').map((p) => p.trim());
                addExerciseToDay(selectedDayIdx, {
                  id: `ls-${Date.now()}`,
                  name: detail.name,
                  muscle: detail.muscle,
                  sets: parts[0] || '3',
                  reps: parts[1] || '10-12',
                  rest: detail.rest,
                  anim: detail.anim,
                });
                setDetail(null);
              }}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#C6FF00] py-3 text-sm font-extrabold text-[#0B0D10] hover:brightness-105"
            >
              <Plus className="h-4 w-4" /> Add to Schedule ({scheduleDays[selectedDayIdx]?.day})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
