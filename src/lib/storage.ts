import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import { getTodayKey, sanitizeDocId } from '../data/curriculum';
import type {
  DailyLogRecord,
  LearnerState,
  Lecture,
  QuizResultRecord,
  SentenceFeedbackRecord,
  WordProgressRecord,
} from '../types';

const LOCAL_STORAGE_KEY = 'nutq_learner_state_v1';

export function createEmptyState(displayName = 'متعلّم نطق'): LearnerState {
  return {
    displayName,
    dailyGoal: 10,
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: getTodayKey(),
    completedLectureIds: [],
    wordProgress: {},
    dailyLogs: {},
    quizResults: [],
    sentenceFeedback: [],
    customLectures: [],
  };
}

export function loadLocalState(): LearnerState {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw) as Partial<LearnerState>;
    return {
      ...createEmptyState(),
      ...parsed,
      completedLectureIds: Array.isArray(parsed.completedLectureIds) ? parsed.completedLectureIds : [],
      wordProgress: parsed.wordProgress && typeof parsed.wordProgress === 'object' ? parsed.wordProgress : {},
      dailyLogs: parsed.dailyLogs && typeof parsed.dailyLogs === 'object' ? parsed.dailyLogs : {},
      quizResults: Array.isArray(parsed.quizResults) ? parsed.quizResults : [],
      sentenceFeedback: Array.isArray(parsed.sentenceFeedback) ? parsed.sentenceFeedback : [],
      customLectures: Array.isArray(parsed.customLectures) ? parsed.customLectures : [],
    };
  } catch {
    return createEmptyState();
  }
}

export function saveLocalState(state: LearnerState): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues
  }
}

function toMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

export function computeUpdatedStreak(
  currentStreak: number,
  longestStreak: number,
  lastActiveDate: string
): { currentStreak: number; longestStreak: number; lastActiveDate: string } {
  const today = getTodayKey();
  if (lastActiveDate === today) {
    const nextCurrent = Math.max(1, currentStreak);
    return {
      currentStreak: nextCurrent,
      longestStreak: Math.max(longestStreak, nextCurrent),
      lastActiveDate: today,
    };
  }

  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yKey = `${yesterdayDate.getFullYear()}-${String(yesterdayDate.getMonth() + 1).padStart(2, '0')}-${String(
    yesterdayDate.getDate()
  ).padStart(2, '0')}`;

  const nextCurrent = lastActiveDate === yKey ? currentStreak + 1 : 1;
  return {
    currentStreak: nextCurrent,
    longestStreak: Math.max(longestStreak, nextCurrent),
    lastActiveDate: today,
  };
}

