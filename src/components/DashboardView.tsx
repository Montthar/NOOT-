import React from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  CloudCheck,
  Flame,
  Languages,
  LogIn,
  Mic,
  PenLine,
  RotateCcw,
  Target,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  buildMilestoneBlocks,
  getAllBundledWords,
  getArabicDayShort,
  getLastNDaysKeys,
  getTodayKey,
  TOTAL_TARGET_LECTURES,
  TOTAL_TARGET_WORDS,
} from '../data/curriculum';
import { getLangMeta, isEntryInLang, LANGUAGE_ORDER } from '../lib/lang';
import { PWAInstallModalTrigger } from './PWAInstallModal';
import { WordShortcutsCard } from './WordShortcutsCard';
import type { AppTab, LearnerState, LearningLanguage, Lecture } from '../types';

interface DashboardViewProps {
  language: LearningLanguage;
  user: User | null;
  offlineMode?: boolean;
  authLoading: boolean;
  onSignIn: () => void;
  state: LearnerState;
  allLectures: Lecture[];
  onNavigate: (tab: AppTab) => void;
  onChangeLanguage: (lang: LearningLanguage) => void;
  onOpenLecture: (lectureId: string) => void;
  onStartMilestoneExam: (startLecture: number, endLecture: number) => void;
  onStartSpeakingQuiz: () => void;
  onStartMistakesQuiz: () => void;
  onOpenLetters: () => void;
  onUpdateDailyGoal: (goal: number) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  language,
  user,
  offlineMode = false,
  authLoading,
  onSignIn,
  state,
  allLectures,
  onNavigate,
  onChangeLanguage,
  onOpenLecture,
  onStartMilestoneExam,
  onStartSpeakingQuiz,
  onStartMistakesQuiz,
  onOpenLetters,
  onUpdateDailyGoal,
}) => {
  const langMeta = getLangMeta(language);
  const langLabel = langMeta.labelAr;
  const effectiveDailyGoal = Math.max(10, state.dailyGoal || 10);
  const todayKey = getTodayKey();
  const todayLog = state.dailyLogs[todayKey] || {
    dateKey: todayKey,
    wordsPracticed: 0,
    pronunciationsChecked: 0,
    avgPronunciationScore: 0,
    quizzesCompleted: 0,
    sentencesChecked: 0,
    minutesSpent: 0,
  };

  const goalPct = Math.min(100, Math.round((todayLog.wordsPracticed / effectiveDailyGoal) * 100));
  const ringCircumference = 2 * Math.PI * 30;
  const ringOffset = ringCircumference - (goalPct / 100) * ringCircumference;

  const learnedWordsCount = Object.keys(state.wordProgress).length;
  const masteredWordsCount = Object.values(state.wordProgress).filter((w) => w.status === 'mastered').length;
  const bundledWordsCount = getAllBundledWords(allLectures, language).length;
  const targetWordsPct = Math.min(100, Math.round((learnedWordsCount / TOTAL_TARGET_WORDS) * 100));
  const totalQuizzesCount = state.quizResults.length;
  const passedQuizzesCount = state.quizResults.filter((q) => q.percentage >= 70).length;
  const totalCorrectAnswers = state.quizResults.reduce((acc, q) => acc + q.score, 0);
  const totalQuizQuestions = state.quizResults.reduce((acc, q) => acc + q.total, 0);
  const pronouncedWords = Object.values(state.wordProgress).filter((w) => w.pronunciationScore > 0);
  const avgPronunciation =
    pronouncedWords.length > 0
      ? Math.round(
          pronouncedWords.reduce((acc, w) => acc + w.pronunciationScore, 0) / pronouncedWords.length
        )
      : 0;

  const nextLecture =
    allLectures.find((l) => !state.completedLectureIds.includes(l.id)) || allLectures[0];

  const milestoneBlocks = buildMilestoneBlocks(allLectures, state.completedLectureIds);
  const activeMilestone =
    milestoneBlocks.find((b) => !b.isUnlocked) || milestoneBlocks[0];
  const lecturesRemaining = activeMilestone
    ? Math.max(0, 7 - activeMilestone.completedCount)
    : 7;

  const last7Days = getLastNDaysKeys(7);
  const maxDayWords = Math.max(
    state.dailyGoal,
    ...last7Days.map((k) => state.dailyLogs[k]?.wordsPracticed || 0),
    10
  );

  return (
    <div className="space-y-8">
      {/* Hero Split — Balanced 2-Column */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E4E7EC] p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="text-xs font-medium text-[#6B7280] flex flex-wrap items-center gap-2">
              <span>متابعة يومية مستمرة</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">10 كلمات فأكثر في كل محاضرة</span>
              <span aria-hidden="true">·</span>
              <span>اختبار أسبوعي كل 7 محاضرات</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold text-[#111827] leading-tight [text-wrap:balance]">
              تعلّم {langLabel} بالنطق الصحيح وبناء الجمل يوماً بعد يوم
            </h1>

            <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed max-w-2xl">
              استمع للفظ السليم، سجّل صوتك أو استخدم الاستماع المباشر لفحص نطقك، واكتب جملاً حقيقية ب{langLabel} في اختبارك الأسبوعي.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2 border-t border-[#F1F5F9]">
            <button
              type="button"
              onClick={() => onOpenLecture(nextLecture.id)}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D9488] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>ابدأ المحاضرة {nextLecture.number}: {nextLecture.titleAr}</span>
              <ArrowLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('dictionary')}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] text-sm font-semibold text-[#111827] hover:border-[#0F766E] hover:text-[#0F766E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4" />
              <span>ابحث في القاموس الشامل</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-[#E4E7EC] bg-[#E5ECEB] min-h-[220px]">
          <img
            src="/src/assets/images/hero_learning_desk_1798310033326.jpg"
            alt="مكتب دراسة هادئ لتعلم اللغة الإنجليزية"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover lg:h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col justify-end p-6">
            <div className="flex items-center justify-between gap-4 text-white">
              <div className="space-y-1">
                <p className="text-xs text-white/80">هدفك اليومي</p>
                <p className="text-xl font-bold tabular-nums">
                  {todayLog.wordsPracticed} / {effectiveDailyGoal} كلمات
                </p>
                <p className="text-xs text-white/85">
                  {goalPct >= 100
                    ? 'أحسنت — حققت هدف اليوم!'
                    : `متبقٍ ${Math.max(0, effectiveDailyGoal - todayLog.wordsPracticed)} كلمات لإكمال اليوم`}
                </p>
              </div>
              <svg width="74" height="74" viewBox="0 0 74 74" className="shrink-0">
                <circle cx="37" cy="37" r="30" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="6" />
                <circle
                  cx="37"
                  cy="37"
                  r="30"
                  fill="none"
                  stroke="#5EEAD4"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  transform="rotate(-90 37 37)"
                  className="transition-all duration-300"
                />
                <text
                  x="37"
                  y="41"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  className="font-ipa text-xs font-bold"
                >
                  {goalPct}%
                </text>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Ordered 3-Language Learning Path: English -> French -> Spanish */}
      <section className="rounded-2xl bg-white border border-[#E4E7EC] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Languages className="w-4 h-4 text-[#0F766E] shrink-0" />
            <h2 className="text-sm font-bold text-[#111827]">مسار التعلم المرتّب</h2>
          </div>
          <span className="text-xs text-[#6B7280]">ابدأ بالإنجليزية ← ثم الفرنسية ← ثم الإسبانية</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {LANGUAGE_ORDER.map((code, idx) => {
            const meta = getLangMeta(code);
            const active = language === code;
            const learnedInLang = Object.values(state.wordProgress).filter((w) => isEntryInLang(w, code)).length;
            return (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLanguage(code)}
                className={`rounded-xl border px-4 py-3 text-right flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                    : 'bg-[#F7F8FA] border-[#E4E7EC] text-[#111827] hover:border-[#0F766E]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold flex items-center gap-1.5">
                    <span className="font-ipa tabular-nums">{idx + 1}.</span>
                    <span>{meta.labelAr}</span>
                    <span className="font-ipa text-[11px] opacity-75">({meta.shortCode})</span>
                  </p>
                  <p className="text-[11px] text-[#6B7280] mt-0.5 tabular-nums">
                    {learnedInLang} كلمة محفوظة
                  </p>
                </div>
                <span className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${active ? 'text-[#0F766E]' : 'text-[#6B7280]'}`}>
                  {active ? 'تتعلّم الآن' : 'انتقل ←'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Account Cloud Sync Bar */}
      {!offlineMode && <section className="rounded-2xl bg-white border border-[#E4E7EC] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-sm">
          {user ? (
            <>
              <CloudCheck className="w-5 h-5 text-[#0F766E] shrink-0" />
              <div>
                <p className="font-semibold text-[#111827]">
                  تقدمك محفوظ تلقائياً على إيميلك
                </p>
                <p className="text-xs text-[#4B5563]" dir="ltr">
                  {user.email}
                </p>
              </div>
            </>
          ) : (
            <>
              <LogIn className="w-5 h-5 text-[#0F766E] shrink-0" />
              <div>
                <p className="font-semibold text-[#111827]">
                  سجّل دخولك لحفظ تقدمك على إيميلك دائماً
                </p>
                <p className="text-xs text-[#4B5563]">
                  تُحفظ كلماتك، درجات النطق، واختباراتك الأسبوعية سحابياً وتعود لها من أي جهاز.
                </p>
              </div>
            </>
          )}
        </div>

        {!user && (
          <button
            type="button"
            onClick={onSignIn}
            disabled={authLoading}
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#111827] text-xs font-semibold text-white hover:bg-[#1F2937] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogIn className="w-4 h-4" />
            <span>تسجيل الدخول بحساب Google</span>
          </button>
        )}
      </section>}

      {/* 4-Column Full-Width KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs text-[#6B7280]">
            <CheckCircle2 className="w-4 h-4 text-[#0F766E]" />
            <span>كلمات تعلّمتها</span>
          </div>
          <p className="text-3xl font-bold text-[#111827] tabular-nums">{learnedWordsCount}</p>
          <p className="text-xs text-[#4B5563] tabular-nums">
            متقنة تماماً: {masteredWordsCount} · {state.completedLectureIds.length} محاضرات
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs text-[#6B7280]">
            <Award className="w-4 h-4 text-[#0F766E]" />
            <span>اختبارات صح</span>
          </div>
          <p className="text-3xl font-bold text-[#111827] tabular-nums">{passedQuizzesCount}</p>
          <p className="text-xs text-[#4B5563] tabular-nums">
            {totalQuizzesCount > 0
              ? `من ${totalQuizzesCount} اختبارات · ${totalCorrectAnswers}/${totalQuizQuestions} سؤال صح`
              : 'لم تبدأ اختباراً بعد'}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs text-[#6B7280]">
            <Flame className="w-4 h-4 text-[#B45309]" />
            <span>أيام الاستمرار</span>
          </div>
          <p className="text-3xl font-bold text-[#111827] tabular-nums">{state.currentStreak}</p>
          <p className="text-xs text-[#4B5563] tabular-nums">أطول سلسلة: {state.longestStreak} أيام</p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs text-[#6B7280]">
            <Target className="w-4 h-4 text-[#B45309]" />
            <span>دقة النطق والأسبوعي</span>
          </div>
          <p className="text-3xl font-bold text-[#111827] tabular-nums">
            {avgPronunciation > 0 ? `${avgPronunciation}%` : `${lecturesRemaining} متبقٍ`}
          </p>
          <p className="text-xs text-[#4B5563] tabular-nums">
            {lecturesRemaining === 0
              ? 'الاختبار الأسبوعي جاهز الآن'
              : `متبقٍ ${lecturesRemaining} محاضرات للاختبار الأسبوعي`}
          </p>
        </div>
      </section>

      {/* 6,000-Word Goal Progress Tracker */}
      <section className="rounded-2xl bg-white border border-[#E4E7EC] px-5 py-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <div className="font-semibold text-[#111827] flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#0F766E] shrink-0" />
            <span>خطة {TOTAL_TARGET_WORDS.toLocaleString('en-US')} كلمة</span>
          </div>
          <div className="text-xs text-[#4B5563] tabular-nums flex flex-wrap items-center gap-2">
            <span>{learnedWordsCount.toLocaleString('en-US')} / {TOTAL_TARGET_WORDS.toLocaleString('en-US')} كلمة محفوظة</span>
            <span aria-hidden="true">·</span>
            <span>{state.completedLectureIds.length} / {TOTAL_TARGET_LECTURES} محاضرة</span>
          </div>
        </div>
        <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#0F766E] transition-all duration-300"
            style={{ width: `${Math.max(learnedWordsCount > 0 ? 1 : 0, targetWordsPct)}%` }}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280]">
          <span className="tabular-nums">
            {bundledWordsCount.toLocaleString('en-US')} كلمة جاهزة بدون نت داخل التطبيق
          </span>
          <span>أضف كلمات جديدة عبر القاموس أو توليد محاضرات ذكية حتى 10,000+ كلمة</span>
        </div>
      </section>

      {/* Quick Actions: Oral Speaking Test, Mistakes Retest & Spanish Alphabet Guide */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={onOpenLetters}
          className={`rounded-2xl border p-5 flex items-center justify-between gap-4 text-right transition-colors cursor-pointer ${
            language === 'fr' || language === 'es'
              ? 'bg-[#F0FDFA] border-[#99F6E4] hover:border-[#0F766E]'
              : 'bg-white border-[#E4E7EC] hover:border-[#0F766E]'
          }`}
        >
          <div className="space-y-1">
            <p className="text-sm font-bold text-[#111827] flex items-center gap-2">
              <Languages className="w-4 h-4 text-[#0F766E]" />
              <span>جدول حروف الفرنسية والإسبانية</span>
            </p>
            <p className="text-xs text-[#4B5563]">
              جدول شامل للحروف والنطق وطريقة الكتابة للغتين الفرنسية (26) والإسبانية (27) مع الصوت.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#0F766E] whitespace-nowrap shrink-0">
            افتح الجدول
          </span>
        </button>

        <button
          type="button"
          onClick={onStartSpeakingQuiz}
          className="rounded-2xl bg-white border border-[#E4E7EC] hover:border-[#0F766E] p-5 flex items-center justify-between gap-4 text-right transition-colors cursor-pointer"
        >
          <div className="space-y-1">
            <p className="text-sm font-bold text-[#111827] flex items-center gap-2">
              <Mic className="w-4 h-4 text-[#0F766E]" />
              <span>اختبار لفظي بالصوت</span>
            </p>
            <p className="text-xs text-[#4B5563]">
              انطق الكلمات بصوتك واحصل على تقييم فوري لدقة لفظك.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#0F766E] whitespace-nowrap shrink-0">
            ابدأ الآن
          </span>
        </button>

        <button
          type="button"
          onClick={onStartMistakesQuiz}
          className="rounded-2xl bg-white border border-[#E4E7EC] hover:border-[#B45309] p-5 flex items-center justify-between gap-4 text-right transition-colors cursor-pointer"
        >
          <div className="space-y-1">
            <p className="text-sm font-bold text-[#111827] flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-[#B45309]" />
              <span>
                إعادة اختبار الأخطاء (
                {
                  Object.values(state.wordProgress).filter(
                    (w) => isEntryInLang(w, language) && (w.wrongCount > 0 || w.status === 'needs_review')
                  ).length
                }
                )
              </span>
            </p>
            <p className="text-xs text-[#4B5563]">
              أعد اختبار كل الكلمات التي أخطأت في معناها أو نطقها حتى تتقنها.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#B45309] whitespace-nowrap shrink-0">
            مراجعة
          </span>
        </button>
      </section>

      {/* Word-Multiplier Shortcuts & Hacks Notes (EN / FR / ES) */}
      <WordShortcutsCard language={language} collapsible defaultOpen={false} />

      {/* Main Content Grid: 7-Day Activity + 7-Lecture Weekly Exam */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Last 7 Days Bar Chart */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E4E7EC] p-6 flex flex-col justify-between gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#111827]">نشاطك خلال آخر 7 أيام</h2>
              <p className="text-xs text-[#6B7280]">عدد الكلمات التي تدرّبت عليها كل يوم</p>
            </div>
            <label className="flex items-center gap-2 text-xs text-[#4B5563]">
              <span>الهدف اليومي (أقل شيء 10):</span>
              <select
                value={effectiveDailyGoal}
                onChange={(e) => onUpdateDailyGoal(Number(e.target.value))}
                className="min-h-[36px] rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-2.5 text-xs font-semibold text-[#111827] tabular-nums cursor-pointer"
              >
                {[10, 15, 20, 25, 30, 50].map((g) => (
                  <option key={g} value={g}>
                    {g} كلمات
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-44 pt-4">
            {last7Days.map((key) => {
              const count = state.dailyLogs[key]?.wordsPracticed || 0;
              const heightPct = Math.max(6, Math.round((count / maxDayWords) * 100));
              const isToday = key === todayKey;
              const metGoal = count >= effectiveDailyGoal;
              return (
                <div key={key} className="flex flex-col items-center justify-end h-full gap-2">
                  <span className="text-xs font-semibold tabular-nums text-[#374151]">
                    {count > 0 ? count : ''}
                  </span>
                  <div className="w-full max-w-[38px] h-28 bg-[#F1F5F9] rounded-lg flex items-end overflow-hidden">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-lg transition-all duration-300 ${
                        metGoal
                          ? 'bg-[#0F766E]'
                          : isToday
                          ? 'bg-[#0D9488]/65'
                          : count > 0
                          ? 'bg-[#94A3B8]'
                          : 'bg-transparent'
                      }`}
                    />
                  </div>
                  <span
                    className={`text-[11px] whitespace-nowrap ${
                      isToday ? 'font-bold text-[#0F766E]' : 'text-[#6B7280]'
                    }`}
                  >
                    {isToday ? 'اليوم' : getArabicDayShort(key)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#F1F5F9] text-xs text-[#6B7280]">
            <span>الاختبارات المكتملة: {state.quizResults.length}</span>
            <span aria-hidden="true">·</span>
            <span>الجمل المصححة: {state.sentenceFeedback.length}</span>
            <button
              type="button"
              onClick={() => onNavigate('sentences')}
              className="inline-flex items-center gap-1 font-semibold text-[#0F766E] hover:underline cursor-pointer mr-auto"
            >
              <PenLine className="w-3.5 h-3.5" />
              <span>تدرّب على تكوين الجمل</span>
            </button>
          </div>
        </div>

        {/* 7-Lecture Weekly Exam Card */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E4E7EC] overflow-hidden flex flex-col">
          <div className="h-36 overflow-hidden bg-[#DCE5E4]">
            <img
              src="/src/assets/images/exam_milestone_banner_1798310032895.jpg"
              alt="مراحل التقدم للاختبار الأسبوعي كل 7 محاضرات"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 flex-1 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-[#B45309]">
                <Award className="w-4 h-4" />
                <span>الاختبار الأسبوعي الذكي</span>
              </div>
              <h2 className="text-lg font-bold text-[#111827]">
                {activeMilestone?.titleAr || 'الاختبار الأسبوعي 1 (المحاضرات 1–7)'}
              </h2>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                يشمل معاني الكلمات، النطق، وأسئلة <strong>ترجمة وبناء جمل من العربية إلى {langLabel}</strong> بتصحيح ذكي فوري.
              </p>
              <div className="pt-2 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-[#6B7280] tabular-nums">
                  <span>تقدم الدورة الحالية</span>
                  <span>{activeMilestone?.completedCount ?? 0} / 7 محاضرات</span>
                </div>
                <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0F766E] transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.round(((activeMilestone?.completedCount ?? 0) / 7) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onStartMilestoneExam(
                  activeMilestone?.startLecture || 1,
                  activeMilestone?.endLecture || 7
                )
              }
              className="w-full min-h-[44px] rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D9488] transition-colors cursor-pointer"
            >
              ابدأ الاختبار الأسبوعي (مع تركيب الجمل)
            </button>
          </div>
        </div>
      </section>

      {/* Install on Mobile Card */}
      {!offlineMode && <PWAInstallModalTrigger variant="card" />}
    </div>
  );
};
