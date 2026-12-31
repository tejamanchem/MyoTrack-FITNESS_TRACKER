import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const MUSCLES = [
  { slug: 'chest', name: 'Chest', defaultSide: 'front', sortOrder: 1, subs: [
    { slug: 'upper-pec', name: 'Upper Pecs', roleSummary: 'Clavicular head · incline press & upward fly' },
    { slug: 'mid-pec', name: 'Mid Pecs', roleSummary: 'Sternal head · horizontal pushing power' },
    { slug: 'lower-pec', name: 'Lower Pecs', roleSummary: 'Costal fibers · dips & decline angle' },
  ]},
  { slug: 'back', name: 'Back', defaultSide: 'back', sortOrder: 2, subs: [
    { slug: 'lats', name: 'Lats (Width)', roleSummary: 'Vertical pull & V-taper width' },
    { slug: 'rhomboids', name: 'Mid Back', roleSummary: 'Rhomboids & mid traps · thickness & posture' },
    { slug: 'lower-back', name: 'Erector Spinae', roleSummary: 'Spinal extension & hinge stability' },
  ]},
  { slug: 'biceps', name: 'Biceps', defaultSide: 'front', sortOrder: 3, subs: [
    { slug: 'long-head', name: 'Long Head', roleSummary: 'Outer peak · elbows-behind curls' },
    { slug: 'short-head', name: 'Short Head', roleSummary: 'Inner thickness · supinated curls' },
    { slug: 'brachialis', name: 'Brachialis', roleSummary: 'Arm depth · neutral hammer grip' },
  ]},
  { slug: 'triceps', name: 'Triceps', defaultSide: 'back', sortOrder: 4, subs: [
    { slug: 'tri-long', name: 'Long Head', roleSummary: 'Largest head · overhead extensions' },
    { slug: 'tri-lat', name: 'Lateral Head', roleSummary: 'Outer horseshoe · rope pushdowns' },
  ]},
  { slug: 'shoulders', name: 'Shoulders', defaultSide: 'front', sortOrder: 5, subs: [
    { slug: 'ant-delt', name: 'Front Delts', roleSummary: 'Overhead & forward pressing' },
    { slug: 'lat-delt', name: 'Side Delts', roleSummary: 'Shoulder width · lateral abduction' },
    { slug: 'post-delt', name: 'Rear Delts', roleSummary: 'Joint balance & rear depth' },
  ]},
  { slug: 'legs', name: 'Legs', defaultSide: 'front', sortOrder: 6, subs: [
    { slug: 'quads', name: 'Quadriceps', roleSummary: 'Knee extension · squats & lunges' },
    { slug: 'hams', name: 'Hamstrings', roleSummary: 'Hip hinge & knee flexion' },
    { slug: 'glutes', name: 'Glutes', roleSummary: 'Primary hip power' },
  ]},
  { slug: 'core', name: 'Core', defaultSide: 'front', sortOrder: 7, subs: [
    { slug: 'rectus', name: 'Upper / Lower Abs', roleSummary: 'Spinal flexion & anterior brace' },
    { slug: 'obliques', name: 'Obliques', roleSummary: 'Anti-rotation & torso stability' },
  ]},
];

