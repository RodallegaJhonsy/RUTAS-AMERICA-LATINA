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
    return `$ ${NUMBER_FORMATTER.format(Math.round(millions * 10) / 10)} M`;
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
    accent: '#059669',
  },
  PE: {
    hero: '/media/peru/machu-picchu/hero.jpg',
    secondary: '/media/peru/cusco/hero.jpg',
    alt: 'Ciudadela inca de Machu Picchu, Perú Ancestral',
    accent: '#0D9488',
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
        badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        dotClass: 'bg-[#16A34A]',
      };
    case 'PENDIENTE':
      return {
        label: 'Pendiente',
        badgeClass: 'border-amber-200 bg-amber-50 text-amber-700',
        dotClass: 'bg-[#D97706]',
      };
    case 'CANCELADA':
      return {
        label: 'Cancelada',
        badgeClass: 'border-red-200 bg-red-50 text-red-700',
        dotClass: 'bg-[#DC2626]',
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
        badgeClass: 'border-teal-200 bg-teal-50 text-teal-700',
      };
    case 'CONVERTIDA':
      return {
        label: 'Convertida',
        badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      };
    case 'ANULADA':
      return {
        label: 'Anulada',
        badgeClass: 'border-red-200 bg-red-50 text-red-700',
      };
  }
}
