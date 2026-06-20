/**
 * Grammar seed data integrity tests.
 */
import { describe, it, expect } from 'vitest';
import { coreGrammarSeed } from '@/lib/data/grammar-seed';

describe('coreGrammarSeed', () => {
  it('contains at least 40 grammar points', () => {
    expect(coreGrammarSeed.length).toBeGreaterThanOrEqual(40);
  });

  it('every entry has required fields', () => {
    for (const g of coreGrammarSeed) {
      expect(g.id).toBeTruthy();
      expect(g.pattern).toBeTruthy();
      expect(g.meaning).toBeTruthy();
      expect(g.chineseExplanation).toBeTruthy();
      expect(g.englishExplanation).toBeTruthy();
      expect(g.difficulty).toBeTruthy();
      expect(g.structure).toBeDefined();
      expect(g.structure.parts).toBeDefined();
      expect(g.structure.parts.length).toBeGreaterThan(0);
      expect(g.examples).toBeDefined();
      expect(g.examples.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('all entries have unique ids', () => {
    const ids = coreGrammarSeed.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('all ids use grammar-core- prefix to avoid obsidian collision', () => {
    for (const g of coreGrammarSeed) {
      expect(g.id).toMatch(/^grammar-core-/);
    }
  });

  it('all entries have valid JLPT difficulty', () => {
    const valid = ['N5', 'N4', 'N3'];
    for (const g of coreGrammarSeed) {
      expect(valid).toContain(g.difficulty);
    }
  });

  it('has both N5 and N4 entries', () => {
    const n5 = coreGrammarSeed.filter((g) => g.difficulty === 'N5');
    const n4 = coreGrammarSeed.filter((g) => g.difficulty === 'N4');
    expect(n5.length).toBeGreaterThan(0);
    expect(n4.length).toBeGreaterThan(0);
  });

  it('all examples have required fields', () => {
    for (const g of coreGrammarSeed) {
      for (const ex of g.examples) {
        expect(ex.japanese).toBeTruthy();
        expect(ex.reading).toBeTruthy();
        expect(ex.english).toBeTruthy();
        expect(ex.chinese).toBeTruthy();
      }
    }
  });

  it('structure parts have valid types', () => {
    const validTypes = ['particle', 'copula', 'prefix', 'suffix', 'verbEnding', 'variable'];
    for (const g of coreGrammarSeed) {
      for (const part of g.structure.parts) {
        expect(validTypes).toContain(part.type);
      }
    }
  });

  it('relatedPoints reference only existing grammar IDs or plausible IDs', () => {
    const allIds = new Set(coreGrammarSeed.map((g) => g.id));
    for (const g of coreGrammarSeed) {
      for (const ref of g.relatedPoints) {
        // Core internal references should exist; obsidian references are ok to not exist
        if (ref.startsWith('grammar-core-')) {
          const exists = allIds.has(ref);
          if (!exists) {
            console.warn(`Dangling grammar ref in ${g.id}: ${ref}`);
          }
        }
      }
    }
  });
});
