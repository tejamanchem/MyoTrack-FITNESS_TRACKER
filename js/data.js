window.MYOTRACK = window.MYOTRACK || {};

window.MYOTRACK.createInitialData = function () {
  return {
    user: {
      name: 'Teja',
      streakDays: 12,
      weightKg: 74.2,
      goal: 'Cut',
      heightCm: 176,
      lastSynced: '2m ago',
    },

    workoutHistory: [
      { id: 'wh1', date: '30 Dec', title: 'Legs & Shoulders', sets: 14, kcal: 390, duration: '54 min' },
      { id: 'wh2', date: '29 Dec', title: 'Back & Biceps', sets: 13, kcal: 345, duration: '48 min' },
    ],
    customFoods: [],

    home: {
      walked: { value: 5.2, goal: 8.0, unit: 'km' },
      ran: { value: 3.1, goal: 5.0, unit: 'km' },
      calories: { value: 640, goal: 850, unit: 'kcal' },
      weekly: [
        { day: 'Mon', distance: 6.4, calories: 580, workout: 'Push Day' },
        { day: 'Tue', distance: 9.1, calories: 790, workout: 'Pull Day' },
        { day: 'Wed', distance: 4.8, calories: 460, workout: 'Legs & Core' },
        { day: 'Thu', distance: 8.3, calories: 640, workout: 'Push Day (Today)' },
        { day: 'Fri', distance: 7.2, calories: 690, workout: 'Pull Day' },
        { day: 'Sat', distance: 10.6, calories: 870, workout: 'Legs & HIIT' },
        { day: 'Sun', distance: 5.4, calories: 410, workout: 'Active Recovery' },
      ],
      selectedBarIdx: 3,
      chartMode: 'distance',
      todayWorkout: {
        title: 'Push Day: Chest & Triceps',
        subtitle: '5 exercises · ~50 min · Hypertrophy',
        muscles: ['Chest', 'Shoulders', 'Triceps'],
        exercises: [
          { name: 'Barbell Bench Press', sets: 4, reps: '8–10', rest: '90s', weight: '65 kg', anim: 'press' },
          { name: 'Incline Dumbbell Press', sets: 3, reps: '10–12', rest: '75s', weight: '22 kg', anim: 'press' },
          { name: 'Cable Chest Fly', sets: 3, reps: '12–15', rest: '60s', weight: '15 kg', anim: 'raise' },
          { name: 'Dumbbell Lateral Raise', sets: 3, reps: '15', rest: '60s', weight: '10 kg', anim: 'raise' },
          { name: 'Rope Tricep Pushdown', sets: 3, reps: '12–15', rest: '60s', weight: '20 kg', anim: 'curl' },
        ],
      },
    },

    schedule: {
      mode: 'manual',
      selectedDay: 'Mon',
      activePlanId: null,
      days: [
        {
          id: 'Mon', num: '28', focus: 'Chest & Triceps', isRest: false,
          exercises: [
            { id: 's1', name: 'Barbell Bench Press', muscle: 'Chest', sets: '4', reps: '8–10', rest: '90s', anim: 'press' },
            { id: 's2', name: 'Incline Dumbbell Press', muscle: 'Chest', sets: '3', reps: '10–12', rest: '75s', anim: 'press' },
            { id: 's3', name: 'Cable Chest Fly', muscle: 'Chest', sets: '3', reps: '12–15', rest: '60s', anim: 'raise' },
            { id: 's4', name: 'Rope Tricep Pushdown', muscle: 'Triceps', sets: '3', reps: '12–15', rest: '60s', anim: 'curl' },
          ],
        },
        {
          id: 'Tue', num: '29', focus: 'Back & Biceps', isRest: false,
          exercises: [
            { id: 's5', name: 'Weighted Pull-ups', muscle: 'Back', sets: '4', reps: '6–8', rest: '90s', anim: 'pull' },
            { id: 's6', name: 'Seated Cable Row', muscle: 'Back', sets: '3', reps: '10–12', rest: '75s', anim: 'pull' },
            { id: 's7', name: 'Incline Dumbbell Curl', muscle: 'Biceps', sets: '3', reps: '10–12', rest: '60s', anim: 'curl' },
            { id: 's8', name: 'Hammer Curl', muscle: 'Biceps', sets: '3', reps: '12', rest: '60s', anim: 'curl' },
          ],
        },
        {
          id: 'Wed', num: '30', focus: 'Legs & Shoulders', isRest: false,
          exercises: [
            { id: 's9', name: 'Barbell Back Squat', muscle: 'Legs', sets: '4', reps: '6–8', rest: '120s', anim: 'squat' },
            { id: 's10', name: 'Romanian Deadlift', muscle: 'Legs', sets: '3', reps: '10', rest: '90s', anim: 'squat' },
            { id: 's11', name: 'Overhead Shoulder Press', muscle: 'Shoulders', sets: '3', reps: '8–10', rest: '90s', anim: 'press' },
            { id: 's12', name: 'Lateral Raise', muscle: 'Shoulders', sets: '4', reps: '15', rest: '45s', anim: 'raise' },
          ],
        },
        {
          id: 'Thu', num: '31', focus: 'Active Recovery', isRest: true,
          exercises: [
            { id: 's13', name: 'Zone 2 Incline Walk', muscle: 'Cardio', sets: '1', reps: '30 min', rest: '—', anim: 'core' },
            { id: 's14', name: 'Dead Bug Core Hold', muscle: 'Core', sets: '3', reps: '45s', rest: '45s', anim: 'core' },
          ],
        },
        {
          id: 'Fri', num: '01', focus: 'Upper Strength', isRest: false,
          exercises: [
            { id: 's15', name: 'Flat Dumbbell Press', muscle: 'Chest', sets: '4', reps: '8', rest: '90s', anim: 'press' },
            { id: 's16', name: 'Chest-Supported Row', muscle: 'Back', sets: '4', reps: '10', rest: '75s', anim: 'pull' },
            { id: 's17', name: 'Face Pulls', muscle: 'Shoulders', sets: '3', reps: '15', rest: '60s', anim: 'pull' },
          ],
        },
        {
          id: 'Sat', num: '02', focus: 'Lower Power & Core', isRest: false,
          exercises: [
            { id: 's18', name: 'Bulgarian Split Squat', muscle: 'Legs', sets: '3', reps: '10 / leg', rest: '90s', anim: 'squat' },
            { id: 's19', name: 'Leg Press', muscle: 'Legs', sets: '3', reps: '12', rest: '90s', anim: 'squat' },
            { id: 's20', name: 'Hanging Knee Raise', muscle: 'Core', sets: '3', reps: '15', rest: '60s', anim: 'core' },
          ],
        },
        {
          id: 'Sun', num: '03', focus: 'Rest & Mobility', isRest: true,
          exercises: [],
        },
      ],
    },

    diet: {
      subTab: 'nutrition',
      calorieTarget: 2200,
      proteinTarget: 165,
      carbsTarget: 230,
      fatTarget: 68,
      searchQuery: '',
      mealLogs: {
        Breakfast: [
          { id: 'm1', name: 'Eggs', mode: 'Cooked', grams: 150, kcal: 233, p: 18.9, c: 1.7, f: 16.5, fib: 0 },
          { id: 'm2', name: 'Oats', mode: 'Raw', grams: 60, kcal: 233, p: 10.1, c: 39.8, f: 4.1, fib: 6.4 },
          { id: 'm3', name: 'Banana', mode: 'Raw', grams: 100, kcal: 89, p: 1.1, c: 22.8, f: 0.3, fib: 2.6 },
        ],
        Lunch: [
          { id: 'm4', name: 'Chicken Breast', mode: 'Cooked', grams: 150, kcal: 248, p: 46.5, c: 0, f: 5.4, fib: 0 },
          { id: 'm5', name: 'Rice', mode: 'Cooked', grams: 200, kcal: 260, p: 5.4, c: 56.4, f: 0.6, fib: 0.8 },
          { id: 'm6', name: 'Dal (Lentils)', mode: 'Cooked', grams: 100, kcal: 116, p: 9.0, c: 20.1, f: 0.4, fib: 7.9 },
        ],
        Dinner: [
          { id: 'm7', name: 'Paneer', mode: 'Raw', grams: 100, kcal: 265, p: 18.3, c: 3.4, f: 20.8, fib: 0 },
          { id: 'm8', name: 'Roti (Wheat)', mode: 'Cooked', grams: 65, kcal: 196, p: 6.3, c: 35.4, f: 3.0, fib: 4.2 },
        ],
        Snacks: [],
      },
      // Sum check: 233+233+89 + 248+260+116 + 265+196 = 1640 kcal EXACTLY!
    },

    progress: {
      unit: 'kg',
      weights: [
        { date: '18 Dec', kg: 75.1 },
        { date: '19 Dec', kg: 74.9 },
        { date: '20 Dec', kg: 75.0 },
        { date: '21 Dec', kg: 74.8 },
        { date: '22 Dec', kg: 74.7 },
        { date: '23 Dec', kg: 74.8 },
        { date: '24 Dec', kg: 74.6 },
        { date: '25 Dec', kg: 74.5 },
        { date: '26 Dec', kg: 74.6 },
        { date: '27 Dec', kg: 74.4 },
        { date: '28 Dec', kg: 74.3 },
        { date: '29 Dec', kg: 74.4 },
        { date: '30 Dec', kg: 74.2 },
        { date: '31 Dec', kg: 74.2 },
      ],
      comparePos: 50,
      photos: [
        { id: 'p1', label: 'Week 1', date: '03 Dec', pose: 'Front', weight: '75.8 kg', note: 'Morning fasted · Neutral light' },
        { id: 'p2', label: 'Week 2', date: '12 Dec', pose: 'Side', weight: '75.1 kg', note: 'Post-workout pump' },
        { id: 'p3', label: 'Week 4', date: '31 Dec', pose: 'Front', weight: '74.2 kg', note: 'Morning fasted · Same wall' },
      ],
    },

    learn: {
      selectedMuscle: 'Chest',
      selectedSubMuscle: null,
      viewSide: 'front',
    },

    groups: {
      activeRoomId: null,
      roomSubTab: 'challenges',
      lbFilter: 'week',
      rooms: [
        {
          id: 'r1',
          name: 'Bangalore Gym Freaks',
          code: 'BLR-921',
          daysLeft: 11,
          members: [
            { id: 'u1', name: 'Arjun', init: 'AR', color: '#C6FF00', weekPts: 940, allPts: 4280, streak: 16 },
            { id: 'me', name: 'You (Teja)', init: 'TJ', color: '#38BDF8', weekPts: 885, allPts: 3910, streak: 12 },
            { id: 'u3', name: 'Riya', init: 'RY', color: '#F59E0B', weekPts: 840, allPts: 3690, streak: 10 },
            { id: 'u4', name: 'Kabir', init: 'KB', color: '#A78BFA', weekPts: 760, allPts: 3210, streak: 7 },
            { id: 'u5', name: 'Neha', init: 'NH', color: '#FB7185', weekPts: 715, allPts: 2980, streak: 9 },
            { id: 'u6', name: 'Vikram', init: 'VK', color: '#34D399', weekPts: 670, allPts: 2740, streak: 5 },
            { id: 'u7', name: 'Sam', init: 'SM', color: '#60A5FA', weekPts: 610, allPts: 2420, streak: 4 },
            { id: 'u8', name: 'Dev', init: 'DV', color: '#FBBF24', weekPts: 540, allPts: 2050, streak: 3 },
          ],
          challenges: [
            { id: 'c1', title: 'Max Push-ups', type: 'reps', unit: 'reps', myBest: 42, leaderScore: 45, leaderName: 'Arjun', timeLeft: '3d 6h', pointsPerUnit: 5 },
            { id: 'c2', title: 'Strict Pull-ups', type: 'reps', unit: 'reps', myBest: 12, leaderScore: 15, leaderName: 'Arjun', timeLeft: '5d 2h', pointsPerUnit: 15 },
            { id: 'c3', title: 'Air Squats (2 min)', type: 'reps', unit: 'reps', myBest: 74, leaderScore: 78, leaderName: 'Riya', timeLeft: '4d 11h', pointsPerUnit: 3 },
            { id: 'c4', title: 'Plank Hold', type: 'time', unit: 'sec', myBest: 135, leaderScore: 165, leaderName: 'Arjun', timeLeft: '6d 1h', pointsPerUnit: 2 },
          ],
          feed: [
            { id: 'f1', user: 'Arjun', init: 'AR', color: '#C6FF00', text: 'logged 45 push-ups (New Room Record)', time: '14m ago', reactions: [{ e: '🔥', count: 5, active: false }, { e: '💪', count: 3, active: true }] },
            { id: 'f2', user: 'You (Teja)', init: 'TJ', color: '#38BDF8', text: 'beat your plank record (2m 15s)', time: '2h ago', reactions: [{ e: '⚡', count: 4, active: true }, { e: '👏', count: 6, active: false }] },
            { id: 'f3', user: 'Riya', init: 'RY', color: '#F59E0B', text: 'logged 78 squats in 2:00 with proof clip', time: '5h ago', reactions: [{ e: '🔥', count: 4, active: false }, { e: '👏', count: 2, active: false }] },
            { id: 'f4', user: 'Kabir', init: 'KB', color: '#A78BFA', text: 'hit a 7-day gym streak', time: 'Yesterday', reactions: [{ e: '💪', count: 3, active: false }] },
          ],
        },
        {
          id: 'r2',
          name: 'Indiranagar Iron Club',
          code: 'IND-704',
          daysLeft: 19,
          members: [
            { id: 'me', name: 'You (Teja)', init: 'TJ', color: '#38BDF8', weekPts: 610, allPts: 1920, streak: 12 },
            { id: 'u9', name: 'Meera', init: 'MR', color: '#34D399', weekPts: 580, allPts: 1760, streak: 8 },
            { id: 'u10', name: 'Rohan', init: 'RH', color: '#F59E0B', weekPts: 525, allPts: 1640, streak: 6 },
            { id: 'u11', name: 'Ananya', init: 'AN', color: '#FB7185', weekPts: 490, allPts: 1510, streak: 4 },
            { id: 'u12', name: 'Karan', init: 'KR', color: '#A78BFA', weekPts: 430, allPts: 1280, streak: 3 },
          ],
          challenges: [
            { id: 'c5', title: 'Max Push-ups', type: 'reps', unit: 'reps', myBest: 42, leaderScore: 39, leaderName: 'Meera', timeLeft: '6d 12h', pointsPerUnit: 5 },
            { id: 'c6', title: 'Plank Hold', type: 'time', unit: 'sec', myBest: 135, leaderScore: 120, leaderName: 'Rohan', timeLeft: '8d 4h', pointsPerUnit: 2 },
          ],
          feed: [
            { id: 'f5', user: 'Meera', init: 'MR', color: '#34D399', text: 'joined the Push-up sprint challenge', time: '3h ago', reactions: [{ e: '🔥', count: 2, active: false }] },
          ],
        },
      ],
    },
  };
};

