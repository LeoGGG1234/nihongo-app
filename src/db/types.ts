// ─── Kana ─────────────────────────────────────────────
export interface Kana {
  id: string; // e.g., "hiragana-a", "katakana-tsu"
  character: string; // the kana character: "あ"
  romanji: string; // "a"
  type: 'hiragana' | 'katakana';
  category: 'seion' | 'dakuon' | 'handakuon' | 'yoon' | 'sokuon';
  group: string; // row name: "あ行", "か行", "が行", etc.
  strokeCount: number;
  strokeOrderSvg?: string; // SVG path data
  derivationFromKanji?: {
    kanji: string; // the source kanji, e.g., "安"
    chineseReading: string; // Chinese pinyin: "ān"
  };
}

// ─── Kanji ────────────────────────────────────────────
export interface Kanji {
  character: string;
  strokes: number;
  grade: number; // school grade 1-6, 8 for 常用漢字, 9 for 人名用
  jlptLevel?: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  onYomi: string[];
  kunYomi: string[];
  meanings: string[]; // English meanings
  chineseComparison?: ChineseComparison;
  strokeOrderSvg?: string;
  radical: string;
  parts: string[];
}

export interface ChineseComparison {
  simplified: string; // Chinese simplified
  traditional: string; // Chinese traditional
  chineseMeaning: string; // Meaning in Chinese
  relationship: 'same' | 'different' | 'japanese-only' | 'shinjitai';
  falseFriendNote?: string;
}

// ─── Vocabulary ───────────────────────────────────────
export interface Vocabulary {
  id: string; // JMdict entry ID
  kanji: string;
  kana: string; // reading in kana
  accent?: number; // pitch accent downstep position
  englishDefinitions: string[];
  chineseDefinitions?: string[];
  partsOfSpeech: string[];
  jlptLevel?: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  isCommon: boolean;
  tags: string[];
  exampleSentences?: ExampleSentence[];
  falseFriend?: FalseFriend;
  audioUrl?: string;
}

export interface ExampleSentence {
  japanese: string;
  furigana: string; // "私[わたし]は日本[にっぽん]人[じん]です。"
  english: string;
  chinese?: string;
}

export interface FalseFriend {
  chineseWord: string;
  chineseMeaning: string;
  note: string;
}

// ─── Grammar ──────────────────────────────────────────
export interface GrammarPoint {
  id: string;
  pattern: string;
  meaning: string;
  chineseExplanation: string;
  englishExplanation: string;
  difficulty: 'N5' | 'N4' | 'N3';
  structure: GrammarStructure;
  examples: GrammarExample[];
  relatedPoints: string[];
  chineseComparison?: string;
}

export interface GrammarStructure {
  parts: GrammarPart[];
}

export interface GrammarPart {
  type: 'particle' | 'copula' | 'prefix' | 'suffix' | 'verbEnding' | 'variable';
  text?: string;
  variableName?: string;
  description?: string;
}

export interface GrammarExample {
  japanese: string;
  reading: string;
  english: string;
  chinese: string;
}

// ─── Reading ──────────────────────────────────────────
export interface ReadingPassage {
  id: string; // e.g., "reading-n5-001"
  title: string; // Japanese title
  titleZh: string; // Chinese title
  level: 'N5' | 'N4';
  content: string; // Japanese text body
  furiganaMap: Record<string, string>; // { "漢字": "かんじ" }
  vocabulary: ReadingVocabRef[]; // inline vocab references
  questions: ReadingQuestion[]; // comprehension check
  source?: string;
}

export interface ReadingVocabRef {
  index: number; // order within passage
  word: string; // surface form in text
  reading: string; // kana reading
  meaning: string; // Chinese/English meaning
  jlptLevel?: 'N5' | 'N4' | 'N3';
}

export interface ReadingQuestion {
  id: string; // unique within passage
  question: string; // question text (Chinese)
  options: string[]; // 3-4 choices
  correctIndex: number; // index of correct answer
  explanation: string; // explanation of answer
}

