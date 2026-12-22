import { useEffect, useState, type SVGProps } from 'react';
import { useAnimate, useReducedMotion } from 'motion/react';
import { ArrowRight, Car01, Truck01, User01, Users01 } from '@untitledui/icons';
import type { GameMode } from '@/domain/round/round.types';
import type { VehicleKind } from '@/domain/vehicle/vehicle.schema';
import { asset } from '@/lib/asset';
import { DuoHelp } from '../game/DuoHelp';
import './home.css';

type HomeScreenProps = {
  kind: VehicleKind;
  onSelectKind: (kind: VehicleKind) => void;
  onSelectMode: (mode: GameMode) => void;
  onOpenCredits: () => void;
};

function MotorcycleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="5" cy="16" r="3.5" />
      <circle cx="19" cy="16" r="3.5" />
      <path d="M19 16 15 5h-3m4 4h-5l-2 2H6l-2-2H2m3 7 4-5 2 5H5m6 0 5-7" />
    </svg>
  );
}

const CATEGORIES = [
  { kind: 'car', label: 'Carros', icon: Car01 },
  { kind: 'truck', label: 'Caminhões', icon: Truck01 },
  { kind: 'motorcycle', label: 'Motos', icon: MotorcycleIcon },
] as const;

const MODES = [
  { mode: 'solo', title: 'Sozinho', description: 'Escolha entre quatro modelos.', icon: User01 },
  {
    mode: 'duo',
    title: 'Em dupla',
    description: 'Um lê as pistas, o outro adivinha.',
    icon: Users01,
  },
] as const;

function Garage({ kind }: { kind: VehicleKind }) {
  const [vehicle, setVehicle] = useState(kind);
  const [door, animate] = useAnimate<HTMLDivElement>();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    if (vehicle === kind) {
      const opening = animate(
        door.current,
        { transform: 'translateY(-110%)' },
        {
          delay: 0.13,
          duration: 0.38,
          ease: [0.45, 0, 0.22, 1],
        },
      );
      return () => opening.stop();
    }

    // A porta só abre quando o próximo veículo estiver pronto para aparecer.
    const next = new Image();
    next.src = asset(kind + '.gif');
    const closing = animate(
      door.current,
      { transform: 'translateY(0%)' },
      {
        duration: 0.33,
        ease: [0.45, 0, 0.75, 1],
      },
    );
    let cancelled = false;
    async function swapVehicle() {
      await Promise.allSettled([closing, next.decode()]);
      if (!cancelled) setVehicle(kind);
    }
    void swapVehicle();

    return () => {
      cancelled = true;
      closing.stop();
    };
  }, [animate, door, kind, reducedMotion, vehicle]);

  const shown = reducedMotion ? kind : vehicle;
  return (
    <div className="home-scene" aria-hidden="true">
      <img className="absolute inset-0 size-full object-cover" src={asset('garage.svg')} alt="" />
      <img
        className="home-vehicle pixelated"
        data-kind={shown}
        src={asset(shown + '.gif')}
        alt=""
      />
      <div ref={door} className="garage-door" hidden={!!reducedMotion}>
        <img src={asset('wordmark.svg')} alt="" />
      </div>
    </div>
  );
}

function VehicleSelector({ kind, onSelectKind }: Pick<HomeScreenProps, 'kind' | 'onSelectKind'>) {
  return (
    <section className="home-garage" aria-label="Categoria do jogo">
      <Garage kind={kind} />
      <nav aria-label="Categorias" className="grid grid-cols-3">
        {CATEGORIES.map(({ kind: value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            onClick={() => onSelectKind(value)}
            aria-pressed={value === kind}
            className="home-category flex flex-col items-center justify-center gap-1 sm:flex-row sm:gap-2.5"
          >
            <Icon aria-hidden className="size-5 sm:size-6" />
            {label}
          </button>
        ))}
      </nav>
    </section>
  );
}

export function HomeScreen({ kind, onSelectKind, onSelectMode, onOpenCredits }: HomeScreenProps) {
  return (
    <main className="arcade home flex min-h-dvh flex-col items-center justify-center px-4 sm:px-6">
      <div className="home-content flex w-full max-w-[48rem] flex-col">
        <header className="text-center">
          <h1>
            <img
              className="mx-auto w-4/5 max-w-[26rem]"
              src={asset('wordmark.svg')}
              alt="PistaCerta"
            />
          </h1>
          <p className="text-chalk-300 mt-3 text-sm text-balance sm:text-base">
            Adivinhe o veículo. Menos pistas, mais pontos.
          </p>
        </header>

        <VehicleSelector kind={kind} onSelectKind={onSelectKind} />

        <section aria-labelledby="mode-heading">
          <h2
            id="mode-heading"
            className="home-heading font-display flex items-center gap-4 text-xs font-bold tracking-[0.16em] uppercase"
          >
            Escolha o modo
          </h2>
          <div className="grid auto-rows-fr gap-3 sm:grid-cols-2 sm:gap-4">
            {MODES.map(({ mode, title, description, icon: Icon }) => (
              <button
                key={mode}
                type="button"
                onClick={() => onSelectMode(mode)}
                className="home-mode flex items-center gap-3.5 text-left sm:gap-4"
                data-mode={mode}
              >
                <span className="home-mode-icon grid shrink-0 place-items-center">
                  <Icon aria-hidden className="size-6" />
                </span>
                <span className="flex-1">
                  <span className="font-display block text-lg leading-tight font-bold">
                    {title}
                  </span>
                  <span className="text-chalk-300 mt-1 block text-sm text-pretty">
                    {description}
                  </span>
                </span>
                <ArrowRight aria-hidden className="size-5 shrink-0" />
              </button>
            ))}
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-center gap-x-3 text-xs sm:gap-x-5 sm:text-sm">
          <DuoHelp home />
          <span aria-hidden className="bg-ink-600 size-1" />
          <button className="min-h-11 hover:text-white" type="button" onClick={onOpenCredits}>
            Créditos das imagens
          </button>
          <span className="font-display w-full text-center text-xs sm:ml-auto sm:w-auto">
            Versão {process.env.PUBLIC_APP_VERSION}
          </span>
        </footer>
      </div>
    </main>
  );
}
