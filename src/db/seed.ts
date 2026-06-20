import { db } from './database';
import type { UserProgress, UserSettings, Achievement } from './types';
import { DEFAULT_USER_ID, DEFAULT_DAILY_NEW_CARDS } from '@/lib/constants';
import { createDefaultRegistry } from '@/lib/content';

const defaultProgress: UserProgress = {
  userId: DEFAULT_USER_ID,
  completedLessons: [],
  lessonScores: {},
  knownVocabIds: [],
  srsStats: {
    totalCards: 0,
    newCardsToday: 0,
    reviewsDue: 0,
    reviewsCompletedToday: 0,
    accuracyToday: 0,
  },
  streak: 0,
  longestStreak: 0,
  xp: 0,
  level: 1,
  lastActivityDate: '',
  dailyStats: {},
};

const defaultSettings: UserSettings = {
  id: DEFAULT_USER_ID,
  dailyNewCards: DEFAULT_DAILY_NEW_CARDS,
  dailyReviewLimit: 0, // unlimited
  reviewOrder: 'due',
  showFurigana: true,
  showEnglishDefinitions: true,
  showChineseDefinitions: true,
  autoPlayAudio: true,
  ttsRate: 0.85,
  ttsVoice: '',
  theme: 'dark',
};

const defaultAchievements: Achievement[] = [
  {
    id: 'first-lesson',
    name: '初めまして',
    description: '完成第一堂课程',
    icon: '🎓',
    target: 1,
    progress: 0,
  },
  {
    id: 'hiragana-master',
    name: 'ひらがなマスター',
    description: '平假名测验获得满分',
    icon: 'あ',
    target: 1,
    progress: 0,
  },
  {
    id: 'katakana-master',
    name: 'カタカナマスター',
    description: '片假名测验获得满分',
    icon: 'ア',
    target: 1,
    progress: 0,
  },
  {
    id: 'streak-7',
    name: '连续学习 7 天',
    description: '保持 7 天连续学习记录',
    icon: '🔥',
    target: 7,
    progress: 0,
  },
  {
    id: 'streak-30',
    name: '月度达人',
    description: '保持 30 天连续学习记录',
    icon: '🌟',
    target: 30,
    progress: 0,
  },
  {
    id: 'review-100',
    name: '百次复习',
    description: '完成 100 次卡片复习',
    icon: '💯',
    target: 100,
    progress: 0,
  },
  {
    id: 'review-1000',
    name: '千锤百炼',
    description: '完成 1000 次卡片复习',
    icon: '🏆',
    target: 1000,
    progress: 0,
  },
  {
    id: 'vocab-100',
    name: '词汇新手',
    description: '学习 100 个单词',
    icon: '📚',
    target: 100,
    progress: 0,
  },
  {
    id: 'vocab-500',
    name: '词汇达人',
    description: '学习 500 个单词',
    icon: '📖',
    target: 500,
    progress: 0,
  },
  {
    id: 'dictation-perfect',
    name: '听写满分',
    description: '听写练习获得 100% 正确率',
    icon: '🎧',
    target: 1,
    progress: 0,
  },
];

/**
 * Seed database with initial data on first app launch.
 * Safe to call multiple times — skips if data already exists.
 */
export async function seedDatabase(): Promise<void> {
  // ── Content data (kana, vocabulary, kanji, grammar) ──
  // Delegated to ContentProvider registry.
  // Registration order: core seed (lower priority) first,
  // Obsidian vault (higher priority) second → overwrites on id collision.
  const registry = createDefaultRegistry();
  await registry.seedAll();

  // ── User progress ──
  const progress = await db.userProgress.get(DEFAULT_USER_ID);
  if (!progress) {
    await db.userProgress.add(defaultProgress);
  }

  // ── Settings ──
  const settings = await db.settings.get(DEFAULT_USER_ID);
  if (!settings) {
    await db.settings.add(defaultSettings);
  }

  // ── Achievements ──
  const achCount = await db.achievements.count();
  if (achCount === 0) {
    await db.achievements.bulkAdd(defaultAchievements);
  }
}

/**
 * Check if database has been seeded.
 */
export async function isDatabaseSeeded(): Promise<boolean> {
  const kanaCount = await db.kana.count();
  return kanaCount > 0;
}
