import React, { useMemo, useState } from 'react';
import {
  BookmarkPlus,
  CheckCircle2,
  Languages,
  Loader2,
  Search,
  Volume2,
  AlertCircle,
  BookOpen,
  ExternalLink,
  Film,
} from 'lucide-react';
import { getAllBundledWords, sanitizeDocId, TOTAL_TARGET_WORDS } from '../data/curriculum';
import { getYouGlishUrl, getYouTubeClipSearchUrl } from '../data/videoScenes';
import { speakText } from '../lib/audio';
import { getLangMeta, isEntryInLang } from '../lib/lang';
import { IS_OFFLINE_APP } from '../lib/offline';
import { PronunciationCoach } from './PronunciationCoach';
import { WordSpellingGuide } from './WordSpellingGuide';
import { WordShortcutsCard } from './WordShortcutsCard';
import type { LearningLanguage, Lecture, PronunciationFeedback, VocabWord, WordProgressRecord } from '../types';

interface DictionaryViewProps {
  language: LearningLanguage;
  allLectures: Lecture[];
  wordProgress: Record<string, WordProgressRecord>;
  onSaveWord: (word: VocabWord, mastered?: boolean, pronunciationScore?: number) => void;
  onPracticeWordInSentence: (word: string) => void;
  onOpenLetters?: () => void;
}

