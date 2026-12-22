import { ArrowRight, CheckCircle, XCircle } from '@untitledui/icons';
import { motion } from 'motion/react';
import type { ResolvedClue } from '@/domain/clues/clue.types';
import type { Outcome } from '@/domain/round/round.types';
import { type VehicleIdentity } from '@/domain/vehicle/safe-vehicle';
import { CluePages } from './CluePages';
import { VehicleImage } from './VehicleImage';

type VehicleRevealProps = {
  identity: VehicleIdentity;
  outcome: Outcome;
  guess: string | undefined;
  pointsAwarded: number;
  clues: ResolvedClue[];
  onNextRound: () => void;
  onBackHome: () => void;
};

export function VehicleReveal({
  identity,
  outcome,
  guess,
  pointsAwarded,
  clues,
  onNextRound,
  onBackHome,
}: VehicleRevealProps) {
  const correct = outcome === 'correct';

  const Icon = correct ? CheckCircle : XCircle;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="game-layout items-start"
    >
      <section className="game-panel flex flex-col gap-4">
        <header role="status">
          <div className="game-outcome" data-outcome={outcome}>
            <Icon aria-hidden className="size-9 shrink-0 md:size-11" />
            <div>
              <p className="font-display text-xl font-bold md:text-2xl">
                {correct ? 'Você acertou!' : 'Você errou!'}
              </p>
              {correct ? (
                <p className="font-bold">
                  +{pointsAwarded} {pointsAwarded === 1 ? 'ponto' : 'pontos'}
                </p>
              ) : (
                guess && (
                  <p className="text-sm text-rose-100">
                    Você escolheu <strong>{guess}</strong>.
                  </p>
                )
              )}
            </div>
          </div>
          {!correct && (
            <p className="font-display text-sky-400 mb-1 text-xs font-bold tracking-wider uppercase">
              Resposta correta
            </p>
          )}
          <h1 className="font-display leading-tight text-xl md:text-2xl font-bold">
            {identity.brand} {identity.model}
          </h1>
          <p className="text-chalk-300 text-sm mt-1">
            {[identity.version, identity.year, identity.generation].filter(Boolean).join(' · ')}
          </p>
        </header>

        <VehicleImage identity={identity} />
        <div className="flex flex-col gap-2">
          <button type="button" onClick={onNextRound} className="game-action primary">
            Próxima rodada <ArrowRight className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="text-chalk-300 hover:text-white min-h-10 text-sm"
          >
            Trocar de modo
          </button>
        </div>

        {identity.story && (
          <aside className="border-t border-[#3b3859] pt-4">
            <h2 className="font-display font-bold text-sky-400">Por que é especial</h2>
            <p className="text-chalk-300 mt-2 text-sm leading-relaxed">{identity.story}</p>
          </aside>
        )}
      </section>
      <section className="game-panel game-specs">
        <h2 className="game-title mb-4">Ficha técnica</h2>
        <CluePages clues={clues} freshKey={null} />
      </section>
    </motion.div>
  );
}
