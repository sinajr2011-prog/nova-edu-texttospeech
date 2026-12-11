interface RecognitionAlternative {
  transcript: string;
}

interface RecognitionResult {
  readonly length: number;
  readonly [index: number]: RecognitionAlternative;
}

interface RecognitionEvent {
  readonly results: {
    readonly length: number;
    readonly [index: number]: RecognitionResult;
  };
}

interface RecognitionErrorEvent {
  readonly error: string;
}

interface RecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

type RecognitionConstructor = new () => RecognitionLike;

export interface RecognitionSession {
  stop(): void;
}

function constructor(): RecognitionConstructor | null {
  const scope = window as unknown as Record<string, unknown>;
  const found = scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
  return typeof found === 'function' ? (found as RecognitionConstructor) : null;
}

export function isRecognitionSupported(): boolean {
  return constructor() !== null;
}

function errorMessage(code: string): string {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'دسترسی به میکروفون داده نشد. متن فارسی را تایپ کن.';
    case 'no-speech':
      return 'صدایی نشنیدم. یک بار دیگر بگو یا متن را تایپ کن.';
    case 'network':
      return 'شنیدار به شبکه دسترسی نداشت. متن را تایپ کن.';
    default:
      return 'شنیدار کار نکرد. متن را تایپ کن.';
  }
}

/**
 * Browser speech recognition in Persian. Returns `null` when the browser
 * has no support, so the caller can fall back to the text box.
 */
export function startPersianRecognition(handlers: {
  onText(text: string): void;
  onEnd(): void;
  onError(message: string): void;
}): RecognitionSession | null {
  const Ctor = constructor();
  if (!Ctor) return null;

  const recognition = new Ctor();
  recognition.lang = 'fa-IR';
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onresult = (event) => {
    const result = event.results[event.results.length - 1];
    const text = result?.[0]?.transcript?.trim();
    if (text) handlers.onText(text);
  };
  recognition.onerror = (event) => handlers.onError(errorMessage(event.error));
  recognition.onend = () => handlers.onEnd();

  recognition.start();
  return { stop: () => recognition.stop() };
}
