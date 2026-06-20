/**
 * SM-2 Spaced Repetition Scheduler
 *
 * Wraps the `supermemo` package to provide card scheduling, grading,
 * and due-date calculation for the nihongo app's SRS system.
 */

import { supermemo, type SuperMemoItem, type SuperMemoGrade } from 'supermemo';
import { db } from '@/db/database';
import type { SrsCard, SrsReview, Vocabulary, Kanji, GrammarPoint } from '@/db/types';
import { DEFAULT_USER_ID } from '@/lib/constants';
import { v4 as uuidv4 } from '@/lib/utils/id';

// ─── Types ────────────────────────────────────────────

export type GradeLabel = 'again' | 'hard' | 'good' | 'easy';

/** Maps user-friendly labels to SM-2 numeric grades */
export const GRADE_MAP: Record<GradeLabel, SuperMemoGrade> = {
  again: 0,
  hard: 3,
  good: 4,
  easy: 5,
};

export const GRADE_LABELS: Record<GradeLabel, { label: string; labelZh: string; color: string }> = {
  again: { label: 'Again', labelZh: '忘了', color: 'bg-red-600 hover:bg-red-500' },
  hard: { label: 'Hard', labelZh: '困难', color: 'bg-orange-600 hover:bg-orange-500' },
  good: { label: 'Good', labelZh: '正常', color: 'bg-green-600 hover:bg-green-500' },
  easy: { label: 'Easy', labelZh: '简单', color: 'bg-blue-600 hover:bg-blue-500' },
};

export interface ReviewResult {
  card: SrsCard;
  review: SrsReview;
}

// ─── Core Scheduling ───────────────────────────────────

/**
 * Apply SM-2 scheduling to a card based on user's grade.
 * Updates the card's interval, repetition, efactor, and dueDate.
 * Does NOT persist to DB — caller must do that.
 */
export function gradeCard(
  card: SrsCard,
  grade: SuperMemoGrade,
  responseTimeMs: number,
  sessionId: string,
): ReviewResult {
  const smItem: SuperMemoItem = {
    interval: card.interval,
    repetition: card.repetition,
    efactor: card.efactor,
  };

  const result = supermemo(smItem, grade);

  const now = new Date();
  const dueDate = new Date(now);
  dueDate.setDate(dueDate.getDate() + result.interval);
  dueDate.setHours(0, 0, 0, 0);

  const isCorrect = grade >= 3;

  const updatedCard: SrsCard = {
    ...card,
    interval: result.interval,
    repetition: result.repetition,
    efactor: result.efactor,
    dueDate,
    lastReviewedAt: now,
    stats: {
      totalReviews: card.stats.totalReviews + 1,
      correctCount: card.stats.correctCount + (isCorrect ? 1 : 0),
      incorrectCount: card.stats.incorrectCount + (isCorrect ? 0 : 1),
      averageRating: Math.round(
        (card.stats.averageRating * card.stats.totalReviews + grade) /
          (card.stats.totalReviews + 1),
      ),
    },
  };

  const review: SrsReview = {
    cardId: card.id!,
    rating: grade,
    timestamp: now,
    responseTimeMs,
    sessionId,
  };

  return { card: updatedCard, review };
}

/**
 * Grade a card and persist to database in one transaction.
 */
export async function gradeAndPersist(
  card: SrsCard,
  gradeLabel: GradeLabel,
  responseTimeMs: number,
  sessionId: string,
): Promise<ReviewResult> {
  const grade = GRADE_MAP[gradeLabel];
  const { card: updatedCard, review } = gradeCard(card, grade, responseTimeMs, sessionId);

  await db.transaction('rw', [db.srsCards, db.srsReviews], async () => {
    await db.srsCards.put(updatedCard);
    await db.srsReviews.add(review);
  });

  return { card: updatedCard, review };
}

// ─── Card Queries ──────────────────────────────────────

/**
 * Get cards that are due for review (dueDate <= now).
 */
export async function getDueCards(limit?: number): Promise<SrsCard[]> {
  const now = new Date();
  now.setHours(23, 59, 59, 999); // due by end of today

  let query = db.srsCards.where('dueDate').belowOrEqual(now);
  if (limit) {
    // Dexie doesn't support limit on where() directly,
    // we sort and take first N
  }
  const cards = await query.toArray();
  // Sort by dueDate ascending (oldest due first)
  cards.sort((a, b) => {
    const da = a.dueDate instanceof Date ? a.dueDate.getTime() : new Date(a.dueDate).getTime();
    const db = b.dueDate instanceof Date ? b.dueDate.getTime() : new Date(b.dueDate).getTime();
    return da - db;
  });
  return limit ? cards.slice(0, limit) : cards;
}

