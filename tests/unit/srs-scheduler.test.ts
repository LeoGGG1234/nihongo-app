/**
 * SM-2 SRS Scheduler unit tests.
 * Tests the core grading algorithm and card creation logic.
 */

import { describe, it, expect } from 'vitest';
import {
  gradeCard,
  createVocabCard,
  createKanjiCard,
  createSessionId,
  GRADE_MAP,
} from '@/lib/srs/scheduler';
import type { SrsCard, Vocabulary, Kanji } from '@/db/types';

// Helper: create a fresh SRS card
function makeCard(overrides: Partial<SrsCard> = {}): SrsCard {
  return {
    id: 1,
    cardType: 'vocabulary',
    deck: 'N5',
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
    front: '食べる',
    back: 'to eat',
    hint: 'たべる',
    createdAt: new Date(),
    ...overrides,
  };
}

// Helper: make a test vocabulary entry
function makeVocab(overrides: Partial<Vocabulary> = {}): Vocabulary {
  return {
    id: 'test-001',
    kanji: '食べる',
    kana: 'たべる',
    englishDefinitions: ['to eat'],
    chineseDefinitions: ['吃'],
    partsOfSpeech: ['verb', 'ichidan'],
    jlptLevel: 'N5',
    isCommon: true,
    tags: ['food'],
    ...overrides,
  };
}

function makeKanji(overrides: Partial<Kanji> = {}): Kanji {
  return {
    character: '食',
    strokes: 9,
    grade: 2,
    jlptLevel: 'N5',
    onYomi: ['ショク'],
    kunYomi: ['た.べる'],
    meanings: ['eat', 'food'],
    radical: '食',
    parts: ['食'],
    ...overrides,
  };
}

// ─── SM-2 Algorithm Tests ────────────────────────

describe('gradeCard', () => {
  it('resets interval to 1 and repetition to 0 on grade 0 (again)', () => {
    const card = makeCard({ interval: 10, repetition: 3, efactor: 2.5 });
    const { card: updated } = gradeCard(card, 0, 2000, 'test-session');

    expect(updated.interval).toBe(1);
    expect(updated.repetition).toBe(0);
    expect(updated.efactor).toBeLessThan(2.5); // EF decreases on failure
    expect(updated.dueDate.getTime()).toBeGreaterThan(Date.now() - 86400000); // due tomorrow
  });

  it('sets interval=1 and repetition=1 on first correct answer', () => {
    const card = makeCard({ interval: 0, repetition: 0, efactor: 2.5 });
    const { card: updated } = gradeCard(card, 4, 3000, 'test-session');

    expect(updated.interval).toBe(1);
    expect(updated.repetition).toBe(1);
  });

  it('sets interval=6 and repetition=2 on second correct answer (grade 3+)', () => {
    const card = makeCard({ interval: 1, repetition: 1, efactor: 2.5 });
    const { card: updated } = gradeCard(card, 4, 1500, 'test-session');

    expect(updated.interval).toBe(6);
    expect(updated.repetition).toBe(2);
  });

  it('multiplies interval by efactor on subsequent correct answers', () => {
    const card = makeCard({ interval: 6, repetition: 2, efactor: 2.5 });
    const { card: updated } = gradeCard(card, 4, 1000, 'test-session');

    expect(updated.interval).toBe(15); // 6 * 2.5 = 15
    expect(updated.repetition).toBe(3);
  });

  it('never lets efactor drop below 1.3', () => {
    const card = makeCard({ interval: 1, repetition: 0, efactor: 1.3 });
    const { card: updated } = gradeCard(card, 0, 2000, 'test-session');

    expect(updated.efactor).toBeGreaterThanOrEqual(1.3);
  });

  it('increments review stats correctly on correct answer', () => {
    const card = makeCard();
    const { card: updated } = gradeCard(card, 5, 500, 'test-session');

    expect(updated.stats.totalReviews).toBe(1);
    expect(updated.stats.correctCount).toBe(1);
    expect(updated.stats.incorrectCount).toBe(0);
    expect(updated.stats.averageRating).toBe(5);
  });

  it('increments review stats correctly on incorrect answer', () => {
    const card = makeCard();
    const { card: updated } = gradeCard(card, 1, 5000, 'test-session');

    expect(updated.stats.totalReviews).toBe(1);
    expect(updated.stats.correctCount).toBe(0);
    expect(updated.stats.incorrectCount).toBe(1);
    expect(updated.stats.averageRating).toBe(1);
  });

  it('sets dueDate based on interval', () => {
    const card = makeCard({ interval: 0, repetition: 0, efactor: 2.5 });
    const { card: updated } = gradeCard(card, 5, 1000, 'test-session');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expectedDue = new Date(today);
    expectedDue.setDate(expectedDue.getDate() + 1); // interval=1 means due tomorrow

    expect(updated.dueDate.getTime()).toBe(expectedDue.getTime());
  });

  it('creates a review record with correct fields', () => {
    const card = makeCard({ id: 42 });
    const { review } = gradeCard(card, 3, 2500, 'session-abc');

    expect(review.cardId).toBe(42);
    expect(review.rating).toBe(3);
    expect(review.responseTimeMs).toBe(2500);
    expect(review.sessionId).toBe('session-abc');
    expect(review.timestamp).toBeInstanceOf(Date);
  });
});

