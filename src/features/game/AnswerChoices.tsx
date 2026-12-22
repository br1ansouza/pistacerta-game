import { useId } from 'react';
import { ArrowRight, Check } from '@untitledui/icons';
import type { RoundChoice } from '@/domain/round/choices';

export type AnswerChoicesProps = {
  choices: RoundChoice[];
  selectedId: string | null;
  submitting: boolean;
  onSelect: (choiceId: string) => void;
  onConfirm: () => void;
};

export function AnswerChoices({
  choices,
  selectedId,
  submitting,
  onSelect,
  onConfirm,
}: AnswerChoicesProps) {
  const groupName = useId();

  return (
    <div className="flex h-full flex-col gap-5">
      <fieldset disabled={submitting} className="min-w-0">
        <legend className="game-title mb-4 max-md:sr-only">Escolha o veículo</legend>
        <div className="grid gap-2.5">
          {choices.map((choice, index) => {
            const selected = selectedId === choice.id;
            return (
              <label key={choice.id} className="game-choice" data-selected={selected}>
                <span
                  aria-hidden
                  className="font-display grid size-8 shrink-0 place-items-center rounded-lg font-bold"
                >
                  {String.fromCharCode(65 + index)}
                </span>
                <input
                  type="radio"
                  name={groupName}
                  value={choice.id}
                  checked={selected}
                  onChange={() => onSelect(choice.id)}
                  className="sr-only"
                />
                {choice.label}
                {selected && (
                  <Check aria-hidden className="ml-auto size-5 shrink-0 text-orange-300" />
                )}
              </label>
            );
          })}
        </div>
      </fieldset>
      <button
        type="button"
        disabled={!selectedId || submitting}
        onClick={onConfirm}
        className="game-action primary mt-auto"
      >
        {submitting ? 'Conferindo…' : 'Confirmar resposta'}
        <ArrowRight aria-hidden className="size-5" />
      </button>
    </div>
  );
}
