import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  BookOpen,
  CalendarCheck,
  ClipboardCheck,
  GraduationCap,
  LogIn,
  LogOut,
  PenLine,
  Settings,
  WifiOff,
} from 'lucide-react';
import {
  auth,
  signInWithGoogle,
  signOutUser,
  testFirestoreConnection,
} from './lib/firebase';
import {
  computeUpdatedStreak,
  createEmptyState,
  loadCloudState,
  loadLocalState,
  saveCustomLecturesLocal,
  saveLocalState,
  syncDailyLogToCloud,
  syncProfileToCloud,
  syncQuizResultToCloud,
  syncSentenceFeedbackToCloud,
  syncWordToCloud,
} from './lib/storage';
import { getAllBundledWords, getAllLectures, getTodayKey, TOTAL_TARGET_WORDS } from './data/curriculum';
import { getLangMeta, LANGUAGE_ORDER, normalizeLang } from './lib/lang';
import {
  applyPreferencesToDocument,
  loadPreferences,
  savePreferences,
  type AppPreferences,
} from './lib/preferences';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DashboardView } from './components/DashboardView';
import { LecturesView } from './components/LecturesView';
import { DictionaryView } from './components/DictionaryView';
import { QuizView } from './components/QuizView';
import { SentencesView } from './components/SentencesView';
import { AlphabetGuideView } from './components/AlphabetGuideView';
import { SettingsView } from './components/SettingsView';
import { PWAInstallModalTrigger } from './components/PWAInstallModal';
import type {
  AppTab,
  DailyLogRecord,
  LearnerState,
  LearningLanguage,
  Lecture,
  QuizResultRecord,
  QuizType,
  SentenceFeedbackRecord,
  VocabWord,
  WordProgressRecord,
} from './types';

const LANG_STORAGE_KEY = 'nutq_selected_lang_v1';

const NAV_ITEMS: Array<{ key: AppTab; label: string; icon: typeof CalendarCheck }> = [
  { key: 'today', label: 'اليوم', icon: CalendarCheck },
  { key: 'lectures', label: 'المحاضرات', icon: GraduationCap },
  { key: 'dictionary', label: 'القاموس', icon: BookOpen },
  { key: 'quiz', label: 'الاختبارات', icon: ClipboardCheck },
  { key: 'sentences', label: 'تكوين الجمل', icon: PenLine },
];

