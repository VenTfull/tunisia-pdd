import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Layers,
  Lock,
  Play,
  Repeat,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { getPlanDaySpec, PLAN_DAYS, STUDY_PHASES } from '../data/studyPlan';
import { getSrsBreakdown } from '../lib/storage';
import { PlanDayKind, UserProgress } from '../types';

interface PlanViewProps {
  totalQuestions: number;
  progress: UserProgress;
  onStartDay: (dayNumber: number) => void;
}

const kindBadge = (kind: PlanDayKind): { label: string; style: string; icon: React.ReactNode } => {
  switch (kind) {
    case 'learn_pack':
      return {
        label: 'Изучение',
        style: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
        icon: <BookOpen className="w-3.5 h-3.5" />,
      };
    case 'consolidate_pack':
      return {
        label: 'Закрепление',
        style: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
        icon: <ShieldCheck className="w-3.5 h-3.5" />,
      };
    case 'learn_and_check':
      return {
        label: 'Новая + Чек',
        style: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
        icon: <Layers className="w-3.5 h-3.5" />,
      };
    case 'spiral_mix':
      return {
        label: 'Спираль Микс',
        style: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
        icon: <Repeat className="w-3.5 h-3.5" />,
      };
    case 'srs_review':
      return {
        label: 'SRS Повтор',
        style: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
        icon: <Sparkles className="w-3.5 h-3.5" />,
      };
    case 'arabic_reflex':
      return {
        label: 'Арабский',
        style: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
        icon: <Sparkles className="w-3.5 h-3.5" />,
      };
    case 'weak_drill':
      return {
        label: 'Слабые места',
        style: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
        icon: <ShieldCheck className="w-3.5 h-3.5" />,
      };
    case 'plan_exam':
    case 'final_exam':
      return {
        label: kind === 'final_exam' ? 'Финал ATTT' : 'Экзамен ATTT',
        style: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
        icon: <Trophy className="w-3.5 h-3.5" />,
      };
  }
};

