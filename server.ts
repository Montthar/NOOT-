import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Shared Gemini client for text & multimodal interactions
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

// Dedicated v1beta client for TTS & transcription models
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

function extractApiError(err: unknown): { status: number; message: string } {
  const e = err as { status?: number; message?: string; error?: { code?: number; message?: string } };
  const status = e?.status || e?.error?.code || 500;
  const raw = e?.error?.message || e?.message || 'حدث خطأ غير متوقع في الخادم.';
  if (raw.includes('API_KEY') || status === 401 || status === 403) {
    return { status, message: 'تعذّر التحقق من مفتاح الخدمة. يرجى مراجعة إعدادات Secrets.' };
  }
  if (status === 429 || raw.includes('RESOURCE_EXHAUSTED')) {
    return { status: 429, message: 'تم تجاوز حد الاستخدام مؤقتاً. يرجى المحاولة بعد قليل.' };
  }
  return { status: status >= 400 && status < 600 ? status : 500, message: raw };
}

function safeJsonParse<T>(text: string | undefined, fallback?: T): T {
  const cleaned = (text ?? '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '');
  if (!cleaned && fallback !== undefined) return fallback;
  return JSON.parse(cleaned) as T;
}

const app = express();
app.use(express.json({ limit: '10mb' }));
app.use((_req, res, next) => {
  res.setHeader('Permissions-Policy', 'microphone=(self)');
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// 1. High-clarity English, French & Spanish Pronunciation Audio (TTS)
app.post('/api/tts', async (req, res) => {
  try {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const slow = Boolean(req.body?.slow);
    const lang = req.body?.lang === 'fr' ? 'fr' : req.body?.lang === 'es' ? 'es' : 'en';
    const voice = typeof req.body?.voice === 'string' && ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'].includes(req.body.voice)
      ? req.body.voice
      : 'Kore';

    if (!text || text.length > 260) {
      res.status(400).json({ error: 'يرجى إرسال كلمة أو جملة صالحة (بحد أقصى 260 حرفاً).' });
      return;
    }

    const style =
      lang === 'fr'
        ? slow
          ? 'Speak French slowly, very clearly, articulating every pronounced syllable, nasal vowel, and liaisons for a French learner.'
          : 'Clear, natural, neutral Parisian French pronunciation teacher.'
        : lang === 'es'
        ? slow
          ? 'Speak Spanish slowly, very clearly, articulating every syllable and vowel for a Spanish learner.'
          : 'Clear, natural, neutral Spanish pronunciation teacher.'
        : slow
        ? 'Speak slowly, very clearly, articulating every syllable and consonant for an English learner.'
        : 'Clear, natural, neutral American English pronunciation teacher.';

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text,
          annotations: [
            {
              type: 'speech_metadata',
              style,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: lang === 'fr' ? 'fr-FR' : lang === 'es' ? 'es-ES' : 'en-US',
            voice,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'لم يتم توليد الصوت من الخدمة. حاول مرة أخرى.' });
      return;
    }

    res.json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
    });
  } catch (err) {
    const { status, message } = extractApiError(err);
    res.status(status).json({ error: message });
  }
});

