export type WeightUnit = 'kg' | 'lb';

export type Language = 'en' | 'zh';

export interface ParsedExercise {
  id: string;
  lineNumber: number;
  raw: string;
  exercise: string;
  exerciseKey: string;
  weight: number;
  unit: WeightUnit;
  isBodyweight: boolean;
  isWeightedBodyweight: boolean;
  sets: number[];
  rir: number | null;
  note: string | null;
  totalReps: number;
  totalVolume: number;
}

export interface UnparsedLine {
  lineNumber: number;
  raw: string;
}

export type ParsedLineResult =
  | { status: 'empty'; lineNumber: number; raw: string }
  | { status: 'valid'; data: ParsedExercise }
  | { status: 'incomplete'; lineNumber: number; raw: string; reason: string };

export interface WorkoutEntry {
  id: string;
  createdAt: string; // ISO string
  rawText: string;
  defaultUnit: WeightUnit;
  exercises: ParsedExercise[];
}

export interface LastSessionMatch {
  exercise: ParsedExercise;
  workoutDate: string;
}

export interface ExportPayload {
  version: 1;
  exportedAt: string;
  defaultUnit: WeightUnit;
  workouts: WorkoutEntry[];
}
