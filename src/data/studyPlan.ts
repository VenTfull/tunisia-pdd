import { CATEGORIES } from './categories';
import { PlanDaySpec, Question, UserProgress } from '../types';

export const PACK_LABELS: Record<number, string> = {
  1: 'Скорость 50/90/110, дождь и дистанция',
  2: 'Полосы, трасса Autoroute и аквапланирование',
  3: 'Тоннели, трамвай, ЖД и спуски',
  4: 'Огни/ветер + базовый приоритет',
  5: 'Помеха справа, STOP, кольцо и пешеходы',
  6: 'Регулировщик, светофор, спецтранспорт',
  7: 'Трамвай/автобус + знаки опасности',
  8: 'Запрещающие знаки и знаки отмены',
  9: 'Предписания, указатели и разметка',
  10: 'Бордюры + баллы (25) и алкоголь (0.3)',
  11: 'Штрафы 20/40/60 DT, проступки и телефон',
  12: 'Возврат баллов + базовые правила обгона',
  13: 'Запреты обгона, ЖД, ночь и 3 полосы',
  14: 'Возврат в ряд + категория B, груз и ТО',
  15: 'Документы, усталость, дети и посадка',
  16: 'Стоянка/остановка, жёлтые бордюры, 1–15/16–31',
  17: 'Уклоны, гидранты + PAS, 190/197/198 и Constat',
  18: 'Шлем, вода, ожоги, PLS и пожар',
  19: 'Фары 30/100/150 м, шины 1.6 мм, ABS и эко',
  20: 'Уход за авто + опасные грузы (ADR)',
};

export const STUDY_PHASES: Array<{ id: 1 | 2 | 3 | 4; label: string; range: string; goal: string }> = [
  { id: 1, label: 'Фаза 1', range: 'Дни 1–24', goal: 'Подборки 1–12: скорость, перекрёстки, знаки, штрафы' },
  { id: 2, label: 'Фаза 2', range: 'Дни 25–40', goal: 'Подборки 13–20: обгон, груз/ТО, парковка, ДТП и ADR' },
  { id: 3, label: 'Фаза 3', range: 'Дни 41–50', goal: 'Интервальный повтор SRS и слепой арабский рефлекс' },
  { id: 4, label: 'Фаза 4', range: 'Дни 51–60', goal: 'Контрольные экзамены ATTT (30 вопр., цель ≥ 25–26)' },
];