// 2. Real Audio Pronunciation Evaluation for Arabic Learners (English, French & Spanish)
app.post('/api/pronunciation/check', async (req, res) => {
  try {
    const targetText = typeof req.body?.targetText === 'string' ? req.body.targetText.trim() : '';
    const rawAudio = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64.trim() : '';
    const audioBase64 = rawAudio.includes(',') ? rawAudio.split(',')[1].trim() : rawAudio;
    const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim() : 'audio/webm';
    const lang = req.body?.lang === 'fr' ? 'fr' : req.body?.lang === 'es' ? 'es' : 'en';
    const langName = lang === 'fr' ? 'French' : lang === 'es' ? 'Spanish' : 'English';

    if (!targetText || targetText.length > 240) {
      res.status(400).json({ error: 'الكلمة أو الجملة المستهدفة غير صالحة.' });
      return;
    }
    if (!audioBase64 || audioBase64.length < 100) {
      res.status(400).json({ error: 'التسجيل الصوتي فارغ أو قصير جداً. حاول التسجيل مجدداً.' });
      return;
    }

    const allowedMimes = ['audio/webm', 'audio/mp4', 'audio/wav', 'audio/ogg', 'audio/mpeg', 'audio/mp3', 'audio/x-m4a', 'audio/aac'];
    const baseMime = mimeType.split(';')[0].trim().toLowerCase();
    const safeMime = allowedMimes.includes(baseMime) ? baseMime : 'audio/webm';

    const coachFocus =
      lang === 'fr'
        ? 'Focus on French sounds tricky for Arabic speakers (silent final consonants s/t/d/p/x/z, nasal vowels an/en/on/in, u vs ou, guttural French r, ch sounding like ش, oi sounding like وا, gn sounding like ني, and accents é/è/ê/ç).'
        : lang === 'es'
        ? 'Focus on Spanish sounds tricky for Arabic speakers (like rolling /r/ vs /rr/, /j/ sounding like Arabic خ, ñ sounding like ني, ll, clear pure vowels a/e/i/o/u, and stress accents).'
        : 'Focus on English sounds tricky for Arabic speakers (like /p/ vs /b/, /v/ vs /f/, /θ/ /ð/, short vs long vowels, and word stress).';

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        `You are a warm, accurate ${langName} pronunciation coach helping native Arabic speakers. ` +
        `Listen carefully to the user audio clip and compare what they actually pronounced against the target ${langName} text. ` +
        'Be fair and encouraging, yet honest: if the audio is silent, unrelated, or wrong, score low (0-45) and explain gently in Arabic. ' +
        coachFocus + ' ' +
        'All explanation fields must be written in clear, natural Arabic.',
      input: [
        {
          type: 'audio',
          data: audioBase64,
          mime_type: safeMime,
        },
        {
          type: 'text',
          text: `Target ${langName} word or sentence: "${targetText}". Evaluate how accurately the speaker pronounced it.`,
        },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            score: { type: 'integer', description: 'Pronunciation accuracy score from 0 to 100.' },
            isCorrect: { type: 'boolean', description: 'True if score >= 75 and the word/sentence is clearly recognizable.' },
            heardText: { type: 'string', description: `Exact ${langName} words heard from the audio, or empty if silence.` },
            syllableBreakdown: { type: 'string', description: 'Syllables with stressed syllable in capitals, e.g. ex-AM-ple.' },
            stressTipAr: { type: 'string', description: 'Short Arabic tip about which syllable carries the stress.' },
            feedbackAr: { type: 'string', description: 'Clear Arabic verdict on how well it sounded.' },
            tipsAr: {
              type: 'array',
              items: { type: 'string' },
              description: '1 to 3 short practical Arabic pronunciation tips.',
            },
          },
          required: ['score', 'isCorrect', 'heardText', 'syllableBreakdown', 'stressTipAr', 'feedbackAr', 'tipsAr'],
        },
      },
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const result = safeJsonParse<{
      score: number;
      isCorrect: boolean;
      heardText: string;
      syllableBreakdown: string;
      stressTipAr: string;
      feedbackAr: string;
      tipsAr: string[];
    }>(interaction.output_text);

    res.json({
      score: Math.max(0, Math.min(100, Math.round(Number(result.score) || 0))),
      isCorrect: Boolean(result.isCorrect),
      heardText: String(result.heardText || ''),
      syllableBreakdown: String(result.syllableBreakdown || targetText),
      stressTipAr: String(result.stressTipAr || ''),
      feedbackAr: String(result.feedbackAr || ''),
      tipsAr: Array.isArray(result.tipsAr) ? result.tipsAr.slice(0, 4).map(String) : [],
    });
  } catch (err) {
    const { status, message } = extractApiError(err);
    res.status(status).json({ error: message });
  }
});

