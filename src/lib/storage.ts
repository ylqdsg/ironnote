import type { Language, LastSessionMatch, WeightUnit, WorkoutEntry } from '../types';
import { getCanonicalExerciseKey } from './exercises';

const KEYS = {
  draft: 'ironnote.draft.v1',
  draftUnit: 'ironnote.draftUnit.v1',
  unit: 'ironnote.unit.v1',
  lang: 'ironnote.lang.v1',
  workouts: 'ironnote.workouts.v1',
} as const;

export function loadDraft(): string {
  try {
    return localStorage.getItem(KEYS.draft) ?? '';
  } catch {
    return '';
  }
}

export function saveDraft(text: string): void {
  try {
    if (text) localStorage.setItem(KEYS.draft, text);
    else localStorage.removeItem(KEYS.draft);
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDefaultUnit(): WeightUnit {
  try {
    const val = localStorage.getItem(KEYS.unit);
    return val === 'lb' ? 'lb' : 'kg';
  } catch {
    return 'kg';
  }
}

export function saveDefaultUnit(unit: WeightUnit): void {
  try {
    localStorage.setItem(KEYS.unit, unit);
  } catch {
    // Ignore
  }
}

export function loadDraftUnit(fallback: WeightUnit): WeightUnit {
  try {
    const val = localStorage.getItem(KEYS.draftUnit);
    if (val === 'kg' || val === 'lb') return val;
    return fallback;
  } catch {
    return fallback;
  }
}

export function saveDraftUnit(unit: WeightUnit): void {
  try {
    localStorage.setItem(KEYS.draftUnit, unit);
  } catch {
    // Ignore
  }
}

export function loadLanguage(): Language {
  try {
    const val = localStorage.getItem(KEYS.lang);
    return val === 'zh' ? 'zh' : 'en';
  } catch {
    return 'en';
  }
}

export function saveLanguage(lang: Language): void {
  try {
    localStorage.setItem(KEYS.lang, lang);
  } catch {
    // Ignore
  }
}

export function loadWorkouts(): WorkoutEntry[] {
  try {
    const raw = localStorage.getItem(KEYS.workouts);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidWorkoutEntry).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
}

export function saveWorkouts(workouts: WorkoutEntry[]): void {
  try {
    localStorage.setItem(KEYS.workouts, JSON.stringify(workouts));
  } catch {
    // Ignore
  }
}

export function isValidWorkoutEntry(item: unknown): item is WorkoutEntry {
  if (!item || typeof item !== 'object') return false;
  const w = item as Partial<WorkoutEntry>;
  return (
    typeof w.id === 'string' &&
    typeof w.createdAt === 'string' &&
    Array.isArray(w.exercises)
  );
}

export function findLastSession(
  workouts: WorkoutEntry[],
  exerciseKey: string,
): LastSessionMatch | null {
  const target = getCanonicalExerciseKey(exerciseKey);
  if (!target) return null;
  for (const workout of workouts) {
    for (let i = workout.exercises.length - 1; i >= 0; i--) {
      const ex = workout.exercises[i];
      const key = getCanonicalExerciseKey(ex.exerciseKey || ex.exercise);
      if (key === target) {
        return { exercise: ex, workoutDate: workout.createdAt };
      }
    }
  }
  return null;
}