/**
 * Count how many cards are due today.
 */
export async function countDueCards(): Promise<number> {
  const now = new Date();
  now.setHours(23, 59, 59, 999);
  return db.srsCards.where('dueDate').belowOrEqual(now).count();
}

/**
 * Get new cards (never reviewed) that can be introduced today.
 */
export async function getNewCards(limit: number): Promise<SrsCard[]> {
  return db.srsCards
    .filter((c) => c.repetition === 0 && c.stats.totalReviews === 0)
    .limit(limit)
    .toArray();
}

/**
 * Count total new (unreviewed) cards available.
 */
export async function countNewCards(): Promise<number> {
  return db.srsCards
    .filter((c) => c.repetition === 0 && c.stats.totalReviews === 0)
    .count();
}

// ─── Card Creation ─────────────────────────────────────

/**
 * Create an SRS card from a vocabulary entry.
 */
export function createVocabCard(vocab: Vocabulary): SrsCard {
  const front = vocab.kanji || vocab.kana;
  const backLines: string[] = [];
  if (vocab.kanji) backLines.push(`${vocab.kanji}【${vocab.kana}】`);
  else backLines.push(vocab.kana);
  if (vocab.chineseDefinitions?.length) backLines.push(`中: ${vocab.chineseDefinitions.join('；')}`);
  if (vocab.englishDefinitions?.length) backLines.push(`英: ${vocab.englishDefinitions.join('; ')}`);
  if (vocab.partsOfSpeech?.length) backLines.push(`词性: ${vocab.partsOfSpeech.join(', ')}`);
  if (vocab.falseFriend) {
    backLines.push(`⚠️ 假朋友: 中文「${vocab.falseFriend.chineseWord}」= ${vocab.falseFriend.chineseMeaning}`);
  }

  return {
    vocabId: vocab.id,
    kanjiChar: vocab.kanji || undefined,
    cardType: 'vocabulary',
    deck: vocab.jlptLevel ?? 'unknown',
    interval: 0,
    repetition: 0,
    efactor: 2.5,
    dueDate: new Date(), // available immediately
    stats: {
      totalReviews: 0,
      correctCount: 0,
      incorrectCount: 0,
      averageRating: 0,
    },
    front,
    back: backLines.join('\n'),
    hint: vocab.kana,
    audioUrl: vocab.audioUrl,
    createdAt: new Date(),
  };
}

/**
 * Create an SRS card from a kanji entry.
 */
export function createKanjiCard(kanji: Kanji): SrsCard {
  const backLines: string[] = [];
  backLines.push(`音読み: ${kanji.onYomi.join('、')}`);
  backLines.push(`訓読み: ${kanji.kunYomi.join('、')}`);
  backLines.push(`意味: ${kanji.meanings.join('; ')}`);
  backLines.push(`画数: ${kanji.strokes}`);
  if (kanji.chineseComparison) {
    const cc = kanji.chineseComparison;
    backLines.push(`🇨🇳 中文: ${cc.simplified}(${cc.traditional}) — ${cc.chineseMeaning}`);
    if (cc.falseFriendNote) backLines.push(`⚠️ ${cc.falseFriendNote}`);
  }

  return {
    kanjiChar: kanji.character,
    cardType: 'kanji',
    deck: kanji.jlptLevel ?? 'unknown',
    interval: 0,
    repetition: 0,
    efactor: 2.5,
    dueDate: new Date(),
    stats: {
      totalReviews: 0,
      correctCount: 0,
      incorrectCount: 0,
      averageRating: 0,
    },
    front: kanji.character,
    back: backLines.join('\n'),
    createdAt: new Date(),
  };
}

/**
 * Create an SRS card from a grammar point.
 */
