import { Check, RefreshCcw01, Trophy01, X } from '@untitledui/icons';
import { motion } from 'motion/react';
import { Button, Dialog, DialogTrigger, Heading, Modal, ModalOverlay } from 'react-aria-components';
import type { GameMode } from '@/domain/round/round.types';
import type { Score } from './useScore';

type ScoreBoardProps = {
  mode: GameMode;
  score: Score;
  onReset: () => void;
};

const STATS = [
  { key: 'points', label: 'Pontos', icon: Trophy01, color: 'text-orange-300' },
  { key: 'correct', label: 'Acertos', icon: Check, color: 'text-mint-400' },
  { key: 'incorrect', label: 'Erros', icon: X, color: 'text-rose-400' },
] as const;

export function ScoreBoard({ mode, score, onReset }: ScoreBoardProps) {
  return (
    <div className="game-score ml-auto flex shrink-0 items-center" aria-label="Placar" role="group">
      {STATS.map(({ key, label, icon: Icon, color }) => (
        <span key={key} title={label} className={color}>
          <Icon aria-hidden className="size-4" />
          <span className="sr-only">{label}</span>
          <motion.strong key={score[key]} initial={{ scale: 1.25 }} animate={{ scale: 1 }}>
            {score[key]}
          </motion.strong>
          {key === 'points' && <span className="hidden sm:inline">pts</span>}
        </span>
      ))}

      {(score.correct + score.incorrect > 0 || score.points > 0) && (
        <DialogTrigger>
          <Button aria-label="Zerar placar" className="game-reset">
            <RefreshCcw01 aria-hidden className="size-4" />{' '}
            <span>
              Zerar<span className="hidden sm:inline"> placar</span>
            </span>
          </Button>
          <ModalOverlay
            isDismissable
            className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
          >
            <Modal className="w-full max-w-sm rounded-2xl border border-[#434267] bg-[#19182a] p-6 shadow-xl">
              <Dialog role="alertdialog" className="outline-none">
                {({ close }) => (
                  <>
                    <Heading slot="title" className="font-display text-lg font-bold">
                      Zerar placar?
                    </Heading>
                    <p className="text-chalk-300 my-4 text-sm leading-relaxed">
                      Você vai apagar os pontos, acertos e erros do modo{' '}
                      {mode === 'solo' ? 'Sozinho' : 'Em dupla'}. A rodada atual continua.
                    </p>
                    <div className="flex gap-3 text-sm font-semibold">
                      <Button
                        slot="close"
                        autoFocus
                        className="min-h-11 flex-1 cursor-pointer rounded-lg border border-[#555274] hover:bg-[#272640]"
                      >
                        Cancelar
                      </Button>
                      <Button
                        onPress={() => {
                          onReset();
                          close();
                        }}
                        className="min-h-11 flex-1 cursor-pointer rounded-lg bg-orange-400 text-[#211122] hover:bg-orange-300"
                      >
                        Zerar placar
                      </Button>
                    </div>
                  </>
                )}
              </Dialog>
            </Modal>
          </ModalOverlay>
        </DialogTrigger>
      )}
    </div>
  );
}
