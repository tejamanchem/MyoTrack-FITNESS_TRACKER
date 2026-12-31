import { useState } from 'react';
import { ImagePlus, Pause, Play, Plus, Utensils, X } from 'lucide-react';
import { RichExercise } from '../data/richLibrary';
import { MotionPreview } from './Visuals';

interface Props {
  exercise: RichExercise;
  scheduleDayLabel?: string;
  onAddToSchedule?: () => void;
  onClose: () => void;
}

export function ExerciseDetailModal({ exercise, scheduleDayLabel, onAddToSchedule, onClose }: Props) {
  const [viewMode, setViewMode] = useState<'photo' | 'motion'>(exercise.image ? 'photo' : 'motion');
  const [customUrl, setCustomUrl] = useState<string>(() => localStorage.getItem(`mt_ref_${exercise.id}`) ?? '');
  const [urlInputOpen, setUrlInputOpen] = useState(false);
  const [draftUrl, setDraftUrl] = useState(customUrl);
  const [paused, setPaused] = useState(false);
  const [slow, setSlow] = useState(false);

  const displayImg = customUrl || exercise.image;

  const saveCustomRef = () => {
    const clean = draftUrl.trim();
    setCustomUrl(clean);
    if (clean) localStorage.setItem(`mt_ref_${exercise.id}`, clean);
    else localStorage.removeItem(`mt_ref_${exercise.id}`);
    setUrlInputOpen(false);
    setViewMode('photo');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#2E3745] bg-[#13171E] p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#C6FF00]/15 px-2.5 py-0.5 text-[10.5px] font-bold text-[#C6FF00]">{exercise.muscle}</span>
              <span className="rounded-full bg-[#1A2029] px-2.5 py-0.5 text-[10.5px] font-semibold text-slate-300">{exercise.equipment}</span>
              <span className="rounded-full bg-[#1A2029] px-2.5 py-0.5 text-[10.5px] font-semibold text-slate-400">{exercise.difficulty}</span>
            </div>
            <h3 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-50">{exercise.name}</h3>
          </div>
          <button type="button" onClick={onClose} className="rounded-xl border border-[#222933] p-2 text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Visual Frame: Realistic Photo/GIF OR Looping Motion Preview */}
        <div className="relative overflow-hidden rounded-2xl border border-[#2E3745] bg-[#0B0D10]">
          <div className="absolute left-3 top-3 z-10 flex gap-1.5">
            <button
              type="button"
              onClick={() => setViewMode('photo')}
              className={`rounded-full px-3 py-1 text-[10.5px] font-bold backdrop-blur ${viewMode === 'photo' ? 'bg-[#C6FF00] text-[#0B0D10]' : 'border border-[#2E3745] bg-[#0B0D10]/80 text-slate-200'}`}
            >
              Realistic View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('motion')}
              className={`rounded-full px-3 py-1 text-[10.5px] font-bold backdrop-blur ${viewMode === 'motion' ? 'bg-[#C6FF00] text-[#0B0D10]' : 'border border-[#2E3745] bg-[#0B0D10]/80 text-slate-200'}`}
            >
              Loop Animation
            </button>
          </div>

          <button
            type="button"
            onClick={() => setUrlInputOpen((v) => !v)}
            className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full border border-[#2E3745] bg-[#0B0D10]/85 px-2.5 py-1 text-[10.5px] font-bold text-[#38BDF8] backdrop-blur hover:border-[#38BDF8]"
          >
            <ImagePlus className="h-3.5 w-3.5" /> Add Ref GIF/Image
          </button>

          {viewMode === 'photo' && displayImg ? (
            <img src={displayImg} alt={exercise.name} className="h-64 w-full object-cover object-center sm:h-72" />
          ) : (
            <div className="relative flex h-64 items-center justify-center bg-[radial-gradient(circle_at_50%_40%,#1C2431,#0B0D10)] sm:h-72">
              <MotionPreview anim={exercise.anim} size="lg" paused={paused} slow={slow} />
              <div className="absolute bottom-3 left-3 flex gap-2">
                <button type="button" onClick={() => setSlow((s) => !s)} className="rounded-full border border-[#2E3745] bg-[#0B0D10]/85 px-3 py-1 text-xs font-bold text-[#38BDF8]">
                  {slow ? '0.5× Slow' : '1× Speed'}
                </button>
                <button type="button" onClick={() => setPaused((p) => !p)} className="inline-flex items-center gap-1 rounded-full border border-[#2E3745] bg-[#0B0D10]/85 px-3 py-1 text-xs font-bold text-slate-100">
                  {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />} {paused ? 'Play' : 'Pause'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Custom Reference GIF / Image URL input */}
        {urlInputOpen && (
          <div className="mt-3 flex gap-2 rounded-xl border border-[#38BDF8]/30 bg-[#0B0D10] p-2.5">
            <input
              value={draftUrl}
              onChange={(e) => setDraftUrl(e.target.value)}
              placeholder="Paste any custom GIF or Image URL for this exercise..."
              className="flex-1 bg-transparent px-2 text-xs text-slate-100 outline-none"
            />
            <button type="button" onClick={saveCustomRef} className="rounded-lg bg-[#38BDF8] px-3 py-1.5 text-xs font-bold text-[#0B0D10]">Save Ref</button>
          </div>
        )}

        {/* Description & Targeted Muscles */}
        <p className="mt-4 text-sm leading-relaxed text-slate-200">{exercise.description}</p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#222933] bg-[#0B0D10] p-3.5">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">Muscles Targeted</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="rounded-full bg-[#C6FF00]/15 px-2.5 py-0.5 text-xs font-bold text-[#C6FF00]">{exercise.muscle}</span>
              {exercise.secondary.map((s) => (
                <span key={s} className="rounded-full border border-[#222933] bg-[#14181F] px-2.5 py-0.5 text-xs font-semibold text-slate-300">{s}</span>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-[#222933] bg-[#0B0D10] p-3.5">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">Recommended Volume</div>
            <div className="tabular mt-1.5 text-lg font-extrabold text-[#38BDF8]">{exercise.sets} <span className="text-xs font-semibold text-slate-400">· {exercise.rest} rest</span></div>
          </div>
        </div>

        {/* How Muscle Fibers Work */}
        <div className="mt-4 rounded-2xl border border-[#C6FF00]/25 bg-gradient-to-br from-[#C6FF00]/10 to-[#38BDF8]/5 p-4">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#C6FF00]">How the Muscle Fibers Work</div>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{exercise.fibers}</p>
        </div>

        {/* Best Foods for This Exercise */}
        <div className="mt-4 rounded-2xl border border-[#F59E0B]/30 bg-[#F59E0B]/5 p-4">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#F59E0B]">
            <Utensils className="h-3.5 w-3.5" /> Best Foods for This Exercise
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {exercise.bestFoods.map((bf) => (
              <div key={bf.food} className="rounded-xl border border-[#222933] bg-[#0B0D10] p-3">
                <div className="text-xs font-bold text-[#F59E0B]">{bf.food}</div>
                <div className="mt-0.5 text-[11.5px] leading-snug text-slate-400">{bf.reason}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Form Cues */}
        <h4 className="mt-5 text-sm font-bold text-slate-100">Step-by-Step Form Cues</h4>
        <div className="mt-2.5 space-y-2">
          {exercise.cues.map((c, idx) => (
            <div key={idx} className="flex items-start gap-3 text-sm text-slate-300">
              <span className="tabular mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#C6FF00]/15 text-[11px] font-extrabold text-[#C6FF00]">{idx + 1}</span>
              <span>{c}</span>
            </div>
          ))}
        </div>

        {onAddToSchedule && (
          <button
            type="button"
            onClick={onAddToSchedule}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#C6FF00] py-3 text-sm font-extrabold text-[#0B0D10] hover:brightness-105"
          >
            <Plus className="h-4 w-4" /> Add to Schedule {scheduleDayLabel ? `(${scheduleDayLabel})` : ''}
          </button>
        )}
      </div>
    </div>
  );
}
