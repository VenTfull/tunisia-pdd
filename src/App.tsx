import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, BookOpenCheck, BookText, Home } from 'lucide-react';
import { CheatSheetView } from './components/CheatSheetView';
import { GlossaryView } from './components/GlossaryView';
import { HomeView } from './components/HomeView';
import { QuizView } from './components/QuizView';
import { StatsView } from './components/StatsView';
import { QUESTIONS } from './data/questions';
import {
  hydrateProgressFromCloud,
  loadLocalProgress,
  recordExamResult,
  recordPracticeAnswer,
  resetAllProgress,
  setGlossaryLearned,
  setTranslationMode,
  toggleBookmark,
} from './lib/storage';
import {
  getTelegramUserFirstName,
  hapticImpact,
  initTelegramApp,
  syncTelegramBackButton,
} from './lib/telegram';
import { AppScreen, CategoryId, ExamAttempt, Question, QuizMode, UserProgress } from './types';

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildExamQuestions(all: Question[], progress: UserProgress, count = 30): Question[] {
  // Stratified selection across all 7 categories, preferring mistakes & unseen questions
  const byCat = new Map<CategoryId, Question[]>();
  for (const q of all) {
    const list = byCat.get(q.category) ?? [];
    list.push(q);
    byCat.set(q.category, list);
  }

  const priorityScore = (q: Question): number => {
    if (progress.mistakeIds.includes(q.id)) return 3;
    if (!(q.id in progress.answeredIds)) return 2;
    return 1;
  };

  const selected: Question[] = [];
  const usedIds = new Set<string>();

  for (const [, list] of byCat) {
    const weighted = shuffle(list).sort((a, b) => priorityScore(b) - priorityScore(a));
    for (const q of weighted.slice(0, 4)) {
      if (selected.length < count) {
        selected.push(q);
        usedIds.add(q.id);
      }
    }
  }

  if (selected.length < count) {
    const rest = shuffle(all.filter((q) => !usedIds.has(q.id))).sort(
      (a, b) => priorityScore(b) - priorityScore(a)
    );
    selected.push(...rest.slice(0, count - selected.length));
  }

  return shuffle(selected).slice(0, count);
}