export function createGrammarCard(grammar: GrammarPoint): SrsCard {
  const backLines: string[] = [];

  // Meaning (Chinese + English)
  backLines.push(`説: ${grammar.meaning}`);
  if (grammar.chineseExplanation) {
    // Truncate very long explanations for card back
    const truncated = grammar.chineseExplanation.length > 200
      ? grammar.chineseExplanation.slice(0, 200) + '...'
      : grammar.chineseExplanation;
    backLines.push(`中: ${truncated}`);
  }

  // Structure breakdown
  if (grammar.structure?.parts?.length) {
    const structureStr = grammar.structure.parts
      .map((p) => {
        const label = p.variableName ?? p.text ?? '';
        return label ? `${label}(${p.type})` : p.type;
      })
      .join(' → ');
    backLines.push(`構: ${structureStr}`);
  }

  // Examples (up to 2)
  if (grammar.examples?.length) {
    const exLines = grammar.examples.slice(0, 2).map(
      (ex) => `例: ${ex.japanese}\n   ${ex.reading}\n   ${ex.chinese}`,
    );
    backLines.push(...exLines);
  }

  // Comparison note
  if (grammar.chineseComparison) {
    backLines.push(`⚠️ ${grammar.chineseComparison}`);
  }

  return {
    grammarId: grammar.id,
    cardType: 'grammar',
    deck: grammar.difficulty,
    interval: 0,
    repetition: 0,
    efactor: 2.5,
    dueDate: new Date(),
    stats: {
      totalReviews: 0,
      correctCount: 0,
      incorrectCount: 0,
      averageRating: 0,
    },
    front: grammar.pattern,
    back: backLines.join('\n'),
    createdAt: new Date(),
  };
}

/**
 * Batch-create SRS cards from vocabulary list. Skips duplicates.
 */
export async function batchCreateVocabCards(vocabList: Vocabulary[]): Promise<number> {
  const existingVocabIds = new Set(
    (await db.srsCards.filter((c) => c.cardType === 'vocabulary' && !!c.vocabId).toArray()).map(
      (c) => c.vocabId,
    ),
  );

  const newCards: SrsCard[] = [];
  for (const vocab of vocabList) {
    if (vocab.id && !existingVocabIds.has(vocab.id)) {
      newCards.push(createVocabCard(vocab));
      existingVocabIds.add(vocab.id);
    }
  }

  if (newCards.length > 0) {
    await db.srsCards.bulkAdd(newCards);
  }

  return newCards.length;
}

/**
 * Batch-create SRS cards from kanji list. Skips duplicates.
 */
export async function batchCreateKanjiCards(kanjiList: Kanji[]): Promise<number> {
  const existingChars = new Set(
    (await db.srsCards.filter((c) => c.cardType === 'kanji' && !!c.kanjiChar).toArray()).map(
      (c) => c.kanjiChar,
    ),
  );

  const newCards: SrsCard[] = [];
  for (const kanji of kanjiList) {
    if (!existingChars.has(kanji.character)) {
      newCards.push(createKanjiCard(kanji));
      existingChars.add(kanji.character);
    }
  }

  if (newCards.length > 0) {
    await db.srsCards.bulkAdd(newCards);
  }

  return newCards.length;
}

/**
 * Batch-create SRS cards from grammar point list. Skips duplicates.
 */
export async function batchCreateGrammarCards(grammarList: GrammarPoint[]): Promise<number> {
  const existingIds = new Set(
    (await db.srsCards.filter((c) => c.cardType === 'grammar' && !!c.grammarId).toArray()).map(
      (c) => c.grammarId,
    ),
  );

  const newCards: SrsCard[] = [];
  for (const grammar of grammarList) {
    if (!existingIds.has(grammar.id)) {
      newCards.push(createGrammarCard(grammar));
      existingIds.add(grammar.id);
    }
  }

  if (newCards.length > 0) {
    await db.srsCards.bulkAdd(newCards);
  }

  return newCards.length;
}

// ─── Session Helpers ───────────────────────────────────

/**
 * Generate a unique session ID for grouping reviews.
 */
export function createSessionId(): string {
  return `srs-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Get today's review count for a user.
 */
export async function getTodayReviewCount(): Promise<number> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return db.srsReviews.where('timestamp').aboveOrEqual(today).count();
}

/**
 * Get today's accuracy (percentage of correct reviews).
 */
export async function getTodayAccuracy(): Promise<number> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const reviews = await db.srsReviews.where('timestamp').aboveOrEqual(today).toArray();
  if (reviews.length === 0) return 0;
  const correct = reviews.filter((r) => r.rating >= 3).length;
  return Math.round((correct / reviews.length) * 100);
}
