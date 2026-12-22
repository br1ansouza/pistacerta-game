import { Check, X } from '@untitledui/icons';
import type { Outcome } from '@/domain/round/round.types';

type AnswerControlsProps = {
  onAnswer: (outcome: Outcome) => void;
  disabled?: boolean;
};

export function AnswerControls({ onAnswer, disabled }: AnswerControlsProps) {
  return (
    <div className="mt-auto grid grid-cols-2 gap-3">
      <button
        type="button"
        disabled={disabled}
        onClick={() => onAnswer('correct')}
        className="game-action rounded-lg border border-mint-400/40 bg-mint-400/10 text-mint-400"
      >
        <Check aria-hidden className="size-5" /> Acertei
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={() => onAnswer('incorrect')}
        className="game-action rounded-lg border border-rose-400/40 bg-rose-400/10 text-rose-300"
      >
        <X aria-hidden className="size-5" /> Errei
      </button>
    </div>
  );
}
