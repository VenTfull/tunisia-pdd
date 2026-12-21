import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';

const root = process.cwd();

function loadTsModule(relPath) {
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
    require: () => ({}),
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

console.log('Validating Tunisia PDD content bank...\n');

// 1. Load questions across the 3 modular files
const q1 = loadTsModule('src/data/questions/signsAndPriority.ts').SIGNS_AND_PRIORITY_QUESTIONS || [];
const q2 = loadTsModule('src/data/questions/speedAndManeuvers.ts').SPEED_AND_MANEUVERS_QUESTIONS || [];
const q3 = loadTsModule('src/data/questions/penaltiesLightsAid.ts').PENALTIES_LIGHTS_AID_QUESTIONS || [];
const questions = [...q1, ...q2, ...q3];

const categories = loadTsModule('src/data/categories.ts').CATEGORIES || [];
const validCatIds = new Set(categories.map((c) => c.id));
const glossary = loadTsModule('src/data/glossary.ts').GLOSSARY_TERMS || [];

// 2. Parse handled visual cases in TrafficVisual.tsx
const visualSrc = fs.readFileSync(path.join(root, 'src/components/TrafficVisual.tsx'), 'utf8');
const handledVisuals = new Set(
  [...visualSrc.matchAll(/case\s+['"]([^'"]+)['"]\s*:/g)].map((m) => m[1])
);

// 3. Question count & uniqueness
if (questions.length >= 75) ok(`Total questions: ${questions.length} (>= 75)`);
else fail(`Expected >= 75 questions, got ${questions.length}`);

const seenIds = new Set();
const catCounts = {};
for (const q of questions) {
  if (!q.id || seenIds.has(q.id)) fail(`Duplicate or missing question id: ${q.id}`);
  seenIds.add(q.id);

  if (!validCatIds.has(q.category)) fail(`Question ${q.id} has unknown category: ${q.category}`);
  catCounts[q.category] = (catCounts[q.category] || 0) + 1;

  if (!q.questionAr?.trim()) fail(`Question ${q.id} missing questionAr`);
  if (!q.questionRu?.trim()) fail(`Question ${q.id} missing questionRu`);
  if (!q.explanationRu?.trim()) fail(`Question ${q.id} missing explanationRu`);

  if (!Array.isArray(q.options) || q.options.length < 2) {
    fail(`Question ${q.id} must have >= 2 options`);
  } else {
    if (q.correctIndex < 0 || q.correctIndex >= q.options.length) {
      fail(`Question ${q.id} has out-of-range correctIndex: ${q.correctIndex}`);
    }
    q.options.forEach((opt, i) => {
      if (!opt.ar?.trim() || !opt.ru?.trim()) {
        fail(`Question ${q.id} option ${i} missing ar or ru`);
      }
    });
  }

  if (!Array.isArray(q.keyTerms) || q.keyTerms.length === 0) {
    fail(`Question ${q.id} missing keyTerms`);
  }

  if (!q.visual?.kind || !handledVisuals.has(q.visual.kind)) {
    fail(`Question ${q.id} visual kind "${q.visual?.kind}" is NOT handled in TrafficVisual.tsx`);
  }
}

for (const cat of categories) {
  const count = catCounts[cat.id] || 0;
  if (count >= 7) ok(`Category "${cat.id}": ${count} questions`);
  else fail(`Category "${cat.id}" has only ${count} questions (expected >= 7)`);
}

// 4. Glossary checks
if (glossary.length >= 80) ok(`Total glossary terms: ${glossary.length} (>= 80)`);
else fail(`Expected >= 80 glossary terms, got ${glossary.length}`);

const seenGloss = new Set();
for (const t of glossary) {
  if (!t.id || seenGloss.has(t.id)) fail(`Duplicate or missing glossary id: ${t.id}`);
  seenGloss.add(t.id);
  if (!t.ar?.trim() || !t.translitRu?.trim() || !t.ru?.trim()) {
    fail(`Glossary term ${t.id} missing ar, translitRu, or ru`);
  }
}

// 5. Tunisian-specific factual invariants
const byId = Object.fromEntries(questions.map((q) => [q.id, q]));
if (byId.v01?.options[byId.v01.correctIndex]?.ar.includes('110')) {
  ok('Invariant: Autoroute dry speed limit is 110 km/h');
} else {
  fail('Invariant FAILED: Autoroute dry speed limit must be 110 km/h');
}
if (byId.v02?.options[byId.v02.correctIndex]?.ar.includes('90')) {
  ok('Invariant: Autoroute rain speed limit is 90 km/h');
} else {
  fail('Invariant FAILED: Autoroute rain speed limit must be 90 km/h');
}
if (byId.v06?.options[byId.v06.correctIndex]?.ar.includes('80')) {
  ok('Invariant: Probation driver max speed is 80 km/h');
} else {
  fail('Invariant FAILED: Probation max speed must be 80 km/h');
}
if (byId.l01?.options[byId.l01.correctIndex]?.ar.includes('25')) {
  ok('Invariant: Tunisia points license starts at 25 points');
} else {
  fail('Invariant FAILED: Initial points balance must be 25');
}
if (byId.l04?.options[byId.l04.correctIndex]?.ar.includes('0.3')) {
  ok('Invariant: Regular driver BAC limit is 0.3 g/l');
} else {
  fail('Invariant FAILED: Regular driver BAC limit must be 0.3 g/l');
}
if (byId.l05?.options[byId.l05.correctIndex]?.ar.includes('0.0')) {
  ok('Invariant: Probation/commercial BAC limit is 0.0 g/l');
} else {
  fail('Invariant FAILED: Probation BAC limit must be 0.0 g/l');
}

console.log('');
if (errors.length > 0) {
  console.error(`FAILED with ${errors.length} error(s).`);
  process.exit(1);
}
console.log('ALL CHECKS PASSED!');
