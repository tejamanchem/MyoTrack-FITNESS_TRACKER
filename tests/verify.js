const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function checkFileExists(rel) {
  const full = path.join(ROOT, rel);
  assert.ok(fs.existsSync(full), `Missing required file: ${rel}`);
  return full;
}

// 1. Check required assets and modules
const requiredFiles = [
  'index.html',
  'styles.css',
  'manifest.json',
  'server.js',
  'assets/myotrack-logo.svg',
  'assets/myotrack-wordmark.svg',
  'assets/favicon.svg',
  'js/icons.js',
  'js/data.js',
  'js/charts.js',
  'js/muscle-diagram.js',
  'js/exercise-anim.js',
  'js/app.js',
  'README.md',
  'docs/DESIGN_SYSTEM.md',
  'docs/ARCHITECTURE.md',
  'docs/USER_GUIDE.md',
];
requiredFiles.forEach(checkFileExists);

// 2. Validate index.html references resolve on disk
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const refs = [...html.matchAll(/(?:src|href)="(?!https?:|#)([^"]+)"/g)].map(m => m[1]);
refs.forEach(ref => {
  assert.ok(fs.existsSync(path.join(ROOT, ref)), `Broken reference in index.html: ${ref}`);
});

// 3. Load and verify data invariants in isolated VM
const ctx = { window: {} };
vm.createContext(ctx);
for (const mod of ['js/icons.js', 'js/data.js', 'js/charts.js', 'js/muscle-diagram.js', 'js/exercise-anim.js']) {
  const code = fs.readFileSync(path.join(ROOT, mod), 'utf8');
  vm.runInContext(code, ctx, { filename: mod });
}

const mt = ctx.window.MYOTRACK;
assert.ok(mt, 'MYOTRACK namespace missing');

const data = mt.createInitialData();
assert.strictEqual(data.schedule.days.length, 7, 'Schedule must have 7 days');
assert.strictEqual(mt.autoPlans.length, 4, 'Must have 4 Auto Plans');
assert.strictEqual(Object.keys(mt.exerciseLibrary).length, 7, 'Learn must have 7 muscle groups');
assert.ok(mt.foods.length >= 20, 'Foods database must have >= 20 items');

// Verify raw/cooked macros exist for every food
mt.foods.forEach(f => {
  assert.ok(f.raw && typeof f.raw.kcal === 'number', `Food ${f.name} missing raw macros`);
  assert.ok(f.cooked && typeof f.cooked.kcal === 'number', `Food ${f.name} missing cooked macros`);
});

// Verify default calorie log sums to 1,640 kcal
const kcalSum = Object.values(data.diet.mealLogs).flat().reduce((s, it) => s + it.kcal, 0);
assert.strictEqual(kcalSum, 1640, `Expected 1640 kcal default log, got ${kcalSum}`);

// Verify SVG renderers return valid SVG strings
assert.ok(mt.charts.renderRing(5.2, 8, '#38BDF8').includes('<svg'));
assert.ok(mt.charts.renderWeeklyBarChart(data.home.weekly, 'distance', 3).includes('<svg'));
assert.ok(mt.charts.renderWeightChart(data.progress.weights, 'kg').includes('<svg'));
assert.ok(mt.muscleDiagram.render('front', 'Chest', null).includes('<svg'));
assert.ok(mt.muscleDiagram.render('back', 'Back', null).includes('<svg'));
assert.ok(mt.renderMotionPreview('press', 'lg', false, true).includes('slow'));

// 4. Verify js/app.js parses cleanly
new vm.Script(fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8'), { filename: 'js/app.js' });

// 5. Verify manifest.json is valid JSON
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
assert.strictEqual(manifest.short_name, 'MyoTrack');

console.log('MyoTrack verification passed:');
console.log(`- Required files & HTML refs verified (${requiredFiles.length} files, ${refs.length} refs)`);
console.log(`- Foods: ${mt.foods.length} | Muscle groups: ${Object.keys(mt.exerciseLibrary).length} | Auto plans: ${mt.autoPlans.length}`);
console.log(`- Default logged nutrition: ${kcalSum} kcal / ${data.diet.calorieTarget} kcal`);
console.log(`- Challenge rooms: ${data.groups.rooms.length} (${data.groups.rooms[0].name})`);
