export type LearningLanguage = 'en' | 'fr' | 'es';

export interface VocabWord {
  id: string;
  word: string;
  arabicMeaning: string;
  ipa: string;
  arabicPronunciation: string;
  partOfSpeech: string;
  exampleEn: string;
  exampleAr: string;
  sentenceNote: string;
  level?: string;
  synonyms?: string[];
  lectureId?: string;
  lang?: LearningLanguage;
}

export interface Lecture {
  id: string;
  number: number;
  level: string;
  category: string;
  titleAr: string;
  subtitleAr: string;
  grammarFocusAr: string;
  grammarPatternEn: string;
  words: VocabWord[];
  lang?: LearningLanguage;
}

export type WordStatus = 'learning' | 'mastered' | 'needs_review';

export interface WordProgressRecord {
  id: string;
  word: string;
  arabicMeaning: string;
  ipa: string;
  arabicPronunciation: string;
  partOfSpeech: string;
  exampleEn: string;
  exampleAr: string;
  sentenceNote: string;
  lectureId: string;
  status: WordStatus;
  pronunciationScore: number;
  attempts: number;
  correctCount: number;
  wrongCount: number;
  updatedAtMs: number;
}

export interface DailyLogRecord {
  dateKey: string;
  wordsPracticed: number;
  pronunciationsChecked: number;
  avgPronunciationScore: number;
  quizzesCompleted: number;
  sentencesChecked: number;
  minutesSpent: number;
}

export type QuizType = 'lecture' | 'milestone_7' | 'custom';
export type QuestionMode =
  | 'meaning_mc'
  | 'listen_pick'
  | 'fill_sentence'
  | 'typing'
  | 'speak'
  | 'translate_sentence';

export interface QuizResultRecord {
  id: string;
  title: string;
  quizType: QuizType;
  questionModes: QuestionMode[];
  scopeLabel: string;
  score: number;
  total: number;
  percentage: number;
  missedWords: string[];
  createdAtMs: number;
}

export interface SentenceFeedbackRecord {
  id: string;
  targetWord: string;
  userSentence: string;
  correctedSentence: string;
  naturalAlternative?: string;
  isCorrect: boolean;
  score?: number;
  noteAr: string;
  grammarPointsAr?: string[];
  wordOrderNoteAr?: string;
  pronunciationHintAr?: string;
  createdAtMs: number;
}

export interface LearnerState {
  displayName: string;
  dailyGoal: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  completedLectureIds: string[];
  wordProgress: Record<string, WordProgressRecord>;
  dailyLogs: Record<string, DailyLogRecord>;
  quizResults: QuizResultRecord[];
  sentenceFeedback: SentenceFeedbackRecord[];
  customLectures: Lecture[];
}

export interface PronunciationFeedback {
  score: number;
  isCorrect: boolean;
  heardText: string;
  syllableBreakdown: string;
  stressTipAr: string;
  feedbackAr: string;
  tipsAr: string[];
}

export interface SentenceCheckFeedback {
  isCorrect: boolean;
  score: number;
  correctedSentence: string;
  naturalAlternative: string;
  summaryAr: string;
  grammarPointsAr: string[];
  wordOrderNoteAr: string;
  pronunciationHintAr: string;
}

export type ThemeMode = 'system' | 'light' | 'dark';
export type FontScale = 'normal' | 'large' | 'xlarge';

export type AppTab =
  | 'today'
  | 'lectures'
  | 'dictionary'
  | 'quiz'
  | 'sentences'
  | 'letters'
  | 'settings';
