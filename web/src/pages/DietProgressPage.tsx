import { ChangeEvent, useMemo, useState } from 'react';
import { Camera, Lock, Plus, Search, Trash2, TrendingDown, X } from 'lucide-react';
import { BeforeAfterSlider, WeightTrendChart } from '../components/Visuals';
import { FOODS } from '../data/seed';
import { useAppStore } from '../store/useAppStore';
import { FoodRecord, FoodState, Goal, MealSlot, PoseTag } from '../types';

const MEAL_SLOTS: MealSlot[] = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

export function DietProgressPage() {
  const {
    dietSubTab,
    setTab,
    user,
    calorieTarget,
    proteinTarget,
    carbsTarget,
    fatTarget,
    meals,
    customFoods,
    weightUnit,
    weights,
    photos,
    addMealItem,
    removeMealItem,
    addCustomFood,
    setGoal,
    applyMacroTargets,
    setWeightUnit,
    logTodayWeight,
    addProgressPhoto,
  } = useAppStore();

  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<FoodRecord | null>(null);
  const [foodState, setFoodState] = useState<FoodState>('cooked');
  const [grams, setGrams] = useState(150);
  const [slot, setSlot] = useState<MealSlot>('Lunch');

  const [customOpen, setCustomOpen] = useState(false);
  const [cfName, setCfName] = useState('');
  const [cfKcal, setCfKcal] = useState('140');
  const [cfP, setCfP] = useState('8');
  const [cfC, setCfC] = useState('22');
  const [cfF, setCfF] = useState('2');

  const [weightInp, setWeightInp] = useState(String(weights[weights.length - 1].kg));
  const [poseTag, setPoseTag] = useState<PoseTag>('Front');

  const allFoods = useMemo(() => [...customFoods, ...FOODS], [customFoods]);
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allFoods.filter((f) => f.name.toLowerCase().includes(q) || f.cat.toLowerCase().includes(q));
  }, [allFoods, query]);

  const totals = useMemo(() => {
    let kcal = 0, p = 0, c = 0, f = 0, fib = 0;
    Object.values(meals).flat().forEach((m) => {
      kcal += m.kcal; p += m.p; c += m.c; f += m.f; fib += m.fib;
    });
    return { kcal: Math.round(kcal), p: Math.round(p), c: Math.round(c), f: Math.round(f), fib: Math.round(fib) };
  }, [meals]);

  const suggestion = useMemo(() => {
    const w = user.weightKg;
    if (user.goal === 'Cut') return { kcal: Math.round(w * 29.5), p: Math.round(w * 2.2), c: Math.round(w * 3.0), f: Math.round(w * 0.9) };
    if (user.goal === 'Bulk') return { kcal: Math.round(w * 36.5), p: Math.round(w * 2.0), c: Math.round(w * 4.7), f: Math.round(w * 1.0) };
    return { kcal: Math.round(w * 33.0), p: Math.round(w * 2.0), c: Math.round(w * 3.8), f: Math.round(w * 0.95) };
  }, [user.goal, user.weightKg]);

  const scaled = picked
    ? {
        kcal: Math.round((picked[foodState].kcal * grams) / 100),
        p: Number(((picked[foodState].p * grams) / 100).toFixed(1)),
        c: Number(((picked[foodState].c * grams) / 100).toFixed(1)),
        f: Number(((picked[foodState].f * grams) / 100).toFixed(1)),
        fib: Number(((picked[foodState].fib * grams) / 100).toFixed(1)),
      }
    : null;

  const mult = weightUnit === 'lb' ? 2.20462 : 1;
  const currW = weights[weights.length - 1].kg * mult;
  const prevW = weights[Math.max(0, weights.length - 8)].kg * mult;
  const diffStr = `${(currW - prevW) <= 0 ? '' : '+'}${(currW - prevW).toFixed(1)} ${weightUnit}`;
  const latestUpload = [...photos].reverse().find((p) => p.dataUrl)?.dataUrl;

  const handlePhotoFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      addProgressPhoto({
        id: `ph-${Date.now()}`,
        label: `Check-In #${photos.length + 1}`,
        date: 'Today',
        pose: poseTag,
        weight: `${currW.toFixed(1)} ${weightUnit}`,
        note: 'Encrypted local upload',
        dataUrl: String(reader.result),
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-400">
            {dietSubTab === 'nutrition' ? 'Daily Fuel & Macro Calculator' : 'Body Trend & Encrypted Check-Ins'}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-50">Diet &amp; Progress</h1>
        </div>
        <div className="flex rounded-xl border border-[#222933] bg-[#14181F] p-1">
          {(['nutrition', 'progress'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab('diet', t)}
              className={`rounded-lg px-4 py-2 text-xs font-bold capitalize transition ${
                dietSubTab === t ? 'bg-[#C6FF00] text-[#0B0D10]' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      {dietSubTab === 'nutrition' ? (
        <div className="grid gap-5 xl:grid-cols-12">
          <div className="space-y-5 xl:col-span-7">
            {/* Summary Card */}
            <section className="rounded-2xl border border-[#222933] bg-[#14181F] p-5">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-xs text-slate-400">Calories Consumed</p>
                  <div className="tabular mt-1 text-4xl font-extrabold text-[#F59E0B]">{totals.kcal.toLocaleString()}</div>
                  <p className="tabular text-xs text-slate-400">of {calorieTarget.toLocaleString()} kcal target · Fiber {totals.fib}g</p>
                </div>
                <span className="tabular rounded-full border border-[#F59E0B]/35 bg-[#F59E0B]/15 px-3 py-1 text-xs font-bold text-[#F59E0B]">
                  {Math.max(0, calorieTarget - totals.kcal).toLocaleString()} kcal left
                </span>
              </div>
              <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#0B0D10]">
                <div className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] to-amber-300 transition-all" style={{ width: `${Math.min(100, (totals.kcal / Math.max(1, calorieTarget)) * 100)}%` }} />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-4">
                {[
                  { label: 'Protein', val: totals.p, goal: proteinTarget, color: '#C6FF00' },
                  { label: 'Carbs', val: totals.c, goal: carbsTarget, color: '#38BDF8' },
                  { label: 'Fat', val: totals.f, goal: fatTarget, color: '#FB7185' },
                ].map((m) => (
                  <div key={m.label}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-slate-400">{m.label}</span>
                      <span className="tabular font-bold" style={{ color: m.color }}>{m.val}g</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#0B0D10]">
                      <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, (m.val / Math.max(1, m.goal)) * 100)}%`, backgroundColor: m.color }} />
                    </div>
                    <div className="tabular mt-1 text-[10.5px] text-slate-500">Goal {m.goal}g</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Food Search */}
            <section className="rounded-2xl border border-[#222933] bg-[#14181F] p-5">
              <div className="flex items-center gap-2 rounded-xl border border-[#2E3745] bg-[#0B0D10] px-3.5 py-2.5 focus-within:border-[#C6FF00]">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search food (e.g., Rice, Paneer, Chicken Breast, Eggs)"
                  className="flex-1 bg-transparent text-sm text-slate-50 outline-none placeholder:text-slate-500"
                />
                {query && <button type="button" onClick={() => setQuery('')}><X className="h-4 w-4 text-slate-500" /></button>}
              </div>

              {matches.length > 0 ? (
                <div className="mt-3 max-h-60 overflow-y-auto rounded-xl border border-[#222933] bg-[#0B0D10]">
                  {matches.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => { setPicked(f); setFoodState('cooked'); setGrams(150); }}
                      className="flex w-full items-center justify-between border-b border-[#222933] px-4 py-2.5 text-left last:border-none hover:bg-[#1A2029]"
                    >
                      <div>
                        <div className="text-sm font-bold">{f.name}</div>
                        <div className="text-xs text-slate-500">{f.cat} · Raw / Cooked</div>
                      </div>
                      <span className="tabular text-xs font-bold text-[#F59E0B]">{f.cooked.kcal} kcal / 100g</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {['Rice', 'Paneer', 'Chicken Breast', 'Eggs'].map((n) => {
                      const f = allFoods.find((x) => x.name === n);
                      return f ? (
                        <button key={n} type="button" onClick={() => { setPicked(f); setFoodState('cooked'); setGrams(150); }} className="rounded-full border border-[#222933] bg-[#0B0D10] px-3 py-1 text-xs font-semibold text-slate-300 hover:border-[#C6FF00]">
                          {n}
                        </button>
                      ) : null;
                    })}
                  </div>
                  <button type="button" onClick={() => setCustomOpen(true)} className="inline-flex items-center gap-1 text-xs font-bold text-[#38BDF8] hover:underline">
                    <Plus className="h-3.5 w-3.5" /> Custom Food
                  </button>
                </div>
              )}
            </section>

            {/* Daily Plan Suggestion */}
            <section className="rounded-2xl border border-[#F59E0B]/30 bg-gradient-to-br from-[#171D26] to-[#12161D] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold">Daily Plan Suggestion</h3>
                  <p className="text-xs text-slate-400">Based on {user.weightKg.toFixed(1)} kg body weight</p>
                </div>
                <div className="flex rounded-lg border border-[#222933] bg-[#0B0D10] p-1">
                  {(['Cut', 'Maintain', 'Bulk'] as Goal[]).map((g) => (
                    <button key={g} type="button" onClick={() => setGoal(g)} className={`rounded px-2.5 py-1 text-xs font-bold ${user.goal === g ? 'bg-[#C6FF00] text-[#0B0D10]' : 'text-slate-400'}`}>
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                <div className="rounded-xl border border-[#222933] bg-[#0B0D10] py-2.5"><div className="tabular font-extrabold text-[#F59E0B]">{suggestion.kcal}</div><div className="text-[10px] text-slate-500">kcal</div></div>
                <div className="rounded-xl border border-[#222933] bg-[#0B0D10] py-2.5"><div className="tabular font-extrabold text-[#C6FF00]">{suggestion.p}g</div><div className="text-[10px] text-slate-500">Protein</div></div>
                <div className="rounded-xl border border-[#222933] bg-[#0B0D10] py-2.5"><div className="tabular font-extrabold text-[#38BDF8]">{suggestion.c}g</div><div className="text-[10px] text-slate-500">Carbs</div></div>
                <div className="rounded-xl border border-[#222933] bg-[#0B0D10] py-2.5"><div className="tabular font-extrabold text-rose-400">{suggestion.f}g</div><div className="text-[10px] text-slate-500">Fat</div></div>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-[11px] text-slate-500">Wellness estimate — adjust anytime</span>
                <button type="button" onClick={() => applyMacroTargets(suggestion.kcal, suggestion.p, suggestion.c, suggestion.f)} className="rounded-lg border border-[#2E3745] bg-[#1A2029] px-3 py-1.5 text-xs font-bold text-slate-100 hover:border-[#C6FF00]">
                  Apply Target
                </button>
              </div>
            </section>
          </div>

          {/* Meal Sections */}
          <div className="space-y-3 xl:col-span-5">
            {MEAL_SLOTS.map((ms) => {
              const items = meals[ms];
              const mKcal = items.reduce((s, it) => s + it.kcal, 0);
              return (
                <div key={ms} className="rounded-2xl border border-[#222933] bg-[#14181F] p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-100">{ms}</h3>
                      <span className="tabular rounded-full bg-[#0B0D10] px-2.5 py-0.5 text-[11px] font-semibold text-[#F59E0B]">{mKcal} kcal</span>
                    </div>
                    <button type="button" onClick={() => { setSlot(ms); setPicked(allFoods[0]); }} className="rounded-lg border border-[#222933] bg-[#0B0D10] p-1 text-[#C6FF00]"><Plus className="h-3.5 w-3.5" /></button>
                  </div>
                  {items.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500">No items logged yet.</p>
                  ) : (
                    <div className="mt-2 divide-y divide-[#222933]">
                      {items.map((it) => (
                        <div key={it.id} className="flex items-center justify-between py-2">
                          <div>
                            <div className="text-xs font-semibold text-slate-100">{it.name} <span className="text-slate-500">· {it.grams}g {it.state}</span></div>
                            <div className="tabular text-[11px] text-slate-500">P {Math.round(it.p)}g · C {Math.round(it.c)}g · F {Math.round(it.f)}g</div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="tabular text-xs font-bold text-[#F59E0B]">{it.kcal}</span>
                            <button type="button" onClick={() => removeMealItem(ms, it.id)} className="text-slate-500 hover:text-rose-400"><Trash2 className="h-3.5 w-3.5" /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-12">
          {/* Weight Check-In & Chart */}
          <section className="rounded-2xl border border-[#222933] bg-[#14181F] p-5 xl:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-400">Daily Weight Check-In</p>
                <div className="mt-1 flex items-center gap-3">
                  <span className="tabular text-3xl font-extrabold">{currW.toFixed(1)} {weightUnit}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-400">
                    <TrendingDown className="h-3 w-3" /> {diffStr} vs last week
                  </span>
                </div>
              </div>
              <div className="flex rounded-lg border border-[#222933] bg-[#0B0D10] p-1">
                {(['kg', 'lb'] as const).map((u) => (
                  <button key={u} type="button" onClick={() => setWeightUnit(u)} className={`rounded px-3 py-1 text-xs font-bold ${weightUnit === u ? 'bg-[#C6FF00] text-[#0B0D10]' : 'text-slate-400'}`}>{u}</button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <input
                type="number"
                step="0.1"
                value={weightInp}
                onChange={(e) => setWeightInp(e.target.value)}
                className="tabular flex-1 rounded-xl border border-[#2E3745] bg-[#0B0D10] px-3.5 py-2.5 text-sm outline-none focus:border-[#C6FF00]"
              />
              <button
                type="button"
                onClick={() => { const v = parseFloat(weightInp); if (v > 20) logTodayWeight(v); }}
                className="rounded-xl bg-[#C6FF00] px-5 py-2.5 text-sm font-extrabold text-[#0B0D10]"
              >
                + Log Today
              </button>
            </div>

            <div className="mt-5">
              <WeightTrendChart points={weights} unit={weightUnit} />
            </div>
          </section>

          {/* Private Progress Photos */}
          <section className="rounded-2xl border border-[#222933] bg-[#14181F] p-5 xl:col-span-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold">Progress Photos</h3>
                <p className="text-xs text-slate-400">Drag slider · Week 1 vs Week 4</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10.5px] font-bold text-emerald-400">
                <Lock className="h-3 w-3" /> Encrypted &amp; Private
              </span>
            </div>

            <BeforeAfterSlider afterUrl={latestUpload} />

            <div className="mt-3 grid grid-cols-3 gap-2">
              {photos.slice(-3).map((p) => (
                <div key={p.id} className="rounded-xl border border-[#222933] bg-[#0B0D10] p-2 text-center">
                  {p.dataUrl && <img src={p.dataUrl} alt={p.label} className="mb-1.5 h-14 w-full rounded-lg object-cover" />}
                  <div className="text-xs font-bold">{p.label}</div>
                  <div className="text-[10px] text-slate-500">{p.pose} · {p.date}</div>
                  <div className="tabular text-[11px] font-bold text-[#C6FF00]">{p.weight}</div>
                </div>
              ))}
            </div>

            <div className="mt-3 flex gap-2">
              {(['Front', 'Side', 'Back'] as PoseTag[]).map((t) => (
                <button key={t} type="button" onClick={() => setPoseTag(t)} className={`flex-1 rounded-lg border py-1.5 text-xs font-bold ${poseTag === t ? 'border-[#C6FF00]/40 bg-[#C6FF00]/15 text-[#C6FF00]' : 'border-[#222933] bg-[#0B0D10] text-slate-400'}`}>{t}</button>
              ))}
            </div>

            <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#2E3745] bg-[#1A2029] py-2.5 text-xs font-bold text-slate-100 hover:border-[#C6FF00]">
              <Camera className="h-4 w-4 text-[#C6FF00]" /> + Add Check-In Photo
              <input type="file" accept="image/*" onChange={handlePhotoFile} className="hidden" />
            </label>
          </section>
        </div>
      )}

      {/* Macro Calculator Modal */}
      {picked && scaled && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-[#2E3745] bg-[#13171E] p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-extrabold">{picked.name}</h3>
                <p className="text-xs text-slate-400">{picked.cat} · {grams}g {foodState}</p>
              </div>
              <button type="button" onClick={() => setPicked(null)} className="rounded-lg border border-[#222933] p-1.5 text-slate-400"><X className="h-4 w-4" /></button>
            </div>

            <div className="mb-4 flex rounded-xl border border-[#222933] bg-[#0B0D10] p-1">
              {(['raw', 'cooked'] as FoodState[]).map((st) => (
                <button key={st} type="button" onClick={() => setFoodState(st)} className={`flex-1 rounded-lg py-2 text-xs font-bold capitalize ${foodState === st ? 'bg-[#C6FF00] text-[#0B0D10]' : 'text-slate-400'}`}>{st}</button>
              ))}
            </div>

            <div className="mb-4 rounded-2xl border border-[#222933] bg-[#0B0D10] p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Serving Weight</span>
                <span className="tabular text-xl font-extrabold text-[#C6FF00]">{grams} g</span>
              </div>
              <input type="range" min={10} max={400} step={5} value={grams} onChange={(e) => setGrams(Number(e.target.value))} className="mt-slider w-full" />
              <div className="mt-3 grid grid-cols-4 gap-2">
                {[50, 100, 150, 200].map((g) => (
                  <button key={g} type="button" onClick={() => setGrams(g)} className={`tabular rounded-full border py-1.5 text-xs font-bold ${grams === g ? 'border-[#C6FF00]/40 bg-[#C6FF00]/15 text-[#C6FF00]' : 'border-[#222933] text-slate-400'}`}>{g}g</button>
                ))}
              </div>
            </div>

            <div className="mb-4 grid grid-cols-5 gap-1.5 text-center">
              <div className="rounded-xl border border-[#222933] bg-[#0B0D10] py-2"><div className="tabular text-sm font-extrabold text-[#F59E0B]">{scaled.kcal}</div><div className="text-[9.5px] text-slate-500">kcal</div></div>
              <div className="rounded-xl border border-[#222933] bg-[#0B0D10] py-2"><div className="tabular text-sm font-extrabold text-[#C6FF00]">{scaled.p}</div><div className="text-[9.5px] text-slate-500">Prot</div></div>
              <div className="rounded-xl border border-[#222933] bg-[#0B0D10] py-2"><div className="tabular text-sm font-extrabold text-[#38BDF8]">{scaled.c}</div><div className="text-[9.5px] text-slate-500">Carb</div></div>
              <div className="rounded-xl border border-[#222933] bg-[#0B0D10] py-2"><div className="tabular text-sm font-extrabold text-rose-400">{scaled.f}</div><div className="text-[9.5px] text-slate-500">Fat</div></div>
              <div className="rounded-xl border border-[#222933] bg-[#0B0D10] py-2"><div className="tabular text-sm font-extrabold text-emerald-400">{scaled.fib}</div><div className="text-[9.5px] text-slate-500">Fiber</div></div>
            </div>

            <div className="mb-4 grid grid-cols-4 gap-1.5">
              {MEAL_SLOTS.map((m) => (
                <button key={m} type="button" onClick={() => setSlot(m)} className={`rounded-lg border py-1.5 text-[11px] font-bold ${slot === m ? 'border-[#C6FF00] bg-[#C6FF00] text-[#0B0D10]' : 'border-[#222933] bg-[#0B0D10] text-slate-400'}`}>{m}</button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                addMealItem(slot, { id: `ml-${Date.now()}`, name: picked.name, state: foodState === 'raw' ? 'Raw' : 'Cooked', grams, ...scaled });
                setPicked(null);
                setQuery('');
              }}
              className="w-full rounded-xl bg-[#C6FF00] py-3 text-sm font-extrabold text-[#0B0D10]"
            >
              Add to Today's Log
            </button>
          </div>
        </div>
      )}

      {/* Custom Food Modal */}
      {customOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md space-y-3 rounded-3xl border border-[#2E3745] bg-[#13171E] p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">Create Custom Food</h3>
              <button type="button" onClick={() => setCustomOpen(false)} className="rounded-lg border border-[#222933] p-1.5 text-slate-400"><X className="h-4 w-4" /></button>
            </div>
            <input value={cfName} onChange={(e) => setCfName(e.target.value)} placeholder="Food name (per 100g)" className="w-full rounded-xl border border-[#2E3745] bg-[#0B0D10] px-3.5 py-2.5 text-sm" />
            <div className="grid grid-cols-4 gap-2">
              <input value={cfKcal} onChange={(e) => setCfKcal(e.target.value)} placeholder="kcal" className="tabular rounded-xl border border-[#222933] bg-[#0B0D10] px-2.5 py-2 text-sm" />
              <input value={cfP} onChange={(e) => setCfP(e.target.value)} placeholder="P" className="tabular rounded-xl border border-[#222933] bg-[#0B0D10] px-2.5 py-2 text-sm" />
              <input value={cfC} onChange={(e) => setCfC(e.target.value)} placeholder="C" className="tabular rounded-xl border border-[#222933] bg-[#0B0D10] px-2.5 py-2 text-sm" />
              <input value={cfF} onChange={(e) => setCfF(e.target.value)} placeholder="F" className="tabular rounded-xl border border-[#222933] bg-[#0B0D10] px-2.5 py-2 text-sm" />
            </div>
            <button
              type="button"
              onClick={() => {
                if (!cfName.trim()) return;
                const vals = { kcal: Number(cfKcal) || 0, p: Number(cfP) || 0, c: Number(cfC) || 0, f: Number(cfF) || 0, fib: 0 };
                const rec: FoodRecord = { id: `cf-${Date.now()}`, name: cfName.trim(), cat: 'Custom', raw: vals, cooked: vals };
                addCustomFood(rec);
                setCustomOpen(false);
                setCfName('');
                setPicked(rec);
              }}
              className="w-full rounded-xl bg-[#C6FF00] py-3 text-sm font-extrabold text-[#0B0D10]"
            >
              Save &amp; Calculate
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