window.MYOTRACK.autoPlans = [
  {
    id: 'fullbody',
    name: 'Beginner Full Body',
    level: 'Beginner',
    daysPerWeek: '3 days / wk',
    duration: '~45 min',
    desc: 'Balanced compound lifts Mon/Wed/Fri with generous recovery.',
    summary: ['Full A', 'Rest', 'Full B', 'Rest', 'Full C', 'Walk', 'Rest'],
    schedule: {
      Mon: { focus: 'Full Body A', isRest: false, exercises: [
        { name: 'Goblet Squat', muscle: 'Legs', sets: '3', reps: '10–12', rest: '90s', anim: 'squat' },
        { name: 'Dumbbell Bench Press', muscle: 'Chest', sets: '3', reps: '10', rest: '90s', anim: 'press' },
        { name: 'Seated Cable Row', muscle: 'Back', sets: '3', reps: '10–12', rest: '75s', anim: 'pull' },
        { name: 'Forearm Plank', muscle: 'Core', sets: '3', reps: '45s', rest: '60s', anim: 'core' },
      ]},
      Tue: { focus: 'Rest & Steps', isRest: true, exercises: [
        { name: 'Brisk Walk', muscle: 'Cardio', sets: '1', reps: '30 min', rest: '—', anim: 'core' },
      ]},
      Wed: { focus: 'Full Body B', isRest: false, exercises: [
        { name: 'Romanian Deadlift', muscle: 'Legs', sets: '3', reps: '10', rest: '90s', anim: 'squat' },
        { name: 'Overhead Dumbbell Press', muscle: 'Shoulders', sets: '3', reps: '10', rest: '75s', anim: 'press' },
        { name: 'Lat Pulldown', muscle: 'Back', sets: '3', reps: '10–12', rest: '75s', anim: 'pull' },
        { name: 'Dumbbell Curl', muscle: 'Biceps', sets: '2', reps: '12', rest: '60s', anim: 'curl' },
      ]},
      Thu: { focus: 'Rest & Mobility', isRest: true, exercises: [] },
      Fri: { focus: 'Full Body C', isRest: false, exercises: [
        { name: 'Walking Lunges', muscle: 'Legs', sets: '3', reps: '10 / leg', rest: '90s', anim: 'squat' },
        { name: 'Incline Push-ups', muscle: 'Chest', sets: '3', reps: '12', rest: '60s', anim: 'press' },
        { name: 'Single-Arm DB Row', muscle: 'Back', sets: '3', reps: '10 / arm', rest: '75s', anim: 'pull' },
        { name: 'Rope Tricep Pushdown', muscle: 'Triceps', sets: '2', reps: '15', rest: '60s', anim: 'curl' },
      ]},
      Sat: { focus: 'Light Cardio', isRest: true, exercises: [
        { name: 'Zone 2 Cycling', muscle: 'Cardio', sets: '1', reps: '25 min', rest: '—', anim: 'core' },
      ]},
      Sun: { focus: 'Full Rest', isRest: true, exercises: [] },
    },
  },
  {
    id: 'ppl',
    name: 'Push-Pull-Legs',
    level: 'Intermediate',
    daysPerWeek: '6 days / wk',
    duration: '~55 min',
    desc: 'Classic hypertrophy split hitting every muscle group twice weekly.',
    summary: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs', 'Rest'],
    schedule: {
      Mon: { focus: 'Push (Chest, Shoulders, Tri)', isRest: false, exercises: [
        { name: 'Barbell Bench Press', muscle: 'Chest', sets: '4', reps: '6–8', rest: '120s', anim: 'press' },
        { name: 'Incline DB Press', muscle: 'Chest', sets: '3', reps: '10–12', rest: '90s', anim: 'press' },
        { name: 'Lateral Raise', muscle: 'Shoulders', sets: '4', reps: '15', rest: '45s', anim: 'raise' },
        { name: 'Overhead Tricep Ext.', muscle: 'Triceps', sets: '3', reps: '12', rest: '60s', anim: 'curl' },
      ]},
      Tue: { focus: 'Pull (Back, Biceps)', isRest: false, exercises: [
        { name: 'Weighted Pull-ups', muscle: 'Back', sets: '4', reps: '6–8', rest: '120s', anim: 'pull' },
        { name: 'Barbell Row', muscle: 'Back', sets: '3', reps: '8–10', rest: '90s', anim: 'pull' },
        { name: 'Face Pulls', muscle: 'Shoulders', sets: '3', reps: '15', rest: '60s', anim: 'pull' },
        { name: 'EZ-Bar Curl', muscle: 'Biceps', sets: '3', reps: '10–12', rest: '60s', anim: 'curl' },
      ]},
      Wed: { focus: 'Legs (Quads, Hams, Core)', isRest: false, exercises: [
        { name: 'Barbell Back Squat', muscle: 'Legs', sets: '4', reps: '6–8', rest: '150s', anim: 'squat' },
        { name: 'Romanian Deadlift', muscle: 'Legs', sets: '3', reps: '10', rest: '90s', anim: 'squat' },
        { name: 'Walking Lunges', muscle: 'Legs', sets: '3', reps: '12 / leg', rest: '75s', anim: 'squat' },
        { name: 'Cable Crunch', muscle: 'Core', sets: '3', reps: '15', rest: '60s', anim: 'core' },
      ]},
      Thu: { focus: 'Push (Hypertrophy)', isRest: false, exercises: [
        { name: 'Overhead Press', muscle: 'Shoulders', sets: '4', reps: '8', rest: '90s', anim: 'press' },
        { name: 'Cable Chest Fly', muscle: 'Chest', sets: '3', reps: '12–15', rest: '60s', anim: 'raise' },
        { name: 'Dips', muscle: 'Triceps', sets: '3', reps: '10–12', rest: '75s', anim: 'press' },
      ]},
      Fri: { focus: 'Pull (Width & Rear Delt)', isRest: false, exercises: [
        { name: 'Neutral-Grip Pulldown', muscle: 'Back', sets: '4', reps: '10–12', rest: '75s', anim: 'pull' },
        { name: 'Chest-Supported Row', muscle: 'Back', sets: '3', reps: '10', rest: '75s', anim: 'pull' },
        { name: 'Hammer Curl', muscle: 'Biceps', sets: '3', reps: '12', rest: '60s', anim: 'curl' },
      ]},
      Sat: { focus: 'Legs (Glutes & Calves)', isRest: false, exercises: [
        { name: 'Bulgarian Split Squat', muscle: 'Legs', sets: '3', reps: '10 / leg', rest: '90s', anim: 'squat' },
        { name: 'Leg Curl Machine', muscle: 'Legs', sets: '3', reps: '12–15', rest: '60s', anim: 'squat' },
        { name: 'Hanging Leg Raise', muscle: 'Core', sets: '3', reps: '12–15', rest: '60s', anim: 'core' },
      ]},
      Sun: { focus: 'Full Rest', isRest: true, exercises: [] },
    },
  },
  {
    id: 'upperlower',
    name: 'Upper / Lower',
    level: 'Intermediate',
    daysPerWeek: '4 days / wk',
    duration: '~60 min',
    desc: 'High strength return with 3 full recovery days each week.',
    summary: ['Upper A', 'Lower A', 'Rest', 'Upper B', 'Lower B', 'Walk', 'Rest'],
    schedule: {
      Mon: { focus: 'Upper Power', isRest: false, exercises: [
        { name: 'Bench Press', muscle: 'Chest', sets: '4', reps: '5–6', rest: '150s', anim: 'press' },
        { name: 'Weighted Row', muscle: 'Back', sets: '4', reps: '6–8', rest: '120s', anim: 'pull' },
        { name: 'Overhead Press', muscle: 'Shoulders', sets: '3', reps: '8', rest: '90s', anim: 'press' },
      ]},
      Tue: { focus: 'Lower Power', isRest: false, exercises: [
        { name: 'Back Squat', muscle: 'Legs', sets: '4', reps: '5–6', rest: '150s', anim: 'squat' },
        { name: 'Romanian Deadlift', muscle: 'Legs', sets: '3', reps: '8', rest: '120s', anim: 'squat' },
        { name: 'Standing Calf Raise', muscle: 'Legs', sets: '4', reps: '15', rest: '60s', anim: 'squat' },
      ]},
      Wed: { focus: 'Active Recovery', isRest: true, exercises: [] },
      Thu: { focus: 'Upper Hypertrophy', isRest: false, exercises: [
        { name: 'Incline DB Press', muscle: 'Chest', sets: '4', reps: '10–12', rest: '75s', anim: 'press' },
        { name: 'Lat Pulldown', muscle: 'Back', sets: '4', reps: '10–12', rest: '75s', anim: 'pull' },
        { name: 'Incline DB Curl', muscle: 'Biceps', sets: '3', reps: '12', rest: '60s', anim: 'curl' },
        { name: 'Skull Crushers', muscle: 'Triceps', sets: '3', reps: '12', rest: '60s', anim: 'curl' },
      ]},
      Fri: { focus: 'Lower Hypertrophy', isRest: false, exercises: [
        { name: 'Leg Press', muscle: 'Legs', sets: '4', reps: '12', rest: '90s', anim: 'squat' },
        { name: 'Bulgarian Split Squat', muscle: 'Legs', sets: '3', reps: '10', rest: '90s', anim: 'squat' },
        { name: 'Plank Hold', muscle: 'Core', sets: '3', reps: '60s', rest: '60s', anim: 'core' },
      ]},
      Sat: { focus: 'Zone 2 Cardio', isRest: true, exercises: [] },
      Sun: { focus: 'Rest', isRest: true, exercises: [] },
    },
  },
  {
    id: 'advanced',
    name: 'Advanced Split',
    level: 'Advanced',
    daysPerWeek: '5 days / wk',
    duration: '~70 min',
    desc: 'High-volume specialization for chest, back, legs, arms, and delts.',
    summary: ['Chest', 'Back', 'Legs', 'Delts', 'Arms', 'HIIT', 'Rest'],
    schedule: {
      Mon: { focus: 'Chest Specialization', isRest: false, exercises: [
        { name: 'Barbell Bench Press', muscle: 'Chest', sets: '5', reps: '5–8', rest: '150s', anim: 'press' },
        { name: 'Incline DB Press', muscle: 'Chest', sets: '4', reps: '8–10', rest: '90s', anim: 'press' },
        { name: 'Weighted Dips', muscle: 'Chest', sets: '3', reps: '10', rest: '90s', anim: 'press' },
        { name: 'Cable Fly Drop-Set', muscle: 'Chest', sets: '3', reps: '15', rest: '60s', anim: 'raise' },
      ]},
      Tue: { focus: 'Back Thickness & Width', isRest: false, exercises: [
        { name: 'Weighted Pull-ups', muscle: 'Back', sets: '4', reps: '6–8', rest: '120s', anim: 'pull' },
        { name: 'Pendlay Row', muscle: 'Back', sets: '4', reps: '6–8', rest: '120s', anim: 'pull' },
        { name: 'Single-Arm Cable Row', muscle: 'Back', sets: '3', reps: '12', rest: '60s', anim: 'pull' },
      ]},
      Wed: { focus: 'Legs (Heavy)', isRest: false, exercises: [
        { name: 'Barbell Back Squat', muscle: 'Legs', sets: '5', reps: '5', rest: '180s', anim: 'squat' },
        { name: 'Stiff-Leg Deadlift', muscle: 'Legs', sets: '4', reps: '8', rest: '120s', anim: 'squat' },
        { name: 'Leg Extension', muscle: 'Legs', sets: '3', reps: '15', rest: '60s', anim: 'squat' },
      ]},
      Thu: { focus: 'Shoulders & Core', isRest: false, exercises: [
        { name: 'Standing OHP', muscle: 'Shoulders', sets: '4', reps: '6–8', rest: '120s', anim: 'press' },
        { name: 'Cable Lateral Raise', muscle: 'Shoulders', sets: '4', reps: '15', rest: '45s', anim: 'raise' },
        { name: 'Reverse Pec Deck', muscle: 'Shoulders', sets: '3', reps: '15', rest: '60s', anim: 'pull' },
        { name: 'Ab Wheel Rollout', muscle: 'Core', sets: '3', reps: '12', rest: '60s', anim: 'core' },
      ]},
      Fri: { focus: 'Arms & Forearms', isRest: false, exercises: [
        { name: 'Close-Grip Bench', muscle: 'Triceps', sets: '4', reps: '8', rest: '90s', anim: 'press' },
        { name: 'Preacher Curl', muscle: 'Biceps', sets: '4', reps: '10', rest: '60s', anim: 'curl' },
        { name: 'Overhead Cable Ext.', muscle: 'Triceps', sets: '3', reps: '12', rest: '60s', anim: 'curl' },
        { name: 'Hammer Curl', muscle: 'Biceps', sets: '3', reps: '12', rest: '60s', anim: 'curl' },
      ]},
      Sat: { focus: 'Conditioning HIIT', isRest: false, exercises: [
        { name: 'Sprint Intervals', muscle: 'Cardio', sets: '8', reps: '30s on', rest: '60s', anim: 'core' },
      ]},
      Sun: { focus: 'Full Recovery', isRest: true, exercises: [] },
    },
  },
];

