import React, { useRef, useState } from 'react';
import { BarChart3, CheckCircle2, Copy, RotateCcw, Trash2, Trophy, Upload, XCircle } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { computeReadinessPercent, exportProgressJson, getSrsBreakdown } from '../lib/storage';
import { UserProgress } from '../types';

interface StatsViewProps {
  totalQuestions: number;
  progress: UserProgress;
  onResetProgress: () => void;
  onImportProgress: (raw: string) => void;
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
  onImportProgress,
}) => {
  const fileInput = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ text: string; error?: boolean; fallback?: string }>();
  const [busy, setBusy] = useState(false);
  const readiness = computeReadinessPercent(progress, totalQuestions);
  const srs = getSrsBreakdown(progress, totalQuestions);
  const completedDays = Object.keys(progress.completedPlanDays).length;

  const copyProgress = async () => {
    const json = exportProgressJson(progress);
    setBusy(true);
    try {
      await navigator.clipboard.writeText(json);
      setStatus({ text: 'Копия прогресса в буфере обмена. Сохраните её в файл .json.' });
    } catch {
      setStatus({ text: 'Скопируйте текст ниже и сохраните его в файл .json.', fallback: json });
    } finally {
      setBusy(false);
    }
  };

  const restoreProgress = async (file: File) => {
    setBusy(true);
    setStatus({ text: 'Читаем копию…' });
    try {
      const raw = await file.text();
      onImportProgress(raw);
      setStatus({ text: 'Прогресс восстановлен.' });
    } catch (error) {
      const text = error instanceof Error && !(error instanceof DOMException)
        ? error.message : 'Не удалось прочитать файл. Выберите другую копию.';
      setStatus({ text, error: true });
    } finally {
      setBusy(false);
    }
  };

  const handleResetClick = () => {
    if (window.confirm('Сбросить весь прогресс, SRS-память, план 60 дней и историю экзаменов?')) {
      setStatus(undefined);
      onResetProgress();
    }
  };

  return (
    <div className="space-y-4 pb-24">
      <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 to-emerald-950/40 p-4">
        <div className="flex items-center gap-2 text-emerald-300 text-xs font-semibold mb-1">
          <BarChart3 className="w-4 h-4" />
          <span>Синхронизация через Telegram CloudStorage</span>
        </div>
        <h1 className="text-lg font-bold text-white">Мой прогресс ({totalQuestions} вопр.)</h1>

        <div className="mt-3 grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-3 text-center">
            <div className="text-xl font-extrabold text-emerald-400">{readiness}%</div>
            <div className="text-[10px] text-slate-400">SRS-готовность</div>
          </div>
          <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-3 text-center">
            <div className="text-xl font-extrabold text-sky-300">{completedDays}/60</div>
            <div className="text-[10px] text-slate-400">дней плана</div>
          </div>
          <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-3 text-center">
            <div className="text-xl font-extrabold text-amber-300">{progress.streakDays}</div>
            <div className="text-[10px] text-slate-400">дней серия</div>
          </div>
        </div>

        {/* SRS buckets */}
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 py-1.5">
            <div className="font-bold text-emerald-300">{srs.retained}</div>
            <div className="text-[10px] text-slate-400">в памяти (Box 3–5)</div>
          </div>
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 py-1.5">
            <div className="font-bold text-amber-300">{srs.learning}</div>
            <div className="text-[10px] text-slate-400">учу (Box 1–2)</div>
          </div>
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 py-1.5">
            <div className="font-bold text-slate-300">{srs.unseen}</div>
            <div className="text-[10px] text-slate-400">новые</div>
          </div>
        </div>
      </div>

      {/* Category breakdown */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
        <h2 className="text-sm font-bold text-white">Точность по 10 официальным темам ATTT</h2>
        <div className="space-y-2.5">
          {CATEGORIES.map((cat) => {
            const st = progress.categoryStats[cat.id];
            const pct = st && st.answered > 0 ? Math.round((st.correct / st.answered) * 100) : 0;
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
            Вы ещё не проходили пробный экзамен на 30 вопросов.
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

      <section className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <h2 className="text-sm font-bold text-white">Резервная копия прогресса</h2>
        <p className="text-xs text-slate-400">При импорте данные из файла заменят текущий прогресс.</p>
        <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
          <button type="button" onClick={copyProgress} disabled={busy}
            className="flex flex-col items-center justify-center gap-1 rounded-xl bg-sky-500/10 px-2 py-2.5 text-sky-200 hover:bg-sky-500/15 cursor-pointer">
            <Copy className="h-3.5 w-3.5" /> Скопировать JSON
          </button>
          <button type="button" onClick={() => fileInput.current?.click()} disabled={busy}
            className="flex flex-col items-center justify-center gap-1 rounded-xl bg-slate-800 px-2 py-2.5 text-slate-200 hover:bg-slate-700 cursor-pointer">
            <Upload className="h-3.5 w-3.5" /> Импортировать JSON
          </button>
          <input hidden type="file" ref={fileInput} accept=".json,application/json"
            onChange={event => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) void restoreProgress(file);
            }} />
        </div>
        {status && (
          <p role="status" className={`text-xs ${status.error ? 'text-rose-300' : 'text-emerald-300'}`}>
            {status.text}
          </p>
        )}
        {status?.fallback && (
          <textarea readOnly aria-label="JSON прогресса" value={status.fallback} onFocus={e => e.target.select()}
            className="w-full rounded-xl bg-slate-950 p-2 font-mono text-xs text-slate-200" rows={4} />
        )}
      </section>

      <button
        type="button"
        onClick={handleResetClick}
        disabled={busy}
        className="w-full flex items-center justify-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/15 py-2.5 text-xs font-semibold text-rose-300 cursor-pointer"
      >
        <Trash2 className="w-3.5 h-3.5" />
        Сбросить прогресс
      </button>
      <div className="text-center text-[10px] text-slate-600 flex items-center justify-center gap-1">
        <RotateCcw className="w-3 h-3" />
        Сохраняется автоматически на устройстве и в Telegram Cloud
      </div>
    </div>
  );
};
