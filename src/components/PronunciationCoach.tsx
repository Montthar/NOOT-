import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  Mic,
  Play,
  Radio,
  RotateCcw,
  Square,
  Turtle,
  Volume2,
} from 'lucide-react';
import {
  blobToBase64,
  createSpeechRecognizer,
  evaluateTranscriptLocally,
  getPreferredRecorderMimeType,
  isSpeechRecognitionSupported,
  speakText,
  stopSpeaking,
} from '../lib/audio';
import { getLangMeta } from '../lib/lang';
import type { LearningLanguage, PronunciationFeedback } from '../types';

interface PronunciationCoachProps {
  targetText: string;
  language?: LearningLanguage;
  ipa?: string;
  arabicPronunciation?: string;
  compact?: boolean;
  onResult?: (feedback: PronunciationFeedback) => void;
}

export const PronunciationCoach: React.FC<PronunciationCoachProps> = ({
  targetText,
  language = 'en',
  ipa,
  arabicPronunciation,
  compact = false,
  onResult,
}) => {
  const [isPlayingNormal, setIsPlayingNormal] = useState(false);
  const [isPlayingSlow, setIsPlayingSlow] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isLiveListening, setIsLiveListening] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<PronunciationFeedback | null>(null);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [isPlayingSelf, setIsPlayingSelf] = useState(false);
  const [canUseLiveSpeech, setCanUseLiveSpeech] = useState(false);
  const [micBlockedByFrame, setMicBlockedByFrame] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const secondsRef = useRef(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const recognizerRef = useRef<ReturnType<typeof createSpeechRecognizer>>(null);
  const recordedUrlRef = useRef<string | null>(null);
  const selfAudioRef = useRef<HTMLAudioElement | null>(null);
  const lastTranscriptRef = useRef('');

  useEffect(() => {
    setCanUseLiveSpeech(isSpeechRecognitionSupported());
  }, []);

  const cleanupRecordingResources = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setAudioLevel(0);
  };

  const cleanupSelfAudio = () => {
    if (selfAudioRef.current) {
      selfAudioRef.current.pause();
      selfAudioRef.current = null;
    }
    if (recordedUrlRef.current) {
      URL.revokeObjectURL(recordedUrlRef.current);
      recordedUrlRef.current = null;
    }
    setRecordedAudioUrl(null);
    setIsPlayingSelf(false);
  };

  useEffect(() => {
    setFeedback(null);
    setErrorMsg(null);
    setNoticeMsg(null);
    setLiveTranscript('');
    cleanupSelfAudio();
    if (recognizerRef.current) {
      try {
        recognizerRef.current.abort();
      } catch {
        // ignore
      }
      recognizerRef.current = null;
    }
    setIsLiveListening(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetText, language]);

  useEffect(() => {
    return () => {
      cleanupRecordingResources();
      cleanupSelfAudio();
      if (recognizerRef.current) {
        try {
          recognizerRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSpeak = async (slow: boolean) => {
    setErrorMsg(null);
    setNoticeMsg(null);
    if (slow) setIsPlayingSlow(true);
    else setIsPlayingNormal(true);
    try {
      const res = await speakText(targetText, { slow, lang: language });
      if (!res.played) {
        setErrorMsg('تعذّر تشغيل الصوت في هذا المتصفح. ارفع مستوى الصوت أو جرّب متصفح Chrome.');
      }
    } finally {
      if (slow) setIsPlayingSlow(false);
      else setIsPlayingNormal(false);
    }
  };

  const handlePlayMyRecording = () => {
    if (!recordedAudioUrl) return;
    stopSpeaking();
    if (selfAudioRef.current) {
      selfAudioRef.current.pause();
      selfAudioRef.current = null;
    }
    const audio = new Audio(recordedAudioUrl);
    selfAudioRef.current = audio;
    setIsPlayingSelf(true);
    audio.onended = () => setIsPlayingSelf(false);
    audio.onerror = () => {
      setIsPlayingSelf(false);
      setErrorMsg('تعذّر تشغيل التسجيل المحفوظ.');
    };
    audio.play().catch(() => {
      setIsPlayingSelf(false);
      setErrorMsg('تعذّر تشغيل التسجيل المحفوظ.');
    });
  };

  const isEmbeddedFrame = () => {
    try {
      return typeof window !== 'undefined' && window.self !== window.top;
    } catch {
      return true;
    }
  };

  const formatMicError = async (err: unknown): Promise<{ message: string; frameBlocked: boolean }> => {
    const e = err as { name?: string; message?: string };
    const name = e?.name || '';
    const msg = (e?.message || '').toLowerCase();
    const inFrame = isEmbeddedFrame();

    // Check browser permission state so we can give an accurate answer when user ALREADY granted permission
    let permState: PermissionState | 'unknown' = 'unknown';
    try {
      if (navigator.permissions?.query) {
        const res = await navigator.permissions.query({ name: 'microphone' as PermissionName });
        permState = res.state;
      }
    } catch {
      permState = 'unknown';
    }

    if (msg.includes('permissions policy') || msg.includes('feature policy') || (inFrame && name === 'NotAllowedError')) {
      return {
        message:
          'نافذة المعاينة المدمجة هي التي تمنع الميكروفون حتى لو كنت قد أعطيت الإذن. افتح رابط التطبيق مباشرة في متصفح Chrome خارج هذه النافذة ليعمل التسجيل فوراً.',
        frameBlocked: true,
      };
    }

    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      if (permState === 'granted') {
        return {
          message:
            'إذن الميكروفون مفعّل، لكن النظام أو المتصفح الداخلي يحجب الوصول. تأكد من فتح الرابط في تطبيق Google Chrome نفسه (وليس داخل متصفح تطبيق آخر) ومن تفعيل إذن الميكروفون لـ Chrome في إعدادات الهاتف.',
          frameBlocked: inFrame,
        };
      }
      return {
        message:
          'المتصفح يرفض الوصول للميكروفون. على أندرويد: افتح إعدادات الهاتف ← التطبيقات ← Chrome ← الأذونات ← الميكروفون واختر «سماح»، ثم اضغط القفل بجانب الرابط واسمح بالميكروفون.',
        frameBlocked: inFrame,
      };
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return {
        message: 'لم يتم العثور على ميكروفون متاح في هذا الجهاز.',
        frameBlocked: false,
      };
    }
    if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError') {
      return {
        message:
          'الميكروفون مشغول أو محجوز من تطبيق آخر (مكالمة، مسجل صوت، أو سماعة بلوتوث). أغلق التطبيقات الأخرى ثم أعد المحاولة.',
        frameBlocked: false,
      };
    }
    if (name === 'SecurityError') {
      return {
        message: 'يتطلب الميكروفون فتح التطبيق عبر رابط HTTPS آمن أو في متصفح Chrome مباشرة.',
        frameBlocked: true,
      };
    }
    if (name === 'NotSupportedError') {
      return {
        message: 'هذا المتصفح لا يدعم صيغة التسجيل الصوتي المطلوبة. جرّب زر «استماع مباشر» أو افتح التطبيق في Chrome.',
        frameBlocked: false,
      };
    }
    return {
      message: `تعذّر فتح الميكروفون${name ? ` (${name})` : ''}. افتح التطبيق في Google Chrome وتأكد من عدم استخدام الميكروفون من تطبيق آخر.`,
      frameBlocked: inFrame,
    };
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // ignore
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        cleanupRecordingResources();
      }
    } else {
      cleanupRecordingResources();
    }
    setIsRecording(false);
  };

  const startLiveSpeechRecognition = () => {
    setErrorMsg(null);
    setNoticeMsg(null);
    setFeedback(null);
    stopSpeaking();

    if (isLiveListening && recognizerRef.current) {
      try {
        recognizerRef.current.stop();
      } catch {
        // ignore
      }
      setIsLiveListening(false);
      return;
    }

    const rec = createSpeechRecognizer(language);
    if (!rec) {
      setErrorMsg('الاستماع المباشر غير مدعوم في هذا المتصفح. جرّب متصفح Chrome أو استخدم زر «سجّل وانطق».');
      return;
    }

    lastTranscriptRef.current = '';
    setLiveTranscript('');
    setIsLiveListening(true);

    rec.onresult = (event) => {
      let combined = '';
      for (let i = 0; i < event.results.length; i++) {
        const chunk = event.results[i]?.[0]?.transcript || '';
        combined += (combined ? ' ' : '') + chunk;
      }
      const clean = combined.trim();
      lastTranscriptRef.current = clean;
      setLiveTranscript(clean);
    };

    rec.onerror = (event) => {
      setIsLiveListening(false);
      recognizerRef.current = null;
      const code = event?.error || '';
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        const inFrame = isEmbeddedFrame();
        setMicBlockedByFrame(inFrame);
        setErrorMsg(
          inFrame
            ? 'نافذة المعاينة المدمجة تمنع الميكروفون حتى مع منح الإذن. افتح التطبيق في متصفح Chrome خارج هذه النافذة ليعمل الاستماع المباشر.'
            : 'المتصفح يمنع الميكروفون عن الاستماع المباشر. تأكد من فتح الرابط في Chrome نفسه وتفعيل إذن الميكروفون من إعدادات الهاتف.'
        );
      } else if (code === 'no-speech') {
        setErrorMsg('لم أسمع أي صوت. اقترب من الميكروفون وانطق الكلمة بوضوح.');
      } else if (code === 'network') {
        setErrorMsg('الاستماع المباشر يحتاج اتصالاً بالإنترنت في هذا المتصفح.');
      } else if (code !== 'aborted') {
        setErrorMsg('توقف الاستماع المباشر مؤقتاً. اضغط مرة أخرى للمحاولة.');
      }
    };

    rec.onend = () => {
      setIsLiveListening(false);
      recognizerRef.current = null;
      const heard = lastTranscriptRef.current.trim();
      if (heard) {
        const localEval = evaluateTranscriptLocally(targetText, heard, language);
        setFeedback(localEval);
        onResult?.(localEval);
      }
    };

    recognizerRef.current = rec;
    try {
      rec.start();
    } catch {
      setIsLiveListening(false);
      setErrorMsg('تعذّر بدء الاستماع المباشر الآن. جرّب زر التسجيل.');
    }
  };

  const evaluateAudioBlob = async (blob: Blob, mimeType: string) => {
    setIsChecking(true);
    setErrorMsg(null);
    setNoticeMsg(null);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setIsChecking(false);
      setNoticeMsg('تم حفظ تسجيلك وتستطيع سماعه الآن، لكن التقييم الذكي يحتاج إنترنت.');
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 14000);
    try {
      const audioBase64 = await blobToBase64(blob);
      const res = await fetch('/api/pronunciation/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetText,
          audioBase64,
          mimeType,
          lang: language,
        }),
        signal: controller.signal,
      });

      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        if (canUseLiveSpeech) {
          setNoticeMsg('خدمة فحص التسجيل السحابية غير متاحة حالياً — تم حفظ تسجيلك، واضغط «استماع مباشر» لفحص نطقك فوراً!');
        } else {
          setErrorMsg('خدمة فحص النطق غير متاحة حالياً، لكن يمكنك سماع تسجيلك ومقارنته بالنطق الصحيح.');
        }
        return;
      }

      const data = await res.json();
      const result = data as PronunciationFeedback;
      setFeedback(result);
      onResult?.(result);
    } catch {
      if (canUseLiveSpeech) {
        setNoticeMsg('تعذّر الوصول لخدمة الفحص السحابية — اضغط «استماع مباشر» لتقييم نطقك مباشرة داخل المتصفح.');
      } else {
        setErrorMsg('تعذّر إرسال التسجيل للخادم. يمكنك سماع تسجيلك ومقارنته بالصوت الأصلي.');
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsChecking(false);
    }
  };

  const acquireMicStream = async (): Promise<MediaStream> => {
    try {
      return await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
    } catch (firstErr) {
      const name = (firstErr as { name?: string })?.name || '';
      if (
        name === 'OverconstrainedError' ||
        name === 'NotReadableError' ||
        name === 'TypeError' ||
        name === 'AbortError'
      ) {
        return await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      throw firstErr;
    }
  };

  const createSafeRecorder = (stream: MediaStream): { recorder: MediaRecorder; mimeType: string } => {
    const preferredMime = getPreferredRecorderMimeType();
    if (preferredMime) {
      try {
        const rec = new MediaRecorder(stream, { mimeType: preferredMime });
        return { recorder: rec, mimeType: rec.mimeType || preferredMime };
      } catch {
        // Fall back to default MediaRecorder options below
      }
    }
    const rec = new MediaRecorder(stream);
    return { recorder: rec, mimeType: rec.mimeType || 'audio/webm' };
  };

  const startRecording = async () => {
    setErrorMsg(null);
    setNoticeMsg(null);
    setMicBlockedByFrame(false);
    setFeedback(null);
    stopSpeaking();
    cleanupRecordingResources();

    if (isLiveListening && recognizerRef.current) {
      try {
        recognizerRef.current.abort();
      } catch {
        // ignore
      }
      setIsLiveListening(false);
    }

    if (typeof window !== 'undefined' && !window.isSecureContext) {
      setErrorMsg('الميكروفون لا يعمل إلا على رابط HTTPS آمن. افتح التطبيق عبر الرابط الآمن في Chrome.');
      setMicBlockedByFrame(true);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      if (canUseLiveSpeech) {
        startLiveSpeechRecognition();
        return;
      }
      setErrorMsg('هذا المتصفح لا يوفّر واجهة الميكروفون. افتح التطبيق مباشرة في متصفح Google Chrome أو Safari حديث.');
      setMicBlockedByFrame(isEmbeddedFrame());
      return;
    }

    if (typeof MediaRecorder === 'undefined') {
      if (canUseLiveSpeech) {
        startLiveSpeechRecognition();
        return;
      }
      setErrorMsg('تسجيل الصوت غير مدعوم في هذا المتصفح. افتح التطبيق عبر متصفح Chrome أو Safari حديث.');
      return;
    }

    cleanupSelfAudio();

    try {
      const stream = await acquireMicStream();
      streamRef.current = stream;
      chunksRef.current = [];

      // Live audio level meter so user sees the mic is genuinely listening!
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          if (ctx.state === 'suspended') {
            ctx.resume().catch(() => undefined);
          }
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          audioCtxRef.current = ctx;
          const dataArr = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            analyser.getByteFrequencyData(dataArr);
            let sum = 0;
            for (let i = 0; i < dataArr.length; i++) sum += dataArr[i];
            const avg = sum / dataArr.length;
            setAudioLevel(Math.min(100, Math.round(avg * 2.2)));
            rafRef.current = window.requestAnimationFrame(tick);
          };
          tick();
        }
      } catch {
        // Visual meter is optional; recording still runs normally.
      }

      const { recorder, mimeType: chosenMime } = createSafeRecorder(stream);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        cleanupRecordingResources();
        const mimeType = recorder.mimeType || chosenMime || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (blob.size < 250) {
          setErrorMsg('لم يتم التقاط صوت كافٍ. انتظر ثانية واحدة أثناء النطق ثم أوقف التسجيل.');
          return;
        }
        const url = URL.createObjectURL(blob);
        recordedUrlRef.current = url;
        setRecordedAudioUrl(url);
        await evaluateAudioBlob(blob, mimeType);
      };

      recorderRef.current = recorder;
      try {
        recorder.start(250);
      } catch {
        recorder.start();
      }
      setIsRecording(true);
      secondsRef.current = 0;
      setRecordSeconds(0);
      timerRef.current = window.setInterval(() => {
        secondsRef.current += 1;
        setRecordSeconds(secondsRef.current);
        if (secondsRef.current >= 10) {
          stopRecording();
        }
      }, 1000);
    } catch (err) {
      cleanupRecordingResources();
      const formatted = await formatMicError(err);
      setErrorMsg(formatted.message);
      setMicBlockedByFrame(formatted.frameBlocked);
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
          disabled={isPlayingNormal || isRecording || isLiveListening}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#E4E7EC] text-sm font-medium text-[#111827] hover:border-[#0F766E] hover:text-[#0F766E] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {isPlayingNormal ? <Loader2 className="w-4 h-4 animate-spin" /> : <Volume2 className="w-4 h-4" />}
          <span>اسمع النطق</span>
        </button>

        <button
          type="button"
          onClick={() => handleSpeak(true)}
          disabled={isPlayingSlow || isRecording || isLiveListening}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#E4E7EC] text-sm font-medium text-[#4B5563] hover:border-[#0F766E] hover:text-[#0F766E] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {isPlayingSlow ? <Loader2 className="w-4 h-4 animate-spin" /> : <Turtle className="w-4 h-4" />}
          <span>ببطء</span>
        </button>

        {!isRecording ? (
          <button
            type="button"
            onClick={startRecording}
            disabled={isChecking || isLiveListening}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D9488] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isChecking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mic className="w-4 h-4" />}
            <span>{isChecking ? 'جاري فحص نطقك...' : 'سجّل وانطق'}</span>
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

        {canUseLiveSpeech && !isRecording && (
          <button
            type="button"
            onClick={startLiveSpeechRecognition}
            disabled={isChecking}
            className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isLiveListening
                ? 'bg-[#FFF1F2] border-[#BE123C] text-[#BE123C]'
                : 'bg-white border-[#E4E7EC] text-[#0F766E] hover:border-[#0F766E]'
            }`}
          >
            <Radio className={`w-4 h-4 ${isLiveListening ? 'animate-pulse' : ''}`} />
            <span>{isLiveListening ? 'إيقاف الاستماع' : 'استماع مباشر'}</span>
          </button>
        )}

        {recordedAudioUrl && !isRecording && (
          <button
            type="button"
            onClick={handlePlayMyRecording}
            disabled={isPlayingSelf}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E4E7EC] text-xs font-semibold text-[#374151] hover:border-[#0F766E] hover:text-[#0F766E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{isPlayingSelf ? 'يعمل...' : 'اسمع تسجيلي'}</span>
          </button>
        )}
      </div>

      {/* Live Recording Volume Meter */}
      {isRecording && (
        <div className="rounded-xl bg-white border border-[#FECDD3] px-4 py-3 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#BE123C]">
            <span>الميكروفون يستمع الآن — انطق بوضوح</span>
            <span className="tabular-nums font-ipa">{recordSeconds}s / 10s</span>
          </div>
          <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#BE123C] transition-all duration-100"
              style={{ width: `${Math.max(6, audioLevel)}%` }}
            />
          </div>
        </div>
      )}

      {/* Live SpeechRecognition Preview */}
      {isLiveListening && (
        <div className="rounded-xl bg-white border border-[#99F6E4] px-4 py-3 space-y-1">
          <p className="text-xs font-semibold text-[#0F766E]">
            جاري الاستماع المباشر ({getLangMeta(language).labelAr}) — تكلّم الآن...
          </p>
          {liveTranscript && (
            <p dir="ltr" className="font-latin text-sm font-bold text-[#111827]">
              {liveTranscript}
            </p>
          )}
        </div>
      )}

      {noticeMsg && (
        <div className="flex items-start gap-2 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] px-3.5 py-2.5 text-xs text-[#92400E]">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{noticeMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl bg-[#FFF1F2] border border-[#FECDD3] px-3.5 py-3 text-sm text-[#9F1239] space-y-2.5">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span className="leading-relaxed text-xs sm:text-sm">{errorMsg}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 pr-6">
            {micBlockedByFrame && typeof window !== 'undefined' && (
              <a
                href={window.location.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-lg bg-[#9F1239] text-white text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>افتح في نافذة جديدة</span>
              </a>
            )}
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-lg bg-white border border-[#FECDD3] text-[#9F1239] text-xs font-semibold hover:bg-[#FFE4E6] cursor-pointer whitespace-nowrap"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedUrl ? 'تم نسخ الرابط!' : 'انسخ الرابط لفتحه في Chrome'}</span>
            </button>
            {canUseLiveSpeech && !micBlockedByFrame && (
              <button
                type="button"
                onClick={startLiveSpeechRecognition}
                className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-lg bg-white border border-[#FECDD3] text-[#9F1239] text-xs font-semibold hover:bg-[#FFE4E6] cursor-pointer whitespace-nowrap"
              >
                <Radio className="w-3.5 h-3.5" />
                <span>جرّب الاستماع المباشر</span>
              </button>
            )}
          </div>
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

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={startRecording}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>أعد التسجيل لتحسين درجتك</span>
            </button>
            {canUseLiveSpeech && (
              <button
                type="button"
                onClick={startLiveSpeechRecognition}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] hover:text-[#0F766E] cursor-pointer"
              >
                <Radio className="w-3.5 h-3.5" />
                <span>فحص بالاستماع المباشر</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
