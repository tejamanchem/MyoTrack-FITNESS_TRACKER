import React, { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { AnimKey, WeightPoint, WeightUnit } from '../types';

export function KpiRing({
  label,
  value,
  goal,
  unit,
  color,
  decimals = 0,
  onClick,
}: {
  label: string;
  value: number;
  goal: number;
  unit: string;
  color: string;
  decimals?: number;
  onClick?: () => void;
}) {
  const size = 96;
  const stroke = 7.5;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, Math.max(0, value / Math.max(1, goal)));
  const offset = c * (1 - pct);
  const disp = decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col items-center gap-2 rounded-2xl border border-[#222933] bg-[#14181F] p-4 transition hover:border-[#344052] active:scale-[0.98]"
      title={`Click to log quick progress for ${label}`}
    >
      <div className="relative flex h-24 w-24 items-center justify-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1E2530" strokeWidth={stroke} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            className="transition-all duration-500"
            style={{ filter: `drop-shadow(0 0 8px ${color}44)` }}
          />
        </svg>
        <div className="absolute flex flex-col items-center leading-tight">
          <span className="tabular text-xl font-extrabold text-slate-50">{disp}</span>
          <span className="text-[10px] font-semibold text-slate-400">{unit}</span>
        </div>
      </div>
      <div className="text-center">
        <div className="text-sm font-bold text-slate-200">{label}</div>
        <div className="tabular text-xs text-slate-500">
          {disp} / {goal} {unit}
        </div>
      </div>
    </button>
  );
}