export const App: React.FC = () => {
  const [screen, setScreen] = useState<AppScreen>({ name: 'home' });
  const [quizPool, setQuizPool] = useState<Question[]>([]);
  const [progress, setProgress] = useState<UserProgress>(() => loadLocalProgress());
  const [userFirstName, setUserFirstName] = useState<string | null>(null);

  useEffect(() => {
    initTelegramApp();
    setUserFirstName(getTelegramUserFirstName());
    void hydrateProgressFromCloud().then((cloud) => {
      if (cloud) setProgress(cloud);
    });
  }, []);

  const goHome = useCallback(() => {
    hapticImpact('light');
    setScreen({ name: 'home' });
  }, []);

  useEffect(() => {
    syncTelegramBackButton(screen.name !== 'home', goHome);
  }, [screen.name, goHome]);

  const questionsByCategory = useMemo(() => {
    const map = {} as Record<CategoryId, number>;
    for (const q of QUESTIONS) {
      map[q.category] = (map[q.category] ?? 0) + 1;
    }
    return map;
  }, []);

  const launchQuiz = (mode: QuizMode) => {
    hapticImpact('medium');
    let pool: Question[] = [];
    if (mode.type === 'exam') {
      pool = buildExamQuestions(QUESTIONS, progress, 30);
    } else if (mode.type === 'practice') {
      pool = mode.categoryId
        ? QUESTIONS.filter((q) => q.category === mode.categoryId)
        : shuffle(QUESTIONS);
    } else if (mode.type === 'mistakes') {
      pool = QUESTIONS.filter((q) => progress.mistakeIds.includes(q.id));
    } else if (mode.type === 'bookmarks') {
      pool = QUESTIONS.filter((q) => progress.bookmarkIds.includes(q.id));
    }
    setQuizPool(pool);
    setScreen({ name: 'quiz', mode });
  };

  const handlePracticeAnswer = useCallback(
    (
      questionId: string,
      categoryId: CategoryId,
      isCorrect: boolean,
      removeMistakeOnSuccess: boolean
    ) => {
      setProgress((prev) =>
        recordPracticeAnswer(prev, questionId, categoryId, isCorrect, removeMistakeOnSuccess)
      );
    },
    []
  );

  const handleExamComplete = useCallback(
    (
      attempt: ExamAttempt,
      results: Array<{ id: string; category: CategoryId; isCorrect: boolean }>
    ) => {
      setProgress((prev) => recordExamResult(prev, attempt, results));
    },
    []
  );

  const handleToggleBookmark = useCallback((questionId: string) => {
    hapticImpact('light');
    setProgress((prev) => toggleBookmark(prev, questionId));
  }, []);

  const handleChangeTranslationMode = useCallback((mode: 'toggle' | 'always') => {
    setProgress((prev) => setTranslationMode(prev, mode));
  }, []);

  const handleSetGlossaryLearned = useCallback((termId: string, learned: boolean) => {
    setProgress((prev) => setGlossaryLearned(prev, termId, learned));
  }, []);

  const handleResetProgress = useCallback(() => {
    setProgress(resetAllProgress());
  }, []);

  const navItems: Array<{
    screen: Extract<AppScreen, { name: 'home' | 'glossary' | 'cheatsheets' | 'stats' }>;
    label: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { screen: { name: 'home' }, label: 'Главная', icon: Home },
    { screen: { name: 'glossary' }, label: 'Словарь', icon: BookText },
    { screen: { name: 'cheatsheets' }, label: 'Шпаргалки', icon: BookOpenCheck },
    { screen: { name: 'stats' }, label: 'Прогресс', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <main className="mx-auto max-w-md px-3.5 safe-top">
        {screen.name === 'home' && (
          <HomeView
            totalQuestions={QUESTIONS.length}
            questionsByCategory={questionsByCategory}
            progress={progress}
            userFirstName={userFirstName}
            onStartExam={(timed) => launchQuiz({ type: 'exam', timed })}
            onStartCategory={(categoryId) => launchQuiz({ type: 'practice', categoryId })}
            onStartMistakes={() => launchQuiz({ type: 'mistakes' })}
            onStartBookmarks={() => launchQuiz({ type: 'bookmarks' })}
          />
        )}

        {screen.name === 'quiz' && (
          <QuizView
            mode={screen.mode}
            questions={quizPool}
            bookmarkIds={progress.bookmarkIds}
            translationMode={progress.translationMode}
            onChangeTranslationMode={handleChangeTranslationMode}
            onToggleBookmark={handleToggleBookmark}
            onPracticeAnswer={handlePracticeAnswer}
            onExamComplete={handleExamComplete}
            onExit={goHome}
          />
        )}

        {screen.name === 'glossary' && (
          <GlossaryView
            learnedIds={progress.learnedGlossaryIds}
            onSetLearned={handleSetGlossaryLearned}
          />
        )}

        {screen.name === 'cheatsheets' && <CheatSheetView />}

        {screen.name === 'stats' && (
          <StatsView
            totalQuestions={QUESTIONS.length}
            progress={progress}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      {/* Bottom Tab Bar (hidden inside active quiz for max focus) */}
      {screen.name !== 'quiz' && (
        <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-slate-800/90 bg-slate-950/92 backdrop-blur-lg safe-nav-bottom">
          <div className="mx-auto max-w-md grid grid-cols-4 px-2 pt-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = screen.name === item.screen.name;
              return (
                <button
                  key={item.screen.name}
                  type="button"
                  onClick={() => {
                    hapticImpact('light');
                    setScreen(item.screen);
                  }}
                  className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition cursor-pointer ${
                    active ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-semibold">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
};
