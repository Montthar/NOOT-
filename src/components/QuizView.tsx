import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Headphones,
  Loader2,
  Mic,
  PenLine,
  RotateCcw,
  Volume2,
  XCircle,
  Zap,
} from 'lucide-react';
import { buildMilestoneBlocks, getAllBundledWords } from '../data/curriculum';
import { speakText } from '../lib/audio';
import { getLangMeta, isEntryInLang } from '../lib/lang';
import { PronunciationCoach } from './PronunciationCoach';
import type {
  LearningLanguage,
  Lecture,
  PronunciationFeedback,
  QuestionMode,
  QuizResultRecord,
  QuizType,
  VocabWord,
  WordProgressRecord,
} from '../types';

interface QuizQuestion {
  id: string;
  mode: QuestionMode;
  word: VocabWord;
  options?: string[];
  correctAnswer: string;
  sentenceBlank?: string;
}

interface TranslateGrade {
  isCorrect: boolean;
  score: number;
  idealEnglish: string;
  correctedAttempt: string;
  summaryAr: string;
  notesAr: string[];
}

interface QuizViewProps {
  language: LearningLanguage;
  allLectures: Lecture[];
  completedLectureIds: string[];
  wordProgress: Record<string, WordProgressRecord>;
  quizResults: QuizResultRecord[];
  presetLaunch: {
    type: QuizType | 'speaking' | 'mistakes';
    lectureId?: string;
    startLecture?: number;
    endLecture?: number;
    nonce: number;
  } | null;
  onFinishQuiz: (result: QuizResultRecord, outcomes: Array<{ word: VocabWord; correct: boolean }>) => void;
}