window.MYOTRACK.exerciseLibrary = {
  Chest: {
    defaultSide: 'front',
    subMuscles: [
      { id: 'upper-pec', name: 'Upper Pecs', role: 'Clavicular head · incline press & upward fly' },
      { id: 'mid-pec', name: 'Mid Pecs', role: 'Sternal head · horizontal pushing power' },
      { id: 'lower-pec', name: 'Lower Pecs', role: 'Costal fibers · dips & decline angle' },
    ],
    exercises: [
      {
        id: 'ex-bench', name: 'Barbell Bench Press', target: 'mid-pec', level: 'Compound', anim: 'press',
        primary: ['Mid Pecs', 'Anterior Delts'], secondary: ['Triceps', 'Upper Pecs'],
        sets: '4 × 8–10', rest: '90–120s',
        fibers: 'Sternal pectoral fibers fan horizontally from sternum to humerus. Lowering the bar under control stretches these fibers under high mechanical tension, recruiting fast-twitch Type II units during the drive phase.',
        cues: [
          'Pin shoulder blades down and back against the bench for a stable base.',
          'Lower the bar smoothly to mid-chest with elbows tucked ~45°.',
          'Drive feet into the floor and press upward in a slight arc toward the rack.',
          'Exhale past the sticking point and avoid violently locking elbows.',
        ],
      },
      {
        id: 'ex-incline', name: 'Incline Dumbbell Press', target: 'upper-pec', level: 'Compound', anim: 'press',
        primary: ['Upper Pecs'], secondary: ['Anterior Delts', 'Triceps'],
        sets: '3 × 10–12', rest: '75s',
        fibers: 'Setting the bench to 30° aligns the clavicular pec fibers directly against gravity. Dumbbells allow slight inward convergence at the top, achieving peak fiber shortening across the upper chest.',
        cues: [
          'Set bench angle to 30° (too steep shifts load to front shoulders).',
          'Lower dumbbells beside your upper chest until elbows sit slightly below torso.',
          'Press up and slightly inward without clanging weights together.',
        ],
      },
      {
        id: 'ex-fly', name: 'Cable Chest Fly', target: 'mid-pec', level: 'Isolation', anim: 'raise',
        primary: ['Mid Pecs', 'Lower Pecs'], secondary: ['Anterior Delts'],
        sets: '3 × 12–15', rest: '60s',
        fibers: 'Because cables maintain constant tension even when hands meet at midline, the pectoralis major remains loaded in its fully shortened position — ideal for metabolic stress.',
        cues: [
          'Take one step forward into a staggered stance with soft elbows.',
          'Sweep hands together in a wide hug arc, keeping wrists neutral.',
          'Pause 1 second squeezing inner pecs before returning slowly.',
        ],
      },
      {
        id: 'ex-dips', name: 'Chest-Lean Dips', target: 'lower-pec', level: 'Compound', anim: 'press',
        primary: ['Lower Pecs'], secondary: ['Triceps', 'Anterior Delts'],
        sets: '3 × 8–12', rest: '90s',
        fibers: 'Leaning the torso forward ~20° places downward extension demand on costal (lower) pec fibers as the upper arm pulls back toward the ribs.',
        cues: [
          'Grip parallel bars, hinge chest forward, and tuck chin gently.',
          'Descend slowly until shoulders reach slightly below elbow level.',
          'Press through palms keeping chest leaned forward throughout.',
        ],
      },
    ],
  },
  Back: {
    defaultSide: 'back',
    subMuscles: [
      { id: 'lats', name: 'Lats (Width)', role: 'Pulls arms down & back for V-taper' },
      { id: 'rhomboids', name: 'Mid Back', role: 'Rhomboids & mid traps · posture & thickness' },
      { id: 'lower-back', name: 'Erector Spinae', role: 'Spinal extension & hinge stability' },
    ],
    exercises: [
      {
        id: 'ex-pullup', name: 'Weighted Pull-ups', target: 'lats', level: 'Compound', anim: 'pull',
        primary: ['Lats', 'Teres Major'], secondary: ['Biceps', 'Mid Traps'],
        sets: '4 × 6–8', rest: '120s',
        fibers: 'The latissimus dorsi fibers sweep from the lower spine up to the arm. A dead-hang start puts the lats into a deep loaded stretch that triggers strong vertical pulling recruitment.',
        cues: [
          'Start from a controlled hang, then depress shoulders before bending elbows.',
          'Drive elbows down toward your back pockets rather than pulling with wrists.',
          'Lift sternum toward the bar and lower smoothly for 2–3 seconds.',
        ],
      },
      {
        id: 'ex-cablerow', name: 'Seated Cable Row', target: 'rhomboids', level: 'Compound', anim: 'pull',
        primary: ['Mid Back', 'Rhomboids'], secondary: ['Lats', 'Biceps'],
        sets: '3 × 10–12', rest: '75s',
        fibers: 'Horizontal rowing pulls the shoulder blades together, strongly shortening rhomboid and middle trapezius fibers to build upper-back density.',
        cues: [
          'Keep torso tall with a slight natural curve in the lower back.',
          'Lead the pull with elbows, squeezing shoulder blades firmly at the torso.',
          'Allow controlled scapular protraction on the stretch without rounding lumbar spine.',
        ],
      },
      {
        id: 'ex-rdl-back', name: 'Back Extension (45°)', target: 'lower-back', level: 'Accessory', anim: 'squat',
        primary: ['Erector Spinae'], secondary: ['Glutes', 'Hamstrings'],
        sets: '3 × 12–15', rest: '60s',
        fibers: 'Spinal erectors contain dense slow-twitch posture fibers alongside powerful hip extensors. Isometric bracing protects vertebrae under heavy compound lifts.',
        cues: [
          'Position pad just below hip crease so your pelvis pivots freely.',
          'Lower with a neutral spine, feeling stretch in hamstrings.',
          'Rise to a straight body line — avoid hyperextending past neutral.',
        ],
      },
    ],
  },
  Biceps: {
    defaultSide: 'front',
    subMuscles: [
      { id: 'long-head', name: 'Long Head', role: 'Outer peak · arms behind torso curls' },
      { id: 'short-head', name: 'Short Head', role: 'Inner thickness · supinated curls' },
      { id: 'brachialis', name: 'Brachialis', role: 'Pushes biceps higher · neutral hammer grip' },
    ],
    exercises: [
      {
        id: 'ex-incline-curl', name: 'Incline Dumbbell Curl', target: 'long-head', level: 'Isolation', anim: 'curl',
        primary: ['Biceps Long Head'], secondary: ['Brachialis', 'Forearms'],
        sets: '3 × 10–12', rest: '60s',
        fibers: 'Because the long head crosses the shoulder joint, placing your elbows behind the torso pre-stretches the fibers — producing superior stimulus across the bicep peak.',
        cues: [
          'Set bench to 45–55° and keep head and shoulders glued back.',
          'Let elbows point straight toward the floor throughout the rep.',
          'Rotate palms fully upward (supinate) as you curl and squeeze at top.',
        ],
      },
      {
        id: 'ex-hammer', name: 'Hammer Curl', target: 'brachialis', level: 'Isolation', anim: 'curl',
        primary: ['Brachialis', 'Brachioradialis'], secondary: ['Biceps'],
        sets: '3 × 12', rest: '60s',
        fibers: 'A neutral thumbs-up grip places the brachialis in its strongest mechanical lever beneath the biceps, boosting overall arm width and elbow stability.',
        cues: [
          'Keep thumbs pointing upward and elbows pinned beside ribs.',
          'Avoid rocking hips to swing dumbbells up.',
          'Pause at 90° on the way down for extra brachialis tension.',
        ],
      },
    ],
  },
  Triceps: {
    defaultSide: 'back',
    subMuscles: [
      { id: 'tri-long', name: 'Long Head', role: 'Largest mass · overhead extensions' },
      { id: 'tri-lat', name: 'Lateral Head', role: 'Outer horseshoe · rope pushdowns' },
    ],
    exercises: [
      {
        id: 'ex-pushdown', name: 'Rope Tricep Pushdown', target: 'tri-lat', level: 'Isolation', anim: 'curl',
        primary: ['Triceps Lateral Head'], secondary: ['Medial Head', 'Long Head'],
        sets: '3 × 12–15', rest: '60s',
        fibers: 'Pinning elbows at the sides keeps the long head neutral while maximizing tension on the lateral head as the forearm extends straight down.',
        cues: [
          'Lean slightly forward with elbows locked close to your ribcage.',
          'Extend down and gently flare the rope handles outward at lockout.',
          'Return only until forearms break slightly past parallel to maintain load.',
        ],
      },
      {
        id: 'ex-overhead-tri', name: 'Overhead Cable Extension', target: 'tri-long', level: 'Isolation', anim: 'press',
        primary: ['Triceps Long Head'], secondary: ['Lateral Head'],
        sets: '3 × 10–12', rest: '75s',
        fibers: 'Raising the arms overhead lengthens the biarticular long head over the shoulder, generating intense stretch-mediated hypertrophy.',
        cues: [
          'Step into a split stance leaning ~15° forward for balance.',
          'Keep upper arms still near ears and flex deeply behind head.',
          'Extend smoothly without flaring ribs.',
        ],
      },
    ],
  },
  Shoulders: {
    defaultSide: 'front',
    subMuscles: [
      { id: 'ant-delt', name: 'Front Delts', role: 'Overhead & forward pressing power' },
      { id: 'lat-delt', name: 'Side Delts', role: 'V-taper width · lateral abduction' },
      { id: 'post-delt', name: 'Rear Delts', role: 'Shoulder health & 3D depth' },
    ],
    exercises: [
      {
        id: 'ex-ohp', name: 'Overhead Shoulder Press', target: 'ant-delt', level: 'Compound', anim: 'press',
        primary: ['Front Delts'], secondary: ['Side Delts', 'Triceps', 'Core'],
        sets: '4 × 8', rest: '90–120s',
        fibers: 'Anterior deltoid fibers orient vertically upward, acting as prime movers during overhead flexion while deep core muscles stabilize the stacked spine.',
        cues: [
          'Brace glutes and abs so ribs stay stacked over hips.',
          'Tuck chin slightly as bar passes face, then push head gently through.',
          'Keep wrists vertical directly above elbows.',
        ],
      },
      {
        id: 'ex-latraise', name: 'Dumbbell Lateral Raise', target: 'lat-delt', level: 'Isolation', anim: 'raise',
        primary: ['Side Delts'], secondary: ['Upper Traps'],
        sets: '4 × 15', rest: '45–60s',
        fibers: 'The multipennate lateral deltoid generates high force across a short range. Raising arms slightly in front (scapular plane) minimizes impingement and maximizes fiber alignment.',
        cues: [
          'Raise dumbbells ~20–30° forward of your torso line, not straight out.',
          'Lead with elbows slightly above wrists until arms reach parallel.',
          'Lower slowly over 2–3 seconds to keep tension off traps.',
        ],
      },
      {
        id: 'ex-facepull', name: 'Cable Face Pull', target: 'post-delt', level: 'Accessory', anim: 'pull',
        primary: ['Rear Delts', 'External Rotators'], secondary: ['Mid Traps'],
        sets: '3 × 15', rest: '60s',
        fibers: 'Posterior deltoid and infraspinatus fibers externally rotate the shoulder, balancing pressing volume and promoting healthy joint mechanics.',
        cues: [
          'Set cable at forehead height using a rope attachment.',
          'Pull rope toward your temples while rotating thumbs backward.',
          'Hold the peak contraction for 1 full second.',
        ],
      },
    ],
  },
  Legs: {
    defaultSide: 'front',
    subMuscles: [
      { id: 'quads', name: 'Quadriceps', role: 'Knee extension · squats & lunges' },
      { id: 'hams', name: 'Hamstrings', role: 'Hip hinge & knee flexion' },
      { id: 'glutes', name: 'Glutes', role: 'Primary hip power & athletic drive' },
    ],
    exercises: [
      {
        id: 'ex-squat', name: 'Barbell Back Squat', target: 'quads', level: 'Compound', anim: 'squat',
        primary: ['Quadriceps', 'Glutes'], secondary: ['Hamstrings', 'Core', 'Erectors'],
        sets: '4 × 6–8', rest: '120–150s',
        fibers: 'Deep knee and hip flexion simultaneously stretches the vastus muscles of the quads and gluteus maximus, recruiting the largest total muscle mass in the body.',
        cues: [
          'Take a 360° bracing breath into your belly before descending.',
          'Sit down between your hips while knees track in line with toes.',
          'Reach parallel or below with flat feet, then drive mid-foot into the floor.',
        ],
      },
      {
        id: 'ex-rdl', name: 'Romanian Deadlift', target: 'hams', level: 'Compound', anim: 'squat',
        primary: ['Hamstrings', 'Glutes'], secondary: ['Erector Spinae', 'Forearms'],
        sets: '3 × 10', rest: '90s',
        fibers: 'Keeping knees softly bent emphasizes eccentric lengthening across biceps femoris and semitendinosus fibers — a top stimulus for hamstring strength and injury prevention.',
        cues: [
          'Push hips straight backward as the bar grazes your thighs.',
          'Stop descending as soon as hips stop traveling back (mid-shin).',
          'Drive hips forward squeezing glutes strongly to stand tall.',
        ],
      },
      {
        id: 'ex-bss', name: 'Bulgarian Split Squat', target: 'glutes', level: 'Compound', anim: 'squat',
        primary: ['Glutes', 'Quadriceps'], secondary: ['Core', 'Adductors'],
        sets: '3 × 10 / leg', rest: '90s',
        fibers: 'Unilateral loading removes left-right strength imbalances and increases stretch on the working glute while firing hip stabilizers.',
        cues: [
          'Rest laces of rear foot lightly on bench; 85% weight stays on front leg.',
          'Slightly hinge torso forward to bias glutes, or stay upright for quads.',
          'Lower knee smoothly toward the floor and drive up evenly.',
        ],
      },
    ],
  },
  Core: {
    defaultSide: 'front',
    subMuscles: [
      { id: 'rectus', name: 'Upper / Lower Abs', role: 'Spinal flexion & anterior bracing' },
      { id: 'obliques', name: 'Obliques', role: 'Anti-rotation & torso stability' },
    ],
    exercises: [
      {
        id: 'ex-plank', name: 'RKC Forearm Plank', target: 'rectus', level: 'Isometric', anim: 'core',
        primary: ['Rectus Abdominis', 'Transverse Abs'], secondary: ['Glutes', 'Shoulders'],
        sets: '3 × 45–60s', rest: '45s',
        fibers: 'Deep transverse abdominis fibers wrap horizontally around the torso like a natural lifting belt. Active posterior pelvic tilt turns a casual hold into maximal isometric tension.',
        cues: [
          'Position elbows under shoulders and squeeze fists firmly.',
          'Tuck tailbone under slightly and squeeze glutes hard.',
          'Actively pull elbows mentally toward your toes without moving them.',
        ],
      },
      {
        id: 'ex-hangraise', name: 'Hanging Knee Raise', target: 'rectus', level: 'Accessory', anim: 'core',
        primary: ['Lower Abs', 'Hip Flexors'], secondary: ['Obliques', 'Grip'],
        sets: '3 × 12–15', rest: '60s',
        fibers: 'Posteriorly curling the pelvis upward actively shortens the lower rectus fibers rather than relying purely on hip flexors.',
        cues: [
          'Hold bar steadily without swinging momentum.',
          'Curl knees up and gently roll hips toward your ribcage at the top.',
          'Lower slowly until body hangs straight again.',
        ],
      },
    ],
  },
};

