import type { Turn } from '../tutor/types';

const KEY = 'nova-edu-texttospeech:session:v1';

export function loadTurns(): Turn[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Turn[]) : [];
  } catch {
    return [];
  }
}

export function saveTurns(turns: readonly Turn[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(turns));
  } catch {
    // A full or blocked storage must not stop the lesson.
  }
}

export function clearTurns(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Same as above.
  }
}

export function toPlainText(turns: readonly Turn[]): string {
  return turns
    .map((turn, index) => {
      const correction = turn.correction
        ? `اصلاح (${turn.correction.kind}): ${turn.correction.text}${
            turn.correction.better ? `\nشکل بهتر: ${turn.correction.better}` : ''
          }`
        : 'اصلاح: نداشت';
      return [
        `#${index + 1}`,
        `زبان‌آموز: ${turn.learner}`,
        `معلم: ${turn.reply}`,
        correction,
        `تمرین بعدی: ${turn.nextStep}`,
      ].join('\n');
    })
    .join('\n\n');
}
