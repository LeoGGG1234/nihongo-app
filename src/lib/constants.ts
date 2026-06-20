export const APP_NAME = 'にほんご' as const;
export const APP_NAME_ZH = '日语学习' as const;
export const DEFAULT_USER_ID = 'default' as const;

// SRS defaults
export const DEFAULT_DAILY_NEW_CARDS = 10;
export const MIN_DAILY_NEW_CARDS = 5;
export const MAX_DAILY_NEW_CARDS = 50;
export const SRS_RATING_MIN = 0;
export const SRS_RATING_MAX = 5;

// XP values per action
export const XP = {
  REVIEW_CARD: 10,
  REVIEW_CARD_PERFECT: 25, // rating 5
  COMPLETE_LESSON: 50,
  PASS_QUIZ: 100,
  PERFECT_QUIZ: 200,
  STREAK_BONUS_PER_DAY: 15,
  FIRST_STUDY_OF_DAY: 50,
  MASTER_KANJI: 20,
  LEARN_VOCAB: 15,
  MASTER_GRAMMAR: 20,
  COMPLETE_READING: 30,
  DICTATION_CORRECT: 5,
  LISTENING_EXERCISE_CORRECT: 10,
  COMPLETE_LISTENING: 30,
  ACHIEVEMENT_UNLOCK: 500,
} as const;

// XP per level
export const XP_PER_LEVEL = 500;

// Cache TTL
export const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

// Jisho API
export const JISHO_API_BASE = 'https://jisho.org/api/v1';

// Routes
export const ROUTES = {
  HOME: '/',
  COURSE: '/course',
  FREE: '/free',
  REVIEW: '/review',
  DICTIONARY: '/dictionary',
  STATS: '/stats',
  SETTINGS: '/settings',
  ACHIEVEMENTS: '/achievements',
} as const;

// Chapter definitions
export const CHAPTERS = [
  { id: 0, title: '导论', titleZh: '导论：认识日语', emoji: '📖' },
  { id: 1, title: '平假名', titleZh: '平假名入门', emoji: 'あ' },
  { id: 2, title: '片假名', titleZh: '片假名入门', emoji: 'ア' },
  { id: 3, title: '问候语', titleZh: '寒暄与问候', emoji: '👋' },
  { id: 4, title: '数字与量词', titleZh: '数字与量词', emoji: '🔢' },
  { id: 5, title: '基础助词', titleZh: '基础助词', emoji: '📝' },
  { id: 6, title: 'です/ます', titleZh: 'です/ます体', emoji: '💬' },
  { id: 7, title: '动词基础', titleZh: '动词基础', emoji: '🏃' },
  { id: 8, title: '形容词', titleZh: '形容词', emoji: '🎨' },
  { id: 9, title: '生活词汇', titleZh: '生活词汇', emoji: '🏠' },
  { id: 10, title: '简单对话', titleZh: '简单对话', emoji: '🗣️' },
] as const;