export async function loadCloudState(user: User): Promise<LearnerState> {
  const uid = user.uid;
  const fallback = loadLocalState();
  const baseState = createEmptyState(user.displayName?.slice(0, 80) || fallback.displayName || 'متعلّم نطق');

  // 1. Load Profile
  const profilePath = `users/${uid}`;
  let profileExists = false;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      profileExists = true;
      const d = snap.data();
      baseState.displayName = typeof d.displayName === 'string' ? d.displayName : baseState.displayName;
      baseState.dailyGoal = typeof d.dailyGoal === 'number' ? d.dailyGoal : 10;
      baseState.currentStreak = typeof d.currentStreak === 'number' ? d.currentStreak : 0;
      baseState.longestStreak = typeof d.longestStreak === 'number' ? d.longestStreak : 0;
      baseState.lastActiveDate = typeof d.lastActiveDate === 'string' ? d.lastActiveDate : getTodayKey();
      baseState.completedLectureIds = Array.isArray(d.completedLectureIds) ? d.completedLectureIds : [];
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }

  // Merge local progress on very first cloud login so no effort is lost
  if (!profileExists) {
    const merged: LearnerState = {
      ...fallback,
      displayName: (user.displayName || fallback.displayName || 'متعلّم نطق').slice(0, 80),
      lastActiveDate: getTodayKey(),
    };
    await syncProfileToCloud(uid, merged, true);
    saveLocalState(merged);
    return merged;
  }

  // 2. Load Words (bounded)
  try {
    const wordsQ = query(
      collection(db, 'users', uid, 'words'),
      where('ownerId', '==', uid),
      limit(400)
    );
    const snap = await getDocs(wordsQ);
    const wordMap: Record<string, WordProgressRecord> = {};
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      wordMap[docSnap.id] = {
        id: docSnap.id,
        word: String(d.word || ''),
        arabicMeaning: String(d.arabicMeaning || ''),
        ipa: String(d.ipa || ''),
        arabicPronunciation: String(d.arabicPronunciation || ''),
        partOfSpeech: String(d.partOfSpeech || ''),
        exampleEn: String(d.exampleEn || ''),
        exampleAr: String(d.exampleAr || ''),
        sentenceNote: String(d.sentenceNote || ''),
        lectureId: String(d.lectureId || 'custom'),
        status: d.status === 'mastered' || d.status === 'needs_review' ? d.status : 'learning',
        pronunciationScore: Number(d.pronunciationScore || 0),
        attempts: Number(d.attempts || 0),
        correctCount: Number(d.correctCount || 0),
        wrongCount: Number(d.wrongCount || 0),
        updatedAtMs: toMs(d.updatedAt),
      };
    });
    baseState.wordProgress = wordMap;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/words`);
  }

  // 3. Load Daily Logs (sorted client-side so no composite index is required)
  try {
    const logsQ = query(
      collection(db, 'users', uid, 'dailyLogs'),
      where('ownerId', '==', uid),
      limit(120)
    );
    const snap = await getDocs(logsQ);
    const logsMap: Record<string, DailyLogRecord> = {};
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      const dateKey = String(d.dateKey || docSnap.id);
      logsMap[dateKey] = {
        dateKey,
        wordsPracticed: Number(d.wordsPracticed || 0),
        pronunciationsChecked: Number(d.pronunciationsChecked || 0),
        avgPronunciationScore: Number(d.avgPronunciationScore || 0),
        quizzesCompleted: Number(d.quizzesCompleted || 0),
        sentencesChecked: Number(d.sentencesChecked || 0),
        minutesSpent: Number(d.minutesSpent || 0),
      };
    });
    baseState.dailyLogs = logsMap;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/dailyLogs`);
  }

  // 4. Load Quiz Results (latest 40 sorted client-side)
  try {
    const quizQ = query(
      collection(db, 'users', uid, 'quizResults'),
      where('ownerId', '==', uid),
      limit(60)
    );
    const snap = await getDocs(quizQ);
    const list: QuizResultRecord[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      list.push({
        id: docSnap.id,
        title: String(d.title || ''),
        quizType: d.quizType === 'milestone_7' || d.quizType === 'custom' ? d.quizType : 'lecture',
        questionModes: Array.isArray(d.questionModes) ? d.questionModes : [],
        scopeLabel: String(d.scopeLabel || ''),
        score: Number(d.score || 0),
        total: Number(d.total || 1),
        percentage: Number(d.percentage || 0),
        missedWords: Array.isArray(d.missedWords) ? d.missedWords : [],
        createdAtMs: toMs(d.createdAt),
      });
    });
    list.sort((a, b) => b.createdAtMs - a.createdAtMs);
    baseState.quizResults = list.slice(0, 40);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/quizResults`);
  }

  // 5. Load Sentence Feedback (latest 30 sorted client-side)
  try {
    const sentQ = query(
      collection(db, 'users', uid, 'sentenceFeedback'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(sentQ);
    const list: SentenceFeedbackRecord[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      list.push({
        id: docSnap.id,
        targetWord: String(d.targetWord || ''),
        userSentence: String(d.userSentence || ''),
        correctedSentence: String(d.correctedSentence || ''),
        isCorrect: Boolean(d.isCorrect),
        noteAr: String(d.noteAr || ''),
        createdAtMs: toMs(d.createdAt),
      });
    });
    list.sort((a, b) => b.createdAtMs - a.createdAtMs);
    baseState.sentenceFeedback = list.slice(0, 30);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/sentenceFeedback`);
  }

  baseState.customLectures = fallback.customLectures;
  saveLocalState(baseState);
  return baseState;
}

