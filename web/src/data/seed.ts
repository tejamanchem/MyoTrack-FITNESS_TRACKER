import {
  AnimKey,
  ChallengeRoom,
  ExerciseGuide,
  FoodRecord,
  MealLogItem,
  MealSlot,
  MuscleInfo,
  ProgressPhoto,
  ScheduleDay,
  SplitId,
  WeightPoint,
} from '../types';

export const MUSCLES: MuscleInfo[] = [
  { id: 'Chest', name: 'Chest', defaultSide: 'front', subMuscles: [
    { id: 'upper-pec', name: 'Upper Pecs', role: 'Clavicular head · incline press' },
    { id: 'mid-pec', name: 'Mid Pecs', role: 'Sternal head · horizontal press' },
    { id: 'lower-pec', name: 'Lower Pecs', role: 'Costal fibers · dips & decline' },
  ]},
  { id: 'Back', name: 'Back', defaultSide: 'back', subMuscles: [
    { id: 'lats', name: 'Lats (Width)', role: 'Vertical pull & V-taper' },
    { id: 'rhomboids', name: 'Mid Back', role: 'Rhomboids & traps thickness' },
    { id: 'lower-back', name: 'Erectors', role: 'Spinal extension & stability' },
  ]},
  { id: 'Biceps', name: 'Biceps', defaultSide: 'front', subMuscles: [
    { id: 'long-head', name: 'Long Head', role: 'Outer peak · incline curls' },
    { id: 'short-head', name: 'Short Head', role: 'Inner thickness' },
    { id: 'brachialis', name: 'Brachialis', role: 'Neutral hammer curls' },
  ]},
  { id: 'Triceps', name: 'Triceps', defaultSide: 'back', subMuscles: [
    { id: 'tri-long', name: 'Long Head', role: 'Overhead extensions' },
    { id: 'tri-lat', name: 'Lateral Head', role: 'Outer horseshoe pushdowns' },
  ]},
  { id: 'Shoulders', name: 'Shoulders', defaultSide: 'front', subMuscles: [
    { id: 'ant-delt', name: 'Front Delts', role: 'Overhead pressing' },
    { id: 'lat-delt', name: 'Side Delts', role: 'Width & lateral raises' },
    { id: 'post-delt', name: 'Rear Delts', role: 'Posture & 3D depth' },
  ]},
  { id: 'Legs', name: 'Legs', defaultSide: 'front', subMuscles: [
    { id: 'quads', name: 'Quadriceps', role: 'Knee extension & squats' },
    { id: 'hams', name: 'Hamstrings', role: 'Hip hinge power' },
    { id: 'glutes', name: 'Glutes', role: 'Primary hip drive' },
  ]},
  { id: 'Core', name: 'Core', defaultSide: 'front', subMuscles: [
    { id: 'rectus', name: 'Abs', role: 'Anterior bracing & flexion' },
    { id: 'obliques', name: 'Obliques', role: 'Anti-rotation stability' },
  ]},
];

