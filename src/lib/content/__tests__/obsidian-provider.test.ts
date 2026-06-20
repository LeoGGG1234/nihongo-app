/**
 * Obsidian provider unit tests.
 * Tests fetch behavior, normalization, and error handling.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  ObsidianVocabProvider,
  ObsidianKanjiProvider,
  ObsidianGrammarProvider,
} from '../providers/obsidian-provider';

// ─── Helpers ─────────────────────────────────────────

function mockFetch(response: { ok: boolean; json: () => Promise<any> }) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
}

function mockFetchError() {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));
}

// ─── Tests ───────────────────────────────────────────

describe('ObsidianVocabProvider', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('declares sync_always strategy', () => {
    const provider = new ObsidianVocabProvider();
    expect(provider.strategy).toBe('sync_always');
    expect(provider.priority).toBe(100); // OBSIDIAN
  });

  it('returns an empty array when fetch fails (404)', async () => {
    mockFetch({ ok: false, json: async () => [] });

    const provider = new ObsidianVocabProvider();
    const result = await provider.load();

    expect(result).toEqual([]);
  });

  it('returns an empty array on network error', async () => {
    mockFetchError();

    const provider = new ObsidianVocabProvider();
    const result = await provider.load();

    expect(result).toEqual([]);
  });

  it('parses valid vocabulary JSON and normalizes pitchAccent → accent', async () => {
    mockFetch({
      ok: true,
      json: async () => [
        {
          id: 'obsidian-001',
          kanji: '勉強',
          kana: 'べんきょう',
          englishDefinitions: ['study'],
          chineseDefinitions: ['学习'],
          partsOfSpeech: ['noun', 'suru-verb'],
          jlptLevel: 'N5',
          isCommon: true,
          tags: ['education'],
          pitchAccent: 3,
        },
      ],
    });

    const provider = new ObsidianVocabProvider();
    const result = await provider.load();

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('obsidian-001');
    expect(result[0].kanji).toBe('勉強');
    expect(result[0].accent).toBe(3); // pitchAccent → accent
    expect(result[0].jlptLevel).toBe('N5');
  });

  it('handles empty JSON array', async () => {
    mockFetch({ ok: true, json: async () => [] });

    const provider = new ObsidianVocabProvider();
    const result = await provider.load();

    expect(result).toEqual([]);
  });

  it('handles malformed JSON gracefully (missing fields)', async () => {
    mockFetch({
      ok: true,
      json: async () => [
        {
          id: 'minimal',
          kana: 'みず',
          // missing many fields
        },
      ],
    });

    const provider = new ObsidianVocabProvider();
    const result = await provider.load();

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('minimal');
    expect(result[0].kana).toBe('みず');
    expect(result[0].englishDefinitions).toEqual([]); // defaulted
    expect(result[0].partsOfSpeech).toEqual([]); // defaulted
    expect(result[0].isCommon).toBe(false); // defaulted
  });

  it('caches result across multiple load() calls', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ id: 'cached', kana: 'テスト' }],
    });
    vi.stubGlobal('fetch', fetchMock);

    const provider = new ObsidianVocabProvider();

    await provider.load();
    await provider.load();
    await provider.load();

    // fetch should only be called once due to caching
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('preserves example sentences and falseFriend data', async () => {
    mockFetch({
      ok: true,
      json: async () => [
        {
          id: 'obsidian-002',
          kanji: '手紙',
          kana: 'てがみ',
          englishDefinitions: ['letter'],
          chineseDefinitions: ['信'],
          partsOfSpeech: ['noun'],
          jlptLevel: 'N5',
          isCommon: true,
          tags: ['communication'],
          falseFriend: {
            chineseWord: '手纸',
            chineseMeaning: 'toilet paper',
            note: '日语「手紙」= 信，中文「手纸」= 卫生纸',
          },
          exampleSentences: [
            {
              japanese: '手紙を書きます。',
              furigana: '手紙[てがみ]を書[か]きます。',
              english: 'I write a letter.',
              chinese: '我写信。',
            },
          ],
        },
      ],
    });

    const provider = new ObsidianVocabProvider();
    const result = await provider.load();

    expect(result[0].falseFriend).toBeDefined();
    expect(result[0].falseFriend!.chineseWord).toBe('手纸');
    expect(result[0].exampleSentences).toHaveLength(1);
    expect(result[0].exampleSentences![0].chinese).toBe('我写信。');
  });
});

describe('ObsidianKanjiProvider', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('declares sync_always strategy', () => {
    const provider = new ObsidianKanjiProvider();
    expect(provider.strategy).toBe('sync_always');
  });

  it('returns an empty array when fetch fails', async () => {
    mockFetch({ ok: false, json: async () => [] });

    const provider = new ObsidianKanjiProvider();
    const result = await provider.load();

    expect(result).toEqual([]);
  });

  it('parses valid kanji JSON correctly', async () => {
    mockFetch({
      ok: true,
      json: async () => [
        {
          character: '食',
          strokes: 9,
          grade: 2,
          jlptLevel: 'N5',
          onYomi: ['ショク'],
          kunYomi: ['た.べる', 'く.う'],
          meanings: ['eat', 'food'],
          chineseComparison: {
            simplified: '食',
            traditional: '食',
            chineseMeaning: '吃',
            relationship: 'same',
          },
          radical: '食',
          parts: ['食'],
        },
      ],
    });

    const provider = new ObsidianKanjiProvider();
    const result = await provider.load();

    expect(result).toHaveLength(1);
    expect(result[0].character).toBe('食');
    expect(result[0].strokes).toBe(9);
    expect(result[0].onYomi).toEqual(['ショク']);
    expect(result[0].kunYomi).toEqual(['た.べる', 'く.う']);
    expect(result[0].chineseComparison?.relationship).toBe('same');
    expect(result[0].chineseComparison?.chineseMeaning).toBe('吃');
  });

  it('handles missing optional fields', async () => {
    mockFetch({
      ok: true,
      json: async () => [
        {
          character: '一',
          strokes: 1,
          grade: 1,
          meanings: ['one'],
          radical: '一',
        },
      ],
    });

    const provider = new ObsidianKanjiProvider();
    const result = await provider.load();

    expect(result[0].onYomi).toEqual([]);
    expect(result[0].kunYomi).toEqual([]);
    expect(result[0].parts).toEqual([]);
    expect(result[0].chineseComparison).toBeUndefined();
  });
});

describe('ObsidianGrammarProvider', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('declares sync_always strategy', () => {
    const provider = new ObsidianGrammarProvider();
    expect(provider.strategy).toBe('sync_always');
  });

  it('returns an empty array when fetch fails', async () => {
    mockFetch({ ok: false, json: async () => [] });

    const provider = new ObsidianGrammarProvider();
    const result = await provider.load();

    expect(result).toEqual([]);
  });

  it('returns an empty array on network error', async () => {
    mockFetchError();

    const provider = new ObsidianGrammarProvider();
    const result = await provider.load();

    expect(result).toEqual([]);
  });

  it('passes through grammar JSON as-is', async () => {
    const grammarData = [
      {
        id: 'grammar-001',
        pattern: '～は～です',
        meaning: 'A is B',
        chineseExplanation: 'A 是 B',
        englishExplanation: 'A is B',
        difficulty: 'N5',
        structure: { parts: [{ type: 'variable', variableName: 'topic' }, { type: 'particle', text: 'は' }] },
        examples: [{ japanese: '私は学生です。', reading: 'わたしはがくせいです。', english: 'I am a student.', chinese: '我是学生。' }],
        relatedPoints: [],
      },
    ];

    mockFetch({ ok: true, json: async () => grammarData });

    const provider = new ObsidianGrammarProvider();
    const result = await provider.load();

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('grammar-001');
    expect(result[0].pattern).toBe('～は～です');
    expect(result[0].difficulty).toBe('N5');
  });
});
