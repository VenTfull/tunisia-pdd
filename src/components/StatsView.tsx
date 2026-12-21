import React from 'react';
import { BarChart3, CheckCircle2, RotateCcw, Trash2, Trophy, XCircle } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { computeReadinessPercent } from '../lib/storage';
import { UserProgress } from '../types';

interface StatsViewProps {
  totalQuestions: number;
  progress: UserProgress;
  onResetProgress: () => void;
}

function formatDateRu(iso: string): string {
  try {
    return new Date(iso).toLocaleString('ru-RU', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export const StatsView: React.FC<StatsViewProps> = ({
  totalQuestions,
  progress,
  onResetProgress,
}) => {
  const readiness = computeReadinessPercent(progress, totalQuestions);
  const answeredCount = Object.keys(progress.answeredIds).length;
  const correctCount = Object.values(progress.answeredIds).filter(Boolean).length;
  const overallAcc = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  const handleResetClick = () => {
    if (window.confirm('Сбросить весь прогресс, историю экзаменов и закладки?')) {
      onResetProgress();
    }
  };

  return (
    <div className="space-y-4 pb-24">
      <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 to-emerald-950/40 p-4">
        <div className="flex items-center gap-2 text-emerald-300 text-xs font-semibold mb-1">
          <BarChart3 className="w-4 h-4" />
          <span>Синхронизируется через Telegram CloudStorage</span>
        </div>
        <h1 className="text-lg font-bold text-white">Мой прогресс</h1>

        <div className="mt-3 grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-3 text-center">
            <div className="text-xl font-extrabold text-emerald-400">{readiness}%</div>
            <div className="text-[10px] text-slate-400">готовность</div>
          </div>
          <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-3 text-center">
            <div className="text-xl font-extrabold text-sky-300">{overallAcc}%</div>
            <div className="text-[10px] text-slate-400">точность</div>
          </div>
          <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-3 text-center">
            <div className="text-xl font-extrabold text-amber-300">{progress.streakDays}</div>
            <div className="text-[10px] text-slate-400">дней серия</div>
          </div>
        </div>
      </div>

      {/* Category breakdown */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
        <h2 className="text-sm font-bold text-white">Слабые и сильные темы</h2>
        <div className="space-y-2.5">
          {CATEGORIES.map((cat) => {
            const st = progress.categoryStats[cat.id];
            const pct =
              st && st.answered > 0 ? Math.round((st.correct / st.answered) * 100) : 0;
            return (
              <div key={cat.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-200 font-medium truncate pr-2">{cat.titleRu}</span>
                  <span className="text-slate-400 flex-shrink-0 tabular-nums">
                    {st && st.answered > 0 ? `${st.correct}/${st.answered} (${pct}%)` : '—'}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      !st || st.answered === 0
                        ? 'bg-slate-700'
                        : pct >= 80
                          ? 'bg-emerald-500'
                          : pct >= 55
                            ? 'bg-amber-400'
                            : 'bg-rose-500'
                    }`}
                    style={{ width: `${st && st.answered > 0 ? pct : 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Exam history */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-amber-400" />
            История экзаменов ATTT
          </h2>
          <span className="text-[11px] text-slate-400">{progress.examHistory.length} попыток</span>
        </div>

        {progress.examHistory.length === 0 ? (
          <p className="text-xs text-slate-400 py-2">
            Вы ещё не проходили пробный экзамен на 30 вопросов. Запустите его с главной страницы!
          </p>
        ) : (
          <div className="space-y-2">
            {progress.examHistory.map((ex) => (
              <div
                key={ex.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  {ex.passed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
                  )}
                  <div>
                    <div className="text-xs font-bold text-white">
                      {ex.passed ? 'Сдан (ناجح)' : 'Не сдан (راسب)'}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {formatDateRu(ex.date)} • {Math.floor(ex.durationSec / 60)}м{' '}
                      {ex.durationSec % 60}с
                    </div>
                  </div>
                </div>
                <span
                  className={`rounded-lg px-2.5 py-1 text-xs font-extrabold tabular-nums ${
                    ex.passed
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-rose-500/20 text-rose-300'
                  }`}
                >
                  {ex.score}/{ex.total}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reset button */}
      <button
        type="button"
        onClick={handleResetClick}
        className="w-full flex items-center justify-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/15 py-2.5 text-xs font-semibold text-rose-300 cursor-pointer"
      >
        <Trash2 className="w-3.5 h-3.5" />
        Сбросить прогресс
      </button>
      <div className="text-center text-[10px] text-slate-600 flex items-center justify-center gap-1">
        <RotateCcw className="w-3 h-3" />
        Данные сохраняются автоматически на устройстве и в Telegram Cloud
      </div>
    </div>
  );
};
