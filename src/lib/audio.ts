// Client-side TTS playback (Blob URL + cached WAV + reliable browser fallback),
// Microphone recording utilities, and live SpeechRecognition pronunciation scoring.

import type { LearningLanguage, PronunciationFeedback } from '../types';
import { getLangMeta, normalizeLang } from './lang';
import { loadPreferences } from './preferences';

const ttsCache = new Map<string, string>();
let activeAudioEl: HTMLAudioElement | null = null;

function bcp47For(lang: LearningLanguage): string {
  return getLangMeta(lang).bcp47;
}

// Preload browser speechSynthesis voices early so Android/Safari have voices ready on first tap.
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}

export function stopSpeaking() {
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore
    }
  }
}

function base64ToBlobUrl(base64: string, mimeType: string): string | null {
  try {
    const clean = base64.includes(',') ? base64.split(',')[1] : base64;
    const binStr = atob(clean);
    const len = binStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binStr.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

export async function speakText(
  text: string,
  options: { slow?: boolean; lang?: LearningLanguage } = {}
): Promise<{ played: boolean; usedFallback: boolean }> {
  const clean = text.trim();
  if (!clean) return { played: false, usedFallback: false };

  const prefs = loadPreferences();
  const lang: LearningLanguage = normalizeLang(options.lang);
  const slow = options.slow !== undefined ? Boolean(options.slow) : prefs.defaultSlowAudio;
  const rate = slow ? Math.min(0.7, prefs.speechRate) : prefs.speechRate;
  stopSpeaking();

  const key = `${lang}:${slow ? 'slow' : 'normal'}:${clean.toLowerCase()}`;
  const cachedBlobUrl = ttsCache.get(key);
  if (cachedBlobUrl) {
    const ok = await playAudioUrl(cachedBlobUrl);
    if (ok) return { played: true, usedFallback: false };
    ttsCache.delete(key);
  }

  // Try server-side Gemini TTS when online, with a short timeout so UI never hangs.
  if (typeof navigator !== 'undefined' && navigator.onLine) {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 4500);
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, slow, lang }),
        signal: controller.signal,
      });
      if (res.ok) {
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
          if (data.audioBase64) {
            const url = base64ToBlobUrl(data.audioBase64, data.mimeType || 'audio/wav');
            if (url) {
              ttsCache.set(key, url);
              const ok = await playAudioUrl(url);
              if (ok) return { played: true, usedFallback: false };
            }
          }
        }
      }
    } catch {
      // Fall through cleanly to browser speechSynthesis
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  // Reliable browser speech synthesis fallback (works offline & on static hosting)
  const fallbackOk = await speakWithBrowserFallback(clean, rate, lang);
  return { played: fallbackOk, usedFallback: true };
}

// Keep backward-compatible helper name for existing callers
export async function speakEnglish(
  text: string,
  options: { slow?: boolean; lang?: LearningLanguage } = {}
): Promise<{ usedFallback: boolean; played: boolean }> {
  return speakText(text, options);
}

function playAudioUrl(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };

    try {
      const audio = new Audio(src);
      audio.preload = 'auto';
      activeAudioEl = audio;

      const safetyTimer = window.setTimeout(() => {
        if (activeAudioEl === audio && !audio.paused && audio.currentTime > 0) {
          return;
        }
        finish(false);
      }, 6000);

      audio.onended = () => {
        window.clearTimeout(safetyTimer);
        if (activeAudioEl === audio) activeAudioEl = null;
        finish(true);
      };
      audio.onerror = () => {
        window.clearTimeout(safetyTimer);
        if (activeAudioEl === audio) activeAudioEl = null;
        finish(false);
      };

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.catch(() => {
          window.clearTimeout(safetyTimer);
          if (activeAudioEl === audio) activeAudioEl = null;
          finish(false);
        });
      }
    } catch {
      finish(false);
    }
  });
}

function pickBestVoice(lang: LearningLanguage): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (voices.length === 0) return null;

  const prefix = lang === 'fr' ? 'fr' : lang === 'es' ? 'es' : 'en';
  const preferred =
    lang === 'fr'
      ? ['fr-fr', 'fr-ca', 'fr-be', 'fr']
      : lang === 'es'
      ? ['es-es', 'es-mx', 'es-us', 'es']
      : ['en-us', 'en-gb', 'en'];

  for (const tag of preferred) {
    const exact = voices.find((v) => v.lang.toLowerCase() === tag);
    if (exact) return exact;
  }
  return voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) || null;
}

function speakWithBrowserFallback(
  text: string,
  rate: number,
  lang: LearningLanguage
): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve(false);
      return;
    }

    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      const voice = pickBestVoice(lang);
      if (voice) utterance.voice = voice;
      utterance.lang = voice?.lang || bcp47For(lang);
      utterance.rate = Math.max(0.5, Math.min(1.3, rate));
      utterance.pitch = 1;
      utterance.volume = 1;

      const safety = window.setTimeout(() => finish(true), 8000);
      utterance.onend = () => {
        window.clearTimeout(safety);
        finish(true);
      };
      utterance.onerror = () => {
        window.clearTimeout(safety);
        finish(false);
      };

      // Small delay prevents Chrome Android from canceling the utterance just queued.
      window.setTimeout(() => {
        try {
          window.speechSynthesis.speak(utterance);
        } catch {
          window.clearTimeout(safety);
          finish(false);
        }
      }, 35);
    } catch {
      finish(false);
    }
  });
}

