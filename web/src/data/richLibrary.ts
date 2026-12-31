import { AnimKey, FoodRecord } from '../types';

export interface SubRegionGuide {
  id: string;
  muscle: string;
  title: string;
  anatomy: string;
  fiberDirection: string;
  bestAngles: string;
  commonMistake: string;
  accent: string;
}

export interface RichExercise {
  id: string;
  name: string;
  muscle: string;
  subMuscle: string;
  secondary: string[];
  equipment: string;
  difficulty: string;
  sets: string;
  rest: string;
  anim: AnimKey;
  image?: string;
  description: string;
  fibers: string;
  cues: string[];
  bestFoods: Array<{ food: string; reason: string }>;
}

export const CHEST_SUB_GUIDES: SubRegionGuide[] = [
  {
    id: 'upper-pec',
    muscle: 'Chest',
    title: 'Upper Chest (Clavicular Head)',
    anatomy: 'Originates along the inner half of the collarbone (clavicle) and inserts onto the upper humerus.',
    fiberDirection: 'Fibers angle downward and outward (~30–40°), pulling the arm upward and across the chest.',
    bestAngles: '30° Incline bench press, low-to-high cable fly, feet-elevated push-ups.',
    commonMistake: 'Setting the bench too steep (45°+), shifting load to front deltoids instead of upper pecs.',
    accent: '#F59E0B',
  },
  {
    id: 'mid-pec',
    muscle: 'Chest',
    title: 'Middle Chest (Sternal Head)',
    anatomy: 'Largest fan-shaped region arising from the sternum and costal cartilages 1–6.',
    fiberDirection: 'Fibers run horizontally across the ribcage, driving powerful horizontal shoulder adduction.',
    bestAngles: 'Flat barbell/dumbbell bench press, pec deck fly, mid cable fly.',
    commonMistake: 'Flaring elbows to 90° and bouncing the bar instead of tucking elbows ~45° with retracted scapulae.',
    accent: '#38BDF8',
  },
  {
    id: 'lower-pec',
    muscle: 'Chest',
    title: 'Lower Chest (Costal Head)',
    anatomy: 'Lowermost abdominal/costal fibers connecting the lower ribs and external oblique aponeurosis.',
    fiberDirection: 'Fibers slope upward toward the humerus, pulling the arms down and inward across the midline.',
    bestAngles: 'Decline bench press (-15°), chest-lean parallel dips, high-to-low cable crossover.',
    commonMistake: 'Staying upright on dips (shifts load to triceps) instead of leaning torso ~20° forward.',
    accent: '#C6FF00',
  },
];

