let active: SpeechSynthesisUtterance | null = null;

export function isArabicSpeechSupported(): boolean {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
    const synth = window.speechSynthesis;
    return typeof window.SpeechSynthesisUtterance === 'function' &&
      typeof synth?.speak === 'function' && typeof synth.cancel === 'function';
  } catch {
    return false;
  }
}

export function stopSpeech(): void {
  active = null;
  try {
    if (isArabicSpeechSupported()) window.speechSynthesis.cancel();
  } catch {
    // Some WebViews expose the API but reject calls.
  }
}

export function speakArabic(text: string, slow = false, onFinish?: () => void): boolean {
  if (!isArabicSpeechSupported() || !text.trim()) return false;
  stopSpeech();
  try {
    const synth = window.speechSynthesis;
    const voices = synth.getVoices?.() ?? [];
    const voice = voices.find(v => /^ar-TN$/i.test(v.lang))
      ?? voices.find(v => /^ar-SA$/i.test(v.lang))
      ?? voices.find(v => /^ar-/i.test(v.lang));
    const utterance = new window.SpeechSynthesisUtterance(text);
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang || 'ar-TN';
    utterance.rate = slow ? 0.78 : 1;
    const finish = () => {
      if (active !== utterance) return;
      active = null;
      onFinish?.();
    };
    utterance.onend = finish;
    utterance.onerror = event => {
      if (active !== utterance) return;
      // A WebView can return an empty voice list while its engine is loading.
      if (!voice && utterance.lang === 'ar-TN' && event.error === 'language-unavailable') {
        utterance.lang = 'ar-SA';
        try {
          synth.speak(utterance);
          return;
        } catch {
          // Restore the play button if the fallback is unavailable too.
        }
      }
      finish();
    };
    active = utterance;
    synth.speak(utterance);
    return true;
  } catch {
    active = null;
    return false;
  }
}
