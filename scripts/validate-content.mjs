import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';

const root = process.cwd();

function loadTsModule(relPath, extraRequires = {}) {
  const fullPath = path.join(root, relPath);
  const src = fs.readFileSync(fullPath, 'utf8');
  const transpiled = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
    fileName: fullPath,
  }).outputText;

  const module = { exports: {} };
  const sandbox = {
    module,
    exports: module.exports,
    require: (id) => extraRequires[id] || {},
  };
  vm.runInNewContext(transpiled, sandbox, { filename: fullPath });
  return module.exports;
}

const errors = [];
const ok = (msg) => console.log(`  ✓ ${msg}`);
const fail = (msg) => {
  errors.push(msg);
  console.error(`  ✗ ${msg}`);
};

console.log('Validating Tunisia PDD v4 (300 questions + 60-day plan)...\n');

const questionFiles = [
  ['src/data/questions/q01_circulation_a.ts', 'Q01_CIRCULATION_A'],
  ['src/data/questions/q02_circulation_b.ts', 'Q02_CIRCULATION_B'],
  ['src/data/questions/q03_priority_a.ts', 'Q03_PRIORITY_A'],
  ['src/data/questions/q04_priority_b.ts', 'Q04_PRIORITY_B'],
  ['src/data/questions/q05_signs_a.ts', 'Q05_SIGNS_A'],
  ['src/data/questions/q06_signs_b.ts', 'Q06_SIGNS_B'],
  ['src/data/questions/q07_penalties.ts', 'Q07_PENALTIES'],
  ['src/data/questions/q08_overtaking.ts', 'Q08_OVERTAKING'],
  ['src/data/questions/q09_driver_vehicle.ts', 'Q09_DRIVER_VEHICLE'],
  ['src/data/questions/q10_parking.ts', 'Q10_PARKING'],
  ['src/data/questions/q11_first_aid.ts', 'Q11_FIRST_AID'],
  ['src/data/questions/q12_maint_hazmat.ts', 'Q12_MAINT_HAZMAT'],
];

const questions = [];
for (const [file, exportName] of questionFiles) {
  const mod = loadTsModule(file);
  const arr = mod[exportName] || [];
  questions.push(...arr);
}

const {references, citedIds} = loadTsModule('src/data/references.ts');
const ids = references.flatMap(([ids]) => ids);
if (!ids.length || ids.length !== citedIds.size) fail('Empty or duplicate citations');
for (const [group, label, url] of references) {
  if (!label || !url.startsWith('https://')) fail('Invalid source ' + label);
  for (const id of group) if (!questions.some(q => q.id === id)) fail('Missing source question ' + id);
}
ok('Questions with source links: ' + ids.length);
const categoriesMod = loadTsModule('src/data/categories.ts');
const categories = categoriesMod.CATEGORIES || [];
const validCatIds = new Set(categories.map((c) => c.id));
const glossary = loadTsModule('src/data/glossary.ts').GLOSSARY_TERMS || [];
const planMod = loadTsModule('src/data/studyPlan.ts', { './categories': categoriesMod });
const planDays = planMod.PLAN_DAYS || [];

// Visual cases in TrafficVisual.tsx
const visualSrc = fs.readFileSync(path.join(root, 'src/components/TrafficVisual.tsx'), 'utf8');
const handledVisuals = new Set(
  [...visualSrc.matchAll(/case\s+['"]([^'"]+)['"]\s*:/g)].map((m) => m[1])
);

// 1. Total questions
if (questions.length === 300) ok(`Total questions: ${questions.length} (exact 300)`);
else fail(`Expected 300 questions, got ${questions.length}`);

// 2. Uniqueness & field checks
const { shuffleOptions } = loadTsModule('src/lib/shuffle.ts');
const { termExistsInText, stripArabicTashkeel, buildHighlightedSegments } = loadTsModule('src/lib/arabicHighlight.ts');
let validVocabulary = 0;
const seenIds = new Set();
const seenAr = new Set();
const catCounts = {};
const packCounts = {};