const EXERCISES = [
  { slug: 'barbell-bench-press', name: 'Barbell Bench Press', muscle: 'chest', sub: 'mid-pec', secondary: ['shoulders', 'triceps'], equipment: 'Barbell', difficulty: 'Intermediate', sets: '4 × 8-10', restSec: 90, anim: 'press',
    fiber: 'Sternal pectoral fibers fan horizontally from sternum to humerus. Controlled lowering stretches these fibers under high tension and recruits fast-twitch Type II units on the drive.',
    cues: ['Retract and depress shoulder blades onto the bench.', 'Lower bar to mid-chest with elbows tucked ~45°.', 'Drive feet into floor and press in a slight arc.', 'Control the eccentric for 2 seconds.'] },
  { slug: 'incline-dumbbell-press', name: 'Incline Dumbbell Press', muscle: 'chest', sub: 'upper-pec', secondary: ['shoulders', 'triceps'], equipment: 'Dumbbells', difficulty: 'Beginner', sets: '3 × 10-12', restSec: 75, anim: 'press',
    fiber: 'A 30° bench angle aligns clavicular pec fibers directly against gravity. Dumbbells allow inward convergence for peak upper-chest shortening.',
    cues: ['Set bench to 30°.', 'Lower dumbbells beside upper chest.', 'Press up and slightly inward without clanging.'] },
  { slug: 'cable-chest-fly', name: 'Cable Chest Fly', muscle: 'chest', sub: 'mid-pec', secondary: ['shoulders'], equipment: 'Cable', difficulty: 'Beginner', sets: '3 × 12-15', restSec: 60, anim: 'raise',
    fiber: 'Cables maintain constant tension at peak midline contraction — stimulating pectoralis major fibers in their fully shortened range.',
    cues: ['Step forward in staggered stance with soft elbows.', 'Sweep hands in a wide hugging arc.', 'Pause 1s squeezing inner pecs.'] },
  { slug: 'chest-lean-dips', name: 'Chest-Lean Dips', muscle: 'chest', sub: 'lower-pec', secondary: ['triceps', 'shoulders'], equipment: 'Bodyweight', difficulty: 'Intermediate', sets: '3 × 8-12', restSec: 90, anim: 'press',
    fiber: 'Forward torso lean (~20°) shifts demand onto costal (lower) pec fibers during shoulder adduction and elbow extension.',
    cues: ['Grip bars and hinge chest forward.', 'Lower until shoulders dip slightly below elbows.', 'Drive up while maintaining forward lean.'] },
  { slug: 'weighted-pull-ups', name: 'Weighted Pull-ups', muscle: 'back', sub: 'lats', secondary: ['biceps'], equipment: 'Pull-up Bar', difficulty: 'Advanced', sets: '4 × 6-8', restSec: 120, anim: 'pull',
    fiber: 'Latissimus dorsi fibers sweep from lower spine to humerus; a dead-hang start applies deep stretch-mediated mechanical tension.',
    cues: ['Depress shoulders before bending elbows.', 'Drive elbows down toward back pockets.', 'Lower under control for 2-3 seconds.'] },
  { slug: 'seated-cable-row', name: 'Seated Cable Row', muscle: 'back', sub: 'rhomboids', secondary: ['biceps'], equipment: 'Cable', difficulty: 'Beginner', sets: '3 × 10-12', restSec: 75, anim: 'pull',
    fiber: 'Horizontal rowing maximally shortens rhomboid and middle trapezius fibers, building upper-back thickness and scapular stability.',
    cues: ['Keep torso tall with neutral lumbar curve.', 'Lead with elbows and squeeze shoulder blades together.', 'Allow controlled reach forward on eccentric.'] },
  { slug: 'incline-dumbbell-curl', name: 'Incline Dumbbell Curl', muscle: 'biceps', sub: 'long-head', secondary: [], equipment: 'Dumbbells', difficulty: 'Beginner', sets: '3 × 10-12', restSec: 60, anim: 'curl',
    fiber: 'The biceps long head crosses the shoulder joint; elbows behind the torso pre-stretch these fibers for peak hypertrophy stimulus.',
    cues: ['Set bench to 45-55°.', 'Keep elbows pointing straight down.', 'Fully supinate palms on every rep.'] },
  { slug: 'hammer-curl', name: 'Hammer Curl', muscle: 'biceps', sub: 'brachialis', secondary: [], equipment: 'Dumbbells', difficulty: 'Beginner', sets: '3 × 12', restSec: 60, anim: 'curl',
    fiber: 'A neutral thumbs-up grip maximizes leverage on the brachialis beneath the biceps, boosting overall arm width.',
    cues: ['Thumbs point up throughout.', 'Pin elbows to ribs with zero hip swing.', 'Pause briefly at 90° on the lowering phase.'] },
  { slug: 'rope-tricep-pushdown', name: 'Rope Tricep Pushdown', muscle: 'triceps', sub: 'tri-lat', secondary: [], equipment: 'Cable', difficulty: 'Beginner', sets: '3 × 12-15', restSec: 60, anim: 'curl',
    fiber: 'Fixed elbows beside the ribs maximize mechanical tension across the lateral triceps head during downward elbow extension.',
    cues: ['Slight forward lean, elbows locked close to torso.', 'Flare rope outward at bottom lockout.', 'Return slightly past parallel without drifting elbows.'] },
  { slug: 'overhead-cable-extension', name: 'Overhead Cable Extension', muscle: 'triceps', sub: 'tri-long', secondary: [], equipment: 'Cable', difficulty: 'Intermediate', sets: '3 × 10-12', restSec: 75, anim: 'press',
    fiber: 'Shoulder flexion lengthens the biarticular triceps long head overhead, driving strong stretch-mediated growth.',
    cues: ['Keep upper arms close to ears.', 'Deeply flex behind the head under control.', 'Extend smoothly without flaring ribs.'] },
  { slug: 'overhead-shoulder-press', name: 'Overhead Shoulder Press', muscle: 'shoulders', sub: 'ant-delt', secondary: ['triceps', 'core'], equipment: 'Barbell', difficulty: 'Intermediate', sets: '4 × 8', restSec: 90, anim: 'press',
    fiber: 'Vertical pressing aligns anterior deltoid fibers directly against gravity while core musculature stabilizes the stacked spine.',
    cues: ['Squeeze glutes and brace abs.', 'Tuck chin as bar clears face.', 'Stack wrists directly over elbows.'] },
  { slug: 'dumbbell-lateral-raise', name: 'Dumbbell Lateral Raise', muscle: 'shoulders', sub: 'lat-delt', secondary: [], equipment: 'Dumbbells', difficulty: 'Beginner', sets: '4 × 15', restSec: 45, anim: 'raise',
    fiber: 'Multipennate lateral deltoid fibers excel in the scapular plane (~25° forward), producing maximum tension with low joint stress.',
    cues: ['Raise slightly forward of torso line.', 'Lead with elbows until parallel.', 'Control down slowly to avoid trap takeover.'] },
  { slug: 'cable-face-pull', name: 'Cable Face Pull', muscle: 'shoulders', sub: 'post-delt', secondary: ['back'], equipment: 'Cable', difficulty: 'Beginner', sets: '3 × 15', restSec: 60, anim: 'pull',
    fiber: 'Posterior deltoids and external rotators balance heavy pressing volume and reinforce healthy glenohumeral tracking.',
    cues: ['Cable set at forehead height.', 'Pull toward temples rotating thumbs backward.', 'Hold peak squeeze for 1 second.'] },
  { slug: 'barbell-back-squat', name: 'Barbell Back Squat', muscle: 'legs', sub: 'quads', secondary: ['core'], equipment: 'Barbell', difficulty: 'Intermediate', sets: '4 × 6-8', restSec: 120, anim: 'squat',
    fiber: 'Simultaneous knee and hip flexion stretches the vastus group of the quadriceps and gluteus maximus across the largest total mass in the body.',
    cues: ['360° belly brace before descent.', 'Knees track cleanly over toes.', 'Drive evenly through mid-foot.'] },
  { slug: 'romanian-deadlift', name: 'Romanian Deadlift', muscle: 'legs', sub: 'hams', secondary: ['back'], equipment: 'Barbell', difficulty: 'Intermediate', sets: '3 × 10', restSec: 90, anim: 'squat',
    fiber: 'Soft knees isolate eccentric lengthening across hamstring fibers, delivering unmatched hinge power and injury resilience.',
    cues: ['Push hips straight back while bar grazes thighs.', 'Stop when hips finish traveling back.', 'Squeeze glutes firmly to stand tall.'] },
  { slug: 'bulgarian-split-squat', name: 'Bulgarian Split Squat', muscle: 'legs', sub: 'glutes', secondary: ['core'], equipment: 'Dumbbells', difficulty: 'Intermediate', sets: '3 × 10/leg', restSec: 90, anim: 'squat',
    fiber: 'Unilateral loading removes bilateral imbalances and puts deep eccentric stretch on the working glute and hip stabilizers.',
    cues: ['85% weight on front leg.', 'Slight torso lean biases glutes.', 'Lower knee straight and drive up smoothly.'] },
  { slug: 'forearm-plank', name: 'RKC Forearm Plank', muscle: 'core', sub: 'rectus', secondary: [], equipment: 'Bodyweight', difficulty: 'Beginner', sets: '3 × 45-60s', restSec: 45, anim: 'core',
    fiber: 'Deep transverse abdominis fibers wrap around the waist like a natural belt; active posterior tilt maximizes isometric bracing.',
    cues: ['Elbows stacked under shoulders.', 'Tuck tailbone and squeeze glutes hard.', 'Mentally pull elbows toward toes.'] },
  { slug: 'hanging-knee-raise', name: 'Hanging Knee Raise', muscle: 'core', sub: 'rectus', secondary: [], equipment: 'Pull-up Bar', difficulty: 'Intermediate', sets: '3 × 12-15', restSec: 60, anim: 'core',
    fiber: 'Posterior pelvic curling actively shortens lower rectus abdominis fibers rather than relying solely on hip flexors.',
    cues: ['Stabilize shoulders with zero swing.', 'Roll hips slightly toward ribcage at top.', 'Lower slowly to full hang.'] },
];

