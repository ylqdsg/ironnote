import { useEffect, useRef } from 'react';
import { Check } from 'lucide-react';
import type { WeightUnit } from '../types';
import { formatNumber } from '../lib/format';
import { insertTokenAtCursor } from '../lib/editor';
import type { Translations } from '../lib/i18n';

interface WorkoutEditorProps {
  value: string;
  onChange: (value: string) => void;
  defaultUnit: WeightUnit;
  t: Translations;
  validCount: number;
  totalVolume: number;
  onFinish: () => void;
}

export function WorkoutEditor({
  value,
  onChange,
  defaultUnit,
  t,
  validCount,
  totalVolume,
  onFinish,
}: WorkoutEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(el.scrollHeight, 152)}px`;
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && validCount > 0) {
      e.preventDefault();
      onFinish();
    }
  };

  const handleInsertToken = (token: string) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const { text, cursor } = insertTokenAtCursor(value, start, end, token);
    onChange(text);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(cursor, cursor);
    });
  };

  const quickTokens = [defaultUnit, '5x5', 'bw', '+', 'rir1', 'rir2', 'rir3', '()'];

  return (
    <section aria-label={t.editorLabel} className="space-y-2.5">
      <div className="rounded-xl border border-white/[0.08] bg-[#18181b] transition-colors duration-150 focus-within:border-white/[0.2]">
        <label htmlFor="workout-input" className="sr-only">
          {t.textareaLabel}
        </label>
        <textarea
          ref={textareaRef}
          id="workout-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t.placeholder}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="sentences"
          rows={5}
          className="block w-full resize-none rounded-xl bg-transparent px-4 py-3.5 font-mono text-[16px] leading-relaxed text-[#f4f4f5] placeholder:text-[#52525b] focus:outline-none sm:text-[15px]"
        />
      </div>

      <div
        role="toolbar"
        aria-label={t.quickInsertLabel}
        className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
      >
        {quickTokens.map((token) => (
          <button
            key={token}
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => handleInsertToken(token)}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 touch-manipulation items-center justify-center rounded-lg border border-white/[0.08] bg-[#18181b] px-3 font-mono text-xs font-medium text-[#a1a1aa] transition-colors duration-150 hover:border-white/[0.18] hover:text-[#f4f4f5] active:bg-zinc-800 sm:min-h-[30px] sm:min-w-0 sm:px-2.5"
          >
            {token}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 pt-0.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-xs text-[#a1a1aa] tabular-nums">
          {value.trim() ? (
            <>
              <span>{t.draftSaved}</span>
              <span className="mx-1.5 text-zinc-600">/</span>
              <span>{t.exerciseCount(validCount)}</span>
              {totalVolume > 0 && (
                <>
                  <span className="mx-1.5 text-zinc-600">/</span>
                  <span>
                    {formatNumber(Math.round(totalVolume))} {defaultUnit} {t.volLabel}
                  </span>
                </>
              )}
            </>
          ) : (
            <span>{t.editorHint}</span>
          )}
        </p>

        <button
          type="button"
          onClick={onFinish}
          disabled={validCount === 0}
          className="inline-flex min-h-[44px] w-full shrink-0 touch-manipulation items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#f4f4f5] px-4 text-sm font-semibold text-[#09090b] transition-opacity duration-100 hover:bg-white active:bg-zinc-200 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 sm:min-h-[42px] sm:w-auto sm:min-w-[152px]"
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          <span>{t.finishWorkout}</span>
        </button>
      </div>
    </section>
  );
}
