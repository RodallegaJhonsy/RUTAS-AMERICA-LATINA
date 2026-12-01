import type { CountryCode, QuotationStatus, ReservationStatus } from '@/types/sit';

const COP_FORMATTER = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

const NUMBER_FORMATTER = new Intl.NumberFormat('es-CO', {
  maximumFractionDigits: 2,
});

export function formatCop(amount: number): string {
  return COP_FORMATTER.format(Math.round(amount));
}

export function formatCopCompact(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) {
    const millions = amount / 1_000_000;
    return `COP ${NUMBER_FORMATTER.format(Math.round(millions * 10) / 10)} M`;
  }
  return formatCop(amount);
}

export function formatPercent(value: number): string {
  return `${NUMBER_FORMATTER.format(value)} %`;
}

export function formatScore(value: number): string {
  return `${NUMBER_FORMATTER.format(value)} / 5`;
}

export function formatIsoDateShort(iso: string | null): string {
  if (!iso) return 'Por definir (salida base)';
  try {
    const date = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
    if (Number.isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat('es-CO', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    }).format(date);
  } catch {
    return iso;
  }
}

export function getExportDateStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

export const DESTINATION_MEDIA: Record<
  CountryCode,
  { hero: string; secondary: string; alt: string; accent: string }
> = {
  MX: {
    hero: '/media/mexico/chichen-itza/hero.jpg',
    secondary: '/media/mexico/ciudad-de-mexico/hero.jpg',
    alt: 'Templo de Kukulcán en Chichén Itzá, México Mágico',
    accent: '#D48C54',
  },
  PE: {
    hero: '/media/peru/machu-picchu/hero.jpg',
    secondary: '/media/peru/cusco/hero.jpg',
    alt: 'Ciudadela inca de Machu Picchu, Perú Ancestral',
    accent: '#D9B77D',
  },
};

export function getReservationStatusMeta(status: ReservationStatus): {
  label: string;
  badgeClass: string;
  dotClass: string;
} {
  switch (status) {
    case 'CONFIRMADA':
      return {
        label: 'Confirmada',
        badgeClass: 'border-[#48B882]/40 bg-[#48B882]/15 text-[#7AE0AE]',
        dotClass: 'bg-[#48B882]',
      };
    case 'PENDIENTE':
      return {
        label: 'Pendiente',
        badgeClass: 'border-[#E2B15B]/45 bg-[#E2B15B]/15 text-[#F1CA7E]',
        dotClass: 'bg-[#E2B15B]',
      };
    case 'CANCELADA':
      return {
        label: 'Cancelada',
        badgeClass: 'border-[#E57373]/40 bg-[#E57373]/15 text-[#F29D9D]',
        dotClass: 'bg-[#E57373]',
      };
  }
}

export function getQuotationStatusMeta(status: QuotationStatus): {
  label: string;
  badgeClass: string;
} {
  switch (status) {
    case 'VIGENTE':
      return {
        label: 'Vigente',
        badgeClass: 'border-[#7AB8E8]/40 bg-[#7AB8E8]/15 text-[#9DD0F5]',
      };
    case 'CONVERTIDA':
      return {
        label: 'Convertida',
        badgeClass: 'border-[#48B882]/40 bg-[#48B882]/15 text-[#7AE0AE]',
      };
    case 'ANULADA':
      return {
        label: 'Anulada',
        badgeClass: 'border-[#E57373]/40 bg-[#E57373]/15 text-[#F29D9D]',
      };
  }
}
