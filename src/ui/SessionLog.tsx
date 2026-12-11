import type { Turn } from '../tutor/types';

interface Props {
  turns: readonly Turn[];
  onExport(): void;
  onClear(): void;
}

export function SessionLog({ turns, onExport, onClear }: Props) {
  return (
    <section className="log" aria-label="دفتر جلسه">
      <header className="log__head">
        <h2>دفتر جلسه</h2>
        <div className="log__actions">
          <button type="button" onClick={onExport} disabled={turns.length === 0}>
            دریافت متن
          </button>
          <button type="button" onClick={onClear} disabled={turns.length === 0}>
            پاک کردن
          </button>
        </div>
      </header>

      {turns.length === 0 ? (
        <p className="muted">هنوز چیزی نگفته‌ای. یک جمله بگو یا متن را تایپ کن.</p>
      ) : (
        <ol className="log__list">
          {turns.map((turn, index) => (
            <li key={`${turn.at}-${index}`}>
              <p className="log__said">«{turn.learner}»</p>
              <p className="log__reply">{turn.reply}</p>
              <p className="log__meta">
                {turn.correction ? `اصلاح: ${turn.correction.text}` : 'اصلاح: نداشت'}
              </p>
              <p className="log__meta">تمرین بعدی: {turn.nextStep}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
