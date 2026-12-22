import { CategoryId, ExamAttempt, SrsTuple, TranslationMode, UserProgress } from '../types';
import { cloudStorageGet, cloudStorageSet } from './telegram';

const STORAGE_KEY_V2 = 'tunisia_pdd_progress_v2';
const STORAGE_KEY_V1 = 'tunisia_pdd_progress_v1';
const CLOUD_PREFIX = 'pdd_state_v2';

// Leitner SRS intervals in plan days for boxes 0..5
const SRS_INTERVALS = [0, 1, 3, 7, 14, 25];

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayIso(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createEmptyProgress(): UserProgress {
  return {
    answeredIds: {},
    mistakeIds: [],
    bookmarkIds: [],
    categoryStats: {},
    examHistory: [],
    learnedGlossaryIds: [],
    streakDays: 0,
    lastStudyDate: '',
    todayCount: 0,
    dailyGoal: 20,
    translationMode: 'toggle',
    srs: {},
    seenCounter: 0,
    currentPlanDay: 1,
    completedPlanDays: {},
  };
}

function normalizeProgress(raw: unknown): UserProgress {
  const base = createEmptyProgress();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<UserProgress>;
  const today = getTodayIso();
  return {
    answeredIds: obj.answeredIds && typeof obj.answeredIds === 'object' ? obj.answeredIds : {},
    mistakeIds: Array.isArray(obj.mistakeIds) ? [...new Set(obj.mistakeIds)] : [],
    bookmarkIds: Array.isArray(obj.bookmarkIds) ? [...new Set(obj.bookmarkIds)] : [],
    categoryStats:
      obj.categoryStats && typeof obj.categoryStats === 'object' ? obj.categoryStats : {},
    examHistory: Array.isArray(obj.examHistory) ? obj.examHistory.slice(0, 30) : [],
    learnedGlossaryIds: Array.isArray(obj.learnedGlossaryIds)
      ? [...new Set(obj.learnedGlossaryIds)]
      : [],
    streakDays: typeof obj.streakDays === 'number' ? obj.streakDays : 0,
    lastStudyDate: typeof obj.lastStudyDate === 'string' ? obj.lastStudyDate : '',
    todayCount:
      obj.lastStudyDate === today && typeof obj.todayCount === 'number' ? obj.todayCount : 0,
    dailyGoal: typeof obj.dailyGoal === 'number' && obj.dailyGoal > 0 ? obj.dailyGoal : 20,
    translationMode: obj.translationMode === 'always' ? 'always' : 'toggle',
    srs: obj.srs && typeof obj.srs === 'object' ? obj.srs : {},
    seenCounter: typeof obj.seenCounter === 'number' ? obj.seenCounter : 0,
    currentPlanDay:
      typeof obj.currentPlanDay === 'number' && obj.currentPlanDay >= 1 && obj.currentPlanDay <= 60
        ? obj.currentPlanDay
        : 1,
    completedPlanDays:
      obj.completedPlanDays && typeof obj.completedPlanDays === 'object'
        ? obj.completedPlanDays
        : {},
  };
}

export function loadLocalProgress(): UserProgress {
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) return normalizeProgress(JSON.parse(rawV2));

    // Gentle migration from v1 (keeps streak, daily count, bookmarks, translation preference)
    const rawV1 = localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      const old = JSON.parse(rawV1) as Partial<UserProgress>;
      const migrated = normalizeProgress({
        streakDays: old.streakDays,
        lastStudyDate: old.lastStudyDate,
        todayCount: old.todayCount,
        translationMode: old.translationMode,
        learnedGlossaryIds: old.learnedGlossaryIds,
      });
      localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(migrated));
      return migrated;
    }
    return createEmptyProgress();
  } catch {
    return createEmptyProgress();
  }
}

let localRevision = 0;

export async function hydrateProgressFromCloud(): Promise<UserProgress | null> {
  try {
    const revision = localRevision;
    const raw = await cloudStorageGet(CLOUD_PREFIX);
    if (!raw || revision !== localRevision) return null;
    const cloud = normalizeProgress(JSON.parse(raw));
    const local = loadLocalProgress();
    const cloudScore =
      Object.keys(cloud.completedPlanDays).length * 20 +
      Object.keys(cloud.srs).length +
      cloud.examHistory.length * 10;
    const localScore =
      Object.keys(local.completedPlanDays).length * 20 +
      Object.keys(local.srs).length +
      local.examHistory.length * 10;
    if (cloudScore >= localScore) {
      localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(cloud));
      return cloud;
    }
    return local;
  } catch {
    return null;
  }
}

let cloudSaveTimer: number | null = null;

export function saveProgress(progress: UserProgress, requireLocalSave = false): void {
  const serialized = JSON.stringify(progress);
  try {
    localStorage.setItem(STORAGE_KEY_V2, serialized);
  } catch {
    if (requireLocalSave) throw new Error('Не удалось сохранить копию. Проверьте свободное место и доступ к хранилищу.');
  }
  localRevision++;
  if (typeof window === 'undefined') return;
  if (cloudSaveTimer !== null) {
    window.clearTimeout(cloudSaveTimer);
  }
  cloudSaveTimer = window.setTimeout(() => {
    void cloudStorageSet(CLOUD_PREFIX, serialized);
  }, 600);
}