export async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('تعذر قراءة التسجيل الصوتي.'));
        return;
      }
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('تعذر قراءة التسجيل الصوتي.'));
    reader.readAsDataURL(blob);
  });
}

export function getPreferredRecorderMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const mime of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(mime)) {
        return mime;
      }
    } catch {
      // ignore
    }
  }
  return '';
}

// ---- Browser SpeechRecognition types & helpers (fallback when offline / static host) ----

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: { transcript: string; confidence?: number };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return Boolean(getSpeechRecognitionCtor());
}

export function createSpeechRecognizer(lang: LearningLanguage): SpeechRecognitionLike | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = bcp47For(lang);
  rec.continuous = false;
  rec.interimResults = true;
  rec.maxAlternatives = 3;
  return rec;
}

function normalizeTextForCompare(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export function evaluateTranscriptLocally(
  targetText: string,
  heardText: string,
  lang: LearningLanguage
): PronunciationFeedback {
  const normTarget = normalizeTextForCompare(targetText);
  const normHeard = normalizeTextForCompare(heardText);

  if (!normHeard) {
    return {
      score: 0,
      isCorrect: false,
      heardText: '',
      syllableBreakdown: targetText,
      stressTipAr: 'حاول الاقتراب من الميكروفون والنطق بصوت أوضح.',
      feedbackAr: 'لم يتم سماع كلمة واضحة. اضغط مرة أخرى وانطق بهدوء وبصوت مسموع.',
      tipsAr: [
        'تأكد من السماح للمتصفح باستخدام الميكروفون.',
        'انطق الكلمة بعد سماعها ببطء مرتين.',
      ],
    };
  }

  const dist = levenshtein(normTarget, normHeard);
  const maxLen = Math.max(normTarget.length, normHeard.length, 1);
  const charSim = Math.max(0, 1 - dist / maxLen);

  const targetWords = normTarget.split(' ').filter(Boolean);
  const heardWords = new Set(normHeard.split(' ').filter(Boolean));
  const overlap =
    targetWords.length > 0
      ? targetWords.filter((w) => heardWords.has(w)).length / targetWords.length
      : 0;

  let score = Math.round(Math.min(1, charSim * 0.65 + overlap * 0.35) * 100);
  if (normTarget === normHeard) score = 100;
  const isCorrect = score >= 75;

  const tipsAr: string[] = [];
  if (!isCorrect) {
    if (lang === 'fr') {
      tipsAr.push('في الفرنسية، الحروف الساكنة في آخر الكلمة (s, t, d, p, x, z) غالباً لا تُنطق.');
      if (/ch/i.test(targetText)) tipsAr.push('التركيب ch يُنطق مثل حرف «ش» بالعربية.');
      if (/oi/i.test(targetText)) tipsAr.push('التركيب oi يُنطق مثل «وا».');
      if (/ou/i.test(targetText)) tipsAr.push('التركيب ou يُنطق مثل «أو» مضمومة.');
      if (/gn/i.test(targetText)) tipsAr.push('التركيب gn يُنطق مثل «ني» خفيفة كما في «دنيا».');
      if (/[h]/i.test(targetText)) tipsAr.push('حرف h صامت في الفرنسية ولا يُلفظ.');
      if (/(an|en|on|in|un)/i.test(targetText)) tipsAr.push('انتبه للأصوات الأنفية (an, en, on, in): يخرج الصوت من الأنف بدون نطق «ن» صريحة.');
      if (/[éèêëàâçôîïùûœ]/i.test(targetText)) tipsAr.push('العلامات فوق الحروف (é, è, ê, ç) تغيّر طريقة النطق — استمع للكلمة ببطء وقلّدها.');
    } else if (lang === 'es') {
      tipsAr.push('في الإسبانية يُنطق كل حرف متحرك (a, e, i, o, u) بصوت ثابت وواضح.');
      if (/[ñ]/i.test(targetText)) tipsAr.push('حرف ñ يُنطق مثل «ني» في كلمة «دنيا».');
      if (/[j]/i.test(targetText)) tipsAr.push('حرف j في الإسبانية يُنطق مثل حرف «خ» بالعربية.');
      if (/ll/i.test(targetText)) tipsAr.push('الحرفان ll يُنطقان غالباً مثل «ي» خفيفة.');
    } else {
      tipsAr.push('استمع للكلمة بالزر «ببطء» ثم قلّد مخارج الحروف مباشرة.');
      if (/p/i.test(targetText)) tipsAr.push('انتبه لصوت حرف P: أخرج معه هواءً خفيفاً مختلفاً عن B.');
      if (/v/i.test(targetText)) tipsAr.push('انتبه لصوت V: لامس الأسنان العلوية بالشفة السفلية مع اهتزاز.');
      if (/th/i.test(targetText)) tipsAr.push('صوت th يحتاج إخراج طرف اللسان قليلاً بين الأسنان.');
    }
  }

  return {
    score,
    isCorrect,
    heardText: heardText.trim(),
    syllableBreakdown: targetText,
    stressTipAr: isCorrect
      ? 'لفظك قريب جداً من النطق الصحيح.'
      : 'حاول مطابقة طول المقاطع والتشديد مع الصوت النموذجي.',
    feedbackAr: isCorrect
      ? 'رائع! التقطتُ نطقك بشكل واضح ومطابق.'
      : `سمعتُك تقول «${heardText.trim()}»، والمطلوب هو «${targetText}». جرّب مرة أخرى بهدوء.`,
    tipsAr,
  };
}
