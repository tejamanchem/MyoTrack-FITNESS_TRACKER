import { useState } from 'react';
import { ChevronRight, Sparkles } from 'lucide-react';
import { ExerciseDetailModal } from '../components/ExerciseDetailModal';
import { MotionPreview, MuscleDiagram } from '../components/Visuals';
import { CHEST_SUB_GUIDES, RICH_EXERCISES, RichExercise } from '../data/richLibrary';
import { MUSCLES } from '../data/seed';
import { useAppStore } from '../store/useAppStore';

export function LearnPage() {
  const { selectedDayIdx, scheduleDays, addExerciseToDay } = useAppStore();
  const [selectedMuscle, setSelectedMuscle] = useState('Chest');
  const [selectedSub, setSelectedSub] = useState<string | null>(null);
  const [side, setSide] = useState<'front' | 'back'>('front');
  const [visualMode, setVisualMode] = useState<'realistic' | 'interactive'>('realistic');
  const [detail, setDetail] = useState<RichExercise | null>(null);

  const info = MUSCLES.find((m) => m.id === selectedMuscle) ?? MUSCLES[0];
  const filtered = RICH_EXERCISES.filter(
    (e) => e.muscle === selectedMuscle && (!selectedSub || e.subMuscle === selectedSub),
  );
  const activeChestGuide = selectedMuscle === 'Chest' && selectedSub
    ? CHEST_SUB_GUIDES.find((g) => g.id === selectedSub)
    : null;

  const pickMuscle = (m: string) => {
    setSelectedMuscle(m);
    setSelectedSub(null);
    const found = MUSCLES.find((x) => x.id === m);
    if (found) setSide(found.defaultSide);
    setVisualMode(m === 'Chest' ? 'realistic' : 'interactive');
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-400">Realistic Anatomy, Fiber Mechanics &amp; Exercise Nutrition</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-50">Learn</h1>
        </div>
        <span className="rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/15 px-3 py-1 text-xs font-bold text-[#38BDF8]">
          {filtered.length} detailed guides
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

      {/* Chest quick sub-region selector pills */}
      {selectedMuscle === 'Chest' && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedSub(null)}
            className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
              !selectedSub ? 'border-[#C6FF00] bg-[#C6FF00]/15 text-[#C6FF00]' : 'border-[#222933] bg-[#14181F] text-slate-300'
            }`}
          >
            All Chest (12)
          </button>
          {CHEST_SUB_GUIDES.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedSub(g.id)}
              className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                selectedSub === g.id
                  ? 'border-[#C6FF00] bg-[#C6FF00]/15 text-[#C6FF00]'
                  : 'border-[#222933] bg-[#14181F] text-slate-300 hover:border-[#344052]'
              }`}
            >
              {g.title.split(' (')[0]} (4)
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Realistic Anatomy / Interactive SVG Panel */}
        <section className="rounded-2xl border border-[#222933] bg-[#14181F] p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-slate-50">{info.name} Anatomy</h2>
              <p className="text-xs text-slate-400">
                {selectedMuscle === 'Chest' ? 'Realistic upper / mid / lower fiber map' : 'Tap muscle regions'}
              </p>
            </div>
            {selectedMuscle === 'Chest' ? (
              <div className="flex rounded-lg border border-[#222933] bg-[#0B0D10] p-1">
                {(['realistic', 'interactive'] as const).map((vm) => (
                  <button
                    key={vm}
                    type="button"
                    onClick={() => setVisualMode(vm)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-bold capitalize ${
                      visualMode === vm ? 'bg-[#C6FF00] text-[#0B0D10]' : 'text-slate-400'
                    }`}
                  >
                    {vm}
                  </button>
                ))}
              </div>
            ) : (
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
            )}
          </div>

          {selectedMuscle === 'Chest' && visualMode === 'realistic' ? (
            <div className="overflow-hidden rounded-2xl border border-[#2E3745] bg-[#0B0D10]">
              <img src="/images/chest-anatomy.jpg" alt="Realistic Male Chest Anatomy — Upper, Middle & Lower Pecs" className="w-full object-cover" />
            </div>
          ) : (
            <div className="flex items-center justify-center rounded-2xl border border-[#222933] bg-[#0B0D10] p-3">
              <MuscleDiagram side={side} selected={selectedMuscle} onSelect={pickMuscle} />
            </div>
          )}

          {/* Sub-Region Deep Dive Cards (for Chest) */}
          {selectedMuscle === 'Chest' && (
            <div className="mt-4 space-y-2.5">
              {(activeChestGuide ? [activeChestGuide] : CHEST_SUB_GUIDES).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedSub(selectedSub === g.id ? null : g.id)}
                  className={`w-full rounded-xl border p-3.5 text-left transition ${
                    selectedSub === g.id ? 'border-[#C6FF00]/50 bg-[#C6FF00]/5' : 'border-[#222933] bg-[#0B0D10] hover:border-[#344052]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-extrabold" style={{ color: g.accent }}>
                    <Sparkles className="h-3.5 w-3.5" /> {g.title}
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-slate-300"><b>Anatomy:</b> {g.anatomy}</p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-slate-300"><b>Fiber Angle:</b> {g.fiberDirection}</p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[#38BDF8]"><b>Best Angles:</b> {g.bestAngles}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-rose-300/90"><b>Avoid:</b> {g.commonMistake}</p>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Detailed Exercise Cards Grid */}
        <section className="space-y-3 lg:col-span-7">
          <h3 className="text-base font-bold text-slate-100">
            {activeChestGuide ? `${activeChestGuide.title} Exercises` : `${info.name} Exercises`}
          </h3>
          <div className="grid gap-3.5 sm:grid-cols-2">
            {filtered.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => setDetail(ex)}
                className="group overflow-hidden rounded-2xl border border-[#222933] bg-[#14181F] text-left transition hover:border-[#C6FF00]/50"
              >
                <div className="relative h-36 w-full overflow-hidden bg-[#0B0D10]">
                  {ex.image ? (
                    <img src={ex.image} alt={ex.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                  ) : (
                    <div className="flex h-full items-center justify-center"><MotionPreview anim={ex.anim} size="lg" /></div>
                  )}
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-[#0B0D10]/85 px-2.5 py-0.5 text-[10px] font-bold text-[#C6FF00] backdrop-blur">
                    {ex.subMuscle === 'upper-pec' ? 'Upper Chest' : ex.subMuscle === 'mid-pec' ? 'Middle Chest' : ex.subMuscle === 'lower-pec' ? 'Lower Chest' : ex.muscle}
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-extrabold text-slate-50">{ex.name}</div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">{ex.description}</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="tabular font-bold text-[#C6FF00]">{ex.sets}</span>
                    <span className="text-slate-500">· {ex.equipment}</span>
                    {ex.bestFoods[0] && (
                      <span className="truncate rounded-full bg-[#F59E0B]/10 px-2 py-0.5 text-[10px] font-semibold text-[#F59E0B]">
                        {ex.bestFoods[0].food}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {detail && (
        <ExerciseDetailModal
          exercise={detail}
          scheduleDayLabel={scheduleDays[selectedDayIdx]?.day}
          onAddToSchedule={() => {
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
          onClose={() => setDetail(null)}
        />
      )}
    </div>
  );
}