export const RICH_EXERCISES: RichExercise[] = [
  // ===== CHEST: UPPER (4) =====
  {
    id: 'ex-inc-bb', name: 'Incline Barbell Press', muscle: 'Chest', subMuscle: 'upper-pec',
    secondary: ['Front Delts', 'Triceps'], equipment: 'Barbell', difficulty: 'Intermediate',
    sets: '4 × 6-8', rest: '120s', anim: 'press',
    description: 'Premier compound barbell lift for building the collarbone shelf of the upper chest.',
    fibers: 'At a 30° incline, clavicular pectoral fibers receive maximal vertical resistance across the full pressing arc.',
    cues: ['Set bench to 30° (not 45°).', 'Retract shoulder blades firmly onto pad.', 'Lower bar just below collarbone with elbows ~45°.', 'Drive upward smoothly without aggressive lockout.'],
    bestFoods: [{ food: 'Chicken Breast + Rice', reason: 'Fast glycogen refill & 35g+ complete protein.' }, { food: 'Banana (Pre-Workout)', reason: 'Quick carbs for heavy pressing output.' }],
  },
  {
    id: 'ex-inc-db', name: 'Incline Dumbbell Press', muscle: 'Chest', subMuscle: 'upper-pec',
    secondary: ['Front Delts', 'Triceps'], equipment: 'Dumbbells', difficulty: 'Beginner',
    sets: '3 × 10-12', rest: '90s', anim: 'press', image: '/images/incline-press.jpg',
    description: 'Allows a deeper stretch and inward converging arc than a barbell for balanced upper-chest fullness.',
    fibers: 'Free dumbbells permit natural humeral convergence at lockout, peaking clavicular fiber shortening.',
    cues: ['Use a 30° bench angle.', 'Lower dumbbells beside upper chest until elbows sit slightly below torso.', 'Press up and gently inward without clanging.'],
    bestFoods: [{ food: 'Paneer + Roti', reason: 'High-protein vegetarian muscle repair meal.' }, { food: 'Whey Protein + Milk', reason: 'Fast leucine spike post-workout.' }],
  },
  {
    id: 'ex-low-high-fly', name: 'Low-to-High Cable Fly', muscle: 'Chest', subMuscle: 'upper-pec',
    secondary: ['Front Delts'], equipment: 'Cable', difficulty: 'Beginner',
    sets: '3 × 12-15', rest: '60s', anim: 'raise', image: '/images/cable-fly.jpg',
    description: 'Pure isolation move tracking upward directly along upper-chest fiber lines with constant tension.',
    fibers: 'Constant cable torque eliminates the dead zone at the top of dumbbell flyes.',
    cues: ['Set pulleys at lowest notch.', 'Stagger stance with soft elbows.', 'Sweep hands upward until thumbs meet at eye level.', 'Hold 1–2s peak squeeze.'],
    bestFoods: [{ food: 'Greek Yogurt + Dates', reason: 'Protein + fast antioxidants.' }],
  },
  {
    id: 'ex-inc-pushup', name: 'Feet-Elevated Push-ups', muscle: 'Chest', subMuscle: 'upper-pec',
    secondary: ['Core', 'Shoulders', 'Triceps'], equipment: 'Bodyweight', difficulty: 'Beginner',
    sets: '3 × 12-15', rest: '60s', anim: 'core',
    description: 'Decline-angle bodyweight pressing that shifts extra load onto the upper chest shelf and core stabilizers.',
    fibers: 'Elevating feet angles the torso downward so pressing mimics an incline bench angle.',
    cues: ['Elevate toes on a 12–18" bench.', 'Brace abs and squeeze glutes.', 'Lower upper chest cleanly with elbows ~40°.', 'Push away and protract shoulder blades.'],
    bestFoods: [{ food: 'Eggs (3 Whole)', reason: 'Compact complete protein & choline.' }],
  },

  // ===== CHEST: MIDDLE (4) =====
  {
    id: 'ex-bench', name: 'Barbell Bench Press', muscle: 'Chest', subMuscle: 'mid-pec',
    secondary: ['Front Delts', 'Triceps'], equipment: 'Barbell', difficulty: 'Intermediate',
    sets: '4 × 8-10', rest: '90-120s', anim: 'press', image: '/images/bench-press.jpg',
    description: 'Classic horizontal compound lift for raw upper-body strength and dense middle-chest thickness.',
    fibers: 'Sternal pectoral fibers fan horizontally from sternum to humerus under maximal mechanical stretch.',
    cues: ['Pin shoulder blades down and back.', 'Lower smoothly to mid-chest with elbows tucked ~45°.', 'Drive feet into floor and press in a slight J-curve.'],
    bestFoods: [{ food: 'Chicken Breast + Rice', reason: 'Ideal 2:1 carb-to-protein reload.' }, { food: 'Dal + Brown Rice', reason: 'Complete vegetarian amino profile.' }],
  },
  {
    id: 'ex-flat-db', name: 'Flat Dumbbell Press', muscle: 'Chest', subMuscle: 'mid-pec',
    secondary: ['Triceps', 'Front Delts'], equipment: 'Dumbbells', difficulty: 'Beginner',
    sets: '3 × 10-12', rest: '75s', anim: 'press',
    description: 'Greater bottom stretch than a barbell and exposes left-right strength imbalances.',
    fibers: 'Deep sternal stretch recruits more motor units across the entire middle chest.',
    cues: ['Plant feet flat with retracted scapulae.', 'Lower handles to outer chest level.', 'Press smoothly without clanging weights.'],
    bestFoods: [{ food: 'Fish + Potato', reason: 'Omega-3 joint support + clean carbs.' }],
  },
  {
    id: 'ex-cable-fly', name: 'Cable Chest Fly (Mid)', muscle: 'Chest', subMuscle: 'mid-pec',
    secondary: ['Front Delts'], equipment: 'Cable', difficulty: 'Beginner',
    sets: '3 × 12-15', rest: '60s', anim: 'raise', image: '/images/cable-fly.jpg',
    description: 'Isolates horizontal sternal fibers without triceps fatigue limiting chest stimulus.',
    fibers: 'Peak cable torque matches horizontal adduction across midline.',
    cues: ['Set pulleys at chest height.', 'Hug outward with fixed soft elbows.', 'Squeeze cleanly in front of sternum.'],
    bestFoods: [{ food: 'Whey Protein Shake', reason: 'Fast post-pump recovery.' }],
  },
  {
    id: 'ex-pec-deck', name: 'Pec Deck Machine Fly', muscle: 'Chest', subMuscle: 'mid-pec',
    secondary: ['Front Delts'], equipment: 'Machine', difficulty: 'Beginner',
    sets: '3 × 12-15', rest: '60s', anim: 'raise',
    description: 'High-stability machine isolation ideal for safely pushing mid and inner chest close to failure.',
    fibers: 'External pad stability focuses pure neural drive directly into sternal fibers.',
    cues: ['Align handles with mid-chest.', 'Glue upper back to pad.', 'Squeeze forearms together for 1s.'],
    bestFoods: [{ food: 'Curd + Walnuts', reason: 'Balanced protein + healthy fats.' }],
  },

  // ===== CHEST: LOWER (4) =====
  {
    id: 'ex-decline-bb', name: 'Decline Barbell Press', muscle: 'Chest', subMuscle: 'lower-pec',
    secondary: ['Triceps'], equipment: 'Barbell', difficulty: 'Intermediate',
    sets: '3 × 8-10', rest: '90s', anim: 'press',
    description: 'Slight -15° decline loads the lower outer chest border with low anterior shoulder stress.',
    fibers: 'Downward pressing aligns costal pectoral fibers squarely against gravity.',
    cues: ['Lock ankles firmly under roller pads.', 'Lower bar to lower sternum line.', 'Press vertically with retracted scapulae.'],
    bestFoods: [{ food: 'Paneer Bhurji + Chapati', reason: 'High-protein recovery meal.' }],
  },
  {
    id: 'ex-dips', name: 'Chest-Lean Dips', muscle: 'Chest', subMuscle: 'lower-pec',
    secondary: ['Triceps', 'Front Delts'], equipment: 'Bodyweight', difficulty: 'Intermediate',
    sets: '3 × 8-12', rest: '90s', anim: 'press',
    description: 'Gold-standard bodyweight lower-chest builder sculpting a crisp lower pec line.',
    fibers: 'Forward ~20° torso lean puts costal lower-pec fibers through a deep loaded stretch.',
    cues: ['Grip parallel bars and lean chest forward.', 'Descend until upper arms pass parallel slightly.', 'Drive through palms keeping forward lean.'],
    bestFoods: [{ food: 'Eggs + Sweet Potato', reason: 'Clean carbs + complete protein.' }],
  },
  {
    id: 'ex-high-low-fly', name: 'High-to-Low Cable Crossover', muscle: 'Chest', subMuscle: 'lower-pec',
    secondary: ['Front Delts'], equipment: 'Cable', difficulty: 'Beginner',
    sets: '3 × 12-15', rest: '60s', anim: 'raise', image: '/images/cable-fly.jpg',
    description: 'Follows the downward diagonal slope of lower pec fibers for razor-sharp inner-lower contraction.',
    fibers: 'Downward cable arc hits costal fibers through full shortening.',
    cues: ['Set pulleys above head height.', 'Lean slightly forward.', 'Press handles downward and together in front of hips.'],
    bestFoods: [{ food: 'Tofu + Broccoli', reason: 'Lean protein + vitamin C for tendon repair.' }],
  },
  {
    id: 'ex-decline-db', name: 'Decline Dumbbell Press', muscle: 'Chest', subMuscle: 'lower-pec',
    secondary: ['Triceps'], equipment: 'Dumbbells', difficulty: 'Beginner',
    sets: '3 × 10-12', rest: '75s', anim: 'press',
    description: 'Shoulder-friendly lower-chest press allowing natural wrist rotation and deep stretch.',
    fibers: 'Converging dumbbell arc maximizes costal lower-pec recruitment.',
    cues: ['Bench set to -15° decline.', 'Lower beside outer lower chest.', 'Press up and slightly inward.'],
    bestFoods: [{ food: 'Rajma Chawal', reason: 'Fiber-rich complex carbs + plant protein.' }],
  },

  // ===== BACK (8 COMPLETE EXERCISES) =====
  {
    id: 'ex-pullup', name: 'Weighted Pull-ups', muscle: 'Back', subMuscle: 'lats',
    secondary: ['Biceps', 'Mid Traps'], equipment: 'Pull-up Bar', difficulty: 'Advanced',
    sets: '4 × 6-8', rest: '120s', anim: 'pull', image: '/images/pullup.jpg',
    description: 'Gold-standard vertical pull building dramatic lat width and V-taper silhouette.',
    fibers: 'Latissimus dorsi fibers sweep from lower spine to humerus; dead-hang start applies deep stretch.',
    cues: ['Depress shoulders before bending elbows.', 'Drive elbows down toward back pockets.', 'Lower over 2–3 seconds.'],
    bestFoods: [{ food: 'Chicken Breast + Quinoa', reason: 'Lean complete protein for pulling strength.' }],
  },
  {
    id: 'ex-lat-pd', name: 'Lat Pulldown', muscle: 'Back', subMuscle: 'lats',
    secondary: ['Biceps'], equipment: 'Cable', difficulty: 'Beginner',
    sets: '3 × 10-12', rest: '75s', anim: 'pull', image: '/images/pullup.jpg',
    description: 'Controlled vertical lat pull ideal for progressive overload across all experience levels.',
    fibers: 'Shoulder adduction stretches and contracts the outer lat border cleanly.',
    cues: ['Grip slightly wider than shoulders.', 'Slight 10° lean back, pull bar to upper chest.', 'Control the return to full stretch.'],
    bestFoods: [{ food: 'Fish + Rice', reason: 'Omega-3 recovery + clean glycogen.' }],
  },
  {
    id: 'ex-bb-row', name: 'Barbell Bent-Over Row', muscle: 'Back', subMuscle: 'rhomboids',
    secondary: ['Lats', 'Biceps', 'Erectors'], equipment: 'Barbell', difficulty: 'Intermediate',
    sets: '4 × 8-10', rest: '90s', anim: 'pull',
    description: 'Heavy compound row packing density across the entire upper and middle back.',
    fibers: 'Hinged torso aligns mid-traps, rhomboids, and lats against gravity simultaneously.',
    cues: ['Hinge torso ~45° with braced neutral spine.', 'Pull bar smoothly to lower ribcage.', 'Squeeze shoulder blades firmly every rep.'],
    bestFoods: [{ food: 'Mutton / Chicken + Rice', reason: 'Strength-focused protein + carbs.' }],
  },
  {
    id: 'ex-row', name: 'Seated Cable Row', muscle: 'Back', subMuscle: 'rhomboids',
    secondary: ['Lats', 'Biceps'], equipment: 'Cable', difficulty: 'Beginner',
    sets: '3 × 10-12', rest: '75s', anim: 'pull',
    description: 'Builds dense upper-back thickness and reinforces upright posture with zero lower-back fatigue.',
    fibers: 'Horizontal scapular retraction maximally shortens rhomboid & middle trapezius fibers.',
    cues: ['Keep torso tall.', 'Lead with elbows, squeeze blades together.', 'Allow controlled reach on eccentric.'],
    bestFoods: [{ food: 'Eggs + Oats', reason: 'Steady amino supply & soluble fiber.' }],
  },
  {
    id: 'ex-db-row', name: 'Single-Arm Dumbbell Row', muscle: 'Back', subMuscle: 'lats',
    secondary: ['Biceps', 'Core'], equipment: 'Dumbbells', difficulty: 'Beginner',
    sets: '3 × 10-12/arm', rest: '60s', anim: 'pull',
    description: 'Unilateral row letting you pull deeply toward the hip to isolate each lat evenly.',
    fibers: 'Sweep toward the hip maximally shortens lower lat fibers while bracing obliques.',
    cues: ['Support one knee and hand on bench.', 'Pull elbow back toward hip pocket.', 'Avoid twisting torso violently.'],
    bestFoods: [{ food: 'Paneer + Dal', reason: 'High-protein vegetarian muscle repair.' }],
  },
  {
    id: 'ex-tbar-row', name: 'Chest-Supported T-Bar Row', muscle: 'Back', subMuscle: 'rhomboids',
    secondary: ['Lats', 'Rear Delts'], equipment: 'Machine', difficulty: 'Intermediate',
    sets: '3 × 10', rest: '90s', anim: 'pull',
    description: 'Removes lower-back stress completely so 100% effort hits middle back and traps.',
    fibers: 'Chest pad locks spine, maximizing pure rhomboid and trap output.',
    cues: ['Keep sternum glued to pad.', 'Flare elbows slightly for upper back.', 'Pause 1s at top squeeze.'],
    bestFoods: [{ food: 'Soya Chunks + Rice', reason: 'High plant protein recovery.' }],
  },
  {
    id: 'ex-sa-pd', name: 'Straight-Arm Cable Pulldown', muscle: 'Back', subMuscle: 'lats',
    secondary: ['Core', 'Triceps'], equipment: 'Cable', difficulty: 'Beginner',
    sets: '3 × 12-15', rest: '60s', anim: 'pull',
    description: 'Pure lat isolation eliminating biceps fatigue completely — amazing warm-up or finisher.',
    fibers: 'Straight-arm shoulder extension isolates lats cleanly from stretch to full shortening.',
    cues: ['Step back and hinge slightly forward.', 'Sweep straight bar down to thighs.', 'Squeeze lats hard before floating arms up.'],
    bestFoods: [{ food: 'Greek Yogurt + Banana', reason: 'Light recovery combo.' }],
  },
  {
    id: 'ex-back-ext', name: '45° Back Extension', muscle: 'Back', subMuscle: 'lower-back',
    secondary: ['Glutes', 'Hamstrings'], equipment: 'Machine', difficulty: 'Beginner',
    sets: '3 × 12-15', rest: '60s', anim: 'squat',
    description: 'Strengthens spinal erectors and glutes for a bulletproof lower back.',
    fibers: 'Postural slow-twitch erector fibers stabilize vertebrae under every heavy lift.',
    cues: ['Set pad just below hip crease.', 'Lower with neutral spine.', 'Rise to straight line (never hyperextend).'],
    bestFoods: [{ food: 'Chole + Roti', reason: 'Mineral-rich plant protein & fiber.' }],
  },

  // ===== BICEPS (5) =====
  {
    id: 'ex-bb-curl', name: 'Barbell Bicep Curl', muscle: 'Biceps', subMuscle: 'short-head',
    secondary: ['Forearms'], equipment: 'Barbell', difficulty: 'Beginner',
    sets: '3 × 8-10', rest: '75s', anim: 'curl',
    description: 'Heavy mass-builder for overall bicep thickness and strength.',
    fibers: 'Supinated grip recruits both short and long heads maximally across elbow flexion.',
    cues: ['Pin elbows beside ribs.', 'Lift smoothly without leaning back.', 'Control the 2-second lowering phase.'],
    bestFoods: [{ food: 'Eggs + Oats', reason: 'Steady amino acids & energy.' }],
  },
  {
    id: 'ex-incline-curl', name: 'Incline Dumbbell Curl', muscle: 'Biceps', subMuscle: 'long-head',
    secondary: ['Forearms'], equipment: 'Dumbbells', difficulty: 'Beginner',
    sets: '3 × 10-12', rest: '60s', anim: 'curl',
    description: 'Maximum stretch on the outer biceps peak with elbows positioned behind torso.',
    fibers: 'Long head crosses the shoulder joint; elbows-back posture pre-stretches these fibers powerfully.',
    cues: ['Bench at 45–55°.', 'Keep elbows pointing straight down.', 'Fully supinate palms at top.'],
    bestFoods: [{ food: 'Whey Protein + Banana', reason: 'Fast recovery for arm volume.' }],
  },
  {
    id: 'ex-hammer', name: 'Hammer Curl', muscle: 'Biceps', subMuscle: 'brachialis',
    secondary: ['Forearms'], equipment: 'Dumbbells', difficulty: 'Beginner',
    sets: '3 × 12', rest: '60s', anim: 'curl',
    description: 'Thickens outer arm & forearms by targeting the brachialis underneath the biceps.',
    fibers: 'Neutral grip shifts peak leverage directly to brachialis & brachioradialis.',
    cues: ['Thumbs up throughout.', 'Pin elbows beside ribs.', 'Pause briefly at 90° lowering.'],
    bestFoods: [{ food: 'Paneer + Sprouts', reason: 'Protein + iron crunch.' }],
  },
  {
    id: 'ex-preacher', name: 'Preacher Curl', muscle: 'Biceps', subMuscle: 'short-head',
    secondary: ['Brachialis'], equipment: 'Machine', difficulty: 'Beginner',
    sets: '3 × 10-12', rest: '60s', anim: 'curl',
    description: 'Eliminates cheating completely for razor-sharp biceps isolation.',
    fibers: 'Shortened-range peak tension hits the inner biceps short head intensely.',
    cues: ['Keep armpits anchored snugly to pad.', 'Lower with full control just short of lockout.', 'Squeeze cleanly at top.'],
    bestFoods: [{ food: 'Boiled Egg Whites', reason: 'Pure lean protein.' }],
  },
  {
    id: 'ex-conc-curl', name: 'Concentration Curl', muscle: 'Biceps', subMuscle: 'long-head',
    secondary: ['Forearms'], equipment: 'Dumbbells', difficulty: 'Beginner',
    sets: '3 × 12/arm', rest: '45s', anim: 'curl',
    description: 'Single-arm seated peak curl producing intense mind-muscle connection.',
    fibers: 'Stabilizing elbow against inner thigh isolates peak supination.',
    cues: ['Brace upper arm on inner thigh.', 'Curl smoothly toward opposite shoulder.', 'Twist pinky upward at top.'],
    bestFoods: [{ food: 'Greek Yogurt + Berries', reason: 'Quick protein snack.' }],
  },

  // ===== TRICEPS (5) =====
  {
    id: 'ex-pushdown', name: 'Rope Tricep Pushdown', muscle: 'Triceps', subMuscle: 'tri-lat',
    secondary: ['Medial Head'], equipment: 'Cable', difficulty: 'Beginner',
    sets: '3 × 12-15', rest: '60s', anim: 'curl',
    description: 'Sculpts the outer horseshoe lateral head with joint-friendly cable tension.',
    fibers: 'Fixed elbows maximize tension along the lateral head during full extension.',
    cues: ['Slight forward lean, elbows locked beside ribs.', 'Flare rope outward at bottom.', 'Return just past parallel.'],
    bestFoods: [{ food: 'Boiled Eggs', reason: 'Easy lean post-arm protein.' }],
  },
  {
    id: 'ex-oh-tri', name: 'Overhead Cable Extension', muscle: 'Triceps', subMuscle: 'tri-long',
    secondary: ['Lateral Head'], equipment: 'Cable', difficulty: 'Intermediate',
    sets: '3 × 10-12', rest: '75s', anim: 'press',
    description: 'Targets the massive triceps long head overhead for maximal arm size.',
    fibers: 'Overhead shoulder flexion lengthens the biarticular long head under load.',
    cues: ['Keep upper arms close to ears.', 'Flex deeply behind head.', 'Extend smoothly with braced core.'],
    bestFoods: [{ food: 'Greek Yogurt + Dates', reason: 'Balanced protein + fast carbs.' }],
  },
  {
    id: 'ex-skull', name: 'EZ-Bar Skull Crushers', muscle: 'Triceps', subMuscle: 'tri-long',
    secondary: ['Lateral Head'], equipment: 'Barbell', difficulty: 'Intermediate',
    sets: '3 × 10', rest: '75s', anim: 'press',
    description: 'Classic hypertrophy lift loading all three triceps heads cleanly.',
    fibers: 'Slight angled upper arm keeps constant tension across the long head.',
    cues: ['Angle upper arms slightly behind vertical.', 'Lower bar toward top of head/forehead.', 'Extend firmly without flaring elbows.'],
    bestFoods: [{ food: 'Chicken Breast + Roti', reason: 'Sustained protein & carbs.' }],
  },
  {
    id: 'ex-cgbp', name: 'Close-Grip Bench Press', muscle: 'Triceps', subMuscle: 'tri-lat',
    secondary: ['Chest', 'Front Delts'], equipment: 'Barbell', difficulty: 'Intermediate',
    sets: '4 × 8', rest: '90s', anim: 'press',
    description: 'Heavy compound pressing lift adding serious strength and thickness to triceps.',
    fibers: 'Narrower shoulder-width grip shifts pressing moment arm sharply onto triceps.',
    cues: ['Hands shoulder-width apart.', 'Tuck elbows close along ribs.', 'Drive cleanly up to lockout.'],
    bestFoods: [{ food: 'Eggs + Toast', reason: 'Fast recovery fuel.' }],
  },
  {
    id: 'ex-bench-dips', name: 'Tricep Bench Dips', muscle: 'Triceps', subMuscle: 'tri-lat',
    secondary: ['Front Delts'], equipment: 'Bodyweight', difficulty: 'Beginner',
    sets: '3 × 12-15', rest: '60s', anim: 'press',
    description: 'Accessible bodyweight finisher targeting triceps lockout strength.',
    fibers: 'Upright torso isolates elbow extension directly.',
    cues: ['Keep back grazing bench edge.', 'Lower until elbows reach ~90°.', 'Drive straight up through palms.'],
    bestFoods: [{ food: 'Curd + Banana', reason: 'Light soothing protein snack.' }],
  },

  // ===== SHOULDERS (5) =====
  {
    id: 'ex-ohp', name: 'Overhead Barbell Press', muscle: 'Shoulders', subMuscle: 'ant-delt',
    secondary: ['Triceps', 'Core'], equipment: 'Barbell', difficulty: 'Intermediate',
    sets: '4 × 8', rest: '90s', anim: 'press',
    description: 'Primary compound lift for boulder front delts and total overhead stability.',
    fibers: 'Anterior deltoid fibers drive vertically against gravity while core braces the spine.',
    cues: ['Squeeze glutes & brace abs.', 'Tuck chin as bar clears face.', 'Stack wrists squarely over elbows.'],
    bestFoods: [{ food: 'Chicken + Sweet Potato', reason: 'Sustained pressing fuel.' }],
  },
  {
    id: 'ex-db-ohp', name: 'Seated DB Shoulder Press', muscle: 'Shoulders', subMuscle: 'ant-delt',
    secondary: ['Side Delts', 'Triceps'], equipment: 'Dumbbells', difficulty: 'Beginner',
    sets: '3 × 10', rest: '75s', anim: 'press',
    description: 'Shoulder-friendly overhead press allowing natural elbow path.',
    fibers: 'Scapular-plane pressing recruits front & side delts comfortably.',
    cues: ['Bench at ~75–80° upright.', 'Elbows slightly forward of torso.', 'Press up smoothly without arching low back.'],
    bestFoods: [{ food: 'Paneer + Rice', reason: 'Balanced hypertrophy meal.' }],
  },
  {
    id: 'ex-latraise', name: 'Dumbbell Lateral Raise', muscle: 'Shoulders', subMuscle: 'lat-delt',
    secondary: ['Upper Traps'], equipment: 'Dumbbells', difficulty: 'Beginner',
    sets: '4 × 15', rest: '45s', anim: 'raise',
    description: 'Best isolation lift for wide, capped side shoulders.',
    fibers: 'Raising ~25° forward aligns multipennate lateral delts without shoulder pinch.',
    cues: ['Lead with elbows.', 'Stop at shoulder parallel.', 'Lower slowly over 2–3s.'],
    bestFoods: [{ food: 'Makhana + Curd', reason: 'Light high-volume snack.' }],
  },
  {
    id: 'ex-facepull', name: 'Cable Face Pull', muscle: 'Shoulders', subMuscle: 'post-delt',
    secondary: ['Mid Traps'], equipment: 'Cable', difficulty: 'Beginner',
    sets: '3 × 15', rest: '60s', anim: 'pull',
    description: 'Essential shoulder-health move strengthening rear delts and external rotators.',
    fibers: 'Balances all chest pressing volume with crisp external rotation.',
    cues: ['Pulley at forehead height.', 'Pull toward temples rotating thumbs back.', 'Hold 1s squeeze every rep.'],
    bestFoods: [{ food: 'Salmon / Fish', reason: 'Omega-3 supports tendons.' }],
  },
  {
    id: 'ex-rev-fly', name: 'Rear Delt Reverse Fly', muscle: 'Shoulders', subMuscle: 'post-delt',
    secondary: ['Rhomboids'], equipment: 'Machine', difficulty: 'Beginner',
    sets: '3 × 15', rest: '60s', anim: 'raise',
    description: 'Isolates posterior deltoids cleanly for 3D capped shoulder appearance.',
    fibers: 'Horizontal abduction shortens rear deltoid fibers independently of traps.',
    cues: ['Keep chest against pad.', 'Sweep elbows wide outward.', 'Control return slowly.'],
    bestFoods: [{ food: 'Almonds + Whey', reason: 'Protein + vitamin E recovery.' }],
  },

  // ===== LEGS (6) =====
  {
    id: 'ex-squat', name: 'Barbell Back Squat', muscle: 'Legs', subMuscle: 'quads',
    secondary: ['Glutes', 'Core', 'Hamstrings'], equipment: 'Barbell', difficulty: 'Intermediate',
    sets: '4 × 6-8', rest: '120s', anim: 'squat', image: '/images/squat.jpg',
    description: 'King of lower-body strength recruiting massive quad, glute, and core fiber volume.',
    fibers: 'Deep knee & hip flexion stretches vastus quads and gluteus maximus simultaneously.',
    cues: ['360° belly brace before descent.', 'Knees track cleanly over toes.', 'Drive evenly through mid-foot.'],
    bestFoods: [{ food: 'Chicken Biryani / Rice + Chicken', reason: 'High-carb leg-day glycogen refill.' }],
  },
  {
    id: 'ex-rdl', name: 'Romanian Deadlift', muscle: 'Legs', subMuscle: 'hams',
    secondary: ['Glutes', 'Erectors'], equipment: 'Barbell', difficulty: 'Intermediate',
    sets: '3 × 10', rest: '90s', anim: 'squat',
    description: 'Builds strong hamstrings, posterior chain power, and sculpted glutes.',
    fibers: 'Soft knees isolate eccentric lengthening across hamstring fibers.',
    cues: ['Push hips straight back.', 'Bar grazes thighs to mid-shin.', 'Squeeze glutes hard standing tall.'],
    bestFoods: [{ food: 'Rajma / Dal + Rice', reason: 'Iron-rich recovery meal.' }],
  },
  {
    id: 'ex-bss', name: 'Bulgarian Split Squat', muscle: 'Legs', subMuscle: 'glutes',
    secondary: ['Quads', 'Core'], equipment: 'Dumbbells', difficulty: 'Intermediate',
    sets: '3 × 10/leg', rest: '90s', anim: 'squat',
    description: 'Unilateral leg powerhouse fixing imbalances and sculpting deep glutes.',
    fibers: 'Single-leg stretch maximizes glute fiber firing and hip stability.',
    cues: ['85% weight on front leg.', 'Slight forward lean for glutes.', 'Drive smoothly upward.'],
    bestFoods: [{ food: 'Eggs + Roti + Curd', reason: 'Complete balanced leg-day repair.' }],
  },
  {
    id: 'ex-leg-press', name: 'Leg Press Machine', muscle: 'Legs', subMuscle: 'quads',
    secondary: ['Glutes'], equipment: 'Machine', difficulty: 'Beginner',
    sets: '3 × 12', rest: '90s', anim: 'squat',
    description: 'High-output quad builder with full lower-back support.',
    fibers: 'Low foot placement maximizes knee flexion & vastus quad recruitment.',
    cues: ['Feet shoulder-width.', 'Never let lower back lift off pad.', 'Stop just shy of knee snap lockout.'],
    bestFoods: [{ food: 'Oats + Whey', reason: 'Fast recovery post quad volume.' }],
  },
  {
    id: 'ex-lunges', name: 'Walking Dumbbell Lunges', muscle: 'Legs', subMuscle: 'glutes',
    secondary: ['Quads', 'Hamstrings'], equipment: 'Dumbbells', difficulty: 'Beginner',
    sets: '3 × 12/leg', rest: '75s', anim: 'squat',
    description: 'Dynamic athletic leg conditioner lighting up glutes and quads.',
    fibers: 'Controlled deceleration loads hip extensors deeply on every step.',
    cues: ['Take balanced stride length.', 'Front knee tracks smoothly over toes.', 'Drive heel down to stand.'],
    bestFoods: [{ food: 'Banana + Peanut Butter', reason: 'Quick potassium & energy.' }],
  },
  {
    id: 'ex-leg-curl', name: 'Seated Leg Curl', muscle: 'Legs', subMuscle: 'hams',
    secondary: ['Calves'], equipment: 'Machine', difficulty: 'Beginner',
    sets: '3 × 12-15', rest: '60s', anim: 'squat',
    description: 'Isolates knee-flexion hamstrings at a deep stretched hip position.',
    fibers: 'Seated hip flexion puts hamstrings in a lengthened state for superior growth.',
    cues: ['Lock thigh pad firmly.', 'Curl smoothly and pause at bottom.', 'Control return slowly.'],
    bestFoods: [{ food: 'Fish + Veggies', reason: 'Anti-inflammatory repair.' }],
  },

  // ===== CORE (5) =====
  {
    id: 'ex-plank', name: 'RKC Forearm Plank', muscle: 'Core', subMuscle: 'rectus',
    secondary: ['Glutes', 'Shoulders'], equipment: 'Bodyweight', difficulty: 'Beginner',
    sets: '3 × 45-60s', rest: '45s', anim: 'core',
    description: 'High-tension isometric core brace far superior to passive holds.',
    fibers: 'Transverse abdominis wraps the torso like a natural belt under pelvic tilt.',
    cues: ['Elbows stacked under shoulders.', 'Tuck tailbone and squeeze glutes hard.', 'Pull elbows mentally toward toes.'],
    bestFoods: [{ food: 'Green Tea + Almonds', reason: 'Light anti-inflammatory snack.' }],
  },
  {
    id: 'ex-hangraise', name: 'Hanging Knee Raise', muscle: 'Core', subMuscle: 'rectus',
    secondary: ['Obliques', 'Grip'], equipment: 'Pull-up Bar', difficulty: 'Intermediate',
    sets: '3 × 12-15', rest: '60s', anim: 'core',
    description: 'Dynamic lower-ab builder when pelvis curls up cleanly without swing.',
    fibers: 'Posterior pelvic curling shortens lower rectus abdominis fibers.',
    cues: ['Zero body swing.', 'Roll hips toward ribcage at top.', 'Lower slowly to full hang.'],
    bestFoods: [{ food: 'Curd + Chia Seeds', reason: 'Fiber + protein satiety.' }],
  },
  {
    id: 'ex-cable-crunch', name: 'Kneeling Cable Crunch', muscle: 'Core', subMuscle: 'rectus',
    secondary: ['Obliques'], equipment: 'Cable', difficulty: 'Beginner',
    sets: '3 × 15', rest: '60s', anim: 'core',
    description: 'Weighted ab exercise letting you progressively overload rectus abdominis.',
    fibers: 'Loaded spinal flexion builds thicker, stronger abdominal wall blocks.',
    cues: ['Keep hips locked vertically.', 'Curl ribs down toward pelvis.', 'Return slowly with constant tension.'],
    bestFoods: [{ food: 'Egg Whites + Spinach', reason: 'Ultra-lean nutrient-dense combo.' }],
  },
  {
    id: 'ex-russian-twist', name: 'Russian Twists', muscle: 'Core', subMuscle: 'obliques',
    secondary: ['Abs'], equipment: 'Bodyweight', difficulty: 'Beginner',
    sets: '3 × 20', rest: '45s', anim: 'core',
    description: 'Rotational oblique drill sharpening waistline definition and torso control.',
    fibers: 'Internal & external obliques fire alternately across trunk rotation.',
    cues: ['Sit tall with slight V-lean.', 'Rotate ribcage, not just arms.', 'Breathe rhythmically throughout.'],
    bestFoods: [{ food: 'Buttermilk + Makhana', reason: 'Hydrating light snack.' }],
  },
  {
    id: 'ex-ab-wheel', name: 'Ab Wheel Rollout', muscle: 'Core', subMuscle: 'rectus',
    secondary: ['Lats', 'Shoulders'], equipment: 'Wheel', difficulty: 'Advanced',
    sets: '3 × 10-12', rest: '60s', anim: 'core',
    description: 'Extreme anti-extension core challenge recruiting deep anterior musculature.',
    fibers: 'Resisting lumbar arch recruits full rectus and transverse abdominis force.',
    cues: ['Keep pelvis tucked gently.', 'Roll only as far as lower back stays flat.', 'Pull back with abs, not hips.'],
    bestFoods: [{ food: 'Sprouts Salad', reason: 'Light protein + crunch.' }],
  },
];

