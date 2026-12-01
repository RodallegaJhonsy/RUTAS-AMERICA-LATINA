import { createInitialSitSnapshot } from '@/data/sit';
import { SIT_SCHEMA_VERSION, SitStateSnapshotSchema } from '@/schemas/sit';
import type { ServiceResult, SitStateSnapshot } from '@/types/sit';

export const SIT_STORAGE_KEY = 'rutas-america-latina:sit:v1';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface LoadSitStateResult {
  state: SitStateSnapshot;
  source: 'storage' | 'seed' | 'recovered_from_error';
  warning: string | null;
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function migrateSnapshotIfNeeded(raw: unknown): unknown {
  if (typeof raw !== 'object' || raw === null) return raw;
  const candidate = raw as Record<string, unknown>;
  if (candidate.schemaVersion === SIT_SCHEMA_VERSION) {
    return candidate;
  }
  return candidate;
}

/**
 * Carga el estado del SIT desde localStorage bajo el espacio de nombres exclusivo.
 * Si no existe, está corrupto o localStorage no está disponible (SSR/modo privado),
 * devuelve la semilla académica oficial sin afectar otras claves de localStorage.
 */
export function loadSitState(storage?: StorageLike | null): LoadSitStateResult {
  const store = storage === undefined ? getDefaultStorage() : storage;
  if (!store) {
    return {
      state: createInitialSitSnapshot(),
      source: 'seed',
      warning: null,
    };
  }

  let rawValue: string | null = null;
  try {
    rawValue = store.getItem(SIT_STORAGE_KEY);
  } catch {
    return {
      state: createInitialSitSnapshot(),
      source: 'recovered_from_error',
      warning: 'No se pudo leer localStorage; se cargó la semilla académica en memoria.',
    };
  }

  if (!rawValue) {
    const initial = createInitialSitSnapshot();
    saveSitState(initial, store);
    return {
      state: initial,
      source: 'seed',
      warning: null,
    };
  }

  try {
    const parsedJson: unknown = JSON.parse(rawValue);
    const migrated = migrateSnapshotIfNeeded(parsedJson);
    const validated = SitStateSnapshotSchema.safeParse(migrated);
    if (!validated.success) {
      const fallback = createInitialSitSnapshot();
      saveSitState(fallback, store);
      return {
        state: fallback,
        source: 'recovered_from_error',
        warning:
          'Los datos guardados del SIT no superaron la validación; se restauró la semilla académica oficial.',
      };
    }

    if (validated.data.schemaVersion !== SIT_SCHEMA_VERSION) {
      const fallback = createInitialSitSnapshot();
      saveSitState(fallback, store);
      return {
        state: fallback,
        source: 'recovered_from_error',
        warning: `Versión de esquema no compatible (${validated.data.schemaVersion}); se restauró la semilla académica oficial.`,
      };
    }

    return {
      state: validated.data,
      source: 'storage',
      warning: null,
    };
  } catch {
    const fallback = createInitialSitSnapshot();
    saveSitState(fallback, store);
    return {
      state: fallback,
      source: 'recovered_from_error',
      warning: 'El registro guardado del SIT contenía JSON corrupto; se restauró la semilla académica.',
    };
  }
}

/**
 * Persiste el estado del SIT exclusivamente en SIT_STORAGE_KEY.
 */
export function saveSitState(
  snapshot: SitStateSnapshot,
  storage?: StorageLike | null,
): ServiceResult<void> {
  const validated = SitStateSnapshotSchema.safeParse(snapshot);
  if (!validated.success) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      message: 'No se puede guardar un estado del SIT inválido.',
    };
  }

  const store = storage === undefined ? getDefaultStorage() : storage;
  if (!store) {
    return { ok: true, data: undefined };
  }

  try {
    store.setItem(SIT_STORAGE_KEY, JSON.stringify(validated.data));
    return { ok: true, data: undefined };
  } catch {
    return {
      ok: false,
      code: 'STORAGE_ERROR',
      message:
        'No se pudo persistir el estado en localStorage (cuota excedida o almacenamiento restringido).',
    };
  }
}

/**
 * Restablece únicamente los datos del SIT a la semilla académica oficial.
 * Nunca llama a localStorage.clear() y preserva las preferencias de experienceStore.
 */
export function resetSitState(storage?: StorageLike | null): SitStateSnapshot {
  const store = storage === undefined ? getDefaultStorage() : storage;
  const fresh = createInitialSitSnapshot();
  if (store) {
    try {
      store.removeItem(SIT_STORAGE_KEY);
      store.setItem(SIT_STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Continuar con estado fresco en memoria
    }
  }
  return fresh;
}
