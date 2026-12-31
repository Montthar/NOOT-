import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Table2,
  Turtle,
  Volume2,
} from 'lucide-react';
import {
  EN_VS_ES_TRAPS,
  estimateSpanishPronunciationAr,
  SAMPLE_SPELLING_WORDS,
  SPANISH_ALPHABET,
  SPANISH_SPECIAL_RULES,
  type SpanishLetterInfo,
} from '../data/spanishAlphabet';
import {
  EN_VS_FR_TRAPS,
  estimateFrenchPronunciationAr,
  FRENCH_ALPHABET,
  FRENCH_SAMPLE_SPELLING_WORDS,
  FRENCH_SPECIAL_RULES,
} from '../data/frenchAlphabet';
import { speakText } from '../lib/audio';
import { WordSpellingGuide } from './WordSpellingGuide';
import type { LearningLanguage } from '../types';

interface AlphabetGuideViewProps {
  initialLang: LearningLanguage;
  onBack: () => void;
}

type GuideLang = 'fr' | 'es';
type GuideTab = 'table' | 'cards' | 'rules' | 'speller';

export const AlphabetGuideView: React.FC<AlphabetGuideViewProps> = ({
  initialLang,
  onBack,
}) => {
  const [guideLang, setGuideLang] = useState<GuideLang>(initialLang === 'es' ? 'es' : 'fr');
  const [activeTab, setActiveTab] = useState<GuideTab>('table');
  const [letterFilter, setLetterFilter] = useState<'all' | 'vowel' | 'special'>('all');

  const isFr = guideLang === 'fr';
  const letters = isFr ? FRENCH_ALPHABET : SPANISH_ALPHABET;
  const rules = isFr ? FRENCH_SPECIAL_RULES : SPANISH_SPECIAL_RULES;
  const traps = isFr ? EN_VS_FR_TRAPS : EN_VS_ES_TRAPS;
  const sampleWords = isFr ? FRENCH_SAMPLE_SPELLING_WORDS : SAMPLE_SPELLING_WORDS;
  const langLabel = isFr ? 'الفرنسية' : 'الإسبانية';

  const [selectedLetter, setSelectedLetter] = useState<SpanishLetterInfo>(
    isFr
      ? FRENCH_ALPHABET.find((l) => l.letter === 'c') || FRENCH_ALPHABET[0]
      : SPANISH_ALPHABET.find((l) => l.letter === 'ñ') || SPANISH_ALPHABET[0]
  );
  const [spellerInput, setSpellerInput] = useState(isFr ? 'bonjour' : 'mañana');

  useEffect(() => {
    if (guideLang === 'fr') {
      setSelectedLetter(FRENCH_ALPHABET.find((l) => l.letter === 'c') || FRENCH_ALPHABET[0]);
      setSpellerInput('bonjour');
    } else {
      setSelectedLetter(SPANISH_ALPHABET.find((l) => l.letter === 'ñ') || SPANISH_ALPHABET[0]);
      setSpellerInput('mañana');
    }
    setLetterFilter('all');
  }, [guideLang]);

  const filteredLetters = useMemo(() => {
    if (letterFilter === 'vowel') return letters.filter((l) => l.category === 'vowel');
    if (letterFilter === 'special') return letters.filter((l) => l.category === 'special');
    return letters;
  }, [letterFilter, letters]);

  const cleanSpellerWord = spellerInput.trim();
  const estimatedPron = useMemo(
    () =>
      isFr
        ? estimateFrenchPronunciationAr(cleanSpellerWord)
        : estimateSpanishPronunciationAr(cleanSpellerWord),
    [cleanSpellerWord, isFr]
  );

  const handlePlayLetter = (letter: SpanishLetterInfo) => {
    setSelectedLetter(letter);
    speakText(letter.nameEs, { slow: true, lang: guideLang }).catch(() => undefined);
  };

  const handlePlayExample = (text: string, slow = false) => {
    speakText(text, { slow, lang: guideLang }).catch(() => undefined);
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-2 rounded-xl text-sm font-semibold text-[#4B5563] hover:text-[#111827] hover:bg-white transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة</span>
          </button>

          {/* Language Switcher inside Guide: French (step 2) | Spanish (step 3) */}
          <div className="inline-flex items-center rounded-xl bg-[#F1F5F9] p-1 border border-[#E4E7EC]">
            <button
              type="button"
              onClick={() => setGuideLang('fr')}
              className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                isFr ? 'bg-white text-[#0F766E] shadow-sm' : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              FR جدول الفرنسية ({FRENCH_ALPHABET.length})
            </button>
            <button
              type="button"
              onClick={() => setGuideLang('es')}
              className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                !isFr ? 'bg-white text-[#0F766E] shadow-sm' : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              ES جدول الإسبانية ({SPANISH_ALPHABET.length})
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-medium text-[#0F766E] flex flex-wrap items-center gap-2">
            <span>جدول الحروف الكامل ({letters.length} حرفاً)</span>
            <span aria-hidden="true">·</span>
            <span>النطق بالعربية + الصوت</span>
            <span aria-hidden="true">·</span>
            <span>طريقة الكتابة والتركيبات</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] [text-wrap:balance]">
            جدول حروف اللغة {langLabel}: النطق وطريقة الكتابة
          </h1>
          <p className="text-sm text-[#4B5563] leading-relaxed max-w-2xl">
            {isFr
              ? 'الفرنسية لها علامات فوق الحروف (é, è, ê, ç, œ) وتركيبات ثابتة مثل oi و ou و ch و gn. الجدول بالأسفل يشرح كل حرف واسمه ونطقه وكيف يُكتب مع زر استماع.'
              : 'الإسبانية تُقرأ كما تُكتب تقريباً. الجدول بالأسفل يوضح كل الـ 27 حرفاً (مع ñ) واسم كل حرف ونطقه بالعربية وكيف يُكتب مع زر استماع لكل حرف ومثال.'}
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#F1F5F9] w-fit">
          {(
            [
              ['table', 'جدول الحروف والنطق'],
              ['cards', 'بطاقات تفاعلية'],
              ['rules', 'التركيبات وعلامات الكتابة'],
              ['speller', 'حلّل أي كلمة'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === key
                  ? 'bg-white text-[#0F766E] shadow-sm'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. Structured Alphabet Table View (Default!) */}
      {activeTab === 'table' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#111827]">
              <Table2 className="w-4 h-4 text-[#0F766E]" />
              <span>جدول كل حروف {langLabel} ({filteredLetters.length})</span>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F1F5F9]">
              {(
                [
                  ['all', `الكل (${letters.length})`],
                  ['vowel', `المتحركة (${letters.filter((l) => l.category === 'vowel').length})`],
                  ['special', `خاصة (${letters.filter((l) => l.category === 'special').length})`],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setLetterFilter(k)}
                  className={`min-h-[32px] px-3 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
                    letterFilter === k ? 'bg-white text-[#111827] shadow-sm' : 'text-[#6B7280]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#E4E7EC] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right border-collapse min-w-[700px]">
                <thead className="bg-[#F7F8FA] text-xs text-[#4B5563] border-b border-[#E4E7EC]">
                  <tr>
                    <th className="py-3.5 px-4 font-semibold whitespace-nowrap">الحرف</th>
                    <th className="py-3.5 px-4 font-semibold whitespace-nowrap">اسمه</th>
                    <th className="py-3.5 px-4 font-semibold whitespace-nowrap">النطق بالعربية</th>
                    <th className="py-3.5 px-4 font-semibold">شلون أكتبه وقاعدة النطق</th>
                    <th className="py-3.5 px-4 font-semibold whitespace-nowrap">مثال (اضغط للاستماع)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {filteredLetters.map((item) => {
                    const isSpecial = item.category === 'special';
                    const isVowel = item.category === 'vowel';
                    return (
                      <tr
                        key={item.letter}
                        className={isSpecial ? 'bg-[#FFFBEB]/45' : isVowel ? 'bg-[#F0FDFA]/45' : 'bg-white'}
                      >
                        <td className="py-3 px-4 whitespace-nowrap align-top">
                          <button
                            type="button"
                            onClick={() => handlePlayLetter(item)}
                            className="inline-flex items-center gap-2 font-latin text-lg font-bold text-[#0F766E] hover:underline cursor-pointer"
                            title={`اسمع حرف ${item.display}`}
                          >
                            <Volume2 className="w-3.5 h-3.5 shrink-0" />
                            <span dir="ltr">{item.display}</span>
                          </button>
                          <div className="text-[10px] text-[#6B7280] mt-0.5">
                            {isVowel ? 'متحرك' : isSpecial ? 'حرف خاص' : 'ساكن'}
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap align-top">
                          <p className="font-semibold text-[#111827]">{item.nameAr}</p>
                          <p dir="ltr" className="font-latin text-xs text-[#6B7280] text-right">
                            {item.nameEs} · <span className="font-ipa">{item.ipa}</span>
                          </p>
                        </td>
                        <td className="py-3 px-4 align-top font-semibold text-[#0F766E] text-xs sm:text-sm max-w-[180px]">
                          {item.soundAr}
                        </td>
                        <td className="py-3 px-4 align-top text-xs text-[#374151] leading-relaxed max-w-[300px]">
                          <p>{item.ruleAr}</p>
                          {item.englishDiffAr && (
                            <p className="text-[#92400E] mt-1 font-medium">
                              فرق عن الإنجليزية: {item.englishDiffAr}
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap align-top">
                          <button
                            type="button"
                            onClick={() => handlePlayExample(item.exampleWord)}
                            className="inline-flex items-center gap-1.5 font-latin font-bold text-sm text-[#111827] hover:text-[#0F766E] cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5 text-[#0F766E]" />
                            <span dir="ltr">{item.exampleWord}</span>
                          </button>
                          <p className="text-xs text-[#0F766E] font-medium mt-0.5">
                            {item.examplePronAr}
                          </p>
                          <p className="text-[11px] text-[#6B7280]">{item.exampleMeaningAr}</p>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Special Rules Table right underneath */}
          <div className="rounded-2xl bg-white border border-[#E4E7EC] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#F1F5F9]">
              <h2 className="text-base font-bold text-[#111827]">
                جدول العلامات والتركيبات المهمة ({langLabel})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right min-w-[600px]">
                <thead className="bg-[#F7F8FA] text-xs text-[#4B5563] border-b border-[#E4E7EC]">
                  <tr>
                    <th className="py-3 px-4 font-semibold whitespace-nowrap">الكتابة</th>
                    <th className="py-3 px-4 font-semibold whitespace-nowrap">النطق</th>
                    <th className="py-3 px-4 font-semibold">الشرح</th>
                    <th className="py-3 px-4 font-semibold whitespace-nowrap">أمثلة مسموعة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {rules.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 px-4 align-top whitespace-nowrap font-ipa font-bold text-[#0F766E]" dir="ltr">
                        {r.token}
                      </td>
                      <td className="py-3 px-4 align-top whitespace-nowrap text-xs font-semibold text-[#111827]">
                        {r.soundAr}
                      </td>
                      <td className="py-3 px-4 align-top text-xs text-[#374151] leading-relaxed max-w-[300px]">
                        {r.ruleAr}
                      </td>
                      <td className="py-3 px-4 align-top whitespace-nowrap space-y-1">
                        {r.examples.map((ex) => (
                          <button
                            key={ex.word}
                            type="button"
                            onClick={() => handlePlayExample(ex.word)}
                            className="flex items-center gap-1.5 text-xs hover:text-[#0F766E] cursor-pointer"
                          >
                            <Volume2 className="w-3 h-3 text-[#0F766E]" />
                            <span dir="ltr" className="font-latin font-bold text-[#111827]">
                              {ex.word}
                            </span>
                            <span className="text-[#6B7280]">({ex.pronAr})</span>
                          </button>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* 2. Interactive Cards View */}
      {activeTab === 'cards' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5">
            {letters.map((item) => {
              const isSelected = selectedLetter.letter === item.letter;
              const isSpecial = item.category === 'special';
              const isVowel = item.category === 'vowel';
              return (
                <button
                  key={item.letter}
                  type="button"
                  onClick={() => handlePlayLetter(item)}
                  className={`rounded-2xl border p-3 flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer min-h-[82px] ${
                    isSelected
                      ? 'bg-[#0F766E] border-[#0F766E] text-white'
                      : isSpecial
                      ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#111827] hover:border-[#B45309]'
                      : isVowel
                      ? 'bg-[#F0FDFA] border-[#99F6E4] text-[#111827] hover:border-[#0F766E]'
                      : 'bg-white border-[#E4E7EC] text-[#111827] hover:border-[#0F766E]'
                  }`}
                >
                  <span dir="ltr" className="font-latin text-xl font-bold leading-none">
                    {item.display}
                  </span>
                  <span
                    className={`text-[11px] font-medium truncate max-w-full ${
                      isSelected ? 'text-white/90' : isSpecial ? 'text-[#92400E]' : isVowel ? 'text-[#0F766E]' : 'text-[#6B7280]'
                    }`}
                  >
                    {item.shortSoundAr}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E4E7EC] p-6 space-y-5 lg:sticky lg:top-24">
            <div className="flex items-start justify-between gap-4 border-b border-[#F1F5F9] pb-4">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#6B7280]">
                  {selectedLetter.category === 'vowel'
                    ? 'حرف متحرك'
                    : selectedLetter.category === 'special'
                    ? 'حرف خاص — انتبه لنطقه'
                    : 'حرف ساكن'}
                  {' · '}
                  <span dir="ltr" className="font-ipa">{selectedLetter.ipa}</span>
                </p>
                <div className="flex items-baseline gap-3">
                  <span dir="ltr" className="font-latin text-4xl font-bold text-[#111827]">
                    {selectedLetter.display}
                  </span>
                  <span className="text-lg font-bold text-[#0F766E]">{selectedLetter.nameAr}</span>
                </div>
                <p dir="ltr" className="font-latin text-xs text-[#6B7280] text-right">
                  الاسم ب{langLabel}: {selectedLetter.nameEs}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handlePlayLetter(selectedLetter)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#0F766E] text-xs font-semibold text-white hover:bg-[#0D9488] cursor-pointer whitespace-nowrap shrink-0"
              >
                <Volume2 className="w-4 h-4" />
                <span>اسمع الحرف</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#111827]">الصوت:</p>
              <p className="text-sm font-semibold text-[#0F766E]">{selectedLetter.soundAr}</p>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#111827]">الشرح وقاعدة الكتابة:</p>
              <p className="text-sm text-[#374151] leading-relaxed">{selectedLetter.ruleAr}</p>
            </div>

            {selectedLetter.englishDiffAr && (
              <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] px-4 py-3 text-xs text-[#92400E] leading-relaxed">
                <strong>الفرق عن الإنجليزية:</strong> {selectedLetter.englishDiffAr}
              </div>
            )}

            <div className="rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#6B7280]">مثال تطبيقي</span>
                <button
                  type="button"
                  onClick={() => handlePlayExample(selectedLetter.exampleWord)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>اسمع الكلمة</span>
                </button>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span dir="ltr" className="font-latin text-xl font-bold text-[#111827]">
                  {selectedLetter.exampleWord}
                </span>
                <span className="text-sm font-semibold text-[#0F766E]">
                  {selectedLetter.exampleMeaningAr}
                </span>
              </div>
              <p className="text-xs text-[#4B5563]">
                اللفظ بالعربية: <strong className="text-[#111827]">{selectedLetter.examplePronAr}</strong>
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 3. Special Rules & EN comparison */}
      {activeTab === 'rules' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className="rounded-2xl bg-white border border-[#E4E7EC] p-5 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span dir="ltr" className="font-ipa text-sm font-bold text-[#0F766E]">
                      {rule.token}
                    </span>
                    <span className="text-xs font-medium text-[#6B7280]">{rule.soundAr}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#111827]">{rule.titleAr}</h3>
                  <p className="text-sm text-[#374151] leading-relaxed">{rule.ruleAr}</p>
                </div>

                <div className="pt-3 border-t border-[#F1F5F9] space-y-2">
                  {rule.examples.map((ex) => (
                    <div key={ex.word} className="flex items-center justify-between gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => handlePlayExample(ex.word)}
                        className="inline-flex items-center gap-1.5 font-semibold text-[#111827] hover:text-[#0F766E] cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                        <span dir="ltr" className="font-latin text-sm">
                          {ex.word}
                        </span>
                      </button>
                      <div className="text-[#4B5563]">
                        <strong className="text-[#0F766E]">{ex.pronAr}</strong>
                        <span className="mx-1.5 text-[#9CA3AF]">·</span>
                        <span>{ex.meaningAr}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <section className="rounded-2xl bg-white border border-[#E4E7EC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#F1F5F9] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#0F766E]" />
              <h2 className="text-base font-bold text-[#111827]">
                جدول الفروقات: الإنجليزية مقابل {langLabel}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right">
                <thead className="bg-[#F7F8FA] text-xs text-[#6B7280] border-b border-[#E4E7EC]">
                  <tr>
                    <th className="py-3 px-5 font-semibold">الحرف / التركيبة</th>
                    <th className="py-3 px-5 font-semibold">في الإنجليزية</th>
                    <th className="py-3 px-5 font-semibold">في {langLabel}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {traps.map((row) => (
                    <tr key={row.letter}>
                      <td className="py-3 px-5 font-latin font-bold text-[#0F766E] whitespace-nowrap">
                        {row.letter}
                      </td>
                      <td className="py-3 px-5 text-[#4B5563]">{row.en}</td>
                      <td className="py-3 px-5 font-medium text-[#111827]">{row.es}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* 4. Live Word Speller */}
      {activeTab === 'speller' && (
        <section className="rounded-2xl bg-white border border-[#E4E7EC] p-5 sm:p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#111827]">
              اكتب أي كلمة {isFr ? 'فرنسية' : 'إسبانية'} لتعرف لفظها وكيف تنكتب
            </h2>
            <p className="text-xs text-[#6B7280]">
              تقطيع فوري إلى حروف وتركيبات صوتية مع النطق العربي وتدريب الإملاء.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              dir="ltr"
              type="text"
              value={spellerInput}
              onChange={(e) => setSpellerInput(e.target.value)}
              placeholder={isFr ? 'مثال: bonjour, français, maison...' : 'مثال: mañana, gracias, lluvia...'}
              className="flex-1 min-h-[48px] rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] px-4 font-latin text-base font-semibold text-[#111827]"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!cleanSpellerWord}
                onClick={() => handlePlayExample(cleanSpellerWord, false)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 rounded-xl bg-[#0F766E] text-xs font-semibold text-white hover:bg-[#0D9488] disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                <span>اسمع الكلمة</span>
              </button>
              <button
                type="button"
                disabled={!cleanSpellerWord}
                onClick={() => handlePlayExample(cleanSpellerWord, true)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] text-xs font-semibold text-[#374151] hover:border-[#0F766E] disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                <Turtle className="w-4 h-4" />
                <span>ببطء</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
            {sampleWords.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setSpellerInput(sample)}
                className={`min-h-[34px] px-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  cleanSpellerWord.toLowerCase() === sample
                    ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                    : 'bg-white border-[#E4E7EC] text-[#4B5563] hover:border-[#0F766E]'
                }`}
              >
                {sample}
              </button>
            ))}
          </div>

          {cleanSpellerWord && (
            <div className="space-y-4 pt-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#F1F5F9] pb-3">
                <p dir="ltr" className="font-latin text-2xl sm:text-3xl font-bold text-[#111827]">
                  {cleanSpellerWord}
                </p>
                {estimatedPron && (
                  <p className="text-sm font-semibold text-[#0F766E]">
                    اللفظ التقريبي بالعربية: <span className="text-base">{estimatedPron}</span>
                  </p>
                )}
              </div>

              <WordSpellingGuide word={cleanSpellerWord} language={guideLang} />
            </div>
          )}
        </section>
      )}
    </div>
  );
};
