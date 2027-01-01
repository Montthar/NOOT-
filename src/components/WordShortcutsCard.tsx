import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Lightbulb, Volume2 } from 'lucide-react';
import {
  SHORTCUT_CATEGORY_LABELS,
  WORD_SHORTCUT_NOTES,
  type ShortcutCategory,
} from '../data/wordShortcuts';
import { getLangMeta } from '../lib/lang';
import { speakText } from '../lib/audio';
import type { LearningLanguage } from '../types';

interface WordShortcutsCardProps {
  language: LearningLanguage;
  /** If true, starts collapsed as a clean toggleable note panel (ideal for Dictionary/Lectures). */
  collapsible?: boolean;
  defaultOpen?: boolean;
}

const FILTER_ORDER: Array<ShortcutCategory | 'all'> = [
  'all',
  'bridge',
  'suffix',
  'arabic',
  'prefix',
  'trick',
];

export const WordShortcutsCard: React.FC<WordShortcutsCardProps> = ({
  language,
  collapsible = false,
  defaultOpen = true,
}) => {
  const [isOpen, setIsOpen] = useState(collapsible ? defaultOpen : true);
  const [filter, setFilter] = useState<ShortcutCategory | 'all'>('all');

  const meta = getLangMeta(language);
  const notes = useMemo(() => WORD_SHORTCUT_NOTES[language] || [], [language]);

  const availableCategories = useMemo(() => {
    const present = new Set(notes.map((n) => n.category));
    return FILTER_ORDER.filter((cat) => cat === 'all' || present.has(cat));
  }, [notes]);

  // Reset filter safely when switching languages if the category has no notes in the new lang.
  const activeFilter = availableCategories.includes(filter) ? filter : 'all';
  const filtered = useMemo(
    () => (activeFilter === 'all' ? notes : notes.filter((n) => n.category === activeFilter)),
    [activeFilter, notes]
  );

  return (
    <section className="rounded-2xl bg-white border border-[#E4E7EC] overflow-hidden">
      {/* Header / Toggle */}
      <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] flex items-center justify-center shrink-0">
            <Lightbulb className="w-4 h-4 text-[#0F766E]" />
          </div>
          <div className="space-y-0.5 min-w-0">
            <h2 className="text-base font-bold text-[#111827]">
              ملاحظات وثغرات حفظ آلاف الكلمات ({meta.labelAr})
            </h2>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              {notes.length} اختصارات ذكية تضاعف قدرتك على الحفظ والترجمة الفورية في {meta.labelAr}.
            </p>
          </div>
        </div>

        {collapsible && (
          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] text-xs font-semibold text-[#0F766E] hover:border-[#0F766E] cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{isOpen ? 'إخفاء الملاحظات' : 'عرض الملاحظات'}</span>
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        )}
      </div>

      {isOpen && (
        <div className="px-5 pb-5 pt-2 border-t border-[#F1F5F9] space-y-4">
          {/* Clean Filter Switcher */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F1F5F9] w-fit max-w-full">
            {availableCategories.map((cat) => {
              const active = activeFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`min-h-[32px] px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#111827] shadow-sm font-semibold'
                      : 'text-[#6B7280] hover:text-[#111827]'
                  }`}
                >
                  {SHORTCUT_CATEGORY_LABELS[cat]}
                </button>
              );
            })}
          </div>

          {/* Structured Shortcut Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filtered.map((note) => (
              <article
                key={note.id}
                className="rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <code
                      dir="ltr"
                      className="font-ipa text-xs font-semibold text-[#0F766E] bg-white border border-[#E4E7EC] px-2.5 py-1 rounded-lg"
                    >
                      {note.pattern}
                    </code>
                    <span className="text-[11px] font-bold text-[#B45309] whitespace-nowrap shrink-0 tabular-nums">
                      {note.multiplierAr}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-[#111827] leading-snug">
                    {note.titleAr}
                  </h3>
                  <p className="text-xs text-[#374151] leading-relaxed">{note.ruleAr}</p>
                  <p className="text-xs text-[#0F766E] leading-relaxed">
                    <strong>ملاحظة:</strong> {note.tipAr}
                  </p>
                </div>

                {/* Examples Table */}
                <div className="rounded-lg bg-white border border-[#E4E7EC] divide-y divide-[#F1F5F9] overflow-hidden">
                  {note.examples.map((ex) => (
                    <div
                      key={ex.word}
                      className="px-3 py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span dir="ltr" className="font-latin font-bold text-[#111827]">
                            {ex.word}
                          </span>
                          <span className="text-[#4B5563]">= {ex.meaningAr}</span>
                        </div>
                        {(ex.bridge || ex.pronAr) && (
                          <p className="text-[11px] text-[#6B7280] mt-0.5">
                            {ex.pronAr && <span className="text-[#0F766E]">{ex.pronAr}</span>}
                            {ex.pronAr && ex.bridge && <span className="mx-1">·</span>}
                            {ex.bridge && <span>{ex.bridge}</span>}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => speakText(ex.word, { lang: language })}
                        aria-label={`استمع إلى ${ex.word}`}
                        className="min-w-[30px] min-h-[30px] rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] hover:border-[#0F766E] text-[#0F766E] flex items-center justify-center cursor-pointer shrink-0"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