window.MYOTRACK.foods = [
  { id: 'f-rice', name: 'Rice', cat: 'Grain', raw: { kcal: 365, p: 7.1, c: 80.0, f: 0.7, fib: 1.3 }, cooked: { kcal: 130, p: 2.7, c: 28.2, f: 0.3, fib: 0.4 } },
  { id: 'f-paneer', name: 'Paneer', cat: 'Dairy', raw: { kcal: 265, p: 18.3, c: 3.4, f: 20.8, fib: 0 }, cooked: { kcal: 296, p: 19.5, c: 3.8, f: 22.9, fib: 0 } },
  { id: 'f-chicken', name: 'Chicken Breast', cat: 'Protein', raw: { kcal: 120, p: 22.5, c: 0, f: 2.6, fib: 0 }, cooked: { kcal: 165, p: 31.0, c: 0, f: 3.6, fib: 0 } },
  { id: 'f-eggs', name: 'Eggs', cat: 'Protein', raw: { kcal: 143, p: 12.6, c: 0.7, f: 9.5, fib: 0 }, cooked: { kcal: 155, p: 12.6, c: 1.1, f: 10.6, fib: 0 } },
  { id: 'f-oats', name: 'Oats', cat: 'Grain', raw: { kcal: 389, p: 16.9, c: 66.3, f: 6.9, fib: 10.6 }, cooked: { kcal: 71, p: 2.5, c: 12.0, f: 1.5, fib: 1.7 } },
  { id: 'f-roti', name: 'Roti (Wheat)', cat: 'Grain', raw: { kcal: 340, p: 11.8, c: 71.0, f: 1.8, fib: 10.7 }, cooked: { kcal: 301, p: 9.7, c: 54.4, f: 4.6, fib: 6.5 } },
  { id: 'f-dal', name: 'Dal (Lentils)', cat: 'Legume', raw: { kcal: 352, p: 24.6, c: 63.4, f: 1.1, fib: 10.7 }, cooked: { kcal: 116, p: 9.0, c: 20.1, f: 0.4, fib: 7.9 } },
  { id: 'f-whey', name: 'Whey Protein', cat: 'Supplement', raw: { kcal: 400, p: 80.0, c: 7.5, f: 5.0, fib: 0 }, cooked: { kcal: 400, p: 80.0, c: 7.5, f: 5.0, fib: 0 } },
  { id: 'f-yogurt', name: 'Greek Yogurt', cat: 'Dairy', raw: { kcal: 97, p: 10.0, c: 3.6, f: 5.0, fib: 0 }, cooked: { kcal: 97, p: 10.0, c: 3.6, f: 5.0, fib: 0 } },
  { id: 'f-soya', name: 'Soya Chunks', cat: 'Protein', raw: { kcal: 345, p: 52.0, c: 33.0, f: 0.5, fib: 13.0 }, cooked: { kcal: 115, p: 17.3, c: 11.0, f: 0.2, fib: 4.3 } },
  { id: 'f-banana', name: 'Banana', cat: 'Fruit', raw: { kcal: 89, p: 1.1, c: 22.8, f: 0.3, fib: 2.6 }, cooked: { kcal: 110, p: 1.3, c: 27.0, f: 0.4, fib: 2.8 } },
  { id: 'f-sweetpot', name: 'Sweet Potato', cat: 'Carb', raw: { kcal: 86, p: 1.6, c: 20.1, f: 0.1, fib: 3.0 }, cooked: { kcal: 90, p: 2.0, c: 20.7, f: 0.2, fib: 3.3 } },
  { id: 'f-pb', name: 'Peanut Butter', cat: 'Fats', raw: { kcal: 588, p: 25.1, c: 20.0, f: 50.4, fib: 6.0 }, cooked: { kcal: 588, p: 25.1, c: 20.0, f: 50.4, fib: 6.0 } },
  { id: 'f-salmon', name: 'Salmon Fillet', cat: 'Protein', raw: { kcal: 208, p: 20.4, c: 0, f: 13.4, fib: 0 }, cooked: { kcal: 232, p: 25.4, c: 0, f: 13.9, fib: 0 } },
  { id: 'f-tofu', name: 'Firm Tofu', cat: 'Protein', raw: { kcal: 144, p: 17.3, c: 2.8, f: 8.7, fib: 2.3 }, cooked: { kcal: 158, p: 18.8, c: 3.0, f: 9.6, fib: 2.5 } },
  { id: 'f-broccoli', name: 'Broccoli', cat: 'Veggie', raw: { kcal: 34, p: 2.8, c: 6.6, f: 0.4, fib: 2.6 }, cooked: { kcal: 35, p: 2.4, c: 7.2, f: 0.4, fib: 3.3 } },
  { id: 'f-quinoa', name: 'Quinoa', cat: 'Grain', raw: { kcal: 368, p: 14.1, c: 64.2, f: 6.1, fib: 7.0 }, cooked: { kcal: 120, p: 4.4, c: 21.3, f: 1.9, fib: 2.8 } },
  { id: 'f-chickpea', name: 'Chickpeas (Chana)', cat: 'Legume', raw: { kcal: 364, p: 19.3, c: 61.0, f: 6.0, fib: 17.4 }, cooked: { kcal: 164, p: 8.9, c: 27.4, f: 2.6, fib: 7.6 } },
  { id: 'f-almonds', name: 'Almonds', cat: 'Fats', raw: { kcal: 579, p: 21.2, c: 21.6, f: 49.9, fib: 12.5 }, cooked: { kcal: 598, p: 21.0, c: 21.0, f: 52.5, fib: 11.8 } },
  { id: 'f-milk', name: 'Milk (Toned)', cat: 'Dairy', raw: { kcal: 58, p: 3.2, c: 4.8, f: 3.0, fib: 0 }, cooked: { kcal: 61, p: 3.3, c: 4.9, f: 3.1, fib: 0 } },
];

