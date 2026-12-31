window.MYOTRACK = window.MYOTRACK || {};

window.MYOTRACK.renderMotionPreview = function (type = 'press', size = 'sm', paused = false, slow = false) {
  const cls = `anim-svg${paused ? ' paused' : ''}${slow ? ' slow' : ''}`;
  const dim = size === 'lg' ? 148 : 44;

  const scenes = {
    press: `
      <svg class="${cls}" viewBox="0 0 64 64" width="${dim}" height="${dim}">
        <rect x="14" y="42" width="36" height="5" rx="2.5" fill="#2A3342"/>
        <circle cx="32" cy="36" r="4.5" fill="#64748B"/>
        <rect x="21" y="34" width="22" height="7" rx="3.5" fill="#334155"/>
        <g class="m-press">
          <line x1="8" y1="24" x2="56" y2="24" stroke="#C6FF00" stroke-width="2.8" stroke-linecap="round"/>
          <rect x="10" y="16" width="5" height="16" rx="2" fill="#C6FF00"/>
          <rect x="49" y="16" width="5" height="16" rx="2" fill="#C6FF00"/>
          <rect x="16" y="19" width="3.5" height="10" rx="1.5" fill="#94A3B8"/>
          <rect x="44.5" y="19" width="3.5" height="10" rx="1.5" fill="#94A3B8"/>
          <circle cx="24" cy="24" r="3" fill="#F8FAFC"/>
          <circle cx="40" cy="24" r="3" fill="#F8FAFC"/>
        </g>
        <path d="M32 10 L32 15 M29 12.5 L32 10 L35 12.5" stroke="#38BDF8" stroke-width="1.5" fill="none" stroke-linecap="round" class="m-glow"/>
      </svg>
    `,
    pull: `
      <svg class="${cls}" viewBox="0 0 64 64" width="${dim}" height="${dim}">
        <line x1="8" y1="12" x2="56" y2="12" stroke="#94A3B8" stroke-width="3" stroke-linecap="round"/>
        <g class="m-pull">
          <circle cx="32" cy="25" r="5" fill="#F8FAFC"/>
          <path d="M18 16 L24 31 L40 31 L46 16" fill="none" stroke="#C6FF00" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="25" y="31" width="14" height="17" rx="5" fill="#C6FF00" opacity="0.9"/>
          <line x1="29" y1="48" x2="27" y2="59" stroke="#64748B" stroke-width="3" stroke-linecap="round"/>
          <line x1="35" y1="48" x2="37" y2="59" stroke="#64748B" stroke-width="3" stroke-linecap="round"/>
        </g>
      </svg>
    `,
    curl: `
      <svg class="${cls}" viewBox="0 0 64 64" width="${dim}" height="${dim}">
        <circle cx="26" cy="14" r="5.5" fill="#F8FAFC"/>
        <rect x="20" y="21" width="12" height="22" rx="5" fill="#334155"/>
        <line x1="24" y1="43" x2="22" y2="58" stroke="#475569" stroke-width="4" stroke-linecap="round"/>
        <line x1="29" y1="43" x2="31" y2="58" stroke="#475569" stroke-width="4" stroke-linecap="round"/>
        <path d="M27 24 L28 34" stroke="#C6FF00" stroke-width="4.5" stroke-linecap="round"/>
        <g class="m-curl">
          <line x1="28" y1="34" x2="45" y2="34" stroke="#C6FF00" stroke-width="4" stroke-linecap="round"/>
          <rect x="42" y="29" width="7" height="10" rx="2.2" fill="#38BDF8"/>
        </g>
        <path d="M36 22 A14 14 0 0 1 46 31" fill="none" stroke="#38BDF8" stroke-width="1.3" stroke-dasharray="2 2" class="m-glow"/>
      </svg>
    `,
    squat: `
      <svg class="${cls}" viewBox="0 0 64 64" width="${dim}" height="${dim}">
        <line x1="12" y1="56" x2="52" y2="56" stroke="#2E3745" stroke-width="2.5" stroke-linecap="round"/>
        <g class="m-squat">
          <line x1="10" y1="20" x2="54" y2="20" stroke="#94A3B8" stroke-width="2.6" stroke-linecap="round"/>
          <rect x="11" y="14" width="4.5" height="12" rx="1.6" fill="#C6FF00"/>
          <rect x="48.5" y="14" width="4.5" height="12" rx="1.6" fill="#C6FF00"/>
          <circle cx="32" cy="14" r="5" fill="#F8FAFC"/>
          <rect x="25" y="21" width="14" height="16" rx="5" fill="#334155"/>
          <line x1="27" y1="36" x2="21" y2="48" stroke="#C6FF00" stroke-width="4" stroke-linecap="round"/>
          <line x1="37" y1="36" x2="43" y2="48" stroke="#C6FF00" stroke-width="4" stroke-linecap="round"/>
        </g>
        <line x1="21" y1="48" x2="21" y2="55" stroke="#64748B" stroke-width="3.6" stroke-linecap="round"/>
        <line x1="43" y1="48" x2="43" y2="55" stroke="#64748B" stroke-width="3.6" stroke-linecap="round"/>
      </svg>
    `,
    raise: `
      <svg class="${cls}" viewBox="0 0 64 64" width="${dim}" height="${dim}">
        <circle cx="32" cy="15" r="5.5" fill="#F8FAFC"/>
        <rect x="25" y="22" width="14" height="20" rx="5" fill="#334155"/>
        <line x1="28" y1="42" x2="26" y2="57" stroke="#475569" stroke-width="3.8" stroke-linecap="round"/>
        <line x1="36" y1="42" x2="38" y2="57" stroke="#475569" stroke-width="3.8" stroke-linecap="round"/>
        <g class="m-raise">
          <line x1="24" y1="24" x2="21" y2="43" stroke="#C6FF00" stroke-width="3.6" stroke-linecap="round"/>
          <rect x="17" y="42" width="8" height="4.5" rx="1.5" fill="#38BDF8"/>
        </g>
        <g class="m-raise-r">
          <line x1="40" y1="24" x2="43" y2="43" stroke="#C6FF00" stroke-width="3.6" stroke-linecap="round"/>
          <rect x="39" y="42" width="8" height="4.5" rx="1.5" fill="#38BDF8"/>
        </g>
      </svg>
    `,
    core: `
      <svg class="${cls}" viewBox="0 0 64 64" width="${dim}" height="${dim}">
        <line x1="8" y1="46" x2="56" y2="46" stroke="#2E3745" stroke-width="2.5" stroke-linecap="round"/>
        <g class="m-core">
          <circle cx="15" cy="30" r="4.5" fill="#F8FAFC"/>
          <line x1="17" y1="34" x2="17" y2="44" stroke="#94A3B8" stroke-width="3.4" stroke-linecap="round"/>
          <line x1="17" y1="44" x2="23" y2="44" stroke="#94A3B8" stroke-width="3.2" stroke-linecap="round"/>
          <line x1="19" y1="33" x2="48" y2="38" stroke="#C6FF00" stroke-width="5.5" stroke-linecap="round"/>
          <line x1="48" y1="38" x2="52" y2="45" stroke="#38BDF8" stroke-width="3.6" stroke-linecap="round"/>
          <circle cx="33" cy="35.5" r="2.5" fill="#0B0D10" class="m-glow"/>
        </g>
      </svg>
    `,
  };

  return scenes[type] || scenes.press;
};
