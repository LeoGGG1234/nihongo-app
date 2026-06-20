/**
 * Obsidian vault content providers.
 *
 * These providers fetch JSON files produced by `scripts/build-from-obsidian.ts`,
 * served as static assets from `public/data/`. Each provider gracefully returns
 * an empty array when the file is missing (user hasn't run the sync script yet).
 */
import type { Vocabulary, Kanji, GrammarPoint } from '@/db/types';
import type { ContentProvider } from '../provider';
import { PRIORITY } from '../provider';

// ─── Raw Obsidian JSON shapes ───────────────────────────

interface ObsidianVocabEntry {
  id: string;
  kanji: string;
  kana: string;
  romanji?: string;
  englishDefinitions: string[];
  chineseDefinitions?: string[];
  partsOfSpeech: string[];
  jlptLevel?: string;
  isCommon: boolean;
  tags: string[];
  exampleSentences?: Array<{
    japanese: string;
    furigana: string;
    english: string;
    chinese?: string;
  }>;
  falseFriend?: {
    chineseWord: string;
    chineseMeaning: string;
    note: string;
  };
  pitchAccent?: number;
}

interface ObsidianKanjiEntry {
  character: string;
  strokes: number;
  grade: number;
  jlptLevel?: string;
  onYomi: string[];
  kunYomi: string[];
  meanings: string[];
  chineseComparison?: {
    simplified: string;
    traditional: string;
    chineseMeaning: string;
    relationship: 'same' | 'different' | 'japanese-only' | 'shinjitai';
    falseFriendNote?: string;
  };
  radical: string;
  parts: string[];
}

// ─── Vocabulary Provider ────────────────────────────────

export class ObsidianVocabProvider implements ContentProvider<Vocabulary> {
  readonly info = {
    name: 'obsidian-vocabulary',
    version: '1.0',
    description: 'Vocabulary exported from Obsidian vault',
  };
  readonly priority = PRIORITY.OBSIDIAN;
  readonly strategy = 'sync_always' as const;

  private data: Vocabulary[] | null = null;

  async load(): Promise<Vocabulary[]> {
    if (this.data) return this.data;
    try {
      const res = await fetch('/data/vocabulary-obsidian.json');
      if (!res.ok) return [];
      const raw: ObsidianVocabEntry[] = await res.json();
      this.data = raw.map((entry) => this.normalize(entry));
      return this.data;
    } catch {
      return [];
    }
  }

  private normalize(entry: ObsidianVocabEntry): Vocabulary {
    return {
      id: entry.id,
      kanji: entry.kanji ?? '',
      kana: entry.kana,
      accent: entry.pitchAccent,
      englishDefinitions: entry.englishDefinitions ?? [],
      chineseDefinitions: entry.chineseDefinitions,
      partsOfSpeech: entry.partsOfSpeech ?? [],
      jlptLevel: entry.jlptLevel as Vocabulary['jlptLevel'],
      isCommon: entry.isCommon ?? false,
      tags: entry.tags ?? [],
      exampleSentences: entry.exampleSentences,
      falseFriend: entry.falseFriend,
    };
  }
}

// ─── Kanji Provider ─────────────────────────────────────

export class ObsidianKanjiProvider implements ContentProvider<Kanji> {
  readonly info = {
    name: 'obsidian-kanji',
    version: '1.0',
    description: 'Kanji exported from Obsidian vault',
  };
  readonly priority = PRIORITY.OBSIDIAN;
  readonly strategy = 'sync_always' as const;

  private data: Kanji[] | null = null;

  async load(): Promise<Kanji[]> {
    if (this.data) return this.data;
    try {
      const res = await fetch('/data/kanji-obsidian.json');
      if (!res.ok) return [];
      const raw: ObsidianKanjiEntry[] = await res.json();
      this.data = raw.map((entry) => ({
        character: entry.character,
        strokes: entry.strokes,
        grade: entry.grade,
        jlptLevel: entry.jlptLevel as Kanji['jlptLevel'],
        onYomi: entry.onYomi ?? [],
        kunYomi: entry.kunYomi ?? [],
        meanings: entry.meanings ?? [],
        chineseComparison: entry.chineseComparison,
        radical: entry.radical ?? '',
        parts: entry.parts ?? [],
      }));
      return this.data;
    } catch {
      return [];
    }
  }
}

// ─── Grammar Provider ───────────────────────────────────

export class ObsidianGrammarProvider implements ContentProvider<GrammarPoint> {
  readonly info = {
    name: 'obsidian-grammar',
    version: '1.0',
    description: 'Grammar points exported from Obsidian vault',
  };
  readonly priority = PRIORITY.OBSIDIAN;
  readonly strategy = 'sync_always' as const;

  private data: GrammarPoint[] | null = null;

  async load(): Promise<GrammarPoint[]> {
    if (this.data) return this.data;
    try {
      const res = await fetch('/data/grammar-obsidian.json');
      if (!res.ok) return [];
      const json: GrammarPoint[] = await res.json();
      this.data = json;
      return json;
    } catch {
      return [];
    }
  }
}
