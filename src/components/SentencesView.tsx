import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Send,
  Volume2,
} from 'lucide-react';
import { speakText } from '../lib/audio';
import { getLangMeta } from '../lib/lang';
import type { LearningLanguage, SentenceCheckFeedback, SentenceFeedbackRecord } from '../types';

interface SentencesViewProps {
  language: LearningLanguage;
  initialTargetWord: string;
  history: SentenceFeedbackRecord[];
  onSaveFeedback: (record: SentenceFeedbackRecord) => void;
  onOpenLetters?: () => void;
}

const GRAMMAR_RULES = [
  {
    title: 'ترتيب الجملة الإنجليزية',
    pattern: 'Subject + Verb + Object',
    note: 'تبدأ الإنجليزية بالفاعل غالباً ثم الفعل ثم المفعول به، على عكس الجملة الفعلية في العربية.',
  },
  {
    title: 'الأفعال المساعدة في الجملة الاسمية',
    pattern: 'I am · He/She/It is · We/You/They are',
    note: 'لا نترك الجملة بدون فعل؛ نقول I am happy وليس I happy.',
  },
  {
    title: 'الصفة قبل الاسم دائماً',
    pattern: 'a quiet room · a smart student',
    note: 'الصفات تأتي قبل الموصوف ولا تُجمع ولا تأخذ تذكير أو تأنيث.',
  },
  {
    title: 'الربط لإعطاء السبب والنتيجة',
    pattern: 'because (لأن) · so (لذلك)',
    note: 'استخدم because قبل السبب، و so قبل النتيجة لجعل جملك مترابطة وطبيعية.',
  },
];

const SPANISH_GRAMMAR_RULES = [
  {
    title: 'ترتيب الجملة الإسبانية',
    pattern: 'Sujeto + Verbo + Objeto',
    note: 'يمكن حذف الضمير (yo, tú) غالباً لأن نهاية الفعل تدل على الفاعل مثل Hablo español.',
  },
  {
    title: 'الفرق بين ser و estar',
    pattern: 'ser (دائم/هوية) · estar (موقع/حالة)',
    note: 'نقول Soy estudiante (أنا طالب) و Estoy bien (أنا بخير) أو La casa está cerca (المنزل قريب).',
  },
  {
    title: 'المذكر والمؤنث والصفة',
    pattern: 'el libro fácil · la casa nueva',
    note: 'الصفة تأتي غالباً بعد الاسم وتتوافق معه في التذكير والتأنيث والإفراد والجمع.',
  },
  {
    title: 'علامات السؤال والتعجب',
    pattern: '¿Cómo estás? · ¡Muy bien!',
    note: 'في الإسبانية نضع علامة مقلوبة في بداية الجملة الاستفهامية أو التعجبية وعلامة عادية في نهايتها.',
  },
];

const FRENCH_GRAMMAR_RULES = [
  {
    title: 'ترتيب الجملة الفرنسية',
    pattern: 'Sujet + Verbe + Objet',
    note: 'لا يُحذف الفاعل في الفرنسية أبداً؛ نبدأ بالضمير مثل Je parle français (أنا أتحدث الفرنسية).',
  },
  {
    title: 'الفرق بين être و avoir',
    pattern: 'être (يكون/حالة) · avoir (يملك/عمر/جوع)',
    note: 'نقول Je suis étudiant (أنا طالب)، ولكن للعمر والجوع نستخدم avoir مثل J’ai 20 ans و J’ai faim.',
  },
  {
    title: 'النفي في الفرنسية (ne ... pas)',
    pattern: 'Je ne parle pas · Ce n’est pas',
    note: 'نضع ne قبل الفعل و pas بعده لنفي الجملة، وإذا بدأ الفعل بحرف متحرك تتحول ne إلى n’.',
  },
  {
    title: 'الاختصار والأدوات المذكرة والمؤنثة',
    pattern: 'j’aime · l’ami · le livre · la maison',
    note: 'تُحذف الحركة قبل الحرف المتحرك لتصبح j’ أو l’، ويتفق كل اسم مع أداته (le للمذكر و la للمؤنث).',
  },
];

