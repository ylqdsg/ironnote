import { useState } from 'react';
import { ChevronDown, ChevronRight, Trash2 } from 'lucide-react';
import type { Language, WeightUnit, WorkoutEntry } from '../types';
import {
  formatCompactSets,
  formatRelativeDate,
  formatShortDate,
  formatVolume,
  formatWeight,
} from '../lib/format';
import { localizeExerciseName } from '../lib/exercises';
import type { Translations } from '../lib/i18n';

interface HistorySectionProps {
  workouts: WorkoutEntry[];
  onDeleteWorkout: (id: string) => void;
  displayUnit: WeightUnit;
  lang: Language;
  t: Translations;
}

export function HistorySection({
  workouts,
  onDeleteWorkout,
  displayUnit,
  lang,
  t,
}: HistorySectionProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (workouts.length === 0) {
    return (
      <section aria-label={t.historyLabel} className="border-t border-white/[0.08] pt-5">
        <div className="flex items-center justify-between text-xs text-[#71717a]">
          <span className="font-medium text-[#a1a1aa]">{t.historyLabel} (0)</span>
          <span>{t.historyEmptyHint}</span>
        </div>
      </section>
    );
  }

  return (
    <section aria-label={t.historyLabel} className="border-t border-white/[0.08] pt-5">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex min-h-[44px] w-full touch-manipulation items-center justify-between rounded-lg py-1 text-left text-xs font-medium text-[#a1a1aa] transition-colors hover:text-[#f4f4f5] sm:min-h-[32px]"
      >
        <span className="inline-flex items-center gap-1.5">
          {isOpen ? (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{t.historyLabel}</span>
          <span className="font-mono text-[#71717a] tabular-nums">({workouts.length})</span>
        </span>
      </button>

      {isOpen && (
        <ul className="mt-3 space-y-2">
          {workouts.map((workout) => {
            const expanded = expandedId === workout.id;
            const confirming = confirmDeleteId === workout.id;
            const summary = workout.exercises
              .map((e) => localizeExerciseName(e.exercise, lang))
              .join(lang === 'zh' ? '、' : ', ');

            return (
              <li
                key={workout.id}
                className="rounded-xl border border-white/[0.08] bg-[#18181b]/70 transition-colors hover:border-white/[0.12]"
              >
                <div className="flex items-center gap-2 px-3.5 py-2.5">
                  <button
                    type="button"
                    onClick={() => setExpandedId(expanded ? null : workout.id)}
                    aria-expanded={expanded}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="font-mono text-xs font-medium text-[#f4f4f5] tabular-nums">
                        {formatShortDate(workout.createdAt, lang)}
                      </span>
                      <span className="font-mono text-[11px] text-[#71717a]">
                        {formatRelativeDate(workout.createdAt, lang)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#a1a1aa]">
                      {summary || t.emptyWorkout}
                    </p>
                  </button>

                  {confirming ? (
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteWorkout(workout.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[44px] touch-manipulation rounded-md bg-red-500/15 px-3 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/25 sm:min-h-[30px] sm:px-2.5 sm:text-[11px]"
                      >
                        {t.deleteBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[44px] touch-manipulation rounded-md px-2.5 text-xs text-[#a1a1aa] hover:text-[#f4f4f5] sm:min-h-[30px] sm:px-2 sm:text-[11px]"
                      >
                        {t.cancelBtn}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(workout.id)}
                      aria-label={t.deleteAria(formatShortDate(workout.createdAt, lang))}
                      className="inline-flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-md text-[#71717a] transition-colors hover:bg-white/[0.06] hover:text-red-300 sm:h-8 sm:w-8"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {expanded && (
                  <div className="border-t border-white/[0.06] px-3.5 py-2.5">
                    <ul className="space-y-1.5">
                      {workout.exercises.map((ex, i) => (
                        <li
                          key={`${workout.id}-${ex.id}-${i}`}
                          className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="font-medium text-[#f4f4f5]">
                              {localizeExerciseName(ex.exercise, lang)}
                            </span>
                            <span className="ml-2 font-mono text-[#a1a1aa] tabular-nums">
                              {formatWeight(ex, lang, displayUnit)} × {formatCompactSets(ex.sets)}
                            </span>
                            {ex.rir !== null && (
                              <span className="ml-1.5 font-mono text-[11px] text-[#71717a]">
                                {t.rirPrefix} {ex.rir}
                              </span>
                            )}
                            {ex.note && (
                              <span className="ml-1.5 text-[#71717a]">({ex.note})</span>
                            )}
                          </div>
                          <span className="shrink-0 font-mono text-[11px] text-[#71717a] tabular-nums">
                            {formatVolume(ex, lang, displayUnit)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
