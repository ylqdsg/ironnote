import type { ExportPayload, Language, WeightUnit, WorkoutEntry } from '../types';
import { convertWeight, formatWeight } from './format';
import { localizeExerciseName } from './exercises';
import { TRANSLATIONS } from './i18n';
import { isValidWorkoutEntry } from './storage';

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function triggerDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function dateStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

export function exportWorkoutsCsv(
  workouts: WorkoutEntry[],
  lang: Language = 'en',
  displayUnit?: WeightUnit,
): void {
  const t = TRANSLATIONS[lang];
  const header = t.csvHeaders.join(',');
  const rows: string[] = [header];

  for (const workout of workouts) {
    const date = workout.createdAt.slice(0, 10);
    for (const ex of workout.exercises) {
      const targetUnit = displayUnit ?? ex.unit;
      const weightCell = ex.isBodyweight
        ? formatWeight(ex, lang, targetUnit)
        : convertWeight(ex.weight, ex.unit, targetUnit);
      rows.push(
        [
          escapeCsvCell(date),
          escapeCsvCell(localizeExerciseName(ex.exercise, lang)),
          escapeCsvCell(weightCell),
          escapeCsvCell(ex.isBodyweight && !ex.isWeightedBodyweight ? '' : targetUnit),
          escapeCsvCell(ex.sets.join(' ')),
          escapeCsvCell(ex.rir ?? ''),
          escapeCsvCell(ex.note ?? ''),
        ].join(','),
      );
    }
  }

  triggerDownload(rows.join('\n'), `ironnote-workouts-${dateStamp()}.csv`, 'text/csv;charset=utf-8');
}

export function exportWorkoutsJson(workouts: WorkoutEntry[], defaultUnit: WeightUnit): void {
  const payload: ExportPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    defaultUnit,
    workouts,
  };
  triggerDownload(
    JSON.stringify(payload, null, 2),
    `ironnote-backup-${dateStamp()}.json`,
    'application/json;charset=utf-8',
  );
}

export function parseImportedJson(
  raw: string,
  lang: Language = 'en',
): { workouts: WorkoutEntry[]; defaultUnit?: WeightUnit } {
  const t = TRANSLATIONS[lang];
  const parsed: unknown = JSON.parse(raw);
  if (Array.isArray(parsed)) {
    const valid = parsed.filter(isValidWorkoutEntry);
    if (parsed.length > 0 && valid.length === 0) {
      throw new Error(t.errNoValidInArray);
    }
    return { workouts: valid };
  }
  if (parsed && typeof parsed === 'object' && 'workouts' in parsed) {
    const payload = parsed as Partial<ExportPayload>;
    if (!Array.isArray(payload.workouts)) {
      throw new Error(t.errWorkoutsMustBeArray);
    }
    const valid = payload.workouts.filter(isValidWorkoutEntry);
    if (payload.workouts.length > 0 && valid.length === 0) {
      throw new Error(t.errNoValidInBackup);
    }
    return {
      workouts: valid,
      defaultUnit: payload.defaultUnit === 'kg' || payload.defaultUnit === 'lb' ? payload.defaultUnit : undefined,
    };
  }
  throw new Error(t.errUnrecognizedJson);
}