// 3. Open Dictionary Lookup (English, French or Spanish <-> Arabic)
app.post('/api/dictionary/lookup', async (req, res) => {
  try {
    const queryText = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const lang = req.body?.lang === 'fr' ? 'fr' : req.body?.lang === 'es' ? 'es' : 'en';
    const langName = lang === 'fr' ? 'French' : lang === 'es' ? 'Spanish' : 'English';
    if (!queryText || queryText.length > 80) {
      res.status(400).json({ error: 'يرجى كتابة كلمة صحيحة للبحث.' });
      return;
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        `You are a comprehensive ${langName}-Arabic dictionary and pronunciation guide. ` +
        `Given either a ${langName} word/phrase OR an Arabic word/phrase, return the exact ${langName} dictionary entry with accurate IPA, ` +
        'clear Arabic phonetic transliteration (how an Arabic speaker pronounces it using Arabic letters with vowels/hints), ' +
        'precise Arabic meaning, common synonyms, a natural example sentence, its Arabic translation, and a concise practical sentence-building note in Arabic.',
      input: `Look up and explain in ${langName}: "${queryText}"`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            word: { type: 'string' },
            arabicMeaning: { type: 'string' },
            ipa: { type: 'string' },
            arabicPronunciation: { type: 'string' },
            partOfSpeech: { type: 'string', description: 'Short Arabic/English label e.g. فعل · Verb, اسم · Noun, صفة · Adjective.' },
            level: { type: 'string', description: 'CEFR level A1, A2, B1, B2, C1, or C2.' },
            exampleEn: { type: 'string' },
            exampleAr: { type: 'string' },
            sentenceNote: { type: 'string', description: `Practical Arabic tip explaining how to use this word correctly in a ${langName} sentence.` },
            synonyms: { type: 'array', items: { type: 'string' } },
          },
          required: [
            'word',
            'arabicMeaning',
            'ipa',
            'arabicPronunciation',
            'partOfSpeech',
            'level',
            'exampleEn',
            'exampleAr',
            'sentenceNote',
            'synonyms',
          ],
        },
      },
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const entry = safeJsonParse(interaction.output_text);
    res.json(entry);
  } catch (err) {
    const { status, message } = extractApiError(err);
    res.status(status).json({ error: message });
  }
});

// 4. Sentence Building & Grammar Feedback Coach (English, French & Spanish)
app.post('/api/sentence/check', async (req, res) => {
  try {
    const sentence = typeof req.body?.sentence === 'string' ? req.body.sentence.trim() : '';
    const targetWord = typeof req.body?.targetWord === 'string' ? req.body.targetWord.trim() : '';
    const lang = req.body?.lang === 'fr' ? 'fr' : req.body?.lang === 'es' ? 'es' : 'en';
    const langName = lang === 'fr' ? 'French' : lang === 'es' ? 'Spanish' : 'English';

    if (!sentence || sentence.length < 2 || sentence.length > 360) {
      res.status(400).json({ error: 'يرجى كتابة جملة صالحة (من 2 إلى 360 حرفاً).' });
      return;
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        `You are a patient, crystal-clear ${langName} grammar and sentence-building teacher for Arabic speakers. ` +
        (lang === 'fr'
          ? 'Evaluate the learner French sentence carefully. Explain word order, être vs avoir, gender/number agreement (le/la/les, un/une/des), negation (ne...pas), apostrophe elisions (j\'/l\'/d\'), accent marks (é/è/ê/à/ç), and naturalness in Arabic. '
          : lang === 'es'
          ? 'Evaluate the learner Spanish sentence carefully. Explain word order, ser vs estar, gender/number agreement (el/la/los/las), verb conjugation, accent marks, and naturalness in Arabic. '
          : 'Evaluate the learner sentence carefully. Explain word order, verb tense, prepositions, articles (a/an/the), and naturalness in Arabic. ') +
        'If a target word is specified, also confirm whether it was used properly.',
      input: targetWord
        ? `Target word: "${targetWord}". Learner ${langName} sentence: "${sentence}". Check grammar, meaning, word order, and usage of the target word.`
        : `Learner ${langName} sentence: "${sentence}". Check grammar, meaning, and word order.`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            isCorrect: { type: 'boolean' },
            score: { type: 'integer', description: 'Sentence quality score 0 to 100.' },
            correctedSentence: { type: 'string' },
            naturalAlternative: { type: 'string', description: 'How a native speaker would say it naturally.' },
            summaryAr: { type: 'string', description: 'Overall Arabic verdict.' },
            grammarPointsAr: {
              type: 'array',
              items: { type: 'string' },
              description: '2 to 4 clear Arabic bullet notes explaining corrections or strengths.',
            },
            wordOrderNoteAr: { type: 'string', description: 'Arabic tip on sentence structure (Subject + Verb + Object etc.).' },
            pronunciationHintAr: { type: 'string', description: 'Short Arabic pronunciation or stress note for speaking this sentence smoothly.' },
          },
          required: [
            'isCorrect',
            'score',
            'correctedSentence',
            'naturalAlternative',
            'summaryAr',
            'grammarPointsAr',
            'wordOrderNoteAr',
            'pronunciationHintAr',
          ],
        },
      },
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const feedback = safeJsonParse(interaction.output_text);
    res.json(feedback);
  } catch (err) {
    const { status, message } = extractApiError(err);
    res.status(status).json({ error: message });
  }
});