// ===== Expanded 61+ Indian & Global Foods Database =====
export const EXPANDED_FOODS: FoodRecord[] = [
  { id: 'f-rice', name: 'Rice (White)', cat: 'Grain', raw: { kcal: 365, p: 7.1, c: 80, f: 0.7, fib: 1.3 }, cooked: { kcal: 130, p: 2.7, c: 28.2, f: 0.3, fib: 0.4 } },
  { id: 'f-brown-rice', name: 'Brown Rice', cat: 'Grain', raw: { kcal: 370, p: 7.9, c: 77.2, f: 2.9, fib: 3.5 }, cooked: { kcal: 112, p: 2.6, c: 23.5, f: 0.9, fib: 1.8 } },
  { id: 'f-idli', name: 'Idli', cat: 'South Indian', raw: { kcal: 150, p: 4.5, c: 30, f: 0.8, fib: 1.8 }, cooked: { kcal: 146, p: 4.3, c: 29.8, f: 0.6, fib: 1.8 } },
  { id: 'f-dosa', name: 'Dosa (Plain)', cat: 'South Indian', raw: { kcal: 168, p: 4.0, c: 29, f: 3.7, fib: 1.5 }, cooked: { kcal: 168, p: 4.0, c: 29, f: 3.7, fib: 1.5 } },
  { id: 'f-masala-dosa', name: 'Masala Dosa', cat: 'South Indian', raw: { kcal: 210, p: 4.5, c: 31, f: 7.5, fib: 2.4 }, cooked: { kcal: 210, p: 4.5, c: 31, f: 7.5, fib: 2.4 } },
  { id: 'f-sambar', name: 'Sambar', cat: 'South Indian', raw: { kcal: 62, p: 3.1, c: 9.8, f: 1.2, fib: 2.6 }, cooked: { kcal: 62, p: 3.1, c: 9.8, f: 1.2, fib: 2.6 } },
  { id: 'f-upma', name: 'Upma (Rava)', cat: 'Breakfast', raw: { kcal: 350, p: 11, c: 72, f: 1.2, fib: 3.0 }, cooked: { kcal: 145, p: 3.8, c: 22, f: 4.5, fib: 1.6 } },
  { id: 'f-poha', name: 'Poha', cat: 'Breakfast', raw: { kcal: 355, p: 6.6, c: 77, f: 1.2, fib: 2.4 }, cooked: { kcal: 130, p: 2.6, c: 24, f: 2.7, fib: 1.5 } },
  { id: 'f-pongal', name: 'Ven Pongal', cat: 'South Indian', raw: { kcal: 185, p: 5.5, c: 25, f: 7.0, fib: 1.8 }, cooked: { kcal: 185, p: 5.5, c: 25, f: 7.0, fib: 1.8 } },
  { id: 'f-biryani', name: 'Chicken Biryani', cat: 'Meal', raw: { kcal: 195, p: 11.5, c: 22, f: 6.8, fib: 1.4 }, cooked: { kcal: 195, p: 11.5, c: 22, f: 6.8, fib: 1.4 } },
  { id: 'f-veg-biryani', name: 'Veg Biryani', cat: 'Meal', raw: { kcal: 162, p: 3.8, c: 26, f: 4.6, fib: 2.2 }, cooked: { kcal: 162, p: 3.8, c: 26, f: 4.6, fib: 2.2 } },
  { id: 'f-roti', name: 'Roti / Chapati (Wheat)', cat: 'Grain', raw: { kcal: 340, p: 11.8, c: 71, f: 1.8, fib: 10.7 }, cooked: { kcal: 301, p: 9.7, c: 54.4, f: 4.6, fib: 6.5 } },
  { id: 'f-paratha', name: 'Aloo Paratha', cat: 'Meal', raw: { kcal: 265, p: 6.2, c: 38, f: 9.8, fib: 3.5 }, cooked: { kcal: 265, p: 6.2, c: 38, f: 9.8, fib: 3.5 } },
  { id: 'f-ragi', name: 'Ragi (Finger Millet)', cat: 'Grain', raw: { kcal: 336, p: 7.3, c: 72, f: 1.3, fib: 11.5 }, cooked: { kcal: 119, p: 2.6, c: 25, f: 0.5, fib: 3.6 } },
  { id: 'f-oats', name: 'Oats', cat: 'Grain', raw: { kcal: 389, p: 16.9, c: 66.3, f: 6.9, fib: 10.6 }, cooked: { kcal: 71, p: 2.5, c: 12, f: 1.5, fib: 1.7 } },
  { id: 'f-bread', name: 'Whole Wheat Bread', cat: 'Grain', raw: { kcal: 247, p: 13, c: 41, f: 3.4, fib: 7.0 }, cooked: { kcal: 247, p: 13, c: 41, f: 3.4, fib: 7.0 } },
  { id: 'f-pasta', name: 'Pasta', cat: 'Grain', raw: { kcal: 371, p: 13, c: 74, f: 1.5, fib: 3.2 }, cooked: { kcal: 158, p: 5.8, c: 30.9, f: 0.9, fib: 1.8 } },
  { id: 'f-noodles', name: 'Noodles', cat: 'Grain', raw: { kcal: 380, p: 10, c: 70, f: 6.0, fib: 2.5 }, cooked: { kcal: 138, p: 4.5, c: 25, f: 2.1, fib: 1.2 } },
  { id: 'f-quinoa', name: 'Quinoa', cat: 'Grain', raw: { kcal: 368, p: 14.1, c: 64.2, f: 6.1, fib: 7.0 }, cooked: { kcal: 120, p: 4.4, c: 21.3, f: 1.9, fib: 2.8 } },
  { id: 'f-chicken', name: 'Chicken Breast', cat: 'Protein', raw: { kcal: 120, p: 22.5, c: 0, f: 2.6, fib: 0 }, cooked: { kcal: 165, p: 31, c: 0, f: 3.6, fib: 0 } },
  { id: 'f-chicken-thigh', name: 'Chicken Thigh', cat: 'Protein', raw: { kcal: 177, p: 17.5, c: 0, f: 11.4, fib: 0 }, cooked: { kcal: 209, p: 26, c: 0, f: 10.9, fib: 0 } },
  { id: 'f-eggs', name: 'Eggs (Whole)', cat: 'Protein', raw: { kcal: 143, p: 12.6, c: 0.7, f: 9.5, fib: 0 }, cooked: { kcal: 155, p: 12.6, c: 1.1, f: 10.6, fib: 0 } },
  { id: 'f-egg-white', name: 'Egg Whites', cat: 'Protein', raw: { kcal: 52, p: 10.9, c: 0.7, f: 0.2, fib: 0 }, cooked: { kcal: 52, p: 10.9, c: 0.7, f: 0.2, fib: 0 } },
  { id: 'f-fish', name: 'Fish (Rohu / Tilapia)', cat: 'Protein', raw: { kcal: 97, p: 17, c: 0, f: 2.3, fib: 0 }, cooked: { kcal: 128, p: 26, c: 0, f: 2.7, fib: 0 } },
  { id: 'f-salmon', name: 'Salmon Fillet', cat: 'Protein', raw: { kcal: 208, p: 20.4, c: 0, f: 13.4, fib: 0 }, cooked: { kcal: 232, p: 25.4, c: 0, f: 13.9, fib: 0 } },
  { id: 'f-prawns', name: 'Prawns / Shrimp', cat: 'Protein', raw: { kcal: 85, p: 20.1, c: 0, f: 0.5, fib: 0 }, cooked: { kcal: 99, p: 24, c: 0.2, f: 0.3, fib: 0 } },
  { id: 'f-mutton', name: 'Mutton (Lean Goat)', cat: 'Protein', raw: { kcal: 143, p: 21, c: 0, f: 6.2, fib: 0 }, cooked: { kcal: 192, p: 27, c: 0, f: 8.8, fib: 0 } },
  { id: 'f-paneer', name: 'Paneer', cat: 'Dairy', raw: { kcal: 265, p: 18.3, c: 3.4, f: 20.8, fib: 0 }, cooked: { kcal: 296, p: 19.5, c: 3.8, f: 22.9, fib: 0 } },
  { id: 'f-tofu', name: 'Firm Tofu', cat: 'Protein', raw: { kcal: 144, p: 17.3, c: 2.8, f: 8.7, fib: 2.3 }, cooked: { kcal: 158, p: 18.8, c: 3, f: 9.6, fib: 2.5 } },
  { id: 'f-soya', name: 'Soya Chunks', cat: 'Protein', raw: { kcal: 345, p: 52, c: 33, f: 0.5, fib: 13 }, cooked: { kcal: 115, p: 17.3, c: 11, f: 0.2, fib: 4.3 } },
  { id: 'f-whey', name: 'Whey Protein', cat: 'Supplement', raw: { kcal: 400, p: 80, c: 7.5, f: 5, fib: 0 }, cooked: { kcal: 400, p: 80, c: 7.5, f: 5, fib: 0 } },
  { id: 'f-curd', name: 'Curd / Dahi (Plain)', cat: 'Dairy', raw: { kcal: 61, p: 3.5, c: 4.7, f: 3.3, fib: 0 }, cooked: { kcal: 61, p: 3.5, c: 4.7, f: 3.3, fib: 0 } },
  { id: 'f-yogurt', name: 'Greek Yogurt', cat: 'Dairy', raw: { kcal: 97, p: 10, c: 3.6, f: 5, fib: 0 }, cooked: { kcal: 97, p: 10, c: 3.6, f: 5, fib: 0 } },
  { id: 'f-buttermilk', name: 'Buttermilk (Chaas)', cat: 'Dairy', raw: { kcal: 40, p: 3.3, c: 4.8, f: 0.9, fib: 0 }, cooked: { kcal: 40, p: 3.3, c: 4.8, f: 0.9, fib: 0 } },
  { id: 'f-milk', name: 'Milk (Toned)', cat: 'Dairy', raw: { kcal: 58, p: 3.2, c: 4.8, f: 3.0, fib: 0 }, cooked: { kcal: 61, p: 3.3, c: 4.9, f: 3.1, fib: 0 } },
  { id: 'f-cheese', name: 'Cheddar Cheese', cat: 'Dairy', raw: { kcal: 403, p: 25, c: 1.3, f: 33, fib: 0 }, cooked: { kcal: 403, p: 25, c: 1.3, f: 33, fib: 0 } },
  { id: 'f-ghee', name: 'Ghee (Clarified Butter)', cat: 'Fats', raw: { kcal: 900, p: 0, c: 0, f: 99.5, fib: 0 }, cooked: { kcal: 900, p: 0, c: 0, f: 99.5, fib: 0 } },
  { id: 'f-dal', name: 'Dal (Lentils / Toor)', cat: 'Legume', raw: { kcal: 352, p: 24.6, c: 63.4, f: 1.1, fib: 10.7 }, cooked: { kcal: 116, p: 9, c: 20.1, f: 0.4, fib: 7.9 } },
  { id: 'f-rajma', name: 'Rajma (Kidney Beans)', cat: 'Legume', raw: { kcal: 333, p: 23.6, c: 60, f: 0.8, fib: 24.9 }, cooked: { kcal: 127, p: 8.7, c: 22.8, f: 0.5, fib: 7.4 } },
  { id: 'f-chole', name: 'Chole / Chickpeas', cat: 'Legume', raw: { kcal: 364, p: 19.3, c: 61, f: 6.0, fib: 17.4 }, cooked: { kcal: 164, p: 8.9, c: 27.4, f: 2.6, fib: 7.6 } },
  { id: 'f-sprouts', name: 'Moong Sprouts', cat: 'Legume', raw: { kcal: 30, p: 3.0, c: 5.9, f: 0.2, fib: 1.8 }, cooked: { kcal: 42, p: 4.1, c: 7.5, f: 0.3, fib: 2.2 } },
  { id: 'f-banana', name: 'Banana', cat: 'Fruit', raw: { kcal: 89, p: 1.1, c: 22.8, f: 0.3, fib: 2.6 }, cooked: { kcal: 110, p: 1.3, c: 27, f: 0.4, fib: 2.8 } },
  { id: 'f-apple', name: 'Apple', cat: 'Fruit', raw: { kcal: 52, p: 0.3, c: 13.8, f: 0.2, fib: 2.4 }, cooked: { kcal: 56, p: 0.3, c: 14.5, f: 0.2, fib: 2.6 } },
  { id: 'f-orange', name: 'Orange', cat: 'Fruit', raw: { kcal: 47, p: 0.9, c: 11.8, f: 0.1, fib: 2.4 }, cooked: { kcal: 47, p: 0.9, c: 11.8, f: 0.1, fib: 2.4 } },
  { id: 'f-mango', name: 'Mango', cat: 'Fruit', raw: { kcal: 60, p: 0.8, c: 15, f: 0.4, fib: 1.6 }, cooked: { kcal: 60, p: 0.8, c: 15, f: 0.4, fib: 1.6 } },
  { id: 'f-papaya', name: 'Papaya', cat: 'Fruit', raw: { kcal: 43, p: 0.5, c: 10.8, f: 0.3, fib: 1.7 }, cooked: { kcal: 43, p: 0.5, c: 10.8, f: 0.3, fib: 1.7 } },
  { id: 'f-dates', name: 'Dates (Khajoor)', cat: 'Fruit', raw: { kcal: 282, p: 2.5, c: 75, f: 0.4, fib: 8.0 }, cooked: { kcal: 282, p: 2.5, c: 75, f: 0.4, fib: 8.0 } },
  { id: 'f-sweetpot', name: 'Sweet Potato', cat: 'Carb', raw: { kcal: 86, p: 1.6, c: 20.1, f: 0.1, fib: 3.0 }, cooked: { kcal: 90, p: 2.0, c: 20.7, f: 0.2, fib: 3.3 } },
  { id: 'f-potato', name: 'Potato (Aloo)', cat: 'Carb', raw: { kcal: 77, p: 2.0, c: 17.5, f: 0.1, fib: 2.2 }, cooked: { kcal: 87, p: 1.9, c: 20.1, f: 0.1, fib: 1.8 } },
  { id: 'f-broccoli', name: 'Broccoli', cat: 'Veggie', raw: { kcal: 34, p: 2.8, c: 6.6, f: 0.4, fib: 2.6 }, cooked: { kcal: 35, p: 2.4, c: 7.2, f: 0.4, fib: 3.3 } },
  { id: 'f-spinach', name: 'Spinach (Palak)', cat: 'Veggie', raw: { kcal: 23, p: 2.9, c: 3.6, f: 0.4, fib: 2.2 }, cooked: { kcal: 23, p: 3.0, c: 3.8, f: 0.3, fib: 2.4 } },
  { id: 'f-carrot', name: 'Carrot', cat: 'Veggie', raw: { kcal: 41, p: 0.9, c: 9.6, f: 0.2, fib: 2.8 }, cooked: { kcal: 35, p: 0.8, c: 8.2, f: 0.2, fib: 3.0 } },
  { id: 'f-makhana', name: 'Makhana (Fox Nuts)', cat: 'Snack', raw: { kcal: 347, p: 9.7, c: 76.9, f: 0.1, fib: 14.5 }, cooked: { kcal: 355, p: 9.7, c: 76.9, f: 0.8, fib: 14.5 } },
  { id: 'f-pb', name: 'Peanut Butter', cat: 'Fats', raw: { kcal: 588, p: 25.1, c: 20, f: 50.4, fib: 6.0 }, cooked: { kcal: 588, p: 25.1, c: 20, f: 50.4, fib: 6.0 } },
  { id: 'f-almonds', name: 'Almonds', cat: 'Fats', raw: { kcal: 579, p: 21.2, c: 21.6, f: 49.9, fib: 12.5 }, cooked: { kcal: 598, p: 21, c: 21, f: 52.5, fib: 11.8 } },
  { id: 'f-walnuts', name: 'Walnuts', cat: 'Fats', raw: { kcal: 654, p: 15.2, c: 13.7, f: 65.2, fib: 6.7 }, cooked: { kcal: 654, p: 15.2, c: 13.7, f: 65.2, fib: 6.7 } },
  { id: 'f-cashews', name: 'Cashews (Kaju)', cat: 'Fats', raw: { kcal: 553, p: 18.2, c: 30.2, f: 43.9, fib: 3.3 }, cooked: { kcal: 574, p: 15.3, c: 32.7, f: 46.4, fib: 3.0 } },
  { id: 'f-chia', name: 'Chia Seeds', cat: 'Seeds', raw: { kcal: 486, p: 16.5, c: 42.1, f: 30.7, fib: 34.4 }, cooked: { kcal: 486, p: 16.5, c: 42.1, f: 30.7, fib: 34.4 } },
  { id: 'f-flax', name: 'Flax Seeds', cat: 'Seeds', raw: { kcal: 534, p: 18.3, c: 28.9, f: 42.2, fib: 27.3 }, cooked: { kcal: 534, p: 18.3, c: 28.9, f: 42.2, fib: 27.3 } },
  { id: 'f-avocado', name: 'Avocado', cat: 'Fats', raw: { kcal: 160, p: 2.0, c: 8.5, f: 14.7, fib: 6.7 }, cooked: { kcal: 160, p: 2.0, c: 8.5, f: 14.7, fib: 6.7 } },
  { id: 'f-coffee', name: 'Black Coffee', cat: 'Beverage', raw: { kcal: 2, p: 0.1, c: 0, f: 0, fib: 0 }, cooked: { kcal: 2, p: 0.1, c: 0, f: 0, fib: 0 } },
];

export function getFoodSmartSuggestions(food: FoodRecord, state: 'raw' | 'cooked'): string[] {
  const m = food[state];
  const tips: string[] = [];
  if (m.p < 10) tips.push('Low protein — pair with Chicken Breast, Eggs, Paneer, or Whey for muscle repair.');
  else tips.push('Solid protein source — great post-workout anchor.');
  if (m.fib < 2) tips.push('Low fiber — add Broccoli, Spinach, Dal, or Chia Seeds for digestion & satiety.');
  else tips.push(`Good fiber (${m.fib}g / 100g) — supports gut health & steady glucose.`);
  if (m.f > 18) tips.push('Energy-dense fats — measure carefully if currently on a Cut goal.');
  if (m.c > 25 && m.p < 10) tips.push('Carb-dominant — ideal 60–90 min pre-workout fuel.');
  return tips;
}