export const DictionaryView: React.FC<DictionaryViewProps> = ({
  language,
  allLectures,
  wordProgress,
  onSaveWord,
  onPracticeWordInSentence,
  onOpenLetters,
}) => {
  const langMeta = getLangMeta(language);
  const langLabel = langMeta.labelAr;
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'ALL' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'SAVED'>('ALL');
  const [selectedWord, setSelectedWord] = useState<VocabWord | null>(null);
  const [lookupResult, setLookupResult] = useState<VocabWord | null>(null);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const combinedWords = useMemo(() => {
    const base = getAllBundledWords(allLectures, language);
    const seenIds = new Set(base.map((w) => w.id));
    const extras: VocabWord[] = [];
    for (const entry of Object.values(wordProgress)) {
      if (!isEntryInLang(entry, language)) continue;
      if (!seenIds.has(entry.id)) {
        extras.push({
          id: entry.id,
          word: entry.word,
          arabicMeaning: entry.arabicMeaning,
          ipa: entry.ipa,
          arabicPronunciation: entry.arabicPronunciation,
          partOfSpeech: entry.partOfSpeech,
          exampleEn: entry.exampleEn,
          exampleAr: entry.exampleAr,
          sentenceNote: entry.sentenceNote,
          lectureId: entry.lectureId,
          level: 'قاموس',
          lang: language,
        });
      }
    }
    return [...extras, ...base];
  }, [allLectures, language, wordProgress]);

  const filteredWords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return combinedWords.filter((w) => {
      if (levelFilter === 'SAVED' && !wordProgress[w.id]) return false;
      if (levelFilter !== 'ALL' && levelFilter !== 'SAVED' && w.level !== levelFilter) return false;
      if (!q) return true;
      return (
        w.word.toLowerCase().includes(q) ||
        w.arabicMeaning.toLowerCase().includes(q) ||
        w.arabicPronunciation.toLowerCase().includes(q)
      );
    });
  }, [combinedWords, levelFilter, query, wordProgress]);

  const handleOpenDictionaryLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    if (!clean) return;
    setLookupError(null);
    setIsLookingUp(true);
    try {
      const res = await fetch('/api/dictionary/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: clean, lang: language }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data?.error || 'تعذر البحث في القاموس الذكي الآن.');
        return;
      }
      const entry: VocabWord = {
        id: `${langMeta.idPrefix}dict-${sanitizeDocId(data.word || clean)}`,
        word: String(data.word || clean),
        arabicMeaning: String(data.arabicMeaning || ''),
        ipa: String(data.ipa || ''),
        arabicPronunciation: String(data.arabicPronunciation || ''),
        partOfSpeech: String(data.partOfSpeech || 'كلمة'),
        level: String(data.level || 'A2'),
        exampleEn: String(data.exampleEn || ''),
        exampleAr: String(data.exampleAr || ''),
        sentenceNote: String(data.sentenceNote || ''),
        synonyms: Array.isArray(data.synonyms) ? data.synonyms.map(String) : [],
        lectureId: langMeta.customLectureId,
        lang: language,
      };
      setLookupResult(entry);
      setSelectedWord(entry);
    } catch {
      setLookupError('تحقق من اتصال الإنترنت للبحث عن أي كلمة في القاموس الذكي.');
    } finally {
      setIsLookingUp(false);
    }
  };

  const activeWord = selectedWord || lookupResult || filteredWords[0] || null;

  const handlePronunciationScore = (fb: PronunciationFeedback) => {
    if (!activeWord) return;
    onSaveWord(activeWord, fb.isCorrect, fb.score);
  };

  const activeLangSavedCount = useMemo(
    () => Object.values(wordProgress).filter((entry) => isEntryInLang(entry, language)).length,
    [language, wordProgress]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111827]">قاموس {langLabel} الشامل</h1>
          <p className="text-sm text-[#4B5563]">
            ابحث عن <strong>أي كلمة {langMeta.adjAr} أو عربية</strong> (حتى ما بعد 10,000 كلمة) لتتعرف على نطقها الدقيق، معناها، وطريقة كتابتها حرفاً بحرف.
          </p>
          <p className="text-xs text-[#6B7280] tabular-nums pt-0.5">
            هدفك: {activeLangSavedCount.toLocaleString('en-US')} / {TOTAL_TARGET_WORDS.toLocaleString('en-US')} كلمة محفوظة ({langLabel}) · {combinedWords.length.toLocaleString('en-US')} كلمة جاهزة بدون نت
          </p>
        </div>
        {(language === 'fr' || language === 'es') && onOpenLetters && (
          <button
            type="button"
            onClick={onOpenLetters}
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] text-xs font-semibold text-[#0F766E] hover:bg-[#CCFBF1] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Languages className="w-4 h-4" />
            <span>جدول حروف {langLabel}</span>
          </button>
        )}
      </div>

      {/* Smart Open Lookup Bar */}
      <form
        onSubmit={handleOpenDictionaryLookup}
        className="rounded-2xl bg-white border border-[#E4E7EC] p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#9CA3AF] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                language === 'fr'
                  ? 'اكتب أي كلمة فرنسية أو عربية... مثل: bonjour أو صبر'
                  : language === 'es'
                  ? 'اكتب أي كلمة إسبانية أو عربية... مثل: gracias أو صبر'
                  : 'اكتب أي كلمة إنجليزية أو عربية... مثل: opportunity أو صبر'
              }
              className="w-full min-h-[48px] rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] pr-11 pl-4 text-sm text-[#111827] placeholder:text-[#9CA3AF]"
            />
          </div>
          <button
            type="submit"
            disabled={isLookingUp || !query.trim()}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D9488] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isLookingUp ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>{isLookingUp ? 'جاري البحث...' : 'اشرح الكلمة بذكاء'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F1F5F9]">
            {(
              [
                ['ALL', `الكل (${combinedWords.length})`],
                ['A1', 'A1'],
                ['A2', 'A2'],
                ['B1', 'B1'],
                ['B2', 'B2'],
                ['C1', 'C1'],
                ['SAVED', `المحفوظة (${activeLangSavedCount})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setLevelFilter(key)}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  levelFilter === key
                    ? 'bg-white text-[#111827] shadow-sm'
                    : 'text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {lookupError && (
            <div className="flex items-center gap-1.5 text-xs text-[#BE123C]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{lookupError}</span>
            </div>
          )}
        </div>
      </form>

      {/* High-Yield Word-Multiplier Notes */}
      <WordShortcutsCard language={language} collapsible defaultOpen={false} />

      {/* Split Dictionary Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Word List */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E4E7EC] overflow-hidden">
          <div className="max-h-[520px] overflow-y-auto divide-y divide-[#F1F5F9]">
            {filteredWords.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <p className="text-sm text-[#4B5563]">
                  لم نجد «{query}» في القائمة الجاهزة.
                </p>
                <button
                  type="button"
                  onClick={handleOpenDictionaryLookup}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#0F766E] text-sm font-semibold text-white cursor-pointer"
                >
                  <span>ابحث عنها في القاموس {langLabel} الكامل</span>
                </button>
              </div>
            ) : (
              <>
                {filteredWords.slice(0, 700).map((w) => {
                  const isSelected = activeWord?.id === w.id;
                  const saved = wordProgress[w.id];
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setSelectedWord(w)}
                      className={`w-full min-h-[60px] px-4 py-3 flex items-center justify-between gap-3 text-right transition-colors cursor-pointer ${
                        isSelected ? 'bg-[#F0FDFA]' : 'hover:bg-[#F7F8FA]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            dir="ltr"
                            className={`font-latin text-sm font-bold truncate ${
                              isSelected ? 'text-[#0F766E]' : 'text-[#111827]'
                            }`}
                          >
                            {w.word}
                          </span>
                          <span className="text-[11px] text-[#9CA3AF]">{w.level}</span>
                        </div>
                        <p className="text-xs text-[#4B5563] truncate">
                          {w.arabicMeaning}
                          {w.arabicPronunciation && (
                            <span className="text-[#0F766E] mr-1.5">· {w.arabicPronunciation}</span>
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {saved?.pronunciationScore ? (
                          <span className="font-ipa text-xs text-[#0F766E] tabular-nums">
                            {saved.pronunciationScore}%
                          </span>
                        ) : null}
                        {saved?.status === 'mastered' && (
                          <CheckCircle2 className="w-4 h-4 text-[#0F766E]" />
                        )}
                      </div>
                    </button>
                  );
                })}
                {filteredWords.length > 700 && (
                  <p className="px-4 py-3 text-center text-xs text-[#6B7280] tabular-nums">
                    يُعرض أول 700 نتيجة من {filteredWords.length} — اكتب الكلمة للبحث السريع.
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        {/* Active Word Card */}
        <div className="lg:col-span-7">
          {activeWord ? (
            <div className="rounded-2xl bg-white border border-[#E4E7EC] p-6 sm:p-7 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F1F5F9] pb-5">
                <div className="space-y-2">
                  <p className="text-xs text-[#6B7280]">
                    {activeWord.partOfSpeech} · المستوى {activeWord.level || 'A2'}
                  </p>
                  <h2 dir="ltr" className="font-latin text-3xl sm:text-4xl font-bold text-[#111827]">
                    {activeWord.word}
                  </h2>
                  <p className="text-xl font-semibold text-[#0F766E]">{activeWord.arabicMeaning}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onSaveWord(activeWord, true)}
                  className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    wordProgress[activeWord.id]?.status === 'mastered'
                      ? 'bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E]'
                      : 'bg-white border-[#E4E7EC] text-[#374151] hover:border-[#0F766E] hover:text-[#0F766E]'
                  }`}
                >
                  {wordProgress[activeWord.id] ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <BookmarkPlus className="w-4 h-4" />
                  )}
                  <span>
                    {wordProgress[activeWord.id]?.status === 'mastered'
                      ? 'متقنة ومحفوظة'
                      : wordProgress[activeWord.id]
                      ? 'محفوظة للمراجعة'
                      : 'حفظ في كلماتي'}
                  </span>
                </button>
              </div>

              <PronunciationCoach
                targetText={activeWord.word}
                language={language}
                ipa={activeWord.ipa}
                arabicPronunciation={activeWord.arabicPronunciation}
                onResult={handlePronunciationScore}
              />

              <WordSpellingGuide
                word={activeWord.word}
                language={language}
                onOpenAlphabetGuide={onOpenLetters}
              />

              {!IS_OFFLINE_APP && typeof navigator !== 'undefined' && navigator.onLine && (
                <div className="rounded-2xl bg-[#F7F8FA] border border-[#E4E7EC] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#374151]">
                    <Film className="w-4 h-4 text-[#0F766E] shrink-0" />
                    <span>شاهد هذه الكلمة داخل مقاطع أفلام حقيقية:</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={getYouGlishUrl(activeWord.word, language)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-lg bg-white border border-[#E4E7EC] hover:border-[#0F766E] text-xs font-semibold text-[#0F766E] transition-colors"
                    >
                      <span>YouGlish</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={getYouTubeClipSearchUrl(activeWord.word, language)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-lg bg-white border border-[#E4E7EC] hover:border-[#B45309] text-xs font-semibold text-[#B45309] transition-colors"
                    >
                      <span>YouTube</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              )}

              {activeWord.exampleEn && (
                <div className="rounded-2xl bg-[#F7F8FA] border border-[#E4E7EC] p-5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#6B7280]">مثال تطبيقي</span>
                    <button
                      type="button"
                      onClick={() => speakText(activeWord.exampleEn, { lang: language })}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>اسمع المثال</span>
                    </button>
                  </div>
                  <p dir="ltr" className="font-latin text-base font-semibold text-[#111827]">
                    {activeWord.exampleEn}
                  </p>
                  <p className="text-sm text-[#4B5563]">{activeWord.exampleAr}</p>
                </div>
              )}

              {activeWord.sentenceNote && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#0F766E]">ملاحظة تكوين الجملة</p>
                  <p className="text-sm text-[#374151] leading-relaxed">{activeWord.sentenceNote}</p>
                </div>
              )}

              {activeWord.synonyms && activeWord.synonyms.length > 0 && (
                <div className="text-xs text-[#6B7280] flex flex-wrap items-center gap-2">
                  <span>مرادفات قريبة:</span>
                  {activeWord.synonyms.map((syn, idx) => (
                    <span key={syn} className="inline-flex items-center gap-1">
                      <span dir="ltr" className="font-latin font-medium text-[#111827]">
                        {syn}
                      </span>
                      {idx < (activeWord.synonyms?.length || 0) - 1 && <span>·</span>}
                    </span>
                  ))}
                </div>
              )}

              <div className="pt-3 border-t border-[#F1F5F9]">
                <button
                  type="button"
                  onClick={() => onPracticeWordInSentence(activeWord.word)}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F766E] hover:underline cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>درّب نفسك على كتابة جملة باستخدام هذه الكلمة</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-[#E4E7EC] p-10 text-center text-sm text-[#6B7280]">
              اختر كلمة من القائمة أو ابحث عن أي كلمة {langMeta.adjAr} لعرض شرحها ونطقها.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
