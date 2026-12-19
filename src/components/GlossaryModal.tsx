import React, { useState } from "react";
import { BookMarked, Plus, RotateCcw, X } from "lucide-react";
import type {
  GlossaryByLanguage,
  GlossaryEntry,
  LanguageCode,
  TranslationFeedback,
} from "../types/bee";
import { UI_COPY } from "../data/i18n";

interface GlossaryModalProps {
  open: boolean;
  onClose: () => void;
  language: LanguageCode;
  glossary: GlossaryByLanguage;
  onUpdateGlossary: (next: GlossaryByLanguage) => void;
  onResetGlossary: () => void;
  feedbackLog: TranslationFeedback[];
}

export function GlossaryModal({
  open,
  onClose,
  language,
  glossary,
  onUpdateGlossary,
  onResetGlossary,
  feedbackLog,
}: GlossaryModalProps) {
  const t = UI_COPY[language];
  const [activeLang, setActiveLang] = useState<LanguageCode>(language);
  const [newEnglish, setNewEnglish] = useState("");
  const [newTranslation, setNewTranslation] = useState("");
  const [newCategory, setNewCategory] =
    useState<GlossaryEntry["category"]>("symptom");

  if (!open) return null;

  const entries = glossary[activeLang] ?? [];

  const handleEditTranslation = (id: string, value: string) => {
    const updated = entries.map((item) =>
      item.id === id ? { ...item, translation: value } : item
    );
    onUpdateGlossary({ ...glossary, [activeLang]: updated });
  };

  const handleAddTerm = () => {
    if (!newEnglish.trim() || !newTranslation.trim()) return;
    const item: GlossaryEntry = {
      id: `custom_${Date.now()}`,
      termKey: newEnglish.trim().toLowerCase().replace(/\s+/g, "_"),
      english: newEnglish.trim(),
      translation: newTranslation.trim(),
      category: newCategory,
    };
    onUpdateGlossary({
      ...glossary,
      [activeLang]: [item, ...entries],
    });
    setNewEnglish("");
    setNewTranslation("");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.glossaryTitle}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-emerald-800 bg-[#0d1712] text-emerald-50">
        <div className="flex items-start justify-between gap-4 border-b border-emerald-900/70 px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <BookMarked className="h-4 w-4 text-emerald-400" />
              <h2 className="text-base font-bold">{t.glossaryTitle}</h2>
            </div>
            <p className="mt-1 text-xs text-emerald-200/75">
              {t.glossarySubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg border border-emerald-800 p-2 text-emerald-200 hover:bg-emerald-950"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-900/60 bg-[#070d0a] px-5 py-3">
          <div className="flex items-center gap-1.5">
            {(["EN", "YO", "IG", "HA"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setActiveLang(code)}
                className={`rounded-md px-3 py-1.5 font-mono text-xs font-semibold ${
                  activeLang === code
                    ? "bg-emerald-500 text-slate-950"
                    : "border border-emerald-900 text-emerald-200 hover:bg-emerald-950"
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onResetGlossary}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-800 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-950"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.resetGlossaryBtn}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <div className="grid grid-cols-1 gap-2 rounded-lg border border-emerald-900/60 bg-[#070d0a] p-3 sm:grid-cols-4">
            <input
              type="text"
              value={newEnglish}
              onChange={(e) => setNewEnglish(e.target.value)}
              placeholder="English term"
              className="min-h-[38px] rounded-md border border-emerald-900 bg-[#0d1712] px-2.5 text-xs text-emerald-50 focus:border-emerald-500 focus:outline-none"
            />
            <input
              type="text"
              value={newTranslation}
              onChange={(e) => setNewTranslation(e.target.value)}
              placeholder={`${activeLang} local term`}
              className="min-h-[38px] rounded-md border border-emerald-900 bg-[#0d1712] px-2.5 text-xs text-emerald-50 focus:border-emerald-500 focus:outline-none"
            />
            <select
              value={newCategory}
              onChange={(e) =>
                setNewCategory(e.target.value as GlossaryEntry["category"])
              }
              className="min-h-[38px] rounded-md border border-emerald-900 bg-[#0d1712] px-2.5 text-xs text-emerald-50 focus:border-emerald-500 focus:outline-none"
            >
              <option value="symptom">Symptom</option>
              <option value="nutrient">Nutrient</option>
              <option value="dose">Dose / Measure</option>
              <option value="warning">Warning</option>
            </select>
            <button
              type="button"
              onClick={handleAddTerm}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md bg-emerald-500 px-3 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.addTermBtn}
            </button>
          </div>

          <div className="space-y-2.5">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="grid grid-cols-1 gap-2 rounded-lg border border-emerald-900/60 bg-[#070d0a] p-3 sm:grid-cols-12 sm:items-center"
              >
                <div className="sm:col-span-5">
                  <div className="font-mono text-[10px] uppercase text-emerald-400/80">
                    {entry.category}
                  </div>
                  <div className="text-xs font-semibold text-emerald-100">
                    {entry.english}
                  </div>
                </div>
                <div className="sm:col-span-7">
                  <input
                    type="text"
                    value={entry.translation}
                    onChange={(e) =>
                      handleEditTranslation(entry.id, e.target.value)
                    }
                    className="min-h-[38px] w-full rounded-md border border-emerald-900 bg-[#0d1712] px-3 text-xs text-emerald-50 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>

          {feedbackLog.length > 0 && (
            <div className="border-t border-emerald-900/60 pt-4 space-y-2">
              <div className="text-xs font-semibold text-amber-300">
                {t.reportBadTranslationBtn} ({feedbackLog.length})
              </div>
              <div className="space-y-1.5">
                {feedbackLog.slice(0, 6).map((fb) => (
                  <div
                    key={fb.id}
                    className="rounded-md border border-emerald-900/60 bg-[#070d0a] px-3 py-2 text-xs text-emerald-200/85"
                  >
                    <span className="font-mono font-semibold text-amber-300">
                      {fb.language} · {fb.problemName}:
                    </span>{" "}
                    {fb.note}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
