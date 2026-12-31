(function () {
  const { ic, charts, muscleDiagram, renderMotionPreview, createInitialData, autoPlans, exerciseLibrary, foods, exercisePool } = window.MYOTRACK;
  const STORAGE_KEY = 'myotrack_state_v1';

  function loadPersistedData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialData();
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.home || !parsed.diet || !parsed.groups) return createInitialData();
      return parsed;
    } catch {
      return createInitialData();
    }
  }

  let state = {
    activeTab: 'home',
    data: loadPersistedData(),
    syncing: false,
    plankTimer: { running: false, elapsedSec: 0, interval: null },
    restTimer: { running: false, remainingSec: 0, interval: null },
  };

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
    } catch {
      // Ignore quota errors (e.g., large uploaded photos) gracefully
    }
  }

  const screenRoot = document.getElementById('screen-root');
  const screenScroll = document.getElementById('screen-scroll');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalHost = document.getElementById('modal-host');
  const toastHost = document.getElementById('toast-host');

  // ===== Helpers =====
  function fmtNum(n) {
    return Math.round(n).toLocaleString('en-US');
  }

  function fmtTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}m ${String(s).padStart(2, '0')}s`;
  }

  function fmtClock(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function kgToDisplay(kg, unit) {
    return unit === 'lb' ? (kg * 2.20462).toFixed(1) : kg.toFixed(1);
  }

  function getAllFoods() {
    return [...(state.data.customFoods || []), ...foods];
  }

  function getMealTotals() {
    const logs = state.data.diet.mealLogs;
    let kcal = 0, p = 0, c = 0, f = 0, fib = 0;
    Object.values(logs).forEach(arr => {
      arr.forEach(item => {
        kcal += item.kcal;
        p += item.p;
        c += item.c;
        f += item.f;
        fib += item.fib || 0;
      });
    });
    return { kcal: Math.round(kcal), p: Math.round(p), c: Math.round(c), f: Math.round(f), fib: Math.round(fib) };
  }

  function getRoomRank(room, filter = 'week') {
    const sorted = [...room.members].sort((a, b) => (filter === 'week' ? b.weekPts - a.weekPts : b.allPts - a.allPts));
    const idx = sorted.findIndex(m => m.id === 'me');
    return { rank: idx + 1, total: sorted.length, sorted };
  }

  function syncTodayWeeklyBar() {
    const h = state.data.home;
    const thu = h.weekly.find(d => d.day === 'Thu');
    if (thu) {
      thu.distance = Number((h.walked.value + h.ran.value).toFixed(1));
      thu.calories = Math.round(h.calories.value);
    }
  }

  function showToast(message) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span class="toast-dot"></span><span>${message}</span>`;
    toastHost.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity 220ms ease, transform 220ms ease';
      el.style.opacity = '0';
      el.style.transform = 'translateY(-8px)';
      setTimeout(() => el.remove(), 240);
    }, 2500);
  }

  function stopPlankTimer() {
    if (state.plankTimer.interval) {
      clearInterval(state.plankTimer.interval);
      state.plankTimer.interval = null;
    }
    state.plankTimer.running = false;
  }

  function stopRestTimer() {
    if (state.restTimer.interval) {
      clearInterval(state.restTimer.interval);
      state.restTimer.interval = null;
    }
    state.restTimer.running = false;
    state.restTimer.remainingSec = 0;
  }

  function randomCode() {
    const prefixes = ['MYO', 'IRON', 'LIFT', 'REP', 'FLEX', 'BLR'];
    return `${prefixes[Math.floor(Math.random() * prefixes.length)]}-${Math.floor(100 + Math.random() * 899)}`;
  }

  // ===== Navigation =====
  function setTab(tab, opts = {}) {
    state.activeTab = tab;
    if (tab === 'diet' && opts.subTab) {
      state.data.diet.subTab = opts.subTab;
      persist();
    }
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    document.querySelectorAll('.meta-jump').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.jump === tab);
    });
    screenScroll.scrollTop = 0;
    renderScreen();
  }

  function renderNavIcons() {
    document.querySelectorAll('.nav-icon').forEach(el => {
      el.innerHTML = window.MYOTRACK.icons[el.dataset.icon] || '';
    });
  }

  // ===== Render Active Screen =====
  function renderScreen() {
    const map = {
      home: renderHome,
      schedule: renderSchedule,
      learn: renderLearn,
      diet: renderDiet,
      groups: renderGroups,
    };
    screenRoot.innerHTML = map[state.activeTab]();
    bindScreenEvents();
  }

  // ===== TAB 1: HOME =====
  function renderHome() {
    const h = state.data.home;
    const u = state.data.user;
    const selectedDay = h.weekly[h.selectedBarIdx];
    const isDist = h.chartMode === 'distance';
    const wLen = state.data.progress.weights.length;
    const currW = state.data.progress.weights[wLen - 1].kg;
    const prevWeekW = state.data.progress.weights[Math.max(0, wLen - 8)].kg;
    const delta = (currW - prevWeekW).toFixed(1);
    const deltaText = Number(delta) <= 0 ? `${delta} kg vs last week` : `+${delta} kg vs last week`;
    const history = state.data.workoutHistory || [];

    return `
      <header class="screen-header">
        <div>
          <div class="brand-chip">
            <img src="assets/myotrack-logo.svg" alt="MyoTrack" />
            <span>Myo<b>Track</b></span>
          </div>
          <div class="greeting-date">Thursday, 31 Dec · Synced ${u.lastSynced}</div>
          <h1 class="screen-title">Hey, ${u.name}</h1>
        </div>
        <button class="pill sync-pill${state.syncing ? ' syncing' : ''}" id="btn-sync-health" type="button">
          ${ic('sync', 13)}
          <span>${state.syncing ? 'Syncing' : 'Sync Health'}</span>
        </button>
      </header>

      <div class="row-between">
        <div class="badge-row">
          <span class="pill pill-lime">${ic('flame', 13)} ${u.streakDays}-day streak</span>
          <span class="pill pill-cyan">${ic('spark', 12)} Readiness 88%</span>
        </div>
        <button class="inline-link-btn" id="btn-edit-goals" type="button">${ic('target', 13)} Goals</button>
      </div>

      <!-- Three Circular KPI Rings -->
      <section class="kpi-grid" aria-label="Daily activity metrics">
        <button class="kpi-card" type="button" data-kpi-bump="walked" title="Tap to log +0.5 km walk">
          <div class="kpi-ring-wrap">
            ${charts.renderRing(h.walked.value, h.walked.goal, '#38BDF8')}
            <div class="kpi-ring-center">
              <span class="kpi-val tabular">${h.walked.value.toFixed(1)}</span>
              <span class="kpi-unit">${h.walked.unit}</span>
            </div>
          </div>
          <span class="kpi-name">Walked</span>
          <span class="kpi-goal tabular">${h.walked.value.toFixed(1)} / ${h.walked.goal} km</span>
        </button>

        <button class="kpi-card" type="button" data-kpi-bump="ran" title="Tap to log +0.5 km run">
          <div class="kpi-ring-wrap">
            ${charts.renderRing(h.ran.value, h.ran.goal, '#38BDF8')}
            <div class="kpi-ring-center">
              <span class="kpi-val tabular">${h.ran.value.toFixed(1)}</span>
              <span class="kpi-unit">${h.ran.unit}</span>
            </div>
          </div>
          <span class="kpi-name">Ran</span>
          <span class="kpi-goal tabular">${h.ran.value.toFixed(1)} / ${h.ran.goal} km</span>
        </button>

        <button class="kpi-card" type="button" data-kpi-bump="calories" title="Tap to log +50 kcal burn">
          <div class="kpi-ring-wrap">
            ${charts.renderRing(h.calories.value, h.calories.goal, '#F59E0B')}
            <div class="kpi-ring-center">
              <span class="kpi-val tabular">${h.calories.value}</span>
              <span class="kpi-unit">${h.calories.unit}</span>
            </div>
          </div>
          <span class="kpi-name">Burned</span>
          <span class="kpi-goal tabular">${h.calories.value} / ${h.calories.goal}</span>
        </button>
      </section>

      <!-- Weekly Bar Chart -->
      <section class="card">
        <div class="row-between" style="gap:8px;">
          <div>
            <div class="section-title">Weekly Activity</div>
            <div class="section-sub">Mon–Sun overview · tap any bar</div>
          </div>
          <div class="segmented compact" style="width:152px;flex-shrink:0;">
            <button class="seg-btn${isDist ? ' active' : ''}" data-chart-mode="distance" type="button">Distance</button>
            <button class="seg-btn${!isDist ? ' active' : ''}" data-chart-mode="calories" type="button">Calories</button>
          </div>
        </div>
        <div class="chart-box">
          ${charts.renderWeeklyBarChart(h.weekly, h.chartMode, h.selectedBarIdx)}
        </div>
        <div class="chart-tooltip">
          <div>
            <b style="color:var(--text);">${selectedDay.day}</b>
            <span style="color:var(--muted);"> · ${selectedDay.workout}</span>
          </div>
          <span class="tabular" style="font-weight:700;color:${isDist ? 'var(--cyan)' : 'var(--amber)'};">
            ${isDist ? `${selectedDay.distance.toFixed(1)} km` : `${selectedDay.calories} kcal`}
          </span>
        </div>
      </section>

      <!-- Today's Workout Hero Card -->
      <section class="hero-workout">
        <div class="hero-tag">${ic('dumbbell', 13)} Today's Workout</div>
        <div class="hero-title">${h.todayWorkout.title}</div>
        <div class="hero-meta">${h.todayWorkout.subtitle}</div>
        <div class="hero-chips">
          ${h.todayWorkout.muscles.map(m => `<span class="pill" style="background:rgba(11,13,16,0.65);">${m}</span>`).join('')}
        </div>
        <button class="btn btn-lime btn-full" id="btn-start-workout" type="button">
          ${ic('play', 14)}
          <span>Start Workout</span>
        </button>
      </section>

      <!-- Quick Body Progress Card -->
      <section class="card body-progress-card">
        <div class="row-between">
          <div>
            <div class="section-sub">Body Progress</div>
            <div class="row" style="align-items:baseline;margin-top:4px;gap:8px;">
              <div class="bp-weight tabular">${currW.toFixed(1)}<span>kg</span></div>
              <span class="pill pill-emerald" style="padding:3px 8px;font-size:11px;">${ic('trendDown', 12)} ${deltaText}</span>
            </div>
          </div>
          ${charts.renderSparkline(state.data.progress.weights)}
        </div>
        <button class="btn btn-secondary btn-full btn-sm" id="btn-jump-progress" type="button" style="justify-content:space-between;padding:10px 13px;">
          <span class="row" style="gap:7px;">${ic('camera', 14)} Open Weight &amp; Photo Progress</span>
          ${ic('chevronRight', 15)}
        </button>
      </section>

      <!-- Recent Sessions Log -->
      ${history.length ? `
        <section class="card">
          <div class="row-between" style="margin-bottom:9px;">
            <div class="section-title row" style="gap:6px;">${ic('history', 15)} Recent Sessions</div>
            <span class="section-sub tabular">${history.length} logged</span>
          </div>
          <div class="col" style="gap:7px;">
            ${history.slice(0, 3).map(item => `
              <div class="history-item">
                <div>
                  <div style="font-weight:700;color:var(--text);">${item.title}</div>
                  <div class="section-sub" style="font-size:10.5px;">${item.date} · ${item.sets} sets · ${item.duration}</div>
                </div>
                <span class="pill pill-amber tabular" style="font-size:10.5px;padding:3px 8px;">${item.kcal} kcal</span>
              </div>
            `).join('')}
          </div>
        </section>
      ` : ''}
    `;
  }

  // ===== TAB 2: SCHEDULE =====
  function renderSchedule() {
    const s = state.data.schedule;
    const isManual = s.mode === 'manual';
    const dayObj = s.days.find(d => d.id === s.selectedDay) || s.days[0];
    const activePlan = autoPlans.find(p => p.id === s.activePlanId);

    return `
      <header class="screen-header">
        <div>
          <div class="greeting-date">Weekly Split &amp; Automation</div>
          <h1 class="screen-title">Schedule</h1>
        </div>
        ${activePlan ? `<span class="pill pill-lime">${activePlan.name}</span>` : `<span class="pill">Custom Split</span>`}
      </header>

      <div class="segmented" role="tablist">
        <button class="seg-btn${isManual ? ' active' : ''}" data-sched-mode="manual" type="button">Manual</button>
        <button class="seg-btn${!isManual ? ' active' : ''}" data-sched-mode="auto" type="button">Auto Plan</button>
      </div>

      ${isManual ? `
        <div class="day-strip" role="tablist" aria-label="Days of week">
          ${s.days.map(d => `
            <button class="day-pill${d.id === s.selectedDay ? ' active' : ''}${d.isRest ? ' rest' : ''}" data-sched-day="${d.id}" type="button">
              <span class="d-name">${d.id}</span>
              <span class="d-num tabular">${d.num}</span>
              <span class="d-dot"></span>
            </button>
          `).join('')}
        </div>

        <div class="card" style="padding:14px;">
          <div class="row-between">
            <div style="min-width:0;">
              <div class="section-sub">${dayObj.id} · ${dayObj.isRest ? 'Recovery Day' : 'Training Day'}</div>
              <div style="font-size:17.5px;font-weight:800;margin-top:2px;">${dayObj.focus}</div>
            </div>
            <button class="btn btn-lime btn-sm btn-pill" id="btn-add-exercise" type="button">
              ${ic('plus', 14)} Add Exercise
            </button>
          </div>
          <div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap;">
            <button class="pill" id="btn-edit-day" type="button" style="cursor:pointer;">${ic('edit', 12)} Edit Focus / Rest</button>
            ${dayObj.exercises.length ? `<button class="pill pill-cyan" id="btn-set-today" type="button" style="cursor:pointer;">${ic('play', 11)} Set as Today's Workout</button>` : ''}
          </div>
        </div>

        <div class="col" style="gap:9px;">
          ${dayObj.exercises.length === 0 ? `
            <div class="card" style="text-align:center;padding:28px 16px;">
              <div style="font-size:15px;font-weight:700;">Rest &amp; Recharge Day</div>
              <div class="section-sub" style="margin-top:5px;">Tap "+ Add Exercise" above to schedule mobility or lifting.</div>
            </div>
          ` : dayObj.exercises.map((ex, i) => `
            <div class="exercise-row">
              <div class="motion-thumb">
                ${renderMotionPreview(ex.anim, 'sm')}
                <span class="motion-thumb-badge">LOOP</span>
              </div>
              <div class="ex-meta">
                <div class="ex-title">${ex.name}</div>
                <div class="ex-specs tabular">
                  <span style="color:var(--lime);font-weight:600;">${ex.muscle}</span>
                  <span>· ${ex.sets} × ${ex.reps}</span>
                  <span>· ${ex.rest} rest</span>
                </div>
              </div>
              <div class="ex-actions">
                <button class="icon-btn" style="width:28px;height:28px;" data-move-ex="${i}" data-dir="-1" ${i === 0 ? 'disabled' : ''} title="Move up" type="button">${ic('chevronUp', 14)}</button>
                <button class="icon-btn" style="width:28px;height:28px;" data-move-ex="${i}" data-dir="1" ${i === dayObj.exercises.length - 1 ? 'disabled' : ''} title="Move down" type="button">${ic('chevronDown', 14)}</button>
                <button class="icon-btn danger" style="width:28px;height:28px;" data-del-ex="${i}" title="Delete" type="button">${ic('trash', 13)}</button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : `
        <div class="section-sub" style="padding:0 2px;">Select a split to auto-populate your entire Mon–Sun schedule with sets, reps, rest timers, and motion previews.</div>
        <div class="col" style="gap:11px;">
          ${autoPlans.map(plan => {
            const selected = s.activePlanId === plan.id;
            return `
              <button class="plan-card${selected ? ' selected' : ''}" data-apply-plan="${plan.id}" type="button">
                <div class="row-between">
                  <div>
                    <div style="font-size:15.5px;font-weight:800;">${plan.name}</div>
                    <div class="section-sub" style="margin-top:2px;">${plan.daysPerWeek} · ${plan.duration}</div>
                  </div>
                  <span class="pill${selected ? ' pill-lime' : ''}">${selected ? `${ic('check', 12)} Applied` : plan.level}</span>
                </div>
                <p style="font-size:12px;color:var(--muted);margin-top:8px;line-height:1.4;">${plan.desc}</p>
                <div class="plan-days-preview">
                  ${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((ltr, idx) => {
                    const txt = plan.summary[idx];
                    const isR = txt === 'Rest' || txt === 'Walk';
                    return `<div class="plan-day-chip${isR ? ' rest' : ''}"><b>${ltr}</b>${txt}</div>`;
                  }).join('')}
                </div>
              </button>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  // ===== TAB 3: LEARN =====
  function renderLearn() {
    const l = state.data.learn;
    const muscles = Object.keys(exerciseLibrary);
    const info = exerciseLibrary[l.selectedMuscle];
    const filteredExercises = l.selectedSubMuscle
      ? info.exercises.filter(e => e.target === l.selectedSubMuscle)
      : info.exercises;

    return `
      <header class="screen-header">
        <div>
          <div class="greeting-date">Muscle Anatomy &amp; Form</div>
          <h1 class="screen-title">Learn</h1>
        </div>
        <span class="pill pill-cyan">${info.exercises.length} guides</span>
      </header>

      <div class="chip-scroll" role="tablist" aria-label="Body parts">
        ${muscles.map(m => `
          <button class="chip${m === l.selectedMuscle ? ' active' : ''}" data-select-muscle="${m}" type="button">${m}</button>
        `).join('')}
      </div>

      <section class="anatomy-card">
        <div class="row-between">
          <div>
            <div style="font-size:15.5px;font-weight:800;">${l.selectedMuscle} Anatomy</div>
            <div class="section-sub">Tap diagram regions or sub-muscles</div>
          </div>
          <div class="segmented compact" style="width:116px;flex-shrink:0;">
            <button class="seg-btn${l.viewSide === 'front' ? ' active' : ''}" data-body-side="front" type="button">Front</button>
            <button class="seg-btn${l.viewSide === 'back' ? ' active' : ''}" data-body-side="back" type="button">Back</button>
          </div>
        </div>

        <div class="anatomy-stage">
          <div class="body-svg-wrap" id="anatomy-svg-box">
            ${muscleDiagram.render(l.viewSide, l.selectedMuscle, l.selectedSubMuscle)}
          </div>
          <div class="sub-muscle-list">
            <button class="sub-muscle-btn${!l.selectedSubMuscle ? ' active' : ''}" data-sub-muscle="" type="button">
              <div class="sm-name">All ${l.selectedMuscle}</div>
              <div class="sm-role">Highlight full muscle group</div>
            </button>
            ${info.subMuscles.map(sm => `
              <button class="sub-muscle-btn${l.selectedSubMuscle === sm.id ? ' active' : ''}" data-sub-muscle="${sm.id}" type="button">
                <div class="sm-name">${sm.name}</div>
                <div class="sm-role">${sm.role}</div>
              </button>
            `).join('')}
          </div>
        </div>
      </section>

      <div class="row-between">
        <div class="section-title">${l.selectedMuscle} Exercises</div>
        <span class="section-sub">Tap for animation &amp; fibers</span>
      </div>

      <div class="col" style="gap:9px;">
        ${filteredExercises.map(ex => `
          <button class="exercise-row" data-open-exercise="${ex.id}" type="button" style="width:100%;text-align:left;cursor:pointer;">
            <div class="motion-thumb">
              ${renderMotionPreview(ex.anim, 'sm')}
              <span class="motion-thumb-badge">MP4</span>
            </div>
            <div class="ex-meta">
              <div class="ex-title">${ex.name}</div>
              <div class="ex-specs">
                <span style="color:var(--lime);font-weight:600;">${ex.primary[0]}</span>
                <span>· ${ex.sets}</span>
                <span>· ${ex.level}</span>
              </div>
            </div>
            <span style="color:var(--dim);">${ic('chevronRight', 16)}</span>
          </button>
        `).join('')}
      </div>
    `;
  }

  // ===== TAB 4: DIET (Nutrition + Progress) =====
  function renderDiet() {
    const d = state.data.diet;
    const isNut = d.subTab === 'nutrition';

    return `
      <header class="screen-header">
        <div>
          <div class="greeting-date">${isNut ? 'Daily Fuel & Macros' : 'Body Trend & Check-Ins'}</div>
          <h1 class="screen-title">Diet</h1>
        </div>
        <span class="pill ${isNut ? 'pill-amber' : 'pill-lime'}">${isNut ? state.data.user.goal + ' Mode' : 'Encrypted'}</span>
      </header>

      <div class="segmented">
        <button class="seg-btn${isNut ? ' active' : ''}" data-diet-sub="nutrition" type="button">Nutrition</button>
        <button class="seg-btn${!isNut ? ' active' : ''}" data-diet-sub="progress" type="button">Progress</button>
      </div>

      ${isNut ? renderNutritionView() : renderProgressView()}
    `;
  }

  function renderNutritionView() {
    const d = state.data.diet;
    const allFoods = getAllFoods();
    const totals = getMealTotals();
    const rem = Math.max(0, d.calorieTarget - totals.kcal);
    const calPct = Math.min(100, (totals.kcal / Math.max(1, d.calorieTarget)) * 100);
    const pPct = Math.min(100, (totals.p / Math.max(1, d.proteinTarget)) * 100);
    const cPct = Math.min(100, (totals.c / Math.max(1, d.carbsTarget)) * 100);
    const fPct = Math.min(100, (totals.f / Math.max(1, d.fatTarget)) * 100);

    const q = d.searchQuery.trim().toLowerCase();
    const matches = q
      ? allFoods.filter(f => f.name.toLowerCase().includes(q) || f.cat.toLowerCase().includes(q))
      : [];

    const meals = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
    const w = state.data.user.weightKg;
    const goal = state.data.user.goal;
    const suggestion = goal === 'Cut'
      ? { kcal: Math.round(w * 29.5), p: Math.round(w * 2.2), c: Math.round(w * 3.0), f: Math.round(w * 0.9) }
      : goal === 'Bulk'
      ? { kcal: Math.round(w * 36.5), p: Math.round(w * 2.0), c: Math.round(w * 4.7), f: Math.round(w * 1.0) }
      : { kcal: Math.round(w * 33.0), p: Math.round(w * 2.0), c: Math.round(w * 3.8), f: Math.round(w * 0.95) };

    return `
      <section class="card">
        <div class="cal-summary-top">
          <div>
            <div class="section-sub">Calories Consumed</div>
            <div class="cal-big tabular">${fmtNum(totals.kcal)}</div>
            <div class="cal-of tabular">of ${fmtNum(d.calorieTarget)} kcal target</div>
          </div>
          <div style="text-align:right;">
            <span class="pill pill-amber tabular">${fmtNum(rem)} kcal left</span>
            <div style="margin-top:6px;">
              <button class="inline-link-btn" id="btn-edit-macros" type="button">${ic('edit', 12)} Edit targets</button>
            </div>
          </div>
        </div>
        <div class="bar-track" style="height:10px;">
          <div class="bar-fill" style="width:${calPct}%;background:linear-gradient(90deg,#F59E0B,#FBBF24);"></div>
        </div>
        <div class="macro-bars">
          <div class="macro-col">
            <div class="m-lbl"><span>Protein</span><span class="tabular" style="color:var(--lime);">${totals.p}g</span></div>
            <div class="bar-track"><div class="bar-fill" style="width:${pPct}%;background:var(--lime);"></div></div>
            <div class="section-sub tabular" style="font-size:10.5px;">Goal ${d.proteinTarget}g</div>
          </div>
          <div class="macro-col">
            <div class="m-lbl"><span>Carbs</span><span class="tabular" style="color:var(--cyan);">${totals.c}g</span></div>
            <div class="bar-track"><div class="bar-fill" style="width:${cPct}%;background:var(--cyan);"></div></div>
            <div class="section-sub tabular" style="font-size:10.5px;">Goal ${d.carbsTarget}g</div>
          </div>
          <div class="macro-col">
            <div class="m-lbl"><span>Fat</span><span class="tabular" style="color:var(--coral);">${totals.f}g</span></div>
            <div class="bar-track"><div class="bar-fill" style="width:${fPct}%;background:var(--coral);"></div></div>
            <div class="section-sub tabular" style="font-size:10.5px;">Goal ${d.fatTarget}g</div>
          </div>
        </div>
      </section>

      <div class="search-wrap">
        <div class="search-input-box">
          <span style="color:var(--muted);display:flex;">${ic('search', 17)}</span>
          <input id="food-search-input" type="text" placeholder="Search food (e.g., Rice, Paneer, Chicken Breast, Eggs)" value="${d.searchQuery.replace(/"/g, '&quot;')}" />
          ${q ? `<button id="btn-clear-search" type="button" style="color:var(--muted);display:flex;">${ic('close', 16)}</button>` : ''}
        </div>
        ${q ? `
          <div class="search-results">
            ${matches.length === 0 ? `<div style="padding:14px;text-align:center;font-size:12.5px;color:var(--muted);">No match found. <button class="inline-link-btn" id="btn-custom-food-inline" type="button">+ Create Custom Food</button></div>` :
              matches.map(food => `
                <button class="search-item" data-pick-food="${food.id}" type="button">
                  <div>
                    <div style="font-size:13.5px;font-weight:700;">${food.name}</div>
                    <div class="section-sub">${food.cat} · Raw/Cooked macros</div>
                  </div>
                  <div style="text-align:right;">
                    <div class="tabular" style="font-size:12.5px;font-weight:700;color:var(--amber);">${food.cooked.kcal} kcal</div>
                    <div class="section-sub" style="font-size:10.5px;">per 100g cooked</div>
                  </div>
                </button>
              `).join('')}
          </div>
        ` : `
          <div class="row-between" style="margin-top:8px;flex-wrap:wrap;gap:6px;">
            <div class="row" style="gap:6px;flex-wrap:wrap;">
              ${['Rice', 'Paneer', 'Chicken Breast', 'Eggs'].map(name => {
                const f = allFoods.find(x => x.name === name);
                return `<button class="pill" data-pick-food="${f.id}" type="button" style="font-size:11px;padding:4px 9px;cursor:pointer;">${name}</button>`;
              }).join('')}
            </div>
            <button class="inline-link-btn" id="btn-custom-food" type="button">${ic('plus', 12)} Custom Food</button>
          </div>
        `}
      </div>

      <div class="col" style="gap:10px;">
        ${meals.map(meal => {
          const items = d.mealLogs[meal] || [];
          const mealKcal = Math.round(items.reduce((s, it) => s + it.kcal, 0));
          return `
            <div class="meal-card">
              <div class="row-between">
                <div class="row" style="gap:8px;">
                  <span style="font-size:14.5px;font-weight:700;">${meal}</span>
                  <span class="pill tabular" style="padding:2px 8px;font-size:10.5px;">${mealKcal} kcal</span>
                </div>
                <button class="icon-btn" style="width:28px;height:28px;color:var(--lime);" data-quick-meal="${meal}" title="Add food to ${meal}" type="button">${ic('plus', 14)}</button>
              </div>
              ${items.length === 0 ? `<div class="section-sub" style="margin-top:7px;">No items logged yet — tap + to add.</div>` :
                items.map((it, idx) => `
                  <div class="meal-item">
                    <div style="min-width:0;">
                      <div style="font-size:13px;font-weight:600;">${it.name} <span style="color:var(--dim);font-weight:500;">· ${it.grams}g ${it.mode}</span></div>
                      <div class="section-sub tabular" style="font-size:11px;">P ${Math.round(it.p)}g · C ${Math.round(it.c)}g · F ${Math.round(it.f)}g</div>
                    </div>
                    <div class="row" style="gap:8px;flex-shrink:0;">
                      <span class="tabular" style="font-size:12.5px;font-weight:700;color:var(--amber);">${Math.round(it.kcal)}</span>
                      <button class="icon-btn danger" style="width:24px;height:24px;border-radius:7px;" data-del-meal="${meal}" data-del-idx="${idx}" type="button">${ic('close', 12)}</button>
                    </div>
                  </div>
                `).join('')}
            </div>
          `;
        }).join('')}
      </div>

      <section class="card" style="background:linear-gradient(155deg,#171D26,#12161D);border-color:rgba(245,158,11,0.28);">
        <div class="row-between">
          <div>
            <div style="font-size:14.5px;font-weight:800;">Daily Plan Suggestion</div>
            <div class="section-sub">Based on ${w.toFixed(1)} kg body weight</div>
          </div>
          <span class="pill pill-amber">${goal}</span>
        </div>
        <div class="segmented compact" style="margin-top:11px;">
          ${['Cut', 'Maintain', 'Bulk'].map(g => `
            <button class="seg-btn${goal === g ? ' active' : ''}" data-set-goal="${g}" type="button">${g}</button>
          `).join('')}
        </div>
        <div class="macro-grid-5" style="grid-template-columns:repeat(4,1fr);margin-top:11px;">
          <div class="macro-box"><div class="mv tabular" style="color:var(--amber);">${fmtNum(suggestion.kcal)}</div><div class="ml">kcal</div></div>
          <div class="macro-box"><div class="mv tabular" style="color:var(--lime);">${suggestion.p}g</div><div class="ml">Protein</div></div>
          <div class="macro-box"><div class="mv tabular" style="color:var(--cyan);">${suggestion.c}g</div><div class="ml">Carbs</div></div>
          <div class="macro-box"><div class="mv tabular" style="color:var(--coral);">${suggestion.f}g</div><div class="ml">Fat</div></div>
        </div>
        <div class="row-between" style="margin-top:10px;">
          <span style="font-size:11px;color:var(--dim);">Wellness estimate — adjust anytime</span>
          <button class="btn btn-sm btn-secondary" id="btn-apply-goal-targets" type="button" style="padding:5px 10px;font-size:11px;">Apply Target</button>
        </div>
      </section>
    `;
  }

  function renderProgressView() {
    const p = state.data.progress;
    const u = p.unit;
    const ws = p.weights;
    const currKg = ws[ws.length - 1].kg;
    const lastWkKg = ws[Math.max(0, ws.length - 8)].kg;
    const factor = u === 'lb' ? 2.20462 : 1;
    const diff = ((currKg - lastWkKg) * factor).toFixed(1);
    const diffStr = Number(diff) <= 0 ? `${diff} ${u}` : `+${diff} ${u}`;
    const latestUploaded = [...p.photos].reverse().find(x => x.dataUrl);

    return `
      <section class="card">
        <div class="row-between">
          <div>
            <div class="section-sub">Daily Weight Check-In</div>
            <div class="row" style="align-items:baseline;gap:8px;margin-top:4px;">
              <div class="bp-weight tabular">${kgToDisplay(currKg, u)}<span>${u}</span></div>
              <span class="pill pill-emerald" style="font-size:11px;">${ic('trendDown', 12)} ${diffStr}</span>
            </div>
          </div>
          <div class="segmented compact" style="width:86px;flex-shrink:0;">
            <button class="seg-btn${u === 'kg' ? ' active' : ''}" data-weight-unit="kg" type="button">kg</button>
            <button class="seg-btn${u === 'lb' ? ' active' : ''}" data-weight-unit="lb" type="button">lb</button>
          </div>
        </div>

        <div class="row" style="margin-top:12px;">
          <input id="weight-input" class="input-field tabular" type="number" step="0.1" placeholder="Enter today's weight (${u})" value="${kgToDisplay(currKg, u)}" />
          <button class="btn btn-lime btn-sm" id="btn-log-weight" type="button" style="white-space:nowrap;padding:10px 13px;">+ Log Today</button>
        </div>

        <div style="margin-top:14px;">
          <div class="row-between" style="margin-bottom:6px;">
            <div class="section-sub" style="font-weight:600;color:var(--text-soft);">Daily vs 7-Day Rolling Avg</div>
            <span class="pill" style="font-size:10px;padding:3px 7px;">Last Wk vs This Wk: <b class="tabular" style="color:var(--emerald);">${diffStr}</b></span>
          </div>
          ${charts.renderWeightChart(ws, u)}
          <div class="row" style="justify-content:center;gap:16px;margin-top:6px;font-size:11px;color:var(--muted);">
            <span class="row" style="gap:5px;"><span style="width:12px;height:2px;background:var(--cyan);display:inline-block;"></span> Daily Weight</span>
            <span class="row" style="gap:5px;"><span style="width:12px;height:2.5px;background:var(--lime);display:inline-block;"></span> 7-Day Rolling Avg</span>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="row-between" style="margin-bottom:10px;">
          <div>
            <div style="font-size:15px;font-weight:800;">Progress Photos</div>
            <div class="section-sub">Drag slider to compare Week 1 vs Week 4</div>
          </div>
          <span class="pill" style="border-color:rgba(52,211,153,0.35);color:var(--emerald);font-size:10.5px;">
            ${ic('lock', 11)} Encrypted &amp; Private
          </span>
        </div>

        <div class="compare-frame" id="compare-frame">
          <div class="compare-layer compare-before">
            ${muscleDiagram.renderSilhouette('week1')}
          </div>
          <div class="compare-layer compare-after" id="compare-after" style="clip-path:inset(0 0 0 ${p.comparePos}%);">
            ${latestUploaded ? `<img src="${latestUploaded.dataUrl}" alt="Latest progress check-in" class="compare-photo-img" />` : muscleDiagram.renderSilhouette('week4')}
          </div>
          <span class="compare-label left">Week 1</span>
          <span class="compare-label right">${latestUploaded ? latestUploaded.label : 'Week 4'}</span>
          <div class="compare-divider" id="compare-divider" style="left:${p.comparePos}%;"></div>
          <div class="compare-handle" id="compare-handle" style="left:${p.comparePos}%;">${ic('sliders', 16)}</div>
        </div>

        <div class="photo-timeline">
          ${p.photos.slice(-3).map(ph => `
            <div class="photo-tile">
              ${ph.dataUrl ? `<img src="${ph.dataUrl}" alt="${ph.label}" style="width:100%;height:54px;object-fit:cover;border-radius:8px;margin-bottom:5px;" />` : ''}
              <div style="font-size:11.5px;font-weight:700;">${ph.label}</div>
              <div class="section-sub" style="font-size:10px;">${ph.pose} · ${ph.date}</div>
              <div class="tabular" style="font-size:11px;font-weight:700;color:var(--lime);margin-top:3px;">${ph.weight}</div>
            </div>
          `).join('')}
        </div>

        <button class="btn btn-secondary btn-full" id="btn-add-photo" type="button" style="margin-top:12px;">
          ${ic('camera', 15)} + Add Check-In Photo
        </button>
      </section>
    `;
  }

  // ===== TAB 5: GROUPS =====
  function renderGroups() {
    const g = state.data.groups;
    const activeRoom = g.rooms.find(r => r.id === g.activeRoomId);

    if (!activeRoom) {
      return `
        <header class="screen-header">
          <div>
            <div class="greeting-date">Accountability &amp; Friendly Rivalry</div>
            <h1 class="screen-title">Challenge Rooms</h1>
          </div>
        </header>

        <div class="row" style="gap:9px;">
          <button class="btn btn-lime" id="btn-create-room" type="button" style="flex:1.15;">
            ${ic('plus', 15)} Create Room
          </button>
          <button class="btn btn-secondary" id="btn-join-room" type="button" style="flex:1;">
            ${ic('key', 14)} Join via Code
          </button>
        </div>

        <div class="col" style="gap:11px;">
          ${g.rooms.map(room => {
            const { rank, total } = getRoomRank(room, 'week');
            return `
              <button class="room-card" data-open-room="${room.id}" type="button">
                <div class="row-between" style="align-items:flex-start;">
                  <div>
                    <div style="font-size:16.5px;font-weight:800;">${room.name}</div>
                    <div class="section-sub" style="margin-top:3px;">${room.challenges.length} active challenges · ${room.daysLeft} days left</div>
                  </div>
                  <span class="rank-badge tabular">#${rank} of ${total}</span>
                </div>

                <div class="row-between" style="margin-top:14px;">
                  <div class="avatar-stack">
                    ${room.members.slice(0, 5).map(m => `
                      <div class="avatar" style="background:${m.color};">${m.init}</div>
                    `).join('')}
                    ${room.members.length > 5 ? `<div class="avatar" style="background:var(--surface-3);color:var(--text-soft);font-size:9.5px;">+${room.members.length - 5}</div>` : ''}
                  </div>
                  <span class="row" style="font-size:12px;font-weight:700;color:var(--lime);gap:4px;">
                    Open Room ${ic('chevronRight', 15)}
                  </span>
                </div>
              </button>
            `;
          }).join('')}
        </div>

        <div class="card-subtle" style="font-size:12px;color:var(--muted);">
          Invite tip: share your room code or test <b style="color:var(--cyan);">Join via Code</b> with sample code <b class="tabular" style="color:var(--lime);">IRON-402</b>.
        </div>
      `;
    }

    const { rank, total, sorted } = getRoomRank(activeRoom, g.lbFilter);
    const sub = g.roomSubTab;

    return `
      <div class="row" style="gap:10px;">
        <button class="icon-btn" id="btn-back-rooms" type="button" title="Back to rooms">${ic('chevronLeft', 18)}</button>
        <div style="flex:1;min-width:0;">
          <div style="font-size:19px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${activeRoom.name}</div>
          <div class="section-sub tabular">Code: <b style="color:var(--cyan);">${activeRoom.code}</b> · #${rank} of ${total} · ${activeRoom.daysLeft}d left</div>
        </div>
        <button class="icon-btn" id="btn-copy-code" data-code="${activeRoom.code}" title="Copy invite code" type="button">${ic('copy', 15)}</button>
        ${g.rooms.length > 1 ? `<button class="icon-btn danger" id="btn-leave-room" title="Leave room" type="button">${ic('trash', 14)}</button>` : ''}
      </div>

      <div class="segmented">
        <button class="seg-btn${sub === 'challenges' ? ' active' : ''}" data-room-sub="challenges" type="button">Challenges</button>
        <button class="seg-btn${sub === 'leaderboard' ? ' active' : ''}" data-room-sub="leaderboard" type="button">Leaderboard</button>
        <button class="seg-btn${sub === 'feed' ? ' active' : ''}" data-room-sub="feed" type="button">Activity Feed</button>
      </div>

      ${sub === 'challenges' ? `
        <div class="col" style="gap:10px;">
          ${activeRoom.challenges.map(ch => {
            const myStr = ch.type === 'time' ? fmtTime(ch.myBest) : `${ch.myBest} reps`;
            const leadStr = ch.type === 'time' ? fmtTime(ch.leaderScore) : `${ch.leaderScore} reps`;
            const pct = Math.min(100, (ch.myBest / Math.max(1, ch.leaderScore)) * 100);
            return `
              <div class="challenge-card">
                <div class="row-between">
                  <div>
                    <div style="font-size:15.5px;font-weight:800;">${ch.title}</div>
                    <div class="section-sub">${ch.type === 'time' ? 'Duration hold' : 'Repetition challenge'} · Leader: ${ch.leaderName}</div>
                  </div>
                  <span class="pill" style="font-size:10.5px;">${ic('clock', 11)} ${ch.timeLeft}</span>
                </div>
                <div class="challenge-stats">
                  <div class="ch-stat"><div class="lbl">Your Best</div><div class="val tabular" style="color:var(--lime);">${myStr}</div></div>
                  <div class="ch-stat"><div class="lbl">Leader</div><div class="val tabular" style="color:var(--amber);">${leadStr}</div></div>
                  <div class="ch-stat"><div class="lbl">Gap</div><div class="val tabular" style="color:var(--cyan);">${ch.myBest >= ch.leaderScore ? 'Leading' : (ch.type === 'time' ? fmtTime(ch.leaderScore - ch.myBest) : `${ch.leaderScore - ch.myBest} left`)}</div></div>
                </div>
                <div class="bar-track" style="margin-bottom:12px;">
                  <div class="bar-fill" style="width:${pct}%;background:var(--lime);"></div>
                </div>
                <button class="btn btn-lime btn-full btn-sm" data-log-attempt="${ch.id}" type="button" style="padding:10px;">
                  ${ic('plus', 14)} Log Attempt
                </button>
              </div>
            `;
          }).join('')}
        </div>
      ` : sub === 'leaderboard' ? `
        <div class="row" style="gap:7px;">
          <button class="chip${g.lbFilter === 'week' ? ' active' : ''}" data-lb-filter="week" type="button">This Week</button>
          <button class="chip${g.lbFilter === 'all' ? ' active' : ''}" data-lb-filter="all" type="button">All Time</button>
        </div>
        <div class="col" style="gap:8px;">
          ${sorted.map((m, idx) => {
            const r = idx + 1;
            const pts = g.lbFilter === 'week' ? m.weekPts : m.allPts;
            const rCls = r <= 3 ? ` rank-${r}` : '';
            return `
              <div class="lb-row${rCls}${m.id === 'me' ? ' is-me' : ''}">
                <div class="lb-rank tabular">${r <= 3 ? `#${r}` : r}</div>
                <div class="avatar lg" style="background:${m.color};">${m.init}</div>
                <div style="flex:1;min-width:0;">
                  <div style="font-size:14px;font-weight:700;">${m.name}</div>
                  <div class="section-sub">${ic('flame', 11)} ${m.streak}d streak</div>
                </div>
                <div style="text-align:right;">
                  <div class="tabular" style="font-size:15.5px;font-weight:800;color:${r === 1 ? 'var(--gold)' : m.id === 'me' ? 'var(--lime)' : 'var(--text)'};">${fmtNum(pts)}</div>
                  <div class="section-sub" style="font-size:10px;">PTS</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <form class="feed-composer" id="feed-post-form">
          <input id="feed-post-input" type="text" placeholder="Share a PR, pump check, or hype note..." />
          <button class="btn btn-lime btn-sm btn-pill" type="submit" style="padding:7px 11px;">${ic('send', 13)}</button>
        </form>
        <div class="col" style="gap:9px;">
          ${activeRoom.feed.map(item => `
            <div class="feed-item">
              <div class="avatar lg" style="background:${item.color};">${item.init}</div>
              <div style="flex:1;min-width:0;">
                <div style="font-size:13px;line-height:1.4;"><b>${item.user}</b> ${item.text}</div>
                <div class="section-sub" style="font-size:11px;margin-top:2px;">${item.time}</div>
                <div class="reactions">
                  ${item.reactions.map((rx, rIdx) => `
                    <button class="react-btn${rx.active ? ' active' : ''}" data-react-feed="${item.id}" data-react-idx="${rIdx}" type="button">
                      <span>${rx.e}</span>
                      <span class="tabular">${rx.count}</span>
                    </button>
                  `).join('')}
                  <button class="react-btn" data-add-react="${item.id}" type="button" title="Add flame reaction">+ 🔥</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    `;
  }

  // ===== Bind Screen Events =====
  function bindScreenEvents() {
    // Home events
    const syncBtn = document.getElementById('btn-sync-health');
    if (syncBtn) {
      syncBtn.addEventListener('click', () => {
        if (state.syncing) return;
        state.syncing = true;
        renderScreen();
        setTimeout(() => {
          state.syncing = false;
          state.data.user.lastSynced = 'Just now';
          state.data.home.walked.value = Number(Math.min(state.data.home.walked.goal + 2, state.data.home.walked.value + 0.2).toFixed(1));
          syncTodayWeeklyBar();
          persist();
          showToast('Health data synced · +0.2 km steps imported');
          renderScreen();
        }, 850);
      });
    }

    const editGoalsBtn = document.getElementById('btn-edit-goals');
    if (editGoalsBtn) editGoalsBtn.addEventListener('click', openEditGoalsModal);

    screenRoot.querySelectorAll('[data-kpi-bump]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.kpiBump;
        const kpi = state.data.home[key];
        if (key === 'calories') {
          kpi.value = kpi.value + 50;
          showToast(`Logged +50 kcal burned (${kpi.value} kcal)`);
        } else {
          kpi.value = Number((kpi.value + 0.5).toFixed(1));
          showToast(`Logged +0.5 km ${key} (${kpi.value} km)`);
        }
        syncTodayWeeklyBar();
        persist();
        renderScreen();
      });
    });

    screenRoot.querySelectorAll('[data-chart-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.data.home.chartMode = btn.dataset.chartMode;
        persist();
        renderScreen();
      });
    });

    screenRoot.querySelectorAll('[data-bar-idx]').forEach(g => {
      g.addEventListener('click', () => {
        state.data.home.selectedBarIdx = Number(g.dataset.barIdx);
        persist();
        renderScreen();
      });
    });

    const startW = document.getElementById('btn-start-workout');
    if (startW) startW.addEventListener('click', openWorkoutModal);

    const jumpP = document.getElementById('btn-jump-progress');
    if (jumpP) jumpP.addEventListener('click', () => setTab('diet', { subTab: 'progress' }));

    // Schedule events
    screenRoot.querySelectorAll('[data-sched-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.data.schedule.mode = btn.dataset.schedMode;
        persist();
        renderScreen();
      });
    });

    screenRoot.querySelectorAll('[data-sched-day]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.data.schedule.selectedDay = btn.dataset.schedDay;
        persist();
        renderScreen();
      });
    });

    const addExBtn = document.getElementById('btn-add-exercise');
    if (addExBtn) addExBtn.addEventListener('click', openAddExerciseModal);

    const editDayBtn = document.getElementById('btn-edit-day');
    if (editDayBtn) editDayBtn.addEventListener('click', openEditDayModal);

    const setTodayBtn = document.getElementById('btn-set-today');
    if (setTodayBtn) {
      setTodayBtn.addEventListener('click', () => {
        const day = state.data.schedule.days.find(d => d.id === state.data.schedule.selectedDay);
        if (!day || !day.exercises.length) return;
        const muscles = [...new Set(day.exercises.map(e => e.muscle))].slice(0, 4);
        state.data.home.todayWorkout = {
          title: day.focus,
          subtitle: `${day.exercises.length} exercises · ~${Math.max(25, day.exercises.length * 10)} min · From ${day.id}`,
          muscles,
          exercises: day.exercises.map(e => ({
            name: e.name,
            sets: parseInt(e.sets, 10) || 3,
            reps: e.reps,
            rest: e.rest,
            weight: 'Working wt',
            anim: e.anim,
          })),
        };
        persist();
        showToast(`Set ${day.id} (${day.focus}) as Today's Workout!`);
      });
    }

    screenRoot.querySelectorAll('[data-move-ex]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.moveEx);
        const dir = Number(btn.dataset.dir);
        const day = state.data.schedule.days.find(d => d.id === state.data.schedule.selectedDay);
        const arr = day.exercises;
        const target = idx + dir;
        if (target < 0 || target >= arr.length) return;
        [arr[idx], arr[target]] = [arr[target], arr[idx]];
        persist();
        renderScreen();
      });
    });

    screenRoot.querySelectorAll('[data-del-ex]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.delEx);
        const day = state.data.schedule.days.find(d => d.id === state.data.schedule.selectedDay);
        const removed = day.exercises.splice(idx, 1)[0];
        persist();
        showToast(`Removed ${removed.name}`);
        renderScreen();
      });
    });

    screenRoot.querySelectorAll('[data-apply-plan]').forEach(btn => {
      btn.addEventListener('click', () => {
        const plan = autoPlans.find(p => p.id === btn.dataset.applyPlan);
        if (!plan) return;
        state.data.schedule.activePlanId = plan.id;
        state.data.schedule.days.forEach(d => {
          const pDay = plan.schedule[d.id];
          d.focus = pDay.focus;
          d.isRest = pDay.isRest;
          d.exercises = pDay.exercises.map((e, i) => ({ ...e, id: `${plan.id}-${d.id}-${i}` }));
        });
        state.data.schedule.mode = 'manual';
        state.data.schedule.selectedDay = 'Mon';
        persist();
        showToast(`Auto-populated Mon–Sun with ${plan.name}`);
        renderScreen();
      });
    });

    // Learn events
    screenRoot.querySelectorAll('[data-select-muscle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const m = btn.dataset.selectMuscle;
        state.data.learn.selectedMuscle = m;
        state.data.learn.selectedSubMuscle = null;
        state.data.learn.viewSide = exerciseLibrary[m].defaultSide;
        persist();
        renderScreen();
      });
    });

    screenRoot.querySelectorAll('[data-body-side]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.data.learn.viewSide = btn.dataset.bodySide;
        persist();
        renderScreen();
      });
    });

    screenRoot.querySelectorAll('[data-muscle]').forEach(g => {
      g.addEventListener('click', () => {
        const m = g.dataset.muscle;
        if (exerciseLibrary[m]) {
          state.data.learn.selectedMuscle = m;
          state.data.learn.selectedSubMuscle = null;
          persist();
          renderScreen();
        }
      });
    });

    screenRoot.querySelectorAll('[data-sub-muscle]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.data.learn.selectedSubMuscle = btn.dataset.subMuscle || null;
        persist();
        renderScreen();
      });
    });

    screenRoot.querySelectorAll('[data-open-exercise]').forEach(btn => {
      btn.addEventListener('click', () => openExerciseDetailModal(btn.dataset.openExercise));
    });

    // Diet events
    screenRoot.querySelectorAll('[data-diet-sub]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.data.diet.subTab = btn.dataset.dietSub;
        persist();
        renderScreen();
      });
    });

    const editMacrosBtn = document.getElementById('btn-edit-macros');
    if (editMacrosBtn) editMacrosBtn.addEventListener('click', openEditMacrosModal);

    const customFoodBtn = document.getElementById('btn-custom-food');
    if (customFoodBtn) customFoodBtn.addEventListener('click', openCustomFoodModal);

    const customFoodInline = document.getElementById('btn-custom-food-inline');
    if (customFoodInline) customFoodInline.addEventListener('click', openCustomFoodModal);

    const foodInput = document.getElementById('food-search-input');
    if (foodInput) {
      foodInput.addEventListener('input', e => {
        state.data.diet.searchQuery = e.target.value;
        const pos = e.target.selectionStart;
        renderScreen();
        const nextInput = document.getElementById('food-search-input');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(pos, pos);
        }
      });
    }

    const clearSearch = document.getElementById('btn-clear-search');
    if (clearSearch) {
      clearSearch.addEventListener('click', () => {
        state.data.diet.searchQuery = '';
        renderScreen();
      });
    }

    screenRoot.querySelectorAll('[data-pick-food]').forEach(btn => {
      btn.addEventListener('click', () => openMacroModal(btn.dataset.pickFood));
    });

    screenRoot.querySelectorAll('[data-quick-meal]').forEach(btn => {
      btn.addEventListener('click', () => openMacroModal(getAllFoods()[0].id, btn.dataset.quickMeal));
    });

    screenRoot.querySelectorAll('[data-del-meal]').forEach(btn => {
      btn.addEventListener('click', () => {
        const meal = btn.dataset.delMeal;
        const idx = Number(btn.dataset.delIdx);
        const rem = state.data.diet.mealLogs[meal].splice(idx, 1)[0];
        persist();
        showToast(`Removed ${rem.name} from ${meal}`);
        renderScreen();
      });
    });

    screenRoot.querySelectorAll('[data-set-goal]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.data.user.goal = btn.dataset.setGoal;
        persist();
        renderScreen();
      });
    });

    const applyGoal = document.getElementById('btn-apply-goal-targets');
    if (applyGoal) {
      applyGoal.addEventListener('click', () => {
        const w = state.data.user.weightKg;
        const g = state.data.user.goal;
        const s = g === 'Cut'
          ? { kcal: Math.round(w * 29.5), p: Math.round(w * 2.2), c: Math.round(w * 3.0), f: Math.round(w * 0.9) }
          : g === 'Bulk'
          ? { kcal: Math.round(w * 36.5), p: Math.round(w * 2.0), c: Math.round(w * 4.7), f: Math.round(w * 1.0) }
          : { kcal: Math.round(w * 33.0), p: Math.round(w * 2.0), c: Math.round(w * 3.8), f: Math.round(w * 0.95) };
        state.data.diet.calorieTarget = s.kcal;
        state.data.diet.proteinTarget = s.p;
        state.data.diet.carbsTarget = s.c;
        state.data.diet.fatTarget = s.f;
        persist();
        showToast(`Updated daily target for ${g} (${fmtNum(s.kcal)} kcal)`);
        renderScreen();
      });
    }

    // Progress events
    screenRoot.querySelectorAll('[data-weight-unit]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.data.progress.unit = btn.dataset.weightUnit;
        persist();
        renderScreen();
      });
    });

    const logWeightBtn = document.getElementById('btn-log-weight');
    if (logWeightBtn) {
      logWeightBtn.addEventListener('click', () => {
        const inp = document.getElementById('weight-input');
        const val = parseFloat(inp.value);
        if (!val || val < 25 || val > 350) {
          showToast('Enter a valid weight value');
          return;
        }
        const kg = state.data.progress.unit === 'lb' ? val / 2.20462 : val;
        const arr = state.data.progress.weights;
        arr[arr.length - 1].kg = Number(kg.toFixed(1));
        state.data.user.weightKg = Number(kg.toFixed(1));
        persist();
        showToast(`Logged today's weight: ${val.toFixed(1)} ${state.data.progress.unit}`);
        renderScreen();
      });
    }

    const addPhotoBtn = document.getElementById('btn-add-photo');
    if (addPhotoBtn) addPhotoBtn.addEventListener('click', openAddPhotoModal);

    bindCompareSlider();

    // Groups events
    const createRoomBtn = document.getElementById('btn-create-room');
    if (createRoomBtn) createRoomBtn.addEventListener('click', openCreateRoomModal);

    const joinRoomBtn = document.getElementById('btn-join-room');
    if (joinRoomBtn) joinRoomBtn.addEventListener('click', openJoinRoomModal);

    screenRoot.querySelectorAll('[data-open-room]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.data.groups.activeRoomId = btn.dataset.openRoom;
        state.data.groups.roomSubTab = 'challenges';
        persist();
        renderScreen();
      });
    });

    const backRooms = document.getElementById('btn-back-rooms');
    if (backRooms) {
      backRooms.addEventListener('click', () => {
        state.data.groups.activeRoomId = null;
        persist();
        renderScreen();
      });
    }

    const leaveRoomBtn = document.getElementById('btn-leave-room');
    if (leaveRoomBtn) {
      leaveRoomBtn.addEventListener('click', () => {
        const room = state.data.groups.rooms.find(r => r.id === state.data.groups.activeRoomId);
        if (!room) return;
        state.data.groups.rooms = state.data.groups.rooms.filter(r => r.id !== room.id);
        state.data.groups.activeRoomId = null;
        persist();
        showToast(`Left "${room.name}"`);
        renderScreen();
      });
    }

    const copyCode = document.getElementById('btn-copy-code');
    if (copyCode) {
      copyCode.addEventListener('click', () => {
        const code = copyCode.dataset.code;
        if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
        showToast(`Invite code ${code} copied`);
      });
    }

    screenRoot.querySelectorAll('[data-room-sub]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.data.groups.roomSubTab = btn.dataset.roomSub;
        persist();
        renderScreen();
      });
    });

    screenRoot.querySelectorAll('[data-lb-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.data.groups.lbFilter = btn.dataset.lbFilter;
        persist();
        renderScreen();
      });
    });

    screenRoot.querySelectorAll('[data-log-attempt]').forEach(btn => {
      btn.addEventListener('click', () => openLogAttemptModal(btn.dataset.logAttempt));
    });

    const feedForm = document.getElementById('feed-post-form');
    if (feedForm) {
      feedForm.addEventListener('submit', e => {
        e.preventDefault();
        const inp = document.getElementById('feed-post-input');
        const txt = inp.value.trim();
        if (!txt) return;
        const room = state.data.groups.rooms.find(r => r.id === state.data.groups.activeRoomId);
        room.feed.unshift({
          id: 'fp-' + Date.now(),
          user: 'You (Teja)',
          init: 'TJ',
          color: '#38BDF8',
          text: txt,
          time: 'Just now',
          reactions: [{ e: '🔥', count: 1, active: true }],
        });
        persist();
        renderScreen();
      });
    }

    screenRoot.querySelectorAll('[data-react-feed]').forEach(btn => {
      btn.addEventListener('click', () => {
        const room = state.data.groups.rooms.find(r => r.id === state.data.groups.activeRoomId);
        const item = room.feed.find(f => f.id === btn.dataset.reactFeed);
        const rx = item.reactions[Number(btn.dataset.reactIdx)];
        rx.active = !rx.active;
        rx.count += rx.active ? 1 : -1;
        persist();
        renderScreen();
      });
    });

    screenRoot.querySelectorAll('[data-add-react]').forEach(btn => {
      btn.addEventListener('click', () => {
        const room = state.data.groups.rooms.find(r => r.id === state.data.groups.activeRoomId);
        const item = room.feed.find(f => f.id === btn.dataset.addReact);
        const existing = item.reactions.find(r => r.e === '🔥');
        if (existing) {
          if (!existing.active) { existing.active = true; existing.count++; }
        } else {
          item.reactions.push({ e: '🔥', count: 1, active: true });
        }
        persist();
        renderScreen();
      });
    });
  }

  // ===== Draggable Before/After Compare Slider =====
  function bindCompareSlider() {
    const frame = document.getElementById('compare-frame');
    if (!frame) return;
    const after = document.getElementById('compare-after');
    const divider = document.getElementById('compare-divider');
    const handle = document.getElementById('compare-handle');
    let dragging = false;

    function updateFromClientX(clientX) {
      const rect = frame.getBoundingClientRect();
      const pct = Math.max(6, Math.min(94, ((clientX - rect.left) / rect.width) * 100));
      state.data.progress.comparePos = pct;
      after.style.clipPath = `inset(0 0 0 ${pct}%)`;
      divider.style.left = `${pct}%`;
      handle.style.left = `${pct}%`;
    }

    frame.addEventListener('pointerdown', e => {
      dragging = true;
      frame.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    });
    frame.addEventListener('pointermove', e => {
      if (dragging) updateFromClientX(e.clientX);
    });
    frame.addEventListener('pointerup', () => { dragging = false; persist(); });
    frame.addEventListener('pointercancel', () => { dragging = false; });
  }

  // ===== Modal Helpers =====
  function openSheet(title, bodyHtml, onBind) {
    modalBackdrop.hidden = false;
    modalHost.hidden = false;
    modalHost.innerHTML = `
      <div class="sheet" role="dialog" aria-modal="true">
        <div class="sheet-handle"></div>
        <div class="sheet-header">
          <div class="sheet-title">${title}</div>
          <button class="icon-btn" id="sheet-close" type="button" style="width:30px;height:30px;">${ic('close', 15)}</button>
        </div>
        <div class="sheet-body">${bodyHtml}</div>
      </div>
    `;
    modalHost.querySelector('#sheet-close').addEventListener('click', closeSheet);
    if (onBind) onBind(modalHost);
  }

  function closeSheet() {
    stopPlankTimer();
    stopRestTimer();
    modalBackdrop.hidden = true;
    modalHost.hidden = true;
    modalHost.innerHTML = '';
  }

  modalBackdrop.addEventListener('click', closeSheet);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !modalHost.hidden) closeSheet();
  });

  // ===== Modal: Edit Daily Goals (Home) =====
  function openEditGoalsModal() {
    const h = state.data.home;
    openSheet('Edit Daily Goals', `
      <div><div class="section-sub" style="margin-bottom:5px;">Walked Goal (km)</div><input class="input-field tabular" id="g-walk" type="number" step="0.5" value="${h.walked.goal}" /></div>
      <div><div class="section-sub" style="margin-bottom:5px;">Ran Goal (km)</div><input class="input-field tabular" id="g-run" type="number" step="0.5" value="${h.ran.goal}" /></div>
      <div><div class="section-sub" style="margin-bottom:5px;">Calories Burned Goal (kcal)</div><input class="input-field tabular" id="g-cal" type="number" step="50" value="${h.calories.goal}" /></div>
      <button class="btn btn-lime btn-full" id="btn-save-goals" type="button">Save Goals</button>
    `, host => {
      host.querySelector('#btn-save-goals').addEventListener('click', () => {
        h.walked.goal = Math.max(1, parseFloat(host.querySelector('#g-walk').value) || 8);
        h.ran.goal = Math.max(1, parseFloat(host.querySelector('#g-run').value) || 5);
        h.calories.goal = Math.max(100, parseInt(host.querySelector('#g-cal').value, 10) || 850);
        persist();
        closeSheet();
        showToast('Daily goals updated');
        renderScreen();
      });
    });
  }

  // ===== Modal: Live Workout Session with Rest Countdown (Home) =====
  function openWorkoutModal() {
    const w = state.data.home.todayWorkout;
    const completed = {};
    const startedAt = Date.now();
    stopRestTimer();

    function parseRestSeconds(str) {
      const m = String(str).match(/\d+/);
      return m ? Number(m[0]) : 60;
    }

    function renderBody() {
      const totalSets = w.exercises.reduce((s, e) => s + e.sets, 0);
      const doneSets = Object.values(completed).filter(Boolean).length;
      return `
        <div class="card-subtle row-between">
          <div>
            <div style="font-size:13px;font-weight:700;">Session Progress</div>
            <div class="section-sub tabular">${doneSets} of ${totalSets} sets completed</div>
          </div>
          <span class="pill pill-lime tabular">${Math.round((doneSets / Math.max(1, totalSets)) * 100)}%</span>
        </div>

        ${state.restTimer.remainingSec > 0 ? `
          <div class="rest-banner" id="rest-banner">
            <div>
              <div style="font-size:11px;font-weight:700;color:var(--cyan);text-transform:uppercase;">Rest Timer</div>
              <div class="rest-banner-time tabular" id="rest-time-txt">${fmtClock(state.restTimer.remainingSec)}</div>
            </div>
            <div class="row" style="gap:6px;">
              <button class="btn btn-secondary btn-sm" id="rest-plus-15" type="button">+15s</button>
              <button class="btn btn-ghost btn-sm" id="rest-skip" type="button">Skip</button>
            </div>
          </div>
        ` : ''}

        <div class="col" style="gap:9px;">
          ${w.exercises.map((ex, ei) => {
            const allDone = Array.from({ length: ex.sets }).every((_, si) => completed[`${ei}-${si}`]);
            return `
              <div class="workout-ex-item${allDone ? ' done' : ''}">
                <div class="motion-thumb" style="width:46px;height:46px;">${renderMotionPreview(ex.anim, 'sm')}</div>
                <div style="flex:1;">
                  <div style="font-size:13.5px;font-weight:700;">${ex.name}</div>
                  <div class="section-sub tabular">${ex.weight} · ${ex.reps} reps · ${ex.rest} rest</div>
                  <div class="set-chips">
                    ${Array.from({ length: ex.sets }).map((_, si) => {
                      const k = `${ei}-${si}`;
                      return `<button class="set-chip${completed[k] ? ' done' : ''}" data-set-key="${k}" data-rest="${parseRestSeconds(ex.rest)}" type="button">Set ${si + 1}</button>`;
                    }).join('')}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
        <button class="btn btn-lime btn-full" id="btn-finish-workout" type="button">${ic('check', 15)} Complete Workout</button>
      `;
    }

    openSheet(w.title, renderBody(), host => {
      function startRest(sec) {
        stopRestTimer();
        state.restTimer.remainingSec = sec;
        state.restTimer.running = true;
        state.restTimer.interval = setInterval(() => {
          state.restTimer.remainingSec -= 1;
          const el = host.querySelector('#rest-time-txt');
          if (state.restTimer.remainingSec <= 0) {
            stopRestTimer();
            const body = host.querySelector('.sheet-body');
            if (body) { body.innerHTML = renderBody(); bind(); }
            showToast('Rest complete — start your next set!');
          } else if (el) {
            el.textContent = fmtClock(state.restTimer.remainingSec);
          }
        }, 1000);
      }

      function bind() {
        host.querySelectorAll('[data-set-key]').forEach(btn => {
          btn.addEventListener('click', () => {
            const k = btn.dataset.setKey;
            const nowDone = !completed[k];
            completed[k] = nowDone;
            if (nowDone) startRest(Number(btn.dataset.rest) || 60);
            host.querySelector('.sheet-body').innerHTML = renderBody();
            bind();
          });
        });

        const plus15 = host.querySelector('#rest-plus-15');
        if (plus15) {
          plus15.addEventListener('click', () => {
            state.restTimer.remainingSec += 15;
            const el = host.querySelector('#rest-time-txt');
            if (el) el.textContent = fmtClock(state.restTimer.remainingSec);
          });
        }
        const skip = host.querySelector('#rest-skip');
        if (skip) {
          skip.addEventListener('click', () => {
            stopRestTimer();
            host.querySelector('.sheet-body').innerHTML = renderBody();
            bind();
          });
        }

        host.querySelector('#btn-finish-workout').addEventListener('click', () => {
          const doneSets = Object.values(completed).filter(Boolean).length;
          const kcal = Math.max(120, doneSets * 22 + 90);
          const mins = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
          state.data.home.calories.value += kcal;
          state.data.user.streakDays += 1;
          state.data.workoutHistory = state.data.workoutHistory || [];
          state.data.workoutHistory.unshift({
            id: 'wh-' + Date.now(),
            date: 'Today',
            title: w.title,
            sets: doneSets || w.exercises.length * 3,
            kcal,
            duration: `${mins} min`,
          });
          syncTodayWeeklyBar();
          persist();
          closeSheet();
          showToast(`Workout saved · +${kcal} kcal · Streak ${state.data.user.streakDays} days!`);
          renderScreen();
        });
      }
      bind();
    });
  }

  // ===== Modal: Edit Day Focus/Rest (Schedule) =====
  function openEditDayModal() {
    const day = state.data.schedule.days.find(d => d.id === state.data.schedule.selectedDay);
    let isRest = day.isRest;
    openSheet(`Edit ${day.id}`, `
      <div>
        <div class="section-sub" style="margin-bottom:6px;">Muscle Group / Focus Title</div>
        <input class="input-field" id="day-focus-inp" value="${day.focus.replace(/"/g, '&quot;')}" />
      </div>
      <div class="card-subtle row-between" id="day-rest-toggle" style="cursor:pointer;">
        <div>
          <div style="font-size:13px;font-weight:700;">Mark as Recovery / Rest Day</div>
          <div class="section-sub">Shows muted indicator dot in the 7-day strip</div>
        </div>
        <div class="switch${isRest ? ' on' : ''}" id="day-rest-sw"></div>
      </div>
      <button class="btn btn-lime btn-full" id="btn-save-day" type="button">Save Day</button>
    `, host => {
      host.querySelector('#day-rest-toggle').addEventListener('click', () => {
        isRest = !isRest;
        host.querySelector('#day-rest-sw').classList.toggle('on', isRest);
      });
      host.querySelector('#btn-save-day').addEventListener('click', () => {
        day.focus = host.querySelector('#day-focus-inp').value.trim() || day.focus;
        day.isRest = isRest;
        persist();
        closeSheet();
        showToast(`Updated ${day.id}`);
        renderScreen();
      });
    });
  }

  // ===== Modal: Add Exercise (Schedule) =====
  function openAddExerciseModal() {
    let filter = '';
    const day = state.data.schedule.days.find(d => d.id === state.data.schedule.selectedDay);

    function renderBody() {
      const list = filter
        ? exercisePool.filter(e => e.name.toLowerCase().includes(filter) || e.muscle.toLowerCase().includes(filter))
        : exercisePool;
      return `
        <div class="search-input-box">
          ${ic('search', 16)}
          <input id="ex-pool-search" type="text" placeholder="Filter by exercise or muscle..." value="${filter}" />
        </div>
        <div class="row" style="gap:8px;">
          <input id="ex-sets" class="input-field tabular" value="3" placeholder="Sets" />
          <input id="ex-reps" class="input-field tabular" value="10–12" placeholder="Reps" />
          <input id="ex-rest" class="input-field tabular" value="75s" placeholder="Rest" />
        </div>
        <div class="col" style="gap:7px;">
          ${list.map(e => `
            <button class="search-item" style="background:var(--bg);border:1px solid var(--border);border-radius:12px;" data-pick-pool="${e.name}" data-pool-muscle="${e.muscle}" data-pool-anim="${e.anim}" type="button">
              <div class="row" style="gap:10px;">
                <div class="motion-thumb" style="width:40px;height:40px;">${renderMotionPreview(e.anim, 'sm')}</div>
                <div>
                  <div style="font-size:13.5px;font-weight:700;">${e.name}</div>
                  <div class="section-sub">${e.muscle}</div>
                </div>
              </div>
              <span class="pill pill-lime" style="padding:4px 9px;">+ Add</span>
            </button>
          `).join('')}
        </div>
      `;
    }

    openSheet(`Add Exercise · ${day.id}`, renderBody(), host => {
      function bind() {
        const inp = host.querySelector('#ex-pool-search');
        inp.addEventListener('input', e => {
          filter = e.target.value.toLowerCase();
          const p = e.target.selectionStart;
          host.querySelector('.sheet-body').innerHTML = renderBody();
          bind();
          const n = host.querySelector('#ex-pool-search');
          n.focus();
          n.setSelectionRange(p, p);
        });
        host.querySelectorAll('[data-pick-pool]').forEach(btn => {
          btn.addEventListener('click', () => {
            const sets = host.querySelector('#ex-sets').value || '3';
            const reps = host.querySelector('#ex-reps').value || '10';
            const rest = host.querySelector('#ex-rest').value || '60s';
            day.isRest = false;
            day.exercises.push({
              id: 'ex-' + Date.now(),
              name: btn.dataset.pickPool,
              muscle: btn.dataset.poolMuscle,
              sets, reps, rest,
              anim: btn.dataset.poolAnim,
            });
            persist();
            closeSheet();
            showToast(`Added ${btn.dataset.pickPool} to ${day.id}`);
            renderScreen();
          });
        });
      }
      bind();
    });
  }

  // ===== Modal: Exercise Detail Sheet (Learn) =====
  function openExerciseDetailModal(exId) {
    let found = null;
    let foundMuscle = state.data.learn.selectedMuscle;
    Object.entries(exerciseLibrary).forEach(([mName, group]) => {
      const m = group.exercises.find(e => e.id === exId);
      if (m) { found = m; foundMuscle = mName; }
    });
    if (!found) return;
    let paused = false;
    let slow = false;

    function renderBody() {
      return `
        <div class="motion-thumb lg">
          <span class="mp4-badge"><span class="mp4-dot"></span> MP4 / Animation Preview</span>
          ${renderMotionPreview(found.anim, 'lg', paused, slow)}
          <button class="speed-toggle${slow ? ' active' : ''}" id="btn-speed-anim" type="button">${slow ? '0.5× Slow' : '1× Speed'}</button>
          <button class="play-toggle" id="btn-toggle-anim" type="button">
            ${ic(paused ? 'play' : 'pause', 12)} ${paused ? 'Play' : 'Pause'}
          </button>
        </div>

        <div class="badge-row">
          ${found.primary.map(m => `<span class="pill pill-lime">${m}</span>`).join('')}
          ${found.secondary.map(m => `<span class="pill">${m}</span>`).join('')}
        </div>

        <div class="row" style="gap:8px;">
          <div class="card-subtle" style="flex:1;text-align:center;">
            <div class="section-sub">Recommended</div>
            <div class="tabular" style="font-size:15px;font-weight:800;margin-top:2px;">${found.sets}</div>
          </div>
          <div class="card-subtle" style="flex:1;text-align:center;">
            <div class="section-sub">Rest Interval</div>
            <div class="tabular" style="font-size:15px;font-weight:800;margin-top:2px;color:var(--cyan);">${found.rest}</div>
          </div>
        </div>

        <div class="fiber-card">
          <div style="font-size:12px;font-weight:800;color:var(--lime);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:5px;">How the muscle fibers work</div>
          <p style="font-size:12.5px;color:var(--text-soft);line-height:1.5;">${found.fibers}</p>
        </div>

        <div>
          <div class="section-title" style="margin-bottom:9px;">Step-by-Step Form Cues</div>
          <div class="cue-list">
            ${found.cues.map((c, i) => `
              <div class="cue-item"><span class="cue-num tabular">${i + 1}</span><span>${c}</span></div>
            `).join('')}
          </div>
        </div>

        <button class="btn btn-lime btn-full" id="btn-learn-add-sched" type="button">
          ${ic('plus', 15)} Add to Schedule (${state.data.schedule.selectedDay})
        </button>
      `;
    }

    openSheet(found.name, renderBody(), host => {
      function bind() {
        host.querySelector('#btn-toggle-anim').addEventListener('click', () => {
          paused = !paused;
          host.querySelector('.sheet-body').innerHTML = renderBody();
          bind();
        });
        host.querySelector('#btn-speed-anim').addEventListener('click', () => {
          slow = !slow;
          host.querySelector('.sheet-body').innerHTML = renderBody();
          bind();
        });
        host.querySelector('#btn-learn-add-sched').addEventListener('click', () => {
          const day = state.data.schedule.days.find(d => d.id === state.data.schedule.selectedDay);
          day.isRest = false;
          const parts = found.sets.split('×').map(x => x.trim());
          day.exercises.push({
            id: 'ls-' + Date.now(),
            name: found.name,
            muscle: foundMuscle,
            sets: parts[0] || '3',
            reps: parts[1] || '10–12',
            rest: found.rest,
            anim: found.anim,
          });
          persist();
          closeSheet();
          showToast(`Added ${found.name} to ${day.id}'s schedule`);
        });
      }
      bind();
    });
  }

  // ===== Modal: Edit Macro Targets (Diet) =====
  function openEditMacrosModal() {
    const d = state.data.diet;
    openSheet('Edit Macro Targets', `
      <div><div class="section-sub" style="margin-bottom:5px;">Daily Calories (kcal)</div><input class="input-field tabular" id="mt-cal" type="number" value="${d.calorieTarget}" /></div>
      <div class="row" style="gap:8px;">
        <div style="flex:1;"><div class="section-sub" style="margin-bottom:5px;">Protein (g)</div><input class="input-field tabular" id="mt-p" type="number" value="${d.proteinTarget}" /></div>
        <div style="flex:1;"><div class="section-sub" style="margin-bottom:5px;">Carbs (g)</div><input class="input-field tabular" id="mt-c" type="number" value="${d.carbsTarget}" /></div>
        <div style="flex:1;"><div class="section-sub" style="margin-bottom:5px;">Fat (g)</div><input class="input-field tabular" id="mt-f" type="number" value="${d.fatTarget}" /></div>
      </div>
      <button class="btn btn-lime btn-full" id="btn-save-macros" type="button">Save Targets</button>
    `, host => {
      host.querySelector('#btn-save-macros').addEventListener('click', () => {
        d.calorieTarget = Math.max(800, parseInt(host.querySelector('#mt-cal').value, 10) || 2200);
        d.proteinTarget = Math.max(20, parseInt(host.querySelector('#mt-p').value, 10) || 165);
        d.carbsTarget = Math.max(20, parseInt(host.querySelector('#mt-c').value, 10) || 230);
        d.fatTarget = Math.max(15, parseInt(host.querySelector('#mt-f').value, 10) || 68);
        persist();
        closeSheet();
        showToast('Macro targets saved');
        renderScreen();
      });
    });
  }

  // ===== Modal: Custom Food Creator (Diet) =====
  function openCustomFoodModal() {
    openSheet('Create Custom Food', `
      <div class="section-sub">Enter nutrition values per 100g.</div>
      <input class="input-field" id="cf-name" placeholder="Food name (e.g., Idli, Dosa, Moong Sprouts)" />
      <div class="row" style="gap:8px;">
        <div style="flex:1;"><div class="section-sub" style="margin-bottom:4px;">kcal</div><input class="input-field tabular" id="cf-kcal" type="number" value="140" /></div>
        <div style="flex:1;"><div class="section-sub" style="margin-bottom:4px;">Protein (g)</div><input class="input-field tabular" id="cf-p" type="number" step="0.1" value="6" /></div>
      </div>
      <div class="row" style="gap:8px;">
        <div style="flex:1;"><div class="section-sub" style="margin-bottom:4px;">Carbs (g)</div><input class="input-field tabular" id="cf-c" type="number" step="0.1" value="25" /></div>
        <div style="flex:1;"><div class="section-sub" style="margin-bottom:4px;">Fat (g)</div><input class="input-field tabular" id="cf-f" type="number" step="0.1" value="1.5" /></div>
        <div style="flex:1;"><div class="section-sub" style="margin-bottom:4px;">Fiber (g)</div><input class="input-field tabular" id="cf-fib" type="number" step="0.1" value="2" /></div>
      </div>
      <button class="btn btn-lime btn-full" id="btn-save-custom-food" type="button">Save &amp; Open Calculator</button>
    `, host => {
      host.querySelector('#btn-save-custom-food').addEventListener('click', () => {
        const name = host.querySelector('#cf-name').value.trim();
        if (!name) { showToast('Enter a food name'); return; }
        const vals = {
          kcal: parseFloat(host.querySelector('#cf-kcal').value) || 0,
          p: parseFloat(host.querySelector('#cf-p').value) || 0,
          c: parseFloat(host.querySelector('#cf-c').value) || 0,
          f: parseFloat(host.querySelector('#cf-f').value) || 0,
          fib: parseFloat(host.querySelector('#cf-fib').value) || 0,
        };
        const newFood = { id: 'cf-' + Date.now(), name, cat: 'Custom', raw: vals, cooked: vals };
        state.data.customFoods = state.data.customFoods || [];
        state.data.customFoods.unshift(newFood);
        persist();
        closeSheet();
        openMacroModal(newFood.id);
      });
    });
  }

  // ===== Modal: Interactive Food Macro Calculator (Diet) =====
  function openMacroModal(foodId, defaultMeal = 'Lunch') {
    const food = getAllFoods().find(f => f.id === foodId);
    if (!food) return;
    let mode = 'cooked';
    let grams = 150;
    let meal = defaultMeal;

    function calc() {
      const base = food[mode];
      const mult = grams / 100;
      return {
        kcal: Math.round(base.kcal * mult),
        p: (base.p * mult).toFixed(1),
        c: (base.c * mult).toFixed(1),
        f: (base.f * mult).toFixed(1),
        fib: (base.fib * mult).toFixed(1),
      };
    }

    function renderBody() {
      const m = calc();
      return `
        <div class="row-between">
          <div>
            <div style="font-size:18px;font-weight:800;">${food.name}</div>
            <div class="section-sub">${food.cat} · values per ${grams}g ${mode}</div>
          </div>
          <span class="pill pill-amber tabular" style="font-size:13px;font-weight:800;">${m.kcal} kcal</span>
        </div>

        <div class="segmented">
          <button class="seg-btn${mode === 'raw' ? ' active' : ''}" data-food-mode="raw" type="button">Raw</button>
          <button class="seg-btn${mode === 'cooked' ? ' active' : ''}" data-food-mode="cooked" type="button">Cooked</button>
        </div>

        <div class="card-subtle">
          <div class="row-between" style="margin-bottom:10px;">
            <span class="section-sub" style="font-weight:600;color:var(--text-soft);">Serving Weight</span>
            <span class="tabular" id="gram-readout" style="font-size:18px;font-weight:800;color:var(--lime);">${grams} g</span>
          </div>
          <input class="range-slider" id="gram-slider" type="range" min="10" max="400" step="5" value="${grams}" />
          <div class="row" style="gap:7px;margin-top:12px;">
            ${[50, 100, 150, 200].map(g => `
              <button class="pill${grams === g ? ' pill-lime' : ''}" data-gram-pill="${g}" type="button" style="flex:1;justify-content:center;padding:7px 4px;cursor:pointer;">${g}g</button>
            `).join('')}
          </div>
        </div>

        <div class="macro-grid-5">
          <div class="macro-box"><div class="mv tabular" style="color:var(--amber);" id="m-kcal">${m.kcal}</div><div class="ml">kcal</div></div>
          <div class="macro-box"><div class="mv tabular" style="color:var(--lime);" id="m-p">${m.p}</div><div class="ml">Prot (g)</div></div>
          <div class="macro-box"><div class="mv tabular" style="color:var(--cyan);" id="m-c">${m.c}</div><div class="ml">Carb (g)</div></div>
          <div class="macro-box"><div class="mv tabular" style="color:var(--coral);" id="m-f">${m.f}</div><div class="ml">Fat (g)</div></div>
          <div class="macro-box"><div class="mv tabular" style="color:var(--emerald);" id="m-fib">${m.fib}</div><div class="ml">Fiber (g)</div></div>
        </div>

        <div>
          <div class="section-sub" style="margin-bottom:7px;">Log to meal</div>
          <div class="row" style="gap:6px;">
            ${['Breakfast', 'Lunch', 'Dinner', 'Snacks'].map(slot => `
              <button class="chip${meal === slot ? ' active' : ''}" data-meal-slot="${slot}" type="button" style="flex:1;padding:7px 4px;font-size:11.5px;text-align:center;">${slot}</button>
            `).join('')}
          </div>
        </div>

        <button class="btn btn-lime btn-full" id="btn-add-food-log" type="button">
          ${ic('plus', 15)} Add to Today's Log
        </button>
      `;
    }

    openSheet('Macro Calculator', renderBody(), host => {
      function bind() {
        host.querySelectorAll('[data-food-mode]').forEach(btn => {
          btn.addEventListener('click', () => {
            mode = btn.dataset.foodMode;
            host.querySelector('.sheet-body').innerHTML = renderBody();
            bind();
          });
        });
        host.querySelectorAll('[data-gram-pill]').forEach(btn => {
          btn.addEventListener('click', () => {
            grams = Number(btn.dataset.gramPill);
            host.querySelector('.sheet-body').innerHTML = renderBody();
            bind();
          });
        });
        host.querySelector('#gram-slider').addEventListener('input', e => {
          grams = Number(e.target.value);
          const m = calc();
          host.querySelector('#gram-readout').textContent = `${grams} g`;
          host.querySelector('#m-kcal').textContent = m.kcal;
          host.querySelector('#m-p').textContent = m.p;
          host.querySelector('#m-c').textContent = m.c;
          host.querySelector('#m-f').textContent = m.f;
          host.querySelector('#m-fib').textContent = m.fib;
        });
        host.querySelectorAll('[data-meal-slot]').forEach(btn => {
          btn.addEventListener('click', () => {
            meal = btn.dataset.mealSlot;
            host.querySelector('.sheet-body').innerHTML = renderBody();
            bind();
          });
        });
        host.querySelector('#btn-add-food-log').addEventListener('click', () => {
          const m = calc();
          state.data.diet.mealLogs[meal].push({
            id: 'ml-' + Date.now(),
            name: food.name,
            mode: mode === 'raw' ? 'Raw' : 'Cooked',
            grams,
            kcal: m.kcal,
            p: Number(m.p),
            c: Number(m.c),
            f: Number(m.f),
            fib: Number(m.fib),
          });
          state.data.diet.searchQuery = '';
          persist();
          closeSheet();
          showToast(`Added ${grams}g ${food.name} (${m.kcal} kcal) to ${meal}`);
          renderScreen();
        });
      }
      bind();
    });
  }

  // ===== Modal: Add Check-In Photo (Progress) =====
  function openAddPhotoModal() {
    let pose = 'Front';
    let dataUrl = null;
    const currW = kgToDisplay(state.data.user.weightKg, state.data.progress.unit);

    function renderBody() {
      return `
        <div class="card-subtle row" style="gap:10px;border-color:rgba(52,211,153,0.3);">
          <span style="color:var(--emerald);">${ic('lock', 18)}</span>
          <div style="font-size:12px;color:var(--text-soft);line-height:1.4;">
            <b>Encrypted &amp; Private</b> — check-in photos stay device-local and are never shared with rooms or feeds.
          </div>
        </div>

        <label class="upload-zone" for="real-photo-input">
          ${dataUrl
            ? `<img src="${dataUrl}" alt="Selected check-in photo" /><span style="font-size:11.5px;color:var(--lime);font-weight:600;">Photo ready · tap to change</span>`
            : `<span style="color:var(--cyan);">${ic('upload', 22)}</span><div style="font-size:12.5px;font-weight:700;">Select Local Photo (Optional)</div><div class="section-sub">Or save with clean ${pose} silhouette frame</div>`
          }
          <input id="real-photo-input" type="file" accept="image/*" hidden />
        </label>

        <div>
          <div class="section-sub" style="margin-bottom:7px;">Pose Tag</div>
          <div class="row" style="gap:8px;">
            ${['Front', 'Side', 'Back'].map(t => `
              <button class="chip${pose === t ? ' active' : ''}" data-pose-tag="${t}" type="button" style="flex:1;text-align:center;">${t}</button>
            `).join('')}
          </div>
        </div>

        <input class="input-field" id="photo-note-input" type="text" placeholder="Optional note (e.g., morning fasted, pump check)" />

        <div class="card-subtle" style="font-size:11.5px;color:var(--muted);line-height:1.5;">
          <div class="row" style="color:var(--amber);font-weight:700;margin-bottom:4px;">${ic('sun', 14)} Lighting Reminders</div>
          • Use the same overhead or window light source<br/>
          • Keep camera at chest height, ~2m away<br/>
          • Take photos fasted at the same time of morning
        </div>

        <button class="btn btn-lime btn-full" id="btn-save-photo" type="button">
          ${ic('camera', 15)} Save Check-In (${currW} ${state.data.progress.unit})
        </button>
      `;
    }

    openSheet('Add Check-In Photo', renderBody(), host => {
      function bind() {
        const fi = host.querySelector('#real-photo-input');
        fi.addEventListener('change', e => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = ev => {
            dataUrl = ev.target.result;
            host.querySelector('.sheet-body').innerHTML = renderBody();
            bind();
          };
          reader.readAsDataURL(file);
        });
        host.querySelectorAll('[data-pose-tag]').forEach(btn => {
          btn.addEventListener('click', () => {
            pose = btn.dataset.poseTag;
            host.querySelector('.sheet-body').innerHTML = renderBody();
            bind();
          });
        });
        host.querySelector('#btn-save-photo').addEventListener('click', () => {
          const note = host.querySelector('#photo-note-input').value.trim() || 'Consistent lighting check-in';
          const num = state.data.progress.photos.length + 1;
          state.data.progress.photos.push({
            id: 'p-' + Date.now(),
            label: `Check-In #${num}`,
            date: 'Today',
            pose,
            weight: `${currW} ${state.data.progress.unit}`,
            note,
            dataUrl,
          });
          persist();
          closeSheet();
          showToast(`Saved encrypted ${pose} check-in photo`);
          renderScreen();
        });
      }
      bind();
    });
  }

  // ===== Modal: Log Attempt (Groups) =====
  function openLogAttemptModal(challengeId) {
    const room = state.data.groups.rooms.find(r => r.id === state.data.groups.activeRoomId);
    const ch = room.challenges.find(c => c.id === challengeId);
    if (!ch) return;

    let count = ch.type === 'reps' ? Math.max(10, ch.myBest + 1) : ch.myBest;
    let attachProof = false;
    state.plankTimer.elapsedSec = 0;
    stopPlankTimer();

    function renderBody() {
      return `
        <div>
          <div style="font-size:17px;font-weight:800;">${ch.title}</div>
          <div class="section-sub tabular">Your best: ${ch.type === 'time' ? fmtTime(ch.myBest) : ch.myBest + ' reps'} · Leader: ${ch.leaderName} (${ch.type === 'time' ? fmtTime(ch.leaderScore) : ch.leaderScore})</div>
        </div>

        ${ch.type === 'reps' ? `
          <div class="counter-box">
            <button class="counter-btn" id="rep-minus" type="button">${ic('minus', 20)}</button>
            <div class="counter-num tabular" id="rep-count">${count}</div>
            <button class="counter-btn" id="rep-plus" type="button">${ic('plus', 20)}</button>
          </div>
          <div class="row" style="justify-content:center;gap:8px;">
            <button class="pill" id="rep-plus-5" type="button" style="cursor:pointer;">+5 reps</button>
            <button class="pill" id="rep-plus-10" type="button" style="cursor:pointer;">+10 reps</button>
          </div>
        ` : `
          <div class="card-subtle" style="text-align:center;padding:18px;">
            <div class="section-sub">Live Plank Stopwatch</div>
            <div class="timer-display tabular" id="plank-display" style="margin:8px 0 12px;">${fmtClock(state.plankTimer.elapsedSec)}</div>
            <div class="row" style="justify-content:center;gap:8px;">
              <button class="btn btn-lime btn-sm" id="plank-toggle" type="button">${ic(state.plankTimer.running ? 'pause' : 'play', 13)} ${state.plankTimer.running ? 'Pause' : 'Start Timer'}</button>
              <button class="btn btn-secondary btn-sm" id="plank-reset" type="button">${ic('rotate', 13)} Reset</button>
            </div>
            <div class="row" style="justify-content:center;gap:8px;margin-top:12px;">
              <span class="section-sub">Or quick log:</span>
              <button class="pill" data-plank-preset="120" type="button" style="cursor:pointer;">2:00</button>
              <button class="pill" data-plank-preset="150" type="button" style="cursor:pointer;">2:30</button>
              <button class="pill" data-plank-preset="175" type="button" style="cursor:pointer;">2:55</button>
            </div>
          </div>
        `}

        <div class="card-subtle row-between" id="proof-row" style="cursor:pointer;">
          <div class="row" style="gap:10px;">
            <span style="color:var(--cyan);">${ic('video', 18)}</span>
            <div>
              <div style="font-size:13px;font-weight:700;">Attach proof photo / clip</div>
              <div class="section-sub">${attachProof ? '1080p clip attached (verified badge)' : 'Optional verification for room records'}</div>
            </div>
          </div>
          <div class="switch${attachProof ? ' on' : ''}" id="proof-switch"></div>
        </div>

        <button class="btn btn-lime btn-full" id="btn-submit-attempt" type="button">
          ${ic('trophy', 15)} Submit Attempt &amp; Update Leaderboard
        </button>
      `;
    }

    openSheet('Log Challenge Attempt', renderBody(), host => {
      if (ch.type === 'reps') {
        const update = () => { host.querySelector('#rep-count').textContent = count; };
        host.querySelector('#rep-minus').addEventListener('click', () => { count = Math.max(0, count - 1); update(); });
        host.querySelector('#rep-plus').addEventListener('click', () => { count += 1; update(); });
        host.querySelector('#rep-plus-5').addEventListener('click', () => { count += 5; update(); });
        host.querySelector('#rep-plus-10').addEventListener('click', () => { count += 10; update(); });
      } else {
        host.querySelector('#plank-toggle').addEventListener('click', () => {
          if (state.plankTimer.running) {
            stopPlankTimer();
          } else {
            state.plankTimer.running = true;
            state.plankTimer.interval = setInterval(() => {
              state.plankTimer.elapsedSec += 1;
              const d = host.querySelector('#plank-display');
              if (d) d.textContent = fmtClock(state.plankTimer.elapsedSec);
            }, 1000);
          }
          const tBtn = host.querySelector('#plank-toggle');
          if (tBtn) tBtn.innerHTML = `${ic(state.plankTimer.running ? 'pause' : 'play', 13)} ${state.plankTimer.running ? 'Pause' : 'Start Timer'}`;
        });
        host.querySelector('#plank-reset').addEventListener('click', () => {
          stopPlankTimer();
          state.plankTimer.elapsedSec = 0;
          host.querySelector('#plank-display').textContent = '00:00';
          host.querySelector('#plank-toggle').innerHTML = `${ic('play', 13)} Start Timer`;
        });
        host.querySelectorAll('[data-plank-preset]').forEach(btn => {
          btn.addEventListener('click', () => {
            stopPlankTimer();
            state.plankTimer.elapsedSec = Number(btn.dataset.plankPreset);
            host.querySelector('#plank-display').textContent = fmtClock(state.plankTimer.elapsedSec);
            host.querySelector('#plank-toggle').innerHTML = `${ic('play', 13)} Start Timer`;
          });
        });
      }

      host.querySelector('#proof-row').addEventListener('click', () => {
        attachProof = !attachProof;
        host.querySelector('#proof-switch').classList.toggle('on', attachProof);
        host.querySelector('#proof-row .section-sub').textContent = attachProof ? '1080p clip attached (verified badge)' : 'Optional verification for room records';
      });

      host.querySelector('#btn-submit-attempt').addEventListener('click', () => {
        const score = ch.type === 'reps' ? count : (state.plankTimer.elapsedSec || count);
        const isNewBest = score > ch.myBest;
        const isNewLeader = score > ch.leaderScore;
        if (isNewBest) ch.myBest = score;
        if (isNewLeader) {
          ch.leaderScore = score;
          ch.leaderName = 'You';
        }
        const gained = Math.max(25, Math.round(score * (ch.pointsPerUnit * 0.4)));
        const me = room.members.find(m => m.id === 'me');
        if (me) {
          me.weekPts += gained;
          me.allPts += gained;
        }
        const valLabel = ch.type === 'time' ? fmtTime(score) : `${score} ${ch.title.toLowerCase().includes('pull') ? 'pull-ups' : ch.title.toLowerCase().includes('squat') ? 'squats' : 'push-ups'}`;
        room.feed.unshift({
          id: 'f-' + Date.now(),
          user: 'You (Teja)',
          init: 'TJ',
          color: '#38BDF8',
          text: `logged ${valLabel}${isNewLeader ? ' (New Room Leader!)' : isNewBest ? ' (Personal Best!)' : ''}${attachProof ? ' · proof attached' : ''}`,
          time: 'Just now',
          reactions: [{ e: '🔥', count: 1, active: true }],
        });
        stopPlankTimer();
        persist();
        closeSheet();
        showToast(`+${gained} pts! Leaderboard & Activity Feed updated`);
        renderScreen();
      });
    });
  }

  // ===== Modal: Create Room (Groups) =====
  function openCreateRoomModal() {
    let code = randomCode();
    const starters = [
      { id: 'push', title: 'Max Push-ups', type: 'reps', unit: 'reps', pointsPerUnit: 5, checked: true },
      { id: 'pull', title: 'Strict Pull-ups', type: 'reps', unit: 'reps', pointsPerUnit: 15, checked: true },
      { id: 'squat', title: 'Air Squats (2 min)', type: 'reps', unit: 'reps', pointsPerUnit: 3, checked: true },
      { id: 'plank', title: 'Plank Hold', type: 'time', unit: 'sec', pointsPerUnit: 2, checked: true },
    ];

    openSheet('Create Challenge Room', `
      <div>
        <div class="section-sub" style="margin-bottom:6px;">Room Name</div>
        <input class="input-field" id="new-room-name" type="text" placeholder="e.g., Morning Barbell Crew" />
      </div>

      <div class="card-subtle row-between">
        <div>
          <div class="section-sub">Auto-Generated Invite Code</div>
          <div class="tabular" id="gen-code" style="font-size:19px;font-weight:800;color:var(--lime);letter-spacing:0.06em;margin-top:2px;">${code}</div>
        </div>
        <div class="row" style="gap:6px;">
          <button class="icon-btn" id="btn-regen-code" type="button" title="Regenerate">${ic('rotate', 15)}</button>
          <button class="icon-btn" id="btn-copy-new-code" type="button" title="Copy">${ic('copy', 15)}</button>
        </div>
      </div>

      <div>
        <div class="section-sub" style="margin-bottom:7px;">Starter Challenges</div>
        <div class="col" style="gap:7px;">
          ${starters.map((s, i) => `
            <div class="check-card${s.checked ? ' checked' : ''}" data-toggle-starter="${i}">
              <span style="font-size:13.5px;font-weight:700;">${s.title}</span>
              <span class="check-box">${s.checked ? ic('check', 13) : ''}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <button class="btn btn-lime btn-full" id="btn-submit-room" type="button">
        ${ic('plus', 15)} Create Challenge Room
      </button>
    `, host => {
      host.querySelector('#btn-regen-code').addEventListener('click', () => {
        code = randomCode();
        host.querySelector('#gen-code').textContent = code;
      });
      host.querySelector('#btn-copy-new-code').addEventListener('click', () => {
        if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
        showToast(`Invite code ${code} copied`);
      });
      host.querySelectorAll('[data-toggle-starter]').forEach(el => {
        el.addEventListener('click', () => {
          const idx = Number(el.dataset.toggleStarter);
          starters[idx].checked = !starters[idx].checked;
          el.classList.toggle('checked', starters[idx].checked);
          el.querySelector('.check-box').innerHTML = starters[idx].checked ? ic('check', 13) : '';
        });
      });
      host.querySelector('#btn-submit-room').addEventListener('click', () => {
        const name = host.querySelector('#new-room-name').value.trim() || 'MyoTrack Squad';
        const chosen = starters.filter(s => s.checked);
        const room = {
          id: 'r-' + Date.now(),
          name,
          code,
          daysLeft: 30,
          members: [
            { id: 'me', name: 'You (Teja)', init: 'TJ', color: '#38BDF8', weekPts: 100, allPts: 100, streak: state.data.user.streakDays },
          ],
          challenges: (chosen.length ? chosen : [starters[0]]).map((c, idx) => ({
            id: 'nc-' + Date.now() + idx,
            title: c.title,
            type: c.type,
            unit: c.unit,
            myBest: 0,
            leaderScore: 0,
            leaderName: 'Unclaimed',
            timeLeft: '29d 23h',
            pointsPerUnit: c.pointsPerUnit,
          })),
          feed: [
            { id: 'nf-1', user: 'You (Teja)', init: 'TJ', color: '#38BDF8', text: `created "${name}" with invite code ${code}`, time: 'Just now', reactions: [{ e: '🔥', count: 1, active: true }] },
          ],
        };
        state.data.groups.rooms.unshift(room);
        state.data.groups.activeRoomId = room.id;
        persist();
        closeSheet();
        showToast(`Room "${name}" created!`);
        renderScreen();
      });
    });
  }

  // ===== Modal: Join via Code (Groups) =====
  function openJoinRoomModal() {
    openSheet('Join via Invite Code', `
      <div class="section-sub">Enter a friend's room invite code. Try sample code <b style="color:var(--lime);">IRON-402</b>.</div>
      <input class="input-field tabular" id="join-code-input" type="text" placeholder="e.g., IRON-402" value="IRON-402" style="text-transform:uppercase;letter-spacing:0.08em;font-weight:700;text-align:center;font-size:18px;" />
      <button class="btn btn-lime btn-full" id="btn-confirm-join" type="button">Join Room</button>
    `, host => {
      host.querySelector('#btn-confirm-join').addEventListener('click', () => {
        const code = host.querySelector('#join-code-input').value.trim().toUpperCase();
        if (code.length < 3) {
          showToast('Enter a valid invite code');
          return;
        }
        const newRoom = {
          id: 'rj-' + Date.now(),
          name: code === 'IRON-402' ? 'HSR Iron Runners' : `Room ${code}`,
          code,
          daysLeft: 14,
          members: [
            { id: 'jr1', name: 'Siddharth', init: 'SD', color: '#F59E0B', weekPts: 710, allPts: 2150, streak: 9 },
            { id: 'me', name: 'You (Teja)', init: 'TJ', color: '#38BDF8', weekPts: 640, allPts: 1900, streak: 12 },
            { id: 'jr2', name: 'Priya', init: 'PR', color: '#C6FF00', weekPts: 590, allPts: 1710, streak: 6 },
          ],
          challenges: [
            { id: 'jc1', title: 'Max Push-ups', type: 'reps', unit: 'reps', myBest: 42, leaderScore: 40, leaderName: 'Siddharth', timeLeft: '5d 8h', pointsPerUnit: 5 },
            { id: 'jc2', title: 'Plank Hold', type: 'time', unit: 'sec', myBest: 135, leaderScore: 150, leaderName: 'Priya', timeLeft: '6d 2h', pointsPerUnit: 2 },
          ],
          feed: [
            { id: 'jf1', user: 'You (Teja)', init: 'TJ', color: '#38BDF8', text: `joined using code ${code}`, time: 'Just now', reactions: [{ e: '💪', count: 2, active: false }] },
          ],
        };
        state.data.groups.rooms.unshift(newRoom);
        state.data.groups.activeRoomId = newRoom.id;
        persist();
        closeSheet();
        showToast(`Joined ${newRoom.name}!`);
        renderScreen();
      });
    });
  }

  // ===== Desktop Shell Controls =====
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => setTab(btn.dataset.tab));
  });

  document.querySelectorAll('.meta-jump').forEach(btn => {
    btn.addEventListener('click', () => setTab(btn.dataset.jump));
  });

  const deviceShell = document.getElementById('device-shell');
  const btnDevice = document.getElementById('btn-frame-device');
  const btnClean = document.getElementById('btn-frame-clean');

  if (btnDevice && btnClean) {
    btnDevice.addEventListener('click', () => {
      deviceShell.classList.remove('clean-mode');
      btnDevice.classList.add('active');
      btnClean.classList.remove('active');
    });
    btnClean.addEventListener('click', () => {
      deviceShell.classList.add('clean-mode');
      btnClean.classList.add('active');
      btnDevice.classList.remove('active');
    });
  }

  const exportBtn = document.getElementById('btn-export-data');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `myotrack-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Exported MyoTrack data backup (JSON)');
    });
  }

  const resetBtn = document.getElementById('btn-reset-demo');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.data = createInitialData();
      try { localStorage.removeItem(STORAGE_KEY); } catch {}
      closeSheet();
      showToast('Sample data reset to defaults');
      renderScreen();
    });
  }

  function updateClock() {
    const el = document.getElementById('status-time');
    if (!el) return;
    const now = new Date();
    el.textContent = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
  }
  updateClock();
  setInterval(updateClock, 30000);

  renderNavIcons();
  renderScreen();
})();
