import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Language, ParsedExercise, WeightUnit, WorkoutEntry } from './types';
import { parseWorkoutText } from './lib/parser';
import { sumWorkoutVolume } from './lib/format';
import { TRANSLATIONS } from './lib/i18n';
import {
  loadDefaultUnit,
  loadDraft,
  loadDraftUnit,
  loadLanguage,
  loadWorkouts,
  saveDefaultUnit,
  saveDraft,
  saveDraftUnit,
  saveLanguage,
  saveWorkouts,
} from './lib/storage';
import { exportWorkoutsCsv, exportWorkoutsJson, parseImportedJson } from './lib/export';
import { Header } from './components/Header';
import { RestTimer } from './components/RestTimer';
import { WorkoutEditor } from './components/WorkoutEditor';
import { LivePreview } from './components/LivePreview';
import { HistorySection } from './components/HistorySection';
import { Toast, type ToastMessage } from './components/Toast';

export function App() {
  const [draft, setDraft] = useState<string>(() => loadDraft());
  const [defaultUnit, setDefaultUnit] = useState<WeightUnit>(() => loadDefaultUnit());
  const [draftUnit, setDraftUnit] = useState<WeightUnit>(() => {
    const initial = loadDefaultUnit();
    return loadDraft().trim() ? loadDraftUnit(initial) : initial;
  });
  const [lang, setLang] = useState<Language>(() => loadLanguage());
  const [workouts, setWorkouts] = useState<WorkoutEntry[]>(() => loadWorkouts());
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t.pageTitle;
  }, [lang, t.pageTitle]);

  const showToast = useCallback((text: string, tone: 'success' | 'error' = 'success') => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleDraftChange = useCallback(
    (next: string) => {
      const wasEmpty = !draft.trim();
      setDraft(next);
      saveDraft(next);
      if (wasEmpty || !next.trim()) {
        setDraftUnit(defaultUnit);
        saveDraftUnit(defaultUnit);
      }
    },
    [defaultUnit, draft],
  );

  const handleUnitChange = useCallback(
    (next: WeightUnit) => {
      setDefaultUnit(next);
      saveDefaultUnit(next);
      if (!draft.trim()) {
        setDraftUnit(next);
        saveDraftUnit(next);
      }
    },
    [draft],
  );

  const handleLangChange = useCallback((next: Language) => {
    setLang(next);
    saveLanguage(next);
  }, []);

  const parsedLines = useMemo(
    () => parseWorkoutText(draft, draftUnit, lang),
    [draft, draftUnit, lang],
  );

  const validExercises = useMemo<ParsedExercise[]>(
    () => parsedLines.filter((l) => l.status === 'valid').map((l) => l.data),
    [parsedLines],
  );

  const totalVolume = useMemo(
    () => sumWorkoutVolume(validExercises, defaultUnit),
    [validExercises, defaultUnit],
  );

  const handleFinishWorkout = useCallback(() => {
    if (validExercises.length === 0) return;
    const entry: WorkoutEntry = {
      id: typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `w-${Date.now()}`,
      createdAt: new Date().toISOString(),
      rawText: draft.trim(),
      defaultUnit: draftUnit,
      exercises: validExercises,
    };
    const nextWorkouts = [entry, ...workouts];
    setWorkouts(nextWorkouts);
    saveWorkouts(nextWorkouts);
    setDraft('');
    saveDraft('');
    setDraftUnit(defaultUnit);
    saveDraftUnit(defaultUnit);
    showToast(t.toastSaved(validExercises.length));
  }, [defaultUnit, draft, draftUnit, showToast, t, validExercises, workouts]);

  const handleDeleteWorkout = useCallback(
    (id: string) => {
      const next = workouts.filter((w) => w.id !== id);
      setWorkouts(next);
      saveWorkouts(next);
      showToast(t.toastDeleted);
    },
    [showToast, t, workouts],
  );

  const handleExportCsv = useCallback(() => {
    exportWorkoutsCsv(workouts, lang, defaultUnit);
    showToast(t.toastExportCsv);
  }, [defaultUnit, lang, showToast, t, workouts]);

  const handleExportJson = useCallback(() => {
    exportWorkoutsJson(workouts, defaultUnit);
    showToast(t.toastExportJson);
  }, [defaultUnit, showToast, t, workouts]);

  const handleImportJsonFile = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const result = parseImportedJson(text, lang);
        const byId = new Map<string, WorkoutEntry>();
        for (const w of workouts) byId.set(w.id, w);
        for (const w of result.workouts) byId.set(w.id, w);
        const merged = Array.from(byId.values()).sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt),
        );
        setWorkouts(merged);
        saveWorkouts(merged);
        if (result.defaultUnit) {
          setDefaultUnit(result.defaultUnit);
          saveDefaultUnit(result.defaultUnit);
          if (!draft.trim()) {
            setDraftUnit(result.defaultUnit);
            saveDraftUnit(result.defaultUnit);
          }
        }
        showToast(t.toastImported(result.workouts.length));
      } catch (err) {
        const msg = err instanceof Error ? err.message : t.toastInvalidJson;
        showToast(msg, 'error');
      }
    },
    [draft, lang, showToast, t, workouts],
  );

  return (
    <div className="min-h-dvh bg-[#09090b] text-[#f4f4f5]">
      <Header
        defaultUnit={defaultUnit}
        onUnitChange={handleUnitChange}
        lang={lang}
        onLangChange={handleLangChange}
        t={t}
        hasWorkouts={workouts.length > 0}
        onExportCsv={handleExportCsv}
        onExportJson={handleExportJson}
        onImportJsonFile={handleImportJsonFile}
      />

      <main
        className="mx-auto max-w-2xl space-y-4 px-4 pt-5 sm:space-y-6 sm:px-5 sm:pt-7"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 5rem)' }}
      >
        <RestTimer t={t} />

        <WorkoutEditor
          value={draft}
          onChange={handleDraftChange}
          defaultUnit={defaultUnit}
          t={t}
          validCount={validExercises.length}
          totalVolume={totalVolume}
          onFinish={handleFinishWorkout}
        />

        <LivePreview
          lines={parsedLines}
          workouts={workouts}
          displayUnit={defaultUnit}
          lang={lang}
          t={t}
        />

        <HistorySection
          workouts={workouts}
          onDeleteWorkout={handleDeleteWorkout}
          displayUnit={defaultUnit}
          lang={lang}
          t={t}
        />

        <footer className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 pt-6 text-center text-[11px] text-[#71717a]">
          <span>{t.footerTrust}</span>
          <span className="text-zinc-700" aria-hidden="true">·</span>
          <a
            href="mailto:1263712003@qq.com?subject=IronNote%20Feedback"
            className="underline decoration-white/15 underline-offset-2 transition-colors hover:text-[#a1a1aa] hover:decoration-white/30"
          >
            {t.footerFeedback}
          </a>
        </footer>
      </main>

      <Toast toast={toast} />
    </div>
  );
}

export default App;
