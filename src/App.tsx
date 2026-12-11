import { useEffect, useMemo, useRef, useState } from 'react';
import { buildPlan, createTutor } from './tutor';
import type { Turn } from './tutor/types';
import { isRecognitionSupported, startPersianRecognition } from './speech/recognition';
import type { RecognitionSession } from './speech/recognition';
import { createTts, persianVoiceLabel, ttsStatus } from './speech/tts';
import type { TtsEngine, TtsStatus } from './speech/tts';
import { clearTurns, loadTurns, saveTurns, toPlainText } from './session/log';
import { MicButton } from './ui/MicButton';
import { CorrectionCard } from './ui/CorrectionCard';
import { SessionLog } from './ui/SessionLog';

const VOICE_LABEL: Record<TtsStatus, string> = {
  ready: 'صدای فارسی آماده است',
  'no-persian-voice': 'مرورگر صدای فارسی ندارد',
  unsupported: 'مرورگر صدا ندارد',
};

export default function App() {
  const tutor = useMemo(() => createTutor(), []);
  const tts = useRef<TtsEngine | null>(null);
  tts.current ??= createTts();

  const [turns, setTurns] = useState<Turn[]>(() => loadTurns());
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState('');
  const [voiceState, setVoiceState] = useState<TtsStatus>(() => ttsStatus());
  const recognition = useRef<RecognitionSession | null>(null);
  const textBox = useRef<HTMLTextAreaElement | null>(null);

  const recognitionSupported = isRecognitionSupported();
  const latest = turns[turns.length - 1];
  const plan = buildPlan(turns);

  useEffect(() => {
    saveTurns(turns);
  }, [turns]);

  useEffect(() => {
    const speech = window.speechSynthesis;
    if (!speech) return;
    const refresh = () => setVoiceState(ttsStatus());
    refresh();
    speech.addEventListener('voiceschanged', refresh);
    return () => speech.removeEventListener('voiceschanged', refresh);
  }, []);

  async function submit(text: string) {
    const utterance = text.trim();
    if (!utterance || busy) return;

    setBusy(true);
    setNotice('');

    let replyText = '';
    try {
      const answer = await tutor.respond(utterance, turns);
      const turn: Turn = { learner: utterance, ...answer, at: Date.now() };
      replyText = answer.reply;
      setTurns((previous) => [...previous, turn]);
      setDraft('');
    } finally {
      setBusy(false);
    }

    // Speech is a bonus: a browser without a Persian voice must never block input.
    void tts.current?.speak(replyText);
  }

  function toggleMic() {
    if (listening) {
      recognition.current?.stop();
      recognition.current = null;
      setListening(false);
      return;
    }

    const session = startPersianRecognition({
      onText: (text) => {
        setDraft(text);
        setListening(false);
        recognition.current = null;
        void submit(text);
      },
      onEnd: () => {
        setListening(false);
        recognition.current = null;
      },
      onError: (message) => {
        setNotice(message);
        setListening(false);
        recognition.current = null;
        textBox.current?.focus();
      },
    });

    if (!session) {
      setNotice('مرورگر تو شنیدار فارسی ندارد. متن را تایپ کن.');
      textBox.current?.focus();
      return;
    }

    recognition.current = session;
    setListening(true);
  }

  function downloadLog() {
    const blob = new Blob([toPlainText(turns)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'nova-session.txt';
    link.click();
    URL.revokeObjectURL(url);
  }

  function clearSession() {
    tts.current?.stop();
    clearTurns();
    setTurns([]);
    setNotice('جلسهٔ تازه. یک جملهٔ ساده بگو.');
  }

  return (
    <div className="app">
      <header className="head">
        <div>
          <p className="eyebrow">nova-edu · نسخهٔ نخست</p>
          <h1>معلم گفتار فارسی</h1>
          <p className="lede">
            فارسی حرف بزن. پاسخ را می‌شنوی. هر نوبت یک اصلاح و یک تمرین بعدی می‌گیری.
          </p>
        </div>
        <p className={`voice voice--${voiceState}`} title={persianVoiceLabel()}>
          {VOICE_LABEL[voiceState]}
        </p>
      </header>

      <main className="grid">
        <div className="say">
          {latest ? (
            <section className="reply" aria-live="polite">
              <p className="reply__label">پاسخ معلم</p>
              <p className="reply__text">{latest.reply}</p>
              <button type="button" onClick={() => void tts.current?.speak(latest.reply)}>
                🔊 دوباره بشنو
              </button>
            </section>
          ) : (
            <section className="reply reply--idle">
              <p className="reply__label">شروع</p>
              <p className="reply__text">
                روی «بگو» بزن یا جمله را تایپ کن. نمونه: «سلام، من سینا هستم.»
              </p>
            </section>
          )}

          <form
            className="composer"
            onSubmit={(event) => {
              event.preventDefault();
              void submit(draft);
            }}
          >
            <label className="composer__label" htmlFor="utterance">
              جملهٔ فارسی
            </label>
            <textarea
              id="utterance"
              ref={textBox}
              value={draft}
              rows={2}
              dir="rtl"
              placeholder="مثال: دیروز به کتابخانه رفتم و کتاب ها را خواندم."
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  void submit(draft);
                }
              }}
            />
            <div className="composer__row">
              <MicButton
                supported={recognitionSupported}
                listening={listening}
                disabled={busy}
                onStart={toggleMic}
                onStop={toggleMic}
              />
              <button type="submit" className="send" disabled={busy || draft.trim() === ''}>
                {busy ? '…' : 'بفرست'}
              </button>
            </div>
            <p className="muted small">
              {recognitionSupported
                ? 'شنیدار فارسی در این مرورگر هست. اگر کار نکرد، متن را تایپ کن.'
                : 'این مرورگر شنیدار فارسی ندارد. متن را تایپ کن؛ همهٔ تمرین‌ها کار می‌کند.'}
            </p>
            {notice ? <p className="notice">{notice}</p> : null}
          </form>

          <div className="cards">
            <CorrectionCard correction={latest?.correction ?? null} />
            <section className="card" aria-label="تمرین بعدی">
              <h2>تمرین بعدی</h2>
              <p>{latest?.nextStep ?? 'یک جملهٔ کوتاه بگو تا شروع کنیم.'}</p>
            </section>
          </div>

          <section className="card" aria-label="برنامهٔ این جلسه">
            <h2>برنامهٔ این جلسه</h2>
            <ul className="plan">
              {plan.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </div>

        <SessionLog turns={turns} onExport={downloadLog} onClear={clearSession} />
      </main>

      <footer className="foot">
        <p>
          معلم قاعده‌محور است و کلید API نمی‌خواهد. برای افزودن مدل زبانی یا صدای محلی،{' '}
          <code>src/tutor</code> و <code>src/speech/tts.ts</code> را ببین.
        </p>
      </footer>
    </div>
  );
}