export default function App() {
  const isOnline = useOnlineStatus();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [learnerState, setLearnerState] = useState<LearnerState>(() => loadLocalState());
  const [preferences, setPreferences] = useState<AppPreferences>(() => loadPreferences());
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(() =>
    applyPreferencesToDocument(loadPreferences())
  );
  const [selectedLang, setSelectedLang] = useState<LearningLanguage>(() => {
    try {
      return normalizeLang(localStorage.getItem(LANG_STORAGE_KEY));
    } catch {
      return 'en';
    }
  });
  const langMeta = getLangMeta(selectedLang);
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [prevTab, setPrevTab] = useState<AppTab>('today');
  const [selectedLectureId, setSelectedLectureId] = useState<string | null>(null);
  const [sentenceTargetWord, setSentenceTargetWord] = useState('');
  const [quizPreset, setQuizPreset] = useState<{
    type: QuizType | 'speaking' | 'mistakes';
    lectureId?: string;
    startLecture?: number;
    endLecture?: number;
    nonce: number;
  } | null>(null);

  // Apply theme & font scale immediately and follow OS dark/light changes live when mode === 'system'.
  useEffect(() => {
    setResolvedTheme(applyPreferencesToDocument(preferences));
    if (preferences.themeMode !== 'system' || typeof window === 'undefined' || !window.matchMedia) {
      return;
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      setResolvedTheme(applyPreferencesToDocument(preferences));
    };
    if (mq.addEventListener) {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, [preferences]);

  const handleUpdatePreferences = (patch: Partial<AppPreferences>) => {
    setPreferences((prev) => {
      const next = { ...prev, ...patch };
      savePreferences(next);
      setResolvedTheme(applyPreferencesToDocument(next));
      return next;
    });
  };

  const handleResetLocalProgress = () => {
    const empty = createEmptyState(user?.displayName || 'متعلّم نطق');
    setLearnerState(empty);
    saveLocalState(empty);
    saveCustomLecturesLocal([]);
    try {
      localStorage.removeItem('nutq_lecture_extra_counts_v1');
    } catch {
      // ignore
    }
    setSelectedLectureId(null);
  };

  const handleChangeLanguage = (next: LearningLanguage) => {
    setSelectedLang(next);
    setSelectedLectureId(null);
    setSentenceTargetWord('');
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const allLectures = useMemo(
    () => getAllLectures(learnerState.customLectures, selectedLang),
    [learnerState.customLectures, selectedLang]
  );

  const bundledWordsCount = useMemo(
    () => getAllBundledWords(allLectures, selectedLang).length,
    [allLectures, selectedLang]
  );

  // Boot Firestore connection check & auth listener
  useEffect(() => {
    testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const cloudState = await loadCloudState(nextUser);
          setLearnerState(cloudState);
        } catch (err) {
          console.error('Failed loading cloud state:', err);
          setAuthNotice('تعذر تحميل البيانات السحابية مؤقتاً. سيتم استخدام نسختك المحلية.');
        }
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const handleSignIn = async () => {
    setAuthNotice(null);
    setAuthLoading(true);
    try {
      await signInWithGoogle();
    } catch {
      setAuthNotice('تم إلغاء تسجيل الدخول أو تعذر فتح نافذة Google.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
    } catch {
      setAuthNotice('تعذر تسجيل الخروج الآن.');
    }
  };

  const applyDailyUpdate = (
    prev: LearnerState,
    delta: Partial<{
      wordsPracticed: number;
      pronunciationsChecked: number;
      newPronScore: number;
      quizzesCompleted: number;
      sentencesChecked: number;
      minutesSpent: number;
    }>
  ): { nextState: LearnerState; updatedLog: DailyLogRecord } => {
    const todayKey = getTodayKey();
    const prevLog = prev.dailyLogs[todayKey] || {
      dateKey: todayKey,
      wordsPracticed: 0,
      pronunciationsChecked: 0,
      avgPronunciationScore: 0,
      quizzesCompleted: 0,
      sentencesChecked: 0,
      minutesSpent: 0,
    };

    const nextPronCount = prevLog.pronunciationsChecked + (delta.pronunciationsChecked || 0);
    const nextAvgPron =
      delta.newPronScore !== undefined
        ? Math.round(
            (prevLog.avgPronunciationScore * prevLog.pronunciationsChecked + delta.newPronScore) /
              Math.max(1, nextPronCount)
          )
        : prevLog.avgPronunciationScore;

    const updatedLog: DailyLogRecord = {
      ...prevLog,
      wordsPracticed: prevLog.wordsPracticed + (delta.wordsPracticed || 0),
      pronunciationsChecked: nextPronCount,
      avgPronunciationScore: nextAvgPron,
      quizzesCompleted: prevLog.quizzesCompleted + (delta.quizzesCompleted || 0),
      sentencesChecked: prevLog.sentencesChecked + (delta.sentencesChecked || 0),
      minutesSpent: prevLog.minutesSpent + (delta.minutesSpent || 0),
    };

    const streak = computeUpdatedStreak(
      prev.currentStreak,
      prev.longestStreak,
      prev.lastActiveDate
    );

    const nextState: LearnerState = {
      ...prev,
      ...streak,
      dailyLogs: {
        ...prev.dailyLogs,
        [todayKey]: updatedLog,
      },
    };
    return { nextState, updatedLog };
  };

  const handleMarkWord = (
    word: VocabWord,
    lectureId: string,
    mastered?: boolean,
    pronunciationScore?: number
  ) => {
    let savedRecord!: WordProgressRecord;
    let savedLog!: DailyLogRecord;
    let nextSnapshot!: LearnerState;

    setLearnerState((prev) => {
      const existing = prev.wordProgress[word.id];
      const nextStatus =
        mastered === true
          ? 'mastered'
          : pronunciationScore !== undefined && pronunciationScore < 75
          ? 'needs_review'
          : existing?.status || 'learning';

      savedRecord = {
        id: word.id,
        word: word.word,
        arabicMeaning: word.arabicMeaning,
        ipa: word.ipa,
        arabicPronunciation: word.arabicPronunciation,
        partOfSpeech: word.partOfSpeech,
        exampleEn: word.exampleEn,
        exampleAr: word.exampleAr,
        sentenceNote: word.sentenceNote,
        lectureId: word.lectureId || lectureId,
        status: nextStatus,
        pronunciationScore:
          pronunciationScore !== undefined
            ? Math.max(existing?.pronunciationScore || 0, pronunciationScore)
            : existing?.pronunciationScore || 0,
        attempts: (existing?.attempts || 0) + 1,
        correctCount: (existing?.correctCount || 0) + (mastered ? 1 : 0),
        wrongCount:
          mastered === true
            ? 0
            : (existing?.wrongCount || 0) + (pronunciationScore !== undefined && pronunciationScore < 75 ? 1 : 0),
        updatedAtMs: Date.now(),
      };

      const isNewToday = !existing;
      const withWord: LearnerState = {
        ...prev,
        wordProgress: {
          ...prev.wordProgress,
          [word.id]: savedRecord,
        },
      };

      const { nextState, updatedLog } = applyDailyUpdate(withWord, {
        wordsPracticed: isNewToday || mastered ? 1 : 0,
        pronunciationsChecked: pronunciationScore !== undefined ? 1 : 0,
        newPronScore: pronunciationScore,
        minutesSpent: 1,
      });

      savedLog = updatedLog;
      nextSnapshot = nextState;
      saveLocalState(nextState);
      return nextState;
    });

    if (user) {
      Promise.resolve().then(() => {
        if (savedRecord) syncWordToCloud(user.uid, savedRecord).catch(console.error);
        if (savedLog) syncDailyLogToCloud(user.uid, savedLog).catch(console.error);
        if (nextSnapshot) syncProfileToCloud(user.uid, nextSnapshot).catch(console.error);
      });
    }
  };

  const handleCompleteLecture = (lectureId: string) => {
    let nextSnapshot!: LearnerState;
    let savedLog!: DailyLogRecord;
    setLearnerState((prev) => {
      const completed = prev.completedLectureIds.includes(lectureId)
        ? prev.completedLectureIds
        : [...prev.completedLectureIds, lectureId];
      const base: LearnerState = { ...prev, completedLectureIds: completed };
      const { nextState, updatedLog } = applyDailyUpdate(base, {
        minutesSpent: 3,
      });
      nextSnapshot = nextState;
      savedLog = updatedLog;
      saveLocalState(nextState);
      return nextState;
    });

    if (user) {
      Promise.resolve().then(() => {
        syncProfileToCloud(user.uid, nextSnapshot).catch(console.error);
        syncDailyLogToCloud(user.uid, savedLog).catch(console.error);
      });
    }

    const idx = allLectures.findIndex((l) => l.id === lectureId);
    if (idx >= 0 && (idx + 1) % 7 === 0) {
      // Automatically open the 7-lecture weekly milestone exam!
      const start = idx - 5;
      const end = idx + 1;
      handleStartMilestoneExam(start, end);
    } else {
      setSelectedLectureId(null);
    }
  };

  const handleFinishQuiz = (
    result: QuizResultRecord,
    outcomes: Array<{ word: VocabWord; correct: boolean }>
  ) => {
    let nextSnapshot!: LearnerState;
    let savedLog!: DailyLogRecord;
    const wordsToSync: WordProgressRecord[] = [];

    setLearnerState((prev) => {
      const updatedWords = { ...prev.wordProgress };
      for (const o of outcomes) {
        const existing = updatedWords[o.word.id];
        const rec: WordProgressRecord = {
          id: o.word.id,
          word: o.word.word,
          arabicMeaning: o.word.arabicMeaning,
          ipa: o.word.ipa,
          arabicPronunciation: o.word.arabicPronunciation,
          partOfSpeech: o.word.partOfSpeech,
          exampleEn: o.word.exampleEn,
          exampleAr: o.word.exampleAr,
          sentenceNote: o.word.sentenceNote,
          lectureId: o.word.lectureId || 'custom',
          status: o.correct ? 'mastered' : 'needs_review',
          pronunciationScore: existing?.pronunciationScore || 0,
          attempts: (existing?.attempts || 0) + 1,
          correctCount: (existing?.correctCount || 0) + (o.correct ? 1 : 0),
          wrongCount: o.correct ? 0 : (existing?.wrongCount || 0) + 1,
          updatedAtMs: Date.now(),
        };
        updatedWords[o.word.id] = rec;
        wordsToSync.push(rec);
      }

      const base: LearnerState = {
        ...prev,
        wordProgress: updatedWords,
        quizResults: [result, ...prev.quizResults].slice(0, 40),
      };

      const { nextState, updatedLog } = applyDailyUpdate(base, {
        wordsPracticed: outcomes.length,
        quizzesCompleted: 1,
        minutesSpent: 4,
      });
      nextSnapshot = nextState;
      savedLog = updatedLog;
      saveLocalState(nextState);
      return nextState;
    });

    if (user) {
      Promise.resolve().then(() => {
        syncQuizResultToCloud(user.uid, result).catch(console.error);
        syncDailyLogToCloud(user.uid, savedLog).catch(console.error);
        syncProfileToCloud(user.uid, nextSnapshot).catch(console.error);
        for (const rec of wordsToSync.slice(0, 15)) {
          syncWordToCloud(user.uid, rec).catch(console.error);
        }
      });
    }
  };

  const handleSaveSentenceFeedback = (entry: SentenceFeedbackRecord) => {
    let nextSnapshot!: LearnerState;
    let savedLog!: DailyLogRecord;
    setLearnerState((prev) => {
      const base: LearnerState = {
        ...prev,
        sentenceFeedback: [entry, ...prev.sentenceFeedback].slice(0, 30),
      };
      const { nextState, updatedLog } = applyDailyUpdate(base, {
        sentencesChecked: 1,
        minutesSpent: 2,
      });
      nextSnapshot = nextState;
      savedLog = updatedLog;
      saveLocalState(nextState);
      return nextState;
    });

    if (user) {
      Promise.resolve().then(() => {
        syncSentenceFeedbackToCloud(user.uid, entry).catch(console.error);
        syncDailyLogToCloud(user.uid, savedLog).catch(console.error);
        syncProfileToCloud(user.uid, nextSnapshot).catch(console.error);
      });
    }
  };

  const handleUpdateDailyGoal = (goal: number) => {
    const safeGoal = Math.max(10, goal);
    let nextSnapshot!: LearnerState;
    setLearnerState((prev) => {
      nextSnapshot = { ...prev, dailyGoal: safeGoal };
      saveLocalState(nextSnapshot);
      return nextSnapshot;
    });
    if (user) {
      Promise.resolve().then(() => {
        syncProfileToCloud(user.uid, nextSnapshot).catch(console.error);
      });
    }
  };

  const handleAddCustomLecture = (lecture: Lecture) => {
    setLearnerState((prev) => {
      const customLectures = [...prev.customLectures, lecture];
      const next = { ...prev, customLectures };
      saveCustomLecturesLocal(customLectures);
      return next;
    });
  };

  const handleOpenLecture = (lectureId: string) => {
    setSelectedLectureId(lectureId);
    setActiveTab('lectures');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartLectureQuiz = (lectureId: string) => {
    setQuizPreset({ type: 'lecture', lectureId, nonce: Date.now() });
    setActiveTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartMilestoneExam = (startLecture: number, endLecture: number) => {
    setQuizPreset({ type: 'milestone_7', startLecture, endLecture, nonce: Date.now() });
    setActiveTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartSpeakingQuiz = (lectureId?: string) => {
    setQuizPreset({ type: 'speaking', lectureId, nonce: Date.now() });
    setActiveTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartMistakesQuiz = () => {
    setQuizPreset({ type: 'mistakes', nonce: Date.now() });
    setActiveTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePracticeWordInSentence = (word: string) => {
    setSentenceTargetWord(word);
    setActiveTab('sentences');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLetters = () => {
    if (activeTab !== 'letters') setPrevTab(activeTab);
    setActiveTab('letters');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSettings = () => {
    if (activeTab !== 'settings') setPrevTab(activeTab);
    setActiveTab('settings');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#F7F8FA] text-[#111827] flex flex-col" dir="rtl">
        {/* Top Bar Contract: 3 zones — Brand | 5 single-line nav links | Primary action */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E4E7EC]">
          <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-6 lg:gap-8">
            <button
              type="button"
              onClick={() => {
                setActiveTab('today');
                setSelectedLectureId(null);
              }}
              className="text-lg sm:text-xl font-bold tracking-tight text-[#0F766E] whitespace-nowrap shrink-0 cursor-pointer"
            >
              نطق
            </button>

            <nav className="hidden md:flex items-center gap-6">
              {NAV_ITEMS.map(({ key, label }) => {
                const isActive = activeTab === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveTab(key)}
                    className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive ? 'text-[#0F766E] font-semibold' : 'text-[#4B5563] hover:text-[#111827]'
                    }`}
                  >
                    {label}
                    {isActive && (
                      <span className="absolute -bottom-[21px] right-0 left-0 h-[2px] bg-[#0F766E]" />
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <div
                role="group"
                aria-label="اختر اللغة بترتيب التعلم"
                className="inline-flex items-center rounded-xl bg-[#F1F5F9] p-0.5 border border-[#E4E7EC]"
              >
                {LANGUAGE_ORDER.map((code) => {
                  const meta = getLangMeta(code);
                  const active = selectedLang === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => handleChangeLanguage(code)}
                      className={`min-h-[34px] px-2 sm:px-2.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#0F766E] shadow-sm'
                          : 'text-[#6B7280] hover:text-[#111827]'
                      }`}
                    >
                      {meta.shortCode} <span className="hidden sm:inline">{meta.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={handleOpenSettings}
                aria-label="الإعدادات"
                title="الإعدادات والمظهر"
                className={`inline-flex items-center justify-center min-h-[38px] min-w-[38px] rounded-xl border transition-colors cursor-pointer shrink-0 ${
                  activeTab === 'settings'
                    ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                    : 'bg-[#F7F8FA] border-[#E4E7EC] text-[#4B5563] hover:border-[#0F766E] hover:text-[#0F766E]'
                }`}
              >
                <Settings className="w-4 h-4" />
              </button>
              <div className="hidden sm:block">
                <PWAInstallModalTrigger variant="compact" />
              </div>
              {user ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-[#F1F5F9] text-xs font-semibold text-[#111827] hover:bg-[#E2E8F0] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  title={user.email || 'حسابك'}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="max-w-[110px] truncate hidden sm:inline">
                    {user.email?.split('@')[0] || 'خروج'}
                  </span>
                  <span className="hidden xs:inline sm:hidden">خروج</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSignIn}
                  disabled={!authReady || authLoading}
                  aria-label="حفظ بإيميلي"
                  className="inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-4 py-1.5 rounded-xl bg-[#0F766E] text-xs font-semibold text-white hover:bg-[#0D9488] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">حفظ بإيميلي</span>
                  <span className="sm:hidden">دخول</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Notices */}
        {!isOnline && (
          <div className="bg-[#FFFBEB] border-b border-[#FDE68A] px-4 py-2 text-center text-xs font-medium text-[#92400E] flex items-center justify-center gap-2">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>أنت غير متصل بالإنترنت — الكلمات والمحاضرات الجاهزة متاحة، وسيُزامن تقدمك عند عودة الاتصال.</span>
          </div>
        )}

        {authNotice && (
          <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-[#92400E]">
              <span>{authNotice}</span>
              <button
                type="button"
                onClick={() => setAuthNotice(null)}
                className="font-bold cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        )}

        {/* Main Workspace Container */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 md:pb-12">
          {activeTab === 'today' && (
            <DashboardView
              language={selectedLang}
              user={user}
              authLoading={authLoading}
              onSignIn={handleSignIn}
              state={learnerState}
              allLectures={allLectures}
              onNavigate={(tab) => setActiveTab(tab)}
              onChangeLanguage={handleChangeLanguage}
              onOpenLecture={handleOpenLecture}
              onStartMilestoneExam={handleStartMilestoneExam}
              onStartSpeakingQuiz={() => handleStartSpeakingQuiz()}
              onStartMistakesQuiz={handleStartMistakesQuiz}
              onOpenLetters={handleOpenLetters}
              onUpdateDailyGoal={handleUpdateDailyGoal}
            />
          )}

          {activeTab === 'lectures' && (
            <LecturesView
              language={selectedLang}
              allLectures={allLectures}
              selectedLectureId={selectedLectureId}
              completedLectureIds={learnerState.completedLectureIds}
              wordProgress={learnerState.wordProgress}
              onSelectLecture={setSelectedLectureId}
              onMarkWordPracticed={handleMarkWord}
              onCompleteLecture={handleCompleteLecture}
              onStartLectureQuiz={handleStartLectureQuiz}
              onStartLectureSpeakingQuiz={handleStartSpeakingQuiz}
              onStartMilestoneExam={handleStartMilestoneExam}
              onAddCustomLecture={handleAddCustomLecture}
              onPracticeWordInSentence={handlePracticeWordInSentence}
              onOpenLetters={handleOpenLetters}
            />
          )}

          {activeTab === 'dictionary' && (
            <DictionaryView
              language={selectedLang}
              allLectures={allLectures}
              wordProgress={learnerState.wordProgress}
              onSaveWord={(word, mastered, score) =>
                handleMarkWord(word, word.lectureId || langMeta.customLectureId, mastered, score)
              }
              onPracticeWordInSentence={handlePracticeWordInSentence}
              onOpenLetters={handleOpenLetters}
            />
          )}

          {activeTab === 'quiz' && (
            <QuizView
              language={selectedLang}
              allLectures={allLectures}
              completedLectureIds={learnerState.completedLectureIds}
              wordProgress={learnerState.wordProgress}
              quizResults={learnerState.quizResults}
              presetLaunch={quizPreset}
              onFinishQuiz={handleFinishQuiz}
            />
          )}

          {activeTab === 'sentences' && (
            <SentencesView
              language={selectedLang}
              initialTargetWord={sentenceTargetWord}
              history={learnerState.sentenceFeedback}
              onSaveFeedback={handleSaveSentenceFeedback}
              onOpenLetters={handleOpenLetters}
            />
          )}

          {activeTab === 'letters' && (
            <AlphabetGuideView
              initialLang={selectedLang}
              onBack={() => {
                setActiveTab(prevTab === 'letters' ? 'today' : prevTab);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              preferences={preferences}
              resolvedTheme={resolvedTheme}
              selectedLang={selectedLang}
              dailyGoal={learnerState.dailyGoal}
              learnedWordsCount={Object.keys(learnerState.wordProgress).length}
              completedLecturesCount={learnerState.completedLectureIds.length}
              customLecturesCount={learnerState.customLectures.length}
              user={user}
              authLoading={authLoading}
              onUpdatePreferences={handleUpdatePreferences}
              onChangeLanguage={handleChangeLanguage}
              onUpdateDailyGoal={handleUpdateDailyGoal}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              onOpenLetters={handleOpenLetters}
              onResetLocalProgress={handleResetLocalProgress}
              onBack={() => {
                setActiveTab(prevTab === 'settings' ? 'today' : prevTab);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}
        </main>

        {/* Quiet Footer (Desktop) */}
        <footer className="hidden md:block border-t border-[#E4E7EC] bg-white py-5">
          <div className="max-w-6xl mx-auto px-6 lg:px-8 flex items-center justify-between text-xs text-[#6B7280]">
            <span>نطق — تعلم الإنجليزية ثم الفرنسية ثم الإسبانية خطوة بخطوة</span>
            <span className="tabular-nums">
              {langMeta.labelAr}: {allLectures.length} محاضرة · {bundledWordsCount.toLocaleString('en-US')} كلمة بدون نت · هدف {TOTAL_TARGET_WORDS.toLocaleString('en-US')} كلمة
            </span>
          </div>
        </footer>

        {/* Mobile Bottom Tab Bar (Thumb Zone, <= 15% viewport height) */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E4E7EC] pb-safe">
          <div className="grid grid-cols-5 h-16 items-center">
            {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
              const isActive = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`flex flex-col items-center justify-center min-h-[48px] gap-1 transition-colors cursor-pointer ${
                    isActive ? 'text-[#0F766E]' : 'text-[#6B7280]'
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={isActive ? 2.25 : 1.75} />
                  <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </ErrorBoundary>
  );
}