function buildPlanDays(): PlanDaySpec[] {
  const days: PlanDaySpec[] = [];

  // 5 spiral blocks of 8 days = 40 days covering Packs 1..20 (300 questions)
  for (let b = 0; b < 5; b++) {
    const p1 = 4 * b + 1;
    const p2 = 4 * b + 2;
    const p3 = 4 * b + 3;
    const p4 = 4 * b + 4;
    const phaseOf = (d: number): 1 | 2 => (d <= 24 ? 1 : 2);

    const d1 = 8 * b + 1;
    days.push({
      day: d1,
      phase: phaseOf(d1),
      kind: 'learn_pack',
      titleRu: `Подборка №${p1}: Изучение`,
      subtitleRu: `${PACK_LABELS[p1]} (15 новых + дожим ошибок)`,
      durationMin: '15–20 мин',
      pack: p1,
      count: 15,
      hideRuUntilAnswer: false,
      retryMistakesLoop: true,
    });

    const d2 = 8 * b + 2;
    days.push({
      day: d2,
      phase: phaseOf(d2),
      kind: 'consolidate_pack',
      titleRu: `Тест закрепления №${p1}`,
      subtitleRu: p1 > 1 ? `15 вопр. из №${p1} + 5 старых (нужно ≥ 85%)` : `Проверка Подборки №${p1} без подсказок (≥ 85%)`,
      durationMin: '15 мин',
      pack: p1,
      reviewPacks: p1 > 1 ? Array.from({ length: p1 - 1 }, (_, i) => i + 1) : [],
      count: p1 > 1 ? 20 : 15,
      passRatio: 0.85,
      hideRuUntilAnswer: true,
      retryMistakesLoop: false,
    });

    const d3 = 8 * b + 3;
    days.push({
      day: d3,
      phase: phaseOf(d3),
      kind: 'learn_pack',
      titleRu: `Подборка №${p2}: Изучение`,
      subtitleRu: `${PACK_LABELS[p2]} (15 новых + дожим ошибок)`,
      durationMin: '15–20 мин',
      pack: p2,
      count: 15,
      hideRuUntilAnswer: false,
      retryMistakesLoop: true,
    });

    const d4 = 8 * b + 4;
    days.push({
      day: d4,
      phase: phaseOf(d4),
      kind: 'consolidate_pack',
      titleRu: `Тест закрепления №${p2}`,
      subtitleRu: `15 вопр. из №${p2} + 5 прошлых (нужно ≥ 85%)`,
      durationMin: '15–20 мин',
      pack: p2,
      reviewPacks: Array.from({ length: p2 - 1 }, (_, i) => i + 1),
      count: 20,
      passRatio: 0.85,
      hideRuUntilAnswer: true,
      retryMistakesLoop: false,
    });

    const d5 = 8 * b + 5;
    days.push({
      day: d5,
      phase: phaseOf(d5),
      kind: 'learn_pack',
      titleRu: `Подборка №${p3}: Изучение`,
      subtitleRu: `${PACK_LABELS[p3]} (15 новых + дожим ошибок)`,
      durationMin: '15–20 мин',
      pack: p3,
      count: 15,
      hideRuUntilAnswer: false,
      retryMistakesLoop: true,
    });

    const d6 = 8 * b + 6;
    days.push({
      day: d6,
      phase: phaseOf(d6),
      kind: 'consolidate_pack',
      titleRu: `Тест закрепления №${p3}`,
      subtitleRu: `15 вопр. из №${p3} + 5 прошлых (нужно ≥ 85%)`,
      durationMin: '15–20 мин',
      pack: p3,
      reviewPacks: Array.from({ length: p3 - 1 }, (_, i) => i + 1),
      count: 20,
      passRatio: 0.85,
      hideRuUntilAnswer: true,
      retryMistakesLoop: false,
    });

    const d7 = 8 * b + 7;
    days.push({
      day: d7,
      phase: phaseOf(d7),
      kind: 'learn_and_check',
      titleRu: `Подборка №${p4} + экспресс-чек`,
      subtitleRu: `${PACK_LABELS[p4]} (15 новых + 5 на повтор)`,
      durationMin: '20–25 мин',
      pack: p4,
      reviewPacks: Array.from({ length: p4 - 1 }, (_, i) => i + 1),
      count: 20,
      hideRuUntilAnswer: false,
      retryMistakesLoop: true,
    });

    const d8 = 8 * b + 8;
    days.push({
      day: d8,
      phase: phaseOf(d8),
      kind: 'spiral_mix',
      titleRu: `Спиральный Микс (№1–${p4})`,
      subtitleRu: `Проверка памяти: блок №${p1}–${p4} + старые темы (≥ 84%)`,
      durationMin: '20–25 мин',
      packsUpTo: p4,
      count: 25,
      passRatio: 0.84,
      hideRuUntilAnswer: true,
      retryMistakesLoop: false,
    });
  }

  // Phase 3 (Days 41–50): SRS & Blind Arabic Reflex
  for (let d = 41; d <= 50; d++) {
    const isSrs = d % 2 === 1;
    days.push({
      day: d,
      phase: 3,
      kind: isSrs ? 'srs_review' : 'arabic_reflex',
      titleRu: isSrs ? `SRS-повтор #${Math.ceil((d - 40) / 2)}` : `Арабский рефлекс #${(d - 40) / 2}`,
      subtitleRu: isSrs
        ? 'Интервальный повтор по кривой забывания (≥ 85%)'
        : 'Слепой микс без подсказок до ответа (≥ 85%)',
      durationMin: '20 мин',
      count: isSrs ? 25 : 24,
      passRatio: 0.85,
      hideRuUntilAnswer: true,
      retryMistakesLoop: false,
    });
  }

  // Phase 4 (Days 51–60): ATTT Exam Sprint
  for (let d = 51; d <= 59; d++) {
    const isExam = d % 2 === 1;
    days.push({
      day: d,
      phase: 4,
      kind: isExam ? 'plan_exam' : 'weak_drill',
      titleRu: isExam
        ? `Экзамен ATTT #${Math.ceil((d - 50) / 2)}`
        : `Дожим слабых мест #${(d - 50) / 2}`,
      subtitleRu: isExam
        ? '30 вопр. строго по 10 осям • таймер 30с • цель ≥ 25/30'
        : '20 самых сложных вопросов и ошибок (≥ 85%)',
      durationMin: isExam ? '20–25 мин' : '15 мин',
      count: isExam ? 30 : 20,
      passScore: isExam ? 25 : undefined,
      passRatio: isExam ? undefined : 0.85,
      hideRuUntilAnswer: true,
      retryMistakesLoop: false,
    });
  }

  days.push({
    day: 60,
    phase: 4,
    kind: 'final_exam',
    titleRu: 'Финальный экзамен ATTT',
    subtitleRu: 'Генеральная репетиция • 30 вопр. • цель ≥ 26/30',
    durationMin: '25 мин',
    count: 30,
    passScore: 26,
    hideRuUntilAnswer: true,
    retryMistakesLoop: false,
  });

  return days;
}

