import {
  useCallback,
  useMemo,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Coins01,
  Droplets01,
  Globe01,
  InfoCircle,
  Settings02,
  Speedometer01,
  Wind01,
  Code01,
  Car01,
  Columns02,
  GitBranch01,
  LayersThree01,
  Sliders02,
  LayoutAlt03,
  Link01,
  Truck01,
  ShieldTick,
  Ruler,
  Scale01,
  Repeat01,
  Snowflake01,
  Compass01,
  Box,
  Dataflow02,
  Zap,
} from '@untitledui/icons';
import type { ResolvedClue } from '@/domain/clues/clue.types';
import { motionEase } from '@/lib/motion';

type CluePagesProps = {
  clues: ResolvedClue[];
  freshKey: string | null;
};

function ClueHelp({ label, children }: { label: string; children: string }) {
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const tooltipId = useId();
  const open = pinned || hovered || focused;

  useLayoutEffect(() => {
    if (!open) {
      return;
    }

    function updatePosition() {
      const button = buttonRef.current;
      const tooltip = tooltipRef.current;

      if (!button || !tooltip) {
        return;
      }

      const rect = button.getBoundingClientRect();
      const tooltipHalfWidth = 96;
      const viewportMargin = 16;
      const centered = rect.left + rect.width / 2;
      const left = Math.min(
        Math.max(centered, viewportMargin + tooltipHalfWidth),
        globalThis.innerWidth - viewportMargin - tooltipHalfWidth,
      );

      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${rect.bottom + 8}px`;
    }

    updatePosition();
    globalThis.addEventListener('resize', updatePosition);
    globalThis.addEventListener('scroll', updatePosition, true);

    return () => {
      globalThis.removeEventListener('resize', updatePosition);
      globalThis.removeEventListener('scroll', updatePosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!pinned) {
      return;
    }

    function closeOnOutsidePress(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setPinned(false);
        buttonRef.current?.blur();
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setPinned(false);
        buttonRef.current?.blur();
      }
    }

    globalThis.addEventListener('pointerdown', closeOnOutsidePress);
    globalThis.addEventListener('keydown', closeOnEscape);

    return () => {
      globalThis.removeEventListener('pointerdown', closeOnOutsidePress);
      globalThis.removeEventListener('keydown', closeOnEscape);
    };
  }, [pinned]);

  return (
    <span ref={rootRef} className="group relative inline-flex">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`O que significa ${label}?`}
        aria-describedby={open ? tooltipId : undefined}
        aria-expanded={open}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          setPinned(false);
        }}
        onClick={() => {
          if (pinned) {
            setPinned(false);
            buttonRef.current?.blur();
          } else {
            setPinned(true);
          }
        }}
        className="text-sky-400 hover:text-white focus-visible:outline-flame-500 inline-flex size-4 items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-1"
      >
        <InfoCircle className="size-3.5" />
      </button>

      {open &&
        createPortal(
          <span
            ref={tooltipRef}
            id={tooltipId}
            role="tooltip"
            className="border-[#4a4665] rounded-lg bg-[#17172a] text-chalk-100 shadow-xl pointer-events-none fixed z-[60] w-48 -translate-x-1/2 border px-3 py-2 text-xs leading-relaxed font-normal tracking-normal normal-case"
          >
            {children}
          </span>,
          globalThis.document.body,
        )}
    </span>
  );
}

const CLUE_ICONS: Record<ResolvedClue['key'], typeof Calendar> = {
  year: Calendar,
  price: Coins01,
  fuel: Droplets01,
  power: Zap,
  origin: Globe01,
  torque: Speedometer01,
  displacement: Settings02,
  engineCode: Code01,
  aspiration: Wind01,
  transmission: GitBranch01,
  drivetrain: Dataflow02,
  bodyType: Car01,
  valves: Sliders02,
  doors: LayoutAlt03,
  cylinders: Columns02,
  style: Compass01,
  engineCycle: Repeat01,
  cooling: Snowflake01,
  finalDrive: Link01,
  weight: Scale01,
  seatHeight: Ruler,
  abs: ShieldTick,
  axles: LayersThree01,
  gvwr: Scale01,
  gcwr: Box,
  cabin: Truck01,
};

function ClueCell({ clue, fresh, wide }: { clue: ResolvedClue; fresh: boolean; wide: boolean }) {
  const Icon = CLUE_ICONS[clue.key];
  const [value, month] = clue.key === 'price' ? clue.value.split(' · ') : [clue.value];
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: motionEase }}
      className={`clue-cell ${wide ? 'col-span-2' : ''}`}
      data-fresh={fresh}
    >
      <dt className="text-chalk-300 flex items-center gap-1.5 text-xs">
        <Icon aria-hidden className="size-4 shrink-0 text-sky-400" />
        <span>{clue.label}</span>
        {clue.help && <ClueHelp label={clue.label}>{clue.help}</ClueHelp>}
      </dt>
      <dd className="mt-1 font-bold leading-tight tabular-nums">
        {value}
        {month && (
          <span className="text-chalk-300 inline-block text-xs font-normal ml-1">({month})</span>
        )}
      </dd>
    </motion.div>
  );
}

function getPageSize() {
  if (window.innerWidth < 768) return 10;
  if (window.innerHeight < 750) return 6;
  if (window.innerHeight < 825) return 8;
  if (window.innerHeight < 900) return 10;
  return 12;
}

function subscribeToResize(onChange: () => void) {
  window.addEventListener('resize', onChange);
  return () => window.removeEventListener('resize', onChange);
}

export function CluePages({ clues, freshKey }: CluePagesProps) {
  const pageSize = useSyncExternalStore(subscribeToResize, getPageSize);
  const trackRef = useRef<HTMLDivElement>(null);

  const reduceMotion = useReducedMotion();
  const [page, setPage] = useState(0);

  const pages = useMemo(() => {
    const groups: ResolvedClue[][] = [];
    for (let index = 0; index < clues.length; index += pageSize) {
      groups.push(clues.slice(index, index + pageSize));
    }
    return groups;
  }, [clues, pageSize]);

  const syncPage = useCallback((track: HTMLDivElement) => {
    const count = track.childElementCount;
    const range = track.scrollWidth - track.clientWidth;
    if (count < 2 || range <= 0) {
      track.style.removeProperty('--clue-height');
      setPage(0);
      return;
    }

    // A altura segue o gesto, inclusive quando o jogador volta antes de completar a troca.
    const position = Math.min(1, Math.max(0, track.scrollLeft / range)) * (count - 1);
    const index = Math.min(Math.floor(position), count - 2);
    const from = track.children[index] as HTMLElement;
    const to = track.children[index + 1] as HTMLElement;
    const height = from.offsetHeight + (to.offsetHeight - from.offsetHeight) * (position - index);
    track.style.setProperty('--clue-height', `${height}px`);
    setPage(Math.round(position));
  }, []);

  const pageCount = pages.length;
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    syncPage(track);
    if (pages.length < 2) return;
    const observer = new ResizeObserver(() => syncPage(track));
    for (const child of track.children) observer.observe(child);
    return () => observer.disconnect();
  }, [pages, syncPage]);

  const goTo = useCallback(
    (index: number) => {
      const track = trackRef.current;
      const target = track?.children.item(index);
      if (track && target instanceof HTMLElement) {
        track.scrollTo({ left: target.offsetLeft, behavior: reduceMotion ? 'instant' : 'smooth' });
      }
    },
    [reduceMotion],
  );

  useLayoutEffect(() => {
    if (freshKey && pageCount > 1) goTo(pageCount - 1);
  }, [freshKey, pageCount, goTo]);

  return (
    <div>
      <div
        ref={trackRef}
        onScroll={({ currentTarget }) => syncPage(currentTarget)}
        className="scrollbar-hide relative grid gap-3 snap-x snap-mandatory auto-cols-[100%] grid-flow-col items-start overflow-x-auto overflow-y-hidden overscroll-x-contain max-md:h-[var(--clue-height)]"
      >
        {pages.map((entries, index) => (
          <dl
            key={entries[0]?.key ?? index}
            className="grid snap-start grid-cols-2 gap-2 md:gap-2.5"
          >
            {entries.map((clue, entryIndex) => (
              <ClueCell
                key={clue.key}
                clue={clue}
                fresh={clue.key === freshKey}
                wide={entryIndex === entries.length - 1 && entries.length % 2 === 1}
              />
            ))}
          </dl>
        ))}
      </div>

      {pages.length > 1 && (
        <motion.div
          initial={reduceMotion || !freshKey ? false : { height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          transition={{ duration: 0.22 }}
          className="overflow-hidden"
        >
          <nav aria-label="Páginas de pistas" className="clue-navigation">
            <button
              type="button"
              onClick={() => goTo(page - 1)}
              disabled={page === 0}
              aria-label="Página anterior de pistas"
            >
              <ChevronLeft className="size-5" />
            </button>
            {pages.map((entries, index) => (
              <button
                key={entries[0]?.key ?? index}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Página ${index + 1} de pistas`}
                aria-current={index === page ? 'page' : undefined}
              >
                {index + 1}
              </button>
            ))}
            <button
              type="button"
              onClick={() => goTo(page + 1)}
              disabled={page >= pages.length - 1}
              aria-label="Página seguinte de pistas"
            >
              <ChevronRight className="size-5" />
            </button>
          </nav>
        </motion.div>
      )}
    </div>
  );
}
