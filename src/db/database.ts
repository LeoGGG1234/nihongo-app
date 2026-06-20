import Dexie, { type EntityTable } from 'dexie';
import type {
  Kana,
  Kanji,
  Vocabulary,
  GrammarPoint,
  ReadingPassage,
  ListeningExercise,
  Lesson,
  SrsCard,
  SrsReview,
  UserProgress,
  Achievement,
  UserSettings,
  ChatMessage,
  CacheEntry,
} from './types';

export interface NihongoDB extends Dexie {
  kana: EntityTable<Kana, 'id'>;
  kanji: EntityTable<Kanji, 'character'>;
  vocabulary: EntityTable<Vocabulary, 'id'>;
  grammar: EntityTable<GrammarPoint, 'id'>;
  readingPassages: EntityTable<ReadingPassage, 'id'>;
  listeningExercises: EntityTable<ListeningExercise, 'id'>;
  lessons: EntityTable<Lesson, 'id'>;
  srsCards: EntityTable<SrsCard, 'id'>;
  srsReviews: EntityTable<SrsReview, 'id'>;
  userProgress: EntityTable<UserProgress, 'userId'>;
  achievements: EntityTable<Achievement, 'id'>;
  settings: EntityTable<UserSettings, 'id'>;
  chatMessages: EntityTable<ChatMessage, 'id'>;
  cacheIndex: EntityTable<CacheEntry, 'key'>;
}

export const db = new Dexie('NihongoDB') as Dexie & NihongoDB;

db.version(1).stores({
  kana: 'id, type, group',
  kanji: 'character, grade, jlptLevel, strokes',
  vocabulary: 'id, jlptLevel, partsOfSpeech, isCommon, *tags, englishDefinitions, kana',
  grammar: 'id, difficulty, pattern',
  lessons: 'id, [chapter+order], type',
  srsCards: '++id, vocabId, cardType, dueDate, deck, [cardType+dueDate]',
  srsReviews: '++id, cardId, timestamp',
  userProgress: 'userId',
  achievements: 'id',
  settings: 'id',
  cacheIndex: 'key, expiry',
});

db.version(2).stores({
  readingPassages: 'id, level',
});

db.version(3).stores({
  listeningExercises: 'id, type, level',
});

db.version(4).stores({
  chatMessages: 'id, role, createdAt',
});

export type { EntityTable };
