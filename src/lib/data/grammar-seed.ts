/**
 * Core grammar seed data — ~50 N5/N4 grammar points.
 *
 * ID prefix: "grammar-core-" (avoids collision with Obsidian's "grammar-" prefix,
 * ensuring core seed's structured data is not overwritten by priority-100 Obsidian sync).
 */
import type { GrammarPoint } from '@/db/types';

export const coreGrammarSeed: GrammarPoint[] = [
  // ═══════════════════════════════════════════════════════
  // Section 1: Basic Particles (10 entries)
  // ═══════════════════════════════════════════════════════

  {
    id: 'grammar-core-001',
    pattern: '〜は〜です',
    meaning: 'A is B — basic declarative sentence',
    chineseExplanation:
      '「A は B です」是日语最基本的判断句式。注意：①助词「は」在这里读作「わ」；②日语语序是 SOV（主-宾-动），动词「です」在句末；③「です」是郑重体，表示礼貌的语气。',
    englishExplanation:
      'The most basic Japanese sentence pattern. は (read as わ) marks the topic, and です is the polite copula placed at the end (SOV order).',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: 'A', description: '主题' },
        { type: 'particle', text: 'は', description: '主题标记（读作 wa）' },
        { type: 'variable', variableName: 'B', description: '谓语' },
        { type: 'copula', text: 'です', description: '郑重判断助动词' },
      ],
    },
    examples: [
      {
        japanese: '私は学生です。',
        reading: 'わたしはがくせいです。',
        english: 'I am a student.',
        chinese: '我是学生。',
      },
      {
        japanese: 'これは本です。',
        reading: 'これはほんです。',
        english: 'This is a book.',
        chinese: '这是书。',
      },
      {
        japanese: '彼女は先生です。',
        reading: 'かのじょはせんせいです。',
        english: 'She is a teacher.',
        chinese: '她是老师。',
      },
    ],
    relatedPoints: ['grammar-core-002', 'grammar-core-003'],
    chineseComparison:
      '中文语序 SVO（我 / 是 / 学生）→ 日语语序 SOV（私 / は / 学生 / です）。动词在句末是日语的标志性特征。',
  },
  {
    id: 'grammar-core-002',
    pattern: '〜は〜じゃありません / ではありません',
    meaning: 'A is not B — negative declarative',
    chineseExplanation:
      '「じゃありません」是「です」的否定形式（口语），「ではありません」是更正式的说法。注意否定在句末，不是像中文在动词前加"不"。',
    englishExplanation:
      'The negative form of です. じゃありません is casual-spoken; ではありません is more formal/written. Negation happens at the end of the sentence, unlike English.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: 'A', description: '主题' },
        { type: 'particle', text: 'は' },
        { type: 'variable', variableName: 'B' },
        { type: 'copula', text: 'じゃありません / ではありません', description: '否定形' },
      ],
    },
    examples: [
      {
        japanese: '私は学生じゃありません。',
        reading: 'わたしはがくせいじゃありません。',
        english: 'I am not a student.',
        chinese: '我不是学生。',
      },
      {
        japanese: 'これは私の本ではありません。',
        reading: 'これはわたしのほんではありません。',
        english: 'This is not my book.',
        chinese: '这不是我的书。',
      },
      {
        japanese: '彼は日本人じゃありません。',
        reading: 'かれはにほんじんじゃありません。',
        english: 'He is not Japanese.',
        chinese: '他不是日本人。',
      },
    ],
    relatedPoints: ['grammar-core-001', 'grammar-core-003'],
  },
  {
    id: 'grammar-core-003',
    pattern: '〜は〜ですか',
    meaning: 'Is A B? — yes/no question',
    chineseExplanation:
      '在陈述句末尾加「か」就变成疑问句。日语疑问句**不用问号**（正式书写中用句号），也**不需要像中文加"吗"那样改变语序**，只需加「か」即可。',
    englishExplanation:
      'Add か to the end of a statement to form a yes/no question. No word order change is needed — unlike English which requires subject-auxiliary inversion.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: 'A' },
        { type: 'particle', text: 'は' },
        { type: 'variable', variableName: 'B' },
        { type: 'copula', text: 'です' },
        { type: 'particle', text: 'か', description: '疑问终助词' },
      ],
    },
    examples: [
      {
        japanese: 'これはペンですか。',
        reading: 'これはぺんですか。',
        english: 'Is this a pen?',
        chinese: '这是钢笔吗？',
      },
      {
        japanese: '田中さんは学生ですか。',
        reading: 'たなかさんはがくせいですか。',
        english: 'Is Tanaka-san a student?',
        chinese: '田中先生是学生吗？',
      },
    ],
    relatedPoints: ['grammar-core-001', 'grammar-core-002'],
  },
  {
    id: 'grammar-core-004',
    pattern: '〜が',
    meaning: 'Subject marker — identifies the doer/experiencer',
    chineseExplanation:
      '「が」标记动作或状态的主体。与「は」的区别：①「は」提示话题（已知信息），「が」标记主语（新信息/焦点）；②疑问词（谁、什么）作主语时必用「が」；③描写眼前景象时用「が」。',
    englishExplanation:
      'が marks the grammatical subject. Key differences from は: ①が introduces new information while は marks the topic/theme; ②question words (who, what) as subject always take が; ③が is used for immediate observations.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '主语' },
        { type: 'particle', text: 'が', description: '主格助词' },
      ],
    },
    examples: [
      {
        japanese: '誰が来ましたか。',
        reading: 'だれがきましたか。',
        english: 'Who came?',
        chinese: '谁来了？',
      },
      {
        japanese: '雨が降っています。',
        reading: 'あめがふっています。',
        english: 'It is raining.',
        chinese: '正在下雨。',
      },
      {
        japanese: '私がやります。',
        reading: 'わたしがやります。',
        english: 'I will do it. (emphasizing "I" am the one)',
        chinese: '我来做。（强调"我"而不是别人）',
      },
    ],
    relatedPoints: ['grammar-core-001', 'grammar-core-007'],
    chineseComparison:
      '中文没有类似「は/が」的区分，都翻译成主语。理解「は=话题 vs が=主语」是日语学习者最大的难点之一。',
  },
  {
    id: 'grammar-core-005',
    pattern: '〜を',
    meaning: 'Direct object marker',
    chineseExplanation:
      '「を」标记动作的直接对象。发音为「お」但写法是「を」。注意：移动动词（离开、经过）的地点也用「を」（如「公園を散歩する」）。',
    englishExplanation:
      'を marks the direct object of a transitive verb. Also marks the location of movement verbs (leaving, passing through). Pronounced お.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '对象' },
        { type: 'particle', text: 'を', description: '宾格助词（读作 o）' },
        { type: 'variable', variableName: '他动词' },
      ],
    },
    examples: [
      {
        japanese: '本を読みます。',
        reading: 'ほんをよみます。',
        english: 'I read a book.',
        chinese: '我看书。',
      },
      {
        japanese: '水を飲みたいです。',
        reading: 'みずをのみたいです。',
        english: 'I want to drink water.',
        chinese: '我想喝水。',
      },
      {
        japanese: '公園を散歩します。',
        reading: 'こうえんをさんぽします。',
        english: 'I take a walk in the park.',
        chinese: '在公园散步。',
      },
    ],
    relatedPoints: ['grammar-core-006'],
  },
  {
    id: 'grammar-core-006',
    pattern: '〜に',
    meaning: 'Location/time/indirect object marker',
    chineseExplanation:
      '「に」的用法很多：①表示存在的地点（〜に〜がある/いる）；②表示动作发生的时间点（3時に）；③表示动作的方向/目的地（学校に行く）；④表示间接对象（友達にあげる）。最核心的理解：に标记一个"点"——时间点、空间点、目标点。',
    englishExplanation:
      'に is multi-purpose: ①location of existence; ②specific time point; ③direction/destination; ④indirect object. Think of に as marking a "point" — in time, space, or target.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '地点/时间/对象' },
        { type: 'particle', text: 'に' },
      ],
    },
    examples: [
      {
        japanese: '机の上に本があります。',
        reading: 'つくえのうえにほんがあります。',
        english: 'There is a book on the desk.',
        chinese: '桌子上有书。',
      },
      {
        japanese: '毎日七時に起きます。',
        reading: 'まいにちしちじにおきます。',
        english: 'I get up at 7 every day.',
        chinese: '每天七点起床。',
      },
      {
        japanese: '友達にプレゼントをあげました。',
        reading: 'ともだちにぷれぜんとをあげました。',
        english: 'I gave a present to my friend.',
        chinese: '我送了礼物给朋友。',
      },
    ],
    relatedPoints: ['grammar-core-005', 'grammar-core-007'],
    chineseComparison:
      '中文用"在/给/到"等不同介词区分，日语一个「に」全包了。学习者需要根据动词类型判断に的功能。',
  },
  {
    id: 'grammar-core-007',
    pattern: '〜で',
    meaning: 'Location of action / means / cause',
    chineseExplanation:
      '「で」和「に」容易混淆：①「で」= 动作发生的场所（教室で勉強する）；「に」= 存在的场所（教室にいる）；②「で」表示手段/工具（電車で行く）；③「で」表示原因（病気で休む）；④「で」表示范围/期限（3時間で終わる）。记法：「で」= 动态的"在做……的地方"，「に」= 静态的"在……的地方"。',
    englishExplanation:
      'で marks: ①location where an action occurs (contrast with に for existence); ②means/method; ③cause/reason; ④scope/limit. Remember: で = dynamic action location, に = static existence location.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '场所/手段/原因' },
        { type: 'particle', text: 'で' },
      ],
    },
    examples: [
      {
        japanese: '図書館で勉強します。',
        reading: 'としょかんでべんきょうします。',
        english: 'I study at the library.',
        chinese: '在图书馆学习。',
      },
      {
        japanese: '電車で会社に行きます。',
        reading: 'でんしゃでかいしゃにいきます。',
        english: 'I go to work by train.',
        chinese: '坐电车去公司。',
      },
      {
        japanese: '風邪で学校を休みました。',
        reading: 'かぜでがっこうをやすみました。',
        english: 'I was absent from school due to a cold.',
        chinese: '因为感冒没去上学。',
      },
    ],
    relatedPoints: ['grammar-core-006'],
    chineseComparison:
      '「に vs で」是中文母语者最常见错误之一。一个问"在哪儿"（に），一个问"在哪儿做什么"（で）。',
  },
  {
    id: 'grammar-core-008',
    pattern: '〜へ',
    meaning: 'Direction marker — toward/to',
    chineseExplanation:
      '「へ」表示移动的方向，读作「え」。与「に」的区别：「に」强调目的地（点），「へ」强调方向（过程）。日常使用中两者常可互换，但「へ」更有文学色彩。',
    englishExplanation:
      'へ (pronounced え) marks direction of movement. More emphasis on the journey/direction than に which focuses on the destination. Often interchangeable with に for movement.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '方向/目的地' },
        { type: 'particle', text: 'へ', description: '方向助词（读作 e）' },
      ],
    },
    examples: [
      {
        japanese: '日本へ行きたいです。',
        reading: 'にほんへいきたいです。',
        english: 'I want to go to Japan.',
        chinese: '我想去日本。',
      },
      {
        japanese: 'こちらへどうぞ。',
        reading: 'こちらへどうぞ。',
        english: 'This way, please.',
        chinese: '这边请。',
      },
    ],
    relatedPoints: ['grammar-core-006'],
  },
  {
    id: 'grammar-core-009',
    pattern: '〜と',
    meaning: 'And/with — complete listing & accompaniment',
    chineseExplanation:
      '「と」的三种用法：①并列列举（全部列出）：AとB = A 和 B；②共同行为者（一起做）：〜と一緒に = 和……一起；③引用：〜と言う。注意和「や」的区别——「と」是全部列出，「や」是部分列举暗示还有其他的。',
    englishExplanation:
      'と has three uses: ①exhaustive listing (A and B, nothing else implied); ②companion of action (together with); ③quotation marker. Contrast with や which is a non-exhaustive list.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '名词A' },
        { type: 'particle', text: 'と' },
        { type: 'variable', variableName: '名词B' },
      ],
    },
    examples: [
      {
        japanese: 'パンと牛乳を買いました。',
        reading: 'ぱんとぎゅうにゅうをかいました。',
        english: 'I bought bread and milk.',
        chinese: '买了面包和牛奶。',
      },
      {
        japanese: '友達と映画を見ました。',
        reading: 'ともだちとえいがをみました。',
        english: 'I watched a movie with my friend.',
        chinese: '和朋友看了电影。',
      },
    ],
    relatedPoints: ['grammar-core-030', 'grammar-core-043'],
  },
  {
    id: 'grammar-core-010',
    pattern: '〜から / 〜まで',
    meaning: 'From ... to/until — temporal & spatial range',
    chineseExplanation:
      '「から」= 起点（从……），「まで」= 终点（到……）。可搭配使用表示时空范围：①时间：9時から5時まで；②空间：東京から大阪まで；③来源：友達からプレゼントをもらう。',
    englishExplanation:
      'から marks the starting point, まで marks the endpoint. Used for both time ranges and spatial distances, and also for the source/giver in receiving expressions.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '起点' },
        { type: 'particle', text: 'から', description: '起点' },
        { type: 'variable', variableName: '终点' },
        { type: 'particle', text: 'まで', description: '终点' },
      ],
    },
    examples: [
      {
        japanese: '学校は9時から3時までです。',
        reading: 'がっこうはくじからさんじまでです。',
        english: 'School is from 9 to 3.',
        chinese: '学校从9点到3点。',
      },
      {
        japanese: '東京から京都まで新幹線で行きます。',
        reading: 'とうきょうからきょうとまでしんかんせんでいきます。',
        english: 'I go from Tokyo to Kyoto by Shinkansen.',
        chinese: '从东京坐新干线去京都。',
      },
    ],
    relatedPoints: ['grammar-core-045'],
  },

  // ═══════════════════════════════════════════════════════
  // Section 2: Copula Forms (5 entries)
  // ═══════════════════════════════════════════════════════

  {
    id: 'grammar-core-011',
    pattern: '〜だ / 〜である',
    meaning: 'Plain form copula (casual/written)',
    chineseExplanation:
      '「だ」是「です」的简体（口语），「である」是书面语/论文体。简体用于朋友之间、自言自语、以及从句内部。注意：名词+だ；な形容词+だ；い形容词直接结句不加だ。',
    englishExplanation:
      'だ is the plain/casual equivalent of です. である is the written/formal variant. Used in casual speech, inner monologue, and subordinate clauses. Note: i-adjectives do not take だ.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '名词/な形容词' },
        { type: 'copula', text: 'だ / である', description: '简体判断助动词' },
      ],
    },
    examples: [
      {
        japanese: '彼は学生だ。',
        reading: 'かれはがくせいだ。',
        english: 'He is a student. (casual)',
        chinese: '他是学生。（简体）',
      },
      {
        japanese: '日本語は難しい。',
        reading: 'にほんごはむずかしい。',
        english: 'Japanese is difficult. (i-adj, no だ needed)',
        chinese: '日语很难。（い形容词不加だ）',
      },
    ],
    relatedPoints: ['grammar-core-001', 'grammar-core-012'],
  },
  {
    id: 'grammar-core-012',
    pattern: '〜だった / 〜でした',
    meaning: 'Was/Were — past tense copula',
    chineseExplanation:
      '「でした」是「です」的过去式（郑重），「だった」是「だ」的过去式（简体）。名词/な形容词接续时直接加でした/だった。い形容词的过去式是「〜かった」（不是接でした）。',
    englishExplanation:
      'でした is the polite past of です; だった is the plain past. Nouns and な-adjectives take these directly. i-adjectives have their own past form 〜かった.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '名词/な形容词' },
        { type: 'copula', text: 'でした / だった' },
      ],
    },
    examples: [
      {
        japanese: '昨日は日曜日でした。',
        reading: 'きのうはにちようびでした。',
        english: 'Yesterday was Sunday.',
        chinese: '昨天是星期天。',
      },
      {
        japanese: 'その映画は面白かったです。',
        reading: 'そのえいがはおもしろかったです。',
        english: 'That movie was interesting.',
        chinese: '那部电影很有趣。',
      },
    ],
    relatedPoints: ['grammar-core-001', 'grammar-core-011', 'grammar-core-026'],
  },
  {
    id: 'grammar-core-013',
    pattern: '〜じゃない / 〜ではない',
    meaning: 'Plain negative copula — is not',
    chineseExplanation:
      '简体否定判断："不是"。口语常用「じゃない」，正式书面用「ではない」。い形容词的否定是「〜くない」不是じゃない。',
    englishExplanation:
      'Plain/casual negative copula. じゃない is casual-spoken; ではない is formal-written. For i-adjective negation, use 〜くない.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '名词/な形容词' },
        { type: 'copula', text: 'じゃない / ではない' },
      ],
    },
    examples: [
      {
        japanese: 'それは私のじゃない。',
        reading: 'それはわたしのじゃない。',
        english: "That's not mine.",
        chinese: '那不是我的。',
      },
      {
        japanese: 'この料理は美味しくない。',
        reading: 'このりょうりはおいしくない。',
        english: 'This dish is not tasty. (i-adj negation)',
        chinese: '这个菜不好吃。',
      },
    ],
    relatedPoints: ['grammar-core-002', 'grammar-core-026'],
  },
  {
    id: 'grammar-core-014',
    pattern: '〜じゃなかった / 〜ではなかった',
    meaning: 'Was not — past negative copula',
    chineseExplanation:
      '过去否定："当时不是"。口语用「じゃなかった」，正式用「ではなかった」。注意：い形容词的过去否定是「〜くなかった」。',
    englishExplanation:
      'Past negative copula: "was not." じゃなかった (casual) vs ではなかった (formal). For i-adjectives: 〜くなかった.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '名词/な形容词' },
        { type: 'copula', text: 'じゃなかった / ではなかった' },
      ],
    },
    examples: [
      {
        japanese: '昨日は暇じゃなかった。',
        reading: 'きのうはひまじゃなかった。',
        english: 'I was not free yesterday.',
        chinese: '昨天不闲。',
      },
      {
        japanese: '試験は難しくなかった。',
        reading: 'しけんはむずかしくなかった。',
        english: 'The exam was not difficult.',
        chinese: '考试不难。',
      },
    ],
    relatedPoints: ['grammar-core-012', 'grammar-core-013'],
  },
  {
    id: 'grammar-core-015',
    pattern: '〜でしょう / 〜だろう',
    meaning: 'Probably / I think — conjecture',
    chineseExplanation:
      '「でしょう」= 郑重推测（大概/应该），「だろう」= 简体推测。用于不确定的判断（升调读↗时）或确认/寻求共鸣（降调读↘时）。名词/な形容词直接加，い形容词/动词普通体加。',
    englishExplanation:
      'でしょう (polite) / だろう (plain) express conjecture ("probably") or seek confirmation ("right?"). Rising intonation = question; falling intonation = confirmation-seeking.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '句子（普通体）' },
        { type: 'copula', text: 'でしょう / だろう' },
      ],
    },
    examples: [
      {
        japanese: '明日は雨でしょう。',
        reading: 'あしたはあめでしょう。',
        english: 'It will probably rain tomorrow.',
        chinese: '明天大概会下雨。',
      },
      {
        japanese: 'これ、美味しいだろう？',
        reading: 'これ、おいしいだろう？',
        english: "This is delicious, isn't it?",
        chinese: '这个很好吃吧？',
      },
    ],
    relatedPoints: ['grammar-core-036'],
  },

  // ═══════════════════════════════════════════════════════
  // Section 3: Verb Conjugations (10 entries)
  // ═══════════════════════════════════════════════════════

  {
    id: 'grammar-core-016',
    pattern: '〜ます形',
    meaning: 'Polite present/future verb form',
    chineseExplanation:
      '「ます形」是动词的郑重体，用于正式/礼貌场合。变化规则：①五段动词：词尾う段→い段+ます（書く→書きます）；②一段动词：去る+ます（食べる→食べます）；③不规则：する→します、来る→きます。否定：〜ません；过去：〜ました。',
    englishExplanation:
      'The polite verb form. Godan verbs: shift final -u to -i + ます. Ichidan: drop る + ます. Irregular: する→します, 来る→きます. Negation: ません. Past: ました.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '动词词干' },
        { type: 'suffix', text: 'ます', description: '郑重助动词' },
      ],
    },
    examples: [
      {
        japanese: '毎日日本語を勉強します。',
        reading: 'まいにちにほんごをべんきょうします。',
        english: 'I study Japanese every day.',
        chinese: '每天学习日语。',
      },
      {
        japanese: '昨日は勉強しませんでした。',
        reading: 'きのうはべんきょうしませんでした。',
        english: 'I did not study yesterday.',
        chinese: '昨天没有学习。',
      },
    ],
    relatedPoints: ['grammar-core-017', 'grammar-core-021'],
  },
  {
    id: 'grammar-core-017',
    pattern: '〜辞書形（基本形）',
    meaning: 'Dictionary form — plain present',
    chineseExplanation:
      '辞書形是动词在字典里的原形，用于简体对话、定语从句和许多语法结构的基础形。五段动词以 -u 结尾（書く、読む、話す）；一段以 -iru/-eru 结尾（見る、食べる）。',
    englishExplanation:
      'The base/dictionary form. Used in casual speech, relative clauses, and as the stem for many grammar patterns. Godan verbs end in -u; ichidan in -iru/-eru.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '动词', description: '原形（辞書形）' },
      ],
    },
    examples: [
      {
        japanese: '本を読むのが好きです。',
        reading: 'ほんをよむのがすきです。',
        english: 'I like reading books.',
        chinese: '我喜欢看书。',
      },
      {
        japanese: '日本に行く前に、日本語を勉強する。',
        reading: 'にほんにいくまえに、にほんごをべんきょうする。',
        english: 'Before going to Japan, I study Japanese.',
        chinese: '去日本前学习日语。',
      },
    ],
    relatedPoints: ['grammar-core-016', 'grammar-core-021'],
  },
  {
    id: 'grammar-core-018',
    pattern: '〜ない形',
    meaning: 'Plain negative verb form',
    chineseExplanation:
      '动词否定形。五段动词：词尾う段→あ段+ない（書く→書かない）。注意「う」结尾的动词变「わ」不是「あ」（買う→買わない）。一段动词：去る+ない。する→しない、来る→こない。',
    englishExplanation:
      'Plain negative. Godan: final -u → -a + ない (書く→書かない). Exception: verbs ending in う go to わ (買う→買わない). Ichidan: drop る + ない. Irregular: する→しない, 来る→こない.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '动词', description: 'ない形' },
        { type: 'suffix', text: 'ない', description: '否定助形容词' },
      ],
    },
    examples: [
      {
        japanese: '肉を食べない。',
        reading: 'にくをたべない。',
        english: 'I do not eat meat.',
        chinese: '不吃肉。',
      },
      {
        japanese: '今日は学校に行かない。',
        reading: 'きょうはがっこうにいかない。',
        english: "I won't go to school today.",
        chinese: '今天不去学校。',
      },
    ],
    relatedPoints: ['grammar-core-016', 'grammar-core-019'],
  },
  {
    id: 'grammar-core-019',
    pattern: '〜た形',
    meaning: 'Plain past / completed action',
    chineseExplanation:
      '动词过去形/完了形。变化规则类似て形，将て/で换成た/だ：①五段促音便：書く→書いた、②イ音便：読む→読んだ、③撥音便：死ぬ→死んだ；一段：去る+た。常用于简体过去叙述和「〜たことがある」等句型。',
    englishExplanation:
      'Plain past/completive form. Formation mirrors て-form (replace て/で with た/だ). Used in casual past narration and patterns like 〜たことがある (have done).',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '动词' },
        { type: 'suffix', text: 'た / だ', description: '过去/完了助动词' },
      ],
    },
    examples: [
      {
        japanese: 'もう昼ごはんを食べた。',
        reading: 'もうひるごはんをたべた。',
        english: 'I already ate lunch.',
        chinese: '已经吃过午饭了。',
      },
      {
        japanese: '日本に行ったことがあります。',
        reading: 'にほんにいったことがあります。',
        english: 'I have been to Japan.',
        chinese: '我去过日本。',
      },
    ],
    relatedPoints: ['grammar-core-021', 'grammar-core-034'],
  },
  {
    id: 'grammar-core-020',
    pattern: '意向形（〜しよう / 〜ましょう）',
    meaning: 'Volitional — let\'s do / I shall',
    chineseExplanation:
      '邀请/意志形。郑重：「〜ましょう」（一緒に食べましょう）；简体：「〜しよう」（食べよう）。五段：お段+う（書こう）；一段：去る+よう（食べよう）；する→しよう、来る→こよう。',
    englishExplanation:
      'Volitional: "let\'s do" or "I will." Polite: 〜ましょう. Plain: 〜しよう. Godan: -o + う. Ichidan: drop る + よう. Irregular: しよう, こよう.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '动词' },
        { type: 'suffix', text: 'ましょう / よう / う' },
      ],
    },
    examples: [
      {
        japanese: '一緒に映画を見ましょう。',
        reading: 'いっしょにえいがをみましょう。',
        english: "Let's watch a movie together.",
        chinese: '一起看电影吧。',
      },
      {
        japanese: '明日から頑張ろう。',
        reading: 'あしたからがんばろう。',
        english: "I'll do my best from tomorrow.",
        chinese: '从明天开始加油吧。',
      },
    ],
    relatedPoints: ['grammar-core-016', 'grammar-core-031'],
  },
  {
    id: 'grammar-core-021',
    pattern: '〜て形',
    meaning: 'Te-form — connecting, requesting, progressive',
    chineseExplanation:
      'て形是日语最重要的动词变形，作用广泛：①请求（〜てください）；②连接动作（〜て、〜て）；③进行态/状态（〜ている）；④尝试（〜てみる）；⑤准备（〜ておく）等。变化规则需分组记忆：「く→いて」「ぐ→いで」「う/つ/る→って」「ぬ/ぶ/む→んで」「す→して」。一段：去る+て。',
    englishExplanation:
      'The most important verb form. Uses: ①requests (〜てください); ②connecting clauses; ③progressive/state (〜ている); ④trying (〜てみる); ⑤preparation (〜ておく). Memorize by consonant group.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '动词' },
        { type: 'suffix', text: 'て / で', description: '接续助词' },
      ],
    },
    examples: [
      {
        japanese: 'ちょっと待ってください。',
        reading: 'ちょっとまってください。',
        english: 'Please wait a moment.',
        chinese: '请等一下。',
      },
      {
        japanese: '朝ごはんを食べて、学校に行きます。',
        reading: 'あさごはんをたべて、がっこうにいきます。',
        english: 'I eat breakfast and go to school.',
        chinese: '吃完早饭去学校。',
      },
      {
        japanese: '今、日本語を勉強しています。',
        reading: 'いま、にほんごをべんきょうしています。',
        english: 'I am studying Japanese now.',
        chinese: '现在正在学习日语。',
      },
    ],
    relatedPoints: ['grammar-core-022', 'grammar-core-023', 'grammar-core-024'],
  },
  {
    id: 'grammar-core-022',
    pattern: '〜てください',
    meaning: 'Please do (polite request)',
    chineseExplanation:
      'て形 + ください = "请……"。较礼貌的请求句式。更客气时用「〜てくださいませんか」。对地位高的人用敬语「お〜ください」。',
    englishExplanation:
      'Te-form + ください = polite request ("please do X"). More polite: 〜てくださいませんか. Honorific: お〜ください.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '动词', description: 'て形' },
        { type: 'suffix', text: 'ください', description: '请（补助动词）' },
      ],
    },
    examples: [
      {
        japanese: '名前を書いてください。',
        reading: 'なまえをかいてください。',
        english: 'Please write your name.',
        chinese: '请写下名字。',
      },
      {
        japanese: 'ここで待ってください。',
        reading: 'ここでまってください。',
        english: 'Please wait here.',
        chinese: '请在这里等。',
      },
    ],
    relatedPoints: ['grammar-core-021'],
  },
  {
    id: 'grammar-core-023',
    pattern: '〜ている',
    meaning: 'Progressive / resultant state',
    chineseExplanation:
      'て形+いる表示：①正在进行的动作（今食べている = 正在吃）；②持续的状态/习惯（東京に住んでいる = 住在东京）；③动作结果的持续（ドアが開いている = 门开着）。简体口语常省略「い」：食べてる。',
    englishExplanation:
      'Te-form + いる: ①progressive action (is doing); ②persistent state/habit (lives in); ③resultant state (is open). In casual speech, い is often dropped: 食べてる.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '动词', description: 'て形' },
        { type: 'suffix', text: 'いる', description: '补助动词（进行/状态）' },
      ],
    },
    examples: [
      {
        japanese: '彼は今、本を読んでいます。',
        reading: 'かれはいま、ほんをよんでいます。',
        english: 'He is reading a book now.',
        chinese: '他现在正在看书。',
      },
      {
        japanese: '私は東京に住んでいます。',
        reading: 'わたしはとうきょうにすんでいます。',
        english: 'I live in Tokyo.',
        chinese: '我住在东京。',
      },
      {
        japanese: '窓が開いています。',
        reading: 'まどがあいています。',
        english: 'The window is open.',
        chinese: '窗户开着。',
      },
    ],
    relatedPoints: ['grammar-core-021'],
  },
  {
    id: 'grammar-core-024',
    pattern: '可能形（〜られる / 〜れる）',
    meaning: 'Potential — can do / be able to',
    chineseExplanation:
      '可能态表示"能/会/可以"。一段动词+られる（食べられる）；五段动词词尾う段→え段+る（書ける、読める）。口语中一段动词常省略ら（食べれる、これを"ら抜き言葉"）。する→できる、来る→こられる。',
    englishExplanation:
      'Potential form: "can/able to." Ichidan: +られる. Godan: final -u → -e + る (書く→書ける). Colloquial dropping of ら (ら抜き) is common for ichidan: 食べれる. する→できる.',
    difficulty: 'N4',
    structure: {
      parts: [
        { type: 'variable', variableName: '动词', description: '可能形' },
      ],
    },
    examples: [
      {
        japanese: '日本語が話せます。',
        reading: 'にほんごがはなせます。',
        english: 'I can speak Japanese.',
        chinese: '我会说日语。',
      },
      {
        japanese: '刺身が食べられますか。',
        reading: 'さしみがたべられますか。',
        english: 'Can you eat sashimi?',
        chinese: '你能吃生鱼片吗？',
      },
    ],
    relatedPoints: ['grammar-core-033'],
  },
  {
    id: 'grammar-core-025',
    pattern: '受身形（〜られる）',
    meaning: 'Passive voice',
    chineseExplanation:
      '被动态表示"被……"。五段动词：あ段+れる（書かれる）；一段动词：+られる（食べられる）。受害者被动（迷惑の受身）是日语特色——表达因某事受到困扰（雨に降られた = 被雨淋了，隐含"真倒霉"）。',
    englishExplanation:
      'Passive: "be done by." Godan: -a + れる. Ichidan: +られる. Japanese has a unique "suffering passive" (迷惑の受身) expressing inconvenience from an action.',
    difficulty: 'N4',
    structure: {
      parts: [
        { type: 'variable', variableName: '动词', description: '受身形' },
        { type: 'particle', text: 'に', description: '动作主体（被谁……）' },
      ],
    },
    examples: [
      {
        japanese: '先生に褒められました。',
        reading: 'せんせいにほめられました。',
        english: 'I was praised by the teacher.',
        chinese: '被老师表扬了。',
      },
      {
        japanese: '雨に降られて、大変でした。',
        reading: 'あめにふられて、たいへんでした。',
        english: 'I got rained on — it was rough.',
        chinese: '被雨淋了，真糟糕。',
      },
    ],
    relatedPoints: ['grammar-core-024'],
  },

  // ═══════════════════════════════════════════════════════
  // Section 4: Adjective Patterns (5 entries)
  // ═══════════════════════════════════════════════════════

  {
    id: 'grammar-core-026',
    pattern: 'い形容詞の活用',
    meaning: 'I-adjective conjugation: present/negative/past',
    chineseExplanation:
      'い形容词以「い」结尾，可独立作谓语。活用方式：现在肯定「〜い」；现在否定「〜くない」；过去肯定「〜かった」；过去否定「〜くなかった」。注意：「いい（良い）」是不规则变化——否定「よくない」、过去「よかった」。',
    englishExplanation:
      'I-adjectives end in い and can predicate directly. Conjugation: present 〜い, negative 〜くない, past 〜かった, past-negative 〜くなかった. Exception: いい→よくない/よかった.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: 'い形容詞語幹' },
        { type: 'suffix', text: 'い / くない / かった / くなかった' },
      ],
    },
    examples: [
      {
        japanese: 'この本は面白いです。',
        reading: 'このほんはおもしろいです。',
        english: 'This book is interesting.',
        chinese: '这本书很有趣。',
      },
      {
        japanese: '今日は寒くないです。',
        reading: 'きょうはさむくないです。',
        english: 'It is not cold today.',
        chinese: '今天不冷。',
      },
      {
        japanese: '昨日のテストは難しかったです。',
        reading: 'きのうのてすとはむずかしかったです。',
        english: "Yesterday's test was difficult.",
        chinese: '昨天的考试很难。',
      },
      {
        japanese: '天気がよくなかった。',
        reading: 'てんきがよくなかった。',
        english: 'The weather was not good.',
        chinese: '天气不好。',
      },
    ],
    relatedPoints: ['grammar-core-027', 'grammar-core-012'],
  },
  {
    id: 'grammar-core-027',
    pattern: 'な形容詞の活用',
    meaning: 'Na-adjective conjugation',
    chineseExplanation:
      'な形容词不以「い」结尾（如「静か」「元気」），修饰名词时加「な」（静かな場所），接です/だ时不需要な。活用：现在肯定「〜だ/です」；现在否定「〜じゃない/ではない」；过去「〜だった/でした」；过去否定「〜じゃなかった」。',
    englishExplanation:
      'Na-adjectives don\'t end in い. When modifying nouns, they take な (静かな場所). Predicative use: just add だ/です directly. Conjugation mirrors nouns (use copula forms).',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: 'な形容詞語幹' },
        { type: 'suffix', text: 'な + 名詞', description: '连体修饰' },
      ],
    },
    examples: [
      {
        japanese: 'ここは静かです。',
        reading: 'ここはしずかです。',
        english: 'It is quiet here.',
        chinese: '这里很安静。',
      },
      {
        japanese: '静かな公園で本を読む。',
        reading: 'しずかなこうえんでほんをよむ。',
        english: 'I read a book in a quiet park.',
        chinese: '在安静的公园看书。',
      },
    ],
    relatedPoints: ['grammar-core-026', 'grammar-core-001'],
  },
  {
    id: 'grammar-core-028',
    pattern: '〜くなる / 〜になる',
    meaning: 'Become — change of state',
    chineseExplanation:
      '表示状态变化："变得……"。い形容词：く+なる（寒くなる = 变冷）；な形容词：に+なる（静かになる = 变安静）；名词：に+なる（先生になる = 成为老师）。',
    englishExplanation:
      'Expresses change of state. I-adj: く+なる (become X). Na-adj/noun: に+なる. One of the most common patterns in daily Japanese.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: 'い形語幹+く / な形語幹+に' },
        { type: 'verbEnding', text: 'なる', description: '成为/变成' },
      ],
    },
    examples: [
      {
        japanese: 'だんだん暖かくなりました。',
        reading: 'だんだんあたたかくなりました。',
        english: 'It has gradually become warmer.',
        chinese: '渐渐变暖和了。',
      },
      {
        japanese: '彼は医者になりました。',
        reading: 'かれはいしゃになりました。',
        english: 'He became a doctor.',
        chinese: '他成了医生。',
      },
    ],
    relatedPoints: ['grammar-core-026', 'grammar-core-027'],
  },
  {
    id: 'grammar-core-029',
    pattern: '〜くする / 〜にする',
    meaning: 'Make something become — causative change',
    chineseExplanation:
      '使某物变成某种状态："把……弄成……"。い形容詞：く+する（部屋を明るくする）；な形容詞/名詞：に+する（部屋をきれいにする）。也用于"决定"含义（コーヒーにする = 我要咖啡）。',
    englishExplanation:
      'Make something become X. I-adj: く+する. Na-adj/noun: に+する. Also used for decisions: コーヒーにする = I\'ll have coffee.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '对象' },
        { type: 'particle', text: 'を' },
        { type: 'variable', variableName: 'い形く / な形に' },
        { type: 'verbEnding', text: 'する' },
      ],
    },
    examples: [
      {
        japanese: '音楽を大きくしてください。',
        reading: 'おんがくをおおきくしてください。',
        english: 'Please turn the music up.',
        chinese: '请把音乐开大点。',
      },
      {
        japanese: '私はコーヒーにします。',
        reading: 'わたしはこーひーにします。',
        english: "I'll have coffee.",
        chinese: '我要咖啡。',
      },
    ],
    relatedPoints: ['grammar-core-028'],
  },
  {
    id: 'grammar-core-030',
    pattern: '〜や〜など',
    meaning: 'Non-exhaustive listing — A, B, etc.',
    chineseExplanation:
      '「や」连接名词表示举例（还有其他的未列举），相当于中文的"……和……之类的"。完整形式「〜や〜など」。与「と」的区别：「と」是全部列举，「や」是部分列举暗示还有其他。',
    englishExplanation:
      'や lists examples non-exhaustively ("such as A, B, etc."). など reinforces the "and so on" meaning. Contrast with と which is exhaustive listing.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '名词A' },
        { type: 'particle', text: 'や' },
        { type: 'variable', variableName: '名词B' },
        { type: 'particle', text: 'など', description: '等等' },
      ],
    },
    examples: [
      {
        japanese: '机の上に本やペンなどがあります。',
        reading: 'つくえのうえにほんやぺんなどがあります。',
        english: 'There are books, pens, and so on, on the desk.',
        chinese: '桌子上有书和笔之类的。',
      },
    ],
    relatedPoints: ['grammar-core-009'],
  },

  // ═══════════════════════════════════════════════════════
  // Section 5: Key Sentence Patterns (20 entries)
  // ═══════════════════════════════════════════════════════

  {
    id: 'grammar-core-031',
    pattern: '〜たい',
    meaning: 'Want to do — first-person desire',
    chineseExplanation:
      '动词ます形去掉ます + たい = "想做……"。表达第一人称愿望（我/我们想……）。活用同い形容词：〜たい（肯定）、〜たくない（否定）、〜たかった（过去）。问他人愿望可用「〜たいですか」，但描述第三人称愿望需用「〜たがる」。',
    englishExplanation:
      'Attach たい to the masu-stem to express "want to do." Conjugates like an i-adjective. For third-person desire, use 〜たがる instead.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '动词', description: 'ます形去ます' },
        { type: 'suffix', text: 'たい', description: '愿望助形容词' },
      ],
    },
    examples: [
      {
        japanese: '日本に行きたいです。',
        reading: 'にほんにいきたいです。',
        english: 'I want to go to Japan.',
        chinese: '我想去日本。',
      },
      {
        japanese: '何もしたくない。',
        reading: 'なにもしたくない。',
        english: "I don't want to do anything.",
        chinese: '什么都不想做。',
      },
    ],
    relatedPoints: ['grammar-core-032'],
  },
  {
    id: 'grammar-core-032',
    pattern: '〜たがる',
    meaning: 'Shows signs of wanting to — third-person desire',
    chineseExplanation:
      '描述第三人称的愿望："（他/她）想……"。因为日语中不能直接断言他人的内心感受，用「たがる」（五段动词活用）表示从外部观察到的想要迹象。',
    englishExplanation:
      'Used for third-person desire ("he/she wants to"). Because Japanese avoids directly asserting others\' internal states, たがる conveys observable signs of desire. Conjugates as a godan verb.',
    difficulty: 'N4',
    structure: {
      parts: [
        { type: 'variable', variableName: '动词', description: 'ます形去ます' },
        { type: 'suffix', text: 'たがる', description: '第三人称愿望' },
      ],
    },
    examples: [
      {
        japanese: '弟は新しいゲームを買いたがっています。',
        reading: 'おとうとはあたらしいげーむをかいたがっています。',
        english: 'My younger brother wants to buy a new game.',
        chinese: '弟弟想买新游戏。',
      },
    ],
    relatedPoints: ['grammar-core-031'],
  },
  {
    id: 'grammar-core-033',
    pattern: '〜ことができる',
    meaning: 'Can do / be able to (formal potential)',
    chineseExplanation:
      '辞書形 + ことができる = "能/会……"。比可能态更正式，常用于书面语。否定义为「〜ことができない」。口语中直接用可能态（食べられる）更自然。',
    englishExplanation:
      'Dictionary form + ことができる = "can/able to." More formal than the potential verb form. Often used in writing. In speech, the potential form is more natural.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '动词', description: '辞書形' },
        { type: 'particle', text: 'こと' },
        { type: 'particle', text: 'が' },
        { type: 'verbEnding', text: 'できる' },
      ],
    },
    examples: [
      {
        japanese: '日本語で手紙を書くことができます。',
        reading: 'にほんごでてがみをかくことができます。',
        english: 'I can write a letter in Japanese.',
        chinese: '能用日语写信。',
      },
    ],
    relatedPoints: ['grammar-core-024'],
  },
  {
    id: 'grammar-core-034',
    pattern: '〜たことがある',
    meaning: 'Have done (experience)',
    chineseExplanation:
      'た形 + ことがある = "曾经……过"，表达经历/经验。否定「〜たことがない」= "从未……过"。注意不用「〜ていることがある」（那是"有时会……"的意思）。',
    englishExplanation:
      'Ta-form + ことがある = "have done (before)." Expresses life experience. Negative: 〜たことがない = "have never done."',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '动词', description: 'た形' },
        { type: 'particle', text: 'こと' },
        { type: 'particle', text: 'が' },
        { type: 'verbEnding', text: 'ある' },
      ],
    },
    examples: [
      {
        japanese: '富士山に登ったことがあります。',
        reading: 'ふじさんにのぼったことがあります。',
        english: 'I have climbed Mt. Fuji.',
        chinese: '我爬过富士山。',
      },
      {
        japanese: 'まだ刺身を食べたことがありません。',
        reading: 'まださしみをたべたことがありません。',
        english: 'I have never eaten sashimi yet.',
        chinese: '还没吃过生鱼片。',
      },
    ],
    relatedPoints: ['grammar-core-019'],
  },
  {
    id: 'grammar-core-035',
    pattern: '〜なければならない / 〜なければいけない',
    meaning: 'Must / have to — obligation',
    chineseExplanation:
      'ない形去掉い + ければならない/ければいけない = "必须/不得不……"。双重否定（不……不行）的委婉表达。口语中常缩略为「〜なきゃ」「〜なくちゃ」。更书面化的说法「〜ねばならない」。',
    englishExplanation:
      'Nai-form minus い + ければならない = "must/have to." Literally "if you don\'t do X, it won\'t do" — a double-negative obligation. Colloquial: 〜なきゃ, 〜なくちゃ.',
    difficulty: 'N4',
    structure: {
      parts: [
        { type: 'variable', variableName: '动词', description: 'ない形去い' },
        { type: 'suffix', text: 'ければならない', description: '必须' },
      ],
    },
    examples: [
      {
        japanese: '明日までにレポートを出さなければなりません。',
        reading: 'あしたまでにれぽーとをださなければなりません。',
        english: 'I must submit the report by tomorrow.',
        chinese: '明天之前必须交报告。',
      },
      {
        japanese: 'もう行かなくちゃ。',
        reading: 'もういかなくちゃ。',
        english: 'I gotta go now. (casual)',
        chinese: '我该走了。',
      },
    ],
    relatedPoints: ['grammar-core-036'],
  },
  {
    id: 'grammar-core-036',
    pattern: '〜かもしれない',
    meaning: 'Might / maybe — possibility',
    chineseExplanation:
      '普通体 + かもしれない = "也许/可能……"。表达50%左右的可能性，比「でしょう」更不确定。口语常缩略为「かも」。郑重形「かもしれません」。名词/な形容词接续时省略だ（彼は学生かもしれない）。',
    englishExplanation:
      'Plain form + かもしれない = "might/maybe." Lower certainty than でしょう (~50%). Casual abbreviation: かも. Polite: かもしれません. Nouns/na-adjs drop だ before it.',
    difficulty: 'N4',
    structure: {
      parts: [
        { type: 'variable', variableName: '句子', description: '普通体（名词/な形不用だ）' },
        { type: 'suffix', text: 'かもしれない', description: '也许' },
      ],
    },
    examples: [
      {
        japanese: '明日は雨かもしれません。',
        reading: 'あしたはあめかもしれません。',
        english: 'It might rain tomorrow.',
        chinese: '明天可能会下雨。',
      },
      {
        japanese: '彼は来ないかも。',
        reading: 'かれはこないかも。',
        english: 'He might not come. (casual)',
        chinese: '他可能不来。',
      },
    ],
    relatedPoints: ['grammar-core-015'],
  },
  {
    id: 'grammar-core-037',
    pattern: '〜と思う',
    meaning: 'I think that — expressing opinion',
    chineseExplanation:
      '普通体 + と思う = "我觉得/我认为……"。用于表达个人意见。第一人称主语（私は）常省略。注意：不使用「〜と思う」直接断言他人想法（应用「〜と思っている」）。',
    englishExplanation:
      'Plain form + と思う = "I think that." Used for personal opinions. The first-person subject is usually omitted. For others\' thoughts, use 〜と思っている.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '句子', description: '普通体' },
        { type: 'particle', text: 'と', description: '引用' },
        { type: 'verbEnding', text: '思う', description: '认为' },
      ],
    },
    examples: [
      {
        japanese: '日本語は面白いと思います。',
        reading: 'にほんごはおもしろいとおもいます。',
        english: 'I think Japanese is interesting.',
        chinese: '我觉得日语很有趣。',
      },
      {
        japanese: '彼は来ないと思う。',
        reading: 'かれはこないとおもう。',
        english: "I don't think he will come.",
        chinese: '我觉得他不会来。',
      },
    ],
    relatedPoints: ['grammar-core-038'],
  },
  {
    id: 'grammar-core-038',
    pattern: '〜と言う',
    meaning: 'Says that — reported speech',
    chineseExplanation:
      '普通体 + と言う = "说……"。引用某人说的话。直接引用用引号「」+ と言う。间接引用用普通体 + と言う。注意：言っている表示"正在说/说过了（内容仍相关）"。',
    englishExplanation:
      'Plain form + と言う = "say that." Direct quotes use 「」+ と言う. Indirect: plain form + と言う. 言っている = "is saying" or "has said (and the statement still stands)."',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '引用内容', description: '普通体' },
        { type: 'particle', text: 'と', description: '引用' },
        { type: 'verbEnding', text: '言う', description: '说' },
      ],
    },
    examples: [
      {
        japanese: '彼は「明日来る」と言いました。',
        reading: 'かれは「あしたくる」といいました。',
        english: 'He said, "I will come tomorrow."',
        chinese: '他说："我明天来。"',
      },
      {
        japanese: '先生はテストは来週だと言っていました。',
        reading: 'せんせいはてすとはらいしゅうだといっていました。',
        english: 'The teacher said the test is next week.',
        chinese: '老师说考试是下周。',
      },
    ],
    relatedPoints: ['grammar-core-037', 'grammar-core-043'],
  },
  {
    id: 'grammar-core-039',
    pattern: '〜前に / 〜後で',
    meaning: 'Before / after doing',
    chineseExplanation:
      '「前に」接辞書形（动词原形+前に = 做……之前）。「後で」接た形（动词た形+後で = 做……之后）。注意：前に前面的动词一定用辞書形（不是た形），即使是过去文脉。',
    englishExplanation:
      '前に takes dictionary form (always, even if the main clause is past). 後で takes ta-form. Common mistake: using ta-form before 前に (×).',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '动词A', description: '辞書形(+前) / た形(+後)' },
        { type: 'suffix', text: '前に / 後で' },
        { type: 'variable', variableName: '动词B' },
      ],
    },
    examples: [
      {
        japanese: '寝る前に、歯を磨きます。',
        reading: 'ねるまえに、はをみがきます。',
        english: 'Before sleeping, I brush my teeth.',
        chinese: '睡觉前刷牙。',
      },
      {
        japanese: '食べた後で、散歩しましょう。',
        reading: 'たべたあとで、さんぽしましょう。',
        english: "Let's take a walk after eating.",
        chinese: '吃完饭后散步吧。',
      },
    ],
    relatedPoints: ['grammar-core-017', 'grammar-core-019'],
  },
  {
    id: 'grammar-core-040',
    pattern: '〜ながら',
    meaning: 'While doing — simultaneous actions',
    chineseExplanation:
      'ます形去ます + ながら = "一边……一边……"。表示同一个人的两个动作同时进行。注意：主要动作为句中最后一个动词，ながら前的动作为伴随动作。不能用于两个不同主语的动作。',
    englishExplanation:
      'Masu-stem + ながら = "while doing" (simultaneous actions by the same subject). The main action is the sentence-final verb; the ながら action is subordinate.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '动词A', description: 'ます形去ます' },
        { type: 'suffix', text: 'ながら' },
        { type: 'variable', variableName: '动词B（主动作）' },
      ],
    },
    examples: [
      {
        japanese: '音楽を聞きながら勉強します。',
        reading: 'おんがくをききながらべんきょうします。',
        english: 'I study while listening to music.',
        chinese: '一边听音乐一边学习。',
      },
      {
        japanese: '歩きながら話しましょう。',
        reading: 'あるきながらはなしましょう。',
        english: "Let's talk while walking.",
        chinese: '边走边聊吧。',
      },
    ],
    relatedPoints: ['grammar-core-041'],
  },
  {
    id: 'grammar-core-041',
    pattern: '〜たり〜たりする',
    meaning: 'Do things like — representative actions',
    chineseExplanation:
      '〜たり〜たりする = "又……又……" / "有时……有时……"。列举代表性的几个动作（暗示还有其他）。动词用た形接たり。也可以只用一个たり表示不完全列举。',
    englishExplanation:
      'Ta-form + り + する = "do things like A and B" (representative listing). Suggests other unmentioned actions exist. Can use a single たり for an incomplete list.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '动作A', description: 'た形' },
        { type: 'suffix', text: 'り' },
        { type: 'variable', variableName: '动作B', description: 'た形' },
        { type: 'suffix', text: 'り' },
        { type: 'verbEnding', text: 'する' },
      ],
    },
    examples: [
      {
        japanese: '週末は映画を見たり、買い物をしたりします。',
        reading: 'しゅうまつはえいがをみたり、かいものをしたりします。',
        english: 'On weekends, I do things like watching movies and shopping.',
        chinese: '周末看看电影、逛逛街之类的。',
      },
    ],
    relatedPoints: ['grammar-core-040', 'grammar-core-019'],
  },
  {
    id: 'grammar-core-042',
    pattern: '〜ので / 〜から',
    meaning: 'Because / so — reason',
    chineseExplanation:
      '两者都表示原因理由，但语感不同：①「から」= 主观理由（因为我觉得……），侧重个人判断/意志/请求；②「ので」= 客观因果关系（因为事实如此），语气较柔和礼貌。请求/邀请时用「ので」比「から」更礼貌（遅れるので、先に行ってください > 遅れるから……）。',
    englishExplanation:
      'Both express reason. から = subjective (emphasis on speaker\'s judgment). ので = objective causality (softer, politer). For requests, ので is preferred as it sounds less pushy.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '原因', description: '普通体/敬体' },
        { type: 'particle', text: 'から / ので', description: '因为' },
        { type: 'variable', variableName: '结果' },
      ],
    },
    examples: [
      {
        japanese: '寒いから、窓を閉めてください。',
        reading: 'さむいから、まどをしめてください。',
        english: "Please close the window because it's cold.",
        chinese: '因为冷，请关窗。',
      },
      {
        japanese: '電車が遅れたので、遅刻しました。',
        reading: 'でんしゃがおくれたので、ちこくしました。',
        english: 'I was late because the train was delayed.',
        chinese: '因为电车晚点，我迟到了。',
      },
    ],
    relatedPoints: ['grammar-core-044'],
  },
  {
    id: 'grammar-core-043',
    pattern: '条件形：〜と',
    meaning: 'If/when (natural consequence)',
    chineseExplanation:
      '「〜と」表示条件-结果的必然/习惯性关系："一……就……"。结果必须是必然发生的事情，不能接意志/命令/请求（×春になると旅行しよう）。常用于自然规律、习惯、发现。',
    englishExplanation:
      'と expresses a natural/habitual consequence: "whenever A, B happens." The result must be inevitable — no volition, commands, or requests allowed. Used for natural laws, habits, and discoveries.',
    difficulty: 'N4',
    structure: {
      parts: [
        { type: 'variable', variableName: '条件', description: '普通体（辞書形/ない形）' },
        { type: 'particle', text: 'と' },
        { type: 'variable', variableName: '必然结果' },
      ],
    },
    examples: [
      {
        japanese: '春になると、桜が咲きます。',
        reading: 'はるになると、さくらがさきます。',
        english: 'When spring comes, cherry blossoms bloom.',
        chinese: '一到春天，樱花就开。',
      },
      {
        japanese: 'このボタンを押すと、ドアが開きます。',
        reading: 'このぼたんをおすと、どあがあきます。',
        english: 'If you press this button, the door opens.',
        chinese: '一按这个按钮，门就会开。',
      },
    ],
    relatedPoints: ['grammar-core-044', 'grammar-core-045'],
  },
  {
    id: 'grammar-core-044',
    pattern: '条件形：〜ば',
    meaning: 'If (conditional — general hypothetical)',
    chineseExplanation:
      '假定条件："如果……的话"。动词：え段+ば（書けば）；い形容词：けれ+ば（高ければ）；な形容词/名词：なら+ば（静かならば，常省略ば→なら）。比「と」更侧重假设性。后项可以是意志/请求。',
    englishExplanation:
      'Hypothetical conditional: "if." Verbs: -e + ば. I-adjs: けれ+ば. Na-adjs/nouns: なら(ば). Unlike と, ば allows volitional/request results. More hypothetical than と.',
    difficulty: 'N4',
    structure: {
      parts: [
        { type: 'variable', variableName: '条件', description: 'ば形' },
        { type: 'variable', variableName: '结果', description: '可接意志/请求' },
      ],
    },
    examples: [
      {
        japanese: '天気がよければ、公園に行きます。',
        reading: 'てんきがよければ、こうえんにいきます。',
        english: 'If the weather is good, I will go to the park.',
        chinese: '如果天气好，就去公园。',
      },
      {
        japanese: '安ければ買います。',
        reading: 'やすければかいます。',
        english: "I'll buy it if it's cheap.",
        chinese: '如果便宜就买。',
      },
    ],
    relatedPoints: ['grammar-core-043', 'grammar-core-045'],
  },
  {
    id: 'grammar-core-045',
    pattern: '条件形：〜たら',
    meaning: 'If/when (specific one-time condition)',
    chineseExplanation:
      'たら是四个条件形中最常用最安全的——表示特定条件下发生的事情："如果……了的话"/"……之后"。接续：た形+ら。后项可以是意志/请求/推测，使用范围最广。①假定条件：安かったら買う；②确定条件（=之后）：家に帰ったら電話する。',
    englishExplanation:
      'たら is the most versatile conditional — safest choice for learners. Formation: ta-form + ら. Allows volition/request/inference. Two uses: ①hypothetical (if), ②temporal (when/after).',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '条件', description: 'た形+ら' },
        { type: 'variable', variableName: '结果', description: '可接意志/请求' },
      ],
    },
    examples: [
      {
        japanese: '安かったら、買います。',
        reading: 'やすかったら、かいます。',
        english: "I'll buy it if it's cheap.",
        chinese: '如果便宜就买。',
      },
      {
        japanese: '家に帰ったら、手を洗ってください。',
        reading: 'うちにかえったら、てをあらってください。',
        english: 'Please wash your hands when you get home.',
        chinese: '回家后请洗手。',
      },
    ],
    relatedPoints: ['grammar-core-043', 'grammar-core-044', 'grammar-core-019'],
  },
  {
    id: 'grammar-core-046',
    pattern: '条件形：〜なら',
    meaning: 'If it is the case that — topic-based conditional',
    chineseExplanation:
      '「なら」= "如果是……的话"（承接话题条件）。接续：名词/な形容词直接+なら；动词/い形容词普通体+なら。与其他条件形的区别——承接对方的话，对话题做出回应/建议：A「日本に行きたい」B「日本なら、春がおすすめだよ」。',
    englishExplanation:
      'なら = "if it is the case that" (topic-based). Takes the previous statement as given and responds with a comment/suggestion. Unique among conditionals — used when reacting to what someone just said.',
    difficulty: 'N4',
    structure: {
      parts: [
        { type: 'variable', variableName: '话题条件' },
        { type: 'particle', text: 'なら' },
        { type: 'variable', variableName: '回应/建议' },
      ],
    },
    examples: [
      {
        japanese: '日本に行くなら、春がいいですよ。',
        reading: 'にほんにいくなら、はるがいいですよ。',
        english: 'If you are going to Japan, spring is a good time.',
        chinese: '你要去日本的话，春天比较好哦。',
      },
    ],
    relatedPoints: ['grammar-core-043', 'grammar-core-044', 'grammar-core-045'],
  },
  {
    id: 'grammar-core-047',
    pattern: '〜あげる / 〜くれる / 〜もらう',
    meaning: 'Giving and receiving — the three-direction system',
    chineseExplanation:
      '日语授受动词是三方系统：①あげる = 我给他人（内→外）；②くれる = 他人给我（外→内）；③もらう = 我从他人得到（内←外，主语是接受者）。方向性极重要——"朋友给我"用くれる不是あげる。敬语版：差し上げる/くださる/いただく。',
    englishExplanation:
      'Three-way giving/receiving system unique to Japanese: ①あげる = I give to others (inside → outside); ②くれる = others give to me (outside → inside); ③もらう = I receive from others (inside ← outside). Direction is everything.',
    difficulty: 'N5',
    structure: {
      parts: [
        { type: 'variable', variableName: '给予者' },
        { type: 'particle', text: 'は/が' },
        { type: 'variable', variableName: '接受者' },
        { type: 'particle', text: 'に' },
        { type: 'variable', variableName: '物' },
        { type: 'particle', text: 'を' },
        { type: 'verbEnding', text: 'あげる / くれる / もらう' },
      ],
    },
    examples: [
      {
        japanese: '私は友達にプレゼントをあげました。',
        reading: 'わたしはともだちにぷれぜんとをあげました。',
        english: 'I gave a present to my friend.',
        chinese: '我送了礼物给朋友。',
      },
      {
        japanese: '友達が（私に）プレゼントをくれました。',
        reading: 'ともだちが（わたしに）ぷれぜんとをくれました。',
        english: 'My friend gave me a present.',
        chinese: '朋友送了我礼物。',
      },
      {
        japanese: '私は友達にプレゼントをもらいました。',
        reading: 'わたしはともだちにぷれぜんとをもらいました。',
        english: 'I received a present from my friend.',
        chinese: '我从朋友那里收到了礼物。',
      },
    ],
    relatedPoints: ['grammar-core-048'],
    chineseComparison:
      '中文用"给"一个词覆盖三种关系，日语必须区分方向。中国学习者最易犯的错误是对老师说「先生、教えてあげます」（我教你——很失礼！），应为「教えていただけませんか」（您能教我吗/请您教我）。',
  },
  {
    id: 'grammar-core-048',
    pattern: '〜てあげる / 〜てくれる / 〜てもらう',
    meaning: 'Doing favors — the direction system extended',
    chineseExplanation:
      '授受动词+て形表示做某事作为一种恩惠/帮忙：①〜てあげる = "（我）帮你做……"（内→外）；②〜てくれる = "（你/他）帮我做……"（外→内，有感激之情）；③〜てもらう = "请/让……帮做"（接受恩惠）。注意：直接对长辈用「〜てあげる」可能失礼，应换敬语。',
    englishExplanation:
      'Giving/receiving + te-form expresses doing something as a favor: ①〜てあげる = do for someone (inside→outside); ②〜てくれる = someone does for me (outside→inside, implies gratitude); ③〜てもらう = have someone do (receiving a favor).',
    difficulty: 'N4',
    structure: {
      parts: [
        { type: 'variable', variableName: '动作', description: 'て形' },
        { type: 'verbEnding', text: 'あげる / くれる / もらう' },
      ],
    },
    examples: [
      {
        japanese: '友達に日本語を教えてあげました。',
        reading: 'ともだちににほんごをおしえてあげました。',
        english: 'I taught Japanese to my friend.',
        chinese: '我教了朋友日语。',
      },
      {
        japanese: '母が弁当を作ってくれました。',
        reading: 'ははがべんとうをつくってくれました。',
        english: 'My mother made a lunch box for me.',
        chinese: '妈妈给我做了便当。（感激的语气）',
      },
      {
        japanese: '先生に作文を直してもらいました。',
        reading: 'せんせいにさくぶんをなおしてもらいました。',
        english: 'I had the teacher correct my essay.',
        chinese: '我请老师帮我改了作文。',
      },
    ],
    relatedPoints: ['grammar-core-047'],
  },
  {
    id: 'grammar-core-049',
    pattern: '〜つもり',
    meaning: 'Intend to / plan to',
    chineseExplanation:
      '辞書形/ない形 + つもり = "打算……/不打算……"。表达明确的个人意志或计划。否定形式有两种：①辞書形+つもりはない = 没有……的打算（否定意图）；②ない形+つもり = 打算不……（否定行为）。注意：不用〜つもり询问他人意图（可能显得冒犯）。',
    englishExplanation:
      'Dictionary/ない form + つもり = "intend to / plan to." Expresses firm intention. Two negatives: ①つもりはない = have no intention to; ②ないつもり = intend not to. Avoid asking others with つもり (can sound pushy).',
    difficulty: 'N4',
    structure: {
      parts: [
        { type: 'variable', variableName: '动词', description: '辞書形/ない形' },
        { type: 'suffix', text: 'つもり', description: '打算' },
      ],
    },
    examples: [
      {
        japanese: '来年、日本に留学するつもりです。',
        reading: 'らいねん、にほんにりゅうがくするつもりです。',
        english: 'I plan to study abroad in Japan next year.',
        chinese: '我打算明年去日本留学。',
      },
      {
        japanese: '今日は何もしないつもりです。',
        reading: 'きょうはなにもしないつもりです。',
        english: 'I intend to do nothing today.',
        chinese: '今天打算什么都不做。',
      },
    ],
    relatedPoints: ['grammar-core-031'],
  },
  {
    id: 'grammar-core-050',
    pattern: '〜はず',
    meaning: 'Should be / is supposed to — logical expectation',
    chineseExplanation:
      '普通体 + はず = "按理说应该……/应该会……"。表达基于已知信息的合理推断，确信度高于「かもしれない」但低于「に違いない」。注意：①名词/な形容词接な+はず（彼は学生なはず）；②否定ない+はず。不同於「べき」——「はず」是推断，「べき」是义务/建议。',
    englishExplanation:
      'Plain form + はず = "should / is supposed to" (logical expectation). Higher certainty than かもしれない, lower than に違いない. Nouns/na-adjs take な before はず. Contrast with べき (moral obligation).',
    difficulty: 'N4',
    structure: {
      parts: [
        { type: 'variable', variableName: '前提信息', description: '普通体（名/な形+な）' },
        { type: 'suffix', text: 'はず', description: '应该' },
      ],
    },
    examples: [
      {
        japanese: '彼はもう着いたはずです。',
        reading: 'かれはもうついたはずです。',
        english: 'He should have arrived by now.',
        chinese: '他按理说应该已经到了。',
      },
      {
        japanese: 'この薬を飲めば、治るはずです。',
        reading: 'このくすりをのめば、なおるはずです。',
        english: 'If you take this medicine, you should get better.',
        chinese: '吃了这个药应该会好的。',
      },
    ],
    relatedPoints: ['grammar-core-036', 'grammar-core-044'],
  },
];