// ─── Card Creation Tests ─────────────────────────

describe('createVocabCard', () => {
  it('creates an SRS card from a vocabulary entry', () => {
    const vocab = makeVocab();
    const card = createVocabCard(vocab);

    expect(card.cardType).toBe('vocabulary');
    expect(card.vocabId).toBe('test-001');
    expect(card.deck).toBe('N5');
    expect(card.front).toBe('食べる');
    expect(card.hint).toBe('たべる');
    expect(card.efactor).toBe(2.5);
    expect(card.interval).toBe(0);
    expect(card.repetition).toBe(0);
    expect(card.stats.totalReviews).toBe(0);
  });

  it('includes Chinese definitions when available', () => {
    const vocab = makeVocab({ chineseDefinitions: ['吃'] });
    const card = createVocabCard(vocab);

    expect(card.back).toContain('中: 吃');
  });

  it('includes English definitions', () => {
    const vocab = makeVocab({ englishDefinitions: ['to eat'] });
    const card = createVocabCard(vocab);

    expect(card.back).toContain('英: to eat');
  });

  it('includes false friend warning when present', () => {
    const vocab = makeVocab({
      falseFriend: {
        chineseWord: '勉强',
        chineseMeaning: '不情愿',
        note: '中文「勉强」≠ 日语「勉強」',
      },
    });
    const card = createVocabCard(vocab);

    expect(card.back).toContain('⚠️');
    expect(card.back).toContain('假朋友');
    expect(card.back).toContain('勉强');
  });

  it('uses kana as front when kanji is empty', () => {
    const vocab = makeVocab({ kanji: '', kana: 'べんきょう' });
    const card = createVocabCard(vocab);

    expect(card.front).toBe('べんきょう');
  });

  it('is due immediately (dueDate is now)', () => {
    const vocab = makeVocab();
    const card = createVocabCard(vocab);

    expect(card.dueDate.getTime()).toBeLessThanOrEqual(Date.now());
  });
});

describe('createKanjiCard', () => {
  it('creates an SRS card from a kanji entry', () => {
    const kanji = makeKanji();
    const card = createKanjiCard(kanji);

    expect(card.cardType).toBe('kanji');
    expect(card.kanjiChar).toBe('食');
    expect(card.front).toBe('食');
    expect(card.back).toContain('音読み');
    expect(card.back).toContain('ショク');
    expect(card.back).toContain('訓読み');
  });

  it('includes Chinese comparison when available', () => {
    const kanji = makeKanji({
      chineseComparison: {
        simplified: '食',
        traditional: '食',
        chineseMeaning: '吃',
        relationship: 'same',
      },
    });
    const card = createKanjiCard(kanji);

    expect(card.back).toContain('🇨🇳 中文');
    expect(card.back).toContain('吃');
  });

  it('includes false friend note in Chinese comparison', () => {
    const kanji = makeKanji({
      chineseComparison: {
        simplified: '本',
        traditional: '本',
        chineseMeaning: '本子',
        relationship: 'different',
        falseFriendNote: '中文「本」≠ 日语「本」(book)',
      },
    });
    const card = createKanjiCard(kanji);

    expect(card.back).toContain('⚠️');
    expect(card.back).toContain('中文「本」≠ 日语「本」');
  });
});

// ─── Grade Map Tests ─────────────────────────────

describe('GRADE_MAP', () => {
  it('maps "again" to 0', () => {
    expect(GRADE_MAP.again).toBe(0);
  });

  it('maps "hard" to 3', () => {
    expect(GRADE_MAP.hard).toBe(3);
  });

  it('maps "good" to 4', () => {
    expect(GRADE_MAP.good).toBe(4);
  });

  it('maps "easy" to 5', () => {
    expect(GRADE_MAP.easy).toBe(5);
  });
});

// ─── Session ID Tests ────────────────────────────

describe('createSessionId', () => {
  it('generates a unique session ID', () => {
    const id1 = createSessionId();
    const id2 = createSessionId();

    expect(id1).not.toBe(id2);
    expect(id1).toMatch(/^srs-\d+-[a-z0-9]+$/);
  });
});
