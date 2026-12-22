import { useState } from 'react';
import type { VehicleIdentity } from '@/domain/vehicle/safe-vehicle';
import { asset } from '@/lib/asset';

type VehicleImageProps = {
  identity: VehicleIdentity;
};

export function VehicleImage({ identity }: VehicleImageProps) {
  const imageSrc = identity.image
    ? identity.image.src.startsWith('http')
      ? identity.image.src
      : asset(identity.image.src)
    : null;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!imageSrc || failedSrc === imageSrc) {
    return (
      <div className="relative grid aspect-video w-full overflow-hidden rounded-xl place-items-center">
        <img src={asset('garage.svg')} alt="" className="absolute inset-0 size-full object-cover" />
        <img
          src={asset(`${identity.kind}.gif`)}
          alt=""
          aria-hidden
          className="pixelated relative h-3/4 max-w-full object-contain"
        />
        <p className="text-chalk-300 absolute bottom-0 bg-black/75 rounded-t-md text-xs px-3 py-1">
          Foto indisponível
        </p>
      </div>
    );
  }

  return (
    <div className="border-[#413d62] bg-[#111122] relative aspect-video rounded-xl overflow-hidden border">
      <img
        src={imageSrc}
        alt=""
        aria-hidden
        onError={() => setFailedSrc(imageSrc)}
        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-xl"
      />
      <img
        src={imageSrc}
        alt={`${identity.brand} ${identity.model}`}
        loading="lazy"
        onError={() => setFailedSrc(imageSrc)}
        className="relative h-full w-full object-contain"
      />
      <div className="from-ink-950/50 pointer-events-none absolute inset-0 bg-gradient-to-t to-transparent" />
    </div>
  );
}
