import { asset } from '@/lib/asset';

export function GarageBackground() {
  const garage = asset('garage.svg');
  return (
    <picture className="contents">
      <source media="(prefers-reduced-motion: no-preference)" srcSet={garage + '#animated'} />
      <img className="absolute inset-0 size-full object-cover" src={garage} alt="" />
    </picture>
  );
}
