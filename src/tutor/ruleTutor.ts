import { findCorrection, normalize } from './rules';
import type { CorrectionKind, TutorBrain, TutorReply, Turn } from './types';

type Intent = 'greeting' | 'question' | 'introduce' | 'drill' | 'statement';

const STEPS: readonly string[] = [
  'خودت را معرفی کن: «سلام، اسم من ... است.»',
  'یک جمله با «می‌خواهم» بساز.',
  'بگو امروز چه کاری انجام دادی.',
  'دربارهٔ خانواده‌ات یک جمله بگو.',
  'یک پرسش با «آیا» بساز.',
  'دو جمله را با «و» به هم وصل کن.',
  'یک جملهٔ گذشته با «دیروز» بساز.',
  'یک جمله با «چون» بساز و دلیل بده.',
];

function detectIntent(text: string): Intent {
  if (/سلام|درود|وقت بخیر|صبح بخیر/u.test(text)) return 'greeting';
  if (/؟|\?|آیا|چیست|چی\b|چطور|کجا|کدام|چرا|چند/u.test(text)) return 'question';
  if (/اسم(م| من)|هستم|معرفی/u.test(text)) return 'introduce';

  const words = text.split(' ').filter(Boolean);
  if (words.length <= 2) return 'drill';
  return 'statement';
}

function longestWord(text: string): string {
  return text
    .split(/[\s،؛.!؟?]+/u)
    .filter((word) => word.length > 1)
    .sort((a, b) => b.length - a.length)[0] ?? text;
}

function buildReply(intent: Intent, text: string, index: number): string {
  const topic = longestWord(text);

  switch (intent) {
    case 'greeting':
      return 'سلام! خوش آمدی. امروز با هم فارسی تمرین می‌کنیم. یک جملهٔ کوتاه بگو تا شروع کنیم.';
    case 'question':
      return 'پرسش خوبی پرسیدی. من معلم تمرین زبان هستم، نه دانشنامه. پرسش را با «آیا» دوباره بپرس تا ساختارش را تمرین کنیم.';
    case 'introduce':
      return 'خوشبختم. حالا بگو در چه شهری زندگی می‌کنی و چه کاری انجام می‌دهی.';
    case 'drill':
      return index % 2 === 0
        ? 'آفرین. یک بار دیگر آرام و شمرده بگو.'
        : 'خوب بود. حالا همان کلمه را در یک جملهٔ کوتاه بگو.';
    case 'statement':
      return `قبول. دربارهٔ «${topic}» گفتی. حالا جمله را کمی بلندتر بگو و یک دلیل هم اضافه کن.`;
  }
}

function buildNextStep(history: readonly Turn[], correction: ReturnType<typeof findCorrection>): string {
  if (correction?.better) {
    return 'شکل درست را یک بار بلند بخوان، بعد یک جملهٔ تازه با همان ساختار بساز.';
  }
  if (correction) {
    return 'کلمه‌های این جمله را آرام و شمرده تکرار کن.';
  }
  return STEPS[history.length % STEPS.length];
}

/** The learning plan the learner sees. It grows from the errors of this session. */
export function buildPlan(history: readonly Turn[]): string[] {
  const kinds = new Set<CorrectionKind>();
  for (const turn of history) {
    if (turn.correction) kinds.add(turn.correction.kind);
  }

  const plan: string[] = [];

  if (kinds.has('grammar')) plan.push('پیوند «می» و «ها» به فعل و اسم');
  if (kinds.has('word-choice')) plan.push('گفتاری و کتابی: «می‌خوام» و «می‌خواهم»');
  if (kinds.has('pronunciation')) plan.push('تمرین صداها: ث/س/ص، ذ/ز/ض/ظ، ق/غ');

  if (plan.length === 0) {
    plan.push(history.length === 0 ? 'شروع: معارفه و جمله‌های کوتاه' : 'جمله‌های کوتاه و روشن');
  }

  plan.push(STEPS[history.length % STEPS.length]);
  return plan.slice(0, 3);
}

export const ruleTutor: TutorBrain = {
  id: 'rule-tutor-v1',

  async respond(utterance: string, history: readonly Turn[]): Promise<TutorReply> {
    const text = normalize(utterance);
    const intent = detectIntent(text);
    const correction = findCorrection(text);

    return {
      reply: buildReply(intent, text, history.length),
      correction,
      nextStep: buildNextStep(history, correction),
    };
  },
};
