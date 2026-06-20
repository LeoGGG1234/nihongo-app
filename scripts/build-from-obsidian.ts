/**
 * Obsidian → Nihongo App Content Pipeline
 *
 * Reads structured Markdown files from the Obsidian vault's 日语/ directory,
 * parses YAML frontmatter + body with gray-matter, and generates seed JSON.
 *
 * Usage: npx tsx scripts/build-from-obsidian.ts
 */

import * as fs from 'fs';
import * as path from 'path';
import matter from 'gray-matter';

// ─── Config ──────────────────────────────────────────
const OBSIDIAN_VAULT = '/mnt/c/Users/Administrator/Documents/工作_PC';
const NIHONGO_DIR = path.join(OBSIDIAN_VAULT, '日语');
const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'data');

// ─── File Scanner ────────────────────────────────────
function scanMarkdownFiles(dir: string): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== 'Templates') {
      results.push(...scanMarkdownFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      results.push(fullPath);
    }
  }
  return results;
}

// ─── Transformers ────────────────────────────────────
interface VocabJson {
  id: string;
  kanji: string;
  kana: string;
  romanji: string;
  englishDefinitions: string[];
  chineseDefinitions: string[];
  partsOfSpeech: string[];
  jlptLevel: string | null;
  isCommon: boolean;
  tags: string[];
  exampleSentences: Array<{
    japanese: string;
    furigana: string;
    english: string;
    chinese: string;
  }>;
  falseFriend: {
    chineseWord: string;
    chineseMeaning: string;
    note: string;
  } | null;
  pitchAccent: number | null;
}

function transformVocab(fm: Record<string, unknown>, filename: string): VocabJson {
  const ff = fm.false_friend as Record<string, string> | undefined;
  return {
    id: `vocab-${filename.replace('.md', '')}`,
    kanji: (fm.kanji as string) ?? '',
    kana: (fm.kana as string) ?? '',
    romanji: (fm.romanji as string) ?? '',
    englishDefinitions: (fm.english_definitions as string[]) ?? [],
    chineseDefinitions: (fm.chinese_definitions as string[]) ?? [],
    partsOfSpeech: (fm.parts_of_speech as string[]) ?? [],
    jlptLevel: (fm.jlpt as string) ?? null,
    isCommon: (fm.is_common as boolean) ?? false,
    tags: (fm.tags as string[]) ?? [],
    exampleSentences: (fm.example_sentences as VocabJson['exampleSentences']) ?? [],
    falseFriend: ff
      ? { chineseWord: ff.chinese_word ?? '', chineseMeaning: ff.chinese_meaning ?? '', note: ff.note ?? '' }
      : null,
    pitchAccent: (fm.pitch_accent as number) ?? null,
  };
}

interface KanjiJson {
  character: string;
  strokes: number;
  grade: number;
  jlptLevel: string | null;
  onYomi: string[];
  kunYomi: string[];
  meanings: string[];
  chineseComparison: {
    simplified: string;
    traditional: string;
    chineseMeaning: string;
    relationship: string;
    falseFriendNote: string;
  } | null;
  radical: string;
  parts: string[];
}

function transformKanji(fm: Record<string, unknown>): KanjiJson {
  const ch = fm.chinese_comparison as Record<string, string> | undefined;
  return {
    character: (fm.character as string) ?? '',
    strokes: (fm.strokes as number) ?? 0,
    grade: (fm.grade as number) ?? 0,
    jlptLevel: (fm.jlpt as string) ?? null,
    onYomi: (fm.on_yomi as string[]) ?? [],
    kunYomi: (fm.kun_yomi as string[]) ?? [],
    meanings: (fm.meanings as string[]) ?? [],
    chineseComparison: ch
      ? { simplified: ch.simplified ?? '', traditional: ch.traditional ?? '', chineseMeaning: ch.chinese_meaning ?? '', relationship: ch.relationship ?? 'same', falseFriendNote: ch.false_friend_note ?? '' }
      : null,
    radical: (fm.radical as string) ?? '',
    parts: (fm.parts as string[]) ?? [],
  };
}

interface GrammarJson {
  id: string;
  pattern: string;
  meaning: string;
  chineseExplanation: string;
  englishExplanation: string;
  difficulty: string;
  relatedPoints: string[];
}

function transformGrammar(fm: Record<string, unknown>, body: string, filename: string): GrammarJson {
  return {
    id: `grammar-${filename.replace('.md', '')}`,
    pattern: (fm.pattern as string) ?? '',
    meaning: (fm.meaning as string) ?? '',
    chineseExplanation: body.slice(0, 500).trim(),
    englishExplanation: (fm.english as string) ?? '',
    difficulty: (fm.difficulty as string) ?? 'N5',
    relatedPoints: (fm.related_points as string[]) ?? [],
  };
}

// ─── Main Pipeline ───────────────────────────────────
async function main() {
  console.log('🔍 Scanning Obsidian vault:', NIHONGO_DIR);

  if (!fs.existsSync(NIHONGO_DIR)) {
    console.error('❌ Obsidian vault 日语/ directory not found at:', NIHONGO_DIR);
    process.exit(1);
  }

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  let totalVocab = 0, totalKanji = 0, totalGrammar = 0;

  // ─── Vocabulary ──────────────────────────────
  const vocabFiles = scanMarkdownFiles(path.join(NIHONGO_DIR, '词汇'));
  const vocabulary: VocabJson[] = [];
  for (const file of vocabFiles) {
    const { data } = matter.read(file);
    vocabulary.push(transformVocab(data as Record<string, unknown>, path.basename(file)));
    totalVocab++;
  }
  if (vocabulary.length > 0) {
    fs.writeFileSync(path.join(OUTPUT_DIR, 'vocabulary-obsidian.json'), JSON.stringify(vocabulary, null, 2));
  }

  // ─── Kanji ───────────────────────────────────
  const kanjiFiles = scanMarkdownFiles(path.join(NIHONGO_DIR, '汉字'));
  const kanji: KanjiJson[] = [];
  for (const file of kanjiFiles) {
    const { data } = matter.read(file);
    kanji.push(transformKanji(data as Record<string, unknown>));
    totalKanji++;
  }
  if (kanji.length > 0) {
    fs.writeFileSync(path.join(OUTPUT_DIR, 'kanji-obsidian.json'), JSON.stringify(kanji, null, 2));
  }

  // ─── Grammar ─────────────────────────────────
  const grammarFiles = scanMarkdownFiles(path.join(NIHONGO_DIR, '语法'));
  const grammar: GrammarJson[] = [];
  for (const file of grammarFiles) {
    const { data, content } = matter.read(file);
    grammar.push(transformGrammar(data as Record<string, unknown>, content, path.basename(file)));
    totalGrammar++;
  }
  if (grammar.length > 0) {
    fs.writeFileSync(path.join(OUTPUT_DIR, 'grammar-obsidian.json'), JSON.stringify(grammar, null, 2));
  }

  // ─── Summary ─────────────────────────────────
  const total = totalVocab + totalKanji + totalGrammar;
  console.log(`  📚 ${totalVocab} vocabulary | 🈶 ${totalKanji} kanji | 📝 ${totalGrammar} grammar`);
  console.log(`✅ Pipeline complete! ${total} entries → ${OUTPUT_DIR}`);

  if (total === 0) {
    console.log('💡 在 Obsidian 日语/ 中创建 .md 文件（使用 Templates 模板），再运行此脚本。');
  }
}

main().catch(console.error);
