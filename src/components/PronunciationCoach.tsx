import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Mic,
  RotateCcw,
  Square,
  Volume2,
  AlertCircle,
  Loader2,
  Turtle,
} from 'lucide-react';
import { blobToBase64, getPreferredRecorderMimeType, speakEnglish } from '../lib/audio';
import type { PronunciationFeedback } from '../types';

interface PronunciationCoachProps {
  targetText: string;
  ipa?: string;
  arabicPronunciation?: string;
  compact?: boolean;
  onResult?: (feedback: PronunciationFeedback) => void;
}

export const PronunciationCoach: React.FC<PronunciationCoachProps> = ({
  targetText,
  ipa,
  arabicPronunciation,
  compact = false,
  onResult,
}) => {
  const [isPlayingNormal, setIsPlayingNormal] = useState(false);
  const [isPlayingSlow, setIsPlayingSlow] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<PronunciationFeedback | null>(null);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setFeedback(null);
    setErrorMsg(null);
  }, [targetText]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const handleSpeak = async (slow: boolean) => {
    setErrorMsg(null);
    if (slow) setIsPlayingSlow(true);
    else setIsPlayingNormal(true);
    try {
      await speakEnglish(targetText, { slow });
    } finally {
      if (slow) setIsPlayingSlow(false);
      else setIsPlayingNormal(false);
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const startRecording = async () => {
    setErrorMsg(null);
    setFeedback(null);

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setErrorMsg('المتصفح الحالي لا يدعم تسجيل الصوت عبر الميكروفون.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const preferredMime = getPreferredRecorderMimeType();
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;

        const mimeType = recorder.mimeType || preferredMime || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (blob.size < 400) {
          setErrorMsg('لم يتم التقاط صوت واضح. تحدّث بصوت مسموع ثم أعد المحاولة.');
          return;
        }
        await evaluateAudioBlob(blob, mimeType);
      };

      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((prev) => {
          if (prev >= 9) {
            stopRecording();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      setErrorMsg('يرجى السماح بصلاحية الميكروفون لتقييم نطقك.');
    }
  };

  const evaluateAudioBlob = async (blob: Blob, mimeType: string) => {
    setIsChecking(true);
    setErrorMsg(null);
    try {
      const audioBase64 = await blobToBase64(blob);
      const res = await fetch('/api/pronunciation/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetText,
          audioBase64,
          mimeType,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || 'تعذر تقييم التسجيل الصوتي الآن.');
        return;
      }
      const result = data as PronunciationFeedback;
      setFeedback(result);
      onResult?.(result);
    } catch {
      setErrorMsg('تحقق من اتصالك بالإنترنت لتقييم النطق.');
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className={compact ? 'space-y-3' : 'rounded-2xl bg-[#F7F8FA] border border-[#E4E7EC] p-4 sm:p-5 space-y-4'}>
      {(ipa || arabicPronunciation) && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          {arabicPronunciation && (
            <span className="font-semibold text-[#0F766E]">النطق بالعربية: {arabicPronunciation}</span>
          )}
          {ipa && arabicPronunciation && <span className="text-[#9CA3AF]" aria-hidden="true">·</span>}
          {ipa && (
            <span dir="ltr" className="font-ipa text-[#4B5563]">
              {ipa}
            </span>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => handleSpeak(false)}
          disabled={isPlayingNormal || isRecording}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#E4E7EC] text-sm font-medium text-[#111827] hover:border-[#0F766E] hover:text-[#0F766E] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {isPlayingNormal ? <Loader2 className="w-4 h-4 animate-spin" /> : <Volume2 className="w-4 h-4" />}
          <span>اسمع النطق</span>
        </button>

        <button
          type="button"
          onClick={() => handleSpeak(true)}
          disabled={isPlayingSlow || isRecording}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#E4E7EC] text-sm font-medium text-[#4B5563] hover:border-[#0F766E] hover:text-[#0F766E] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {isPlayingSlow ? <Loader2 className="w-4 h-4 animate-spin" /> : <Turtle className="w-4 h-4" />}
          <span>ببطء</span>
        </button>

        {!isRecording ? (
          <button
            type="button"
            onClick={startRecording}
            disabled={isChecking}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D9488] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isChecking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mic className="w-4 h-4" />}
            <span>{isChecking ? 'جاري فحص نطقك...' : 'الفظها وافحصني'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-[#BE123C] text-sm font-semibold text-white hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            <span className="tabular-nums">إيقاف التسجيل ({recordSeconds}ث)</span>
          </button>
        )}
      </div>

      {isRecording && (
        <p className="text-xs text-[#BE123C] font-medium">
          انطق الكلمة الآن بوضوح ثم اضغط «إيقاف التسجيل» لتقييم لفظك مباشرة.
        </p>
      )}

      {errorMsg && (
        <div className="flex items-start gap-2 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] px-3.5 py-2.5 text-sm text-[#9F1239]">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {feedback && (
        <div
          className={`rounded-xl border p-4 space-y-2.5 ${
            feedback.isCorrect
              ? 'bg-[#F0FDFA] border-[#99F6E4]'
              : 'bg-[#FFFBEB] border-[#FDE68A]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {feedback.isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-[#0F766E] shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-[#B45309] shrink-0" />
              )}
              <span
                className={`text-sm font-bold ${
                  feedback.isCorrect ? 'text-[#0F766E]' : 'text-[#92400E]'
                }`}
              >
                {feedback.isCorrect ? 'صحيح — لفظ واضح وممتاز' : 'قريب — يحتاج تحسيناً بسيطاً'}
              </span>
            </div>
            <span
              className={`font-ipa text-base font-bold tabular-nums ${
                feedback.isCorrect ? 'text-[#0F766E]' : 'text-[#B45309]'
              }`}
            >
              {feedback.score}/100
            </span>
          </div>

          <p className="text-sm text-[#1F2937] leading-relaxed">{feedback.feedbackAr}</p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4B5563] pt-1">
            {feedback.heardText && (
              <span>
                سمعتُك تقول:{' '}
                <strong dir="ltr" className="font-latin text-[#111827]">
                  {feedback.heardText}
                </strong>
              </span>
            )}
            {feedback.syllableBreakdown && (
              <span>
                تقطيع المقاطع:{' '}
                <strong dir="ltr" className="font-ipa text-[#111827]">
                  {feedback.syllableBreakdown}
                </strong>
              </span>
            )}
          </div>

          {feedback.stressTipAr && (
            <p className="text-xs text-[#374151]">التشديد الصوتي: {feedback.stressTipAr}</p>
          )}

          {feedback.tipsAr.length > 0 && (
            <ul className="space-y-1 pt-1 text-xs text-[#374151] list-disc list-inside">
              {feedback.tipsAr.map((tip, idx) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={startRecording}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:underline pt-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>أعد المحاولة لتحسين درجتك</span>
          </button>
        </div>
      )}
    </div>
  );
};