// 4b. Smart Arabic -> Target Language Sentence Translation Exam Evaluator
app.post('/api/sentence/translate-check', async (req, res) => {
  try {
    const arabicPrompt = typeof req.body?.arabicPrompt === 'string' ? req.body.arabicPrompt.trim() : '';
    const userEnglish = typeof req.body?.userEnglish === 'string' ? req.body.userEnglish.trim() : '';
    const targetWord = typeof req.body?.targetWord === 'string' ? req.body.targetWord.trim() : '';
    const lang = req.body?.lang === 'fr' ? 'fr' : req.body?.lang === 'es' ? 'es' : 'en';
    const langName = lang === 'fr' ? 'French' : lang === 'es' ? 'Spanish' : 'English';

    if (!arabicPrompt || arabicPrompt.length > 260) {
      res.status(400).json({ error: 'الجملة العربية المطلوبة غير صالحة.' });
      return;
    }
    if (!userEnglish || userEnglish.length < 2 || userEnglish.length > 360) {
      res.status(400).json({ error: 'يرجى كتابة الجملة أولاً.' });
      return;
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        `You are a very smart, fair, and encouraging ${langName} teacher grading an Arabic-to-${langName} sentence translation exam for an Arabic speaker. ` +
        `Compare the learner ${langName} sentence against the required Arabic sentence meaning. ` +
        'Accept valid synonyms and equivalent natural phrasings. Score fairly (0-100): isCorrect is true if score >= 70. ' +
        'Provide clear, practical Arabic feedback covering meaning match, grammar, verb tense, word order, and spelling.',
      input:
        `Arabic prompt to translate into ${langName}: "${arabicPrompt}"\n` +
        (targetWord ? `Suggested vocabulary word: "${targetWord}"\n` : '') +
        `Learner's ${langName} attempt: "${userEnglish}"`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            isCorrect: { type: 'boolean' },
            score: { type: 'integer', description: 'Accuracy score 0 to 100.' },
            idealEnglish: { type: 'string', description: `Most natural, clear ${langName} sentence matching the Arabic prompt.` },
            correctedAttempt: { type: 'string', description: 'Minimally corrected version of the learner attempt.' },
            summaryAr: { type: 'string', description: 'Concise smart Arabic verdict explaining what was right or missing.' },
            notesAr: {
              type: 'array',
              items: { type: 'string' },
              description: '2 to 4 brief Arabic sentence-building notes.',
            },
          },
          required: ['isCorrect', 'score', 'idealEnglish', 'correctedAttempt', 'summaryAr', 'notesAr'],
        },
      },
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const result = safeJsonParse<{
      isCorrect: boolean;
      score: number;
      idealEnglish: string;
      correctedAttempt: string;
      summaryAr: string;
      notesAr: string[];
    }>(interaction.output_text);

    res.json({
      isCorrect: Boolean(result.isCorrect),
      score: Math.max(0, Math.min(100, Math.round(Number(result.score) || 0))),
      idealEnglish: String(result.idealEnglish || ''),
      correctedAttempt: String(result.correctedAttempt || userEnglish),
      summaryAr: String(result.summaryAr || ''),
      notesAr: Array.isArray(result.notesAr) ? result.notesAr.slice(0, 4).map(String) : [],
    });
  } catch (err) {
    const { status, message } = extractApiError(err);
    res.status(status).json({ error: message });
  }
});