// ─── Lesson ───────────────────────────────────────────
export interface Lesson {
  id: string;
  chapter: number;
  order: number;
  title: string;
  titleZh: string;
  type:
    | 'kana'
    | 'kanji'
    | 'vocabulary'
    | 'grammar'
    | 'reading'
    | 'listening'
    | 'speaking'
    | 'review'
    | 'quiz';
  content: LessonContent[];
  prerequisites: string[];
  xpReward: number;
  estimatedMinutes: number;
}

export interface LessonContent {
  type:
    | 'text'
    | 'flashcard'
    | 'quiz'
    | 'audio'
    | 'writing'
    | 'fillBlank'
    | 'sortSentence'
    | 'multipleChoice';
  data: Record<string, unknown>;
  instructions?: string;
}

// ─── SRS (Spaced Repetition) ──────────────────────────
export interface SrsCard {
  id?: number; // auto-increment
  vocabId?: string;
  kanjiChar?: string;
  grammarId?: string;
  cardType: 'vocabulary' | 'kanji' | 'kana' | 'grammar' | 'sentence';
  deck: string;

  // SM-2 state
  interval: number;
  repetition: number;
  efactor: number;
  dueDate: Date;

  stats: {
    totalReviews: number;
    correctCount: number;
    incorrectCount: number;
    averageRating: number;
  };

  front: string;
  back: string;
  hint?: string;
  audioUrl?: string;

  createdAt: Date;
  lastReviewedAt?: Date;
}

export interface SrsReview {
  id?: number; // auto-increment
  cardId: number;
  rating: number; // 0-5 (SM-2 scale)
  timestamp: Date;
  responseTimeMs: number;
  sessionId: string;
}

// ─── User Progress ────────────────────────────────────
export interface UserProgress {
  userId: string; // default: 'default'
  completedLessons: string[];
  lessonScores: Record<string, number>;
  knownVocabIds: string[];

  srsStats: {
    totalCards: number;
    newCardsToday: number;
    reviewsDue: number;
    reviewsCompletedToday: number;
    accuracyToday: number;
  };

  streak: number;
  longestStreak: number;
  xp: number;
  level: number;
  lastActivityDate: string; // ISO date string
  dailyStats: Record<string, DailyStats>;
}

export interface DailyStats {
  date: string;
  xpEarned: number;
  lessonsCompleted: number;
  reviewsCompleted: number;
  minutesActive: number;
  newWordsLearned: number;
}

// ─── Achievements ─────────────────────────────────────
export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: Date;
  progress?: number; // 0-100
  target?: number; // target for progress-based
}

// ─── Listening ────────────────────────────────────────
export interface ListeningExercise {
  id: string;
  type: 'dictation' | 'discrimination' | 'number';
  level: 'N5' | 'N4';
  /** Japanese text that TTS speaks aloud */
  audioText: string;
  /** Chinese instruction / context shown to the user */
  chineseText: string;
  /** Dictation: the expected typed answer (kana) */
  correctAnswer?: string;
  /** Dictation: alternative acceptable answers (e.g. は→わ leniency) */
  acceptedAnswers?: string[];
  /** Multiple choice: answer options */
  options?: string[];
  /** Multiple choice: index of the correct option */
  correctIndex?: number;
  /** Learning note shown after answering */
  note?: string;
  /** Override default TTS rate (0.85) for fast/slow speech */
  ttsRate?: number;
  /** Categorization tags */
  tags: string[];
}

// ─── Settings ─────────────────────────────────────────
export interface UserSettings {
  id: string; // default: 'default'
  dailyNewCards: number;
  dailyReviewLimit: number;
  reviewOrder: 'due' | 'random' | 'newest-first';
  showFurigana: boolean;
  showEnglishDefinitions: boolean;
  showChineseDefinitions: boolean;
  autoPlayAudio: boolean;
  ttsRate: number;
  ttsVoice: string;
  theme: 'light' | 'dark' | 'system';
  reminderTime?: string;
}

// ─── Chat ─────────────────────────────────────────────
export interface ChatMessage {
  id: string; // crypto.randomUUID()
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
}

// ─── Cache ────────────────────────────────────────────
export interface CacheEntry {
  key: string;
  data: unknown;
  expiry: number; // Unix timestamp
  createdAt: number;
}