export const EXERCISES: ExerciseGuide[] = [
  { id: 'ex-bench', name: 'Barbell Bench Press', muscle: 'Chest', subMuscle: 'mid-pec', secondary: ['Front Delts', 'Triceps'], equipment: 'Barbell', difficulty: 'Intermediate', sets: '4 × 8-10', rest: '90s', anim: 'press',
    fibers: 'Sternal pectoral fibers fan horizontally from sternum to humerus. Controlled lowering stretches these fibers under high mechanical tension and recruits fast-twitch Type II units during the drive.',
    cues: ['Retract and depress shoulder blades against the bench.', 'Lower bar smoothly to mid-chest with elbows tucked ~45°.', 'Drive feet into the floor and press upward in a slight arc.', 'Control the eccentric for 2 full seconds.'] },
  { id: 'ex-incline', name: 'Incline Dumbbell Press', muscle: 'Chest', subMuscle: 'upper-pec', secondary: ['Front Delts', 'Triceps'], equipment: 'Dumbbells', difficulty: 'Beginner', sets: '3 × 10-12', rest: '75s', anim: 'press',
    fibers: 'A 30° bench angle aligns clavicular pec fibers directly against gravity. Dumbbells allow inward convergence at the top for peak upper-chest fiber shortening.',
    cues: ['Set bench to 30°.', 'Lower dumbbells beside upper chest.', 'Press up and slightly inward without clanging.'] },
  { id: 'ex-fly', name: 'Cable Chest Fly', muscle: 'Chest', subMuscle: 'mid-pec', secondary: ['Front Delts'], equipment: 'Cable', difficulty: 'Beginner', sets: '3 × 12-15', rest: '60s', anim: 'raise',
    fibers: 'Cables keep constant tension at midline peak contraction — loading pectoralis major fibers in their fully shortened range.',
    cues: ['Staggered stance with soft elbows.', 'Sweep hands in a wide hug arc.', 'Hold 1s squeeze before returning smoothly.'] },
  { id: 'ex-dips', name: 'Chest-Lean Dips', muscle: 'Chest', subMuscle: 'lower-pec', secondary: ['Triceps', 'Front Delts'], equipment: 'Bodyweight', difficulty: 'Intermediate', sets: '3 × 8-12', rest: '90s', anim: 'press',
    fibers: 'Leaning forward ~20° shifts demand directly onto costal (lower) pec fibers.',
    cues: ['Hinge chest forward gently.', 'Descend until shoulders sit slightly below elbows.', 'Drive up keeping torso leaned.'] },
  { id: 'ex-pullup', name: 'Weighted Pull-ups', muscle: 'Back', subMuscle: 'lats', secondary: ['Biceps', 'Mid Traps'], equipment: 'Pull-up Bar', difficulty: 'Advanced', sets: '4 × 6-8', rest: '120s', anim: 'pull',
    fibers: 'Latissimus dorsi fibers sweep from lower spine to humerus; a dead-hang start applies deep stretch-mediated mechanical tension.',
    cues: ['Depress shoulders before bending elbows.', 'Drive elbows down toward back pockets.', 'Lower smoothly for 2-3 seconds.'] },
  { id: 'ex-row', name: 'Seated Cable Row', muscle: 'Back', subMuscle: 'rhomboids', secondary: ['Lats', 'Biceps'], equipment: 'Cable', difficulty: 'Beginner', sets: '3 × 10-12', rest: '75s', anim: 'pull',
    fibers: 'Horizontal rowing maximally shortens rhomboid and middle trapezius fibers for upper-back density.',
    cues: ['Keep torso tall with neutral lumbar curve.', 'Lead with elbows and squeeze shoulder blades.', 'Allow controlled reach on the stretch.'] },
  { id: 'ex-incline-curl', name: 'Incline Dumbbell Curl', muscle: 'Biceps', subMuscle: 'long-head', secondary: ['Forearms'], equipment: 'Dumbbells', difficulty: 'Beginner', sets: '3 × 10-12', rest: '60s', anim: 'curl',
    fibers: 'Placing elbows behind the torso pre-stretches the biarticular biceps long head for peak hypertrophy.',
    cues: ['Bench at 45-55°.', 'Keep elbows pointing straight down.', 'Fully supinate palms at the top.'] },
  { id: 'ex-hammer', name: 'Hammer Curl', muscle: 'Biceps', subMuscle: 'brachialis', secondary: ['Biceps'], equipment: 'Dumbbells', difficulty: 'Beginner', sets: '3 × 12', rest: '60s', anim: 'curl',
    fibers: 'Neutral grip puts maximal mechanical leverage on the brachialis beneath the biceps.',
    cues: ['Thumbs point up throughout.', 'Zero hip swing.', 'Pause briefly at 90° on the way down.'] },
  { id: 'ex-pushdown', name: 'Rope Tricep Pushdown', muscle: 'Triceps', subMuscle: 'tri-lat', secondary: ['Medial Head'], equipment: 'Cable', difficulty: 'Beginner', sets: '3 × 12-15', rest: '60s', anim: 'curl',
    fibers: 'Fixed elbows beside ribs focus load across the lateral triceps head during elbow extension.',
    cues: ['Lean slightly forward.', 'Flare rope outward at bottom lockout.', 'Return slightly past parallel.'] },
  { id: 'ex-oh-tri', name: 'Overhead Cable Ext.', muscle: 'Triceps', subMuscle: 'tri-long', secondary: ['Lateral Head'], equipment: 'Cable', difficulty: 'Intermediate', sets: '3 × 10-12', rest: '75s', anim: 'press',
    fibers: 'Shoulder flexion lengthens the triceps long head overhead for intense stretch-mediated stimulus.',
    cues: ['Keep upper arms near ears.', 'Flex deeply behind head.', 'Extend smoothly without flaring ribs.'] },
  { id: 'ex-ohp', name: 'Overhead Shoulder Press', muscle: 'Shoulders', subMuscle: 'ant-delt', secondary: ['Triceps', 'Core'], equipment: 'Barbell', difficulty: 'Intermediate', sets: '4 × 8', rest: '90s', anim: 'press',
    fibers: 'Vertical pressing aligns anterior deltoid fibers directly against gravity while core stabilizes the spine.',
    cues: ['Brace glutes and abs.', 'Tuck chin as bar clears face.', 'Stack wrists directly above elbows.'] },
  { id: 'ex-latraise', name: 'Dumbbell Lateral Raise', muscle: 'Shoulders', subMuscle: 'lat-delt', secondary: ['Upper Traps'], equipment: 'Dumbbells', difficulty: 'Beginner', sets: '4 × 15', rest: '45s', anim: 'raise',
    fibers: 'Raising arms ~25° forward in the scapular plane aligns lateral deltoid fibers with minimal shoulder impingement.',
    cues: ['Lead with elbows.', 'Stop at shoulder parallel.', 'Lower slowly over 2-3 seconds.'] },
  { id: 'ex-facepull', name: 'Cable Face Pull', muscle: 'Shoulders', subMuscle: 'post-delt', secondary: ['Mid Traps'], equipment: 'Cable', difficulty: 'Beginner', sets: '3 × 15', rest: '60s', anim: 'pull',
    fibers: 'Posterior deltoids and external rotators balance heavy pressing volume and reinforce shoulder health.',
    cues: ['Cable at forehead height.', 'Pull toward temples rotating thumbs back.', 'Hold peak squeeze for 1s.'] },
  { id: 'ex-squat', name: 'Barbell Back Squat', muscle: 'Legs', subMuscle: 'quads', secondary: ['Glutes', 'Core'], equipment: 'Barbell', difficulty: 'Intermediate', sets: '4 × 6-8', rest: '120s', anim: 'squat',
    fibers: 'Deep knee and hip flexion stretches vastus quad muscles and gluteus maximus across the largest total mass in the body.',
    cues: ['360° belly brace before descent.', 'Knees track in line with toes.', 'Drive evenly through mid-foot.'] },
  { id: 'ex-rdl', name: 'Romanian Deadlift', muscle: 'Legs', subMuscle: 'hams', secondary: ['Glutes', 'Erectors'], equipment: 'Barbell', difficulty: 'Intermediate', sets: '3 × 10', rest: '90s', anim: 'squat',
    fibers: 'Soft knees isolate eccentric lengthening across hamstring fibers for hinge power and injury resilience.',
    cues: ['Push hips straight backward.', 'Bar grazes thighs to mid-shin.', 'Squeeze glutes to stand tall.'] },
  { id: 'ex-bss', name: 'Bulgarian Split Squat', muscle: 'Legs', subMuscle: 'glutes', secondary: ['Quads', 'Core'], equipment: 'Dumbbells', difficulty: 'Intermediate', sets: '3 × 10/leg', rest: '90s', anim: 'squat',
    fibers: 'Unilateral loading removes left-right imbalances and stretches the working glute deeply.',
    cues: ['85% weight on front leg.', 'Slight torso lean for glutes.', 'Lower knee smoothly and drive up.'] },
  { id: 'ex-plank', name: 'RKC Forearm Plank', muscle: 'Core', subMuscle: 'rectus', secondary: ['Glutes', 'Shoulders'], equipment: 'Bodyweight', difficulty: 'Beginner', sets: '3 × 45-60s', rest: '45s', anim: 'core',
    fibers: 'Deep transverse abdominis fibers wrap around the waist like a natural belt during active pelvic tuck bracing.',
    cues: ['Elbows stacked under shoulders.', 'Tuck tailbone and squeeze glutes.', 'Mentally pull elbows toward toes.'] },
  { id: 'ex-hangraise', name: 'Hanging Knee Raise', muscle: 'Core', subMuscle: 'rectus', secondary: ['Obliques'], equipment: 'Pull-up Bar', difficulty: 'Intermediate', sets: '3 × 12-15', rest: '60s', anim: 'core',
    fibers: 'Posteriorly curling the pelvis upward actively shortens lower rectus abdominis fibers.',
    cues: ['Zero body swing.', 'Roll hips toward ribcage at top.', 'Lower slowly to full hang.'] },
];

