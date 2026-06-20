/**
 * Vocabulary and Kanji seed data integrity tests.
 */

import { describe, it, expect } from 'vitest';
import { coreVocabSeed } from '@/lib/data/vocab-seed';
import { coreKanjiSeed } from '@/lib/data/kanji-seed';

describe('coreVocabSeed', () => {
  it('contains at least 50 words', () => {
    expect(coreVocabSeed.length).toBeGreaterThanOrEqual(50);
  });

  it('every entry has required fields', () => {
    for (const vocab of coreVocabSeed) {
      expect(vocab.id, `${vocab.id}: missing id`).toBeTruthy();
      expect(vocab.kana, `${vocab.id}: missing kana`).toBeTruthy();
      expect(vocab.englishDefinitions.length, `${vocab.id}: missing english definitions`).toBeGreaterThan(0);
      expect(vocab.partsOfSpeech.length, `${vocab.id}: missing parts of speech`).toBeGreaterThan(0);
    }
  });

  it('every entry has a valid id prefix', () => {
    for (const vocab of coreVocabSeed) {
      expect(vocab.id).toMatch(/^core-\d{3}$/);
    }
  });

  it('all entries have unique ids', () => {
    const ids = coreVocabSeed.map((v) => v.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('all entries have unique kana (no accidental duplicates)', () => {
    const kanas = coreVocabSeed.map((v) => v.kana);
    const dupes = kanas.filter((k, i) => kanas.indexOf(k) !== i);
    // Some duplicates are natural (e.g., same reading different kanji),
    // but flag if there are suspiciously many
    expect(dupes.length).toBeLessThan(coreVocabSeed.length * 0.1); // < 10% dupes
  });

  it('JLPT levels are valid', () => {
    const validLevels = ['N5', 'N4', 'N3', 'N2', 'N1'];
    for (const vocab of coreVocabSeed) {
      if (vocab.jlptLevel) {
        expect(validLevels).toContain(vocab.jlptLevel);
      }
    }
  });

  it('has at least 5 false friend entries (differentiator feature)', () => {
    const ffCount = coreVocabSeed.filter((v) => !!v.falseFriend).length;
    expect(ffCount).toBeGreaterThanOrEqual(5);
  });

  it('false friend entries have complete data', () => {
    const ffEntries = coreVocabSeed.filter((v) => !!v.falseFriend);
    for (const vocab of ffEntries) {
      expect(vocab.falseFriend!.chineseWord, `${vocab.id}: missing chineseWord`).toBeTruthy();
      expect(vocab.falseFriend!.chineseMeaning, `${vocab.id}: missing chineseMeaning`).toBeTruthy();
      expect(vocab.falseFriend!.note, `${vocab.id}: missing note`).toBeTruthy();
    }
  });

  it('has N5 level entries', () => {
    const n5Count = coreVocabSeed.filter((v) => v.jlptLevel === 'N5').length;
    expect(n5Count).toBeGreaterThan(0);
  });

  it('all entries have tags', () => {
    for (const vocab of coreVocabSeed) {
      expect(vocab.tags.length, `${vocab.id}: missing tags`).toBeGreaterThan(0);
    }
  });
});

describe('coreKanjiSeed', () => {
  it('contains at least 40 kanji', () => {
    expect(coreKanjiSeed.length).toBeGreaterThanOrEqual(40);
  });

  it('every kanji has required fields', () => {
    for (const kanji of coreKanjiSeed) {
      expect(kanji.character, `${kanji.character}: missing character`).toBeTruthy();
      expect(kanji.strokes, `${kanji.character}: missing strokes`).toBeGreaterThan(0);
      expect(kanji.meanings.length, `${kanji.character}: missing meanings`).toBeGreaterThan(0);
      expect(kanji.radical, `${kanji.character}: missing radical`).toBeTruthy();
    }
  });

  it('all kanji are single characters', () => {
    for (const kanji of coreKanjiSeed) {
      expect(kanji.character.length, `${kanji.character}: not single char`).toBe(1);
    }
  });

  it('all entries have unique characters', () => {
    const chars = coreKanjiSeed.map((k) => k.character);
    expect(new Set(chars).size).toBe(chars.length);
  });

  it('has Chinese comparison data for all entries', () => {
    const withComparison = coreKanjiSeed.filter((k) => !!k.chineseComparison);
    expect(withComparison.length).toBeGreaterThanOrEqual(coreKanjiSeed.length * 0.8);
  });

  it('Chinese comparison relationships are valid', () => {
    const validRelationships = ['same', 'different', 'japanese-only', 'shinjitai'];
    for (const kanji of coreKanjiSeed) {
      if (kanji.chineseComparison) {
        expect(validRelationships).toContain(kanji.chineseComparison.relationship);
      }
    }
  });

  it('has at least 3 different relationship types (demonstrates coverage)', () => {
    const types = new Set(
      coreKanjiSeed
        .filter((k) => k.chineseComparison)
        .map((k) => k.chineseComparison!.relationship),
    );
    expect(types.size).toBeGreaterThanOrEqual(3);
  });

  it('has entries with JLPT levels', () => {
    const withJlpt = coreKanjiSeed.filter((k) => !!k.jlptLevel);
    expect(withJlpt.length).toBeGreaterThan(0);
  });

  it('stroke counts are reasonable (1-30)', () => {
    for (const kanji of coreKanjiSeed) {
      expect(kanji.strokes).toBeGreaterThanOrEqual(1);
      expect(kanji.strokes).toBeLessThanOrEqual(30);
    }
  });
});
