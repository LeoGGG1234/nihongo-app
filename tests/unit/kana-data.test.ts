import { describe, it, expect } from 'vitest';
import {
  allKana,
  getBasicHiragana,
  getBasicKatakana,
  getKanaById,
  getKanaByType,
} from '@/lib/data/kana-data';

describe('Kana Data', () => {
  it('contains all basic hiragana (46 seion + n)', () => {
    const basic = getBasicHiragana();
    expect(basic.length).toBe(46); // 5×9 + 1 ん
  });

  it('contains all basic katakana (46 seion + n)', () => {
    const basic = getBasicKatakana();
    expect(basic.length).toBe(46);
  });

  it('has hiragana and katakana variants', () => {
    const hiragana = getKanaByType('hiragana');
    const katakana = getKanaByType('katakana');
    expect(hiragana.length).toBeGreaterThan(46); // includes dakuon/yoon
    expect(katakana.length).toBeGreaterThan(46);
  });

  it('getKanaById returns correct kana', () => {
    const kana = getKanaById('hiragana-a');
    expect(kana).toBeDefined();
    expect(kana!.character).toBe('あ');
    expect(kana!.romanji).toBe('a');
  });

  it('hiragana derivation from kanji', () => {
    const a = getKanaById('hiragana-a');
    expect(a?.derivationFromKanji?.kanji).toBe('安');
    expect(a?.derivationFromKanji?.chineseReading).toBe('ān');
  });

  it('total kana count is comprehensive', () => {
    expect(allKana.length).toBeGreaterThan(150); // 46×2 basic + dakuon + yoon + handakuon
  });

  it('all kana have required fields', () => {
    for (const kana of allKana) {
      expect(kana.id).toBeTruthy();
      expect(kana.character).toBeTruthy();
      expect(kana.romanji).toBeTruthy();
      expect(kana.type).toMatch(/^(hiragana|katakana)$/);
      expect(kana.strokeCount).toBeGreaterThan(0);
    }
  });

  it('dakuon has correct category', () => {
    const ga = getKanaById('hiragana-ga');
    expect(ga?.category).toBe('dakuon');
    expect(ga?.character).toBe('が');
  });

  it('yoon has correct category', () => {
    const kya = getKanaById('hiragana-kya');
    expect(kya?.category).toBe('yoon');
    expect(kya?.character).toBe('きゃ');
  });
});
