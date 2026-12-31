import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  CloudCheck,
  Languages,
  LogIn,
  LogOut,
  Monitor,
  Moon,
  Sun,
  Trash2,
  Type,
  Volume2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { getLangMeta, LANGUAGE_ORDER } from '../lib/lang';
import { speakText } from '../lib/audio';
import { getSystemTheme, type AppPreferences } from '../lib/preferences';
import { PWAInstallModalTrigger } from './PWAInstallModal';
import type { FontScale, LearningLanguage, ThemeMode } from '../types';

interface SettingsViewProps {
  preferences: AppPreferences;
  resolvedTheme: 'light' | 'dark';
  selectedLang: LearningLanguage;
  dailyGoal: number;
  learnedWordsCount: number;
  completedLecturesCount: number;
  customLecturesCount: number;
  user: User | null;
  authLoading: boolean;
  onUpdatePreferences: (patch: Partial<AppPreferences>) => void;
  onChangeLanguage: (lang: LearningLanguage) => void;
  onUpdateDailyGoal: (goal: number) => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenLetters: () => void;
  onResetLocalProgress: () => void;
  onBack: () => void;
}

const THEME_OPTIONS: Array<{
  value: ThemeMode;
  label: string;
  desc: string;
  icon: typeof Monitor;
}> = [
  {
    value: 'system',
    label: 'حسب النظام',
    desc: 'يتغيّر تلقائياً مع لون هاتفك أو جهازك',
    icon: Monitor,
  },
  {
    value: 'light',
    label: 'فاتح',
    desc: 'خلفية مريحة نهاراً بتباين واضح',
    icon: Sun,
  },
  {
    value: 'dark',
    label: 'داكن',
    desc: 'خلفية هادئة ومريحة للعين ليلاً',
    icon: Moon,
  },
];

const FONT_OPTIONS: Array<{ value: FontScale; label: string; sampleClass: string }> = [
  { value: 'normal', label: 'عادي', sampleClass: 'text-sm' },
  { value: 'large', label: 'كبير', sampleClass: 'text-base' },
  { value: 'xlarge', label: 'كبير جداً', sampleClass: 'text-lg' },
];

