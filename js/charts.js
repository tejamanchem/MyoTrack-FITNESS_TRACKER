window.MYOTRACK = window.MYOTRACK || {};

window.MYOTRACK.charts = {
  renderRing(value, goal, color, size = 78, stroke = 6.5) {
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const pct = Math.min(1, Math.max(0, value / goal));
    const offset = c * (1 - pct);
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg);">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#1E2530" stroke-width="${stroke}" />
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}"
          stroke-linecap="round" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"
          style="transition:stroke-dashoffset 480ms cubic-bezier(.22,1,.36,1);filter:drop-shadow(0 0 6px ${color}44);" />
      </svg>
    `;
  },

  renderWeeklyBarChart(weekly, mode, selectedIdx) {
    const isDist = mode === 'distance';
    const values = weekly.map(d => (isDist ? d.distance : d.calories));
    const maxVal = Math.max(...values) * 1.18;
    const accent = isDist ? '#38BDF8' : '#F59E0B';
    const W = 362;
    const H = 148;
    const padL = 6;
    const padR = 6;
    const padT = 18;
    const padB = 26;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const slotW = chartW / weekly.length;
    const barW = 28;

    const bars = weekly.map((d, i) => {
      const val = isDist ? d.distance : d.calories;
      const bh = Math.max(8, (val / maxVal) * chartH);
      const x = padL + i * slotW + (slotW - barW) / 2;
      const y = padT + (chartH - bh);
      const active = i === selectedIdx;
      const fill = active ? accent : '#222A36';
      const labelColor = active ? '#F8FAFC' : '#64748B';
      const valTxt = isDist ? `${val.toFixed(1)}` : `${val}`;
      return `
        <g data-bar-idx="${i}" style="cursor:pointer;">
          <rect x="${x - 6}" y="${padT}" width="${barW + 12}" height="${chartH + padB}" fill="transparent" />
          ${active ? `<text x="${x + barW / 2}" y="${y - 5}" text-anchor="middle" fill="${accent}" font-size="10.5" font-weight="700" class="tabular">${valTxt}</text>` : ''}
          <rect x="${x}" y="${y}" width="${barW}" height="${bh}" rx="8" fill="${fill}"
            style="transition:all 280ms cubic-bezier(.22,1,.36,1);${active ? `filter:drop-shadow(0 0 8px ${accent}55);` : ''}" />
          <text x="${x + barW / 2}" y="${H - 6}" text-anchor="middle" fill="${labelColor}" font-size="11" font-weight="${active ? '700' : '600'}">${d.day}</text>
        </g>
      `;
    }).join('');

    const gridLines = [0.25, 0.5, 0.75, 1].map(f => {
      const gy = padT + chartH * (1 - f);
      return `<line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" stroke="#1F2631" stroke-dasharray="3 4" />`;
    }).join('');

    return `
      <svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" style="display:block;overflow:visible;">
        ${gridLines}
        ${bars}
      </svg>
    `;
  },

  renderSparkline(weights) {
    const vals = weights.slice(-7).map(w => w.kg);
    const min = Math.min(...vals) - 0.15;
    const max = Math.max(...vals) + 0.15;
    const W = 132;
    const H = 40;
    const pts = vals.map((v, i) => {
      const x = (i / (vals.length - 1)) * (W - 8) + 4;
      const y = H - 6 - ((v - min) / (max - min || 1)) * (H - 12);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const last = pts[pts.length - 1].split(',');
    return `
      <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="display:block;flex-shrink:0;">
        <defs>
          <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#C6FF00" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="#C6FF00" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <path d="M ${pts[0]} L ${pts.join(' L ')} L ${W - 4},${H} L 4,${H} Z" fill="url(#sparkFill)" />
        <polyline points="${pts.join(' ')}" fill="none" stroke="#C6FF00" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="${last[0]}" cy="${last[1]}" r="3.6" fill="#C6FF00" stroke="#0B0D10" stroke-width="1.5" />
      </svg>
    `;
  },

  renderWeightChart(weights, unit) {
    const factor = unit === 'lb' ? 2.20462 : 1;
    const daily = weights.map(w => w.kg * factor);
    const rolling = daily.map((_, i) => {
      const slice = daily.slice(Math.max(0, i - 6), i + 1);
      return slice.reduce((a, b) => a + b, 0) / slice.length;
    });

    const all = daily.concat(rolling);
    const min = Math.min(...all) - 0.3 * factor;
    const max = Math.max(...all) + 0.3 * factor;

    const W = 362;
    const H = 166;
    const padL = 38;
    const padR = 10;
    const padT = 14;
    const padB = 26;
    const cW = W - padL - padR;
    const cH = H - padT - padB;

    const xOf = i => padL + (i / Math.max(1, weights.length - 1)) * cW;
    const yOf = v => padT + (1 - (v - min) / (max - min || 1)) * cH;

    const dailyPts = daily.map((v, i) => `${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(' ');
    const avgPts = rolling.map((v, i) => `${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(' ');

    const yTicks = [0, 0.5, 1].map(f => {
      const v = min + (max - min) * f;
      const y = yOf(v);
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#1F2631" stroke-dasharray="3 4" />
        <text x="${padL - 6}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="#64748B" font-size="10" class="tabular">${v.toFixed(1)}</text>
      `;
    }).join('');

    const xLabels = [0, Math.floor((weights.length - 1) / 2), weights.length - 1].map(i => `
      <text x="${xOf(i).toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="#64748B" font-size="10">${weights[i].date}</text>
    `).join('');

    const dots = daily.map((v, i) => {
      const isLast = i === daily.length - 1;
      return `<circle cx="${xOf(i).toFixed(1)}" cy="${yOf(v).toFixed(1)}" r="${isLast ? 4 : 2.6}" fill="${isLast ? '#38BDF8' : '#0B0D10'}" stroke="#38BDF8" stroke-width="1.8" />`;
    }).join('');

    return `
      <svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" style="display:block;">
        ${yTicks}
        ${xLabels}
        <polyline points="${avgPts}" fill="none" stroke="#C6FF00" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
        <polyline points="${dailyPts}" fill="none" stroke="#38BDF8" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.88" stroke-linecap="round" stroke-linejoin="round" />
        ${dots}
      </svg>
    `;
  },
};