export const SentencesView: React.FC<SentencesViewProps> = ({
  language,
  initialTargetWord,
  history,
  onSaveFeedback,
  onOpenLetters,
}) => {
  const langMeta = getLangMeta(language);
  const langLabel = langMeta.labelAr;
  const rules =
    language === 'fr'
      ? FRENCH_GRAMMAR_RULES
      : language === 'es'
      ? SPANISH_GRAMMAR_RULES
      : GRAMMAR_RULES;
  const [targetWord, setTargetWord] = useState(initialTargetWord);
  const [sentence, setSentence] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<SentenceCheckFeedback | null>(null);

  useEffect(() => {
    if (initialTargetWord) setTargetWord(initialTargetWord);
  }, [initialTargetWord]);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sentence.trim()) return;
    setErrorMsg(null);
    setIsChecking(true);
    try {
      const res = await fetch('/api/sentence/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sentence: sentence.trim(),
          targetWord: targetWord.trim(),
          lang: language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || 'تعذر فحص الجملة الآن.');
        return;
      }
      const feedback = data as SentenceCheckFeedback;
      setResult(feedback);
      onSaveFeedback({
        id: `sent-${Date.now()}`,
        targetWord: targetWord.trim(),
        userSentence: sentence.trim(),
        correctedSentence: feedback.correctedSentence,
        naturalAlternative: feedback.naturalAlternative,
        isCorrect: feedback.isCorrect,
        score: feedback.score,
        noteAr: [feedback.summaryAr, ...(feedback.grammarPointsAr || [])].join(' — ').slice(0, 780),
        grammarPointsAr: feedback.grammarPointsAr,
        wordOrderNoteAr: feedback.wordOrderNoteAr,
        pronunciationHintAr: feedback.pronunciationHintAr,
        createdAtMs: Date.now(),
      });
    } catch {
      setErrorMsg('تحقق من اتصال الإنترنت لفحص الجملة.');
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#111827]">مختبر تكوين الجمل ({langLabel})</h1>
        <p className="text-sm text-[#4B5563]">
          اكتب أي جملة ب{langLabel} وسيصححها المعلم الذكي مع ملاحظات القواعد، ترتيب الكلمات، البديل الأكثر طبيعية، والنطق الصحيح.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <form
            onSubmit={handleCheck}
            className="rounded-2xl bg-white border border-[#E4E7EC] p-6 space-y-4"
          >
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#374151]">
                كلمة تريد استخدامها في الجملة (اختياري)
              </span>
              <input
                dir="ltr"
                type="text"
                value={targetWord}
                onChange={(e) => setTargetWord(e.target.value)}
                placeholder={langMeta.targetWordPlaceholder}
                className="w-full min-h-[44px] rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] px-4 font-latin text-sm text-[#111827] placeholder:text-[#9CA3AF]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#374151]">اكتب جملتك ب{langLabel}</span>
              <textarea
                dir="ltr"
                rows={4}
                value={sentence}
                onChange={(e) => setSentence(e.target.value)}
                placeholder={langMeta.sentencePlaceholder}
                className="w-full rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-4 font-latin text-base text-[#111827] placeholder:text-[#9CA3AF]"
              />
            </label>

            {errorMsg && (
              <div className="flex items-center gap-2 text-xs text-[#BE123C]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isChecking || !sentence.trim()}
              className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D9488] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {isChecking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{isChecking ? 'جاري التحليل...' : 'فحص الجملة وإعطاء الملاحظات'}</span>
            </button>
          </form>

          {result && (
            <div
              className={`rounded-2xl border p-6 space-y-4 ${
                result.isCorrect
                  ? 'bg-[#F0FDFA] border-[#99F6E4]'
                  : 'bg-[#FFFBEB] border-[#FDE68A]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {result.isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-[#0F766E]" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-[#B45309]" />
                  )}
                  <span
                    className={`text-sm font-bold ${
                      result.isCorrect ? 'text-[#0F766E]' : 'text-[#92400E]'
                    }`}
                  >
                    {result.summaryAr}
                  </span>
                </div>
                <span className="font-ipa text-base font-bold tabular-nums text-[#111827]">
                  {result.score}/100
                </span>
              </div>

              <div className="rounded-xl bg-white/85 border border-[#E4E7EC] p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#6B7280]">الصياغة المصححة:</span>
                  <button
                    type="button"
                    onClick={() => speakText(result.correctedSentence, { lang: language })}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>اسمعها</span>
                  </button>
                </div>
                <p dir="ltr" className="font-latin text-base font-bold text-[#111827]">
                  {result.correctedSentence}
                </p>
                {result.naturalAlternative && (
                  <p className="text-xs text-[#4B5563]">
                    بديل طبيعي:{' '}
                    <strong dir="ltr" className="font-latin text-[#111827]">
                      {result.naturalAlternative}
                    </strong>
                  </p>
                )}
              </div>

              {result.grammarPointsAr.length > 0 && (
                <ul className="space-y-1.5 text-sm text-[#374151] list-disc list-inside leading-relaxed">
                  {result.grammarPointsAr.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              )}

              <div className="space-y-1 text-xs text-[#4B5563] pt-2 border-t border-black/10">
                <p><strong>ترتيب الجملة:</strong> {result.wordOrderNoteAr}</p>
                <p><strong>ملاحظة النطق:</strong> {result.pronunciationHintAr}</p>
              </div>
            </div>
          )}
        </div>

        {/* Grammar Cheat Sheet & Mic Image */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl overflow-hidden border border-[#E4E7EC] h-44 bg-[#DCE5E4]">
            <img
              src="/src/assets/images/voice_practice_studio_1798310034479.jpg"
              alt="تدريب نطق وتكوين جمل إنجليزية"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#111827]">قواعد ذهبية لتكوين الجملة</h2>
              {(language === 'fr' || language === 'es') && onOpenLetters && (
                <button
                  type="button"
                  onClick={onOpenLetters}
                  className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer whitespace-nowrap"
                >
                  جدول الحروف والنطق
                </button>
              )}
            </div>
            <div className="divide-y divide-[#F1F5F9]">
              {rules.map((rule) => (
                <div key={rule.title} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <p className="text-sm font-bold text-[#111827]">{rule.title}</p>
                  <p dir="ltr" className="font-ipa text-xs text-[#0F766E] text-right">
                    {rule.pattern}
                  </p>
                  <p className="text-xs text-[#4B5563] leading-relaxed">{rule.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* History */}
      {history.length > 0 && (
        <section className="rounded-2xl bg-white border border-[#E4E7EC] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#F1F5F9]">
            <h2 className="text-base font-bold text-[#111827]">آخر الجمل التي فحصتها</h2>
          </div>
          <div className="divide-y divide-[#F1F5F9]">
            {history.slice(0, 8).map((item) => (
              <div key={item.id} className="px-6 py-4 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p dir="ltr" className="font-latin text-sm font-bold text-[#111827]">
                    {item.correctedSentence || item.userSentence}
                  </p>
                  <span
                    className={`text-xs font-semibold shrink-0 ${
                      item.isCorrect ? 'text-[#0F766E]' : 'text-[#B45309]'
                    }`}
                  >
                    {item.isCorrect ? 'صحيحة' : 'تحتاج تعديل'}
                  </span>
                </div>
                <p className="text-xs text-[#6B7280] leading-relaxed">{item.noteAr}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
