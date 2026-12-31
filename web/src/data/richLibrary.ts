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
    bestAngles: '30° Incline bench press, low-to-high cable fly, reverse-grip press, feet-elevated push-ups.',
    commonMistake: 'Setting the bench too steep (45°+), which shifts tension from the upper pecs into the front deltoids.',
    accent: '#F59E0B',
  },
  {
    id: 'mid-pec',
    muscle: 'Chest',
    title: 'Middle Chest (Sternal Head)',
    anatomy: 'Largest fan-shaped region arising from the sternum and costal cartilages 1–6.',
    fiberDirection: 'Fibers run horizontally across the ribcage, driving powerful horizontal shoulder adduction.',
    bestAngles: 'Flat barbell/dumbbell bench press, pec deck fly, flat cable fly, chest press machine.',
    commonMistake: 'Flaring elbows to 90° and bouncing the bar off the sternum instead of retracting scapulae and tucking elbows ~45°.',
    accent: '#38BDF8',
  },
  {
    id: 'lower-pec',
    muscle: 'Chest',
    title: 'Lower Chest (Costal Head)',
    anatomy: 'Lowermost abdominal/costal fibers connecting the lower ribs and external oblique aponeurosis.',
    fiberDirection: 'Fibers slope upward toward the humerus, pulling the arms down and inward across the midline.',
    bestAngles: 'Decline bench press (-15°), chest-lean parallel dips, high-to-low cable crossover.',
    commonMistake: 'Staying too upright on dips (which shifts most load to triceps) instead of leaning torso ~20° forward.',
    accent: '#C6FF00',
  },
];