export function getDueSrsQuestionIds(progress: UserProgress): string[] {
  return Object.entries(progress.srs)
    .filter(([, [box, dueDay]]) => box >= 1 && box < 5 && dueDay <= progress.currentPlanDay)
    .sort(([, a], [, b]) => a[1] - b[1] || a[0] - b[0])
    .map(([id]) => id);
}

export function exportProgressJson(progress: UserProgress): string {
  return JSON.stringify(progress);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isDate(value: unknown): boolean {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
}

function validEntries(value: unknown, check: (entry: unknown, key: string) => boolean): boolean {
  return isRecord(value) && Object.entries(value).every(([key, entry]) => check(entry, key));
}

// Validate before normalizing so a broken backup cannot silently reset saved progress.
function isProgressBackup(data: unknown): boolean {
  if (!isRecord(data)) return false;
  const isScore = (item: Record<string, unknown>) =>
    isCount(item.score) && isCount(item.total) && item.total > 0 && item.score <= item.total;

  return [data.mistakeIds, data.bookmarkIds, data.learnedGlossaryIds].every(
    ids => Array.isArray(ids) && ids.every(id => typeof id === 'string' && id.length > 0)
  ) &&
    validEntries(data.answeredIds, answer => typeof answer === 'boolean') &&
    validEntries(data.categoryStats, stat => isRecord(stat) && isCount(stat.answered) &&
      isCount(stat.correct) && stat.correct <= stat.answered) &&
    Array.isArray(data.examHistory) && data.examHistory.every(exam =>
      isRecord(exam) && typeof exam.id === 'string' && isDate(exam.date) && isScore(exam) &&
      typeof exam.passed === 'boolean' && isCount(exam.durationSec) &&
      validEntries(exam.categoryBreakdown, stat => isRecord(stat) && isCount(stat.right) &&
        isCount(stat.total) && stat.right <= stat.total)
    ) &&
    [data.streakDays, data.todayCount, data.seenCounter].every(isCount) &&
    (data.lastStudyDate === '' || isDate(data.lastStudyDate)) &&
    isCount(data.dailyGoal) && data.dailyGoal > 0 &&
    (data.translationMode === 'toggle' || data.translationMode === 'always') &&
    validEntries(data.srs, tuple => Array.isArray(tuple) && tuple.length === 4 &&
      tuple.every(isCount) && tuple[0] <= 5) &&
    isCount(data.currentPlanDay) && data.currentPlanDay >= 1 && data.currentPlanDay <= 60 &&
    validEntries(data.completedPlanDays, (day, key) =>
      /^([1-9]|[1-5]\d|60)$/.test(key) && isRecord(day) && isScore(day) && isDate(day.completedAt)
    );
}

export function importProgressJson(rawJson: string): UserProgress {
  let data: unknown;
  try {
    data = JSON.parse(rawJson);
  } catch {
    throw new Error('Некорректный JSON. Выберите файл резервной копии.');
  }
  if (!isProgressBackup(data)) {
    throw new Error('В файле нет корректной резервной копии прогресса ПДД Туниса.');
  }
  const progress = normalizeProgress(data);
  saveProgress(progress, true);
  return progress;
}

function touchStreakAndToday(progress: UserProgress, addCount: number): UserProgress {
  const today = getTodayIso();
  const yesterday = getYesterdayIso();
  let streakDays = progress.streakDays;
  let todayCount = progress.todayCount;

  if (progress.lastStudyDate === today) {
    todayCount += addCount;
  } else if (progress.lastStudyDate === yesterday) {
    streakDays = Math.max(1, streakDays + 1);
    todayCount = addCount;
  } else {
    streakDays = 1;
    todayCount = addCount;
  }

  return {
    ...progress,
    streakDays,
    todayCount,
    lastStudyDate: today,
  };
}

function advanceSrsTuple(
  prev: SrsTuple | undefined,
  isCorrect: boolean,
  planDay: number,
  nextSeq: number
): SrsTuple {
  const oldBox = prev?.[0] ?? 0;
  const oldStreak = prev?.[2] ?? 0;
  if (isCorrect) {
    const newBox = Math.min(5, oldBox + 1);
    return [newBox, planDay + SRS_INTERVALS[newBox], oldStreak + 1, nextSeq];
  }
  return [1, planDay + 1, 0, nextSeq];
}

export function recordPracticeAnswer(
  progress: UserProgress,
  questionId: string,
  categoryId: CategoryId,
  isCorrect: boolean,
  removeMistakeOnSuccess: boolean
): UserProgress {
  const nextMistakes = new Set(progress.mistakeIds);
  if (!isCorrect) {
    nextMistakes.add(questionId);
  } else if (removeMistakeOnSuccess) {
    nextMistakes.delete(questionId);
  }

  const nextSeq = progress.seenCounter + 1;
  const nextSrsTuple = advanceSrsTuple(
    progress.srs[questionId],
    isCorrect,
    progress.currentPlanDay,
    nextSeq
  );

  const prevCat = progress.categoryStats[categoryId] ?? { answered: 0, correct: 0 };
  const updated: UserProgress = touchStreakAndToday(
    {
      ...progress,
      answeredIds: {
        ...progress.answeredIds,
        [questionId]: isCorrect,
      },
      mistakeIds: [...nextMistakes],
      srs: {
        ...progress.srs,
        [questionId]: nextSrsTuple,
      },
      seenCounter: nextSeq,
      categoryStats: {
        ...progress.categoryStats,
        [categoryId]: {
          answered: prevCat.answered + 1,
          correct: prevCat.correct + (isCorrect ? 1 : 0),
        },
      },
    },
    1
  );

  saveProgress(updated);
  return updated;
}

export function recordExamResult(
  progress: UserProgress,
  attempt: ExamAttempt,
  questionResults: Array<{ id: string; category: CategoryId; isCorrect: boolean }>
): UserProgress {
  const nextAnswered = { ...progress.answeredIds };
  const nextMistakes = new Set(progress.mistakeIds);
  const nextCatStats = { ...progress.categoryStats };
  const nextSrs = { ...progress.srs };
  let seq = progress.seenCounter;

  for (const r of questionResults) {
    seq += 1;
    nextAnswered[r.id] = r.isCorrect;
    if (!r.isCorrect) {
      nextMistakes.add(r.id);
    } else {
      nextMistakes.delete(r.id);
    }
    nextSrs[r.id] = advanceSrsTuple(nextSrs[r.id], r.isCorrect, progress.currentPlanDay, seq);
    const prev = nextCatStats[r.category] ?? { answered: 0, correct: 0 };
    nextCatStats[r.category] = {
      answered: prev.answered + 1,
      correct: prev.correct + (r.isCorrect ? 1 : 0),
    };
  }

  const updated = touchStreakAndToday(
    {
      ...progress,
      answeredIds: nextAnswered,
      mistakeIds: [...nextMistakes],
      srs: nextSrs,
      seenCounter: seq,
      categoryStats: nextCatStats,
      examHistory: [attempt, ...progress.examHistory].slice(0, 25),
    },
    questionResults.length
  );

  saveProgress(updated);
  return updated;
}

export function markPlanDayCompleted(
  progress: UserProgress,
  dayNumber: number,
  score: number,
  total: number
): UserProgress {
  const nextCompleted = {
    ...progress.completedPlanDays,
    [dayNumber]: {
      score,
      total,
      completedAt: new Date().toISOString(),
    },
  };
  let nextDay = progress.currentPlanDay;
  if (dayNumber >= nextDay && dayNumber < 60) {
    nextDay = dayNumber + 1;
  }
  const updated: UserProgress = {
    ...progress,
    completedPlanDays: nextCompleted,
    currentPlanDay: nextDay,
  };
  saveProgress(updated);
  return updated;
}

export function toggleBookmark(progress: UserProgress, questionId: string): UserProgress {
  const set = new Set(progress.bookmarkIds);
  if (set.has(questionId)) set.delete(questionId);
  else set.add(questionId);
  const updated = { ...progress, bookmarkIds: [...set] };
  saveProgress(updated);
  return updated;
}

export function setTranslationMode(progress: UserProgress, mode: TranslationMode): UserProgress {
  const updated = { ...progress, translationMode: mode };
  saveProgress(updated);
  return updated;
}

export function setGlossaryLearned(
  progress: UserProgress,
  termId: string,
  learned: boolean
): UserProgress {
  const set = new Set(progress.learnedGlossaryIds);
  if (learned) set.add(termId);
  else set.delete(termId);
  const updated = { ...progress, learnedGlossaryIds: [...set] };
  saveProgress(updated);
  return updated;
}

export function resetAllProgress(): UserProgress {
  const empty = createEmptyProgress();
  saveProgress(empty);
  return empty;
}

export function getSrsBreakdown(
  progress: UserProgress,
  totalQuestions: number
): { unseen: number; learning: number; retained: number } {
  let learning = 0;
  let retained = 0;
  for (const tuple of Object.values(progress.srs)) {
    const box = tuple[0];
    if (box >= 3) retained += 1;
    else if (box >= 1) learning += 1;
  }
  const unseen = Math.max(0, totalQuestions - learning - retained);
  return { unseen, learning, retained };
}

export function computeReadinessPercent(progress: UserProgress, totalQuestions: number): number {
  if (totalQuestions === 0) return 0;
  const { learning, retained } = getSrsBreakdown(progress, totalQuestions);
  const masteryScore = (learning * 0.45 + retained * 1.0) / totalQuestions;
  return Math.min(100, Math.round(masteryScore * 100));
}
