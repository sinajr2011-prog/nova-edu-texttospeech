interface Props {
  supported: boolean;
  listening: boolean;
  disabled: boolean;
  onStart(): void;
  onStop(): void;
}

export function MicButton({ supported, listening, disabled, onStart, onStop }: Props) {
  return (
    <button
      type="button"
      className={listening ? 'mic mic--listening' : 'mic'}
      onClick={listening ? onStop : onStart}
      disabled={!supported || disabled}
      title={supported ? 'گفتن با میکروفون' : 'مرورگر تو شنیدار فارسی ندارد'}
      aria-pressed={listening}
    >
      <span aria-hidden="true">{listening ? '■' : '🎙'}</span>
      <span>{listening ? 'صبر کن…' : 'بگو'}</span>
    </button>
  );
}
