import React, { useEffect, useMemo, useState } from 'react';
import { BookText, Check, Layers, RotateCw, Search, Volume2 } from 'lucide-react';
import { isArabicSpeechSupported, speakArabic, stopSpeech } from '../lib/speech';
import { GLOSSARY_TERMS } from '../data/glossary';
import { hapticImpact, hapticNotify } from '../lib/telegram';
import { GlossaryCategory } from '../types';

interface GlossaryViewProps {
  learnedIds: string[];
  onSetLearned: (termId: string, learned: boolean) => void;
}

const FILTER_TABS: Array<{ id: 'all' | GlossaryCategory; label: string }> = [
  { id: 'all', label: 'Все' },
  { id: 'signs_road', label: 'Знаки и дорога' },
  { id: 'maneuvers_priority', label: 'Манёвры' },
  { id: 'speed_lights', label: 'Скорость и свет' },
  { id: 'penalties_docs', label: 'Штрафы и ДТП' },
  { id: 'vehicle_hazmat', label: 'Груз, ТО и ADR' },
];

export const GlossaryView: React.FC<GlossaryViewProps> = ({ learnedIds, onSetLearned }) => {
  const [subMode, setSubMode] = useState<'list' | 'cards'>('list');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | GlossaryCategory>('all');
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((t) => {
      if (category !== 'all' && t.category !== category) return false;
      if (!q) return true;
      return (
        t.ar.includes(query.trim()) ||
        t.ru.toLowerCase().includes(q) ||
        t.translitRu.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  const deck = useMemo(() => {
    const pool = filteredTerms.filter((t) => !learnedIds.includes(t.id));
    return pool.length > 0 ? pool : filteredTerms;
  }, [filteredTerms, learnedIds]);

  const activeCard = deck[cardIdx % Math.max(1, deck.length)];
  const speechSupported = isArabicSpeechSupported();
  useEffect(() => stopSpeech, [subMode, cardIdx, activeCard?.id, filteredTerms]);

  const speaker = (text: string) => speechSupported && (
    <button type="button" aria-label="Озвучить термин"
      className="shrink-0 cursor-pointer rounded-xl bg-sky-500/10 p-2 text-sky-200 hover:bg-sky-500/15"
      onClick={event => {
        event.stopPropagation();
        speakArabic(text);
      }}>
      <Volume2 className="h-4 w-4" />
    </button>
  );

  const handleCardAnswer = (learned: boolean) => {
    if (!activeCard) return;
    hapticNotify(learned ? 'success' : 'warning');
    onSetLearned(activeCard.id, learned);
    setFlipped(false);
    window.setTimeout(() => {
      setCardIdx((i) => i + 1);
    }, 150);
  };

  return (
    <div className="space-y-3 pb-24">
      {/* Header */}
      <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 to-violet-950/40 p-4">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div>
            <h1 className="text-lg font-bold text-white">Словарь ATTT</h1>
            <p className="text-xs text-slate-400">
              Выучено: <span className="text-emerald-300 font-semibold">{learnedIds.length}</span> /{' '}
              {GLOSSARY_TERMS.length} терминов
            </p>
          </div>
          <div className="inline-flex rounded-xl bg-slate-950 border border-slate-800 p-1">
            <button
              type="button"
              onClick={() => {
                hapticImpact('light');
                setSubMode('list');
              }}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                subMode === 'list' ? 'bg-slate-800 text-white' : 'text-slate-400'
              }`}
            >
              <BookText className="w-3.5 h-3.5" />
              Список
            </button>
            <button
              type="button"
              onClick={() => {
                hapticImpact('light');
                setSubMode('cards');
                setFlipped(false);
              }}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                subMode === 'cards' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Карточки
            </button>
          </div>
        </div>

        {/* Category pills */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setCategory(tab.id);
                setCardIdx(0);
                setFlipped(false);
              }}
              className={`flex-shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold border transition cursor-pointer ${
                category === tab.id
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-200'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {subMode === 'list' ? (
        <>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск на русском, транскрипции или عربي..."
              className="w-full rounded-2xl border border-slate-800 bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          <div className="space-y-2">
            {filteredTerms.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center text-sm text-slate-400">
                Ничего не найдено по запросу «{query}».
              </div>
            ) : (
              filteredTerms.map((term) => {
                const isLearned = learnedIds.includes(term.id);
                return (
                  <div
                    key={term.id}
                    className="rounded-2xl border border-slate-800 bg-slate-900/90 px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex-1 text-sm font-bold text-white">{term.ru}</span>
                        <span className="max-w-[50%] text-base font-extrabold font-ar text-emerald-300" dir="rtl">
                          {term.ar}
                        </span>
                        {speaker(term.ar)}
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <span className="text-[11px] text-slate-400">[{term.translitRu}]</span>
                        <button
                          type="button"
                          onClick={() => onSetLearned(term.id, !isLearned)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-bold border transition cursor-pointer ${
                            isLearned
                              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                              : 'bg-slate-950 border-slate-700 text-slate-400'
                          }`}
                        >
                          <Check className="w-3 h-3" />
                          {isLearned ? 'Выучено' : 'Отметить'}
                        </button>
                      </div>
                      {term.noteRu && (
                        <p className="text-[11px] text-amber-300/90 mt-1">{term.noteRu}</p>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      ) : (
        <div className="space-y-4 pt-2">
          {activeCard ? (
            <>
              <div className="text-center text-xs text-slate-400">
                Нажмите на карточку, чтобы увидеть транскрипцию и перевод ({(cardIdx % deck.length) + 1} / {deck.length})
              </div>

              <div
                className="card-flip-scene relative cursor-pointer"
                onClick={() => {
                  hapticImpact('light');
                  setFlipped((f) => !f);
                }}
              >
                <div className="absolute right-3 top-3 z-10">{speaker(activeCard.ar)}</div>
                <div className={`card-flip-inner ${flipped ? 'is-flipped' : ''}`}>
                  {/* Front: Arabic */}
                  <div className="card-face rounded-3xl border border-slate-700 bg-gradient-to-br from-slate-900 to-slate-800 p-6 flex flex-col items-center justify-center text-center shadow-xl">
                    <span className="text-[11px] font-semibold text-slate-400 mb-3">
                      Как переводится на русский?
                    </span>
                    <div className="text-3xl font-extrabold font-ar text-white leading-snug" dir="rtl">
                      {activeCard.ar}
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs text-emerald-300 font-semibold">
                      <RotateCw className="w-3.5 h-3.5" />
                      Нажмите для ответа
                    </span>
                  </div>

                  {/* Back: Russian + translit */}
                  <div className="card-face card-face-back rounded-3xl border border-emerald-500/40 bg-gradient-to-br from-emerald-950/70 to-slate-900 p-6 flex flex-col items-center justify-center text-center shadow-xl">
                    <div className="text-xl font-bold font-ar text-emerald-300 mb-2" dir="rtl">
                      {activeCard.ar}
                    </div>
                    <div className="text-xs text-slate-300 mb-3">[{activeCard.translitRu}]</div>
                    <div className="text-xl font-extrabold text-white">{activeCard.ru}</div>
                    {activeCard.noteRu && (
                      <div className="mt-3 text-[11px] text-amber-200 bg-amber-500/15 border border-amber-500/25 rounded-xl px-3 py-1.5">
                        {activeCard.noteRu}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleCardAnswer(false)}
                  className="rounded-2xl border border-amber-500/35 bg-amber-500/15 hover:bg-amber-500/20 py-3 text-sm font-bold text-amber-200 cursor-pointer"
                >
                  🔄 Повторить
                </button>
                <button
                  type="button"
                  onClick={() => handleCardAnswer(true)}
                  className="rounded-2xl bg-emerald-500 hover:bg-emerald-400 py-3 text-sm font-bold text-slate-950 cursor-pointer"
                >
                  ✅ Помню
                </button>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center text-sm text-slate-400">
              В этой категории нет карточек.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
