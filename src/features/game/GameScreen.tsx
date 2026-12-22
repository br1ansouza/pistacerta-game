import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { GarageBackground } from '@/components/GarageBackground';
import { asset } from '@/lib/asset';
import './game.css';
import { ArrowLeft, ArrowRight, Lightbulb02, User01, Users01 } from '@untitledui/icons';
import { hasMoreClues, visibleClues } from '@/domain/clues/clue-engine';
import { earnedPoints, pointsForRemainingClues } from '@/domain/round/points';
import type { GameMode } from '@/domain/round/round.types';
import { AnswerControls } from './AnswerControls';
import { AnswerRevealBar } from './AnswerRevealBar';
import { AnswerSheet } from './AnswerSheet';
import { AnswerChoices } from './AnswerChoices';
import { DuoHelp } from './DuoHelp';
import { CluePages } from './CluePages';
import { ScoreBoard } from './ScoreBoard';
import { RoundProgress } from './RoundProgress';
import { useScore } from './useScore';
import type { VehicleKind } from '@/domain/vehicle/vehicle.schema';
import { useGameRound } from './useGameRound';
import { VehicleReveal } from './VehicleReveal';

type GameScreenProps = {
  mode: GameMode;
  kind: VehicleKind;
  onBackHome: () => void;
};

export function GameScreen({ mode, kind, onBackHome }: GameScreenProps) {
  const { state, beginRound, revealNextClue, selectChoice, submitChoice, selfReport } =
    useGameRound(mode, kind);
  const [sheetOpen, setSheetOpen] = useState(false);
  const closeSheet = useCallback(() => setSheetOpen(false), []);
  const { score, record, reset } = useScore(mode);
  const scoredToken = useRef<string | null>(null);

  useEffect(() => {
    if (state.status !== 'revealed') {
      return;
    }

    if (scoredToken.current === state.round.token) {
      return;
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
    scoredToken.current = state.round.token;
    record(
      state.outcome,
      pointsForRemainingClues(state.round.revealedCount, state.round.board.progressive.length),
    );
  }, [state, record]);

  const showResult = state.status === 'revealed';

  const playing = state.status === 'playing' || state.status === 'revealing';

  function startNextRound() {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setSheetOpen(false);
    void beginRound();
  }

  const revealed = playing ? state.round.revealedCount : 0;
  const total = playing ? state.round.board.progressive.length : 0;
  const shown = playing ? visibleClues(state.round.board, revealed) : [];
  const freshKey = revealed > 0 ? (shown.at(-1)?.key ?? null) : null;

  const ModeIcon = mode === 'solo' ? User01 : Users01;
  const question = {
    car: 'Qual é o carro?',
    motorcycle: 'Qual é a moto?',
    truck: 'Qual é o caminhão?',
  };
  const canReveal = playing && hasMoreClues(state.round.board, revealed);

  return (
    <main className="game min-h-dvh px-3 py-4 sm:px-6 md:py-8">
      <div className="mx-auto flex w-full max-w-[60rem] flex-col gap-4 md:gap-5">
        <header className="flex items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={onBackHome}
            aria-label="Voltar para a escolha de modo"
            className="game-back grid size-10 shrink-0 place-items-center"
          >
            <ArrowLeft className="size-5" />
          </button>
          <img className="min-w-0 w-36 sm:w-48" src={asset('wordmark.svg')} alt="PistaCerta" />
          <ScoreBoard mode={mode} score={score} onReset={reset} />
        </header>

        {!showResult && (
          <div className="game-banner">
            <div className="game-art" aria-hidden="true">
              <GarageBackground />
              <img
                src={asset(kind + '.gif')}
                className="game-sprite pixelated"
                data-kind={kind}
                alt=""
              />
            </div>
            <div className="relative">
              <span className="font-display flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-400">
                <ModeIcon className="size-4" aria-hidden />
                {mode === 'solo' ? 'Sozinho' : 'Em dupla'}
              </span>
              <h1 className="font-display mt-2 font-bold tracking-tight">{question[kind]}</h1>
            </div>
          </div>
        )}
        {(state.status === 'loading' || state.status === 'idle') && (
          <motion.p
            role="status"
            animate={{ opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 1.3, repeat: Infinity }}
            className="text-chalk-300 py-10 text-center text-sm"
          >
            Sorteando um veículo…
          </motion.p>
        )}

        {state.status === 'error' && (
          <div className="flex flex-col gap-4">
            <p role="alert" className="text-sm text-red-300">
              {state.message}
            </p>
            <button type="button" onClick={() => void beginRound()} className="game-action primary">
              Tentar de novo
            </button>
          </div>
        )}

        {playing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="game-layout">
            <section
              className="game-panel flex flex-col gap-4"
              aria-label="Pistas"
              data-compact={shown.length > 6}
            >
              <RoundProgress revealed={revealed} total={total} />
              <div aria-live="polite">
                <CluePages clues={shown} freshKey={freshKey} />
              </div>
              <div className={`mt-auto flex gap-2 empty:hidden ${!canReveal ? 'md:hidden' : ''}`}>
                {canReveal && (
                  <button
                    type="button"
                    onClick={revealNextClue}
                    disabled={state.status === 'revealing'}
                    className="game-action secondary flex-1"
                  >
                    <Lightbulb02 className="size-5" aria-hidden />
                    Próxima pista
                  </button>
                )}
                {state.round.choices && (
                  <div className="flex-1 md:hidden">
                    <button
                      type="button"
                      onClick={() => setSheetOpen(true)}
                      className="game-action primary w-full"
                    >
                      Responder <ArrowRight className="size-5" aria-hidden />
                    </button>
                  </div>
                )}
              </div>
            </section>

            {state.round.choices ? (
              <section className="game-panel hidden md:block">
                <AnswerChoices
                  choices={state.round.choices}
                  selectedId={state.round.selectedChoiceId}
                  submitting={state.status === 'revealing'}
                  onSelect={selectChoice}
                  onConfirm={() => void submitChoice()}
                />
              </section>
            ) : (
              <section className="game-panel flex flex-col gap-4">
                <h2 className="game-title hidden md:block">Sua vez de ler</h2>
                <p className="text-chalk-300 hidden text-sm leading-relaxed md:block">
                  Leia as pistas em voz alta e marque o resultado de quem está adivinhando.
                </p>
                <div className="flex items-center gap-2 md:flex-col md:items-stretch">
                  {state.round.identity && <AnswerRevealBar identity={state.round.identity} />}
                  <DuoHelp />
                </div>
                <AnswerControls
                  onAnswer={(outcome) => void selfReport(outcome)}
                  disabled={state.status === 'revealing'}
                />
              </section>
            )}
          </motion.div>
        )}
        <AnimatePresence>
          {playing && sheetOpen && state.round.choices && (
            <AnswerSheet
              choices={state.round.choices}
              selectedId={state.round.selectedChoiceId}
              submitting={state.status === 'revealing'}
              onSelect={selectChoice}
              onConfirm={() => void submitChoice()}
              onClose={closeSheet}
            />
          )}
        </AnimatePresence>

        {state.status === 'revealed' && (
          <VehicleReveal
            identity={state.identity}
            outcome={state.outcome}
            guess={
              state.round.choices?.find((choice) => choice.id === state.round.selectedChoiceId)
                ?.label
            }
            pointsAwarded={earnedPoints(
              state.outcome,
              state.round.revealedCount,
              state.round.board.progressive.length,
            )}
            clues={visibleClues(state.round.board, state.round.board.progressive.length)}
            onNextRound={startNextRound}
            onBackHome={onBackHome}
          />
        )}
      </div>
    </main>
  );
}
