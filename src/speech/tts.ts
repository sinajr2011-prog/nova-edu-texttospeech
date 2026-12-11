/**
 * Persian speech output.
 *
 * Today: the browser voice (Web Speech API). A `fa-IR` voice is used when the
 * browser has one.
 *
 * Later: to add a local model such as Piper, write a new object that implements
 * `TtsEngine`, play the model's audio, and return it from `createTts()`. No
 * other file changes. No cloud key is needed, and none belongs in this repo.
 */

export type TtsStatus = 'ready' | 'no-persian-voice' | 'unsupported';

export interface TtsEngine {
  readonly id: string;
  speak(text: string): Promise<void>;
  stop(): void;
}

function synth(): SpeechSynthesis | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  return window.speechSynthesis;
}

export function findPersianVoice(): SpeechSynthesisVoice | null {
  const voices = synth()?.getVoices() ?? [];
  return voices.find((voice) => voice.lang.toLowerCase().startsWith('fa')) ?? null;
}

export function ttsStatus(): TtsStatus {
  if (!synth()) return 'unsupported';
  return findPersianVoice() ? 'ready' : 'no-persian-voice';
}

export function persianVoiceLabel(): string {
  const voice = findPersianVoice();
  return voice ? voice.name : '';
}

export function createTts(): TtsEngine {
  const speech = synth();

  return {
    id: 'browser-webspeech',
    speak(text: string): Promise<void> {
      if (!speech || !text) return Promise.resolve();

      speech.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voice = findPersianVoice();
      if (voice) utterance.voice = voice;
      utterance.lang = voice?.lang ?? 'fa-IR';
      utterance.rate = 0.95;

      return new Promise((resolve) => {
        // Some browsers never fire `onend`. The timer keeps the UI free.
        const guard = window.setTimeout(() => resolve(), 15000);
        const done = () => {
          window.clearTimeout(guard);
          resolve();
        };

        utterance.onend = done;
        utterance.onerror = done;
        speech.speak(utterance);
      });
    },
    stop(): void {
      speech?.cancel();
    },
  };
}
