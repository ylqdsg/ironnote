import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Timer } from 'lucide-react';
import type { Translations } from '../lib/i18n';
import { playRestDoneBeep, unlockAudio } from '../lib/audio';

type TimerPhase = 'idle' | 'running' | 'done';

interface RestTimerProps {
  t: Translations;
}

function formatCountdown(ms: number): string {
  const totalSec = Math.ceil(Math.max(0, ms) / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function RestTimer({ t }: RestTimerProps) {
  const [phase, setPhase] = useState<TimerPhase>('idle');
  const [remainingMs, setRemainingMs] = useState(0);
  const [totalMs, setTotalMs] = useState(0);
  const endTimeRef = useRef<number | null>(null);
  const doneResetRef = useRef<number | null>(null);

  const clearDoneReset = useCallback(() => {
    if (doneResetRef.current !== null) {
      window.clearTimeout(doneResetRef.current);
      doneResetRef.current = null;
    }
  }, []);

  const triggerCompletion = useCallback(() => {
    endTimeRef.current = null;
    setRemainingMs(0);
    setPhase('done');
    playRestDoneBeep();
    try {
      navigator.vibrate?.([150, 80, 150]);
    } catch {
      // Ignore unsupported vibrate
    }
    clearDoneReset();
    doneResetRef.current = window.setTimeout(() => {
      setPhase('idle');
      doneResetRef.current = null;
    }, 4500);
  }, [clearDoneReset]);

  const startPreset = useCallback(
    (seconds: number) => {
      unlockAudio();
      clearDoneReset();
      const durationMs = seconds * 1000;
      endTimeRef.current = Date.now() + durationMs;
      setTotalMs(durationMs);
      setRemainingMs(durationMs);
      setPhase('running');
    },
    [clearDoneReset],
  );

  const adjustTime = useCallback(
    (deltaSeconds: number) => {
      if (endTimeRef.current === null) return;
      const deltaMs = deltaSeconds * 1000;
      const nextEnd = endTimeRef.current + deltaMs;
      const nextRemaining = nextEnd - Date.now();
      if (nextRemaining <= 0) {
        triggerCompletion();
        return;
      }
      endTimeRef.current = nextEnd;
      setTotalMs((prev) => Math.max(prev + (deltaMs > 0 ? deltaMs : 0), nextRemaining));
      setRemainingMs(nextRemaining);
    },
    [triggerCompletion],
  );

  const stopTimer = useCallback(() => {
    endTimeRef.current = null;
    clearDoneReset();
    setRemainingMs(0);
    setTotalMs(0);
    setPhase('idle');
  }, [clearDoneReset]);

  useEffect(() => {
    if (phase !== 'running') return;
    const sync = () => {
      if (endTimeRef.current === null) return;
      const left = endTimeRef.current - Date.now();
      if (left <= 0) triggerCompletion();
      else setRemainingMs(left);
    };
    const interval = window.setInterval(sync, 200);
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [phase, triggerCompletion]);

  useEffect(() => clearDoneReset, [clearDoneReset]);

  const presets = [
    { seconds: 60, label: t.preset60s },
    { seconds: 90, label: t.preset90s },
    { seconds: 120, label: t.preset2m },
    { seconds: 180, label: t.preset3m },
  ];

  const progressPct =
    phase === 'running' && totalMs > 0 ? Math.min(100, Math.max(0, (remainingMs / totalMs) * 100)) : 0;

  return (
    <section
      aria-label={t.restLabel}
      className={`relative overflow-hidden rounded-xl border bg-[#18181b] px-3 py-1.5 transition-colors duration-200 sm:px-3.5 sm:py-2 ${
        phase === 'done'
          ? 'animate-rest-done border-emerald-400/40'
          : 'border-white/[0.08]'
      }`}
    >
      {phase === 'idle' && (
        <div className="flex items-center justify-between gap-2">
          <div className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#a1a1aa]">
            <Timer className="h-3.5 w-3.5 text-[#71717a]" aria-hidden="true" />
            <span>{t.restLabel}</span>
          </div>
          <div className="flex items-center gap-1.5">
            {presets.map((p) => (
              <button
                key={p.seconds}
                type="button"
                onClick={() => startPreset(p.seconds)}
                aria-label={t.timerAriaStart(p.label)}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center whitespace-nowrap rounded-lg border border-white/[0.08] bg-[#09090b]/70 px-2.5 font-mono text-xs font-medium text-[#f4f4f5] tabular-nums transition-colors duration-150 hover:border-white/[0.18] hover:bg-zinc-800 sm:min-h-[30px] sm:min-w-0"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {phase === 'running' && (
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Timer className="h-3.5 w-3.5 shrink-0 text-[#a1a1aa]" aria-hidden="true" />
            <span
              role="timer"
              aria-live="off"
              className="font-mono text-base font-semibold tracking-tight text-[#f4f4f5] tabular-nums sm:text-sm"
            >
              {formatCountdown(remainingMs)}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => adjustTime(-15)}
              aria-label={t.timerAriaMinus15}
              className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-lg border border-white/[0.08] bg-[#09090b]/70 px-2.5 font-mono text-xs font-medium text-[#a1a1aa] tabular-nums transition-colors hover:border-white/[0.18] hover:text-[#f4f4f5] sm:min-h-[30px]"
            >
              -15s
            </button>
            <button
              type="button"
              onClick={() => adjustTime(15)}
              aria-label={t.timerAriaPlus15}
              className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-lg border border-white/[0.08] bg-[#09090b]/70 px-2.5 font-mono text-xs font-medium text-[#a1a1aa] tabular-nums transition-colors hover:border-white/[0.18] hover:text-[#f4f4f5] sm:min-h-[30px]"
            >
              +15s
            </button>
            <button
              type="button"
              onClick={stopTimer}
              className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-lg border border-white/[0.12] bg-zinc-800 px-3 text-xs font-medium text-[#f4f4f5] transition-colors hover:bg-zinc-700 sm:min-h-[30px] sm:px-2.5"
            >
              {t.stopTimer}
            </button>
          </div>
        </div>
      )}

      {phase === 'done' && (
        <button
          type="button"
          onClick={stopTimer}
          className="flex min-h-[44px] w-full items-center justify-between gap-2 text-left sm:min-h-[30px]"
        >
          <span className="inline-flex items-center gap-2 font-mono text-sm font-semibold text-emerald-300 tabular-nums">
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>00:00</span>
          </span>
          <span className="text-xs font-medium text-emerald-200">{t.restDone}</span>
        </button>
      )}

      {phase === 'running' && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/[0.06]">
          <div
            className="h-full bg-[#f4f4f5]/80 transition-[width] duration-200 ease-linear"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}
    </section>
  );
}
