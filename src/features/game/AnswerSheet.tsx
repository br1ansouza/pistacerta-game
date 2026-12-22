import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { AnswerChoices, type AnswerChoicesProps } from './AnswerChoices';

type AnswerSheetProps = AnswerChoicesProps & { onClose: () => void };

export function AnswerSheet({
  choices,
  selectedId,
  submitting,
  onSelect,
  onConfirm,
  onClose,
}: AnswerSheetProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panelRef.current?.focus();
    const desktop = globalThis.matchMedia('(min-width: 768px)');
    function closeOnDesktop() {
      if (desktop.matches) onClose();
    }
    desktop.addEventListener('change', closeOnDesktop);
    closeOnDesktop();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    globalThis.addEventListener('keydown', onKeyDown);

    return () => {
      globalThis.removeEventListener('keydown', onKeyDown);
      desktop.removeEventListener('change', closeOnDesktop);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:items-center">
      <motion.button
        type="button"
        aria-label="Fechar"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />

      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Escolha o veículo"
        tabIndex={-1}
        initial={{ y: 40, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
        className="game-panel relative flex max-h-[95dvh] w-full max-w-md flex-col gap-4 overflow-y-auto outline-none"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="game-title">Escolha o veículo</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="game-back size-9 text-xl"
          >
            &times;
          </button>
        </div>

        <AnswerChoices
          choices={choices}
          selectedId={selectedId}
          submitting={submitting}
          onSelect={onSelect}
          onConfirm={onConfirm}
        />
        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="text-chalk-300 hover:text-white focus-visible:outline-flame-500 py-2 text-xs focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            Voltar às pistas
          </button>
        </div>
      </motion.div>
    </div>
  );
}
