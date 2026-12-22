import { Zap } from '@untitledui/icons';
import { pointsForRemainingClues } from '@/domain/round/points';

type RoundProgressProps = {
  revealed: number;
  total: number;
};

export function RoundProgress({ revealed, total }: RoundProgressProps) {
  const points = pointsForRemainingClues(revealed, total);
  const remaining = total - revealed;
  return (
    <header aria-live="polite">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="game-title">Pistas</h2>
        <strong className="inline-flex items-center gap-1 text-sm text-orange-300">
          <Zap aria-hidden className="size-4" />
          Valendo {points} {points === 1 ? 'ponto' : 'pontos'}
        </strong>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="flex flex-1 gap-1" aria-hidden>
          {Array.from({ length: total }, (_, i) => (
            <span
              key={i}
              className={`h-1.5 flex-1 rounded-sm transition-colors ${i < remaining ? 'bg-sky-400 shadow-[0_0_8px_#1b87ff55]' : 'bg-[#393650]'}`}
            />
          ))}
        </div>
        <span className="text-chalk-300 text-xs">
          {remaining ? `${remaining} de ${total} pistas extras` : 'Todas as pistas reveladas'}
        </span>
      </div>
      <p className="text-xs mt-2 text-chalk-300">
        {points > 1
          ? 'Cada pista extra custa 1 ponto. O mínimo é 1.'
          : 'O acerto ainda vale 1 ponto.'}
      </p>
    </header>
  );
}
