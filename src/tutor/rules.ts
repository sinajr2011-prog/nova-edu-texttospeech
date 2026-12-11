import type { Correction } from './types';

/** Arabic letters that Persian writers type by habit. */
export function normalize(text: string): string {
  return text
    .replace(/\u064A/g, 'ی')
    .replace(/\u0643/g, 'ک')
    .replace(/\u200C/g, '\u200C')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

interface GrammarRule {
  find: RegExp;
  exact: boolean;
  fix: (text: string) => string;
  correction: (better: string) => Correction;
}

const GRAMMAR_RULES: GrammarRule[] = [
  {
    find: /(^|[\s،؛])می\s+(?=[آ-ی])/u,
    exact: false,
    fix: (text) => text.replace(/(^|[\s،؛])می\s+(?=[آ-ی])/gu, '$1می'),
    correction: (better) => ({
      kind: 'grammar',
      text: '«می» نشانهٔ استمرار است و به فعل می‌چسبد. بنویس «می‌روم»، نه «می روم».',
      better,
    }),
  },
  {
    find: /[آ-ی]\s+ها(?=[\s،؛.!؟?]|$)/u,
    exact: false,
    fix: (text) => text.replace(/([آ-ی])\s+ها(?=[\s،؛.!؟?]|$)/gu, '$1‌ها'),
    correction: (better) => ({
      kind: 'grammar',
      text: '«ها» نشانهٔ جمع است و به کلمه می‌چسبد: «کتاب‌ها»، نه «کتاب ها».',
      better,
    }),
  },
  {
    find: /ه\s+ی\s+/u,
    exact: false,
    fix: (text) => text.replace(/ه\s+ی\s+/gu, 'هٔ '),
    correction: (better) => ({
      kind: 'grammar',
      text: 'برای اضافه، «ی» را جدا ننویس. بنویس «خانهٔ من».',
      better,
    }),
  },
];

/** Common spoken forms and a more careful written form for each. */
const WORD_CHOICES: Array<{ find: RegExp; better: string; text: string }> = [
  {
    find: /می\s*خوام/u,
    better: 'می‌خواهم',
    text: '«می‌خوام» در گفتار دوستانه رایج است، ولی در تمرین رسمی «می‌خواهم» را بگو.',
  },
  {
    find: /نمی\s*دونم/u,
    better: 'نمی‌دانم',
    text: '«نمی‌دونم» گفتاری است. شکل کتابی آن «نمی‌دانم» است.',
  },
  {
    find: /چطوره\b/u,
    better: 'چطور است',
    text: 'در جملهٔ کامل بگو «چطور است؟» تا فعل جمله پیدا باشد.',
  },
  {
    find: /برم\b/u,
    better: 'بروم',
    text: '«برم» گفتاری است. شکل کامل «بروم» است.',
  },
  {
    find: /بگم\b/u,
    better: 'بگویم',
    text: '«بگم» گفتاری است. شکل کامل «بگویم» است.',
  },
];

const SOUND_HINTS: Array<{ find: RegExp; text: string }> = [
  {
    find: /[ثص]/u,
    text: '«ث» و «ص» را مانند «س» بخوان: «صبح» مانند «سبح».',
  },
  {
    find: /[ذضظ]/u,
    text: '«ذ»، «ض» و «ظ» را مانند «ز» بخوان: «ظهر» مانند «زهر».',
  },
  {
    find: /[طح]/u,
    text: '«ط» مانند «ت» و «ح» مانند «ه» است. «حرف» را نرم بگو.',
  },
  {
    find: /[قغ]/u,
    text: '«ق» و «غ» را از ته گلو بگو، نه مانند «ک» یا «گ».',
  },
  {
    find: /خ/u,
    text: '«خ» را از پشت گلو بگو و هوا را آزاد کن: «خانه».',
  },
];

/**
 * Returns the single most useful correction for one utterance.
 * One line only, on purpose: the learner reads one thing at a time.
 */
export function findCorrection(text: string): Correction | null {
  for (const rule of GRAMMAR_RULES) {
    if (!rule.find.test(text)) continue;
    const better = rule.fix(text);
    if (better !== text) return rule.correction(better);
  }

  const lower = text.toLowerCase();
  for (const choice of WORD_CHOICES) {
    if (choice.find.test(lower)) {
      return {
        kind: 'word-choice',
        text: choice.text,
        better: text.replace(choice.find, choice.better),
      };
    }
  }

  for (const hint of SOUND_HINTS) {
    if (hint.find.test(text)) {
      return { kind: 'pronunciation', text: hint.text };
    }
  }

  return null;
}
