import type { Question } from '../types';

export function shuffleOptions(q: Question, random = Math.random): Question {
  const options = q.options.slice();
  const correct = options[q.correctIndex];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return { ...q, options, correctIndex: options.indexOf(correct) };
}