// 5. Generate Additional 10–30 Word Lectures (Infinite Curriculum — English, French & Spanish)
app.post('/api/lecture/generate', async (req, res) => {
  try {
    const lectureNumber = Number(req.body?.lectureNumber) || 15;
    const lang = req.body?.lang === 'fr' ? 'fr' : req.body?.lang === 'es' ? 'es' : 'en';
    const langName = lang === 'fr' ? 'French' : lang === 'es' ? 'Spanish' : 'English';
    const rawCount = Number(req.body?.wordCount);
    const wordCount = Number.isFinite(rawCount) ? Math.max(10, Math.min(30, Math.round(rawCount))) : 10;
    const topic = typeof req.body?.topic === 'string' && req.body.topic.trim()
      ? req.body.topic.trim().slice(0, 80)
      : 'المحادثة اليومية المتقدمة';
    const level = typeof req.body?.level === 'string' && req.body.level.trim()
      ? req.body.level.trim().slice(0, 40)
      : 'B1';
    const existingWords = Array.isArray(req.body?.existingWords)
      ? req.body.existingWords.slice(0, 200).map(String).join(', ')
      : '';

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        `You are an expert ${langName} curriculum designer for Arabic-speaking learners. ` +
        `Generate exactly ${wordCount} practical, distinct, high-value ${langName} words for one lecture, never repeating excluded words. ` +
        'Include accurate IPA, clear Arabic phonetic pronunciation, concise Arabic meaning, natural example sentence + Arabic translation, ' +
        'and a short practical Arabic sentence-building note for each word and for the overall lecture.',
      input:
        `Create ${langName} Lecture #${lectureNumber} with exactly ${wordCount} words about "${topic}" (CEFR level ${level}). ` +
        (existingWords ? `Avoid repeating these words: ${existingWords}.` : ''),
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            titleAr: { type: 'string' },
            subtitleAr: { type: 'string' },
            grammarFocusAr: { type: 'string', description: 'One concise Arabic sentence-building rule taught in this lecture.' },
            grammarPatternEn: { type: 'string', description: 'Example structure pattern e.g. Subject + used to + Verb.' },
            words: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  word: { type: 'string' },
                  arabicMeaning: { type: 'string' },
                  ipa: { type: 'string' },
                  arabicPronunciation: { type: 'string' },
                  partOfSpeech: { type: 'string' },
                  exampleEn: { type: 'string' },
                  exampleAr: { type: 'string' },
                  sentenceNote: { type: 'string' },
                },
                required: [
                  'word',
                  'arabicMeaning',
                  'ipa',
                  'arabicPronunciation',
                  'partOfSpeech',
                  'exampleEn',
                  'exampleAr',
                  'sentenceNote',
                ],
              },
            },
          },
          required: ['titleAr', 'subtitleAr', 'grammarFocusAr', 'grammarPatternEn', 'words'],
        },
      },
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const lecture = safeJsonParse<{
      titleAr: string;
      subtitleAr: string;
      grammarFocusAr: string;
      grammarPatternEn: string;
      words: Array<Record<string, string>>;
    }>(interaction.output_text);

    const prefix = lang === 'fr' ? `fr-l${lectureNumber}` : lang === 'es' ? `es-l${lectureNumber}` : `l${lectureNumber}`;
    res.json({
      id: prefix,
      number: lectureNumber,
      level,
      category: topic,
      lang,
      titleAr: lecture.titleAr,
      subtitleAr: lecture.subtitleAr,
      grammarFocusAr: lecture.grammarFocusAr,
      grammarPatternEn: lecture.grammarPatternEn,
      words: (lecture.words || []).slice(0, wordCount).map((w, idx) => ({
        id: `${prefix}-w${idx + 1}`,
        word: String(w.word || ''),
        arabicMeaning: String(w.arabicMeaning || ''),
        ipa: String(w.ipa || ''),
        arabicPronunciation: String(w.arabicPronunciation || ''),
        partOfSpeech: String(w.partOfSpeech || 'كلمة'),
        exampleEn: String(w.exampleEn || ''),
        exampleAr: String(w.exampleAr || ''),
        sentenceNote: String(w.sentenceNote || ''),
        lang,
      })),
    });
  } catch (err) {
    const { status, message } = extractApiError(err);
    res.status(status).json({ error: message });
  }
});

