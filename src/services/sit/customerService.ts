import type {
  Customer,
  Origin,
  Passenger,
  SitStateSnapshot,
} from '@/types/sit';

export interface CreateCustomerOptions {
  displayLabel?: string;
  countryOrigin?: string;
  origin?: Origin;
}

function getNextNumericSuffix(codes: string[], prefix: string): number {
  let max = 0;
  for (const code of codes) {
    if (!code.startsWith(prefix)) continue;
    const rawNum = Number.parseInt(code.slice(prefix.length), 10);
    if (Number.isFinite(rawNum) && rawNum > max) {
      max = rawNum;
    }
  }
  return max + 1;
}

export function listCustomers(state: SitStateSnapshot): Customer[] {
  return [...state.customers];
}

export function getCustomerById(
  state: SitStateSnapshot,
  customerId: string,
): Customer | null {
  return state.customers.find((customer) => customer.id === customerId) ?? null;
}

export function listPassengers(
  state: SitStateSnapshot,
  reservationId?: string,
): Passenger[] {
  if (!reservationId) return [...state.passengers];
  return state.passengers.filter((p) => p.reservationId === reservationId);
}

/**
 * Crea un cliente ficticio (sin datos personales reales) para la simulación académica.
 */
export function createFictitiousCustomer(
  state: SitStateSnapshot,
  options?: CreateCustomerOptions,
): { state: SitStateSnapshot; customer: Customer } {
  const nextNumber = getNextNumericSuffix(
    state.customers.map((c) => c.code),
    'CLI-',
  );
  const padded = String(nextNumber).padStart(2, '0');
  const code = `CLI-${padded}`;
  const now = new Date().toISOString();

  const customer: Customer = {
    id: code,
    code,
    displayLabel: options?.displayLabel?.trim() || `Cliente simulado ${padded}`,
    countryOrigin: options?.countryOrigin?.trim() || 'Colombia (simulado)',
    origin: options?.origin ?? 'VISITOR',
    isFictitious: true,
    createdAt: now,
  };

  return {
    customer,
    state: {
      ...state,
      updatedAt: now,
      customers: [...state.customers, customer],
    },
  };
}

/**
 * Genera los registros de pasajeros ficticios asociados a una reserva.
 */
export function buildFictitiousPassengers(
  state: SitStateSnapshot,
  reservationId: string,
  customerId: string,
  count: number,
  origin: Origin,
): Passenger[] {
  const startNumber = getNextNumericSuffix(
    state.passengers.map((p) => p.code),
    'P-',
  );
  const passengers: Passenger[] = [];

  for (let i = 0; i < count; i += 1) {
    const num = startNumber + i;
    const padded = String(num).padStart(2, '0');
    const code = `P-${padded}`;
    passengers.push({
      id: code,
      code,
      reservationId,
      customerId,
      displayLabel: `Pasajero simulado ${code}`,
      origin,
      isFictitious: true,
    });
  }

  return passengers;
}
