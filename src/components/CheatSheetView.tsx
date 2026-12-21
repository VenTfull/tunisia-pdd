import React, { useState } from 'react';
import { BookOpenCheck, ChevronDown, Info } from 'lucide-react';
import { CHEAT_SHEETS } from '../data/cheatsheets';
import { CheatSheetRow } from '../types';

const accentClass = (accent: CheatSheetRow['accent']) => {
  switch (accent) {
    case 'emerald':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    case 'amber':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    case 'rose':
      return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
    case 'sky':
    default:
      return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
  }
};

export const CheatSheetView: React.FC = () => {
  const [openId, setOpenId] = useState<string>(CHEAT_SHEETS[0].id);

  return (
    <div className="space-y-3 pb-24">
      <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 to-sky-950/40 p-4">
        <div className="flex items-center gap-2 text-sky-300 text-xs font-semibold mb-1">
          <BookOpenCheck className="w-4 h-4" />
          <span>Только законы Туниса (ATTT صنف ب)</span>
        </div>
        <h1 className="text-lg font-bold text-white">Шпаргалки ПДД Туниса</h1>
        <p className="text-xs text-slate-400 mt-1">
          Главные цифры, которые чаще всего спрашивают на экзамене: скорости, дистанции, баллы, алкоголь и номера экстренных служб.
        </p>
      </div>

      <div className="space-y-2.5">
        {CHEAT_SHEETS.map((section) => {
          const isOpen = openId === section.id;
          return (
            <div
              key={section.id}
              className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/90"
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? '' : section.id)}
                className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left cursor-pointer hover:bg-slate-800/40 transition"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white">{section.titleRu}</div>
                  <div className="text-xs text-slate-400 font-ar text-right mt-0.5" dir="rtl">
                    {section.titleAr}
                  </div>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 flex-shrink-0 transition-transform ${
                    isOpen ? 'rotate-180 text-emerald-400' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="border-t border-slate-800 px-3.5 pb-3.5 pt-2.5 space-y-2">
                  {section.subtitleRu && (
                    <p className="text-[11px] text-slate-400 pb-1">{section.subtitleRu}</p>
                  )}

                  {section.rows.map((row, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 rounded-xl bg-slate-950/70 border border-slate-800/80 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-200">{row.labelRu}</div>
                        <div className="text-[11px] text-slate-400 font-ar" dir="rtl">
                          {row.labelAr}
                        </div>
                      </div>
                      <span
                        className={`flex-shrink-0 rounded-lg border px-2.5 py-1 text-xs font-bold whitespace-nowrap ${accentClass(
                          row.accent
                        )}`}
                      >
                        {row.value}
                      </span>
                    </div>
                  ))}

                  {section.tipRu && (
                    <div className="flex items-start gap-2 rounded-xl bg-amber-500/10 border border-amber-500/25 px-3 py-2.5 text-xs text-amber-200">
                      <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-400" />
                      <p className="leading-relaxed">{section.tipRu}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
