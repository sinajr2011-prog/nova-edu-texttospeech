import type { Correction, CorrectionKind } from '../tutor/types';

const KIND_LABEL: Record<CorrectionKind, string> = {
  grammar: 'دستور زبان',
  'word-choice': 'انتخاب واژه',
  pronunciation: 'تلفظ',
};

interface Props {
  correction: Correction | null;
}

export function CorrectionCard({ correction }: Props) {
  if (!correction) {
    return (
      <section className="card card--empty" aria-label="اصلاح">
        <h2>اصلاح</h2>
        <p>در این جمله خطای روشنی پیدا نکردم. یک جملهٔ دیگر بگو.</p>
      </section>
    );
  }

  return (
    <section className="card" aria-label="اصلاح">
      <h2>
        اصلاح <span className="tag">{KIND_LABEL[correction.kind]}</span>
      </h2>
      <p>{correction.text}</p>
      {correction.better ? <p className="better">{correction.better}</p> : null}
    </section>
  );
}
