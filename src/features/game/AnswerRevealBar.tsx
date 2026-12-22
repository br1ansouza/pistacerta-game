import { useState } from 'react';
import { Eye, EyeOff } from '@untitledui/icons';
import { describeIdentity, type VehicleIdentity } from '@/domain/vehicle/safe-vehicle';

type AnswerRevealBarProps = {
  identity: VehicleIdentity;
};

export function AnswerRevealBar({ identity }: AnswerRevealBarProps) {
  const [shown, setShown] = useState(false);

  const Icon = shown ? EyeOff : Eye;
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2 md:gap-3 md:rounded-xl md:border md:border-[#373552] md:bg-[#111122] md:p-3 md:flex-col md:py-5 md:text-center">
      <div className="min-w-0 flex-1">
        <p className="text-chalk-300 text-xs">Resposta</p>
        <p
          aria-live="polite"
          className="font-display mt-1 text-sm font-bold [overflow-wrap:anywhere] md:text-base"
        >
          {shown ? (
            describeIdentity(identity)
          ) : (
            <span className="tracking-widest text-sky-400">? ? ? ?</span>
          )}
        </p>
      </div>
      <button
        type="button"
        onClick={() => setShown((value) => !value)}
        className="game-action secondary shrink-0 px-3"
      >
        <Icon className="size-4" aria-hidden />
        {shown ? 'Ocultar' : 'Revelar'}
      </button>
    </div>
  );
}
