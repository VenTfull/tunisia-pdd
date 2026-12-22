import { references } from '../data/references';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Languages,
  RefreshCw,
  RotateCcw,
  Square,
  Timer,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { getPlanDaySpec } from '../data/studyPlan';
import { buildHighlightedSegments, TERM_PALETTE, type TextSegment } from '../lib/arabicHighlight';
import { shuffleOptions } from '../lib/shuffle';
import { isArabicSpeechSupported, speakArabic, stopSpeech } from '../lib/speech';
import { hapticImpact, hapticNotify, setVerticalSwipesEnabled, syncTelegramBackButton } from '../lib/telegram';
import { CategoryId, ExamAttempt, Question, QuizMode, TranslationMode } from '../types';
import { TrafficVisual } from './TrafficVisual';

interface QuizViewProps {
  mode: QuizMode;
  questions: Question[];
  bookmarkIds: string[];
  translationMode: TranslationMode;
  onChangeTranslationMode: (mode: TranslationMode) => void;
  onToggleBookmark: (questionId: string) => void;
  onPracticeAnswer: (
    questionId: string,
    categoryId: CategoryId,
    isCorrect: boolean,
    removeMistakeOnSuccess: boolean
  ) => void;
  onExamComplete: (
    attempt: ExamAttempt,
    questionResults: Array<{ id: string; category: CategoryId; isCorrect: boolean }>
  ) => void;
  onPlanDayComplete: (dayNumber: number, score: number, total: number) => void;
  onStartNextPlanDay: (dayNumber: number) => void;
  onExit: () => void;
}

function Reference({ id }: { id: string }) {
  const source = references.find(([ids]) => ids.includes(id));
  if (!source) return null;
  return (
    <a href={source[2]} target="_blank" rel="noopener noreferrer"
      className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-sky-500/25 bg-sky-500/10 px-3 py-1.5 text-xs text-sky-200 hover:bg-sky-500/15">
      <BookOpen className="h-3.5 w-3.5 shrink-0" />
      <span>{source[1]}</span> ↗
    </a>
  );
}

function renderPlainSegment(seg: TextSegment, index: number) {
  if (!seg.isLtrToken) return seg.text;
  return (
    <bdi key={index} dir="ltr" className="font-sans text-[15px] font-semibold text-sky-100/90 mx-0.5 inline-block">
      {seg.text}
    </bdi>
  );
}

const ARABIC_LETTERS = ['أ', 'ب', 'ج', 'د'];
const EXAM_QUESTION_SECONDS = 30;
const PASSING_SCORE = 24;