window.MYOTRACK.exercisePool = [
  { name: 'Barbell Bench Press', muscle: 'Chest', anim: 'press' },
  { name: 'Incline Dumbbell Press', muscle: 'Chest', anim: 'press' },
  { name: 'Cable Chest Fly', muscle: 'Chest', anim: 'raise' },
  { name: 'Chest-Lean Dips', muscle: 'Chest', anim: 'press' },
  { name: 'Weighted Pull-ups', muscle: 'Back', anim: 'pull' },
  { name: 'Seated Cable Row', muscle: 'Back', anim: 'pull' },
  { name: 'Barbell Row', muscle: 'Back', anim: 'pull' },
  { name: 'Lat Pulldown', muscle: 'Back', anim: 'pull' },
  { name: 'Barbell Back Squat', muscle: 'Legs', anim: 'squat' },
  { name: 'Romanian Deadlift', muscle: 'Legs', anim: 'squat' },
  { name: 'Bulgarian Split Squat', muscle: 'Legs', anim: 'squat' },
  { name: 'Leg Press', muscle: 'Legs', anim: 'squat' },
  { name: 'Overhead Shoulder Press', muscle: 'Shoulders', anim: 'press' },
  { name: 'Dumbbell Lateral Raise', muscle: 'Shoulders', anim: 'raise' },
  { name: 'Cable Face Pull', muscle: 'Shoulders', anim: 'pull' },
  { name: 'Incline Dumbbell Curl', muscle: 'Biceps', anim: 'curl' },
  { name: 'Hammer Curl', muscle: 'Biceps', anim: 'curl' },
  { name: 'Rope Tricep Pushdown', muscle: 'Triceps', anim: 'curl' },
  { name: 'Overhead Cable Extension', muscle: 'Triceps', anim: 'press' },
  { name: 'Forearm Plank', muscle: 'Core', anim: 'core' },
  { name: 'Hanging Knee Raise', muscle: 'Core', anim: 'core' },
];
