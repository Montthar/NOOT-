import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Keyboard,
  Volume2,
} from 'lucide-react';
import {
  analyzeWordSpelling,
  checkDictation,
  type DictationCheckResult,
} from '../data/spanishAlphabet';
import { speakText } from '../lib/audio';
import { getLangMeta } from '../lib/lang';
import type { LearningLanguage } from '../types';

interface WordSpellingGuideProps {
  word: string;
  language: LearningLanguage;
  onOpenAlphabetGuide?: () => void;
}

export const WordSpellingGuide: React.FC<WordSpellingGuideProps> = ({
  word,
  language,
  onOpenAlphabetGuide,
}) => {
  const meta = getLangMeta(language);
  const showAlphabetLink = language === 'fr' || language === 'es';
  const units = useMemo(() => analyzeWordSpelling(word, language), [word, language]);

  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [isSpellingOut, setIsSpellingOut] = useState(false);
  const [showDictation, setShowDictation] = useState(false);
  const [hideWord, setHideWord] = useState(false);
  const [typed, setTyped] = useState('');
  const [dictResult, setDictResult] = useState<DictationCheckResult | null>(null);
  const cancelSpellRef = useRef(false);

  useEffect(() => {
    cancelSpellRef.current = true;
    setActiveIdx(null);
    setIsSpellingOut(false);
    setTyped('');
    setDictResult(null);
    setHideWord(false);
  }, [word, language]);

  useEffect(() => {
    return () => {
      cancelSpellRef.current = true;
    };
  }, []);

  const handleTapUnit = (idx: number) => {
    const unit = units[idx];
    if (!unit) return;
    setActiveIdx(idx);
    if (unit.speakText) {
      speakText(unit.speakText, { slow: true, lang: language }).catch(() => undefined);
    }
  };

  const handleSpellAloud = async () => {
    if (isSpellingOut) {
      cancelSpellRef.current = true;
      setIsSpellingOut(false);
      setActiveIdx(null);
      return;
    }

    cancelSpellRef.current = false;
    setIsSpellingOut(true);

    for (let i = 0; i < units.length; i++) {
      if (cancelSpellRef.current) break;
      const unit = units[i];
      if (!unit.speakText) continue;
      setActiveIdx(i);
      await speakText(unit.speakText, { slow: true, lang: language });
      if (cancelSpellRef.current) break;
      await new Promise((r) => window.setTimeout(r, 220));
    }

    if (!cancelSpellRef.current) {
      setActiveIdx(null);
      await speakText(word, { slow: false, lang: language });
    }
    setIsSpellingOut(false);
  };

  const handleCheckDictation = (e: React.FormEvent) => {
    e.preventDefault();
    setDictResult(checkDictation(word, typed));
  };

  const insertChar = (ch: string) => {
    setTyped((prev) => prev + ch);
    setDictResult(null);
  };

  const activeUnit = activeIdx !== null ? units[activeIdx] : null;
  const letterCount = units.filter((u) => u.speakText).length;

  return (
    <div className="rounded-2xl bg-[#F7F8FA] border border-[#E4E7EC] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <h3 className="text-sm font-bold text-[#111827]">
            شلون تنكتب؟ (التهجئة حرفاً حرفاً)
          </h3>
          <p className="text-xs text-[#6B7280] tabular-nums">
            {letterCount} وحدات صوتية — اضغط على أي حرف لسماع اسمه ومعرفة نطقه
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSpellAloud}
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              isSpellingOut
                ? 'bg-[#0F766E] border-[#0F766E] text-white'
                : 'bg-white border-[#E4E7EC] text-[#0F766E] hover:border-[#0F766E]'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{isSpellingOut ? 'إيقاف التهجئة' : 'اسمع التهجئة'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowDictation((v) => !v);
              setDictResult(null);
            }}
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              showDictation
                ? 'bg-[#111827] border-[#111827] text-white'
                : 'bg-white border-[#E4E7EC] text-[#374151] hover:border-[#0F766E] hover:text-[#0F766E]'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>جرّب تكتبها</span>
          </button>
        </div>
      </div>

      {/* Letter-by-letter tiles */}
      <div
        dir="ltr"
        className={`flex flex-wrap items-stretch gap-2 ${hideWord && showDictation ? 'blur-sm select-none pointer-events-none' : ''}`}
      >
        {units.map((unit, idx) => {
          const isSelected = activeIdx === idx;
          return (
            <button
              key={`${unit.token}-${idx}`}
              type="button"
              onClick={() => handleTapUnit(idx)}
              className={`min-w-[50px] px-2.5 py-2 rounded-xl border flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#0F766E] border-[#0F766E] text-white'
                  : unit.isSpecial
                  ? 'bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E] hover:border-[#0F766E]'
                  : 'bg-white border-[#E4E7EC] text-[#111827] hover:border-[#0F766E]'
              }`}
              title={unit.name}
            >
              <span className="font-latin text-lg font-bold leading-none">{unit.token}</span>
              <span
                dir="rtl"
                className={`text-[10px] font-medium leading-tight whitespace-nowrap ${
                  isSelected ? 'text-white/90' : 'text-[#6B7280]'
                }`}
              >
                {unit.soundAr}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Letter Explanation */}
      {activeUnit && (
        <div className="rounded-xl bg-white border border-[#E4E7EC] px-4 py-3 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0F766E]">
              <span dir="ltr" className="font-latin text-sm mx-1">
                {activeUnit.token}
              </span>
              — {activeUnit.name}
            </span>
            <span className="text-xs font-medium text-[#4B5563]">
              الصوت: <strong className="text-[#111827]">{activeUnit.soundAr}</strong>
            </span>
          </div>
          <p className="text-xs text-[#374151] leading-relaxed">{activeUnit.tipAr}</p>
        </div>
      )}

      {/* Mini Dictation / Writing Practice */}
      {showDictation && (
        <form
          onSubmit={handleCheckDictation}
          className="rounded-xl bg-white border border-[#E4E7EC] p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#111827]">
              تدريب الإملاء: اسمع الكلمة واكتبها بنفسك
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => speakText(word, { slow: true, lang: language })}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>اسمع ببطء</span>
              </button>
              <button
                type="button"
                onClick={() => setHideWord((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#4B5563] hover:text-[#111827] cursor-pointer"
              >
                {hideWord ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{hideWord ? 'أظهر الحروف' : 'أخفِ الحروف'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              dir="ltr"
              type="text"
              value={typed}
              onChange={(e) => {
                setTyped(e.target.value);
                setDictResult(null);
              }}
              placeholder={meta.typingPlaceholder}
              className="flex-1 min-h-[42px] rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] px-3.5 font-latin text-sm text-[#111827]"
            />
            <button
              type="submit"
              className="min-h-[42px] px-4 rounded-xl bg-[#0F766E] text-xs font-semibold text-white hover:bg-[#0D9488] cursor-pointer whitespace-nowrap"
            >
              فحص الكتابة
            </button>
          </div>

          {meta.accentKeys.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
              <span dir="rtl" className="text-[11px] text-[#6B7280] ml-1">
                حروف {meta.adjAr} سريعة:
              </span>
              {meta.accentKeys.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => insertChar(ch)}
                  className="min-w-[30px] h-[30px] rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] text-xs font-bold text-[#111827] hover:border-[#0F766E] hover:text-[#0F766E] cursor-pointer"
                >
                  {ch}
                </button>
              ))}
            </div>
          )}

          {dictResult && (
            <div
              className={`rounded-lg px-3 py-2 flex items-center gap-2 text-xs font-medium ${
                dictResult.exact
                  ? 'bg-[#F0FDFA] text-[#0F766E]'
                  : dictResult.almostWithoutAccents
                  ? 'bg-[#FFFBEB] text-[#92400E]'
                  : 'bg-[#FFF1F2] text-[#9F1239]'
              }`}
            >
              {dictResult.exact ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{dictResult.messageAr}</span>
            </div>
          )}
        </form>
      )}

      {onOpenAlphabetGuide && showAlphabetLink && (
        <div className="pt-1 border-t border-[#E4E7EC] flex justify-end">
          <button
            type="button"
            onClick={onOpenAlphabetGuide}
            className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
          >
            افتح جدول حروف {meta.labelAr} والنطق والكتابة
          </button>
        </div>
      )}
    </div>
  );
};
