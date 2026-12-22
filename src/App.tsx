import { citedIds } from './data/references';
import { shuffleOptions } from './lib/shuffle';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, BookOpenCheck, BookText, CalendarCheck, Home } from 'lucide-react';
import { CheatSheetView } from './components/CheatSheetView';
import { GlossaryView } from './components/GlossaryView';
import { HomeView } from './components/HomeView';
import { PlanView } from './components/PlanView';
import { QuizView } from './components/QuizView';
import { StatsView } from './components/StatsView';
import { QUESTIONS } from './data/questions';
import {
  buildOfficialExamQuestions,
  buildPlanDayQuestions,
  getPlanDaySpec,
  sortQuestionsAntiRepeat,
} from './data/studyPlan';
import {
  getDueSrsQuestionIds,
  hydrateProgressFromCloud,
  importProgressJson,
  loadLocalProgress,
  markPlanDayCompleted,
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

const questionsById = new Map(QUESTIONS.map(q => [q.id, q]));

export const App: React.FC = () => {
  const [screen, setScreen] = useState<AppScreen>({ name: 'home' });
  const [quizPool, setQuizPool] = useState<Question[]>([]);
  const [quizSessionId, setQuizSessionId] = useState(0);
  const [progress, setProgress] = useState<UserProgress>(() => loadLocalProgress());
  const [userFirstName, setUserFirstName] = useState<string | null>(null);

  useEffect(() => {
    initTelegramApp();
    setUserFirstName(getTelegramUserFirstName());
    void hydrateProgressFromCloud().then((cloud) => {
      if (cloud) setProgress(cloud);
    });
  }, []);

  const goBackFromQuiz = useCallback(() => {
    hapticImpact('light');
    if (screen.name === 'quiz' && screen.mode.type === 'plan_day') {
      setScreen({ name: 'plan' });
    } else {
      setScreen({ name: 'home' });
    }
  }, [screen]);

  const goHome = useCallback(() => {
    hapticImpact('light');
    setScreen({ name: 'home' });
  }, []);

  useEffect(() => {
    // QuizView handles both back buttons, including the exam exit guard.
    if (screen.name === 'quiz') return;
    syncTelegramBackButton(screen.name !== 'home', goHome);
    return () => syncTelegramBackButton(false);
  }, [screen.name, goHome]);

  const dueQuestions = useMemo(() => {
    return getDueSrsQuestionIds(progress)
      .map(id => questionsById.get(id))
      .filter((q): q is Question => q !== undefined);
  }, [progress]);

  const questionsByCategory = useMemo(() => {
    const map = {} as Record<CategoryId, number>;
    for (const q of QUESTIONS) {
      map[q.category] = (map[q.category] ?? 0) + 1;
    }
    return map;
  }, []);

  const launchQuiz = useCallback(
    (mode: QuizMode) => {
      hapticImpact('medium');
      let pool: Question[] = [];
      if (mode.type === 'exam') {
        pool = buildOfficialExamQuestions(QUESTIONS, progress);
      } else if (mode.type === 'srs_due') {
        pool = dueQuestions;
      } else if (mode.type === 'plan_day') {
        const spec = getPlanDaySpec(mode.dayNumber);
        pool = buildPlanDayQuestions(spec, QUESTIONS, progress);
      } else if (mode.type === 'practice') {
        const filtered = mode.citedOnly ? QUESTIONS.filter(q => citedIds.has(q.id)) : mode.categoryId
          ? QUESTIONS.filter((q) => q.category === mode.categoryId)
          : QUESTIONS;
        pool = sortQuestionsAntiRepeat(filtered, progress);
      } else if (mode.type === 'mistakes') {
        pool = sortQuestionsAntiRepeat(
          QUESTIONS.filter((q) => progress.mistakeIds.includes(q.id)),
          progress
        );
      } else if (mode.type === 'bookmarks') {
        pool = sortQuestionsAntiRepeat(
          QUESTIONS.filter((q) => progress.bookmarkIds.includes(q.id)),
          progress
        );
      }
      setQuizSessionId(id => id + 1);
      setQuizPool(pool.map(q => shuffleOptions(q)));
      setScreen({ name: 'quiz', mode });
    },
    [progress, dueQuestions]
  );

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

  const handlePlanDayComplete = useCallback((dayNumber: number, score: number, total: number) => {
    setProgress((prev) => markPlanDayCompleted(prev, dayNumber, score, total));
  }, []);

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
    screen: Extract<AppScreen, { name: 'home' | 'plan' | 'glossary' | 'cheatsheets' | 'stats' }>;
    label: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { screen: { name: 'home' }, label: 'Главная', icon: Home },
    { screen: { name: 'plan' }, label: 'План 60д', icon: CalendarCheck },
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
            onOpenPlan={() => {
              hapticImpact('light');
              setScreen({ name: 'plan' });
            }}
            onStartPlanDay={(day) => launchQuiz({ type: 'plan_day', dayNumber: day })}
            onStartExam={(timed) => launchQuiz({ type: 'exam', timed })}
            onStartCited={() => launchQuiz({ type: 'practice', citedOnly: true })}
            dueSrsCount={dueQuestions.length}
            onStartSrsDue={() => launchQuiz({ type: 'srs_due' })}
            onStartCategory={(categoryId) => launchQuiz({ type: 'practice', categoryId })}
            onStartMistakes={() => launchQuiz({ type: 'mistakes' })}
            onStartBookmarks={() => launchQuiz({ type: 'bookmarks' })}
          />
        )}

        {screen.name === 'plan' && (
          <PlanView
            totalQuestions={QUESTIONS.length}
            progress={progress}
            onStartDay={(day) => launchQuiz({ type: 'plan_day', dayNumber: day })}
          />
        )}

        {screen.name === 'quiz' && (
          <QuizView
            key={quizSessionId}
            mode={screen.mode}
            questions={quizPool}
            bookmarkIds={progress.bookmarkIds}
            translationMode={progress.translationMode}
            onChangeTranslationMode={handleChangeTranslationMode}
            onToggleBookmark={handleToggleBookmark}
            onPracticeAnswer={handlePracticeAnswer}
            onExamComplete={handleExamComplete}
            onPlanDayComplete={handlePlanDayComplete}
            onStartNextPlanDay={(nextDay) => launchQuiz({ type: 'plan_day', dayNumber: nextDay })}
            onExit={goBackFromQuiz}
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
            onImportProgress={raw => setProgress(importProgressJson(raw))}
          />
        )}
      </main>

      {screen.name !== 'quiz' && (
        <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-slate-800/90 bg-slate-950/92 backdrop-blur-lg safe-nav-bottom">
          <div className="mx-auto max-w-md grid grid-cols-5 px-1 pt-1.5">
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
                  <span className="text-[10px] font-semibold truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
};