export function WeeklyBarChart({
  weekly,
}: {
  weekly: Array<{ day: string; distance: number; calories: number; workout: string }>;
}) {
  const [mode, setMode] = useState<'distance' | 'calories'>('distance');
  const [selected, setSelected] = useState(3);
  const vals = weekly.map((d) => (mode === 'distance' ? d.distance : d.calories));
  const max = Math.max(...vals, 1) * 1.18;
  const accent = mode === 'distance' ? '#38BDF8' : '#F59E0B';
  const sel = weekly[selected] ?? weekly[0];

  return (
    <div className="rounded-2xl border border-[#222933] bg-[#14181F] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-50">Weekly Activity</h3>
          <p className="text-xs text-slate-400">Mon–Sun overview · click any bar</p>
        </div>
        <div className="flex rounded-xl border border-[#222933] bg-[#0B0D10] p-1">
          {(['distance', 'calories'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                mode === m ? 'bg-[#C6FF00] text-[#0B0D10]' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {m === 'distance' ? 'Distance (km)' : 'Calories Burned'}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 560 185" className="w-full overflow-visible">
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line key={f} x1={12} y1={148 - f * 124} x2={548} y2={148 - f * 124} stroke="#1F2631" strokeDasharray="3 5" />
        ))}
        {weekly.map((d, i) => {
          const val = mode === 'distance' ? d.distance : d.calories;
          const h = Math.max(10, (val / max) * 122);
          const slot = 536 / weekly.length;
          const barW = 44;
          const x = 12 + i * slot + (slot - barW) / 2;
          const y = 148 - h;
          const active = i === selected;
          return (
            <g key={d.day} className="cursor-pointer" onClick={() => setSelected(i)}>
              <rect x={x - 10} y={10} width={barW + 20} height={165} fill="transparent" />
              {active && (
                <text x={x + barW / 2} y={y - 7} textAnchor="middle" fill={accent} fontSize={12} fontWeight={700} className="tabular">
                  {mode === 'distance' ? `${val.toFixed(1)}` : val}
                </text>
              )}
              <rect
                x={x}
                y={y}
                width={barW}
                height={h}
                rx={10}
                fill={active ? accent : '#222A36'}
                className="transition-all duration-300"
                style={active ? { filter: `drop-shadow(0 0 10px ${accent}55)` } : undefined}
              />
              <text x={x + barW / 2} y={172} textAnchor="middle" fill={active ? '#F8FAFC' : '#64748B'} fontSize={12.5} fontWeight={active ? 700 : 600}>
                {d.day}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-3 flex items-center justify-between rounded-xl border border-[#222933] bg-[#0B0D10] px-4 py-2.5 text-sm">
        <span>
          <b className="text-slate-100">{sel.day}</b>
          <span className="text-slate-400"> · {sel.workout}</span>
        </span>
        <span className="tabular font-bold" style={{ color: accent }}>
          {mode === 'distance' ? `${sel.distance.toFixed(1)} km` : `${sel.calories} kcal`}
        </span>
      </div>
    </div>
  );
}

export function MiniSparkline({ weights }: { weights: WeightPoint[] }) {
  const vals = weights.slice(-7).map((w) => w.kg);
  const min = Math.min(...vals) - 0.15;
  const max = Math.max(...vals) + 0.15;
  const W = 148;
  const H = 44;
  const pts = vals.map((v, i) => `${((i / (vals.length - 1)) * (W - 10) + 5).toFixed(1)},${(H - 6 - ((v - min) / (max - min || 1)) * (H - 12)).toFixed(1)}`);
  const [lx, ly] = pts[pts.length - 1].split(',');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="shrink-0">
      <defs>
        <linearGradient id="spFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C6FF00" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#C6FF00" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`M ${pts[0]} L ${pts.join(' L ')} L ${W - 5},${H} L 5,${H} Z`} fill="url(#spFill)" />
      <polyline points={pts.join(' ')} fill="none" stroke="#C6FF00" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={lx} cy={ly} r={4} fill="#C6FF00" stroke="#0B0D10" strokeWidth={1.6} />
    </svg>
  );
}

export function WeightTrendChart({ points, unit }: { points: WeightPoint[]; unit: WeightUnit }) {
  const mult = unit === 'lb' ? 2.20462 : 1;
  const daily = points.map((p) => p.kg * mult);
  const avg = daily.map((_, i) => {
    const slice = daily.slice(Math.max(0, i - 6), i + 1);
    return slice.reduce((a, b) => a + b, 0) / slice.length;
  });
  const all = [...daily, ...avg];
  const min = Math.min(...all) - 0.3 * mult;
  const max = Math.max(...all) + 0.3 * mult;

  const W = 560;
  const H = 200;
  const padL = 44;
  const padR = 14;
  const padT = 14;
  const padB = 28;
  const cW = W - padL - padR;
  const cH = H - padT - padB;
  const xOf = (i: number) => padL + (i / Math.max(1, points.length - 1)) * cW;
  const yOf = (v: number) => padT + (1 - (v - min) / (max - min || 1)) * cH;

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        {[0, 0.5, 1].map((f) => {
          const v = min + (max - min) * f;
          const y = yOf(v);
          return (
            <g key={f}>
              <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#1F2631" strokeDasharray="3 4" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fill="#64748B" fontSize={11} className="tabular">
                {v.toFixed(1)}
              </text>
            </g>
          );
        })}
        {[0, Math.floor((points.length - 1) / 2), points.length - 1].map((idx) => (
          <text key={idx} x={xOf(idx)} y={H - 6} textAnchor="middle" fill="#64748B" fontSize={11}>
            {points[idx].date}
          </text>
        ))}
        <polyline points={avg.map((v, i) => `${xOf(i)},${yOf(v)}`).join(' ')} fill="none" stroke="#C6FF00" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={daily.map((v, i) => `${xOf(i)},${yOf(v)}`).join(' ')} fill="none" stroke="#38BDF8" strokeWidth={1.8} strokeDasharray="4 3" />
        {daily.map((v, i) => (
          <circle key={i} cx={xOf(i)} cy={yOf(v)} r={i === daily.length - 1 ? 4.5 : 2.8} fill={i === daily.length - 1 ? '#38BDF8' : '#0B0D10'} stroke="#38BDF8" strokeWidth={1.8} />
        ))}
      </svg>
      <div className="mt-2 flex items-center justify-center gap-6 text-xs text-slate-400">
        <span className="flex items-center gap-2"><span className="inline-block h-0.5 w-3.5 bg-[#38BDF8]" /> Daily Weight</span>
        <span className="flex items-center gap-2"><span className="inline-block h-[3px] w-3.5 rounded bg-[#C6FF00]" /> 7-Day Rolling Avg</span>
      </div>
    </div>
  );
}

export function MotionPreview({ anim, size = 'sm', paused = false, slow = false }: { anim: AnimKey; size?: 'sm' | 'lg'; paused?: boolean; slow?: boolean }) {
  const dim = size === 'lg' ? 156 : 44;
  const cls = `${paused ? 'anim-paused' : ''} ${slow ? 'anim-slow' : ''}`;
  const scenes: Record<AnimKey, JSX.Element> = {
    press: (
      <svg className={cls} viewBox="0 0 64 64" width={dim} height={dim}>
        <rect x="14" y="42" width="36" height="5" rx="2.5" fill="#2A3342" />
        <circle cx="32" cy="36" r="4.5" fill="#64748B" />
        <rect x="21" y="34" width="22" height="7" rx="3.5" fill="#334155" />
        <g className="m-press">
          <line x1="8" y1="24" x2="56" y2="24" stroke="#C6FF00" strokeWidth="2.8" strokeLinecap="round" />
          <rect x="10" y="16" width="5" height="16" rx="2" fill="#C6FF00" />
          <rect x="49" y="16" width="5" height="16" rx="2" fill="#C6FF00" />
        </g>
      </svg>
    ),
    pull: (
      <svg className={cls} viewBox="0 0 64 64" width={dim} height={dim}>
        <line x1="8" y1="12" x2="56" y2="12" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
        <g className="m-pull">
          <circle cx="32" cy="25" r="5" fill="#F8FAFC" />
          <path d="M18 16 L24 31 L40 31 L46 16" fill="none" stroke="#C6FF00" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="25" y="31" width="14" height="17" rx="5" fill="#C6FF00" opacity="0.9" />
        </g>
      </svg>
    ),
    curl: (
      <svg className={cls} viewBox="0 0 64 64" width={dim} height={dim}>
        <circle cx="26" cy="14" r="5.5" fill="#F8FAFC" />
        <rect x="20" y="21" width="12" height="22" rx="5" fill="#334155" />
        <path d="M27 24 L28 34" stroke="#C6FF00" strokeWidth="4.5" strokeLinecap="round" />
        <g className="m-curl">
          <line x1="28" y1="34" x2="45" y2="34" stroke="#C6FF00" strokeWidth="4" strokeLinecap="round" />
          <rect x="42" y="29" width="7" height="10" rx="2.2" fill="#38BDF8" />
        </g>
      </svg>
    ),
    squat: (
      <svg className={cls} viewBox="0 0 64 64" width={dim} height={dim}>
        <line x1="12" y1="56" x2="52" y2="56" stroke="#2E3745" strokeWidth="2.5" strokeLinecap="round" />
        <g className="m-squat">
          <line x1="10" y1="20" x2="54" y2="20" stroke="#94A3B8" strokeWidth="2.6" strokeLinecap="round" />
          <rect x="11" y="14" width="4.5" height="12" rx="1.6" fill="#C6FF00" />
          <rect x="48.5" y="14" width="4.5" height="12" rx="1.6" fill="#C6FF00" />
          <circle cx="32" cy="14" r="5" fill="#F8FAFC" />
          <rect x="25" y="21" width="14" height="16" rx="5" fill="#334155" />
          <line x1="27" y1="36" x2="21" y2="48" stroke="#C6FF00" strokeWidth="4" strokeLinecap="round" />
          <line x1="37" y1="36" x2="43" y2="48" stroke="#C6FF00" strokeWidth="4" strokeLinecap="round" />
        </g>
      </svg>
    ),
    raise: (
      <svg className={cls} viewBox="0 0 64 64" width={dim} height={dim}>
        <circle cx="32" cy="15" r="5.5" fill="#F8FAFC" />
        <rect x="25" y="22" width="14" height="20" rx="5" fill="#334155" />
        <g className="m-raise">
          <line x1="24" y1="24" x2="21" y2="43" stroke="#C6FF00" strokeWidth="3.6" strokeLinecap="round" />
          <rect x="17" y="42" width="8" height="4.5" rx="1.5" fill="#38BDF8" />
        </g>
        <g className="m-raise-r">
          <line x1="40" y1="24" x2="43" y2="43" stroke="#C6FF00" strokeWidth="3.6" strokeLinecap="round" />
          <rect x="39" y="42" width="8" height="4.5" rx="1.5" fill="#38BDF8" />
        </g>
      </svg>
    ),
    core: (
      <svg className={cls} viewBox="0 0 64 64" width={dim} height={dim}>
        <line x1="8" y1="46" x2="56" y2="46" stroke="#2E3745" strokeWidth="2.5" strokeLinecap="round" />
        <g className="m-core">
          <circle cx="15" cy="30" r="4.5" fill="#F8FAFC" />
          <line x1="19" y1="33" x2="48" y2="38" stroke="#C6FF00" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="48" y1="38" x2="52" y2="45" stroke="#38BDF8" strokeWidth="3.6" strokeLinecap="round" />
        </g>
      </svg>
    ),
  };
  return scenes[anim];
}

export function MuscleDiagram({
  side,
  selected,
  onSelect,
}: {
  side: 'front' | 'back';
  selected: string;
  onSelect: (m: string) => void;
}) {
  const f = (m: string) => (selected === m ? '#C6FF00' : '#232B38');
  const style = (m: string) => (selected === m ? { filter: 'drop-shadow(0 0 8px rgba(198,255,0,0.65))' } : undefined);

  if (side === 'front') {
    return (
      <svg viewBox="0 0 180 250" className="h-[260px] w-full">
        <ellipse cx="90" cy="24" rx="14" ry="17" fill="#1C232E" />
        <path d="M56 54 Q90 46 124 54 L132 108 L119 140 L124 202 L114 242 L98 242 L96 168 L84 168 L82 242 L66 242 L56 202 L61 140 L48 108 Z" fill="#141922" stroke="#283140" strokeWidth="1.2" />
        <path d="M56 56 L38 78 L27 128 L35 132 L49 90 L58 76 Z" fill="#141922" stroke="#283140" strokeWidth="1.2" />
        <path d="M124 56 L142 78 L153 128 L145 132 L131 90 L122 76 Z" fill="#141922" stroke="#283140" strokeWidth="1.2" />
        <g className="cursor-pointer transition" style={style('Shoulders')} onClick={() => onSelect('Shoulders')}>
          <path d="M52 54 Q40 60 39 76 L53 76 L61 58 Z" fill={f('Shoulders')} />
          <path d="M128 54 Q140 60 141 76 L127 76 L119 58 Z" fill={f('Shoulders')} />
        </g>
        <g className="cursor-pointer transition" style={style('Chest')} onClick={() => onSelect('Chest')}>
          <path d="M61 59 Q75 56 88 60 L88 86 Q72 90 61 82 Z" fill={f('Chest')} />
          <path d="M119 59 Q105 56 92 60 L92 86 Q108 90 119 82 Z" fill={f('Chest')} />
        </g>
        <g className="cursor-pointer transition" style={style('Biceps')} onClick={() => onSelect('Biceps')}>
          <path d="M40 78 L52 80 L47 104 L35 101 Z" fill={f('Biceps')} />
          <path d="M140 78 L128 80 L133 104 L145 101 Z" fill={f('Biceps')} />
        </g>
        <g className="cursor-pointer transition" style={style('Core')} onClick={() => onSelect('Core')}>
          <rect x="74" y="94" width="14" height="12" rx="3" fill={f('Core')} />
          <rect x="92" y="94" width="14" height="12" rx="3" fill={f('Core')} />
          <rect x="74" y="109" width="14" height="12" rx="3" fill={f('Core')} />
          <rect x="92" y="109" width="14" height="12" rx="3" fill={f('Core')} />
          <rect x="75" y="124" width="13" height="12" rx="3" fill={f('Core')} />
          <rect x="92" y="124" width="13" height="12" rx="3" fill={f('Core')} />
        </g>
        <g className="cursor-pointer transition" style={style('Legs')} onClick={() => onSelect('Legs')}>
          <path d="M61 143 Q72 141 85 150 L82 194 Q70 198 60 189 Z" fill={f('Legs')} />
          <path d="M119 143 Q108 141 95 150 L98 194 Q110 198 120 189 Z" fill={f('Legs')} />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 180 250" className="h-[260px] w-full">
      <ellipse cx="90" cy="24" rx="14" ry="17" fill="#1C232E" />
      <path d="M56 54 Q90 46 124 54 L132 108 L119 140 L124 202 L114 242 L98 242 L96 168 L84 168 L82 242 L66 242 L56 202 L61 140 L48 108 Z" fill="#141922" stroke="#283140" strokeWidth="1.2" />
      <path d="M56 56 L38 78 L27 128 L35 132 L49 90 L58 76 Z" fill="#141922" stroke="#283140" strokeWidth="1.2" />
      <path d="M124 56 L142 78 L153 128 L145 132 L131 90 L122 76 Z" fill="#141922" stroke="#283140" strokeWidth="1.2" />
      <g className="cursor-pointer transition" style={style('Shoulders')} onClick={() => onSelect('Shoulders')}>
        <path d="M53 54 Q40 60 39 76 L53 75 L61 58 Z" fill={f('Shoulders')} />
        <path d="M127 54 Q140 60 141 76 L127 75 L119 58 Z" fill={f('Shoulders')} />
      </g>
      <g className="cursor-pointer transition" style={style('Back')} onClick={() => onSelect('Back')}>
        <path d="M72 52 L108 52 L119 112 L90 128 L61 112 Z" fill={f('Back')} />
      </g>
      <g className="cursor-pointer transition" style={style('Triceps')} onClick={() => onSelect('Triceps')}>
        <path d="M40 77 L53 78 L48 107 L35 104 Z" fill={f('Triceps')} />
        <path d="M140 77 L127 78 L132 107 L145 104 Z" fill={f('Triceps')} />
      </g>
      <g className="cursor-pointer transition" style={style('Legs')} onClick={() => onSelect('Legs')}>
        <ellipse cx="75" cy="148" rx="14" ry="15" fill={f('Legs')} />
        <ellipse cx="105" cy="148" rx="14" ry="15" fill={f('Legs')} />
        <path d="M62 162 Q73 159 85 164 L82 197 Q70 202 60 194 Z" fill={f('Legs')} />
        <path d="M118 162 Q107 159 95 164 L98 197 Q110 202 120 194 Z" fill={f('Legs')} />
      </g>
    </svg>
  );
}

export function Silhouette({ after }: { after?: boolean }) {
  const stroke = after ? '#C6FF00' : '#64748B';
  const fill = after ? 'rgba(198,255,0,0.12)' : 'rgba(148,163,184,0.08)';
  const shW = after ? 54 : 49;
  const waist = after ? 27 : 34;
  return (
    <svg viewBox="0 0 180 250" className="h-[245px] w-auto">
      <ellipse cx="90" cy="36" rx="15" ry="18" fill={fill} stroke={stroke} strokeWidth="1.8" />
      <path
        d={`M ${90 - shW} 66 Q 90 54 ${90 + shW} 66 L ${90 + shW + 10} 138 L ${90 + shW - 2} 142 L ${90 + (after ? 38 : 42)} 94 L ${90 + waist} 136 L ${90 + waist + 9} 174 L ${90 + waist + 2} 236 L ${90 + 8} 236 L 92 174 L 88 174 L ${90 - 8} 236 L ${90 - waist - 2} 236 L ${90 - waist - 9} 174 L ${90 - waist} 136 L ${90 - (after ? 38 : 42)} 94 L ${90 - shW + 2} 142 L ${90 - shW - 10} 138 Z`}
        fill={fill}
        stroke={stroke}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <text x="90" y="248" textAnchor="middle" fill={after ? '#C6FF00' : '#94A3B8'} fontSize="10" fontWeight="700">
        {after ? '74.2 kg · Week 4' : '75.8 kg · Week 1'}
      </text>
    </svg>
  );
}

export function BeforeAfterSlider({ afterUrl }: { afterUrl?: string }) {
  const [pct, setPct] = useState(50);
  const frameRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const update = (clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPct(Math.max(6, Math.min(94, ((clientX - rect.left) / rect.width) * 100)));
  };

  return (
    <div
      ref={frameRef}
      onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); update(e.clientX); }}
      onPointerMove={(e) => { if (dragging.current) update(e.clientX); }}
      onPointerUp={() => { dragging.current = false; }}
      className="relative h-[286px] w-full cursor-ew-resize select-none overflow-hidden rounded-2xl border border-[#2E3745] bg-[#0D1117]"
    >
      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-[#161C26] to-[#0D1016]">
        <Silhouette />
      </div>
      <div
        className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-[#15221C] to-[#0B0E14]"
        style={{ clipPath: `inset(0 0 0 ${pct}%)` }}
      >
        {afterUrl ? <img src={afterUrl} alt="Week 4 check-in" className="h-full w-full object-cover" /> : <Silhouette after />}
      </div>
      <span className="absolute left-3 top-3 rounded-full border border-[#2E3745] bg-[#0B0D10]/85 px-2.5 py-1 text-[11px] font-bold text-slate-300">Week 1</span>
      <span className="absolute right-3 top-3 rounded-full border border-[#C6FF00]/40 bg-[#0B0D10]/85 px-2.5 py-1 text-[11px] font-bold text-[#C6FF00]">Week 4</span>
      <div className="pointer-events-none absolute bottom-0 top-0 w-0.5 bg-[#C6FF00] shadow-[0_0_12px_#C6FF00]" style={{ left: `${pct}%` }} />
      <div className="pointer-events-none absolute top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#C6FF00] text-[#0B0D10] shadow-lg" style={{ left: `${pct}%` }}>
        <MoveHorizontal className="h-4 w-4" />
      </div>
    </div>
  );
}