export const QuizView: React.FC<QuizViewProps> = ({
  mode,
  questions,
  bookmarkIds,
  translationMode,
  onChangeTranslationMode,
  onToggleBookmark,
  onPracticeAnswer,
  onExamComplete,
  onPlanDayComplete,
  onStartNextPlanDay,
  onExit,
}) => {
  const planSpec = mode.type === 'plan_day' ? getPlanDaySpec(mode.dayNumber) : null;
  const isPlanExam = planSpec?.kind === 'plan_exam' || planSpec?.kind === 'final_exam';
  const isExam = mode.type === 'exam' || isPlanExam;
  const isTimedExam = (mode.type === 'exam' && mode.timed) || isPlanExam;
  const hasRetryLoop = Boolean(planSpec?.retryMistakesLoop);
  const hideRuInitially = Boolean(planSpec?.hideRuUntilAnswer);

  const [deck, setDeck] = useState<Question[]>(questions);
  const [inRetryRound, setInRetryRound] = useState(false);
  const [retryQueue, setRetryQueue] = useState<Question[]>([]);
  const [firstPassScore, setFirstPassScore] = useState<number | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedByIdx, setSelectedByIdx] = useState<Record<number, number | null>>({});
  const [showRuLocal, setShowRuLocal] = useState(false);
  const [showKeyTerms, setShowKeyTerms] = useState(true);
  const [activeTermIdx, setActiveTermIdx] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [examFilter, setExamFilter] = useState<'mistakes' | 'all'>('mistakes');
  const [timeLeft, setTimeLeft] = useState(EXAM_QUESTION_SECONDS);
  const startedAtRef = useRef<number>(Date.now());
  const savedResultRef = useRef(false);

  const firstAnswers = useRef<typeof selectedByIdx | null>(null);
  const firstDeck = useRef<Question[] | null>(null);
  const deadline = useRef(0);

  const guardExit = isExam && !finished && currentIndex > 0;
  const requestExit = useCallback(() => {
    if (guardExit) setConfirmExit(true);
    else onExit();
  }, [guardExit, onExit]);

  useEffect(() => {
    syncTelegramBackButton(true, requestExit);
    return () => syncTelegramBackButton(false);
  }, [requestExit]);

  useEffect(() => {
    setVerticalSwipesEnabled(false);
    return () => setVerticalSwipesEnabled(true);
  }, []);

  const currentQuestion = deck[currentIndex];
  const selectedOption = selectedByIdx[currentIndex];
  const isAnswered = selectedOption !== undefined;

  useEffect(() => {
    setShowRuLocal(false);
    setSpeaking(false);
    window.scrollTo(0, 0);
    return stopSpeech;
  }, [currentIndex, deck, finished]);

  useEffect(() => {
    if (!isTimedExam || finished || isAnswered || !currentQuestion) return;
    deadline.current = Date.now() + EXAM_QUESTION_SECONDS * 1000;
    setTimeLeft(EXAM_QUESTION_SECONDS);
    const tick = () => {
      const seconds = Math.ceil((deadline.current - Date.now()) / 1000);
      setTimeLeft(Math.max(0, seconds));
      if (seconds <= 0) {
        setSelectedByIdx(prev => prev[currentIndex] === undefined
          ? { ...prev, [currentIndex]: null } : prev);
      }
    };
    const id = window.setInterval(tick, 250);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [isTimedExam, finished, isAnswered, currentIndex, currentQuestion]);

  useEffect(() => {
    if (!isExam || finished || selectedOption === undefined) return;
    if (selectedOption === null) hapticNotify('warning');
    const id = window.setTimeout(() => {
      if (currentIndex + 1 < deck.length) {
        setTimeLeft(EXAM_QUESTION_SECONDS);
        setCurrentIndex(currentIndex + 1);
      } else {
        setFinished(true);
      }
    }, selectedOption === null ? 350 : 280);
    return () => window.clearTimeout(id);
  }, [isExam, finished, selectedOption, currentIndex, deck.length]);

  const summary = useMemo(() => {
    let score = 0;
    const breakdown: Partial<Record<CategoryId, { right: number; total: number }>> = {};
    const results: Array<{ id: string; category: CategoryId; isCorrect: boolean }> = [];

    deck.forEach((q, idx) => {
      const picked = selectedByIdx[idx];
      const isCorrect = picked === q.correctIndex;
      if (isCorrect) score += 1;
      const prev = breakdown[q.category] ?? { right: 0, total: 0 };
      breakdown[q.category] = {
        right: prev.right + (isCorrect ? 1 : 0),
        total: prev.total + 1,
      };
      results.push({ id: q.id, category: q.category, isCorrect });
    });

    const total = deck.length;
    const passScore = planSpec?.passScore ?? (isExam ? PASSING_SCORE : null);
    const passed = passScore !== null
      ? score >= passScore
      : planSpec?.passRatio !== undefined
        ? score / Math.max(1, total) >= planSpec.passRatio
        : hasRetryLoop
          ? true
          : score / Math.max(1, total) >= 0.8;

    return { score, total, passed, breakdown, results };
  }, [deck, selectedByIdx, planSpec, isExam, hasRetryLoop]);

  // Save exam / plan completion once finished
  useEffect(() => {
    if (!finished || savedResultRef.current || deck.length === 0) return;
    savedResultRef.current = true;

    if (isExam) {
      const durationSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
      const attempt: ExamAttempt = {
        id: `exam_${Date.now()}`,
        date: new Date().toISOString(),
        score: summary.score,
        total: summary.total,
        passed: summary.score >= (planSpec?.passScore ?? PASSING_SCORE),
        durationSec,
        categoryBreakdown: summary.breakdown,
      };
      onExamComplete(attempt, summary.results);
    }

    if (planSpec && summary.passed) {
      const finalScore = firstPassScore ?? summary.score;
      onPlanDayComplete(planSpec.day, finalScore, questions.length);
    }

    hapticNotify(summary.passed ? 'success' : 'error');
  }, [finished, isExam, planSpec, summary, deck.length, onExamComplete, onPlanDayComplete, firstPassScore, questions.length]);

  const handleSelectOption = (optionIndex: number) => {
    if (isAnswered || !currentQuestion) return;
    if (isTimedExam && deadline.current && Date.now() >= deadline.current) {
      setTimeLeft(0);
      setSelectedByIdx(prev => ({ ...prev, [currentIndex]: null }));
      return;
    }
    const isCorrect = optionIndex === currentQuestion.correctIndex;

    setSelectedByIdx((prev) => ({ ...prev, [currentIndex]: optionIndex }));

    if (hasRetryLoop && !isCorrect) {
      setRetryQueue((prev) =>
        prev.some((q) => q.id === currentQuestion.id) ? prev : [...prev, currentQuestion]
      );
    }

    if (isExam) {
      hapticImpact('light');

    } else {
      hapticNotify(isCorrect ? 'success' : 'error');
      onPracticeAnswer(currentQuestion.id, currentQuestion.category, isCorrect, true);
    }
  };

  const resetVocabulary = () => {
    setShowKeyTerms(true);
    setActiveTermIdx(null);
  };

  const handleNext = () => {
    resetVocabulary();
    hapticImpact('light');
    if (currentIndex + 1 < deck.length) {
      setCurrentIndex((i) => i + 1);
      return;
    }

    // Error-retry mastery loop for learning packs
    if (hasRetryLoop && retryQueue.length > 0) {
      if (firstPassScore === null) {
        firstAnswers.current = selectedByIdx;
        firstDeck.current = deck;
        setFirstPassScore(summary.score);
      }
      const nextRetry = [...retryQueue];
      setRetryQueue([]);
      setDeck(nextRetry);
      setInRetryRound(true);
      setCurrentIndex(0);
      setSelectedByIdx({});
      hapticNotify('warning');
      return;
    }

    setFinished(true);
  };

  const handleRestart = () => {
    resetVocabulary();
    firstAnswers.current = null;
    firstDeck.current = null;
    setConfirmExit(false);
    setExamFilter('mistakes');
    setDeck(questions.map(q => shuffleOptions(q)));
    setInRetryRound(false);
    setRetryQueue([]);
    setFirstPassScore(null);
    setCurrentIndex(0);
    setSelectedByIdx({});
    setFinished(false);
    setTimeLeft(EXAM_QUESTION_SECONDS);
    startedAtRef.current = Date.now();
    savedResultRef.current = false;
  };

  if (deck.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center px-4">
        <CheckCircle2 className="w-12 h-12 text-emerald-400 mb-3" />
        <h2 className="text-lg font-bold text-white">Здесь пока пусто</h2>
        <p className="text-sm text-slate-400 mt-1 mb-5">
          {mode.type === 'mistakes'
            ? 'У вас нет неразобранных ошибок!'
            : 'В этой подборке пока нет вопросов.'}
        </p>
        <button
          type="button"
          onClick={onExit}
          className="rounded-2xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 cursor-pointer"
        >
          {planSpec ? 'К плану' : 'На главную'}
        </button>
      </div>
    );
  }

  // ================== FINISHED SUMMARY SCREEN ==================
  if (finished) {
    const shownScore = firstPassScore ?? summary.score;
    const shownTotal = questions.length;
    const passed = summary.passed;
    const answers = firstAnswers.current ?? selectedByIdx;
    const reviewItems = (firstDeck.current ?? deck)
      .map((q, idx) => ({ q, idx, picked: answers[idx] ?? null }))
      .filter((item) => (examFilter === 'all' ? true : item.picked !== item.q.correctIndex));

    const requiredText = planSpec?.passScore
      ? `Цель: ≥ ${planSpec.passScore}/${shownTotal}`
      : planSpec?.passRatio
        ? `Нужно: ≥ ${Math.round(planSpec.passRatio * 100)}%`
        : isExam
          ? 'Порог ATTT: 24/30'
          : null;

    return (
      <div className="space-y-4 pb-24">
        <div
          className={`rounded-3xl border p-5 text-center shadow-xl ${
            passed
              ? 'border-emerald-500/40 bg-gradient-to-b from-emerald-950/60 to-slate-900'
              : 'border-rose-500/40 bg-gradient-to-b from-rose-950/50 to-slate-900'
          }`}
        >
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-slate-950/70 border border-slate-700">
            {passed ? (
              <Trophy className="w-8 h-8 text-emerald-400" />
            ) : (
              <XCircle className="w-8 h-8 text-rose-400" />
            )}
          </div>
          <div className="text-2xl font-extrabold font-ar text-white" dir="rtl">
            {passed ? 'ممتاز — أحسنت!' : 'حاول مجدداً'}
          </div>
          <h1 className="text-lg font-bold text-white mt-1">
            {planSpec
              ? passed
                ? `День ${planSpec.day} закреплён!`
                : `День ${planSpec.day}: нужно повторить`
              : isExam
                ? passed
                  ? 'Экзамен ATTT сдан!'
                  : 'Пока не хватает до 24/30'
                : 'Тренировка завершена!'}
          </h1>
          <div className="mt-3 text-4xl font-black tracking-tight text-white">
            {shownScore} <span className="text-xl text-slate-400 font-semibold">/ {shownTotal}</span>
          </div>
          {hasRetryLoop && firstPassScore !== null && (
            <p className="text-xs text-emerald-300 mt-1 font-semibold">
              Все ошибки исправлены. Ниже — разбор первой попытки {firstPassScore}/{shownTotal}
            </p>
          )}
          {requiredText && (
            <p className="text-xs text-slate-300 mt-1">
              {requiredText}
              {!passed && ' — разбери ошибки ниже и пройди тест заново, чтобы перейти дальше.'}
            </p>
          )}

          <div className="mt-5 grid grid-cols-2 gap-2">
            {planSpec && passed && planSpec.day < 60 ? (
              <>
                <button
                  type="button"
                  onClick={onExit}
                  className="rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-2.5 text-sm font-semibold text-white cursor-pointer"
                >
                  К плану
                </button>
                <button
                  type="button"
                  onClick={() => onStartNextPlanDay(planSpec.day + 1)}
                  className="rounded-2xl bg-emerald-500 hover:bg-emerald-400 px-3 py-2.5 text-sm font-bold text-slate-950 cursor-pointer"
                >
                  День {planSpec.day + 1} →
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="flex items-center justify-center gap-1.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-2.5 text-sm font-semibold text-white cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Заново
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="rounded-2xl bg-emerald-500 hover:bg-emerald-400 px-3 py-2.5 text-sm font-bold text-slate-950 cursor-pointer"
                >
                  {planSpec ? 'К плану' : 'На главную'}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Review filter */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setExamFilter('mistakes')}
            className={`flex-1 rounded-xl py-2 text-xs font-bold border transition cursor-pointer ${
              examFilter === 'mistakes'
                ? 'bg-rose-500/20 border-rose-500/40 text-rose-200'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            Ошибки ({shownTotal - shownScore})
          </button>
          <button
            type="button"
            onClick={() => setExamFilter('all')}
            className={`flex-1 rounded-xl py-2 text-xs font-bold border transition cursor-pointer ${
              examFilter === 'all'
                ? 'bg-sky-500/20 border-sky-500/40 text-sky-200'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            Все ({shownTotal})
          </button>
        </div>

        <div className="space-y-3">
          {reviewItems.length === 0 ? (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center text-sm text-emerald-200 font-semibold">
              Идеально! Все вопросы решены без ошибок.
            </div>
          ) : (
            reviewItems.map(({ q, idx, picked }) => {
              const isCorrect = picked === q.correctIndex;
              return (
                <div
                  key={`${q.id}_${idx}`}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-400">
                      #{idx + 1} • {CATEGORY_MAP[q.category].titleRu}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isCorrect
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {isCorrect ? 'Верно' : picked === null ? 'Время вышло' : 'Ошибка'}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-white font-ar text-right" dir="rtl">
                    {buildHighlightedSegments(q.questionAr, []).map(renderPlainSegment)}
                  </p>
                  <p className="text-xs text-slate-300">{q.questionRu}</p>
                  {!isCorrect && picked !== null && (
                    <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 px-3 py-1.5 text-xs text-rose-200">
                      Ваш ответ: <span className="font-ar font-semibold" dir="rtl">{buildHighlightedSegments(q.options[picked].ar, []).map(renderPlainSegment)}</span> — {q.options[picked].ru}
                    </div>
                  )}
                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3 py-1.5 text-xs text-emerald-200">
                    Правильно: <span className="font-ar font-semibold" dir="rtl">{buildHighlightedSegments(q.options[q.correctIndex].ar, []).map(renderPlainSegment)}</span> — {q.options[q.correctIndex].ru}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/70 rounded-xl p-2.5 border border-slate-800">
                    {q.explanationRu}
                  </p>
                  <Reference id={q.id} />
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  // ================== ACTIVE QUESTION SCREEN ==================
  const isBookmarked = bookmarkIds.includes(currentQuestion.id);
  const categoryMeta = CATEGORY_MAP[currentQuestion.category];
  const progressPct = ((currentIndex + 1) / deck.length) * 100;
  const canToggleRu = !isExam && !hideRuInitially;
  const speechSupported = isArabicSpeechSupported();
  const showVocabHints = !isExam && (isAnswered || !hideRuInitially);
  const segments = buildHighlightedSegments(currentQuestion.questionAr, showVocabHints ? currentQuestion.keyTerms : []);
  const toggleTerm = (idx: number) => {
    setShowKeyTerms(true);
    setActiveTermIdx(prev => prev === idx ? null : idx);
  };
  const playQuestion = (slow: boolean) => {
    if (speaking && !slow) {
      stopSpeech();
      setSpeaking(false);
      return;
    }
    setSpeaking(speakArabic(currentQuestion.questionAr, slow, () => setSpeaking(false)));
  };
  const shouldShowRu =
    !isExam &&
    (isAnswered || (!hideRuInitially && (translationMode === 'always' || showRuLocal)));

  const exitDialog = confirmExit && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="exit-title" aria-describedby="exit-detail"
        onKeyDown={event => { if (event.key === 'Escape') setConfirmExit(false); }}
        className="w-full max-w-sm rounded-3xl border border-slate-700 bg-slate-900 p-5 shadow-xl">
        <h2 id="exit-title" className="text-lg font-bold text-white">Прервать экзамен?</h2>
        <p id="exit-detail" className="mb-5 mt-1 text-sm text-slate-300">Текущий прогресс попытки не сохранится.</p>
        <div className="flex gap-2 text-sm font-bold">
          <button type="button" autoFocus onClick={() => setConfirmExit(false)}
            className="flex-1 cursor-pointer rounded-xl bg-emerald-500 px-3 py-3 text-slate-950">
            Продолжить экзамен
          </button>
          <button type="button" onClick={onExit}
            className="cursor-pointer rounded-xl bg-rose-500/15 px-4 py-3 text-rose-200">
            Выйти
          </button>
        </div>
      </div>
    </div>
  );

  const activeQuestion = (
    <div className="space-y-3 pb-24" inert={confirmExit}>
      {/* Top toolbar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={requestExit}
          className="inline-flex items-center gap-1 rounded-xl bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Назад
        </button>

        <div className="flex items-center gap-2">
          {isTimedExam ? (
            <span
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-extrabold tabular-nums ${
                timeLeft <= 7
                  ? 'border-rose-500/50 bg-rose-500/20 text-rose-200 animate-pulse'
                  : 'border-amber-500/35 bg-amber-500/15 text-amber-200'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              {timeLeft}с
            </span>
          ) : (
            canToggleRu && (
              <button
                type="button"
                onClick={() =>
                  onChangeTranslationMode(translationMode === 'always' ? 'toggle' : 'always')
                }
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                  translationMode === 'always'
                    ? 'border-sky-500/40 bg-sky-500/15 text-sky-200'
                    : 'border-slate-700 bg-slate-900 text-slate-300'
                }`}
              >
                <Languages className="w-3.5 h-3.5" />
                {translationMode === 'always' ? 'RU: Всегда' : 'RU: По кнопке'}
              </button>
            )
          )}

          <button
            type="button"
            onClick={() => onToggleBookmark(currentQuestion.id)}
            aria-label="Добавить в закладки"
            className={`rounded-xl border p-1.5 transition cursor-pointer ${
              isBookmarked
                ? 'border-amber-500/40 bg-amber-500/20 text-amber-300'
                : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Retry loop banner */}
      {inRetryRound && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-200">
          <RefreshCw className="w-3.5 h-3.5 flex-shrink-0" />
          Дожим ошибок! Закройте эти вопросы верно для 100% усвоения.
        </div>
      )}

      {/* Progress bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[11px]">
          <span className={`px-2 py-0.5 rounded-md border font-semibold ${categoryMeta.badgeBg}`}>
            {planSpec ? `День ${planSpec.day} • ${categoryMeta.titleRu}` : categoryMeta.titleRu}
          </span>
          <span className="font-bold text-slate-300 tabular-nums">
            {currentIndex + 1} / {deck.length}
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              inRetryRound ? 'bg-amber-400' : isExam ? 'bg-amber-400' : 'bg-emerald-400'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <TrafficVisual visual={currentQuestion.visual} revealed={!isExam && isAnswered} />

      <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/95 p-3.5 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-300">
            Вопрос <span className="ml-1 text-sky-300">AR</span>
          </span>
          {speechSupported && (
            <div className="flex gap-1.5 text-xs font-semibold text-sky-200">
              <button type="button" onClick={() => playQuestion(false)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-sky-500/10 px-2.5 py-2 hover:bg-sky-500/15">
                {speaking ? <Square className="size-3.5" /> : <Volume2 className="size-4" />}
                {speaking ? 'Остановить' : 'Озвучить'}
              </button>
              <button type="button" onClick={() => playQuestion(true)} aria-label="Озвучить медленно, 0.8×"
                className="cursor-pointer rounded-xl bg-slate-800 px-2.5 py-2 hover:bg-slate-700">
                0.8×
              </button>
            </div>
          )}
        </div>

        <p dir="rtl" lang="ar" className="text-[19px] font-bold font-ar text-right leading-[1.95] text-white">
          {segments.map((seg, i) => {
            const idx = seg.termIndex;
            if (idx === null) return renderPlainSegment(seg, i);
            const palette = TERM_PALETTE[idx % TERM_PALETTE.length];
            const active = activeTermIdx === idx;
            return (
              <button key={i} type="button" aria-pressed={active} onClick={() => toggleTerm(idx)}
                className={`inline max-w-full cursor-pointer rounded-md border-b-2 px-1 align-baseline leading-[1.55] transition-colors ${active ? palette.inlineActive : palette.inline}`}>
                {seg.text}
              </button>
            );
          })}
        </p>

        {showVocabHints && currentQuestion.keyTerms.length > 0 && (
          <div className="border-t border-slate-800 pt-1">
            <button type="button" aria-expanded={showKeyTerms} onClick={() => setShowKeyTerms(v => !v)}
              className="flex w-full cursor-pointer items-center justify-between gap-1 py-2 text-left text-xs font-medium text-slate-300">
              Слова в вопросе — нажмите на выделение
              <ChevronDown className={`size-4 shrink-0 transition-transform ${showKeyTerms ? 'rotate-180' : ''}`} />
            </button>
            {showKeyTerms && (
              <div className="space-y-1.5">
                {currentQuestion.keyTerms.map((term, idx) => {
                  const palette = TERM_PALETTE[idx % TERM_PALETTE.length];
                  const active = activeTermIdx === idx;
                  return (
                    <div key={term.ar}
                      className={`@container flex items-center rounded-xl border transition-colors ${active ? palette.chipActive : palette.chip}`}>
                      <button type="button" aria-pressed={active} onClick={() => toggleTerm(idx)}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 px-2.5 py-2 text-left @max-[310px]:grid @max-[310px]:grid-cols-[auto_1fr] @max-[310px]:gap-y-0.5">
                        <span className={`size-2 shrink-0 rounded-full ${palette.dot}`} />
                        <span className="min-w-0 flex-1 wrap-anywhere text-xs font-semibold text-slate-100 @max-[310px]:col-start-2 @max-[310px]:row-start-2">
                          {term.ru}
                          {term.translit && (
                            <span className="mt-0.5 block text-[11px] font-normal text-slate-400">[{term.translit}]</span>
                          )}
                        </span>
                        <span dir="rtl" lang="ar" className="max-w-[47%] font-ar text-base font-bold @max-[310px]:max-w-full">{term.ar}</span>
                      </button>
                      {speechSupported && (
                        <button type="button" aria-label={`Озвучить ${term.ar}`}
                          className="mr-1 grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg hover:bg-white/10"
                          onClick={event => {
                            event.stopPropagation();
                            setSpeaking(false);
                            speakArabic(term.ar, true);
                          }}>
                          <Volume2 className="size-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {shouldShowRu && (
          <p dir="ltr" className="rounded-xl bg-slate-950/65 border border-slate-800/80 px-3 py-2 text-sm text-sky-100 leading-snug">
            {currentQuestion.questionRu}
          </p>
        )}

        {!isExam && hideRuInitially && !isAnswered && (
          <p className="text-xs text-amber-300/90">Перевод, словарь и разбор откроются после ответа.</p>
        )}

        {canToggleRu && translationMode !== 'always' && !isAnswered && (
          <button type="button" onClick={() => setShowRuLocal(v => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200">
            {showRuLocal ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
            {showRuLocal ? 'Скрыть перевод' : 'Показать перевод RU'}
          </button>
        )}
      </div>

      {/* Options */}
      <div className="space-y-2.5">
        {currentQuestion.options.map((opt, idx) => {
          const isPicked = selectedOption === idx;
          const isRight = idx === currentQuestion.correctIndex;

          let cardStyle =
            'border-slate-800 bg-slate-900 hover:border-slate-600 active:scale-[0.99] text-slate-100';
          let badgeStyle = 'bg-slate-800 text-slate-300 border-slate-700';

          if (!isExam && isAnswered) {
            if (isRight) {
              cardStyle = 'border-emerald-500 bg-emerald-500/15 text-white';
              badgeStyle = 'bg-emerald-500 text-slate-950 border-emerald-400';
            } else if (isPicked) {
              cardStyle = 'border-rose-500 bg-rose-500/15 text-rose-100';
              badgeStyle = 'bg-rose-500 text-white border-rose-400';
            } else {
              cardStyle = 'border-slate-800/70 bg-slate-900/50 text-slate-400 opacity-75';
            }
          } else if (isExam && isPicked) {
            cardStyle = 'border-sky-400 bg-sky-500/20 text-white';
            badgeStyle = 'bg-sky-400 text-slate-950 border-sky-300';
          }

          return (
            <button
              key={idx}
              type="button"
              data-option={idx}
              disabled={isAnswered}
              onClick={() => handleSelectOption(idx)}
              className={`w-full rounded-2xl border p-3.5 text-right transition cursor-pointer disabled:cursor-default ${cardStyle}`}
            >
              <div className="flex items-start gap-3" dir="rtl">
                <span
                  className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border text-sm font-extrabold font-ar ${badgeStyle}`}
                >
                  {ARABIC_LETTERS[idx] ?? idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div lang="ar" className="font-ar text-[17px] font-semibold leading-[1.8]">
                    {buildHighlightedSegments(opt.ar, []).map(renderPlainSegment)}
                  </div>
                  {shouldShowRu && (
                    <div className="mt-1.5 text-left font-sans text-sm leading-snug text-slate-300" dir="ltr">
                      {opt.ru}
                    </div>
                  )}
                </div>
                {!isExam && isAnswered && isRight && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                )}
                {!isExam && isAnswered && isPicked && !isRight && (
                  <XCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {!isExam && isAnswered && (
        <div className="space-y-3 pt-1">
          <div className="rounded-2xl border border-slate-700 bg-slate-900 p-3.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wide text-emerald-300">
                Разбор по ПДД Туниса
              </span>
              <span
                className={`text-xs font-bold ${
                  selectedOption === currentQuestion.correctIndex
                    ? 'text-emerald-400'
                    : 'text-rose-400'
                }`}
              >
                {selectedOption === currentQuestion.correctIndex ? 'Верно ✓' : 'Ошибка ✕'}
              </span>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{currentQuestion.explanationRu}</p>
            <Reference id={currentQuestion.id} />
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 cursor-pointer"
          >
            {currentIndex + 1 < deck.length
              ? 'Следующий вопрос'
              : hasRetryLoop && retryQueue.length > 0
                ? `Повторить ошибки (${retryQueue.length})`
                : 'Посмотреть результат'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {isExam && (
        <p className="text-center text-[11px] text-slate-500 pt-1">
          Экзамен ATTT: перевод и подсказки скрыты до окончания 30 вопросов.
        </p>
      )}
    </div>
  );

  return <>{activeQuestion}{exitDialog}</>;
};