const FOODS: Array<{ slug: string; name: string; cat: string; raw: [number, number, number, number, number]; cooked: [number, number, number, number, number] }> = [
  { slug: 'rice', name: 'Rice', cat: 'Grain', raw: [365, 7.1, 80.0, 0.7, 1.3], cooked: [130, 2.7, 28.2, 0.3, 0.4] },
  { slug: 'paneer', name: 'Paneer', cat: 'Dairy', raw: [265, 18.3, 3.4, 20.8, 0], cooked: [296, 19.5, 3.8, 22.9, 0] },
  { slug: 'chicken-breast', name: 'Chicken Breast', cat: 'Protein', raw: [120, 22.5, 0, 2.6, 0], cooked: [165, 31.0, 0, 3.6, 0] },
  { slug: 'eggs', name: 'Eggs', cat: 'Protein', raw: [143, 12.6, 0.7, 9.5, 0], cooked: [155, 12.6, 1.1, 10.6, 0] },
  { slug: 'oats', name: 'Oats', cat: 'Grain', raw: [389, 16.9, 66.3, 6.9, 10.6], cooked: [71, 2.5, 12.0, 1.5, 1.7] },
  { slug: 'roti-wheat', name: 'Roti (Wheat)', cat: 'Grain', raw: [340, 11.8, 71.0, 1.8, 10.7], cooked: [301, 9.7, 54.4, 4.6, 6.5] },
  { slug: 'dal-lentils', name: 'Dal (Lentils)', cat: 'Legume', raw: [352, 24.6, 63.4, 1.1, 10.7], cooked: [116, 9.0, 20.1, 0.4, 7.9] },
  { slug: 'whey-protein', name: 'Whey Protein', cat: 'Supplement', raw: [400, 80.0, 7.5, 5.0, 0], cooked: [400, 80.0, 7.5, 5.0, 0] },
  { slug: 'greek-yogurt', name: 'Greek Yogurt', cat: 'Dairy', raw: [97, 10.0, 3.6, 5.0, 0], cooked: [97, 10.0, 3.6, 5.0, 0] },
  { slug: 'soya-chunks', name: 'Soya Chunks', cat: 'Protein', raw: [345, 52.0, 33.0, 0.5, 13.0], cooked: [115, 17.3, 11.0, 0.2, 4.3] },
  { slug: 'banana', name: 'Banana', cat: 'Fruit', raw: [89, 1.1, 22.8, 0.3, 2.6], cooked: [110, 1.3, 27.0, 0.4, 2.8] },
  { slug: 'sweet-potato', name: 'Sweet Potato', cat: 'Carb', raw: [86, 1.6, 20.1, 0.1, 3.0], cooked: [90, 2.0, 20.7, 0.2, 3.3] },
  { slug: 'peanut-butter', name: 'Peanut Butter', cat: 'Fats', raw: [588, 25.1, 20.0, 50.4, 6.0], cooked: [588, 25.1, 20.0, 50.4, 6.0] },
  { slug: 'salmon', name: 'Salmon Fillet', cat: 'Protein', raw: [208, 20.4, 0, 13.4, 0], cooked: [232, 25.4, 0, 13.9, 0] },
  { slug: 'firm-tofu', name: 'Firm Tofu', cat: 'Protein', raw: [144, 17.3, 2.8, 8.7, 2.3], cooked: [158, 18.8, 3.0, 9.6, 2.5] },
  { slug: 'broccoli', name: 'Broccoli', cat: 'Veggie', raw: [34, 2.8, 6.6, 0.4, 2.6], cooked: [35, 2.4, 7.2, 0.4, 3.3] },
  { slug: 'quinoa', name: 'Quinoa', cat: 'Grain', raw: [368, 14.1, 64.2, 6.1, 7.0], cooked: [120, 4.4, 21.3, 1.9, 2.8] },
  { slug: 'chickpeas', name: 'Chickpeas (Chana)', cat: 'Legume', raw: [364, 19.3, 61.0, 6.0, 17.4], cooked: [164, 8.9, 27.4, 2.6, 7.6] },
  { slug: 'almonds', name: 'Almonds', cat: 'Fats', raw: [579, 21.2, 21.6, 49.9, 12.5], cooked: [598, 21.0, 21.0, 52.5, 11.8] },
  { slug: 'milk-toned', name: 'Milk (Toned)', cat: 'Dairy', raw: [58, 3.2, 4.8, 3.0, 0], cooked: [61, 3.3, 4.9, 3.1, 0] },
];

