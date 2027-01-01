import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronLeft,
  Film,
  Languages,
  Loader2,
  Mic,
  Plus,
  Volume2,
  BookOpen,
} from 'lucide-react';
import {
  buildMilestoneBlocks,
  getExtraOfflineWords,
  TOTAL_TARGET_LECTURES,
  TOTAL_TARGET_WORDS,
} from '../data/curriculum';
import { buildFallbackSceneFromWords, getSceneForLecture } from '../data/videoScenes';
import type { MovieScene } from '../data/videoScenes';
import { speakText } from '../lib/audio';
import { getLangMeta } from '../lib/lang';
import { PronunciationCoach } from './PronunciationCoach';
import { WordSpellingGuide } from './WordSpellingGuide';
import { WordShortcutsCard } from './WordShortcutsCard';
import { VideoScenePlayer } from './VideoScenePlayer';
import type { LearningLanguage, Lecture, PronunciationFeedback, VocabWord, WordProgressRecord } from '../types';

const EXTRA_COUNTS_KEY = 'nutq_lecture_extra_counts_v1';
const CUSTOM_SCENES_KEY = 'nutq_custom_scenes_v1';

function loadCustomScenes(): Record<string, MovieScene> {
  try {
    const raw = localStorage.getItem(CUSTOM_SCENES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function loadExtraCounts(): Record<string, number> {
  try {
    const raw = localStorage.getItem(EXTRA_COUNTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function getExpandedLectureWords(
  lecture: Lecture,
  language: LearningLanguage,
  extraCount: number
): VocabWord[] {
  const baseWords = lecture.words.map((w) => ({ ...w, lectureId: lecture.id, lang: language }));
  if (!extraCount || extraCount <= 0) return baseWords;
  const bank = getExtraOfflineWords(language);
  const existing = new Set(baseWords.map((w) => w.word.trim().toLowerCase()));
  const startIdx = (lecture.number * 13) % Math.max(1, bank.length);
  const added: VocabWord[] = [];
  for (let i = 0; i < bank.length && added.length < extraCount; i++) {
    const cand = bank[(startIdx + i) % bank.length];
    const key = cand.word.trim().toLowerCase();
    if (existing.has(key)) continue;
    existing.add(key);
    added.push({ ...cand, lectureId: lecture.id, lang: language });
  }
  return [...baseWords, ...added];
}

interface LecturesViewProps {
  language: LearningLanguage;
  allLectures: Lecture[];
  selectedLectureId: string | null;
  completedLectureIds: string[];
  wordProgress: Record<string, WordProgressRecord>;
  onSelectLecture: (lectureId: string | null) => void;
  onMarkWordPracticed: (word: VocabWord, lectureId: string, mastered?: boolean, pronunciationScore?: number) => void;
  onCompleteLecture: (lectureId: string) => void;
  onStartLectureQuiz: (lectureId: string) => void;
  onStartLectureSpeakingQuiz: (lectureId: string) => void;
  onStartMilestoneExam: (startLecture: number, endLecture: number) => void;
  onAddCustomLecture: (lecture: Lecture) => void;
  onPracticeWordInSentence: (word: string) => void;
  onOpenLetters?: () => void;
}

export const LecturesView: React.FC<LecturesViewProps> = ({
  language,
  allLectures,
  selectedLectureId,
  completedLectureIds,
  wordProgress,
  onSelectLecture,
  onMarkWordPracticed,
  onCompleteLecture,
  onStartLectureQuiz,
  onStartLectureSpeakingQuiz,
  onStartMilestoneExam,
  onAddCustomLecture,
  onPracticeWordInSentence,
  onOpenLetters,
}) => {
  const langMeta = getLangMeta(language);
  const langLabel = langMeta.labelAr;
  const [activeWordIdx, setActiveWordIdx] = useState(0);
  const [genTopic, setGenTopic] = useState('');
  const [genLevel, setGenLevel] = useState('B1');
  const [genWordCount, setGenWordCount] = useState<number>(10);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [showGenerator, setShowGenerator] = useState(false);
  const [showVideoScene, setShowVideoScene] = useState(true);
  const [extraCounts, setExtraCounts] = useState<Record<string, number>>(() => loadExtraCounts());
  const [customScenes, setCustomScenes] = useState<Record<string, MovieScene>>(() => loadCustomScenes());

  const handleSaveCustomScene = (lectureId: string, scene: MovieScene) => {
    setCustomScenes((prev) => {
      const next = { ...prev, [lectureId]: scene };
      try {
        localStorage.setItem(CUSTOM_SCENES_KEY, JSON.stringify(next));
      } catch {
        // ignore storage limits
      }
      return next;
    });
  };

  const handleExpandLectureWords = (lectureId: string, addBy: number) => {
    setExtraCounts((prev) => {
      const next = { ...prev, [lectureId]: Math.min(40, (prev[lectureId] || 0) + addBy) };
      try {
        localStorage.setItem(EXTRA_COUNTS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const selectedLecture = useMemo(
    () => allLectures.find((l) => l.id === selectedLectureId) || null,
    [allLectures, selectedLectureId]
  );

  const selectedLectureWords = useMemo(
    () =>
      selectedLecture
        ? getExpandedLectureWords(selectedLecture, language, extraCounts[selectedLecture.id] || 0)
        : [],
    [extraCounts, language, selectedLecture]
  );

  const milestoneBlocks = useMemo(
    () => buildMilestoneBlocks(allLectures, completedLectureIds),
    [allLectures, completedLectureIds]
  );

  const handleGenerateLecture = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenError(null);
    setIsGenerating(true);
    try {
      const nextNum = Math.max(0, ...allLectures.map((l) => l.number)) + 1;
      const existingWords = allLectures.flatMap((l) => l.words.map((w) => w.word));
      const res = await fetch('/api/lecture/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lectureNumber: nextNum,
          topic: genTopic.trim() || 'المحادثة اليومية المتقدمة',
          level: genLevel,
          wordCount: Math.max(10, Math.min(30, genWordCount)),
          existingWords,
          lang: language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGenError(data?.error || 'تعذر إنشاء المحاضرة الجديدة.');
        return;
      }
      const created = data as Lecture;
      onAddCustomLecture(created);
      setGenTopic('');
      setShowGenerator(false);
      setActiveWordIdx(0);
      onSelectLecture(created.id);
    } catch {
      setGenError('تحقق من الاتصال بالإنترنت لإنشاء محاضرة جديدة.');
    } finally {
      setIsGenerating(false);
    }
  };

  // ---- Lecture Study Room ----
  if (selectedLecture) {
    const safeIdx = Math.min(activeWordIdx, Math.max(0, selectedLectureWords.length - 1));
    const currentWord = selectedLectureWords[safeIdx];
    const progressEntry = currentWord ? wordProgress[currentWord.id] : undefined;
    const isCompleted = completedLectureIds.includes(selectedLecture.id);
    const masteredInLecture = selectedLectureWords.filter(
      (w) => wordProgress[w.id]?.status === 'mastered'
    ).length;
    const extraAddedHere = extraCounts[selectedLecture.id] || 0;
    const activeScene =
      customScenes[selectedLecture.id] ||
      getSceneForLecture(selectedLecture.id) ||
      buildFallbackSceneFromWords(
        selectedLectureWords,
        selectedLecture.id,
        selectedLecture.titleAr,
        language
      );

    const handlePronunciationResult = (fb: PronunciationFeedback) => {
      if (!currentWord) return;
      onMarkWordPracticed(
        currentWord,
        selectedLecture.id,
        fb.isCorrect,
        fb.score
      );
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onSelectLecture(null);
              setActiveWordIdx(0);
            }}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl text-sm font-semibold text-[#4B5563] hover:text-[#111827] hover:bg-white transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة إلى قائمة المحاضرات</span>
          </button>

          <div className="text-xs text-[#6B7280] flex items-center gap-2 tabular-nums">
            <span>المحاضرة {selectedLecture.number}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedLecture.level}</span>
            <span aria-hidden="true">·</span>
            <span>{masteredInLecture} / {selectedLectureWords.length} كلمات متقنة</span>
          </div>
        </div>

        {/* Lecture Header & Grammar Note */}
        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#0F766E]">{selectedLecture.category}</p>
              <h1 className="text-2xl font-bold text-[#111827]">{selectedLecture.titleAr}</h1>
              <p className="text-sm text-[#4B5563]">{selectedLecture.subtitleAr}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowVideoScene((v) => !v)}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  showVideoScene
                    ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                    : 'bg-[#F7F8FA] border-[#E4E7EC] text-[#111827] hover:border-[#0F766E] hover:text-[#0F766E]'
                }`}
              >
                <Film className="w-4 h-4" />
                <span>{showVideoScene ? 'إخفاء المشهد' : 'مشهد فيديو'}</span>
              </button>
              <button
                type="button"
                onClick={() => onStartLectureSpeakingQuiz(selectedLecture.id)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] text-sm font-semibold text-[#0F766E] hover:bg-[#CCFBF1] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Mic className="w-4 h-4" />
                <span>اختبار لفظي</span>
              </button>
              <button
                type="button"
                onClick={() => onStartLectureQuiz(selectedLecture.id)}
                className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] text-sm font-semibold text-[#111827] hover:border-[#0F766E] hover:text-[#0F766E] transition-colors cursor-pointer whitespace-nowrap"
              >
                اختبرني بهذه المحاضرة
              </button>
              <button
                type="button"
                onClick={() => onCompleteLecture(selectedLecture.id)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2 rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D9488] transition-colors cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isCompleted ? 'مكتملة — مراجعة' : 'إتمام المحاضرة'}</span>
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#0F766E]">ملاحظة تكوين الجملة لهذه المحاضرة</p>
              <p className="text-sm text-[#374151] leading-relaxed">{selectedLecture.grammarFocusAr}</p>
            </div>
            <code
              dir="ltr"
              className="font-ipa text-xs bg-white border border-[#E4E7EC] px-3 py-2 rounded-lg text-[#111827] whitespace-nowrap shrink-0"
            >
              {selectedLecture.grammarPatternEn}
            </code>
          </div>
        </div>

        {/* Interactive Movie-Scene Video Player for this Lecture */}
        {showVideoScene && (
          <VideoScenePlayer
            scene={activeScene}
            lectureWords={selectedLectureWords}
            onSceneGenerated={(newScene) => handleSaveCustomScene(selectedLecture.id, newScene)}
          />
        )}

        {/* 10+ Word Split Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Word List Rail (10+ Words) */}
          <div className="lg:col-span-4 rounded-2xl bg-white border border-[#E4E7EC] divide-y divide-[#F1F5F9] overflow-hidden">
            <div className="max-h-[540px] overflow-y-auto divide-y divide-[#F1F5F9]">
            {selectedLectureWords.map((w, idx) => {
              const prog = wordProgress[w.id];
              const isSelected = idx === safeIdx;
              const isMastered = prog?.status === 'mastered';
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setActiveWordIdx(idx)}
                  className={`w-full min-h-[56px] px-4 py-3 flex items-center justify-between gap-3 text-right transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#F0FDFA]' : 'hover:bg-[#F7F8FA]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-ipa text-xs text-[#9CA3AF] tabular-nums w-5">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span
                        dir="ltr"
                        className={`font-latin text-sm font-bold truncate ${
                          isSelected ? 'text-[#0F766E]' : 'text-[#111827]'
                        }`}
                      >
                        {w.word}
                      </span>
                    </div>
                    <p className="text-xs text-[#4B5563] mr-7 truncate">
                      {w.arabicMeaning}
                      {w.arabicPronunciation && (
                        <span className="text-[#0F766E] mr-1.5">· {w.arabicPronunciation}</span>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {prog?.pronunciationScore ? (
                      <span className="font-ipa text-xs text-[#0F766E] tabular-nums">
                        {prog.pronunciationScore}%
                      </span>
                    ) : null}
                    {isMastered && <CheckCircle2 className="w-4 h-4 text-[#0F766E]" />}
                  </div>
                </button>
              );
            })}
            </div>
            {extraAddedHere < 40 && (
              <div className="p-3 bg-[#F7F8FA] flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleExpandLectureWords(selectedLecture.id, 5)}
                  className="flex-1 min-h-[38px] px-2.5 rounded-xl border border-[#E4E7EC] bg-white text-xs font-semibold text-[#0F766E] hover:border-[#0F766E] cursor-pointer whitespace-nowrap"
                >
                  + أضف 5 كلمات
                </button>
                <button
                  type="button"
                  onClick={() => handleExpandLectureWords(selectedLecture.id, 10)}
                  className="flex-1 min-h-[38px] px-2.5 rounded-xl bg-[#0F766E] text-xs font-semibold text-white hover:bg-[#0D9488] cursor-pointer whitespace-nowrap"
                >
                  + أضف 10 كلمات
                </button>
              </div>
            )}
          </div>

          {/* Active Word Detail + Pronunciation Coach */}
          {currentWord && (
            <div className="lg:col-span-8 rounded-2xl bg-white border border-[#E4E7EC] p-6 sm:p-7 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F1F5F9] pb-5">
                <div className="space-y-2">
                  <p className="text-xs text-[#6B7280]">
                    الكلمة {safeIdx + 1} من {selectedLectureWords.length} · {currentWord.partOfSpeech}
                  </p>
                  <h2 dir="ltr" className="font-latin text-3xl sm:text-4xl font-bold text-[#111827]">
                    {currentWord.word}
                  </h2>
                  <p className="text-xl font-semibold text-[#0F766E]">{currentWord.arabicMeaning}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onMarkWordPracticed(currentWord, selectedLecture.id, true)}
                  className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    progressEntry?.status === 'mastered'
                      ? 'bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E]'
                      : 'bg-white border-[#E4E7EC] text-[#374151] hover:border-[#0F766E] hover:text-[#0F766E]'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{progressEntry?.status === 'mastered' ? 'تم إتقان الكلمة' : 'تحديد كمتقنة'}</span>
                </button>
              </div>

              {/* Pronunciation Studio */}
              <PronunciationCoach
                targetText={currentWord.word}
                language={language}
                ipa={currentWord.ipa}
                arabicPronunciation={currentWord.arabicPronunciation}
                onResult={handlePronunciationResult}
              />

              {/* Spelling & Writing Guide (letter-by-letter + dictation) */}
              <WordSpellingGuide
                word={currentWord.word}
                language={language}
                onOpenAlphabetGuide={onOpenLetters}
              />

              {/* Example Sentence & Audio */}
              <div className="space-y-3 rounded-2xl bg-[#F7F8FA] border border-[#E4E7EC] p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#6B7280]">مثال في جملة</span>
                  <button
                    type="button"
                    onClick={() => speakText(currentWord.exampleEn, { lang: language })}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>اسمع الجملة</span>
                  </button>
                </div>
                <p dir="ltr" className="font-latin text-base sm:text-lg font-semibold text-[#111827]">
                  {currentWord.exampleEn}
                </p>
                <p className="text-sm text-[#4B5563]">{currentWord.exampleAr}</p>
              </div>

              {/* Word-level Sentence Building Note */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#0F766E]">ملاحظة النطق وتكوين الجملة</p>
                <p className="text-sm text-[#374151] leading-relaxed">{currentWord.sentenceNote}</p>
              </div>

              {/* Bottom Navigation & Practice */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#F1F5F9]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safeIdx === 0}
                    onClick={() => setActiveWordIdx((i) => Math.max(0, i - 1))}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E4E7EC] bg-white text-sm font-medium text-[#374151] hover:border-[#0F766E] disabled:opacity-40 cursor-pointer"
                  >
                    السابقة
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (safeIdx < selectedLectureWords.length - 1) {
                        setActiveWordIdx(safeIdx + 1);
                      } else {
                        onStartLectureQuiz(selectedLecture.id);
                      }
                    }}
                    className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D9488] cursor-pointer"
                  >
                    {safeIdx < selectedLectureWords.length - 1 ? 'الكلمة التالية' : 'ابدأ اختبار المحاضرة'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onPracticeWordInSentence(currentWord.word)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] hover:underline cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>كوّن جملة بهذه الكلمة</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---- Lectures Roadmap grouped by 7-Lecture Cycles ----
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111827]">خطة المحاضرات ({langLabel})</h1>
          <p className="text-sm text-[#4B5563]">
            كل محاضرة تبدأ من 10 كلمات (أقل شيء 10) وتستطيع زيادة الكلمات داخلها أو عند إنشاء محاضرة جديدة. بعد كل 7 محاضرات يفتح اختبارك الأسبوعي.
          </p>
          <p className="text-xs text-[#6B7280] tabular-nums pt-0.5">
            {allLectures.length} محاضرة جاهزة من هدف {TOTAL_TARGET_LECTURES} محاضرة ({TOTAL_TARGET_WORDS.toLocaleString('en-US')} كلمة) — أنشئ محاضرات جديدة في أي موضوع.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {(language === 'fr' || language === 'es') && onOpenLetters && (
            <button
              type="button"
              onClick={onOpenLetters}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] text-sm font-semibold text-[#0F766E] hover:bg-[#CCFBF1] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Languages className="w-4 h-4" />
              <span>جدول حروف {langLabel}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowGenerator((v) => !v)}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D9488] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>إنشاء محاضرة ذكية جديدة</span>
          </button>
        </div>
      </div>

      {showGenerator && (
        <form
          onSubmit={handleGenerateLecture}
          className="rounded-2xl bg-white border border-[#E4E7EC] p-5 sm:p-6 space-y-4"
        >
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[#111827]">توليد محاضرة جديدة ({genWordCount} كلمة — أقل شيء 10)</h2>
            <p className="text-xs text-[#6B7280]">
              اكتب أي موضوع تريده (مثل: الطب، البرمجة، المطعم، مقابلة العمل) واختر عدد الكلمات من 10 إلى 30.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <input
              type="text"
              value={genTopic}
              onChange={(e) => setGenTopic(e.target.value)}
              placeholder="مثال: المحادثة في المطعم أو مقابلة عمل..."
              className="sm:col-span-5 min-h-[44px] rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] px-4 text-sm text-[#111827] placeholder:text-[#9CA3AF]"
            />
            <select
              value={genLevel}
              onChange={(e) => setGenLevel(e.target.value)}
              className="sm:col-span-2 min-h-[44px] rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] px-3 text-sm font-medium text-[#111827]"
            >
              {['A1', 'A2', 'B1', 'B2', 'C1'].map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
            <select
              value={genWordCount}
              onChange={(e) => setGenWordCount(Math.max(10, Number(e.target.value)))}
              aria-label="عدد الكلمات"
              className="sm:col-span-2 min-h-[44px] rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] px-3 text-sm font-medium text-[#111827] tabular-nums"
            >
              {[10, 15, 20, 25, 30].map((c) => (
                <option key={c} value={c}>
                  {c} كلمة
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={isGenerating}
              className="sm:col-span-3 min-h-[44px] rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D9488] disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {isGenerating && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isGenerating ? 'جاري الإنشاء...' : `توليد ${genWordCount} كلمة`}</span>
            </button>
          </div>
          {genError && <p className="text-xs text-[#BE123C]">{genError}</p>}
        </form>
      )}

      {/* High-Yield Word-Multiplier Notes for Active Language */}
      <WordShortcutsCard language={language} collapsible defaultOpen />

      {milestoneBlocks.map((block) => (
        <section key={block.index} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E7EC] pb-3">
            <div className="space-y-0.5">
              <h2 className="text-lg font-bold text-[#111827]">
                الدورة {block.index}: المحاضرات {block.startLecture}–{block.endLecture}
              </h2>
              <p className="text-xs text-[#6B7280] tabular-nums">
                مكتمل {block.completedCount} من {block.lectures.length} محاضرات
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartMilestoneExam(block.startLecture, block.endLecture)}
              className={`inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                block.isUnlocked
                  ? 'bg-[#B45309] text-white hover:opacity-95'
                  : 'bg-white border border-[#E4E7EC] text-[#374151] hover:border-[#0F766E] hover:text-[#0F766E]'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>
                {block.isUnlocked ? 'ابدأ الاختبار الأسبوعي الشامل' : 'خض اختبار هذه الدورة الآن'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {block.lectures.map((lecture) => {
              const isDone = completedLectureIds.includes(lecture.id);
              const totalWords = lecture.words.length + (extraCounts[lecture.id] || 0);
              const mastered = getExpandedLectureWords(
                lecture,
                language,
                extraCounts[lecture.id] || 0
              ).filter((w) => wordProgress[w.id]?.status === 'mastered').length;
              return (
                <button
                  key={lecture.id}
                  type="button"
                  onClick={() => {
                    setActiveWordIdx(0);
                    onSelectLecture(lecture.id);
                  }}
                  className="group rounded-2xl bg-white border border-[#E4E7EC] hover:border-[#0F766E] p-5 text-right flex flex-col justify-between gap-4 transition-colors cursor-pointer"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-[#6B7280]">
                      <span className="tabular-nums">
                        محاضرة {lecture.number} · {lecture.level}
                      </span>
                      {isDone ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#0F766E]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>مكتملة</span>
                        </span>
                      ) : (
                        <span>{lecture.category}</span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-[#111827] group-hover:text-[#0F766E] transition-colors">
                      {lecture.titleAr}
                    </h3>
                    <p className="text-xs text-[#4B5563] line-clamp-2 leading-relaxed">
                      {lecture.subtitleAr}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#F1F5F9] text-xs text-[#6B7280]">
                    <span className="inline-flex items-center gap-2 tabular-nums">
                      <span>{mastered} / {totalWords} كلمات متقنة</span>
                      <span className="inline-flex items-center gap-1 text-[#0F766E] font-medium">
                        <Film className="w-3.5 h-3.5" />
                        <span>مشهد فيديو</span>
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0F766E]">
                      <span>ابدأ</span>
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
};
