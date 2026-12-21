import type { Language, ParsedLineResult, WeightUnit } from '../types';
import { formatDisplayName, normalizeExerciseKey } from './format';
import { TRANSLATIONS } from './i18n';

const WEIGHT_PATTERN = /^(bw(?:\s*([+-])\s*(\d+(?:\.\d+)?)\s*(kgs?|lbs?)?)?|([+-])?(\d+(?:\.\d+)?)\s*(kgs?|lbs?)?)$/i;
const MULTIPLY_PATTERN = /^(\d+)\s*[x×]\s*(\d+)$/i;
const REPS_ONLY_PATTERN = /^(\d+)$/;

function normalizeUnit(raw: string | undefined, fallback: WeightUnit): WeightUnit {
  if (!raw) return fallback;
  return raw.toLowerCase().startsWith('l') ? 'lb' : 'kg';
}

function extractNotesAndRir(input: string): { cleaned: string; note: string | null; rir: number | null } {
  const notes: string[] = [];
  let cleaned = input.replace(/[（(]([^）)]*)[）)]/g, (_, inner: string) => {
    const t = inner.trim();
    if (t) notes.push(t);
    return ' ';
  });

  let rir: number | null = null;
  cleaned = cleaned.replace(/(?:^|\s)@?rir\s*[:=：]?\s*(\d+(?:\.\d+)?)(?=\s|$)/gi, (_, val: string) => {
    const n = Number(val);
    if (Number.isFinite(n) && n >= 0 && n <= 10) rir = n;
    return ' ';
  });

  return { cleaned: cleaned.replace(/\s+/g, ' ').trim(), note: notes.length ? notes.join('; ') : null, rir };
}

function parseSets(tokens: string[]): number[] {
  const sets: number[] = [];
  for (const raw of tokens) {
    const tok = raw.replace(/[,，、]+$/g, '');
    if (!tok) continue;
    const mult = tok.match(MULTIPLY_PATTERN);
    if (mult) {
      const count = Math.min(Number(mult[1]), 50);
      const reps = Number(mult[2]);
      if (count > 0 && reps > 0) for (let i = 0; i < count; i++) sets.push(reps);
      continue;
    }
    const single = tok.match(REPS_ONLY_PATTERN);
    if (single) {
      const reps = Number(single[1]);
      if (reps > 0) sets.push(reps);
    }
  }
  return sets;
}

export function parseWorkoutLine(
  raw: string,
  lineNumber: number,
  defaultUnit: WeightUnit,
  lang: Language = 'en',
): ParsedLineResult {
  const t = TRANSLATIONS[lang];
  const trimmed = raw.trim();
  if (!trimmed) return { status: 'empty', lineNumber, raw };

  const withoutBullet = trimmed
    .replace(/^[-*•·]\s+/, '')
    .replace(/＋/g, '+')
    .replace(/－/g, '-')
    .replace(/(\d)[,，、]+(?=\d)/g, '$1 ');
  const { cleaned, note, rir } = extractNotesAndRir(withoutBullet);
  if (!cleaned) return { status: 'incomplete', lineNumber, raw, reason: t.reasonAddAll };

  // Separate CJK exercise names glued to weight/bw, merge spaced units and "5 x 5"
  const normalized = cleaned
    .replace(/(\p{Script=Han})(?=[+-]?\d|bw(?:\b|[+-]|\d))/giu, '$1 ')
    .replace(/\b(bw)\s*([+-])\s*(\d)/gi, '$1$2$3')
    .replace(/(\d)\s+(kgs?|lbs?)\b/gi, '$1$2')
    .replace(/(\d+)\s*[x×]\s*(\d+)/gi, '$1x$2');
  const tokens = normalized.split(/\s+/).filter(Boolean);

  // Locate the first weight/bw token after at least one exercise word
  const weightIdx = tokens.findIndex((tok, i) => i >= 1 && WEIGHT_PATTERN.test(tok.replace(/,+$/, '')));
  if (weightIdx === -1) {
    return { status: 'incomplete', lineNumber, raw, reason: t.reasonWaitWeight };
  }

  const nameTokens = tokens.slice(0, weightIdx);
  const exercise = formatDisplayName(nameTokens.join(' '));
  const wMatch = tokens[weightIdx].replace(/,+$/, '').match(WEIGHT_PATTERN);
  if (!exercise || !wMatch) {
    return { status: 'incomplete', lineNumber, raw, reason: t.reasonParseError };
  }

  const isBwToken = /^bw/i.test(wMatch[1]);
  const sign = isBwToken ? wMatch[2] : wMatch[5];
  const amount = Number((isBwToken ? wMatch[3] : wMatch[6]) ?? '0');
  const unit = normalizeUnit(isBwToken ? wMatch[4] : wMatch[7], defaultUnit);
  const isWeightedBodyweight = (isBwToken && Boolean(sign)) || (!isBwToken && Boolean(sign));
  const isBodyweight = isBwToken || isWeightedBodyweight;
  const weight = sign === '-' ? -Math.abs(amount) : amount;

  const sets = parseSets(tokens.slice(weightIdx + 1));
  if (sets.length === 0) {
    return { status: 'incomplete', lineNumber, raw, reason: t.reasonAddReps };
  }

  const totalReps = sets.reduce((sum, r) => sum + r, 0);
  const totalVolume = isBodyweight && !isWeightedBodyweight ? 0 : Math.round(weight * totalReps * 100) / 100;

  return {
    status: 'valid',
    data: {
      id: `line-${lineNumber}-${normalizeExerciseKey(exercise)}`,
      lineNumber,
      raw,
      exercise,
      exerciseKey: normalizeExerciseKey(exercise),
      weight,
      unit,
      isBodyweight,
      isWeightedBodyweight,
      sets,
      rir,
      note,
      totalReps,
      totalVolume,
    },
  };
}

export function parseWorkoutText(
  text: string,
  defaultUnit: WeightUnit,
  lang: Language = 'en',
): ParsedLineResult[] {
  return text.split(/\r?\n/).map((line, idx) => parseWorkoutLine(line, idx + 1, defaultUnit, lang));
}