export const FOODS: FoodRecord[] = [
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

export const AUTO_PLANS: Array<{
  id: SplitId;
  name: string;
  level: string;
  daysPerWeek: string;
  duration: string;
  desc: string;
  summary: string[];
  build: () => ScheduleDay[];
}> = [
  {
    id: 'beginner_full_body',
    name: 'Beginner Full Body',
    level: 'Beginner',
    daysPerWeek: '3 days / wk',
    duration: '~45 min',
    desc: 'Balanced compound lifts Mon/Wed/Fri with generous recovery.',
    summary: ['Full A', 'Rest', 'Full B', 'Rest', 'Full C', 'Walk', 'Rest'],
    build: () => [
      { day: 'Mon', dateNum: '28', focus: 'Full Body A (Strength + Upper)', isRest: false, exercises: [
        { id: 'bfb-1', name: 'Barbell Back Squat', muscle: 'Legs', sets: '3', reps: '8-10', rest: '90s', anim: 'squat' },
        { id: 'bfb-2', name: 'Barbell Bench Press', muscle: 'Chest', sets: '3', reps: '8-10', rest: '90s', anim: 'press' },
        { id: 'bfb-3', name: 'Incline Dumbbell Press', muscle: 'Chest', sets: '3', reps: '10-12', rest: '75s', anim: 'press' },
        { id: 'bfb-4', name: 'Seated Cable Row', muscle: 'Back', sets: '3', reps: '10-12', rest: '75s', anim: 'pull' },
        { id: 'bfb-5', name: 'Dumbbell Lateral Raise', muscle: 'Shoulders', sets: '3', reps: '15', rest: '60s', anim: 'raise' },
        { id: 'bfb-6', name: 'Rope Tricep Pushdown', muscle: 'Triceps', sets: '2', reps: '12-15', rest: '60s', anim: 'curl' },
        { id: 'bfb-7', name: 'RKC Forearm Plank', muscle: 'Core', sets: '3', reps: '45s', rest: '60s', anim: 'core' },
      ]},
      { day: 'Tue', dateNum: '29', focus: 'Active Recovery & Core', isRest: true, exercises: [
        { id: 'bfb-t1', name: 'Hanging Knee Raise', muscle: 'Core', sets: '3', reps: '12', rest: '60s', anim: 'core' },
        { id: 'bfb-t2', name: 'RKC Forearm Plank', muscle: 'Core', sets: '3', reps: '45s', rest: '45s', anim: 'core' },
      ]},
      { day: 'Wed', dateNum: '30', focus: 'Full Body B (Hinge + Pull)', isRest: false, exercises: [
        { id: 'bfb-8', name: 'Romanian Deadlift', muscle: 'Legs', sets: '3', reps: '10', rest: '90s', anim: 'squat' },
        { id: 'bfb-9', name: 'Overhead Shoulder Press', muscle: 'Shoulders', sets: '3', reps: '8-10', rest: '90s', anim: 'press' },
        { id: 'bfb-10', name: 'Lat Pulldown', muscle: 'Back', sets: '3', reps: '10-12', rest: '75s', anim: 'pull' },
        { id: 'bfb-11', name: 'Cable Chest Fly (Mid)', muscle: 'Chest', sets: '3', reps: '12-15', rest: '60s', anim: 'raise' },
        { id: 'bfb-12', name: 'Incline Dumbbell Curl', muscle: 'Biceps', sets: '3', reps: '10-12', rest: '60s', anim: 'curl' },
        { id: 'bfb-13', name: 'Cable Face Pull', muscle: 'Shoulders', sets: '3', reps: '15', rest: '60s', anim: 'pull' },
        { id: 'bfb-14', name: 'Hanging Knee Raise', muscle: 'Core', sets: '3', reps: '12-15', rest: '60s', anim: 'core' },
      ]},
      { day: 'Thu', dateNum: '31', focus: 'Rest & Mobility Flow', isRest: true, exercises: [
        { id: 'bfb-th1', name: 'RKC Forearm Plank', muscle: 'Core', sets: '2', reps: '45s', rest: '45s', anim: 'core' },
      ]},
      { day: 'Fri', dateNum: '01', focus: 'Full Body C (Hypertrophy)', isRest: false, exercises: [
        { id: 'bfb-15', name: 'Bulgarian Split Squat', muscle: 'Legs', sets: '3', reps: '10/leg', rest: '90s', anim: 'squat' },
        { id: 'bfb-16', name: 'Flat Dumbbell Press', muscle: 'Chest', sets: '3', reps: '10-12', rest: '75s', anim: 'press' },
        { id: 'bfb-17', name: 'Low-to-High Cable Fly', muscle: 'Chest', sets: '3', reps: '12-15', rest: '60s', anim: 'raise' },
        { id: 'bfb-18', name: 'Weighted Pull-ups', muscle: 'Back', sets: '3', reps: '6-8', rest: '90s', anim: 'pull' },
        { id: 'bfb-19', name: 'Hammer Curl', muscle: 'Biceps', sets: '3', reps: '12', rest: '60s', anim: 'curl' },
        { id: 'bfb-20', name: 'Overhead Cable Ext.', muscle: 'Triceps', sets: '3', reps: '12', rest: '60s', anim: 'press' },
        { id: 'bfb-21', name: 'Chest-Lean Dips', muscle: 'Chest', sets: '2', reps: '10', rest: '75s', anim: 'press' },
      ]},
      { day: 'Sat', dateNum: '02', focus: 'Light Cardio & Core', isRest: true, exercises: [
        { id: 'bfb-s1', name: 'RKC Forearm Plank', muscle: 'Core', sets: '3', reps: '60s', rest: '45s', anim: 'core' },
      ]},
      { day: 'Sun', dateNum: '03', focus: 'Full Rest', isRest: true, exercises: [] },
    ],
  },
  {
    id: 'ppl',
    name: 'Push-Pull-Legs',
    level: 'Intermediate',
    daysPerWeek: '6 days / wk',
    duration: '~55 min',
    desc: 'Classic hypertrophy split hitting every muscle group twice weekly.',
    summary: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs', 'Rest'],
    build: () => [
      { day: 'Mon', dateNum: '28', focus: 'Push (Chest, Delts, Tri)', isRest: false, exercises: [
        { id: 'ppl-1', name: 'Barbell Bench Press', muscle: 'Chest', sets: '4', reps: '6-8', rest: '120s', anim: 'press' },
        { id: 'ppl-2', name: 'Incline Dumbbell Press', muscle: 'Chest', sets: '3', reps: '10-12', rest: '90s', anim: 'press' },
        { id: 'ppl-3', name: 'Dumbbell Lateral Raise', muscle: 'Shoulders', sets: '4', reps: '15', rest: '45s', anim: 'raise' },
        { id: 'ppl-4', name: 'Rope Tricep Pushdown', muscle: 'Triceps', sets: '3', reps: '12-15', rest: '60s', anim: 'curl' },
      ]},
      { day: 'Tue', dateNum: '29', focus: 'Pull (Back, Biceps)', isRest: false, exercises: [
        { id: 'ppl-5', name: 'Weighted Pull-ups', muscle: 'Back', sets: '4', reps: '6-8', rest: '120s', anim: 'pull' },
        { id: 'ppl-6', name: 'Seated Cable Row', muscle: 'Back', sets: '3', reps: '10-12', rest: '75s', anim: 'pull' },
        { id: 'ppl-7', name: 'Cable Face Pull', muscle: 'Shoulders', sets: '3', reps: '15', rest: '60s', anim: 'pull' },
        { id: 'ppl-8', name: 'Incline Dumbbell Curl', muscle: 'Biceps', sets: '3', reps: '10-12', rest: '60s', anim: 'curl' },
      ]},
      { day: 'Wed', dateNum: '30', focus: 'Legs & Core', isRest: false, exercises: [
        { id: 'ppl-9', name: 'Barbell Back Squat', muscle: 'Legs', sets: '4', reps: '6-8', rest: '150s', anim: 'squat' },
        { id: 'ppl-10', name: 'Romanian Deadlift', muscle: 'Legs', sets: '3', reps: '10', rest: '90s', anim: 'squat' },
        { id: 'ppl-11', name: 'Hanging Knee Raise', muscle: 'Core', sets: '3', reps: '15', rest: '60s', anim: 'core' },
      ]},
      { day: 'Thu', dateNum: '31', focus: 'Push (Hypertrophy)', isRest: false, exercises: [
        { id: 'ppl-12', name: 'Overhead Shoulder Press', muscle: 'Shoulders', sets: '4', reps: '8', rest: '90s', anim: 'press' },
        { id: 'ppl-13', name: 'Cable Chest Fly', muscle: 'Chest', sets: '3', reps: '12-15', rest: '60s', anim: 'raise' },
        { id: 'ppl-14', name: 'Chest-Lean Dips', muscle: 'Chest', sets: '3', reps: '10-12', rest: '75s', anim: 'press' },
      ]},
      { day: 'Fri', dateNum: '01', focus: 'Pull (Width & Arms)', isRest: false, exercises: [
        { id: 'ppl-15', name: 'Weighted Pull-ups', muscle: 'Back', sets: '3', reps: '8-10', rest: '90s', anim: 'pull' },
        { id: 'ppl-16', name: 'Hammer Curl', muscle: 'Biceps', sets: '3', reps: '12', rest: '60s', anim: 'curl' },
      ]},
      { day: 'Sat', dateNum: '02', focus: 'Legs (Power)', isRest: false, exercises: [
        { id: 'ppl-17', name: 'Bulgarian Split Squat', muscle: 'Legs', sets: '3', reps: '10/leg', rest: '90s', anim: 'squat' },
        { id: 'ppl-18', name: 'RKC Forearm Plank', muscle: 'Core', sets: '3', reps: '60s', rest: '60s', anim: 'core' },
      ]},
      { day: 'Sun', dateNum: '03', focus: 'Full Rest', isRest: true, exercises: [] },
    ],
  },
  {
    id: 'upper_lower',
    name: 'Upper / Lower',
    level: 'Intermediate',
    daysPerWeek: '4 days / wk',
    duration: '~60 min',
    desc: 'High strength return with 3 full recovery days each week.',
    summary: ['Upper A', 'Lower A', 'Rest', 'Upper B', 'Lower B', 'Walk', 'Rest'],
    build: () => [
      { day: 'Mon', dateNum: '28', focus: 'Upper Power', isRest: false, exercises: [
        { id: 'ul-1', name: 'Barbell Bench Press', muscle: 'Chest', sets: '4', reps: '5-6', rest: '150s', anim: 'press' },
        { id: 'ul-2', name: 'Seated Cable Row', muscle: 'Back', sets: '4', reps: '6-8', rest: '120s', anim: 'pull' },
        { id: 'ul-3', name: 'Overhead Shoulder Press', muscle: 'Shoulders', sets: '3', reps: '8', rest: '90s', anim: 'press' },
      ]},
      { day: 'Tue', dateNum: '29', focus: 'Lower Power', isRest: false, exercises: [
        { id: 'ul-4', name: 'Barbell Back Squat', muscle: 'Legs', sets: '4', reps: '5-6', rest: '150s', anim: 'squat' },
        { id: 'ul-5', name: 'Romanian Deadlift', muscle: 'Legs', sets: '3', reps: '8', rest: '120s', anim: 'squat' },
      ]},
      { day: 'Wed', dateNum: '30', focus: 'Active Recovery', isRest: true, exercises: [] },
      { day: 'Thu', dateNum: '31', focus: 'Upper Hypertrophy', isRest: false, exercises: [
        { id: 'ul-6', name: 'Incline Dumbbell Press', muscle: 'Chest', sets: '4', reps: '10-12', rest: '75s', anim: 'press' },
        { id: 'ul-7', name: 'Incline Dumbbell Curl', muscle: 'Biceps', sets: '3', reps: '12', rest: '60s', anim: 'curl' },
        { id: 'ul-8', name: 'Overhead Cable Ext.', muscle: 'Triceps', sets: '3', reps: '12', rest: '60s', anim: 'press' },
      ]},
      { day: 'Fri', dateNum: '01', focus: 'Lower Hypertrophy', isRest: false, exercises: [
        { id: 'ul-9', name: 'Bulgarian Split Squat', muscle: 'Legs', sets: '3', reps: '10/leg', rest: '90s', anim: 'squat' },
        { id: 'ul-10', name: 'RKC Forearm Plank', muscle: 'Core', sets: '3', reps: '60s', rest: '60s', anim: 'core' },
      ]},
      { day: 'Sat', dateNum: '02', focus: 'Zone 2 Cardio', isRest: true, exercises: [] },
      { day: 'Sun', dateNum: '03', focus: 'Rest', isRest: true, exercises: [] },
    ],
  },
  {
    id: 'advanced_split',
    name: 'Advanced Split',
    level: 'Advanced',
    daysPerWeek: '5 days / wk',
    duration: '~70 min',
    desc: 'High-volume specialization for chest, back, legs, delts, and arms.',
    summary: ['Chest', 'Back', 'Legs', 'Delts', 'Arms', 'HIIT', 'Rest'],
    build: () => [
      { day: 'Mon', dateNum: '28', focus: 'Chest Specialization', isRest: false, exercises: [
        { id: 'ad-1', name: 'Barbell Bench Press', muscle: 'Chest', sets: '5', reps: '5-8', rest: '150s', anim: 'press' },
        { id: 'ad-2', name: 'Incline Dumbbell Press', muscle: 'Chest', sets: '4', reps: '8-10', rest: '90s', anim: 'press' },
        { id: 'ad-3', name: 'Chest-Lean Dips', muscle: 'Chest', sets: '3', reps: '10', rest: '90s', anim: 'press' },
      ]},
      { day: 'Tue', dateNum: '29', focus: 'Back Thickness & Width', isRest: false, exercises: [
        { id: 'ad-4', name: 'Weighted Pull-ups', muscle: 'Back', sets: '4', reps: '6-8', rest: '120s', anim: 'pull' },
        { id: 'ad-5', name: 'Seated Cable Row', muscle: 'Back', sets: '4', reps: '10', rest: '90s', anim: 'pull' },
      ]},
      { day: 'Wed', dateNum: '30', focus: 'Legs Heavy', isRest: false, exercises: [
        { id: 'ad-6', name: 'Barbell Back Squat', muscle: 'Legs', sets: '5', reps: '5', rest: '180s', anim: 'squat' },
        { id: 'ad-7', name: 'Romanian Deadlift', muscle: 'Legs', sets: '4', reps: '8', rest: '120s', anim: 'squat' },
      ]},
      { day: 'Thu', dateNum: '31', focus: 'Shoulders & Core', isRest: false, exercises: [
        { id: 'ad-8', name: 'Overhead Shoulder Press', muscle: 'Shoulders', sets: '4', reps: '6-8', rest: '120s', anim: 'press' },
        { id: 'ad-9', name: 'Dumbbell Lateral Raise', muscle: 'Shoulders', sets: '4', reps: '15', rest: '45s', anim: 'raise' },
        { id: 'ad-10', name: 'Hanging Knee Raise', muscle: 'Core', sets: '3', reps: '15', rest: '60s', anim: 'core' },
      ]},
      { day: 'Fri', dateNum: '01', focus: 'Arms Specialization', isRest: false, exercises: [
        { id: 'ad-11', name: 'Incline Dumbbell Curl', muscle: 'Biceps', sets: '4', reps: '10', rest: '60s', anim: 'curl' },
        { id: 'ad-12', name: 'Rope Tricep Pushdown', muscle: 'Triceps', sets: '4', reps: '12', rest: '60s', anim: 'curl' },
      ]},
      { day: 'Sat', dateNum: '02', focus: 'Conditioning HIIT', isRest: true, exercises: [] },
      { day: 'Sun', dateNum: '03', focus: 'Full Recovery', isRest: true, exercises: [] },
    ],
  },
];

export const INITIAL_MEALS: Record<MealSlot, MealLogItem[]> = {
  Breakfast: [
    { id: 'm1', name: 'Eggs', state: 'Cooked', grams: 150, kcal: 233, p: 18.9, c: 1.7, f: 16.5, fib: 0 },
    { id: 'm2', name: 'Oats', state: 'Raw', grams: 60, kcal: 233, p: 10.1, c: 39.8, f: 4.1, fib: 6.4 },
    { id: 'm3', name: 'Banana', state: 'Raw', grams: 100, kcal: 89, p: 1.1, c: 22.8, f: 0.3, fib: 2.6 },
  ],
  Lunch: [
    { id: 'm4', name: 'Chicken Breast', state: 'Cooked', grams: 150, kcal: 248, p: 46.5, c: 0, f: 5.4, fib: 0 },
    { id: 'm5', name: 'Rice', state: 'Cooked', grams: 200, kcal: 260, p: 5.4, c: 56.4, f: 0.6, fib: 0.8 },
    { id: 'm6', name: 'Dal (Lentils)', state: 'Cooked', grams: 100, kcal: 116, p: 9.0, c: 20.1, f: 0.4, fib: 7.9 },
  ],
  Dinner: [
    { id: 'm7', name: 'Paneer', state: 'Raw', grams: 100, kcal: 265, p: 18.3, c: 3.4, f: 20.8, fib: 0 },
    { id: 'm8', name: 'Roti (Wheat)', state: 'Cooked', grams: 65, kcal: 196, p: 6.3, c: 35.4, f: 3.0, fib: 4.2 },
  ],
  Snacks: [],
};

export const INITIAL_WEIGHTS: WeightPoint[] = [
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
];

export const INITIAL_PHOTOS: ProgressPhoto[] = [
  { id: 'p1', label: 'Week 1', date: '03 Dec', pose: 'Front', weight: '75.8 kg', note: 'Morning fasted baseline' },
  { id: 'p2', label: 'Week 2', date: '12 Dec', pose: 'Side', weight: '75.1 kg', note: 'Consistent lighting' },
  { id: 'p3', label: 'Week 4', date: '31 Dec', pose: 'Front', weight: '74.2 kg', note: 'Same wall & light' },
];

export const INITIAL_ROOMS: ChallengeRoom[] = [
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
      { id: 'c1', title: 'Max Push-ups', type: 'reps', myBest: 42, leaderScore: 45, leaderName: 'Arjun', timeLeft: '3d 6h', pointsPerUnit: 5 },
      { id: 'c2', title: 'Strict Pull-ups', type: 'reps', myBest: 12, leaderScore: 15, leaderName: 'Arjun', timeLeft: '5d 2h', pointsPerUnit: 15 },
      { id: 'c3', title: 'Air Squats (2 min)', type: 'reps', myBest: 74, leaderScore: 78, leaderName: 'Riya', timeLeft: '4d 11h', pointsPerUnit: 3 },
      { id: 'c4', title: 'Plank Hold', type: 'time', myBest: 135, leaderScore: 165, leaderName: 'Arjun', timeLeft: '6d 1h', pointsPerUnit: 2 },
    ],
    feed: [
      { id: 'f1', user: 'Arjun', init: 'AR', color: '#C6FF00', text: 'logged 45 push-ups (New Room Record)', time: '14m ago', reactions: [{ emoji: '🔥', count: 5, active: false }, { emoji: '💪', count: 3, active: true }] },
      { id: 'f2', user: 'You (Teja)', init: 'TJ', color: '#38BDF8', text: 'beat your plank record (2m 15s)', time: '2h ago', reactions: [{ emoji: '⚡', count: 4, active: true }, { emoji: '👏', count: 6, active: false }] },
      { id: 'f3', user: 'Riya', init: 'RY', color: '#F59E0B', text: 'logged 78 squats in 2:00 with proof clip', time: '5h ago', reactions: [{ emoji: '🔥', count: 4, active: false }] },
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
    ],
    challenges: [
      { id: 'c5', title: 'Max Push-ups', type: 'reps', myBest: 42, leaderScore: 39, leaderName: 'Meera', timeLeft: '6d 12h', pointsPerUnit: 5 },
      { id: 'c6', title: 'Plank Hold', type: 'time', myBest: 135, leaderScore: 120, leaderName: 'Rohan', timeLeft: '8d 4h', pointsPerUnit: 2 },
    ],
    feed: [
      { id: 'f5', user: 'Meera', init: 'MR', color: '#34D399', text: 'joined the Push-up sprint challenge', time: '3h ago', reactions: [{ emoji: '🔥', count: 2, active: false }] },
    ],
  },
];

export const INITIAL_WEEKLY = [
  { day: 'Mon', distance: 6.4, calories: 580, workout: 'Push Day' },
  { day: 'Tue', distance: 9.1, calories: 790, workout: 'Pull Day' },
  { day: 'Wed', distance: 4.8, calories: 460, workout: 'Legs & Core' },
  { day: 'Thu', distance: 8.3, calories: 640, workout: 'Push Day (Today)' },
  { day: 'Fri', distance: 7.2, calories: 690, workout: 'Pull Day' },
  { day: 'Sat', distance: 10.6, calories: 870, workout: 'Legs & HIIT' },
  { day: 'Sun', distance: 5.4, calories: 410, workout: 'Active Recovery' },
];

export const ANIM_DEFAULT: Record<string, AnimKey> = {
  Chest: 'press',
  Back: 'pull',
  Biceps: 'curl',
  Triceps: 'curl',
  Shoulders: 'raise',
  Legs: 'squat',
  Core: 'core',
};