export const PlanView: React.FC<PlanViewProps> = ({ totalQuestions, progress, onStartDay }) => {
  const activeDaySpec = getPlanDaySpec(progress.currentPlanDay);
  const [selectedPhase, setSelectedPhase] = useState<1 | 2 | 3 | 4>(activeDaySpec.phase);

  const srs = useMemo(
    () => getSrsBreakdown(progress, totalQuestions),
    [progress, totalQuestions]
  );
  const completedCount = Object.keys(progress.completedPlanDays).length;

  const phaseDays = useMemo(
    () => PLAN_DAYS.filter((d) => d.phase === selectedPhase),
    [selectedPhase]
  );
  const activePhaseMeta = STUDY_PHASES.find((p) => p.id === selectedPhase)!;

  const unseenPct = Math.round((srs.unseen / totalQuestions) * 100);
  const learningPct = Math.round((srs.learning / totalQuestions) * 100);
  const retainedPct = Math.round((srs.retained / totalQuestions) * 100);

  return (
    <div className="space-y-4 pb-24">
      {/* Hero current day card */}
      <div className="rounded-3xl border border-emerald-500/35 bg-gradient-to-br from-slate-900 via-emerald-950/35 to-slate-900 p-4 shadow-xl space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300 mb-1.5">
              <CalendarCheck className="w-3.5 h-3.5" />
              План 60 дней • 15–30 мин/день
            </div>
            <h1 className="text-lg font-extrabold text-white">
              День {activeDaySpec.day} из 60: {activeDaySpec.titleRu}
            </h1>
            <p className="text-xs text-slate-300 mt-0.5">{activeDaySpec.subtitleRu}</p>
          </div>
          <span className="flex-shrink-0 rounded-xl bg-slate-950/80 border border-slate-700 px-2.5 py-1 text-[11px] font-bold text-slate-200 whitespace-nowrap">
            {completedCount}/60
          </span>
        </div>

        <button
          type="button"
          onClick={() => onStartDay(activeDaySpec.day)}
          className="w-full flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/20 cursor-pointer"
        >
          <Play className="w-4 h-4 fill-current" />
          Начать занятие (День {activeDaySpec.day} • {activeDaySpec.durationMin})
        </button>

        {/* SRS Memory Bar */}
        <div className="pt-1 space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-semibold">
            <span className="text-emerald-300">В памяти (Box 3–5): {srs.retained}</span>
            <span className="text-amber-300">Учу (Box 1–2): {srs.learning}</span>
            <span className="text-slate-400">Новые: {srs.unseen}</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden flex">
            <div className="bg-emerald-500 transition-all duration-500" style={{ width: `${retainedPct}%` }} />
            <div className="bg-amber-400 transition-all duration-500" style={{ width: `${learningPct}%` }} />
            <div className="bg-slate-700 transition-all duration-500" style={{ width: `${unseenPct}%` }} />
          </div>
        </div>
      </div>

      {/* Methodology explanation */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5 space-y-2">
        <div className="text-xs font-bold text-white">Как работает методика (без пустого заучивания)</div>
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-2">
            <div className="font-bold text-sky-300">1. Подборка (15 новых)</div>
            <p className="text-slate-400 mt-0.5">С переводом + повтор ошибок в конце до 100%</p>
          </div>
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-2">
            <div className="font-bold text-emerald-300">2. Закрепление (≥ 85%)</div>
            <p className="text-slate-400 mt-0.5">Активное припоминание арабского + 5 прошлых</p>
          </div>
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-2">
            <div className="font-bold text-violet-300">3. Спиральный Микс</div>
            <p className="text-slate-400 mt-0.5">Чередование новых и старых подборок</p>
          </div>
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-2">
            <div className="font-bold text-amber-300">4. SRS (1–3–7–14–25 дн.)</div>
            <p className="text-slate-400 mt-0.5">Сложные вопросы возвращаются чаще!</p>
          </div>
        </div>
      </div>

      {/* Phase Tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
        {STUDY_PHASES.map((phase) => {
          const active = selectedPhase === phase.id;
          return (
            <button
              key={phase.id}
              type="button"
              onClick={() => setSelectedPhase(phase.id)}
              className={`flex-shrink-0 rounded-2xl border px-3 py-2 text-left transition cursor-pointer ${
                active
                  ? 'border-emerald-500/45 bg-emerald-500/15 text-white'
                  : 'border-slate-800 bg-slate-900 text-slate-400'
              }`}
            >
              <div className="text-xs font-bold">{phase.label}</div>
              <div className="text-[10px] opacity-80">{phase.range}</div>
            </button>
          );
        })}
      </div>

      <p className="text-xs text-slate-400 px-1">{activePhaseMeta.goal}</p>

      {/* Days list */}
      <div className="space-y-2">
        {phaseDays.map((spec) => {
          const done = progress.completedPlanDays[spec.day];
          const isCurrent = spec.day === progress.currentPlanDay;
          const isLocked = spec.day > progress.currentPlanDay && !done;
          const badge = kindBadge(spec.kind);

          return (
            <button
              key={spec.day}
              type="button"
              onClick={() => onStartDay(spec.day)}
              className={`w-full rounded-2xl border p-3 text-left transition cursor-pointer ${
                isCurrent
                  ? 'border-emerald-500/60 bg-emerald-500/10 hover:bg-emerald-500/15'
                  : done
                    ? 'border-slate-800 bg-slate-900/90 hover:border-slate-700'
                    : 'border-slate-800/70 bg-slate-900/50 hover:bg-slate-900/80 opacity-85'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl text-xs font-extrabold border ${
                    done
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                      : isCurrent
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-slate-950 border-slate-700 text-slate-400'
                  }`}
                >
                  {done ? <CheckCircle2 className="w-4 h-4" /> : spec.day}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white truncate">
                      День {spec.day} • {spec.titleRu}
                    </span>
                    {done ? (
                      <span className="flex-shrink-0 text-[10px] font-bold text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-full">
                        {done.score}/{done.total} ✓
                      </span>
                    ) : isCurrent ? (
                      <span className="flex-shrink-0 text-[10px] font-bold text-amber-200 bg-amber-500/20 px-2 py-0.5 rounded-full">
                        Сегодня
                      </span>
                    ) : isLocked ? (
                      <Lock className="w-3.5 h-3.5 text-slate-600 flex-shrink-0" />
                    ) : null}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{spec.subtitleRu}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${badge.style}`}>
                      {badge.icon}
                      {badge.label}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                      <Clock className="w-3 h-3" />
                      {spec.durationMin} • {spec.count} вопр.
                    </span>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