export const RICH_EXERCISES: RichExercise[] = [
  // ===== UPPER CHEST (4) =====
  {
    id: 'ex-inc-bb', name: 'Incline Barbell Press', muscle: 'Chest', subMuscle: 'upper-pec',
    secondary: ['Front Delts', 'Triceps'], equipment: 'Barbell', difficulty: 'Intermediate',
    sets: '4 × 6-8', rest: '120s', anim: 'press', image: '/images/incline-press.jpg',
    description: 'The premier compound strength builder for the collarbone shelf of the chest. Locks the upper pec fibers directly against gravity.',
    fibers: 'At a 30° incline, clavicular pectoral fibers receive maximal vertical resistance across both the stretched bottom and mid-range pressing arc.',
    cues: ['Set bench angle to 30° (not 45°).', 'Pin shoulder blades together and down with slight upper-back arch.', 'Lower bar just beneath the collarbone with elbows tucked ~45°.', 'Drive upward cleanly without locking out aggressively.'],
    bestFoods: [
      { food: 'Chicken Breast + Rice', reason: 'Fast glycogen refill & 35g+ complete protein for hypertrophy.' },
      { food: 'Banana (Pre-Workout)', reason: 'Quick-digesting carbs for heavy barbell pressing energy.' },
      { food: 'Eggs + Oats', reason: 'Sustained amino acids and complex carbs post-session.' },
    ],
  },
  {
    id: 'ex-inc-db', name: 'Incline Dumbbell Press', muscle: 'Chest', subMuscle: 'upper-pec',
    secondary: ['Front Delts', 'Triceps'], equipment: 'Dumbbells', difficulty: 'Beginner',
    sets: '3 × 10-12', rest: '90s', anim: 'press', image: '/images/incline-press.jpg',
    description: 'Allows a deeper stretch and inward converging arc than a fixed barbell, building balanced upper-chest thickness.',
    fibers: 'Free-moving dumbbells permit humeral adduction right at the top of the rep, maximizing shortening across the clavicular head.',
    cues: ['Use a 30° incline bench and kick weights up securely.', 'Lower dumbbells beside your upper chest until elbows dip below torso.', 'Press up and gently inward in an arc without clanging weights.', 'Pause 1 second at the bottom stretch for strict control.'],
    bestFoods: [
      { food: 'Paneer + Roti', reason: 'High-protein vegetarian muscle repair meal with slow casein.' },
      { food: 'Whey Protein + Milk', reason: 'Rapid post-workout leucine spike for upper-pec recovery.' },
    ],
  },
  {
    id: 'ex-low-high-fly', name: 'Low-to-High Cable Fly', muscle: 'Chest', subMuscle: 'upper-pec',
    secondary: ['Front Delts'], equipment: 'Cable', difficulty: 'Beginner',
    sets: '3 × 12-15', rest: '60s', anim: 'raise', image: '/images/cable-fly.jpg',
    description: 'Pure isolation finisher that tracks upward directly along the fiber angle of the upper chest with continuous tension.',
    fibers: 'Constant cable tension eliminates the dead zone at the top of dumbbell flyes, keeping clavicular fibers fully loaded.',
    cues: ['Set both pulleys at the lowest hole near the floor.', 'Step forward into a staggered stance with soft bent elbows.', 'Sweep hands upward and together until thumbs meet at eye level.', 'Squeeze inner-upper chest hard for 1–2 seconds before lowering.'],
    bestFoods: [
      { food: 'Greek Yogurt + Berries', reason: 'Light protein + antioxidants to curb post-pump inflammation.' },
      { food: 'Soya Chunks', reason: 'Budget plant protein powerhouse rich in iron and fiber.' },
    ],
  },
  {
    id: 'ex-inc-pushup', name: 'Feet-Elevated Push-ups', muscle: 'Chest', subMuscle: 'upper-pec',
    secondary: ['Core', 'Shoulders', 'Triceps'], equipment: 'Bodyweight', difficulty: 'Beginner',
    sets: '3 × 12-15', rest: '60s', anim: 'press', image: '/images/incline-press.jpg',
    description: 'Decline-angle bodyweight pressing that shifts extra load onto the upper chest shelf and core stabilizers — great at home or gym.',
    fibers: 'Elevating the feet angles your torso downward so shoulder flexion closely mimics an incline dumbbell press.',
    cues: ['Place toes securely on a 12–18" bench or box.', 'Brace abs and squeeze glutes so hips never sag.', 'Lower upper chest smoothly toward floor with elbows ~40°.', 'Push floor away fully, protracting shoulder blades at the top.'],
    bestFoods: [
      { food: 'Eggs (3 Whole)', reason: 'Compact complete protein & choline for neuromuscular drive.' },
      { food: 'Dates + Almonds', reason: 'Natural pre-session energy boost for high-rep bodyweight sets.' },
    ],
  },

  // ===== MIDDLE CHEST (4) =====
  {
    id: 'ex-bench', name: 'Barbell Bench Press', muscle: 'Chest', subMuscle: 'mid-pec',
    secondary: ['Front Delts', 'Triceps'], equipment: 'Barbell', difficulty: 'Intermediate',
    sets: '4 × 8-10', rest: '90-120s', anim: 'press', image: '/images/bench-press.jpg',
    description: 'The classic horizontal compound lift for raw upper-body strength and dense middle-chest development.',
    fibers: 'Sternal pectoral fibers fan horizontally from sternum to humerus. Controlled lowering stretches these fibers under maximal mechanical load.',
    cues: ['Eyes directly under bar; pin shoulders down and back.', 'Grip slightly wider than shoulder width with stacked wrists.', 'Lower smoothly to mid-chest (nipple line) with elbows tucked ~45°.', 'Drive legs into floor and press up in a slight J-curve toward rack.'],
    bestFoods: [
      { food: 'Chicken Breast + Rice', reason: 'Ideal 2:1 carb-to-protein reload after heavy compound sets.' },
      { food: 'Dal + Brown Rice', reason: 'Complete vegetarian amino profile + sustained fiber energy.' },
    ],
  },
  {
    id: 'ex-flat-db', name: 'Flat Dumbbell Press', muscle: 'Chest', subMuscle: 'mid-pec',
    secondary: ['Triceps', 'Front Delts'], equipment: 'Dumbbells', difficulty: 'Beginner',
    sets: '3 × 10-12', rest: '75s', anim: 'press', image: '/images/bench-press.jpg',
    description: 'Increases range of motion beyond a barbell and exposes left-right strength imbalances for symmetrical pec growth.',
    fibers: 'Deeper bottom stretch engages more sternal motor units while convergence finishes the contraction cleanly.',
    cues: ['Plant feet flat and maintain tight scapular retraction.', 'Lower dumbbells until handles align cleanly with outer chest.', 'Press up smoothly and bring dumbbells just above mid-chest.', 'Avoid slamming weights together at lockout.'],
    bestFoods: [
      { food: 'Salmon / Fish + Potato', reason: 'Omega-3 fatty acids aid joint recovery + clean carbs.' },
      { food: 'Curd + Poha', reason: 'Light, digestible Indian post-workout fuel.' },
    ],
  },
  {
    id: 'ex-cable-fly', name: 'Cable Chest Fly (Mid)', muscle: 'Chest', subMuscle: 'mid-pec',
    secondary: ['Front Delts'], equipment: 'Cable', difficulty: 'Beginner',
    sets: '3 × 12-15', rest: '60s', anim: 'raise', image: '/images/cable-fly.jpg',
    description: 'Isolates the horizontal fibers across the sternum without triceps fatigue limiting your chest stimulus.',
    fibers: 'Peak cable torque aligns with horizontal adduction across the center line of the body.',
    cues: ['Set pulleys directly at chest height.', 'Hug outward keeping elbows slightly bent and fixed.', 'Bring hands together cleanly in front of sternum.', 'Control the eccentric for a full 2-second stretch.'],
    bestFoods: [
      { food: 'Whey Protein Shake', reason: 'Fast absorbing protein right after metabolic burnout sets.' },
      { food: 'Boiled Egg Whites', reason: 'Pure lean protein without adding excess fat.' },
    ],
  },
  {
    id: 'ex-pec-deck', name: 'Pec Deck Machine Fly', muscle: 'Chest', subMuscle: 'mid-pec',
    secondary: ['Front Delts'], equipment: 'Machine', difficulty: 'Beginner',
    sets: '3 × 12-15', rest: '60s', anim: 'raise', image: '/images/cable-fly.jpg',
    description: 'Ultra-stable machine isolation allowing safe training close to true muscular failure on mid and inner chest.',
    fibers: 'High external stability shifts brain neural drive straight into sternal pec fibers with zero balance leakage.',
    cues: ['Adjust seat so handles line up squarely with mid-chest.', 'Keep chest tall and upper back glued against the pad.', 'Drive forearms together in a controlled hug and squeeze 1s.', 'Stop the return just before the weight stack touches down.'],
    bestFoods: [
      { food: 'Greek Yogurt + Walnuts', reason: 'Protein + healthy fats for recovery between sessions.' },
      { food: 'Moong Sprouts Salad', reason: 'Light protein, fiber, and micronutrients.' },
    ],
  },

  // ===== LOWER CHEST (4) =====
  {
    id: 'ex-decline-bb', name: 'Decline Barbell Press', muscle: 'Chest', subMuscle: 'lower-pec',
    secondary: ['Triceps'], equipment: 'Barbell', difficulty: 'Intermediate',
    sets: '3 × 8-10', rest: '90s', anim: 'press', image: '/images/bench-press.jpg',
    description: 'Slight -15° decline places heavy load squarely on the lower/outer border of the pectorals while minimizing shoulder stress.',
    fibers: 'Downward pressing angle lines costal pectoral fibers up cleanly with gravity for high force output.',
    cues: ['Anchor ankles tightly under the decline roller pads.', 'Lower bar toward the lower sternum/rib line.', 'Maintain tight shoulder blades and press vertically.', 'Always use spotter arms or a training partner.'],
    bestFoods: [
      { food: 'Mutton / Lean Beef + Rice', reason: 'Rich in creatine, zinc, and protein for heavy lifting strength.' },
      { food: 'Paneer Bhurji + Chapati', reason: 'High-protein balanced recovery meal.' },
    ],
  },
  {
    id: 'ex-dips', name: 'Chest-Lean Dips', muscle: 'Chest', subMuscle: 'lower-pec',
    secondary: ['Triceps', 'Front Delts'], equipment: 'Bodyweight', difficulty: 'Intermediate',
    sets: '3 × 8-12', rest: '90s', anim: 'press', image: '/images/bench-press.jpg',
    description: 'The king of bodyweight lower-chest builders. Creates an unmistakable carved lower pectoral line.',
    fibers: 'Leaning the torso ~20° forward forces costal lower-pec fibers to extend the upper arm strongly from a deep stretch.',
    cues: ['Grip wide parallel bars, tuck chin, and lean chest forward.', 'Cross feet lightly behind you to hold the forward angle.', 'Descend smoothly until upper arms sit just below parallel.', 'Drive through palms keeping torso angled forward.'],
    bestFoods: [
      { food: 'Eggs + Sweet Potato', reason: 'Sustained complex carbs + bioavailable protein.' },
      { food: 'Chicken Wrap (Whole Wheat)', reason: 'Balanced portable post-gym macro combo.' },
    ],
  },
  {
    id: 'ex-high-low-fly', name: 'High-to-Low Cable Crossover', muscle: 'Chest', subMuscle: 'lower-pec',
    secondary: ['Front Delts'], equipment: 'Cable', difficulty: 'Beginner',
    sets: '3 × 12-15', rest: '60s', anim: 'raise', image: '/images/cable-fly.jpg',
    description: 'Follows the downward diagonal slope of lower chest fibers for intense peak contraction and definition.',
    fibers: 'Pulling cables downward and across the waist targets costal pec fibers through their full shortened range.',
    cues: ['Set pulleys above head height.', 'Lean slightly forward in split stance.', 'Press handles downward and together in front of your hips.', 'Cross wrists slightly for peak inner-lower squeeze.'],
    bestFoods: [
      { food: 'Tofu + Broccoli Stir-Fry', reason: 'Lean plant protein + vitamin C for collagen & tendon repair.' },
      { food: 'Buttermilk + Roasted Chana', reason: 'Hydrating light snack with plant protein & fiber.' },
    ],
  },
  {
    id: 'ex-decline-db', name: 'Decline Dumbbell Press', muscle: 'Chest', subMuscle: 'lower-pec',
    secondary: ['Triceps'], equipment: 'Dumbbells', difficulty: 'Beginner',
    sets: '3 × 10-12', rest: '75s', anim: 'press', image: '/images/bench-press.jpg',
    description: 'Shoulder-friendly lower-chest builder offering natural wrist rotation and deep costal stretch.',
    fibers: 'Converging arc engages lower sternal & costal fibers deeply without stressing anterior shoulder capsules.',
    cues: ['Set bench to -15° decline.', 'Lower dumbbells toward outer lower chest.', 'Press up and slightly inward smoothly.', 'Keep neck relaxed flat on the pad.'],
    bestFoods: [
      { food: 'Rajma Chawal', reason: 'Fiber-rich slow carbs & complementary plant protein.' },
      { food: 'Peanut Butter Toast + Banana', reason: 'Quick pre-workout energy & potassium.' },
    ],
  },

  // ===== BACK =====
  {
    id: 'ex-pullup', name: 'Weighted Pull-ups', muscle: 'Back', subMuscle: 'lats',
    secondary: ['Biceps', 'Mid Traps'], equipment: 'Pull-up Bar', difficulty: 'Advanced',
    sets: '4 × 6-8', rest: '120s', anim: 'pull', image: '/images/pullup.jpg',
    description: 'Gold-standard vertical pull building dramatic lat width and V-taper silhouette.',
    fibers: 'Latissimus dorsi fibers sweep from lower spine up to the humerus; a dead-hang start applies intense loaded stretch.',
    cues: ['Start from dead hang, depress shoulders first.', 'Drive elbows down toward back pockets.', 'Pull sternum toward bar, lower over 2–3 seconds.'],
    bestFoods: [
      { food: 'Chicken Breast + Quinoa', reason: 'Lean complete protein for high-tension pulling strength.' },
      { food: 'Chole + Rice', reason: 'High-fiber complex carbs for heavy compound endurance.' },
    ],
  },
  {
    id: 'ex-row', name: 'Seated Cable Row', muscle: 'Back', subMuscle: 'rhomboids',
    secondary: ['Lats', 'Biceps'], equipment: 'Cable', difficulty: 'Beginner',
    sets: '3 × 10-12', rest: '75s', anim: 'pull', image: '/images/pullup.jpg',
    description: 'Builds dense upper-back thickness across rhomboids and middle traps while reinforcing upright posture.',
    fibers: 'Horizontal scapular retraction maximally shortens mid-back fibers.',
    cues: ['Keep torso tall with neutral lower back.', 'Lead with elbows and squeeze shoulder blades together.', 'Control the forward reach on return.'],
    bestFoods: [{ food: 'Eggs + Oats', reason: 'Steady amino supply and soluble fiber.' }],
  },
  {
    id: 'ex-lat-pd', name: 'Lat Pulldown', muscle: 'Back', subMuscle: 'lats',
    secondary: ['Biceps'], equipment: 'Cable', difficulty: 'Beginner',
    sets: '3 × 10-12', rest: '75s', anim: 'pull', image: '/images/pullup.jpg',
    description: 'Accessible vertical lat builder allowing precise progressive overload from beginner to advanced.',
    fibers: 'Controlled shoulder adduction stretches and contracts the outer lat border cleanly.',
    cues: ['Grip slightly wider than shoulders.', 'Slight 10° lean back and drive elbows to ribs.', 'Touch bar near upper sternum without swinging.'],
    bestFoods: [{ food: 'Fish Curry + Rice', reason: 'Anti-inflammatory omega-3 + clean recovery carbs.' }],
  },

  // ===== BICEPS =====
  {
    id: 'ex-incline-curl', name: 'Incline Dumbbell Curl', muscle: 'Biceps', subMuscle: 'long-head',
    secondary: ['Forearms'], equipment: 'Dumbbells', difficulty: 'Beginner',
    sets: '3 × 10-12', rest: '60s', anim: 'curl',
    description: 'Maximum stretch on the outer biceps peak by positioning elbows behind the torso line.',
    fibers: 'Long head crosses the shoulder joint; elbows-back posture pre-stretches these fibers powerfully.',
    cues: ['Set bench to 45–55°.', 'Keep elbows pointing straight down.', 'Fully supinate palms upward at top.'],
    bestFoods: [{ food: 'Whey Protein + Banana', reason: 'Fast recovery fuel for arm isolation volume.' }],
  },
  {
    id: 'ex-hammer', name: 'Hammer Curl', muscle: 'Biceps', subMuscle: 'brachialis',
    secondary: ['Forearms'], equipment: 'Dumbbells', difficulty: 'Beginner',
    sets: '3 × 12', rest: '60s', anim: 'curl',
    description: 'Thickens the outer arm and forearms by isolating the brachialis beneath the biceps.',
    fibers: 'Neutral grip shifts peak leverage directly to brachialis & brachioradialis.',
    cues: ['Thumbs up throughout.', 'Pin elbows beside ribs.', 'Pause slightly at 90° lowering.'],
    bestFoods: [{ food: 'Paneer + Sprouts', reason: 'Protein + iron + crisp crunch.' }],
  },

  // ===== TRICEPS =====
  {
    id: 'ex-pushdown', name: 'Rope Tricep Pushdown', muscle: 'Triceps', subMuscle: 'tri-lat',
    secondary: ['Medial Head'], equipment: 'Cable', difficulty: 'Beginner',
    sets: '3 × 12-15', rest: '60s', anim: 'curl',
    description: 'Sculpts the outer horseshoe lateral head of the triceps with joint-friendly constant cable tension.',
    fibers: 'Fixed elbows maximize tension along the lateral head during full elbow extension.',
    cues: ['Slight forward lean, elbows locked beside ribs.', 'Flare rope outward at bottom lockout.', 'Return slightly past parallel.'],
    bestFoods: [{ food: 'Boiled Eggs', reason: 'Lean easy protein post arm session.' }],
  },
  {
    id: 'ex-oh-tri', name: 'Overhead Cable Extension', muscle: 'Triceps', subMuscle: 'tri-long',
    secondary: ['Lateral Head'], equipment: 'Cable', difficulty: 'Intermediate',
    sets: '3 × 10-12', rest: '75s', anim: 'press',
    description: 'Targets the massive long head of the triceps overhead for maximum arm size.',
    fibers: 'Shoulder flexion stretches the biarticular long head intensely under load.',
    cues: ['Upper arms stay parallel beside ears.', 'Flex deeply behind head.', 'Extend smoothly with braced core.'],
    bestFoods: [{ food: 'Greek Yogurt + Dates', reason: 'Balanced protein + fast carbs.' }],
  },

  // ===== SHOULDERS =====
  {
    id: 'ex-ohp', name: 'Overhead Shoulder Press', muscle: 'Shoulders', subMuscle: 'ant-delt',
    secondary: ['Triceps', 'Core'], equipment: 'Barbell', difficulty: 'Intermediate',
    sets: '4 × 8', rest: '90s', anim: 'press',
    description: 'Primary compound lift for boulder front delts, overhead stability, and upper-body power.',
    fibers: 'Anterior deltoid fibers drive vertically against gravity while deep core muscles brace the stacked spine.',
    cues: ['Squeeze glutes & brace abs.', 'Tuck chin as bar passes face.', 'Stack wrists squarely above elbows.'],
    bestFoods: [{ food: 'Chicken + Sweet Potato', reason: 'Sustained fuel for heavy overhead pressing.' }],
  },
  {
    id: 'ex-latraise', name: 'Dumbbell Lateral Raise', muscle: 'Shoulders', subMuscle: 'lat-delt',
    secondary: ['Upper Traps'], equipment: 'Dumbbells', difficulty: 'Beginner',
    sets: '4 × 15', rest: '45s', anim: 'raise',
    description: 'The single best isolation move for wide, capped side shoulders.',
    fibers: 'Scapular plane (~25° forward) aligns multipennate lateral delts without pinching rotator cuffs.',
    cues: ['Lead with elbows slightly above wrists.', 'Stop right at shoulder height.', 'Lower slowly over 2–3 seconds.'],
    bestFoods: [{ food: 'Makhana + Curd', reason: 'Light high-volume snack between meals.' }],
  },
  {
    id: 'ex-facepull', name: 'Cable Face Pull', muscle: 'Shoulders', subMuscle: 'post-delt',
    secondary: ['Mid Traps'], equipment: 'Cable', difficulty: 'Beginner',
    sets: '3 × 15', rest: '60s', anim: 'pull',
    description: 'Essential shoulder-health move strengthening rear delts and external rotators.',
    fibers: 'Balances all chest pressing by retracting and externally rotating the shoulder joint.',
    cues: ['Pulley at forehead height.', 'Pull toward temples rotating thumbs back.', 'Hold 1s squeeze every rep.'],
    bestFoods: [{ food: 'Salmon / Fish', reason: 'Omega-3 supports healthy shoulder tendons.' }],
  },

  // ===== LEGS =====
  {
    id: 'ex-squat', name: 'Barbell Back Squat', muscle: 'Legs', subMuscle: 'quads',
    secondary: ['Glutes', 'Core', 'Hamstrings'], equipment: 'Barbell', difficulty: 'Intermediate',
    sets: '4 × 6-8', rest: '120s', anim: 'squat', image: '/images/squat.jpg',
    description: 'King of lower-body strength recruiting the largest muscle mass and metabolic output of any lift.',
    fibers: 'Simultaneous knee and hip flexion deeply stretches vastus quads and gluteus maximus.',
    cues: ['360° belly brace before descent.', 'Sit between hips with knees tracking toes.', 'Drive evenly through whole mid-foot.'],
    bestFoods: [
      { food: 'Chicken Biryani / Rice + Chicken', reason: 'High-carb glycogen recovery after intense leg day.' },
      { food: 'Bananas + Whey', reason: 'Potassium prevents cramping + rapid muscle repair.' },
    ],
  },
  {
    id: 'ex-rdl', name: 'Romanian Deadlift', muscle: 'Legs', subMuscle: 'hams',
    secondary: ['Glutes', 'Erectors'], equipment: 'Barbell', difficulty: 'Intermediate',
    sets: '3 × 10', rest: '90s', anim: 'squat', image: '/images/squat.jpg',
    description: 'Builds bulletproof hamstrings, posterior chain power, and glute shape.',
    fibers: 'Soft knees isolate deep eccentric lengthening across biceps femoris fibers.',
    cues: ['Push hips straight back.', 'Keep bar grazing thighs down to mid-shin.', 'Squeeze glutes hard at the top.'],
    bestFoods: [{ food: 'Rajma / Dal + Brown Rice', reason: 'Mineral-rich recovery meal with iron and fiber.' }],
  },
  {
    id: 'ex-bss', name: 'Bulgarian Split Squat', muscle: 'Legs', subMuscle: 'glutes',
    secondary: ['Quads', 'Core'], equipment: 'Dumbbells', difficulty: 'Intermediate',
    sets: '3 × 10/leg', rest: '90s', anim: 'squat', image: '/images/squat.jpg',
    description: 'Unilateral leg powerhouse fixing imbalances while sculpting deep glute & quad definition.',
    fibers: 'Single-leg stability amplifies glute stretch and hip stabilizer firing.',
    cues: ['85% weight stays on front leg.', 'Slight forward torso lean biases glutes.', 'Lower knee gently and drive up tall.'],
    bestFoods: [{ food: 'Eggs + Roti + Curd', reason: 'Complete balanced leg-day repair.' }],
  },

  // ===== CORE =====
  {
    id: 'ex-plank', name: 'RKC Forearm Plank', muscle: 'Core', subMuscle: 'rectus',
    secondary: ['Glutes', 'Shoulders'], equipment: 'Bodyweight', difficulty: 'Beginner',
    sets: '3 × 45-60s', rest: '45s', anim: 'core',
    description: 'High-tension isometric core brace that outperforms passive long holds.',
    fibers: 'Transverse abdominis wraps the torso like a natural lifting belt during posterior pelvic tilt.',
    cues: ['Elbows stacked directly under shoulders.', 'Tuck tailbone and squeeze glutes firmly.', 'Mentally pull elbows toward toes.'],
    bestFoods: [{ food: 'Green Tea + Almonds', reason: 'Light anti-inflammatory focus snack.' }],
  },
  {
    id: 'ex-hangraise', name: 'Hanging Knee Raise', muscle: 'Core', subMuscle: 'rectus',
    secondary: ['Obliques', 'Grip'], equipment: 'Pull-up Bar', difficulty: 'Intermediate',
    sets: '3 × 12-15', rest: '60s', anim: 'core',
    description: 'Dynamic lower-ab builder when pelvis curls up cleanly without swinging.',
    fibers: 'Posterior pelvic curling shortens lower rectus abdominis fibers actively.',
    cues: ['Control swing completely.', 'Curl hips gently toward ribcage at top.', 'Lower slowly to dead hang.'],
    bestFoods: [{ food: 'Curd + Chia Seeds', reason: 'Fiber + protein keeps midsection lean.' }],
  },
];

// ===== Expanded 55+ Indian & Global Foods Database =====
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
