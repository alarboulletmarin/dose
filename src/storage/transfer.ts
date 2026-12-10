// Export et import (SPEC §9.2, §9.3). Pur : ni DOM ni stockage.
import { isRecord, normalizeIntakes, normalizeSettings } from './migrations';
import { DEFAULT_SETTINGS, type ExportFile, type Intake, type Settings } from './types';

export type ImportResult = { ok: true; settings: Settings; intakes: Intake[] } | { ok: false };

export function buildExport(settings: Settings, intakes: Intake[], now: Date): ExportFile {
  return { app: 'tadose', format: 1, exportedAt: now.toISOString(), settings, intakes };
}

/** Date locale, pas UTC. */
export function exportFileName(date: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `tadose-${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}.json`;
}

/** « dose » : fichiers exportés avant le renommage. Une seule prise illisible rejette tout le fichier : rien n'est modifié à moitié. */
export function parseImport(text: string, currentSettings: Settings = DEFAULT_SETTINGS): ImportResult {
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    return { ok: false };
  }
  if (!isRecord(file) || !(file.app === 'tadose' || file.app === 'dose') || file.format !== 1 || !Array.isArray(file.intakes)) {
    return { ok: false };
  }
  const intakes = normalizeIntakes(file.intakes);
  if (intakes.length !== file.intakes.length) return { ok: false };
  return { ok: true, settings: normalizeSettings(file.settings, currentSettings), intakes };
}