function getModeOptions(language: LearningLanguage): Array<{ key: QuestionMode; label: string; desc: string }> {
  const meta = getLangMeta(language);
  const langLabel = meta.labelAr;
  const targetShort = meta.targetShort;
  return [
    {
      key: 'translate_sentence',
      label: `ترجمة وتركيب جملة (عربي ← ${targetShort})`,
      desc: `يعطيك جملة عربية وتكتبها ب${langLabel} بتصحيح ذكي`,
    },
    {
      key: 'meaning_mc',
      label: 'اختيار المعنى الصحيح',
      desc: `اختر المعنى العربي للكلمة ${langLabel}`,
    },
    {
      key: 'listen_pick',
      label: 'اسمع واختر الكلمة',
      desc: 'استمع للنطق ثم اختر الكلمة المطابقة',
    },
    {
      key: 'fill_sentence',
      label: 'أكمل الجملة الناقصة',
      desc: 'ضع الكلمة المناسبة في سياق جملة حقيقية',
    },
    {
      key: 'typing',
      label: `اكتب الكلمة ب${langLabel}`,
      desc: 'اكتب الكلمة إملائياً حسب معناها العربي',
    },
    {
      key: 'speak',
      label: 'اختبار النطق بالصوت',
      desc: 'انطق الكلمة عبر الميكروفون وافحص دقتك',
    },
  ];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function makeBlankSentence(word: string, sentence: string): string {
  const regex = new RegExp(escapeRegExp(word), 'i');
  if (regex.test(sentence)) return sentence.replace(regex, '______');
  return `${sentence} (______ )`;
}

function buildQuestionsFromWords(
  pool: VocabWord[],
  allPool: VocabWord[],
  modes: QuestionMode[],
  count: number
): QuizQuestion[] {
  const activeModes: QuestionMode[] = modes.length > 0 ? modes : ['meaning_mc'];
  const picked = shuffle(pool).slice(0, Math.min(count, Math.max(1, pool.length)));
  return picked.map((word, idx) => {
    const mode = activeModes[idx % activeModes.length];
    if (mode === 'meaning_mc') {
      const distractors = shuffle(
        allPool.filter((w) => w.id !== word.id && w.arabicMeaning !== word.arabicMeaning)
      )
        .slice(0, 3)
        .map((w) => w.arabicMeaning);
      return {
        id: `q-${idx}-${word.id}`,
        mode,
        word,
        options: shuffle([word.arabicMeaning, ...distractors]),
        correctAnswer: word.arabicMeaning,
      };
    }
    if (mode === 'listen_pick' || mode === 'fill_sentence') {
      const distractors = shuffle(allPool.filter((w) => w.id !== word.id))
        .slice(0, 3)
        .map((w) => w.word);
      return {
        id: `q-${idx}-${word.id}`,
        mode,
        word,
        options: shuffle([word.word, ...distractors]),
        correctAnswer: word.word,
        sentenceBlank: mode === 'fill_sentence' ? makeBlankSentence(word.word, word.exampleEn) : undefined,
      };
    }
    return {
      id: `q-${idx}-${word.id}`,
      mode,
      word,
      correctAnswer: mode === 'translate_sentence' ? word.exampleEn : word.word,
    };
  });
}

export const QuizView: React.FC<QuizViewProps> = ({
  language,
  allLectures,
  completedLectureIds,
  wordProgress,
  quizResults,
  presetLaunch,
  onFinishQuiz,
}) => {
  const langMeta = getLangMeta(language);
  const langLabel = langMeta.labelAr;
  const targetShort = langMeta.targetShort;
  const modeOptions = useMemo(() => getModeOptions(language), [language]);
  const allBundledWords = useMemo(
    () => getAllBundledWords(allLectures, language),
    [allLectures, language]
  );
  const langWordProgressEntries = useMemo(
    () => Object.values(wordProgress).filter((w) => isEntryInLang(w, language)),
    [language, wordProgress]
  );
  const milestoneBlocks = useMemo(
    () => buildMilestoneBlocks(allLectures, completedLectureIds),
    [allLectures, completedLectureIds]
  );

  // Builder state
  const [scope, setScope] = useState<string>(() => (allLectures[0] ? `lecture:${allLectures[0].id}` : 'all'));
  useEffect(() => {
    setScope(allLectures[0] ? `lecture:${allLectures[0].id}` : 'all');
  }, [language, allLectures]);
  const [selectedModes, setSelectedModes] = useState<QuestionMode[]>([
    'translate_sentence',
    'meaning_mc',
    'listen_pick',
    'fill_sentence',
  ]);
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [bankFilter, setBankFilter] = useState<'all' | 'levels' | 'skills' | 'challenges'>('all');

  // Runner state
  const [activeQuiz, setActiveQuiz] = useState<{
    title: string;
    quizType: QuizType;
    scopeLabel: string;
    modes: QuestionMode[];
    questions: QuizQuestion[];
  } | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [textInput, setTextInput] = useState('');
  const [answeredState, setAnsweredState] = useState<{
    answered: boolean;
    correct: boolean;
    selected?: string;
    translateGrade?: TranslateGrade;
    pronFeedback?: PronunciationFeedback;
  }>({ answered: false, correct: false });
  const [isGradingTranslate, setIsGradingTranslate] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [outcomes, setOutcomes] = useState<Array<{ word: VocabWord; correct: boolean }>>([]);
  const [summaryResult, setSummaryResult] = useState<QuizResultRecord | null>(null);

  const launchQuiz = (
    title: string,
    quizType: QuizType,
    scopeLabel: string,
    pool: VocabWord[],
    modes: QuestionMode[],
    count: number
  ) => {
    const safePool = pool.length > 0 ? pool : allBundledWords.slice(0, 10);
    const questions = buildQuestionsFromWords(safePool, allBundledWords, modes, count);
    setActiveQuiz({ title, quizType, scopeLabel, modes, questions });
    setCurrentIdx(0);
    setTextInput('');
    setAnsweredState({ answered: false, correct: false });
    setTranslateError(null);
    setOutcomes([]);
    setSummaryResult(null);
  };

  const mistakeWords = useMemo(() => {
    const byWord = new Map<string, VocabWord>();
    for (const entry of langWordProgressEntries) {
      if (entry.wrongCount > 0 || entry.status === 'needs_review') {
        byWord.set(entry.word.toLowerCase(), {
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
          lang: language,
        });
      }
    }
    for (const r of quizResults) {
      for (const mw of r.missedWords) {
        const key = mw.toLowerCase();
        if (!byWord.has(key)) {
          const match = allBundledWords.find((w) => w.word.toLowerCase() === key);
          if (match && wordProgress[match.id]?.status !== 'mastered') {
            byWord.set(key, match);
          }
        }
      }
    }
    return Array.from(byWord.values());
  }, [allBundledWords, langWordProgressEntries, language, quizResults, wordProgress]);

  const startSpeakingExam = (lectureId?: string) => {
    if (lectureId) {
      const lec = allLectures.find((l) => l.id === lectureId);
      if (lec) {
        launchQuiz(
          `الاختبار اللفظي — المحاضرة ${lec.number}`,
          'lecture',
          `اختبار نطق (${lec.titleAr})`,
          lec.words.map((w) => ({ ...w, lectureId: lec.id })),
          ['speak'],
          lec.words.length
        );
        return;
      }
    }
    const practicedWords = langWordProgressEntries.map((w) => ({
      id: w.id,
      word: w.word,
      arabicMeaning: w.arabicMeaning,
      ipa: w.ipa,
      arabicPronunciation: w.arabicPronunciation,
      partOfSpeech: w.partOfSpeech,
      exampleEn: w.exampleEn,
      exampleAr: w.exampleAr,
      sentenceNote: w.sentenceNote,
      lectureId: w.lectureId,
      lang: language,
    }));
    const pool = practicedWords.length >= 3 ? practicedWords : allBundledWords.slice(0, 10);
    launchQuiz(
      'الاختبار اللفظي بالصوت',
      'custom',
      'فحص النطق عبر الميكروفون',
      pool,
      ['speak'],
      Math.min(8, pool.length)
    );
  };

  const startMistakesExam = (customWords?: VocabWord[], label = 'إعادة اختبار الأخطاء') => {
    const pool = customWords && customWords.length > 0 ? customWords : mistakeWords;
    if (pool.length === 0) return;
    launchQuiz(
      label,
      'custom',
      `${pool.length} كلمات أخطأت فيها سابقاً`,
      pool,
      ['meaning_mc', 'speak', 'translate_sentence', 'typing'],
      Math.min(15, pool.length)
    );
  };

  useEffect(() => {
    if (!presetLaunch) return;
    if (presetLaunch.type === 'speaking') {
      startSpeakingExam(presetLaunch.lectureId);
    } else if (presetLaunch.type === 'mistakes') {
      if (mistakeWords.length > 0) {
        startMistakesExam(mistakeWords, 'اختبار إعادة الأخطاء');
      } else {
        setScope('weak');
        setSelectedModes(['meaning_mc', 'speak', 'translate_sentence']);
      }
    } else if (presetLaunch.type === 'lecture' && presetLaunch.lectureId) {
      const lec = allLectures.find((l) => l.id === presetLaunch.lectureId);
      if (lec) {
        launchQuiz(
          `اختبار المحاضرة ${lec.number}: ${lec.titleAr}`,
          'lecture',
          `المحاضرة ${lec.number}`,
          lec.words.map((w) => ({ ...w, lectureId: lec.id })),
          ['meaning_mc', 'listen_pick', 'translate_sentence', 'fill_sentence', 'speak', 'typing'],
          10
        );
      }
    } else if (presetLaunch.type === 'milestone_7') {
      const start = presetLaunch.startLecture || 1;
      const end = presetLaunch.endLecture || 7;
      const words = allLectures
        .filter((l) => l.number >= start && l.number <= end)
        .flatMap((l) => l.words.map((w) => ({ ...w, lectureId: l.id })));
      launchQuiz(
        `الاختبار الأسبوعي (المحاضرات ${start}–${end})`,
        'milestone_7',
        `الدورة الأسبوعية ${start}–${end}`,
        words,
        ['translate_sentence', 'meaning_mc', 'fill_sentence', 'listen_pick', 'speak', 'typing'],
        Math.min(12, Math.max(8, words.length))
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetLaunch?.nonce]);

  const toggleMode = (mode: QuestionMode) => {
    setSelectedModes((prev) =>
      prev.includes(mode)
        ? prev.length > 1
          ? prev.filter((m) => m !== mode)
          : prev
        : [...prev, mode]
    );
  };

  const handleStartCustomQuiz = () => {
    let pool: VocabWord[] = [];
    let scopeLabel = '';
    let quizType: QuizType = 'custom';

    if (scope === 'all') {
      pool = allBundledWords;
      scopeLabel = 'جميع الكلمات';
    } else if (scope === 'weak') {
      const weakIds = new Set(
        langWordProgressEntries
          .filter((w) => w.wrongCount > 0 || w.status === 'needs_review')
          .map((w) => w.id)
      );
      pool = allBundledWords.filter((w) => weakIds.has(w.id));
      scopeLabel = 'الكلمات التي تحتاج مراجعة';
    } else if (scope === 'saved') {
      pool = langWordProgressEntries.map((w) => ({
        id: w.id,
        word: w.word,
        arabicMeaning: w.arabicMeaning,
        ipa: w.ipa,
        arabicPronunciation: w.arabicPronunciation,
        partOfSpeech: w.partOfSpeech,
        exampleEn: w.exampleEn,
        exampleAr: w.exampleAr,
        sentenceNote: w.sentenceNote,
        lectureId: w.lectureId,
        lang: language,
      }));
      scopeLabel = 'كلماتي المحفوظة';
    } else if (scope.startsWith('level:')) {
      const lvl = scope.replace('level:', '');
      pool = allBundledWords.filter((w) => w.level === lvl);
      scopeLabel = `كلمات المستوى ${lvl}`;
    } else if (scope === 'verbs') {
      pool = allBundledWords.filter(
        (w) =>
          w.partOfSpeech.toLowerCase().includes('verb') ||
          w.partOfSpeech.includes('فعل')
      );
      scopeLabel = 'الأفعال الشائعة';
    } else if (scope.startsWith('cycle:')) {
      const [, startStr, endStr] = scope.split(':');
      const start = Number(startStr);
      const end = Number(endStr);
      pool = allLectures
        .filter((l) => l.number >= start && l.number <= end)
        .flatMap((l) => l.words.map((w) => ({ ...w, lectureId: l.id })));
      scopeLabel = `المحاضرات ${start}–${end}`;
      quizType = 'milestone_7';
    } else if (scope.startsWith('lecture:')) {
      const id = scope.replace('lecture:', '');
      const lec = allLectures.find((l) => l.id === id);
      if (lec) {
        pool = lec.words.map((w) => ({ ...w, lectureId: lec.id }));
        scopeLabel = `المحاضرة ${lec.number}: ${lec.titleAr}`;
        quizType = 'lecture';
      }
    }

    launchQuiz(`اختبار مخصص — ${scopeLabel}`, quizType, scopeLabel, pool, selectedModes, questionCount);
  };

  const verbsPool = useMemo(
    () =>
      allBundledWords.filter(
        (w) => w.partOfSpeech.toLowerCase().includes('verb') || w.partOfSpeech.includes('فعل')
      ),
    [allBundledWords]
  );

  const readyQuizBank = useMemo(() => {
    const byLevel = (lvl: string) => allBundledWords.filter((w) => w.level === lvl);
    const items: Array<{
      id: string;
      category: 'levels' | 'skills' | 'challenges';
      title: string;
      subtitle: string;
      count: number;
      modes: QuestionMode[];
      pool: VocabWord[];
      scopeLabel: string;
      accent: 'teal' | 'amber';
      icon: typeof Award;
    }> = [
      // Levels
      {
        id: 'lvl-a1',
        category: 'levels',
        title: 'اختبار المستوى A1',
        subtitle: `الأساسيات اليومية · ${byLevel('A1').length} كلمة متاحة`,
        count: 15,
        modes: ['meaning_mc', 'listen_pick', 'fill_sentence', 'typing'],
        pool: byLevel('A1'),
        scopeLabel: 'المستوى A1',
        accent: 'teal',
        icon: Award,
      },
      {
        id: 'lvl-a2',
        category: 'levels',
        title: 'اختبار المستوى A2',
        subtitle: `المحادثات اليومية · ${byLevel('A2').length} كلمة متاحة`,
        count: 15,
        modes: ['meaning_mc', 'listen_pick', 'fill_sentence', 'typing'],
        pool: byLevel('A2'),
        scopeLabel: 'المستوى A2',
        accent: 'teal',
        icon: Award,
      },
      {
        id: 'lvl-b1',
        category: 'levels',
        title: 'اختبار المستوى B1',
        subtitle: `المتوسط والتواصل · ${byLevel('B1').length} كلمة متاحة`,
        count: 15,
        modes: ['meaning_mc', 'fill_sentence', 'typing', 'translate_sentence'],
        pool: byLevel('B1'),
        scopeLabel: 'المستوى B1',
        accent: 'teal',
        icon: Award,
      },
      {
        id: 'lvl-b2',
        category: 'levels',
        title: 'اختبار المستوى B2',
        subtitle: `المتقدم والعمل · ${byLevel('B2').length} كلمة متاحة`,
        count: 15,
        modes: ['meaning_mc', 'fill_sentence', 'typing', 'translate_sentence'],
        pool: byLevel('B2'),
        scopeLabel: 'المستوى B2',
        accent: 'amber',
        icon: Award,
      },
      {
        id: 'lvl-c1',
        category: 'levels',
        title: 'اختبار المستوى C1',
        subtitle: `الطلاقة والمفردات الدقيقة · ${byLevel('C1').length} كلمة متاحة`,
        count: 12,
        modes: ['meaning_mc', 'fill_sentence', 'typing', 'translate_sentence'],
        pool: byLevel('C1'),
        scopeLabel: 'المستوى C1',
        accent: 'amber',
        icon: Award,
      },
      // Skills
      {
        id: 'skill-verbs',
        category: 'skills',
        title: 'تحدي الأفعال الشائعة',
        subtitle: `تدريب مكثف على ${verbsPool.length} فعلاً يومياً`,
        count: 15,
        modes: ['meaning_mc', 'fill_sentence', 'typing'],
        pool: verbsPool,
        scopeLabel: 'الأفعال الشائعة',
        accent: 'teal',
        icon: Zap,
      },
      {
        id: 'skill-listen',
        category: 'skills',
        title: 'اختبار الاستماع السمعي',
        subtitle: 'اسمع الكلمة بالصوت فقط واخترها بدقة',
        count: 15,
        modes: ['listen_pick'],
        pool: allBundledWords,
        scopeLabel: 'تدريب الاستماع',
        accent: 'teal',
        icon: Headphones,
      },
      {
        id: 'skill-typing',
        category: 'skills',
        title: 'اختبار الإملاء والكتابة',
        subtitle: 'اقرأ المعنى العربي واكتب الكلمة إملائياً',
        count: 15,
        modes: ['typing'],
        pool: allBundledWords,
        scopeLabel: 'تدريب الإملاء',
        accent: 'teal',
        icon: PenLine,
      },
      {
        id: 'skill-fill',
        category: 'skills',
        title: 'اختبار إكمال الجمل',
        subtitle: `ضع الكلمة الصحيحة داخل جملة ${langMeta.adjAr} حقيقية`,
        count: 15,
        modes: ['fill_sentence'],
        pool: allBundledWords,
        scopeLabel: 'إكمال الجمل',
        accent: 'teal',
        icon: CheckCircle2,
      },
      {
        id: 'skill-translate',
        category: 'skills',
        title: 'اختبار تركيب الجمل الذكي',
        subtitle: `يعطيك جملة عربية وتكتبها ب${langLabel} مع تصحيح فوري`,
        count: 8,
        modes: ['translate_sentence'],
        pool: allBundledWords,
        scopeLabel: `تركيب الجمل (عربي ← ${targetShort})`,
        accent: 'amber',
        icon: PenLine,
      },
      // Speed & Marathon Challenges
      {
        id: 'chal-10',
        category: 'challenges',
        title: 'اختبار سريع (10 أسئلة)',
        subtitle: 'مراجعة خفيفة يومية من كل المستويات',
        count: 10,
        modes: ['meaning_mc', 'listen_pick', 'fill_sentence'],
        pool: allBundledWords,
        scopeLabel: 'تحدي 10 أسئلة',
        accent: 'teal',
        icon: Zap,
      },
      {
        id: 'chal-20',
        category: 'challenges',
        title: 'تحدي متوسط (20 سؤالاً)',
        subtitle: 'اختبار متنوع بالمعاني والاستماع والكتابة',
        count: 20,
        modes: ['meaning_mc', 'listen_pick', 'fill_sentence', 'typing'],
        pool: allBundledWords,
        scopeLabel: 'تحدي 20 سؤالاً',
        accent: 'teal',
        icon: Zap,
      },
      {
        id: 'chal-30',
        category: 'challenges',
        title: 'الاختبار الشامل (30 سؤالاً)',
        subtitle: 'قياس قوي لحصيلتك من بنك الكلمات الكامل',
        count: 30,
        modes: ['meaning_mc', 'listen_pick', 'fill_sentence', 'typing'],
        pool: allBundledWords,
        scopeLabel: 'الاختبار الشامل 30',
        accent: 'amber',
        icon: Award,
      },
      {
        id: 'chal-50',
        category: 'challenges',
        title: 'ماراثون الإتقان (50 سؤالاً)',
        subtitle: 'التحدي الأكبر لاختبار صمودك وتثبيت 50 كلمة مرة واحدة',
        count: 50,
        modes: ['meaning_mc', 'listen_pick', 'fill_sentence', 'typing'],
        pool: allBundledWords,
        scopeLabel: 'ماراثون 50 سؤالاً',
        accent: 'amber',
        icon: Award,
      },
    ];
    return items.filter((it) => it.pool.length > 0);
  }, [allBundledWords, langLabel, langMeta.adjAr, targetShort, verbsPool]);

  // ---- Summary Screen ----
  if (summaryResult) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl bg-white border border-[#E4E7EC] p-6 sm:p-8 text-center space-y-6">
        <div className="space-y-2">
          <Award className="w-12 h-12 mx-auto text-[#0F766E]" />
          <h1 className="text-2xl font-bold text-[#111827]">نتيجة {summaryResult.title}</h1>
          <p className="font-ipa text-4xl font-bold text-[#0F766E] tabular-nums">
            {summaryResult.score} / {summaryResult.total} ({summaryResult.percentage}%)
          </p>
          <p className="text-sm text-[#4B5563]">
            {summaryResult.percentage >= 80
              ? 'ممتاز جداً! استمر بنفس الوتيرة اليومية.'
              : summaryResult.percentage >= 60
              ? 'نتيجة جيدة، راجع الكلمات التي أخطأت فيها لتتقنها تماماً.'
              : 'بداية جيدة! أعد مراجعة المحاضرة وجرّب الاختبار مجدداً.'}
          </p>
        </div>

        {summaryResult.missedWords.length > 0 && (
          <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-4 text-right space-y-2">
            <p className="text-xs font-bold text-[#92400E]">كلمات تحتاج مراجعة إضافية:</p>
            <div className="flex flex-wrap gap-2 text-sm text-[#111827]">
              {summaryResult.missedWords.map((w, idx) => (
                <span key={`${w}-${idx}`} dir="ltr" className="font-latin font-semibold">
                  {w}
                  {idx < summaryResult.missedWords.length - 1 ? ' · ' : ''}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          {summaryResult.missedWords.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const retryPool = outcomes.filter((o) => !o.correct).map((o) => o.word);
                startMistakesExam(
                  retryPool.length > 0 ? retryPool : mistakeWords,
                  `إعادة أخطاء: ${summaryResult.title}`
                );
              }}
              className="inline-flex items-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-[#B45309] text-sm font-semibold text-white hover:opacity-95 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>أعد اختبار الأخطاء الآن ({summaryResult.missedWords.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setSummaryResult(null);
              setActiveQuiz(null);
            }}
            className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D9488] cursor-pointer"
          >
            العودة للاختبارات
          </button>
        </div>
      </div>
    );
  }

  // ---- Active Quiz Runner ----
  if (activeQuiz) {
    const q = activeQuiz.questions[currentIdx];
    const progressPct = Math.round(((currentIdx + (answeredState.answered ? 1 : 0)) / activeQuiz.questions.length) * 100);

    const recordAnswer = (correct: boolean, extra?: Partial<typeof answeredState>) => {
      if (answeredState.answered) return;
      setAnsweredState({ answered: true, correct, ...extra });
      setOutcomes((prev) => [...prev, { word: q.word, correct }]);
    };

    const handleCheckTyping = (e: React.FormEvent) => {
      e.preventDefault();
      if (!textInput.trim()) return;
      const isRight = textInput.trim().toLowerCase() === q.word.word.trim().toLowerCase();
      recordAnswer(isRight);
    };

    const handleCheckTranslateSentence = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!textInput.trim()) return;
      setTranslateError(null);
      setIsGradingTranslate(true);
      try {
        const res = await fetch('/api/sentence/translate-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            arabicPrompt: q.word.exampleAr,
            userEnglish: textInput.trim(),
            targetWord: q.word.word,
            lang: language,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setTranslateError(data?.error || 'تعذر تقييم الجملة حالياً.');
          return;
        }
        const grade = data as TranslateGrade;
        recordAnswer(grade.isCorrect, { translateGrade: grade });
      } catch {
        setTranslateError('تحقق من الاتصال بالإنترنت لتقييم الجملة.');
      } finally {
        setIsGradingTranslate(false);
      }
    };

    const handleNext = () => {
      if (currentIdx < activeQuiz.questions.length - 1) {
        setCurrentIdx((i) => i + 1);
        setTextInput('');
        setAnsweredState({ answered: false, correct: false });
        setTranslateError(null);
      } else {
        const score = outcomes.filter((o) => o.correct).length;
        const total = activeQuiz.questions.length;
        const result: QuizResultRecord = {
          id: `quiz-${Date.now()}`,
          title: activeQuiz.title,
          quizType: activeQuiz.quizType,
          questionModes: activeQuiz.modes,
          scopeLabel: activeQuiz.scopeLabel,
          score,
          total,
          percentage: Math.round((score / Math.max(1, total)) * 100),
          missedWords: outcomes.filter((o) => !o.correct).map((o) => o.word.word),
          createdAtMs: Date.now(),
        };
        setSummaryResult(result);
        onFinishQuiz(result, outcomes);
      }
    };

    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveQuiz(null)}
            className="text-sm font-semibold text-[#4B5563] hover:text-[#111827] cursor-pointer"
          >
            إنهاء والعودة
          </button>
          <span className="font-ipa text-xs text-[#6B7280] tabular-nums">
            سؤال {currentIdx + 1} / {activeQuiz.questions.length}
          </span>
        </div>

        <div className="h-2 rounded-full bg-[#E4E7EC] overflow-hidden">
          <div
            className="h-full bg-[#0F766E] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-6 sm:p-8 space-y-6">
          <p className="text-xs font-semibold text-[#0F766E]">
            {activeQuiz.title} · {modeOptions.find((m) => m.key === q.mode)?.label}
          </p>

          {/* 1. Arabic -> English Sentence Translation Question */}
          {q.mode === 'translate_sentence' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-sm text-[#4B5563]">اكتب هذه الجملة ب{langLabel}:</p>
                <h2 className="text-xl sm:text-2xl font-bold text-[#111827] leading-relaxed">
                  «{q.word.exampleAr}»
                </h2>
                <p className="text-xs text-[#6B7280]">
                  كلمة مساعدة:{' '}
                  <strong dir="ltr" className="font-latin text-[#0F766E]">
                    {q.word.word}
                  </strong>{' '}
                  ({q.word.arabicMeaning})
                </p>
              </div>

              <form onSubmit={handleCheckTranslateSentence} className="space-y-3">
                <textarea
                  dir="ltr"
                  rows={3}
                  value={textInput}
                  disabled={answeredState.answered || isGradingTranslate}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder={langMeta.sentencePlaceholder}
                  className="w-full rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-4 font-latin text-base text-[#111827] placeholder:text-[#9CA3AF]"
                />
                {langMeta.accentKeys.length > 0 && !answeredState.answered && (
                  <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
                    <span dir="rtl" className="text-[11px] text-[#6B7280] ml-1">
                      حروف {langMeta.adjAr}:
                    </span>
                    {langMeta.accentKeys.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => setTextInput((prev) => prev + ch)}
                        className="min-w-[30px] h-[30px] rounded-lg border border-[#E4E7EC] bg-white text-xs font-bold text-[#111827] hover:border-[#0F766E] hover:text-[#0F766E] cursor-pointer"
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                )}
                {translateError && (
                  <p className="text-xs text-[#BE123C] flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    <span>{translateError}</span>
                  </p>
                )}
                {!answeredState.answered && (
                  <button
                    type="submit"
                    disabled={isGradingTranslate || !textInput.trim()}
                    className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D9488] disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
                  >
                    {isGradingTranslate && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{isGradingTranslate ? 'جاري تصحيح الجملة...' : 'تحقق من جملتي'}</span>
                  </button>
                )}
              </form>

              {answeredState.translateGrade && (
                <div
                  className={`rounded-xl border p-4 space-y-3 text-right ${
                    answeredState.translateGrade.isCorrect
                      ? 'bg-[#F0FDFA] border-[#99F6E4]'
                      : 'bg-[#FFFBEB] border-[#FDE68A]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {answeredState.translateGrade.isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-[#0F766E]" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-[#B45309]" />
                      )}
                      <span
                        className={`text-sm font-bold ${
                          answeredState.translateGrade.isCorrect ? 'text-[#0F766E]' : 'text-[#92400E]'
                        }`}
                      >
                        {answeredState.translateGrade.summaryAr}
                      </span>
                    </div>
                    <span className="font-ipa text-sm font-bold tabular-nums">
                      {answeredState.translateGrade.score}/100
                    </span>
                  </div>

                  <div className="space-y-1 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#6B7280]">الجملة الأنسب:</span>
                      <button
                        type="button"
                        onClick={() => speakText(answeredState.translateGrade!.idealEnglish, { lang: language })}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>اسمعها</span>
                      </button>
                    </div>
                    <p dir="ltr" className="font-latin font-bold text-[#111827]">
                      {answeredState.translateGrade.idealEnglish}
                    </p>
                  </div>

                  {answeredState.translateGrade.notesAr.length > 0 && (
                    <ul className="text-xs text-[#374151] list-disc list-inside space-y-1">
                      {answeredState.translateGrade.notesAr.map((n, i) => (
                        <li key={i}>{n}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 2. Meaning Multiple Choice */}
          {q.mode === 'meaning_mc' && (
            <div className="space-y-5">
              <div className="space-y-1">
                <p className="text-sm text-[#4B5563]">ما معنى هذه الكلمة؟</p>
                <div className="flex items-center gap-3">
                  <h2 dir="ltr" className="font-latin text-3xl font-bold text-[#111827]">
                    {q.word.word}
                  </h2>
                  <button
                    type="button"
                    onClick={() => speakText(q.word.word, { lang: language })}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-[#E4E7EC] hover:border-[#0F766E] text-[#0F766E] cursor-pointer"
                    aria-label="استماع"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q.options?.map((opt) => {
                  const isCorrectOpt = opt === q.correctAnswer;
                  const isPicked = answeredState.selected === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={answeredState.answered}
                      onClick={() => recordAnswer(isCorrectOpt, { selected: opt })}
                      className={`min-h-[52px] px-4 py-3 rounded-xl border text-sm font-semibold text-right transition-colors cursor-pointer ${
                        answeredState.answered
                          ? isCorrectOpt
                            ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                            : isPicked
                            ? 'bg-[#FFF1F2] border-[#BE123C] text-[#9F1239]'
                            : 'bg-[#F7F8FA] border-[#E4E7EC] text-[#9CA3AF]'
                          : 'bg-[#F7F8FA] border-[#E4E7EC] text-[#111827] hover:border-[#0F766E]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Listen & Pick */}
          {q.mode === 'listen_pick' && (
            <div className="space-y-5">
              <div className="space-y-3">
                <p className="text-sm text-[#4B5563]">استمع جيداً ثم اختر الكلمة الصحيحة:</p>
                <button
                  type="button"
                  onClick={() => speakText(q.word.word, { lang: language })}
                  className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D9488] cursor-pointer"
                >
                  <Volume2 className="w-5 h-5" />
                  <span>تشغيل النطق</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q.options?.map((opt) => {
                  const isCorrectOpt = opt === q.correctAnswer;
                  const isPicked = answeredState.selected === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={answeredState.answered}
                      onClick={() => recordAnswer(isCorrectOpt, { selected: opt })}
                      className={`min-h-[52px] px-4 py-3 rounded-xl border font-latin text-base font-bold text-center transition-colors cursor-pointer ${
                        answeredState.answered
                          ? isCorrectOpt
                            ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                            : isPicked
                            ? 'bg-[#FFF1F2] border-[#BE123C] text-[#9F1239]'
                            : 'bg-[#F7F8FA] border-[#E4E7EC] text-[#9CA3AF]'
                          : 'bg-[#F7F8FA] border-[#E4E7EC] text-[#111827] hover:border-[#0F766E]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. Fill Sentence */}
          {q.mode === 'fill_sentence' && (
            <div className="space-y-5">
              <div className="space-y-2">
                <p className="text-sm text-[#4B5563]">أكمل الفراغ بالكلمة المناسبة:</p>
                <p dir="ltr" className="font-latin text-lg sm:text-xl font-bold text-[#111827]">
                  {q.sentenceBlank}
                </p>
                <p className="text-xs text-[#6B7280]">{q.word.exampleAr}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {q.options?.map((opt) => {
                  const isCorrectOpt = opt === q.correctAnswer;
                  const isPicked = answeredState.selected === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={answeredState.answered}
                      onClick={() => recordAnswer(isCorrectOpt, { selected: opt })}
                      className={`min-h-[50px] px-4 py-3 rounded-xl border font-latin text-sm font-bold transition-colors cursor-pointer ${
                        answeredState.answered
                          ? isCorrectOpt
                            ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                            : isPicked
                            ? 'bg-[#FFF1F2] border-[#BE123C] text-[#9F1239]'
                            : 'bg-[#F7F8FA] border-[#E4E7EC] text-[#9CA3AF]'
                          : 'bg-[#F7F8FA] border-[#E4E7EC] text-[#111827] hover:border-[#0F766E]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. Typing */}
          {q.mode === 'typing' && (
            <form onSubmit={handleCheckTyping} className="space-y-4">
              <div className="space-y-1">
                <p className="text-sm text-[#4B5563]">
                  اكتب الكلمة {langLabel} التي تعني:
                </p>
                <h2 className="text-2xl font-bold text-[#111827]">{q.word.arabicMeaning}</h2>
                <p className="text-xs text-[#6B7280]">تلميح النطق: {q.word.arabicPronunciation}</p>
              </div>
              <input
                dir="ltr"
                type="text"
                value={textInput}
                disabled={answeredState.answered}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={langMeta.typingPlaceholder}
                className="w-full min-h-[48px] rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] px-4 font-latin text-base text-[#111827]"
              />
              {langMeta.accentKeys.length > 0 && !answeredState.answered && (
                <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
                  <span dir="rtl" className="text-[11px] text-[#6B7280] ml-1">
                    حروف {langMeta.adjAr}:
                  </span>
                  {langMeta.accentKeys.map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setTextInput((prev) => prev + ch)}
                      className="min-w-[30px] h-[30px] rounded-lg border border-[#E4E7EC] bg-white text-xs font-bold text-[#111827] hover:border-[#0F766E] hover:text-[#0F766E] cursor-pointer"
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              )}
              {!answeredState.answered && (
                <button
                  type="submit"
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D9488] cursor-pointer"
                >
                  تأكيد الإجابة
                </button>
              )}
            </form>
          )}

          {/* 6. Speaking Test */}
          {q.mode === 'speak' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <p className="text-sm text-[#4B5563]">انطق هذه الكلمة عبر الميكروفون:</p>
                <h2 dir="ltr" className="font-latin text-3xl font-bold text-[#111827]">
                  {q.word.word}
                </h2>
                <p className="text-sm text-[#0F766E]">{q.word.arabicMeaning}</p>
              </div>
              <PronunciationCoach
                targetText={q.word.word}
                language={language}
                ipa={q.word.ipa}
                arabicPronunciation={q.word.arabicPronunciation}
                onResult={(fb) => recordAnswer(fb.isCorrect, { pronFeedback: fb })}
              />
            </div>
          )}

          {/* Standard Answer Feedback Banner */}
          {answeredState.answered && q.mode !== 'translate_sentence' && q.mode !== 'speak' && (
            <div
              className={`flex items-start gap-2.5 rounded-xl border p-4 text-sm ${
                answeredState.correct
                  ? 'bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E]'
                  : 'bg-[#FFF1F2] border-[#FECDD3] text-[#9F1239]'
              }`}
            >
              {answeredState.correct ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5">
                <p className="font-bold">
                  {answeredState.correct ? 'إجابة صحيحة!' : `الإجابة الصحيحة: ${q.correctAnswer}`}
                </p>
                <p className="text-xs text-[#374151]">{q.word.sentenceNote}</p>
              </div>
            </div>
          )}

          {answeredState.answered && (
            <button
              type="button"
              onClick={handleNext}
              className="w-full min-h-[48px] rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D9488] transition-colors cursor-pointer"
            >
              {currentIdx < activeQuiz.questions.length - 1 ? 'السؤال التالي' : 'عرض النتيجة النهائية'}
            </button>
          )}
        </div>
      </div>
    );
  }

  // ---- Quiz Center & Custom Builder ----
  const passedQuizzesCount = quizResults.filter((r) => r.percentage >= 70).length;
  const totalCorrectAnswers = quizResults.reduce((acc, r) => acc + r.score, 0);
  const totalQuestionsAnswered = quizResults.reduce((acc, r) => acc + r.total, 0);
  const learnedWordsCount = Object.keys(wordProgress).length;
  const masteredWordsCount = Object.values(wordProgress).filter((w) => w.status === 'mastered').length;

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#111827]">الاختبارات والمراجعة ({langLabel})</h1>
        <p className="text-sm text-[#4B5563]">
          اختار ما تريد اختباره بحرية، أو خض <strong>الاختبار الأسبوعي الشامل كل 7 محاضرات</strong> مع أسئلة ترجمة وبناء جمل من العربية إلى {langLabel}.
        </p>
      </div>

      {/* Clear Counters Strip */}
      <section className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-4 sm:p-5 space-y-1">
          <p className="text-xs text-[#6B7280]">اختبارات صح</p>
          <p className="text-2xl sm:text-3xl font-bold text-[#0F766E] tabular-nums">
            {passedQuizzesCount}
          </p>
          <p className="text-[11px] text-[#4B5563] tabular-nums">
            من {quizResults.length} اختبارات
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-4 sm:p-5 space-y-1">
          <p className="text-xs text-[#6B7280]">إجابات صحيحة</p>
          <p className="text-2xl sm:text-3xl font-bold text-[#111827] tabular-nums">
            {totalCorrectAnswers}
          </p>
          <p className="text-[11px] text-[#4B5563] tabular-nums">
            من {totalQuestionsAnswered} سؤال
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-4 sm:p-5 space-y-1">
          <p className="text-xs text-[#6B7280]">كلمات تعلّمتها</p>
          <p className="text-2xl sm:text-3xl font-bold text-[#111827] tabular-nums">
            {learnedWordsCount}
          </p>
          <p className="text-[11px] text-[#4B5563] tabular-nums">
            متقنة: {masteredWordsCount}
          </p>
        </div>
      </section>

      {/* Dedicated Oral Speaking Test + Mistakes Retest Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#0F766E] flex items-center gap-1.5">
              <Mic className="w-4 h-4" />
              <span>اختبار لفظي بالصوت</span>
            </p>
            <h2 className="text-lg font-bold text-[#111827]">اختبر نطقك عبر الميكروفون</h2>
            <p className="text-xs text-[#4B5563] leading-relaxed">
              تسمع وتنطق كل كلمة مباشرة ويقيّم المعلم الذكي صحة لفظك ويعطيك ملاحظات دقيقة فورية.
            </p>
          </div>
          <button
            type="button"
            onClick={() => startSpeakingExam()}
            className="min-h-[46px] w-full rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D9488] transition-colors cursor-pointer"
          >
            ابدأ الاختبار اللفظي الآن
          </button>
        </div>

        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#B45309] flex items-center gap-1.5">
              <RotateCcw className="w-4 h-4" />
              <span>إعادة اختبار الأخطاء</span>
            </p>
            <h2 className="text-lg font-bold text-[#111827]">
              {mistakeWords.length > 0
                ? `لديك ${mistakeWords.length} كلمات تحتاج إعادة`
                : 'لا توجد أخطاء معلّقة حالياً'}
            </h2>
            <p className="text-xs text-[#4B5563] leading-relaxed">
              {mistakeWords.length > 0
                ? `كلمات للمراجعة: ${mistakeWords
                    .slice(0, 6)
                    .map((w) => w.word)
                    .join(' · ')}${mistakeWords.length > 6 ? ' ...' : ''}`
                : 'كل كلمة تخطئ فيها في الاختبارات أو النطق تُضاف تلقائياً هنا لتعيد اختبارها حتى تتقنها.'}
            </p>
          </div>
          <button
            type="button"
            disabled={mistakeWords.length === 0}
            onClick={() => startMistakesExam()}
            className="min-h-[46px] w-full rounded-xl bg-[#B45309] text-sm font-semibold text-white hover:opacity-95 disabled:opacity-40 transition-opacity cursor-pointer"
          >
            {mistakeWords.length > 0 ? 'أعد اختبار جميع أخطائك' : 'ممتاز — سجلك نظيف!'}
          </button>
        </div>
      </section>

      {/* Ready-Made Quiz Bank (Levels, Skills & Marathon Challenges) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[#111827]">
              بنك الاختبارات الجاهزة ({readyQuizBank.length} اختباراً متنوعاً)
            </h2>
            <p className="text-xs text-[#6B7280] tabular-nums">
              اختبارات من بنك {allBundledWords.length.toLocaleString('en-US')} كلمة جاهزة بدون نت — كل مرة تتغير الأسئلة تلقائياً.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F1F5F9]">
            {(
              [
                ['all', `الكل (${readyQuizBank.length})`],
                ['levels', 'المستويات'],
                ['skills', 'المهارات'],
                ['challenges', 'التحديات'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setBankFilter(k)}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  bankFilter === k
                    ? 'bg-white text-[#111827] shadow-sm'
                    : 'text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {readyQuizBank
            .filter((it) => bankFilter === 'all' || it.category === bankFilter)
            .map((item) => {
              const Icon = item.icon;
              const isAmber = item.accent === 'amber';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    launchQuiz(
                      item.title,
                      'custom',
                      item.scopeLabel,
                      item.pool,
                      item.modes,
                      Math.min(item.count, item.pool.length)
                    )
                  }
                  className={`group rounded-2xl bg-white border border-[#E4E7EC] ${
                    isAmber ? 'hover:border-[#B45309]' : 'hover:border-[#0F766E]'
                  } p-4 text-right flex flex-col justify-between gap-3 transition-colors cursor-pointer`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={`inline-flex items-center gap-1.5 font-semibold ${
                          isAmber ? 'text-[#B45309]' : 'text-[#0F766E]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{Math.min(item.count, item.pool.length)} سؤال</span>
                      </span>
                      <span className="text-[#9CA3AF]">
                        {item.category === 'levels'
                          ? 'مستوى'
                          : item.category === 'skills'
                          ? 'مهارة'
                          : 'تحدي'}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#111827]">{item.title}</h3>
                    <p className="text-xs text-[#4B5563] leading-relaxed">{item.subtitle}</p>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      isAmber ? 'text-[#B45309]' : 'text-[#0F766E]'
                    }`}
                  >
                    ابدأ الآن ←
                  </span>
                </button>
              );
            })}
        </div>
      </section>

      {/* Weekly 7-Lecture Exams */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {milestoneBlocks.slice(0, 4).map((block) => (
          <div
            key={block.index}
            className="rounded-2xl bg-white border border-[#E4E7EC] p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#B45309] flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                <span>الاختبار الأسبوعي {block.index}</span>
              </p>
              <h2 className="text-lg font-bold text-[#111827]">
                المحاضرات {block.startLecture} إلى {block.endLecture}
              </h2>
              <p className="text-xs text-[#4B5563] tabular-nums">
                مكتمل {block.completedCount} من {block.lectures.length} محاضرات · يتضمن أسئلة تركيب جملة (عربي ← {targetShort})
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const words = allLectures
                  .filter((l) => l.number >= block.startLecture && l.number <= block.endLecture)
                  .flatMap((l) => l.words.map((w) => ({ ...w, lectureId: l.id })));
                launchQuiz(
                  block.titleAr,
                  'milestone_7',
                  `المحاضرات ${block.startLecture}–${block.endLecture}`,
                  words,
                  ['translate_sentence', 'meaning_mc', 'fill_sentence', 'listen_pick', 'typing', 'speak'],
                  12
                );
              }}
              className="min-h-[44px] w-full rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D9488] transition-colors cursor-pointer"
            >
              ابدأ الاختبار الأسبوعي {block.index}
            </button>
          </div>
        ))}
      </section>

      {/* Custom Quiz Builder */}
      <section className="rounded-2xl bg-white border border-[#E4E7EC] p-6 space-y-6">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-[#111827]">صمّم اختبارك بنفسك</h2>
          <p className="text-xs text-[#6B7280]">اختر المحاضرات ونوع الأسئلة وعددها</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="space-y-2 block">
            <span className="text-xs font-semibold text-[#374151]">ما الذي تريد أن أختبرك فيه؟</span>
            <select
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              className="w-full min-h-[46px] rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] px-3 text-sm font-medium text-[#111827]"
            >
              {allLectures.map((l) => (
                <option key={l.id} value={`lecture:${l.id}`}>
                  المحاضرة {l.number}: {l.titleAr} ({l.words.length} كلمات)
                </option>
              ))}
              {milestoneBlocks.map((b) => (
                <option key={`c-${b.index}`} value={`cycle:${b.startLecture}:${b.endLecture}`}>
                  دورة 7 محاضرات ({b.startLecture}–{b.endLecture})
                </option>
              ))}
              {['A1', 'A2', 'B1', 'B2', 'C1'].map((lvl) => (
                <option key={`lvl-${lvl}`} value={`level:${lvl}`}>
                  المستوى {lvl} ({allBundledWords.filter((w) => w.level === lvl).length} كلمة)
                </option>
              ))}
              <option value="verbs">الأفعال الشائعة ({verbsPool.length} فعل)</option>
              <option value="saved">كلماتي المحفوظة ({langWordProgressEntries.length})</option>
              <option value="weak">الكلمات التي أخطأت فيها سابقاً</option>
              <option value="all">جميع الكلمات المتاحة ({allBundledWords.length})</option>
            </select>
          </label>

          <label className="space-y-2 block">
            <span className="text-xs font-semibold text-[#374151]">عدد الأسئلة</span>
            <select
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              className="w-full min-h-[46px] rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] px-3 text-sm font-medium text-[#111827] tabular-nums"
            >
              {[5, 8, 10, 12, 15, 20, 30, 50].map((n) => (
                <option key={n} value={n}>
                  {n} أسئلة
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold text-[#374151]">اختر أنواع الأسئلة:</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {modeOptions.map((m) => {
              const active = selectedModes.includes(m.key);
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => toggleMode(m.key)}
                  className={`rounded-xl border p-3.5 text-right transition-colors cursor-pointer space-y-1 ${
                    active
                      ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                      : 'bg-[#F7F8FA] border-[#E4E7EC] text-[#374151] hover:border-[#94A3B8]'
                  }`}
                >
                  <p className="text-sm font-bold">{m.label}</p>
                  <p className="text-xs text-[#6B7280]">{m.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={handleStartCustomQuiz}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D9488] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>ابدأ الاختبار المخصص الآن</span>
        </button>
      </section>

      {/* Recent Quiz History */}
      {quizResults.length > 0 && (
        <section className="rounded-2xl bg-white border border-[#E4E7EC] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#F1F5F9]">
            <h2 className="text-base font-bold text-[#111827]">سجل اختباراتك السابقة</h2>
          </div>
          <div className="divide-y divide-[#F1F5F9]">
            {quizResults.slice(0, 10).map((r) => (
              <div
                key={r.id}
                className="px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#111827] truncate">{r.title}</p>
                  <p className="text-xs text-[#6B7280]">
                    {r.scopeLabel} · {r.quizType === 'milestone_7' ? 'اختبار أسبوعي' : r.quizType === 'lecture' ? 'محاضرة' : 'مخصص'}
                    {r.missedWords.length > 0 ? ` · ${r.missedWords.length} أخطاء` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {r.missedWords.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        const retryWords = r.missedWords
                          .map((mw) => allBundledWords.find((w) => w.word.toLowerCase() === mw.toLowerCase()))
                          .filter((w): w is VocabWord => Boolean(w));
                        if (retryWords.length > 0) {
                          startMistakesExam(retryWords, `إعادة أخطاء: ${r.title}`);
                        } else {
                          startMistakesExam();
                        }
                      }}
                      className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7] cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>إعادة الأخطاء</span>
                    </button>
                  )}
                  <span
                    className={`font-ipa font-bold tabular-nums shrink-0 ${
                      r.percentage >= 75 ? 'text-[#0F766E]' : 'text-[#B45309]'
                    }`}
                  >
                    {r.score}/{r.total} ({r.percentage}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
