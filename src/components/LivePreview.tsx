import type { Language, ParsedLineResult, WeightUnit, WorkoutEntry } from '../types';
import {
  formatCompactSets,
  formatRelativeDate,
  formatVolume,
  formatWeight,
} from '../lib/format';
import { localizeExerciseName } from '../lib/exercises';
import { findLastSession } from '../lib/storage';
import type { Translations } from '../lib/i18n';

interface LivePreviewProps {
  lines: ParsedLineResult[];
  workouts: WorkoutEntry[];
  displayUnit: WeightUnit;
  lang: Language;
  t: Translations;
}

export function LivePreview({ lines, workouts, displayUnit, lang, t }: LivePreviewProps) {
  const activeLines = lines.filter((line) => line.status !== 'empty');
  if (activeLines.length === 0) return null;

  return (
    <section aria-label={t.livePreviewLabel} className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-medium tracking-wide text-[#a1a1aa]">{t.livePreviewLabel}</h2>
      </div>

      <ul className="space-y-2">
        {activeLines.map((line) => {
          if (line.status === 'incomplete') {
            return (
              <li
                key={`inc-${line.lineNumber}`}
                className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg border border-dashed border-white/[0.08] bg-[#18181b]/45 px-3.5 py-2.5 text-xs"
              >
                <span className="truncate font-mono text-[#71717a]">{line.raw.trim()}</span>
                <span className="text-[#71717a]">{line.reason}</span>
              </li>
            );
          }

          const ex = line.data;
          const last = findLastSession(workouts, ex.exerciseKey);

          return (
            <li
              key={ex.id}
              className="rounded-xl border border-white/[0.08] bg-[#18181b] px-4 py-3"
            >
              <div className="flex items-baseline justify-between gap-3">
                <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <span className="truncate text-[15px] font-medium text-[#f4f4f5]">
                    {localizeExerciseName(ex.exercise, lang)}
                  </span>
                  <span className="font-mono text-sm font-medium text-[#a1a1aa] tabular-nums">
                    {formatWeight(ex, lang, displayUnit)}
                  </span>
                </div>
                <span className="shrink-0 font-mono text-xs text-[#a1a1aa] tabular-nums">
                  {formatVolume(ex, lang, displayUnit)}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {ex.sets.map((reps, i) => (
                  <span
                    key={`${ex.id}-set-${i}`}
                    className="inline-flex min-w-[28px] items-center justify-center rounded-md border border-white/[0.08] bg-[#09090b] px-2 py-0.5 font-mono text-xs font-medium text-[#f4f4f5] tabular-nums"
                  >
                    {reps}
                  </span>
                ))}

                {ex.rir !== null && (
                  <span
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums ${
                      ex.rir <= 1
                        ? 'border-amber-400/25 bg-amber-400/10 text-amber-300'
                        : 'border-white/[0.08] bg-zinc-800/70 text-[#a1a1aa]'
                    }`}
                  >
                    {t.rirPrefix} {ex.rir}
                  </span>
                )}

                {ex.note && (
                  <span className="ml-0.5 text-xs text-[#a1a1aa]">{ex.note}</span>
                )}
              </div>

              <p className="mt-2 truncate font-mono text-[11px] text-[#71717a] tabular-nums">
                {last ? (
                  <>
                    {t.lastPrefix} {formatWeight(last.exercise, lang, displayUnit)} ×{' '}
                    {formatCompactSets(last.exercise.sets)} (
                    {formatRelativeDate(last.workoutDate, lang)})
                  </>
                ) : (
                  t.firstTime
                )}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