const SPEED_OPTIONS: Array<{ value: number; label: string }> = [
  { value: 0.65, label: 'بطيء (0.65×)' },
  { value: 0.9, label: 'عادي (0.9×)' },
  { value: 1.05, label: 'سريع (1.05×)' },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  preferences,
  resolvedTheme,
  selectedLang,
  dailyGoal,
  learnedWordsCount,
  completedLecturesCount,
  customLecturesCount,
  user,
  authLoading,
  onUpdatePreferences,
  onChangeLanguage,
  onUpdateDailyGoal,
  onSignIn,
  onSignOut,
  onOpenLetters,
  onResetLocalProgress,
  onBack,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [isTestingAudio, setIsTestingAudio] = useState(false);
  const systemNow = getSystemTheme();
  const langMeta = getLangMeta(selectedLang);

  const handleTestVoice = async () => {
    setIsTestingAudio(true);
    const sample =
      selectedLang === 'fr'
        ? 'Bonjour, bienvenue sur Nutq.'
        : selectedLang === 'es'
        ? 'Hola, bienvenido a Nutq.'
        : 'Hello, welcome to Nutq.';
    try {
      await speakText(sample, { lang: selectedLang });
    } finally {
      setIsTestingAudio(false);
    }
  };

  const handleConfirmReset = () => {
    onResetLocalProgress();
    setConfirmReset(false);
    setResetDone(true);
    window.setTimeout(() => setResetDone(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4B5563] hover:text-[#111827] cursor-pointer mb-1"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111827]">الإعدادات</h1>
          <p className="text-sm text-[#4B5563]">
            تحكم في المظهر، حجم الخط، سرعة النطق، اللغة، والهدف اليومي.
          </p>
        </div>
      </div>

      {/* 1. Theme (System / Light / Dark) */}
      <section className="rounded-2xl bg-white border border-[#E4E7EC] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h2 className="text-base font-bold text-[#111827]">مظهر التطبيق (لون النظام)</h2>
            <p className="text-xs text-[#6B7280]">
              لون جهازك الحالي: <strong>{systemNow === 'dark' ? 'داكن' : 'فاتح'}</strong> · العرض الآن:{' '}
              <strong>{resolvedTheme === 'dark' ? 'داكن' : 'فاتح'}</strong>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {THEME_OPTIONS.map(({ value, label, desc, icon: Icon }) => {
            const active = preferences.themeMode === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => onUpdatePreferences({ themeMode: value })}
                className={`rounded-xl border p-4 text-right flex flex-col gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                    : 'bg-[#F7F8FA] border-[#E4E7EC] text-[#111827] hover:border-[#0F766E]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Icon className="w-5 h-5" />
                  {active && <Check className="w-4 h-4" />}
                </div>
                <div>
                  <p className="text-sm font-bold">{label}</p>
                  <p className="text-xs text-[#6B7280] mt-0.5 leading-relaxed">{desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Reading & Font Size */}
      <section className="rounded-2xl bg-white border border-[#E4E7EC] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Type className="w-4 h-4 text-[#0F766E]" />
          <h2 className="text-base font-bold text-[#111827]">حجم الخط</h2>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {FONT_OPTIONS.map((opt) => {
            const active = preferences.fontScale === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onUpdatePreferences({ fontScale: opt.value })}
                className={`min-h-[54px] rounded-xl border px-3 py-2.5 flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                    : 'bg-[#F7F8FA] border-[#E4E7EC] text-[#111827] hover:border-[#0F766E]'
                }`}
              >
                <span className={`font-bold ${opt.sampleClass}`}>أب</span>
                <span className="text-xs">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Language Path & Daily Goal */}
      <section className="rounded-2xl bg-white border border-[#E4E7EC] p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Languages className="w-4 h-4 text-[#0F766E]" />
            <h2 className="text-base font-bold text-[#111827]">اللغة والهدف اليومي</h2>
          </div>
          <button
            type="button"
            onClick={onOpenLetters}
            className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer whitespace-nowrap"
          >
            جدول حروف الفرنسية والإسبانية
          </button>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#4B5563]">
            اللغة النشطة (الترتيب: الإنجليزية ← الفرنسية ← الإسبانية)
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {LANGUAGE_ORDER.map((code, idx) => {
              const meta = getLangMeta(code);
              const active = selectedLang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLanguage(code)}
                  className={`min-h-[46px] rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                      : 'bg-[#F7F8FA] border-[#E4E7EC] text-[#111827] hover:border-[#0F766E]'
                  }`}
                >
                  {idx + 1}. {meta.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F1F5F9]">
          <div>
            <p className="text-sm font-semibold text-[#111827]">الهدف اليومي للكلمات</p>
            <p className="text-xs text-[#6B7280]">الحد الأدنى 10 كلمات يومياً</p>
          </div>
          <select
            value={Math.max(10, dailyGoal)}
            onChange={(e) => onUpdateDailyGoal(Number(e.target.value))}
            className="min-h-[42px] rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] px-3.5 text-sm font-semibold text-[#111827] tabular-nums cursor-pointer"
          >
            {[10, 15, 20, 25, 30, 50].map((g) => (
              <option key={g} value={g}>
                {g} كلمات
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* 4. Audio & Pronunciation Settings */}
      <section className="rounded-2xl bg-white border border-[#E4E7EC] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-[#0F766E]" />
            <h2 className="text-base font-bold text-[#111827]">الصوت وسرعة النطق</h2>
          </div>
          <button
            type="button"
            onClick={handleTestVoice}
            disabled={isTestingAudio}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] text-xs font-semibold text-[#0F766E] hover:bg-[#CCFBF1] disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>جرّب صوت {langMeta.labelAr}</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {SPEED_OPTIONS.map((opt) => {
            const active = Math.abs(preferences.speechRate - opt.value) < 0.05;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onUpdatePreferences({ speechRate: opt.value })}
                className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer tabular-nums ${
                  active
                    ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                    : 'bg-[#F7F8FA] border-[#E4E7EC] text-[#111827] hover:border-[#0F766E]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <label className="flex items-center justify-between gap-4 pt-2 border-t border-[#F1F5F9] cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-[#111827]">النطق البطيء افتراضياً</p>
            <p className="text-xs text-[#6B7280]">عند الضغط على «اسمع النطق» تُقرأ الكلمات ببطء ووضوح أكبر</p>
          </div>
          <input
            type="checkbox"
            checked={preferences.defaultSlowAudio}
            onChange={(e) => onUpdatePreferences({ defaultSlowAudio: e.target.checked })}
            className="w-5 h-5 accent-[#0F766E] rounded cursor-pointer shrink-0"
          />
        </label>
      </section>

      {/* 5. Account & PWA Install */}
      <section className="rounded-2xl bg-white border border-[#E4E7EC] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-sm min-w-0">
            {user ? (
              <>
                <CloudCheck className="w-5 h-5 text-[#0F766E] shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-[#111827]">حسابك متصل والمزامنة فعّالة</p>
                  <p className="text-xs text-[#6B7280] truncate" dir="ltr">
                    {user.email}
                  </p>
                </div>
              </>
            ) : (
              <>
                <LogIn className="w-5 h-5 text-[#0F766E] shrink-0" />
                <div>
                  <p className="font-semibold text-[#111827]">حفظ تقدمك على إيميلك</p>
                  <p className="text-xs text-[#6B7280]">سجّل دخولك لمزامنة الكلمات والاختبارات عبر أجهزتك</p>
                </div>
              </>
            )}
          </div>

          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-[#F1F5F9] text-xs font-semibold text-[#111827] hover:bg-[#E2E8F0] cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4" />
              <span>تسجيل الخروج</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={authLoading}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-[#0F766E] text-xs font-semibold text-white hover:bg-[#0D9488] disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogIn className="w-4 h-4" />
              <span>الدخول بحساب Google</span>
            </button>
          )}
        </div>

        <div className="pt-3 border-t border-[#F1F5F9]">
          <PWAInstallModalTrigger variant="card" />
        </div>
      </section>

      {/* 6. Local Data Management */}
      <section className="rounded-2xl bg-white border border-[#E4E7EC] p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-[#111827]">البيانات المحلية</h2>
          <p className="text-xs text-[#6B7280] tabular-nums">
            المحفوظ محلياً: {learnedWordsCount} كلمة · {completedLecturesCount} محاضرة مكتملة · {customLecturesCount} محاضرة مخصصة
          </p>
        </div>

        {resetDone && (
          <div className="rounded-xl bg-[#F0FDFA] border border-[#99F6E4] px-4 py-2.5 text-xs font-semibold text-[#0F766E]">
            تم مسح التقدم المحلي بنجاح.
          </div>
        )}

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] text-xs font-semibold text-[#9F1239] hover:bg-[#FFE4E6] cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>إعادة ضبط التقدم المحلي</span>
          </button>
        ) : (
          <div className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] p-4 space-y-3">
            <p className="text-xs font-semibold text-[#9F1239]">
              هل أنت متأكد؟ سيتم حذف الكلمات المحفوظة ونتائج الاختبارات المخزنة على هذا الجهاز فقط.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleConfirmReset}
                className="min-h-[38px] px-4 rounded-xl bg-[#BE123C] text-xs font-semibold text-white cursor-pointer"
              >
                نعم، امسح البيانات المحلية
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[38px] px-4 rounded-xl bg-white border border-[#E4E7EC] text-xs font-semibold text-[#111827] cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
