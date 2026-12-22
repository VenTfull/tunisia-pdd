import { citedIds } from '../data/references';
import React from 'react';
import {
  AlertCircle,
  Bookmark,
  BookOpen,
  CalendarCheck,
  Car,
  ChevronRight,
  Flame,
  GitFork,
  HeartPulse,
  IdCard,
  MoveHorizontal,
  Play,
  Repeat2,
  ShieldAlert,
  Signpost,
  SquareParking,
  Timer,
  Trophy,
  Wrench,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { getPlanDaySpec } from '../data/studyPlan';
import { computeReadinessPercent, getSrsBreakdown } from '../lib/storage';
import { CategoryId, CategoryMeta, UserProgress } from '../types';

interface HomeViewProps {
  totalQuestions: number;
  questionsByCategory: Record<CategoryId, number>;
  progress: UserProgress;
  userFirstName: string | null;
  onOpenPlan: () => void;
  onStartPlanDay: (dayNumber: number) => void;
  onStartExam: (timed: boolean) => void;
  onStartCited: () => void;
  dueSrsCount: number;
  onStartSrsDue: () => void;
  onStartCategory: (categoryId: CategoryId) => void;
  onStartMistakes: () => void;
  onStartBookmarks: () => void;
}

const CategoryIcon: React.FC<{ name: CategoryMeta['iconName']; className?: string }> = ({
  name,
  className = 'w-5 h-5',
}) => {
  switch (name) {
    case 'car':
      return <Car className={className} />;
    case 'git-fork':
      return <GitFork className={className} />;
    case 'signpost':
      return <Signpost className={className} />;
    case 'shield-alert':
      return <ShieldAlert className={className} />;
    case 'move-horizontal':
      return <MoveHorizontal className={className} />;
    case 'id-card':
      return <IdCard className={className} />;
    case 'square-parking':
      return <SquareParking className={className} />;
    case 'heart-pulse':
      return <HeartPulse className={className} />;
    case 'wrench':
      return <Wrench className={className} />;
    case 'flame':
      return <Flame className={className} />;
  }
};

export const HomeView: React.FC<HomeViewProps> = ({
  totalQuestions,
  questionsByCategory,
  progress,
  userFirstName,
  onOpenPlan,
  onStartPlanDay,
  onStartExam,
  onStartCited,
  dueSrsCount,
  onStartSrsDue,
  onStartCategory,
  onStartMistakes,
  onStartBookmarks,
}) => {
  const readiness = computeReadinessPercent(progress, totalQuestions);
  const srs = getSrsBreakdown(progress, totalQuestions);
  const passedExams = progress.examHistory.filter((e) => e.passed).length;
  const dailyRatio = Math.min(100, Math.round((progress.todayCount / progress.dailyGoal) * 100));
  const todaySpec = getPlanDaySpec(progress.currentPlanDay);

  const ringRadius = 32;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - readiness / 100);

  return (
    <div className="space-y-4 pb-24">
      {/* Header / Greeting */}
      <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/50 p-4 shadow-xl">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 mb-2">
              <span>🇹🇳 Тренажёр • {totalQuestions} вопросов • 10 тем</span>
            </div>
            <h1 className="text-xl font-bold text-white truncate">
              {userFirstName ? `Привет, ${userFirstName}!` : 'ПДД Туниса'}
            </h1>
            <p className="text-xs text-slate-400 font-ar mt-0.5" dir="rtl">
              قانون الطرقات التونسي — خطة 60 يوماً
            </p>
          </div>

          <div className="relative flex-shrink-0 w-20 h-20 flex items-center justify-center">
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r={ringRadius} fill="none" stroke="#1e293b" strokeWidth="7" />
              <circle
                cx="40"
                cy="40"
                r={ringRadius}
                fill="none"
                stroke={readiness >= 75 ? '#10b981' : readiness >= 40 ? '#f59e0b' : '#38bdf8'}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-lg font-extrabold text-white leading-none">{readiness}%</span>
              <span className="text-[9px] text-slate-400 mt-0.5">SRS</span>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-slate-950/60 border border-slate-800/80 px-3 py-2 text-center">
            <div className="flex items-center justify-center gap-1 text-amber-400 font-bold text-sm">
              <Flame className="w-3.5 h-3.5" />
              {progress.streakDays}
            </div>
            <div className="text-[10px] text-slate-400">дней серия</div>
          </div>
          <div className="rounded-2xl bg-slate-950/60 border border-slate-800/80 px-3 py-2 text-center">
            <div className="text-sky-300 font-bold text-sm">
              {srs.retained + srs.learning}/{totalQuestions}
            </div>
            <div className="text-[10px] text-slate-400">изучено</div>
          </div>
          <div className="rounded-2xl bg-slate-950/60 border border-slate-800/80 px-3 py-2 text-center">
            <div className="flex items-center justify-center gap-1 text-emerald-400 font-bold text-sm">
              <Trophy className="w-3.5 h-3.5" />
              {passedExams}
            </div>
            <div className="text-[10px] text-slate-400">сдано пробных</div>
          </div>
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="text-slate-400">Цель на сегодня</span>
            <span className="text-emerald-300 font-semibold">
              {progress.todayCount} / {progress.dailyGoal} вопр.
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
              style={{ width: `${dailyRatio}%` }}
            />
          </div>
        </div>
      </div>

      {/* Today's 60-Day Study Plan Card */}
      <div className="rounded-3xl border border-sky-500/35 bg-gradient-to-r from-sky-600/20 via-indigo-600/15 to-slate-900 p-4 shadow-lg space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-300 mb-1">
              <CalendarCheck className="w-3.5 h-3.5" />
              Сегодня по плану • День {todaySpec.day} из 60
            </div>
            <h2 className="text-base font-bold text-white">{todaySpec.titleRu}</h2>
            <p className="text-xs text-slate-300 mt-0.5">{todaySpec.subtitleRu}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onStartPlanDay(todaySpec.day)}
            className="flex items-center justify-center gap-1.5 rounded-2xl bg-sky-400 hover:bg-sky-300 active:scale-[0.98] px-3 py-2.5 text-sm font-extrabold text-slate-950 transition cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Заняться сейчас
          </button>
          <button
            type="button"
            onClick={onOpenPlan}
            className="flex items-center justify-center gap-1.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-2.5 text-sm font-semibold text-white transition cursor-pointer"
          >
            Весь план (60 дн.)
          </button>
        </div>
      </div>

      {/* Official ATTT Exam CTA */}
      <div className="rounded-3xl border border-emerald-500/35 bg-gradient-to-r from-emerald-600/15 via-teal-600/10 to-slate-900 p-4 shadow-lg">
        <div className="mb-3">
          <h2 className="text-sm font-bold text-white">Пробный экзамен • категория B</h2>
          <p className="text-xs text-slate-300 mt-0.5">
            30 вопросов по 10 темам, учебный порог{' '}
            <strong className="text-emerald-300">24/30</strong>. База учебная. Сверка с источниками продолжается.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onStartExam(true)}
            className="flex items-center justify-center gap-1.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] px-3 py-2.5 text-xs font-extrabold text-slate-950 transition cursor-pointer"
          >
            <Timer className="w-4 h-4" />
            С таймером 30с
          </button>
          <button
            type="button"
            onClick={() => onStartExam(false)}
            className="flex items-center justify-center gap-1.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-2.5 text-xs font-semibold text-white transition cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 text-emerald-400" />
            Без таймера
          </button>
        </div>
      </div>

      {/* Quick drills */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onStartMistakes}
          disabled={progress.mistakeIds.length === 0}
          className={`flex items-center justify-between rounded-2xl border p-3 text-left transition cursor-pointer ${
            progress.mistakeIds.length > 0
              ? 'border-rose-500/35 bg-rose-500/10 hover:bg-rose-500/15 active:scale-[0.98]'
              : 'border-slate-800 bg-slate-900/60 opacity-60 cursor-not-allowed'
          }`}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-bold text-rose-300">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">Ошибки</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {progress.mistakeIds.length > 0 ? `${progress.mistakeIds.length} на повтор` : 'Чисто!'}
            </p>
          </div>
          <span className="ml-2 flex-shrink-0 rounded-full bg-rose-500/20 px-2 py-0.5 text-xs font-extrabold text-rose-200">
            {progress.mistakeIds.length}
          </span>
        </button>

        <button
          type="button"
          onClick={onStartBookmarks}
          disabled={progress.bookmarkIds.length === 0}
          className={`flex items-center justify-between rounded-2xl border p-3 text-left transition cursor-pointer ${
            progress.bookmarkIds.length > 0
              ? 'border-amber-500/35 bg-amber-500/10 hover:bg-amber-500/15 active:scale-[0.98]'
              : 'border-slate-800 bg-slate-900/60 opacity-60 cursor-not-allowed'
          }`}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <Bookmark className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">Закладки</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {progress.bookmarkIds.length > 0 ? `${progress.bookmarkIds.length} сохр.` : 'Пусто'}
            </p>
          </div>
          <span className="ml-2 flex-shrink-0 rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-extrabold text-amber-200">
            {progress.bookmarkIds.length}
          </span>
        </button>
      </div>

      {dueSrsCount > 0 && (
        <button type="button" onClick={onStartSrsDue}
          className="flex w-full items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-left text-sm font-bold text-emerald-200 hover:bg-emerald-500/15 active:scale-[0.99] transition cursor-pointer">
          <Repeat2 className="h-4 w-4 shrink-0" />
          <span className="flex-1">Повтор SRS сегодня · {dueSrsCount}</span>
          <ChevronRight className="h-4 w-4 shrink-0" />
        </button>
      )}

      <button type="button" onClick={onStartCited}
        className="flex w-full items-center gap-2 rounded-2xl border border-sky-500/30 bg-sky-500/10 p-3 text-left text-sky-200 hover:bg-sky-500/15 active:scale-[0.99] transition cursor-pointer">
        <BookOpen className="h-4 w-4 shrink-0" />
        <span className="flex-1">
          <span className="block text-sm font-bold">Вопросы с источниками · {citedIds.size}</span>
          <span className="mt-1 block text-xs text-slate-300">После ответа можно сверить правило с документом.</span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0" />
      </button>
      <div>
        <div className="flex items-center justify-between px-1 mb-2.5">
          <h2 className="text-sm font-bold text-slate-200">Все 10 тем экзамена ATTT (без повторов)</h2>
          <span className="text-[11px] text-slate-400">{totalQuestions} вопр.</span>
        </div>

        <div className="space-y-2.5">
          {CATEGORIES.map((cat) => {
            const count = questionsByCategory[cat.id] ?? 0;
            const stats = progress.categoryStats[cat.id];
            const acc =
              stats && stats.answered > 0
                ? Math.round((stats.correct / stats.answered) * 100)
                : null;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onStartCategory(cat.id)}
                className={`w-full rounded-2xl border bg-gradient-to-r ${cat.color} p-3 text-left transition hover:brightness-110 active:scale-[0.99] cursor-pointer`}
              >
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border ${cat.badgeBg}`}>
                    <CategoryIcon name={cat.iconName} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white truncate">{cat.titleRu}</span>
                      <span className="text-[10px] font-semibold text-slate-300 flex-shrink-0">
                        {count} вопр. • {cat.examQuota} в экз.
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-200/90 font-ar text-right truncate mt-0.5" dir="rtl">
                      {cat.titleAr}
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span className="text-[10px] text-slate-400 truncate">{cat.descriptionRu}</span>
                      {acc !== null && (
                        <span
                          className={`text-[10px] font-bold flex-shrink-0 px-1.5 py-0.5 rounded-md ${
                            acc >= 80
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : acc >= 55
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {acc}%
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
