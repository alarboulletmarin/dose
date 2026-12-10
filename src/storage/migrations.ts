// Tout ce qui vient de l'extérieur (IndexedDB, fichier importé) passe par ici.
import { getBeverage } from '../data/beverages';
import { DEFAULT_SETTINGS, type Intake, type Settings } from './types';

const MAX_MG = 1000;
const MAX_NAME = 40;
const MAX_EPOCH_MS = 8.64e15; // au-delà, Date est invalide

export function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function oneOf<T>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function isShortcuts(v: unknown): v is Settings['shortcuts'] {
  return (
    Array.isArray(v) &&
    v.length === 3 &&
    new Set(v).size === 3 &&
    v.every((id) => typeof id === 'string' && getBeverage(id) !== undefined)
  );
}

/** Champ par champ : ce qui est absent ou invalide prend la valeur de `fallback`. */
export function normalizeSettings(raw: unknown, fallback: Settings = DEFAULT_SETTINGS): Settings {
  const r = isRecord(raw) ? raw : {};
  const bedtime = r.bedtime;
  return {
    tourDone: typeof r.tourDone === 'boolean' ? r.tourDone : fallback.tourDone,
    halfLifeH: oneOf(r.halfLifeH, [3, 5, 7] as const, fallback.halfLifeH),
    bedtime:
      typeof bedtime === 'string' && /^([01]\d|2[0-3]):(00|30)$/.test(bedtime) ? bedtime : fallback.bedtime,
    theme: oneOf(r.theme, ['auto', 'light', 'dark'] as const, fallback.theme),
    lang: oneOf(r.lang, ['auto', 'fr', 'en'] as const, fallback.lang),
    shortcuts: [...(isShortcuts(r.shortcuts) ? r.shortcuts : fallback.shortcuts)],
  };
}

/** null si mg ou takenAt n'est pas un nombre exploitable. */
export function normalizeIntake(raw: unknown): Intake | null {
  if (!isRecord(raw)) return null;
  const { id, drinkId, name, mg, takenAt } = raw;
  if (typeof mg !== 'number' || !Number.isFinite(mg)) return null;
  if (typeof takenAt !== 'number' || !(Math.abs(takenAt) <= MAX_EPOCH_MS)) return null;
  return {
    id: typeof id === 'string' && id ? id : crypto.randomUUID(),
    drinkId: typeof drinkId === 'string' && drinkId ? drinkId : 'perso',
    // par points de code, pour ne pas couper un caractère en deux
    name: typeof name === 'string' ? Array.from(name).slice(0, MAX_NAME).join('') : '',
    mg: Math.min(MAX_MG, Math.max(0, mg)),
    takenAt,
  };
}

/** Écarte les prises illisibles et redonne un id aux doublons. */
export function normalizeIntakes(raw: unknown): Intake[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  return raw.flatMap((item) => {
    const intake = normalizeIntake(item);
    if (!intake) return [];
    if (seen.has(intake.id)) intake.id = crypto.randomUUID();
    seen.add(intake.id);
    return [intake];
  });
}

/** Normalise un état de version inconnue ou partiel. Une v2 ajoutera ses conversions ici. */
export function migrate(raw: unknown): { settings: Settings; intakes: Intake[] } {
  const r = isRecord(raw) ? raw : {};
  return { settings: normalizeSettings(r.settings), intakes: normalizeIntakes(r.intakes) };
}
