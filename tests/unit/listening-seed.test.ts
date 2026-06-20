/**
 * Listening seed data integrity tests.
 */
import { describe, it, expect } from 'vitest';
import { coreListeningSeed } from '@/lib/data/listening-seed';

describe('coreListeningSeed', () => {
  it('contains at least 35 exercises', () => {
    expect(coreListeningSeed.length).toBeGreaterThanOrEqual(35);
  });

  it('every exercise has required fields', () => {
    for (const ex of coreListeningSeed) {
      expect(ex.id).toBeTruthy();
      expect(ex.audioText).toBeTruthy();
      expect(ex.chineseText).toBeTruthy();
      expect(ex.type).toMatch(/^(dictation|discrimination|number)$/);
      expect(ex.level).toMatch(/^N[45]$/);
      expect(ex.tags).toBeDefined();
      expect(ex.tags.length).toBeGreaterThan(0);
    }
  });

  it('all exercises have unique IDs', () => {
    const ids = coreListeningSeed.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has both N5 and N4 exercises', () => {
    const n5 = coreListeningSeed.filter((e) => e.level === 'N5');
    const n4 = coreListeningSeed.filter((e) => e.level === 'N4');
    expect(n5.length).toBeGreaterThan(0);
    expect(n4.length).toBeGreaterThan(0);
  });

  it('has all three exercise types', () => {
    const types = new Set(coreListeningSeed.map((e) => e.type));
    expect(types.has('dictation')).toBe(true);
    expect(types.has('discrimination')).toBe(true);
    expect(types.has('number')).toBe(true);
  });

  it('dictation exercises have correctAnswer and no options/correctIndex', () => {
    const dictation = coreListeningSeed.filter((e) => e.type === 'dictation');
    expect(dictation.length).toBeGreaterThanOrEqual(12);
    for (const ex of dictation) {
      expect(ex.correctAnswer).toBeTruthy();
      expect(ex.options).toBeUndefined();
      expect(ex.correctIndex).toBeUndefined();
    }
  });

  it('MC exercises (discrimination + number) have options and correctIndex, no correctAnswer', () => {
    const mc = coreListeningSeed.filter((e) => e.type !== 'dictation');
    expect(mc.length).toBeGreaterThanOrEqual(20);
    for (const ex of mc) {
      expect(ex.options).toBeDefined();
      expect(ex.options!.length).toBeGreaterThanOrEqual(3);
      expect(typeof ex.correctIndex).toBe('number');
      expect(ex.correctIndex!).toBeGreaterThanOrEqual(0);
      expect(ex.correctIndex!).toBeLessThan(ex.options!.length);
      expect(ex.correctAnswer).toBeUndefined();
    }
  });

  it('has dictation exercises in both N5 and N4', () => {
    const n5 = coreListeningSeed.filter((e) => e.type === 'dictation' && e.level === 'N5');
    const n4 = coreListeningSeed.filter((e) => e.type === 'dictation' && e.level === 'N4');
    expect(n5.length).toBeGreaterThanOrEqual(5);
    expect(n4.length).toBeGreaterThanOrEqual(4);
  });

  it('has discrimination exercises in both N5 and N4', () => {
    const n5 = coreListeningSeed.filter((e) => e.type === 'discrimination' && e.level === 'N5');
    const n4 = coreListeningSeed.filter((e) => e.type === 'discrimination' && e.level === 'N4');
    expect(n5.length).toBeGreaterThanOrEqual(5);
    expect(n4.length).toBeGreaterThanOrEqual(4);
  });

  it('has number exercises in both N5 and N4', () => {
    const n5 = coreListeningSeed.filter((e) => e.type === 'number' && e.level === 'N5');
    const n4 = coreListeningSeed.filter((e) => e.type === 'number' && e.level === 'N4');
    expect(n5.length).toBeGreaterThanOrEqual(3);
    expect(n4.length).toBeGreaterThanOrEqual(3);
  });

  it('all IDs follow the listen-{type}-{level}-{NNN} convention', () => {
    for (const ex of coreListeningSeed) {
      expect(ex.id).toMatch(/^listen-(dict|disc|num)-n[45]-\d{3}$/);
    }
  });
});
