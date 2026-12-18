import type { Car, Motorcycle, Truck, Vehicle } from './vehicle.schema.ts';

const SHARED_FIELDS = [
  'kind',
  'year',
  'origin',
  'fipe',
  'fuel',
  'displacement',
  'power',
  'torque',
  'aspiration',
  'transmission',
  'engineCode',
  'cylinders',
  'cylinderLayout',
  'valves',
] as const;

const CAR_ONLY_FIELDS = [
  'drivetrain',
  'drivetrainSystem',
  'bodyType',
  'engineFamily',
  'doors',
] as const;
const TRUCK_ONLY_FIELDS = ['axleConfigs', 'cabins', 'gvwr', 'gcwr'] as const;
const MOTORCYCLE_ONLY_FIELDS = [
  'style',
  'engineCycle',
  'cooling',
  'finalDrive',
  'weight',
  'weightCondition',
  'seatHeight',
  'abs',
] as const;

export const CAR_CLUE_FIELDS = [
  ...SHARED_FIELDS,
  ...CAR_ONLY_FIELDS,
] as const satisfies readonly (keyof Car)[];

export const TRUCK_CLUE_FIELDS = [
  ...SHARED_FIELDS,
  ...TRUCK_ONLY_FIELDS,
] as const satisfies readonly (keyof Truck)[];

export const MOTORCYCLE_CLUE_FIELDS = [
  'kind',
  'year',
  'origin',
  'fipe',
  'fuel',
  'displacement',
  'power',
  'torque',
  'transmission',
  'engineCode',
  'cylinders',
  'cylinderLayout',
  'valves',
  ...MOTORCYCLE_ONLY_FIELDS,
] as const satisfies readonly (keyof Motorcycle)[];

export const CLUE_FIELDS_BY_KIND = {
  car: CAR_CLUE_FIELDS,
  truck: TRUCK_CLUE_FIELDS,
  motorcycle: MOTORCYCLE_CLUE_FIELDS,
} as const;

// O código FIPE identifica marca, modelo e versão numa consulta pública,
// então só valor e mês de referência saem como pista.
export type SafeFipe = Pick<NonNullable<Vehicle['fipe']>, 'value' | 'referenceMonth'>;
type WithSafeFipe<T> = Omit<T, 'fipe'> & { fipe: SafeFipe | null };

export type SafeCar = WithSafeFipe<Pick<Car, (typeof CAR_CLUE_FIELDS)[number]>>;
export type SafeTruck = WithSafeFipe<Pick<Truck, (typeof TRUCK_CLUE_FIELDS)[number]>>;
export type SafeMotorcycle = WithSafeFipe<
  Pick<Motorcycle, (typeof MOTORCYCLE_CLUE_FIELDS)[number]>
>;
export type SafeVehicle = SafeCar | SafeTruck | SafeMotorcycle;

export type VehicleIdentity = {
  kind: Vehicle['kind'];
  brand: string;
  model: string;
  version: string | null;
  generation: string | null;
  story: string | null;
  year: number;
  image: Vehicle['image'];
};

function toSafeFipe(fipe: Vehicle['fipe']): SafeFipe | null {
  return fipe ? { value: fipe.value, referenceMonth: fipe.referenceMonth } : null;
}

export function toSafeVehicle(vehicle: Vehicle): SafeVehicle {
  const safe: Record<string, unknown> = {};

  for (const field of CLUE_FIELDS_BY_KIND[vehicle.kind]) {
    const value = (vehicle as Record<string, unknown>)[field];

    if (value !== undefined) {
      safe[field] = field === 'fipe' ? toSafeFipe(vehicle.fipe) : value;
    }
  }

  return safe as SafeVehicle;
}

export function toVehicleIdentity(vehicle: Vehicle): VehicleIdentity {
  return {
    kind: vehicle.kind,
    brand: vehicle.brand,
    model: vehicle.model,
    version: vehicle.version ?? null,
    generation: vehicle.generation ?? null,
    story: vehicle.story ?? null,
    year: vehicle.year,
    image: vehicle.image,
  };
}

export function describeVehicle(vehicle: Vehicle): string {
  return [vehicle.brand, vehicle.model, vehicle.version, vehicle.year].filter(Boolean).join(' ');
}

export function describeIdentity(identity: VehicleIdentity): string {
  return [identity.brand, identity.model, identity.version, identity.year]
    .filter(Boolean)
    .join(' ');
}
