import { HelpCircle } from '@untitledui/icons';
import { Button, Dialog, DialogTrigger, Heading, Modal, ModalOverlay } from 'react-aria-components';

const STEPS = [
  [
    'Um lê, o outro adivinha',
    'Quem lê fica com a tela e pode tocar em “Revelar” para ver a resposta.',
  ],
  [
    'Dê as pistas aos poucos',
    'Leia em voz alta. Se precisar, toque em “Próxima pista”. Menos pistas, mais pontos.',
  ],
  [
    'Marque o resultado',
    'Use “Acertei” ou “Errei” conforme a resposta de quem adivinhou. Na próxima rodada, vocês podem trocar de papel.',
  ],
];

export function DuoHelp({ home = false }: { home?: boolean }) {
  return (
    <DialogTrigger>
      <Button
        aria-label={home ? 'Como jogar em dupla' : 'Como jogar'}
        className={
          home
            ? 'inline-flex min-h-11 items-center gap-1.5 hover:text-white'
            : 'text-sky-400 rounded-lg border-sky-400/30 hover:bg-sky-400/10 focus-visible:outline-sky-400 inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 border px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2'
        }
      >
        <HelpCircle aria-hidden className="size-4" />
        {home ? 'Como jogar em dupla' : <span className="hidden md:inline">Como jogar</span>}
      </Button>
      <ModalOverlay
        isDismissable
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      >
        <Modal className="rounded-2xl border-[#434267] bg-[#19182a] shadow-xl max-h-[90dvh] w-full max-w-md overflow-y-auto border p-5 sm:p-6">
          <Dialog className="outline-none">
            <Heading slot="title" className="font-display text-chalk-100 text-lg font-bold">
              Como jogar em dupla
            </Heading>
            <ol className="my-5 flex flex-col gap-4">
              {STEPS.map(([title, description], index) => (
                <li key={title} className="flex gap-3">
                  <span
                    aria-hidden
                    className="rounded-md border-sky-400/40 text-sky-400 font-display flex size-7 shrink-0 items-center justify-center border text-xs font-bold"
                  >
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-chalk-100 text-sm font-semibold">{title}</p>
                    <p className="text-chalk-300 mt-1 text-sm leading-relaxed">{description}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Button
              slot="close"
              className="rounded-lg border-sky-400/50 bg-sky-400/10 text-sky-400 font-display focus-visible:outline-sky-400 w-full cursor-pointer border px-4 py-3 text-xs font-bold tracking-[0.15em] uppercase focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Entendi
            </Button>
          </Dialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
}