export const PLAN_DAYS: PlanDaySpec[] = buildPlanDays();

export function getPlanDaySpec(dayNumber: number): PlanDaySpec {
  return PLAN_DAYS.find((d) => d.day === dayNumber) ?? PLAN_DAYS[0];
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function srsUrgency(q: Question, progress: UserProgress, activeDay: number): number {
  const tuple = progress.srs[q.id];
  const isMistake = progress.mistakeIds.includes(q.id);
  if (isMistake) return 10000 - (tuple?.[3] ?? 0);
  if (!tuple) return 6000; // Unseen
  const [box, dueDay, , lastSeenSeq] = tuple;
  const dueBonus = dueDay <= activeDay ? 4000 : 0;
  const lowBoxBonus = (6 - box) * 400;
  const ageBonus = Math.max(0, 1000 - lastSeenSeq);
  return dueBonus + lowBoxBonus + ageBonus;
}

/**
 * Official 10-axis ATTT exam blueprint: 7+4+4+3+3+2+2+2+2+1 = 30 questions.
 * Prioritizes mistakes, unseen questions, and oldest-seen items so exams stay fresh.
 */
export function buildOfficialExamQuestions(
  all: Question[],
  progress: UserProgress
): Question[] {
  const selected: Question[] = [];
  const used = new Set<string>();

  for (const cat of CATEGORIES) {
    const pool = shuffle(all.filter((q) => q.category === cat.id)).sort((a, b) => {
      const seqA = progress.srs[a.id]?.[3] ?? -1;
      const seqB = progress.srs[b.id]?.[3] ?? -1;
      const misA = progress.mistakeIds.includes(a.id) ? 1 : 0;
      const misB = progress.mistakeIds.includes(b.id) ? 1 : 0;
      if (misA !== misB) return misB - misA;
      return seqA - seqB; // unseen (-1) and oldest first
    });

    for (const q of pool.slice(0, cat.examQuota)) {
      selected.push(q);
      used.add(q.id);
    }
  }

  // Fallback fill if ever short
  if (selected.length < 30) {
    const rest = shuffle(all.filter((q) => !used.has(q.id)));
    selected.push(...rest.slice(0, 30 - selected.length));
  }

  return shuffle(selected).slice(0, 30);
}

/**
 * Anti-repeat sorting for topic/general practice: unseen first, then mistakes, then oldest seen.
 */
export function sortQuestionsAntiRepeat(list: Question[], progress: UserProgress): Question[] {
  return [...list].sort((a, b) => {
    const aSeen = progress.srs[a.id]?.[3] ?? -1;
    const bSeen = progress.srs[b.id]?.[3] ?? -1;
    const aMis = progress.mistakeIds.includes(a.id) ? 1 : 0;
    const bMis = progress.mistakeIds.includes(b.id) ? 1 : 0;
    if (aMis !== bMis) return bMis - aMis;
    if (aSeen === -1 && bSeen !== -1) return -1;
    if (bSeen === -1 && aSeen !== -1) return 1;
    return aSeen - bSeen;
  });
}

export function buildPlanDayQuestions(
  spec: PlanDaySpec,
  all: Question[],
  progress: UserProgress
): Question[] {
  if (spec.kind === 'plan_exam' || spec.kind === 'final_exam') {
    return buildOfficialExamQuestions(all, progress);
  }

  if (spec.kind === 'learn_pack' && spec.pack) {
    return all.filter((q) => q.pack === spec.pack);
  }

  if ((spec.kind === 'consolidate_pack' || spec.kind === 'learn_and_check') && spec.pack) {
    const mainPack = shuffle(all.filter((q) => q.pack === spec.pack));
    const reviewIds = spec.reviewPacks ?? [];
    if (reviewIds.length === 0) return mainPack;
    const reviewPool = shuffle(all.filter((q) => reviewIds.includes(q.pack))).sort(
      (a, b) => srsUrgency(b, progress, spec.day) - srsUrgency(a, progress, spec.day)
    );
    const extras = reviewPool.slice(0, 5);
    return spec.kind === 'learn_and_check'
      ? [...mainPack, ...extras]
      : shuffle([...mainPack, ...extras]);
  }

  if (spec.kind === 'spiral_mix' && spec.packsUpTo) {
    const currentBlockStart = Math.max(1, spec.packsUpTo - 3);
    const currentPool = shuffle(
      all.filter((q) => q.pack >= currentBlockStart && q.pack <= spec.packsUpTo!)
    ).sort((a, b) => srsUrgency(b, progress, spec.day) - srsUrgency(a, progress, spec.day));
    const olderPool = shuffle(all.filter((q) => q.pack < currentBlockStart)).sort(
      (a, b) => srsUrgency(b, progress, spec.day) - srsUrgency(a, progress, spec.day)
    );

    const pickCurrent = olderPool.length > 0 ? Math.round(spec.count * 0.45) : spec.count;
    const pickOlder = spec.count - pickCurrent;
    const chosen = [
      ...currentPool.slice(0, pickCurrent),
      ...olderPool.slice(0, pickOlder),
    ];
    if (chosen.length < spec.count) {
      const used = new Set(chosen.map((q) => q.id));
      const fill = currentPool.filter((q) => !used.has(q.id));
      chosen.push(...fill.slice(0, spec.count - chosen.length));
    }
    return shuffle(chosen).slice(0, spec.count);
  }

  if (spec.kind === 'srs_review' || spec.kind === 'weak_drill') {
    return shuffle(all)
      .sort((a, b) => srsUrgency(b, progress, spec.day) - srsUrgency(a, progress, spec.day))
      .slice(0, spec.count);
  }

  // arabic_reflex: interleaved cross-category mix prioritizing oldest seen
  const byCat = new Map<string, Question[]>();
  for (const q of all) {
    const arr = byCat.get(q.category) ?? [];
    arr.push(q);
    byCat.set(q.category, arr);
  }
  const picked: Question[] = [];
  let round = 0;
  while (picked.length < spec.count && round < 5) {
    for (const cat of CATEGORIES) {
      if (picked.length >= spec.count) break;
      const list = (byCat.get(cat.id) ?? []).sort(
        (a, b) => (progress.srs[a.id]?.[3] ?? -1) - (progress.srs[b.id]?.[3] ?? -1)
      );
      if (list[round]) picked.push(list[round]);
    }
    round += 1;
  }
  return shuffle(picked).slice(0, spec.count);
}
