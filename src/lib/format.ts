import type { Language, ParsedExercise, WeightUnit } from '../types';
import { TRANSLATIONS } from './i18n';

const KG_TO_LB = 2.2046226218;

export function convertWeight(value: number, from: WeightUnit, to: WeightUnit): number {
  if (from === to) return value;
  const converted = from === 'kg' ? value * KG_TO_LB : value / KG_TO_LB;
  return Math.round(converted * 10) / 10;
}

export function formatNumber(n: number): string {
  return Number.isInteger(n)
    ? n.toLocaleString('en-US')
    : n.toLocaleString('en-US', { maximumFractionDigits: 1 });
}

export function formatWeight(
  ex: Pick<ParsedExercise, 'weight' | 'unit' | 'isBodyweight' | 'isWeightedBodyweight'>,
  lang: Language = 'en',
  displayUnit?: WeightUnit,
): string {
  if (ex.isBodyweight && !ex.isWeightedBodyweight) return TRANSLATIONS[lang].bwLabel;
  const targetUnit = displayUnit ?? ex.unit;
  const val = convertWeight(ex.weight, ex.unit, targetUnit);
  if (ex.isWeightedBodyweight) {
    const sign = val >= 0 ? '+' : '';
    return `${sign}${formatNumber(val)}${targetUnit}`;
  }
  return `${formatNumber(val)}${targetUnit}`;
}

export function formatVolume(
  ex: Pick<ParsedExercise, 'weight' | 'totalVolume' | 'totalReps' | 'unit' | 'isBodyweight' | 'isWeightedBodyweight'>,
  lang: Language = 'en',
  displayUnit?: WeightUnit,
): string {
  if (ex.isBodyweight && !ex.isWeightedBodyweight) {
    return `${ex.totalReps} ${TRANSLATIONS[lang].repsUnit}`;
  }
  const targetUnit = displayUnit ?? ex.unit;
  const convertedWeight = convertWeight(ex.weight, ex.unit, targetUnit);
  const vol =
    ex.unit === targetUnit
      ? ex.totalVolume
      : Math.round(convertedWeight * ex.totalReps * 10) / 10;
  if (ex.isWeightedBodyweight) {
    const prefix = vol >= 0 ? '+' : '';
    return `${prefix}${formatNumber(vol)} ${targetUnit}`;
  }
  return `${formatNumber(vol)} ${targetUnit}`;
}

export function formatRelativeDate(isoDate: string, lang: Language = 'en', nowMs = Date.now()): string {
  const thenMs = new Date(isoDate).getTime();
  if (Number.isNaN(thenMs)) return '';
  const t = TRANSLATIONS[lang];
  const diffDays = Math.floor((nowMs - thenMs) / 86_400_000);
  if (diffDays <= 0) return t.relToday;
  if (diffDays === 1) return t.relYesterday;
  if (diffDays < 30) return t.relDaysAgo(diffDays);
  const months = Math.floor(diffDays / 30);
  if (months === 1) return t.relOneMonthAgo;
  if (months < 12) return t.relMonthsAgo(months);
  const years = Math.floor(months / 12);
  return years === 1 ? t.relOneYearAgo : t.relYearsAgo(years);
}

export function formatShortDate(isoDate: string, lang: Language = 'en'): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatCompactSets(sets: number[]): string {
  return sets.join(', ');
}

export function normalizeExerciseKey(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function formatDisplayName(rawName: string): string {
  const trimmed = rawName.trim().replace(/\s+/g, ' ');
  if (!trimmed) return '';
  if (/[A-Z]/.test(trimmed)) return trimmed;
  return trimmed.replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
}

export function sumWorkoutVolume(exercises: ParsedExercise[], targetUnit: WeightUnit): number {
  return exercises.reduce((acc, ex) => {
    if (ex.isBodyweight && !ex.isWeightedBodyweight) return acc;
    const w = convertWeight(ex.weight, ex.unit, targetUnit);
    const vol = ex.unit === targetUnit ? ex.totalVolume : w * ex.totalReps;
    return acc + Math.max(0, vol);
  }, 0);
}
