import type { KeyTermRef } from '../types';

const tashkeel = /[\u064B-\u065F\u0670\u0640]/g;

export function stripArabicTashkeel(text: string): string {
  return text.replace(tashkeel, '');
}

export function termExistsInText(text: string, termAr: string): boolean {
  const term = stripArabicTashkeel(termAr).trim();
  return term.length > 0 && stripArabicTashkeel(text).includes(term);
}

export interface TextSegment {
  text: string;
  termIndex: number | null;
  isLtrToken?: boolean;
}

function appendPlain(segments: TextSegment[], text: string) {
  let cursor = 0;
  for (const token of text.matchAll(/\([A-Za-z][^)]*\)|[A-Za-z][A-Za-z0-9'’./-]*/g)) {
    if (cursor < token.index) segments.push({ text: text.slice(cursor, token.index), termIndex: null });
    segments.push({ text: token[0], termIndex: null, isLtrToken: true });
    cursor = token.index + token[0].length;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), termIndex: null });
}

export function buildHighlightedSegments(text: string, keyTerms: KeyTermRef[]): TextSegment[] {
  const segments: TextSegment[] = [];
  if (!keyTerms.length) {
    appendPlain(segments, text);
    return segments;
  }

  const plain = stripArabicTashkeel(text);
  // Each end offset points to the next base character, keeping trailing marks on the match.
  const offsets: number[] = [];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === plain[offsets.length]) offsets.push(i);
  }
  offsets.push(text.length);

  const terms = keyTerms.map(({ ar }, termIndex) => ({
    term: stripArabicTashkeel(ar).trim(), termIndex,
  })).filter(({ term }) => term.length).sort((a, b) => b.term.length - a.term.length);

  const matches: { start: number; end: number; termIndex: number }[] = [];
  for (const { term, termIndex } of terms) {
    for (let start = plain.indexOf(term); start !== -1; start = plain.indexOf(term, start + 1)) {
      const end = start + term.length;
      if (!matches.some(m => start < m.end && end > m.start)) matches.push({ start, end, termIndex });
    }
  }

  let cursor = 0;
  for (const { start, end, termIndex } of matches.sort((a, b) => a.start - b.start)) {
    appendPlain(segments, text.slice(cursor, offsets[start]));
    segments.push({ text: text.slice(offsets[start], offsets[end]), termIndex });
    cursor = offsets[end];
  }
  appendPlain(segments, text.slice(cursor));
  return segments;
}

export const TERM_PALETTE = [
  {
    inline: 'border-emerald-400/80 bg-emerald-400/10 text-emerald-200',
    inlineActive: 'border-emerald-300 bg-emerald-400/25 text-emerald-100 ring-2 ring-emerald-300/60',
    chip: 'border-emerald-400/35 bg-emerald-400/5 text-emerald-200',
    chipActive: 'border-emerald-300 bg-emerald-400/15 text-emerald-100 ring-1 ring-emerald-300/50',
    dot: 'bg-emerald-400',
  },
  {
    inline: 'border-amber-400/80 bg-amber-400/10 text-amber-200',
    inlineActive: 'border-amber-300 bg-amber-400/25 text-amber-100 ring-2 ring-amber-300/60',
    chip: 'border-amber-400/35 bg-amber-400/5 text-amber-200',
    chipActive: 'border-amber-300 bg-amber-400/15 text-amber-100 ring-1 ring-amber-300/50',
    dot: 'bg-amber-400',
  },
  {
    inline: 'border-sky-400/80 bg-sky-400/10 text-sky-200',
    inlineActive: 'border-sky-300 bg-sky-400/25 text-sky-100 ring-2 ring-sky-300/60',
    chip: 'border-sky-400/35 bg-sky-400/5 text-sky-200',
    chipActive: 'border-sky-300 bg-sky-400/15 text-sky-100 ring-1 ring-sky-300/50',
    dot: 'bg-sky-400',
  },
  {
    inline: 'border-violet-400/80 bg-violet-400/10 text-violet-200',
    inlineActive: 'border-violet-300 bg-violet-400/25 text-violet-100 ring-2 ring-violet-300/60',
    chip: 'border-violet-400/35 bg-violet-400/5 text-violet-200',
    chipActive: 'border-violet-300 bg-violet-400/15 text-violet-100 ring-1 ring-violet-300/50',
    dot: 'bg-violet-400',
  },
] as const;