for (const q of questions) {
  if (!q.id || seenIds.has(q.id)) fail(`Duplicate or missing id: ${q.id}`);
  seenIds.add(q.id);

  const normAr = (q.questionAr || '').trim();
  if (!normAr) fail(`Question ${q.id} missing questionAr`);
  else if (seenAr.has(normAr)) fail(`Duplicate questionAr text at ${q.id}: "${normAr}"`);
  seenAr.add(normAr);

  if (!validCatIds.has(q.category)) fail(`Unknown category on ${q.id}: ${q.category}`);
  catCounts[q.category] = (catCounts[q.category] || 0) + 1;

  if (!Number.isInteger(q.pack) || q.pack < 1 || q.pack > 20) {
    fail(`Invalid pack number on ${q.id}: ${q.pack}`);
  } else {
    packCounts[q.pack] = (packCounts[q.pack] || 0) + 1;
  }

  if (!q.questionRu?.trim()) fail(`Question ${q.id} missing questionRu`);
  if (!q.explanationRu?.trim()) fail(`Question ${q.id} missing explanationRu`);
  if (!Array.isArray(q.options) || q.options.length < 2) {
    fail(`Question ${q.id} needs >= 2 options`);
  } else if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex >= q.options.length) {
    fail(`Question ${q.id} invalid correctIndex: ${q.correctIndex}`);
  } else {
    for (const lang of ['ar','ru']) {
      if (new Set(q.options.map(o => o[lang]?.trim())).size !== q.options.length) fail('Duplicate options ' + q.id + lang);
    }
    const original = q.options.slice();
    for (const n of [0, 0.45, 0.99]) {
      const next = shuffleOptions(q, () => n);
      if (next.options[next.correctIndex] !== original[q.correctIndex] ||
          original.some((o,i) => !next.options.includes(o) || o !== q.options[i])) fail('Shuffle mismatch ' + q.id);
    }
    q.options.forEach((opt, i) => {
      if (!opt.ar?.trim() || !opt.ru?.trim()) fail(`Question ${q.id} option ${i} missing ar/ru`);
    });
  }
  if (!Array.isArray(q.keyTerms) || q.keyTerms.length < 1 || q.keyTerms.length > 3) {
    fail(`Question ${q.id} needs 1–3 keyTerms`);
  } else {
    const before = errors.length;
    const seen = new Set();
    for (const term of q.keyTerms) {
      const ar = stripArabicTashkeel(term.ar ?? '').trim();
      if (!termExistsInText(normAr, ar)) fail(`${q.id} missing term in questionAr: ${term.ar}`);
      if (!term.ru?.trim() || !term.translit?.trim()) fail(`${q.id} incomplete term: ${term.ar}`);
      if (seen.has(ar)) fail(`${q.id} duplicate term: ${ar}`);
      else if ([...seen].some(t => t.includes(ar) || ar.includes(t))) fail(`${q.id} nested term: ${ar}`);
      seen.add(ar);
    }
    if (before === errors.length) {
      const segments = buildHighlightedSegments(q.questionAr, q.keyTerms);
      if (segments.map(s => s.text).join('') !== q.questionAr ||
          q.keyTerms.some((_, i) => !segments.some(s => s.termIndex === i))) {
        fail(`${q.id} incomplete highlight coverage`);
      } else validVocabulary++;
    }
  }
  if (!q.visual?.kind || !handledVisuals.has(q.visual.kind)) {
    fail(`Question ${q.id} visual "${q.visual?.kind}" NOT handled in TrafficVisual.tsx`);
  }
}

if (validVocabulary === 300 && questions.length === 300) {
  ok('All keyTerms match verbatim inside questionAr (300/300 questions)');
}

// 3. Exact 10-axis totals & exam quota sum
const expectedCatTotals = {
  circulation: 54,
  priority: 42,
  signs: 45,
  penalties_points: 30,
  overtaking: 30,
  driver_vehicle: 24,
  parking: 24,
  first_aid: 21,
  maintenance_eco: 18,
  hazmat: 12,
};

let quotaSum = 0;
for (const cat of categories) {
  quotaSum += cat.examQuota || 0;
  const got = catCounts[cat.id] || 0;
  const exp = expectedCatTotals[cat.id];
  if (got === exp) ok(`Category "${cat.id}": ${got} questions (exam quota ${cat.examQuota})`);
  else fail(`Category "${cat.id}": expected ${exp}, got ${got}`);
}
if (quotaSum === 30) ok(`Official ATTT exam quota sum: ${quotaSum}`);
else fail(`Expected exam quota sum 30, got ${quotaSum}`);

// 4. Packs 1..20 each have 15 questions
let badPacks = 0;
for (let p = 1; p <= 20; p++) {
  if (packCounts[p] !== 15) {
    fail(`Pack ${p} has ${packCounts[p] || 0} questions (expected 15)`);
    badPacks++;
  }
}
if (badPacks === 0) ok('All 20 study packs have exactly 15 questions (20 × 15 = 300)');

// 5. 60-day plan checks
if (planDays.length === 60) ok(`Study plan days: ${planDays.length} (days 1..60)`);
else fail(`Expected 60 plan days, got ${planDays.length}`);

// 6. Glossary
if (glossary.length >= 135) ok(`Total glossary terms: ${glossary.length} (>= 135)`);
else fail(`Expected >= 135 glossary terms, got ${glossary.length}`);

// 7. Key Tunisian law invariants
const byId = Object.fromEntries(questions.map((q) => [q.id, q]));
const check = (id, needle, label) => {
  const ans = byId[id]?.options[byId[id].correctIndex]?.ar || '';
  if (ans.includes(needle)) ok(`Invariant: ${label}`);
  else fail(`Invariant FAILED (${id}): ${label} (got "${ans}")`);
};
check('c01', '110', 'Autoroute dry speed = 110 km/h');
check('c02', '90', 'Autoroute rain speed = 90 km/h');
check('c08', '54', '2021 table at 90 km/h');
check('a02', '190', 'SAMU');
check('a03', '198', 'Protection civile');
check('a14', '20', 'Burn cooling');
check('c06', '80', 'Probation max speed = 80 km/h');
check('l01', '25', 'Points license initial balance = 25');
check('l05', '0.3', 'Regular driver BAC = 0.3 g/l');
check('l06', '0.0', 'Probation/commercial BAC = 0.0 g/l');
check('l08', '20', 'Class 1 fine = 20 DT');
check('l09', '40', 'Class 2 fine = 40 DT');
check('l10', '60', 'Class 3 fine = 60 DT');
check('d01', '3500', 'Permis B PTAC = 3500 kg');
check('d04', '3 أمتار', 'Rear load overhang max = 3 m');
check('d08', '4 سنوات', 'First Visite Technique = 4 years');
check('a06', '5 أيام', 'Constat amiable deadline = 5 working days');

console.log('');
if (errors.length > 0) {
  console.error(`FAILED with ${errors.length} error(s).`);
  process.exit(1);
}
console.log('ALL CHECKS PASSED!');
