window.MYOTRACK = window.MYOTRACK || {};

window.MYOTRACK.muscleDiagram = {
  render(side, selectedMuscle, selectedSub) {
    const isActive = (m) => selectedMuscle === m;
    const fillFor = (m, subMatch) => {
      if (!isActive(m)) return '#232B38';
      if (selectedSub && subMatch && subMatch !== selectedSub) return 'rgba(198,255,0,0.34)';
      return '#C6FF00';
    };
    const cls = (m) => `muscle-region${isActive(m) ? ' active' : ''}`;

    if (side === 'front') {
      return `
      <svg viewBox="0 0 180 260" width="100%" height="236" aria-label="Front muscle diagram">
        <!-- Head & Neck -->
        <ellipse cx="90" cy="24" rx="14" ry="17" fill="#1C232E" stroke="#2F3949" stroke-width="1.4"/>
        <rect x="83" y="39" width="14" height="10" rx="4" fill="#1C232E"/>
        <!-- Body Silhouette -->
        <path d="M56 54 Q90 46 124 54 L132 108 L119 140 L124 202 L114 246 L98 246 L96 168 L84 168 L82 246 L66 246 L56 202 L61 140 L48 108 Z" fill="#141922" stroke="#283140" stroke-width="1.2"/>
        <!-- Arms Silhouette -->
        <path d="M56 56 L38 78 L27 128 L35 132 L49 90 L58 76 Z" fill="#141922" stroke="#283140" stroke-width="1.2"/>
        <path d="M124 56 L142 78 L153 128 L145 132 L131 90 L122 76 Z" fill="#141922" stroke="#283140" stroke-width="1.2"/>

        <!-- SHOULDERS (Front & Side Delts) -->
        <g data-muscle="Shoulders" class="${cls('Shoulders')}">
          <path d="M52 54 Q40 60 39 76 L53 76 L61 58 Z" fill="${fillFor('Shoulders', 'ant-delt')}" />
          <path d="M128 54 Q140 60 141 76 L127 76 L119 58 Z" fill="${fillFor('Shoulders', 'ant-delt')}" />
          <path d="M40 63 Q34 73 39 83 L46 77 Z" fill="${fillFor('Shoulders', 'lat-delt')}" opacity="0.92"/>
          <path d="M140 63 Q146 73 141 83 L134 77 Z" fill="${fillFor('Shoulders', 'lat-delt')}" opacity="0.92"/>
        </g>

        <!-- CHEST (Upper / Mid / Lower Pecs) -->
        <g data-muscle="Chest" class="${cls('Chest')}">
          <path d="M62 59 Q75 56 88 60 L88 68 L60 69 Z" fill="${fillFor('Chest', 'upper-pec')}" />
          <path d="M118 59 Q105 56 92 60 L92 68 L120 69 Z" fill="${fillFor('Chest', 'upper-pec')}" />
          <path d="M60 70 L88 69 L88 80 L61 81 Z" fill="${fillFor('Chest', 'mid-pec')}" />
          <path d="M120 70 L92 69 L92 80 L119 81 Z" fill="${fillFor('Chest', 'mid-pec')}" />
          <path d="M62 82 L88 81 Q86 92 68 90 Z" fill="${fillFor('Chest', 'lower-pec')}" />
          <path d="M118 82 L92 81 Q94 92 112 90 Z" fill="${fillFor('Chest', 'lower-pec')}" />
        </g>

        <!-- BICEPS -->
        <g data-muscle="Biceps" class="${cls('Biceps')}">
          <path d="M41 79 L52 80 L47 104 L36 101 Z" fill="${fillFor('Biceps', 'long-head')}" />
          <path d="M139 79 L128 80 L133 104 L144 101 Z" fill="${fillFor('Biceps', 'long-head')}" />
          <ellipse cx="47" cy="91" rx="3.4" ry="8" transform="rotate(14 47 91)" fill="${fillFor('Biceps', 'short-head')}" opacity="0.88" />
          <ellipse cx="133" cy="91" rx="3.4" ry="8" transform="rotate(-14 133 91)" fill="${fillFor('Biceps', 'short-head')}" opacity="0.88" />
        </g>

        <!-- CORE (Abs + Obliques) -->
        <g data-muscle="Core" class="${cls('Core')}">
          <rect x="75" y="94" width="13" height="12" rx="3.5" fill="${fillFor('Core', 'rectus')}" />
          <rect x="92" y="94" width="13" height="12" rx="3.5" fill="${fillFor('Core', 'rectus')}" />
          <rect x="75" y="109" width="13" height="12" rx="3.5" fill="${fillFor('Core', 'rectus')}" />
          <rect x="92" y="109" width="13" height="12" rx="3.5" fill="${fillFor('Core', 'rectus')}" />
          <rect x="76" y="124" width="12" height="14" rx="3.5" fill="${fillFor('Core', 'rectus')}" />
          <rect x="92" y="124" width="12" height="14" rx="3.5" fill="${fillFor('Core', 'rectus')}" />
          <path d="M64 95 L73 97 L72 131 L62 124 Z" fill="${fillFor('Core', 'obliques')}" opacity="0.82"/>
          <path d="M116 95 L107 97 L108 131 L118 124 Z" fill="${fillFor('Core', 'obliques')}" opacity="0.82"/>
        </g>

        <!-- LEGS (Quads & Calves) -->
        <g data-muscle="Legs" class="${cls('Legs')}">
          <path d="M61 143 Q72 141 85 150 L82 192 Q70 198 60 189 Z" fill="${fillFor('Legs', 'quads')}" />
          <path d="M119 143 Q108 141 95 150 L98 192 Q110 198 120 189 Z" fill="${fillFor('Legs', 'quads')}" />
          <path d="M64 203 Q73 199 81 205 L78 236 L68 236 Z" fill="${fillFor('Legs', 'quads')}" opacity="0.72" />
          <path d="M116 203 Q107 199 99 205 L102 236 L112 236 Z" fill="${fillFor('Legs', 'quads')}" opacity="0.72" />
        </g>

        <text x="90" y="256" text-anchor="middle" fill="#64748B" font-size="9.5" font-weight="600" letter-spacing="0.08em">FRONT VIEW · TAP MUSCLE</text>
      </svg>`;
    }

    return `
    <svg viewBox="0 0 180 260" width="100%" height="236" aria-label="Back muscle diagram">
      <!-- Head & Neck -->
      <ellipse cx="90" cy="24" rx="14" ry="17" fill="#1C232E" stroke="#2F3949" stroke-width="1.4"/>
      <rect x="83" y="39" width="14" height="10" rx="4" fill="#1C232E"/>
      <!-- Body Silhouette -->
      <path d="M56 54 Q90 46 124 54 L132 108 L119 140 L124 202 L114 246 L98 246 L96 168 L84 168 L82 246 L66 246 L56 202 L61 140 L48 108 Z" fill="#141922" stroke="#283140" stroke-width="1.2"/>
      <!-- Arms Silhouette -->
      <path d="M56 56 L38 78 L27 128 L35 132 L49 90 L58 76 Z" fill="#141922" stroke="#283140" stroke-width="1.2"/>
      <path d="M124 56 L142 78 L153 128 L145 132 L131 90 L122 76 Z" fill="#141922" stroke="#283140" stroke-width="1.2"/>

      <!-- SHOULDERS (Rear Delts) -->
      <g data-muscle="Shoulders" class="${cls('Shoulders')}">
        <path d="M53 54 Q40 60 39 76 L53 75 L61 58 Z" fill="${fillFor('Shoulders', 'post-delt')}" />
        <path d="M127 54 Q140 60 141 76 L127 75 L119 58 Z" fill="${fillFor('Shoulders', 'post-delt')}" />
      </g>

      <!-- BACK (Traps/Rhomboids, Lats, Lower Back) -->
      <g data-muscle="Back" class="${cls('Back')}">
        <path d="M72 52 L108 52 L98 92 L82 92 Z" fill="${fillFor('Back', 'rhomboids')}" />
        <path d="M60 66 L76 74 L80 116 L63 108 Z" fill="${fillFor('Back', 'lats')}" />
        <path d="M120 66 L104 74 L100 116 L117 108 Z" fill="${fillFor('Back', 'lats')}" />
        <rect x="78" y="96" width="24" height="36" rx="7" fill="${fillFor('Back', 'lower-back')}" opacity="0.9"/>
      </g>

      <!-- TRICEPS -->
      <g data-muscle="Triceps" class="${cls('Triceps')}">
        <path d="M41 77 L54 78 L49 108 L36 105 Z" fill="${fillFor('Triceps', 'tri-long')}" />
        <path d="M139 77 L126 78 L131 108 L144 105 Z" fill="${fillFor('Triceps', 'tri-long')}" />
        <path d="M42 79 L48 80 L45 103 L39 101 Z" fill="${fillFor('Triceps', 'tri-lat')}" opacity="0.9" />
        <path d="M138 79 L132 80 L135 103 L141 101 Z" fill="${fillFor('Triceps', 'tri-lat')}" opacity="0.9" />
      </g>

      <!-- LEGS (Glutes, Hamstrings, Calves) -->
      <g data-muscle="Legs" class="${cls('Legs')}">
        <ellipse cx="75" cy="147" rx="14" ry="15" fill="${fillFor('Legs', 'glutes')}" />
        <ellipse cx="105" cy="147" rx="14" ry="15" fill="${fillFor('Legs', 'glutes')}" />
        <path d="M62 162 Q73 159 85 164 L82 197 Q70 202 60 194 Z" fill="${fillFor('Legs', 'hams')}" />
        <path d="M118 162 Q107 159 95 164 L98 197 Q110 202 120 194 Z" fill="${fillFor('Legs', 'hams')}" />
        <path d="M63 204 Q73 199 82 206 L78 237 L68 237 Z" fill="${fillFor('Legs', 'hams')}" opacity="0.72" />
        <path d="M117 204 Q107 199 98 206 L102 237 L112 237 Z" fill="${fillFor('Legs', 'hams')}" opacity="0.72" />
      </g>

      <text x="90" y="256" text-anchor="middle" fill="#64748B" font-size="9.5" font-weight="600" letter-spacing="0.08em">BACK VIEW · TAP MUSCLE</text>
    </svg>`;
  },

  renderSilhouette(variant = 'week1') {
    const isAfter = variant === 'week4';
    const torsoW = isAfter ? 38 : 42;
    const waistW = isAfter ? 27 : 34;
    const shW = isAfter ? 54 : 49;
    const stroke = isAfter ? '#C6FF00' : '#64748B';
    const fill = isAfter ? 'rgba(198,255,0,0.12)' : 'rgba(148,163,184,0.08)';
    return `
      <svg viewBox="0 0 180 250" width="168" height="232" style="display:block;">
        <!-- Subtle measurement grid -->
        <line x1="20" y1="68" x2="160" y2="68" stroke="${stroke}" stroke-opacity="0.18" stroke-dasharray="3 4"/>
        <line x1="20" y1="128" x2="160" y2="128" stroke="${stroke}" stroke-opacity="0.18" stroke-dasharray="3 4"/>
        <line x1="20" y1="176" x2="160" y2="176" stroke="${stroke}" stroke-opacity="0.18" stroke-dasharray="3 4"/>
        <!-- Head -->
        <ellipse cx="90" cy="36" rx="15" ry="18" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>
        <!-- Torso & Legs athletic silhouette -->
        <path d="M ${90 - shW} 66
                 Q 90 54 ${90 + shW} 66
                 L ${90 + shW + 10} 138
                 L ${90 + shW - 2} 142
                 L ${90 + torsoW} 94
                 L ${90 + waistW} 136
                 L ${90 + waistW + 9} 174
                 L ${90 + waistW + 2} 240
                 L ${90 + 8} 240
                 L 92 174
                 L 88 174
                 L ${90 - 8} 240
                 L ${90 - waistW - 2} 240
                 L ${90 - waistW - 9} 174
                 L ${90 - waistW} 136
                 L ${90 - torsoW} 94
                 L ${90 - shW + 2} 142
                 L ${90 - shW - 10} 138 Z"
              fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        ${isAfter ? `
          <path d="M74 96 Q90 100 106 96" stroke="#C6FF00" stroke-opacity="0.45" stroke-width="1.5" fill="none"/>
          <path d="M77 110 L103 110 M78 122 L102 122 M90 98 L90 132" stroke="#C6FF00" stroke-opacity="0.35" stroke-width="1.2"/>
        ` : ''}
        <text x="90" y="248" text-anchor="middle" fill="${isAfter ? '#C6FF00' : '#94A3B8'}" font-size="10" font-weight="700">${isAfter ? '74.2 kg · Leaner Waist' : '75.8 kg · Baseline'}</text>
      </svg>
    `;
  },
};
