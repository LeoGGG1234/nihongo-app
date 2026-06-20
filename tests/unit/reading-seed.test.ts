/**
 * Reading seed data integrity tests.
 */
import { describe, it, expect } from 'vitest';
import { coreReadingSeed } from '@/lib/data/reading-seed';

describe('coreReadingSeed', () => {
  it('contains at least 15 passages', () => {
    expect(coreReadingSeed.length).toBeGreaterThanOrEqual(15);
  });

  it('every passage has required fields', () => {
    for (const p of coreReadingSeed) {
      expect(p.id).toBeTruthy();
      expect(p.title).toBeTruthy();
      expect(p.titleZh).toBeTruthy();
      expect(p.level).toBeTruthy();
      expect(p.content).toBeTruthy();
      expect(p.content.length).toBeGreaterThan(50);
      expect(p.furiganaMap).toBeDefined();
      expect(p.vocabulary).toBeDefined();
      expect(p.vocabulary.length).toBeGreaterThan(0);
      expect(p.questions).toBeDefined();
      expect(p.questions.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('all passages have unique IDs', () => {
    const ids = coreReadingSeed.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('all passages have valid level', () => {
    const valid = ['N5', 'N4'];
    for (const p of coreReadingSeed) {
      expect(valid).toContain(p.level);
    }
  });

  it('has both N5 and N4 passages', () => {
    const n5 = coreReadingSeed.filter((p) => p.level === 'N5');
    const n4 = coreReadingSeed.filter((p) => p.level === 'N4');
    expect(n5.length).toBeGreaterThan(0);
    expect(n4.length).toBeGreaterThan(0);
  });

  it('all vocab entries have required fields', () => {
    for (const p of coreReadingSeed) {
      for (const v of p.vocabulary) {
        expect(v.word).toBeTruthy();
        expect(v.reading).toBeTruthy();
        expect(v.meaning).toBeTruthy();
        expect(typeof v.index).toBe('number');
      }
    }
  });

  it('all questions have required fields and valid correctIndex', () => {
    for (const p of coreReadingSeed) {
      for (const q of p.questions) {
        expect(q.id).toBeTruthy();
        expect(q.question).toBeTruthy();
        expect(q.options).toBeDefined();
        expect(q.options.length).toBeGreaterThanOrEqual(2);
        expect(typeof q.correctIndex).toBe('number');
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
        expect(q.explanation).toBeTruthy();
      }
    }
  });

  it('furiganaMap keys are found in passage content', () => {
    for (const p of coreReadingSeed) {
      for (const kanji of Object.keys(p.furiganaMap)) {
        // The kanji sequence should appear in the content
        expect(p.content).toContain(kanji);
      }
    }
  });
});
