import { useRef } from 'react';
import { Download, FileSpreadsheet, Upload } from 'lucide-react';
import type { Language, WeightUnit } from '../types';
import type { Translations } from '../lib/i18n';

interface HeaderProps {
  defaultUnit: WeightUnit;
  onUnitChange: (unit: WeightUnit) => void;
  lang: Language;
  onLangChange: (lang: Language) => void;
  t: Translations;
  hasWorkouts: boolean;
  onExportCsv: () => void;
  onExportJson: () => void;
  onImportJsonFile: (file: File) => void;
}

export function Header({
  defaultUnit,
  onUnitChange,
  lang,
  onLangChange,
  t,
  hasWorkouts,
  onExportCsv,
  onExportJson,
  onImportJsonFile,
}: HeaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJsonFile(file);
    }
    e.target.value = '';
  };

  return (
    <header
      className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#09090b]/85 backdrop-blur-md"
      style={{
        paddingTop: 'env(safe-area-inset-top, 0px)',
        paddingLeft: 'env(safe-area-inset-left, 0px)',
        paddingRight: 'env(safe-area-inset-right, 0px)',
      }}
    >
      <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-2 px-3 pb-2.5 pt-4 sm:px-5 sm:py-3">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-[#18181b] font-mono text-xs font-semibold tracking-tight text-[#f4f4f5]"
            aria-hidden="true"
          >
            IN
          </div>
          <h1 className="text-[15px] font-semibold tracking-tight text-[#f4f4f5]">IronNote</h1>
        </div>

        <div className="flex w-full items-center justify-between gap-1 sm:w-auto sm:justify-end sm:gap-2">
          <div
            className="inline-flex shrink-0 rounded-lg border border-white/[0.08] bg-[#18181b] p-0.5 font-mono text-xs"
            role="group"
            aria-label={t.unitGroupLabel}
          >
            {(['kg', 'lb'] as const).map((unit) => {
              const active = defaultUnit === unit;
              return (
                <button
                  key={unit}
                  type="button"
                  onClick={() => onUnitChange(unit)}
                  aria-pressed={active}
                  className={`min-h-[38px] touch-manipulation rounded-md px-2 font-medium transition-colors duration-150 sm:min-h-[30px] sm:px-2.5 ${
                    active
                      ? 'bg-[#f4f4f5] text-[#09090b]'
                      : 'text-[#a1a1aa] hover:text-[#f4f4f5]'
                  }`}
                >
                  {unit}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onLangChange(lang === 'en' ? 'zh' : 'en')}
            aria-label={t.langGroupLabel}
            title={t.langGroupLabel}
            className="inline-flex min-h-[42px] shrink-0 touch-manipulation items-center gap-0.5 rounded-lg border border-white/[0.08] bg-[#18181b] px-2 text-xs font-medium transition-colors duration-150 hover:border-white/[0.16] sm:min-h-[34px] sm:gap-1 sm:px-2.5"
          >
            <span className={lang === 'en' ? 'text-[#f4f4f5]' : 'text-[#71717a]'}>EN</span>
            <span className="text-zinc-600" aria-hidden="true">/</span>
            <span className={lang === 'zh' ? 'text-[#f4f4f5]' : 'text-[#71717a]'}>中</span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={!hasWorkouts}
            title={t.exportCsvTitle}
            className="inline-flex min-h-[42px] shrink-0 touch-manipulation items-center gap-1 whitespace-nowrap rounded-lg border border-white/[0.08] bg-[#18181b] px-2 text-xs font-medium text-[#a1a1aa] transition-colors duration-150 hover:border-white/[0.16] hover:text-[#f4f4f5] disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-[34px] sm:gap-1.5 sm:px-2.5"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{t.exportCsv}</span>
            <span className="sm:hidden">{t.exportCsvShort}</span>
          </button>

          <button
            type="button"
            onClick={onExportJson}
            disabled={!hasWorkouts}
            title={t.exportJsonTitle}
            className="inline-flex min-h-[42px] shrink-0 touch-manipulation items-center gap-1 whitespace-nowrap rounded-lg border border-white/[0.08] bg-[#18181b] px-2 text-xs font-medium text-[#a1a1aa] transition-colors duration-150 hover:border-white/[0.16] hover:text-[#f4f4f5] disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-[34px] sm:gap-1.5 sm:px-2.5"
          >
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{t.exportJson}</span>
            <span className="sm:hidden">{t.exportJsonShort}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title={t.importJsonTitle}
            className="inline-flex min-h-[42px] shrink-0 touch-manipulation items-center gap-1 whitespace-nowrap rounded-lg border border-white/[0.08] bg-[#18181b] px-2 text-xs font-medium text-[#a1a1aa] transition-colors duration-150 hover:border-white/[0.16] hover:text-[#f4f4f5] sm:min-h-[34px] sm:gap-1.5 sm:px-2.5"
          >
            <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{t.importJson}</span>
            <span className="sm:hidden">{t.importJsonShort}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
            aria-label={t.importInputLabel}
          />
        </div>
      </div>
    </header>
  );
}