export async function syncProfileToCloud(
  uid: string,
  state: LearnerState,
  isCreate = false
): Promise<void> {
  const masteredCount = Object.values(state.wordProgress).filter((w) => w.status === 'mastered').length;
  const completedLectureIds = state.completedLectureIds.slice(0, 100);
  const path = `users/${uid}`;
  try {
    const payload: Record<string, unknown> = {
      ownerId: uid,
      displayName: (state.displayName || 'متعلّم نطق').slice(0, 80),
      dailyGoal: Math.max(5, Math.min(50, Math.round(state.dailyGoal || 10))),
      currentStreak: Math.max(0, Math.min(10000, Math.round(state.currentStreak || 0))),
      longestStreak: Math.max(0, Math.min(10000, Math.round(state.longestStreak || 0))),
      lastActiveDate: /^\d{4}-\d{2}-\d{2}$/.test(state.lastActiveDate) ? state.lastActiveDate : getTodayKey(),
      totalWordsMastered: Math.max(0, Math.min(100000, masteredCount)),
      totalQuizzesTaken: Math.max(0, Math.min(100000, state.quizResults.length)),
      completedLectureIds,
      updatedAt: serverTimestamp(),
    };
    if (isCreate) {
      payload.createdAt = serverTimestamp();
      await setDoc(doc(db, 'users', uid), payload);
    } else {
      await setDoc(doc(db, 'users', uid), payload, { merge: true });
    }
  } catch (error) {
    handleFirestoreError(error, isCreate ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function syncWordToCloud(uid: string, record: WordProgressRecord): Promise<void> {
  const docId = sanitizeDocId(record.id);
  const ref = doc(db, 'users', uid, 'words', docId);
  const path = `users/${uid}/words/${docId}`;
  try {
    const existingSnap = await getDoc(ref);
    const basePayload = {
      ownerId: uid,
      word: record.word.slice(0, 80),
      arabicMeaning: record.arabicMeaning.slice(0, 160),
      ipa: (record.ipa || '').slice(0, 100),
      arabicPronunciation: (record.arabicPronunciation || '').slice(0, 120),
      partOfSpeech: (record.partOfSpeech || '').slice(0, 60),
      exampleEn: (record.exampleEn || '').slice(0, 260),
      exampleAr: (record.exampleAr || '').slice(0, 260),
      sentenceNote: (record.sentenceNote || '').slice(0, 400),
      lectureId: (record.lectureId || 'custom').slice(0, 40),
      status: record.status,
      pronunciationScore: Math.max(0, Math.min(100, Math.round(record.pronunciationScore))),
      attempts: Math.max(0, Math.min(100000, Math.round(record.attempts))),
      correctCount: Math.max(0, Math.min(100000, Math.round(record.correctCount))),
      wrongCount: Math.max(0, Math.min(100000, Math.round(record.wrongCount))),
      updatedAt: serverTimestamp(),
    };
    if (existingSnap.exists()) {
      await setDoc(ref, basePayload, { merge: true });
    } else {
      await setDoc(ref, { ...basePayload, createdAt: serverTimestamp() });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncDailyLogToCloud(uid: string, log: DailyLogRecord): Promise<void> {
  const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(log.dateKey) ? log.dateKey : getTodayKey();
  const path = `users/${uid}/dailyLogs/${dateKey}`;
  try {
    await setDoc(doc(db, 'users', uid, 'dailyLogs', dateKey), {
      ownerId: uid,
      dateKey,
      wordsPracticed: Math.max(0, Math.min(1000, Math.round(log.wordsPracticed))),
      pronunciationsChecked: Math.max(0, Math.min(1000, Math.round(log.pronunciationsChecked))),
      avgPronunciationScore: Math.max(0, Math.min(100, Math.round(log.avgPronunciationScore))),
      quizzesCompleted: Math.max(0, Math.min(200, Math.round(log.quizzesCompleted))),
      sentencesChecked: Math.max(0, Math.min(500, Math.round(log.sentencesChecked))),
      minutesSpent: Math.max(0, Math.min(1440, Math.round(log.minutesSpent))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncQuizResultToCloud(uid: string, result: QuizResultRecord): Promise<void> {
  const docId = sanitizeDocId(result.id);
  const path = `users/${uid}/quizResults/${docId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'quizResults', docId), {
      ownerId: uid,
      title: result.title.slice(0, 140),
      quizType: result.quizType,
      questionModes: result.questionModes.slice(0, 10),
      scopeLabel: result.scopeLabel.slice(0, 140),
      score: Math.max(0, Math.min(200, Math.round(result.score))),
      total: Math.max(1, Math.min(200, Math.round(result.total))),
      percentage: Math.max(0, Math.min(100, Math.round(result.percentage))),
      missedWords: result.missedWords.slice(0, 50).map((w) => w.slice(0, 80)),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function syncSentenceFeedbackToCloud(
  uid: string,
  entry: SentenceFeedbackRecord
): Promise<void> {
  const docId = sanitizeDocId(entry.id);
  const path = `users/${uid}/sentenceFeedback/${docId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'sentenceFeedback', docId), {
      ownerId: uid,
      targetWord: (entry.targetWord || '').slice(0, 80),
      userSentence: entry.userSentence.slice(0, 400),
      correctedSentence: (entry.correctedSentence || '').slice(0, 400),
      isCorrect: Boolean(entry.isCorrect),
      noteAr: (entry.noteAr || '').slice(0, 800),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function saveCustomLecturesLocal(lectures: Lecture[]): void {
  const state = loadLocalState();
  state.customLectures = lectures;
  saveLocalState(state);
}