// 6. Generate an Interactive Movie Dialogue Scene for a Group of Words
app.post('/api/scene/generate', async (req, res) => {
  try {
    const rawWords = Array.isArray(req.body?.words) ? req.body.words.slice(0, 12) : [];
    const lang = req.body?.lang === 'fr' ? 'fr' : req.body?.lang === 'es' ? 'es' : 'en';
    const langName = lang === 'fr' ? 'French' : lang === 'es' ? 'Spanish' : 'English';
    const topic = typeof req.body?.topic === 'string' && req.body.topic.trim()
      ? req.body.topic.trim().slice(0, 80)
      : 'مشهد يومي';
    const lectureId = typeof req.body?.lectureId === 'string' && req.body.lectureId.trim()
      ? req.body.lectureId.trim().slice(0, 40)
      : `custom-${Date.now()}`;

    const cleanWords = rawWords
      .map((item: { word?: unknown; meaning?: unknown }) => ({
        word: typeof item?.word === 'string' ? item.word.trim().slice(0, 40) : '',
        meaning: typeof item?.meaning === 'string' ? item.meaning.trim().slice(0, 60) : '',
      }))
      .filter((item: { word: string }) => item.word.length > 0);

    if (cleanWords.length === 0) {
      res.status(400).json({ error: 'يرجى إرسال كلمات صالحة لتوليد المشهد.' });
      return;
    }

    const wordsSummary = cleanWords
      .map((w: { word: string; meaning: string }, idx: number) => `${idx + 1}. ${w.word} (${w.meaning || '-'})`)
      .join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        `You are a movie screenwriter creating a short, engaging, natural ${langName} movie scene for Arabic learners. ` +
        'Write 4 to 6 short dialogue lines between two realistic characters (10-20 words per line). ' +
        'Weave in the given target vocabulary words naturally across two halves: part 1 covers the first half of the words, part 2 covers the second half. ' +
        'Provide accurate Arabic subtitle translations, a short Arabic title, movie genre label, setting description, and one short Arabic cultural tip.',
      input: `Topic: ${topic}\nTarget ${langName} words:\n${wordsSummary}`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            titleAr: { type: 'string' },
            movieStyleAr: { type: 'string' },
            settingAr: { type: 'string' },
            backdrop: { type: 'string', enum: ['cafe', 'station', 'desk', 'studio', 'sunset'] },
            culturalTipAr: { type: 'string' },
            lines: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  speaker: { type: 'string' },
                  roleAr: { type: 'string' },
                  side: { type: 'string', enum: ['left', 'right'] },
                  text: { type: 'string' },
                  translationAr: { type: 'string' },
                  focusWords: { type: 'array', items: { type: 'string' } },
                  part: { type: 'integer', enum: [1, 2] },
                },
                required: ['speaker', 'roleAr', 'side', 'text', 'translationAr', 'focusWords', 'part'],
              },
            },
          },
          required: ['titleAr', 'movieStyleAr', 'settingAr', 'backdrop', 'culturalTipAr', 'lines'],
        },
      },
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const parsed = safeJsonParse<{
      titleAr: string;
      movieStyleAr: string;
      settingAr: string;
      backdrop: string;
      culturalTipAr: string;
      lines: Array<{
        speaker: string;
        roleAr: string;
        side: string;
        text: string;
        translationAr: string;
        focusWords: string[];
        part: number;
      }>;
    }>(interaction.output_text);

    const allowedBackdrops = new Set(['cafe', 'station', 'desk', 'studio', 'sunset']);
    const safeLines = (Array.isArray(parsed.lines) ? parsed.lines : [])
      .slice(0, 6)
      .map((line, idx) => ({
        speaker: String(line?.speaker || (idx % 2 === 0 ? 'Maya' : 'Omar')).slice(0, 30),
        roleAr: String(line?.roleAr || 'متحدث').slice(0, 30),
        side: line?.side === 'right' ? 'right' : 'left',
        text: String(line?.text || '').trim(),
        translationAr: String(line?.translationAr || '').trim(),
        focusWords: Array.isArray(line?.focusWords)
          ? line.focusWords.map((w) => String(w || '').trim()).filter(Boolean).slice(0, 5)
          : [],
        part: line?.part === 2 || idx >= 3 ? 2 : 1,
      }))
      .filter((line) => line.text.length > 0 && line.translationAr.length > 0);

    if (safeLines.length === 0) {
      res.status(502).json({ error: 'تعذّر توليد حوار مكتمل. حاول مرة أخرى.' });
      return;
    }

    res.json({
      id: `scene-ai-${lectureId}-${Date.now()}`,
      lectureId,
      lang,
      titleAr: String(parsed.titleAr || topic).slice(0, 80),
      movieStyleAr: String(parsed.movieStyleAr || 'مشهد فيلم قصير').slice(0, 50),
      settingAr: String(parsed.settingAr || 'محادثة يومية').slice(0, 80),
      backdrop: allowedBackdrops.has(parsed.backdrop) ? parsed.backdrop : 'cafe',
      durationSec: Math.max(18, safeLines.length * 7),
      culturalTipAr: String(parsed.culturalTipAr || '').slice(0, 220),
      lines: safeLines,
    });
  } catch (err) {
    const { status, message } = extractApiError(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nutq server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
