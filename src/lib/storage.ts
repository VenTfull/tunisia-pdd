import { CategoryId, ExamAttempt, TranslationMode, UserProgress } from '../types';
import { cloudStorageGet, cloudStorageSet } from './telegram';

const STORAGE_KEY = 'tunisia_pdd_progress_v1';
const CLOUD_PREFIX = 'pdd_state';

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
    dailyGoal: 15,
    translationMode: 'toggle',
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
    dailyGoal: typeof obj.dailyGoal === 'number' && obj.dailyGoal > 0 ? obj.dailyGoal : 15,
    translationMode: obj.translationMode === 'always' ? 'always' : 'toggle',
  };
}

export function loadLocalProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    return normalizeProgress(JSON.parse(raw));
  } catch {
    return createEmptyProgress();
  }
}

export async function hydrateProgressFromCloud(): Promise<UserProgress | null> {
  try {
    const raw = await cloudStorageGet(CLOUD_PREFIX);
    if (!raw) return null;
    const cloud = normalizeProgress(JSON.parse(raw));
    const local = loadLocalProgress();
    const cloudScore = Object.keys(cloud.answeredIds).length + cloud.examHistory.length * 5;
    const localScore = Object.keys(local.answeredIds).length + local.examHistory.length * 5;
    if (cloudScore >= localScore) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cloud));
      return cloud;
    }
    return local;
  } catch {
    return null;
  }
}

let cloudSaveTimer: number | null = null;

export function saveProgress(progress: UserProgress): void {
  const serialized = JSON.stringify(progress);
  try {
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore quota error
  }
  if (cloudSaveTimer !== null) {
    window.clearTimeout(cloudSaveTimer);
  }
  cloudSaveTimer = window.setTimeout(() => {
    void cloudStorageSet(CLOUD_PREFIX, serialized);
  }, 600);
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

  const prevCat = progress.categoryStats[categoryId] ?? { answered: 0, correct: 0 };
  const updated: UserProgress = touchStreakAndToday(
    {
      ...progress,
      answeredIds: {
        ...progress.answeredIds,
        [questionId]: isCorrect,
      },
      mistakeIds: [...nextMistakes],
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

  for (const r of questionResults) {
    nextAnswered[r.id] = r.isCorrect;
    if (!r.isCorrect) {
      nextMistakes.add(r.id);
    }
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
      categoryStats: nextCatStats,
      examHistory: [attempt, ...progress.examHistory].slice(0, 25),
    },
    questionResults.length
  );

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

export function computeReadinessPercent(progress: UserProgress, totalQuestions: number): number {
  if (totalQuestions === 0) return 0;
  const entries = Object.values(progress.answeredIds);
  const correctCount = entries.filter(Boolean).length;
  const coverageRatio = Math.min(1, entries.length / totalQuestions);
  const accuracyRatio = entries.length > 0 ? correctCount / entries.length : 0;
  const weighted = coverageRatio * 0.45 + accuracyRatio * 0.55;
  return Math.round(weighted * 100);
}
