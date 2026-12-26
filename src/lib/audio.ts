// Client-side TTS playback (with in-memory WAV cache) & Microphone recording utilities

const ttsCache = new Map<string, string>();
let activeAudioEl: HTMLAudioElement | null = null;

export function stopSpeaking() {
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl.currentTime = 0;
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export async function speakEnglish(
  text: string,
  options: { slow?: boolean } = {}
): Promise<{ usedFallback: boolean }> {
  const clean = text.trim();
  if (!clean) return { usedFallback: false };

  stopSpeaking();
  const slow = Boolean(options.slow);
  const key = `${slow ? 'slow' : 'normal'}:${clean.toLowerCase()}`;

  const cachedDataUrl = ttsCache.get(key);
  if (cachedDataUrl) {
    await playAudioUrl(cachedDataUrl);
    return { usedFallback: false };
  }

  if (typeof navigator !== 'undefined' && navigator.onLine) {
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, slow }),
      });
      if (res.ok) {
        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (data.audioBase64) {
          const url = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
          ttsCache.set(key, url);
          await playAudioUrl(url);
          return { usedFallback: false };
        }
      }
    } catch {
      // Fall through cleanly to browser speech synthesis when offline or unreachable
    }
  }

  await speakWithBrowserFallback(clean, slow);
  return { usedFallback: true };
}

function playAudioUrl(src: string): Promise<void> {
  return new Promise((resolve) => {
    const audio = new Audio(src);
    activeAudioEl = audio;
    audio.onended = () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      resolve();
    };
    audio.onerror = () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      resolve();
    };
    audio.play().catch(() => resolve());
  });
}

function speakWithBrowserFallback(text: string, slow: boolean): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = slow ? 0.65 : 0.92;
    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();
    window.speechSynthesis.speak(utterance);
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
  if (typeof MediaRecorder === 'undefined') return 'audio/webm';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return '';
}
