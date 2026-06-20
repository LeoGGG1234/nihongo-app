/**
 * Jisho.org search provider implementing the SearchProvider interface.
 *
 * Wraps the existing jisho.ts API client. This is an optional adapter —
 * existing code that imports from `@/lib/api/jisho` directly continues to work.
 */
import type { SearchProvider } from '../provider';
import { searchJisho } from '@/lib/api/jisho';
import type { Vocabulary } from '@/db/types';
import type { JishoWord } from '@/lib/api/jisho';

export interface VocabSearchResult {
  words: Vocabulary[];
  fromCache: boolean;
  source: string;
}

export class JishoSearchProvider implements SearchProvider<string, VocabSearchResult> {
  readonly info = {
    name: 'jisho-api',
    version: '1.0',
    description: 'Jisho.org free Japanese-English dictionary',
  };

  async search(query: string): Promise<VocabSearchResult> {
    const result = await searchJisho(query);
    return {
      words: result.words.map((w) => this.toVocabulary(w)),
      fromCache: result.fromCache,
      source: this.info.name,
    };
  }

  private toVocabulary(word: JishoWord): Vocabulary {
    return {
      id: `jisho-${word.slug}`,
      kanji: word.japanese[0]?.word ?? word.japanese[0]?.reading ?? '',
      kana: word.japanese[0]?.reading ?? '',
      englishDefinitions: word.senses.flatMap((s) => s.english_definitions),
      partsOfSpeech: word.senses.flatMap((s) => s.parts_of_speech),
      jlptLevel: this.parseJlpt(word.jlpt),
      isCommon: word.is_common,
      tags: word.tags ?? [],
    };
  }

  private parseJlpt(jlpt: string[]): Vocabulary['jlptLevel'] {
    for (const level of jlpt) {
      const match = level.match(/jlpt-(n\d)/i);
      if (match) return match[1].toUpperCase() as Vocabulary['jlptLevel'];
    }
    return undefined;
  }
}