async function main() {
  const muscleIds = new Map<string, string>();
  const subIds = new Map<string, string>();

  for (const m of MUSCLES) {
    const mg = await prisma.muscleGroup.upsert({
      where: { slug: m.slug },
      update: { name: m.name, defaultSide: m.defaultSide, sortOrder: m.sortOrder },
      create: { slug: m.slug, name: m.name, defaultSide: m.defaultSide, sortOrder: m.sortOrder },
    });
    muscleIds.set(m.slug, mg.id);
    for (const s of m.subs) {
      const sub = await prisma.subMuscle.upsert({
        where: { slug: s.slug },
        update: { name: s.name, roleSummary: s.roleSummary },
        create: { slug: s.slug, name: s.name, roleSummary: s.roleSummary, muscleGroupId: mg.id },
      });
      subIds.set(s.slug, sub.id);
    }
  }

  for (const ex of EXERCISES) {
    await prisma.exercise.upsert({
      where: { slug: ex.slug },
      update: { name: ex.name, fiberExplanation: ex.fiber, formCues: ex.cues },
      create: {
        slug: ex.slug,
        name: ex.name,
        primaryMuscleId: muscleIds.get(ex.muscle)!,
        subMuscleId: subIds.get(ex.sub) ?? null,
        secondaryMuscleIds: ex.secondary.map(s => muscleIds.get(s)!).filter(Boolean),
        equipment: ex.equipment,
        difficulty: ex.difficulty,
        recommendedSets: ex.sets,
        defaultRestSec: ex.restSec,
        animKey: ex.anim,
        demoMediaUrl: `https://cdn.myotrack.app/demos/${ex.slug}.mp4`,
        fiberExplanation: ex.fiber,
        formCues: ex.cues,
      },
    });
  }

  for (const f of FOODS) {
    for (const state of ['raw', 'cooked'] as const) {
      const [calories, proteinG, carbsG, fatG, fiberG] = f[state];
      await prisma.food.upsert({
        where: { slug_state: { slug: f.slug, state } },
        update: { calories, proteinG, carbsG, fatG, fiberG },
        create: { slug: f.slug, name: f.name, category: f.cat, basisGrams: 100, state, calories, proteinG, carbsG, fatG, fiberG },
      });
    }
  }

  const demoPass = await bcrypt.hash('MyoTrack123!', 10);
  const demo = await prisma.user.upsert({
    where: { email: 'demo@myotrack.app' },
    update: {},
    create: {
      email: 'demo@myotrack.app',
      passwordHash: demoPass,
      name: 'Teja',
      heightCm: 176,
      currentWeightKg: 74.2,
      goal: 'cut',
      streakDays: 12,
      calorieTarget: 2200,
      proteinTargetG: 165,
      carbsTargetG: 230,
      fatTargetG: 68,
      onboardedAt: new Date(),
    },
  });

  const endsAt = new Date();
  endsAt.setUTCDate(endsAt.getUTCDate() + 14);
  await prisma.room.upsert({
    where: { inviteCode: 'BLR-921' },
    update: {},
    create: {
      name: 'Bangalore Gym Freaks',
      inviteCode: 'BLR-921',
      ownerId: demo.id,
      members: { create: { userId: demo.id } },
      challenges: {
        create: [
          { exerciseKey: 'pushups', title: 'Max Push-ups', metric: 'reps', pointsPerUnit: 5, endsAt },
          { exerciseKey: 'pullups', title: 'Strict Pull-ups', metric: 'reps', pointsPerUnit: 15, endsAt },
          { exerciseKey: 'squats', title: 'Air Squats (2 min)', metric: 'reps', pointsPerUnit: 3, endsAt },
          { exerciseKey: 'plank', title: 'Plank Hold', metric: 'duration_sec', pointsPerUnit: 2, endsAt },
        ],
      },
      feedEvents: {
        create: { userId: demo.id, eventType: 'room.created', message: 'launched Bangalore Gym Freaks!' },
      },
    },
  });

  console.log('MyoTrack DB seeded:', { muscles: MUSCLES.length, exercises: EXERCISES.length, foodRows: FOODS.length * 2 });
}

main()
  .catch(err => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
