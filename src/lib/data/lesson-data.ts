import type { Lesson } from '@/db/types';

export const kanaLessons: Lesson[] = [
  // ─── Chapter 1: Hiragana (10 lessons) ─────────────
  {
    id: 'hiragana-1',
    chapter: 1,
    order: 1,
    title: 'Hiragana: あいうえお',
    titleZh: '平假名：あ行',
    type: 'kana',
    prerequisites: [],
    xpReward: 50,
    estimatedMinutes: 10,
    content: [
      {
        type: 'text',
        instructions: '欢迎来到平假名的世界！',
        data: {
          text: `平假名（ひらがな）是日语最基本的文字，每个字符代表一个音节。

あ行（a行）是平假名的第一行，包含五个基本元音：あ(a)、い(i)、う(u)、え(e)、お(o)。

这些假名都是从汉字演变而来：
• あ ← 安 (ān)
• い ← 以 (yǐ)
• う ← 宇 (yǔ)
• え ← 衣 (yī)
• お ← 於 (yú)

记住这些汉字的发音能帮助你联想记忆假名的读音！`,
        },
      },
      {
        type: 'flashcard',
        instructions: '逐个学习あ行的五个假名，点击卡片翻转查看读音。',
        data: { kanaIds: ['hiragana-a', 'hiragana-i', 'hiragana-u', 'hiragana-e', 'hiragana-o'] },
      },
      {
        type: 'quiz',
        instructions: '来测试一下你记住了吗？',
        data: { kanaType: 'hiragana', mode: 'kana-to-romaji', count: 5, filterGroup: 'あ行' },
      },
      {
        type: 'writing',
        instructions: '描红练习：跟着字帖写出每个假名。',
        data: { kanaIds: ['hiragana-a', 'hiragana-i', 'hiragana-u', 'hiragana-e', 'hiragana-o'] },
      },
    ],
  },
  {
    id: 'hiragana-2',
    chapter: 1,
    order: 2,
    title: 'Hiragana: かきくけこ',
    titleZh: '平假名：か行',
    type: 'kana',
    prerequisites: ['hiragana-1'],
    xpReward: 50,
    estimatedMinutes: 10,
    content: [
      {
        type: 'text',
        data: {
          text: `か行（ka行）包含五个假名：か(ka)、き(ki)、く(ku)、け(ke)、こ(ko)。

汉字溯源：
• か ← 加 (jiā)
• き ← 幾 (jǐ)
• く ← 久 (jiǔ)
• け ← 計 (jì)
• こ ← 己 (jǐ)

か行的发音和中文的 k/g 相似，但日语发音更轻柔。`,
        },
      },
      {
        type: 'flashcard',
        data: { kanaIds: ['hiragana-ka', 'hiragana-ki', 'hiragana-ku', 'hiragana-ke', 'hiragana-ko'] },
      },
      {
        type: 'quiz',
        data: { kanaType: 'hiragana', mode: 'kana-to-romaji', count: 5, filterGroup: 'か行' },
      },
      {
        type: 'writing',
        data: { kanaIds: ['hiragana-ka', 'hiragana-ki', 'hiragana-ku', 'hiragana-ke', 'hiragana-ko'] },
      },
    ],
  },
  {
    id: 'hiragana-3',
    chapter: 1,
    order: 3,
    title: 'Hiragana: さしすせそ',
    titleZh: '平假名：さ行',
    type: 'kana',
    prerequisites: ['hiragana-2'],
    xpReward: 50,
    estimatedMinutes: 10,
    content: [
      {
        type: 'text',
        data: {
          text: `さ行包含：さ(sa)、し(shi)、す(su)、せ(se)、そ(so)。

注意：し读作"shi"（类似中文"西"），不是"si"。

汉字溯源：さ←左、し←之、す←寸、せ←世、そ←曾`,
        },
      },
      { type: 'flashcard', data: { kanaIds: ['hiragana-sa', 'hiragana-shi', 'hiragana-su', 'hiragana-se', 'hiragana-so'] } },
      { type: 'quiz', data: { kanaType: 'hiragana', mode: 'kana-to-romaji', count: 5, filterGroup: 'さ行' } },
      { type: 'writing', data: { kanaIds: ['hiragana-sa', 'hiragana-shi', 'hiragana-su', 'hiragana-se', 'hiragana-so'] } },
    ],
  },
  {
    id: 'hiragana-4',
    chapter: 1,
    order: 4,
    title: 'Hiragana: たちつてと',
    titleZh: '平假名：た行',
    type: 'kana',
    prerequisites: ['hiragana-3'],
    xpReward: 50,
    estimatedMinutes: 10,
    content: [
      {
        type: 'text',
        data: {
          text: `た行包含：た(ta)、ち(chi)、つ(tsu)、て(te)、と(to)。

⚠️ 中文母语者特别注意：
• ち读作"chi"（类似中文"七"），不是"ti"
• つ读作"tsu"（类似"次"但嘴唇不突出），中文没有完全对应的音，需要多加练习！

汉字溯源：た←太、ち←知、つ←川、て←天、と←止`,
        },
      },
      { type: 'flashcard', data: { kanaIds: ['hiragana-ta', 'hiragana-chi', 'hiragana-tsu', 'hiragana-te', 'hiragana-to'] } },
      { type: 'quiz', data: { kanaType: 'hiragana', mode: 'kana-to-romaji', count: 5, filterGroup: 'た行' } },
      { type: 'writing', data: { kanaIds: ['hiragana-ta', 'hiragana-chi', 'hiragana-tsu', 'hiragana-te', 'hiragana-to'] } },
    ],
  },
  {
    id: 'hiragana-5',
    chapter: 1,
    order: 5,
    title: 'Hiragana: なにぬねの',
    titleZh: '平假名：な行',
    type: 'kana',
    prerequisites: ['hiragana-4'],
    xpReward: 50,
    estimatedMinutes: 10,
    content: [
      {
        type: 'text',
        data: {
          text: `な行包含：な(na)、に(ni)、ぬ(nu)、ね(ne)、の(no)。

な行全部以 n 开头，发音简单清晰。ただしの(no)是最常见的假名之一，用作助词（的）。

汉字溯源：な←奈、に←仁、ぬ←奴、ね←祢、の←乃`,
        },
      },
      { type: 'flashcard', data: { kanaIds: ['hiragana-na', 'hiragana-ni', 'hiragana-nu', 'hiragana-ne', 'hiragana-no'] } },
      { type: 'quiz', data: { kanaType: 'hiragana', mode: 'kana-to-romaji', count: 5, filterGroup: 'な行' } },
      { type: 'writing', data: { kanaIds: ['hiragana-na', 'hiragana-ni', 'hiragana-nu', 'hiragana-ne', 'hiragana-no'] } },
    ],
  },
  {
    id: 'hiragana-6',
    chapter: 1,
    order: 6,
    title: 'Hiragana: はひふへほ',
    titleZh: '平假名：は行',
    type: 'kana',
    prerequisites: ['hiragana-5'],
    xpReward: 50,
    estimatedMinutes: 10,
    content: [
      {
        type: 'text',
        data: {
          text: `は行包含：は(ha)、ひ(hi)、ふ(fu)、へ(he)、ほ(ho)。

⚠️ 注意：ふ读作"fu"（唇齿轻轻摩擦），介于中文"夫"和"呼"之间。

另外，は在做助词时读作"wa"（和わ同音）。这在以后学语法时会见到。

汉字溯源：は←波、ひ←比、ふ←不、へ←部、ほ←保`,
        },
      },
      { type: 'flashcard', data: { kanaIds: ['hiragana-ha', 'hiragana-hi', 'hiragana-fu', 'hiragana-he', 'hiragana-ho'] } },
      { type: 'quiz', data: { kanaType: 'hiragana', mode: 'kana-to-romaji', count: 5, filterGroup: 'は行' } },
      { type: 'writing', data: { kanaIds: ['hiragana-ha', 'hiragana-hi', 'hiragana-fu', 'hiragana-he', 'hiragana-ho'] } },
    ],
  },
  {
    id: 'hiragana-7',
    chapter: 1,
    order: 7,
    title: 'Hiragana: まみむめも',
    titleZh: '平假名：ま行',
    type: 'kana',
    prerequisites: ['hiragana-6'],
    xpReward: 50,
    estimatedMinutes: 10,
    content: [
      {
        type: 'text',
        data: {
          text: `ま行包含：ま(ma)、み(mi)、む(mu)、め(me)、も(mo)。

ま行全部以 m 开头，发音简单。み(mi)和も(mo)非常常用。

汉字溯源：ま←末、み←美、む←武、め←女、も←毛`,
        },
      },
      { type: 'flashcard', data: { kanaIds: ['hiragana-ma', 'hiragana-mi', 'hiragana-mu', 'hiragana-me', 'hiragana-mo'] } },
      { type: 'quiz', data: { kanaType: 'hiragana', mode: 'kana-to-romaji', count: 5, filterGroup: 'ま行' } },
      { type: 'writing', data: { kanaIds: ['hiragana-ma', 'hiragana-mi', 'hiragana-mu', 'hiragana-me', 'hiragana-mo'] } },
    ],
  },
  {
    id: 'hiragana-8',
    chapter: 1,
    order: 8,
    title: 'Hiragana: やゆよ',
    titleZh: '平假名：や行',
    type: 'kana',
    prerequisites: ['hiragana-7'],
    xpReward: 50,
    estimatedMinutes: 10,
    content: [
      {
        type: 'text',
        data: {
          text: `や行只有三个假名：や(ya)、ゆ(yu)、よ(yo)。加上之前学过的あ行（い和え已经覆盖了yi和ye的发音）。

汉字溯源：や←也、ゆ←由、よ←与`,
        },
      },
      { type: 'flashcard', data: { kanaIds: ['hiragana-ya', 'hiragana-yu', 'hiragana-yo'] } },
      { type: 'quiz', data: { kanaType: 'hiragana', mode: 'kana-to-romaji', count: 3, filterGroup: 'や行' } },
      { type: 'writing', data: { kanaIds: ['hiragana-ya', 'hiragana-yu', 'hiragana-yo'] } },
    ],
  },
  {
    id: 'hiragana-9',
    chapter: 1,
    order: 9,
    title: 'Hiragana: らりるれろ・わをん',
    titleZh: '平假名：ら行・わ行',
    type: 'kana',
    prerequisites: ['hiragana-8'],
    xpReward: 50,
    estimatedMinutes: 15,
    content: [
      {
        type: 'text',
        data: {
          text: `ら行：ら(ra)、り(ri)、る(ru)、れ(re)、ろ(ro)

⚠️ 中文母语者最难的发音！日语r音介于中文的l和r之间，舌尖轻弹上齿龈，更接近中文的l。

わ行：わ(wa)、を(wo)
外加拨音：ん(n)

を在现代日语中只用作助词，发音和お完全一样。ん是唯一的鼻音尾辅音。

汉字溯源：ら←良、り←利、る←留、れ←礼、ろ←呂、わ←和、を←遠`,
        },
      },
      { type: 'flashcard', data: { kanaIds: ['hiragana-ra', 'hiragana-ri', 'hiragana-ru', 'hiragana-re', 'hiragana-ro', 'hiragana-wa', 'hiragana-wo', 'hiragana-n'] } },
      { type: 'quiz', data: { kanaType: 'hiragana', mode: 'kana-to-romaji', count: 8, filterGroup: 'ら行' } },
      { type: 'writing', data: { kanaIds: ['hiragana-ra', 'hiragana-ri', 'hiragana-ru', 'hiragana-re', 'hiragana-ro'] } },
    ],
  },
  {
    id: 'hiragana-10',
    chapter: 1,
    order: 10,
    title: 'Hiragana Review: 濁音・半濁音・拗音',
    titleZh: '平假名总复习：濁音、半濁音、拗音',
    type: 'kana',
    prerequisites: ['hiragana-9'],
    xpReward: 100,
    estimatedMinutes: 20,
    content: [
      {
        type: 'text',
        data: {
          text: `除了46个基本清音，平假名还有：

**濁音（だくおん）**：在清音右上角加两个点（゛）
• か行→が行：が(ga)、ぎ(gi)、ぐ(gu)、げ(ge)、ご(go)
• さ行→ざ行：ざ(za)、じ(ji)、ず(zu)、ぜ(ze)、ぞ(zo)
• た行→だ行：だ(da)、ぢ(ji)、づ(zu)、で(de)、ど(do)
• は行→ば行：ば(ba)、び(bi)、ぶ(bu)、べ(be)、ぼ(bo)

**半濁音（はんだくおん）**：在は行右上角加小圆圈（゜）
• ぱ(pa)、ぴ(pi)、ぷ(pu)、ぺ(pe)、ぽ(po)

**拗音（ようおん）**：小ゃ/ゅ/ょ组合
• きゃ(kya)、きゅ(kyu)、きょ(kyo)、しゃ(sha) 等等`,
        },
      },
      { type: 'flashcard', data: { kanaType: 'hiragana', filterCategories: ['dakuon', 'handakuon', 'yoon'] } },
      { type: 'quiz', data: { kanaType: 'hiragana', mode: 'kana-to-romaji', count: 15 } },
      {
        type: 'multipleChoice',
        instructions: '最终测验：50音全掌握',
        data: { quizType: 'kana_full', kanaType: 'hiragana', count: 20 },
      },
    ],
  },
  // ─── Chapter 2: Katakana (10 lessons) ─────────────
  {
    id: 'katakana-1',
    chapter: 2,
    order: 1,
    title: 'Katakana: アイウエオ',
    titleZh: '片假名：ア行',
    type: 'kana',
    prerequisites: ['hiragana-10'],
    xpReward: 50,
    estimatedMinutes: 10,
    content: [
      {
        type: 'text',
        data: {
          text: `片假名（カタカナ）用来书写外来语、外国人名、动植物名称、强调语气等。

ア行：ア(a)、イ(i)、ウ(u)、エ(e)、オ(o)
和平假名一样都是五个元音。

💡 片假名的字形比较硬朗，有棱角；平假名比较圆润柔和。

汉字溯源：ア←阿、イ←伊、ウ←宇、エ←江、オ←於`,
        },
      },
      { type: 'flashcard', data: { kanaIds: ['katakana-a', 'katakana-i', 'katakana-u', 'katakana-e', 'katakana-o'] } },
      { type: 'quiz', data: { kanaType: 'katakana', mode: 'kana-to-romaji', count: 5, filterGroup: 'ア行' } },
      { type: 'writing', data: { kanaIds: ['katakana-a', 'katakana-i', 'katakana-u', 'katakana-e', 'katakana-o'] } },
    ],
  },
  {
    id: 'katakana-2',
    chapter: 2,
    order: 2,
    title: 'Katakana: カキクケコ',
    titleZh: '片假名：カ行',
    type: 'kana',
    prerequisites: ['katakana-1'],
    xpReward: 50,
    estimatedMinutes: 10,
    content: [
      { type: 'text', data: { text: 'カ行：カ(ka)、キ(ki)、ク(ku)、ケ(ke)、コ(ko)\n\n注意：ク(ku)和ケ(ke)是很常用的片假名。' } },
      { type: 'flashcard', data: { kanaIds: ['katakana-ka', 'katakana-ki', 'katakana-ku', 'katakana-ke', 'katakana-ko'] } },
      { type: 'quiz', data: { kanaType: 'katakana', mode: 'kana-to-romaji', count: 5, filterGroup: 'カ行' } },
      { type: 'writing', data: { kanaIds: ['katakana-ka', 'katakana-ki', 'katakana-ku', 'katakana-ke', 'katakana-ko'] } },
    ],
  },
  {
    id: 'katakana-3',
    chapter: 2,
    order: 3,
    title: 'Katakana: サシスセソ',
    titleZh: '片假名：サ行',
    type: 'kana',
    prerequisites: ['katakana-2'],
    xpReward: 50,
    estimatedMinutes: 10,
    content: [
      {
        type: 'text',
        data: {
          text: `サ行：サ(sa)、シ(shi)、ス(su)、セ(se)、ソ(so)

⚠️ シ(shi)和ツ(tsu)容易混淆！シ的两点更水平，ツ的两点更竖直。`,
        },
      },
      { type: 'flashcard', data: { kanaIds: ['katakana-sa', 'katakana-shi', 'katakana-su', 'katakana-se', 'katakana-so'] } },
      { type: 'quiz', data: { kanaType: 'katakana', mode: 'kana-to-romaji', count: 5, filterGroup: 'サ行' } },
    ],
  },
  {
    id: 'katakana-4',
    chapter: 2,
    order: 4,
    title: 'Katakana: タチツテト',
    titleZh: '片假名：タ行',
    type: 'kana',
    prerequisites: ['katakana-3'],
    xpReward: 50,
    estimatedMinutes: 10,
    content: [
      { type: 'text', data: { text: 'タ行：タ(ta)、チ(chi)、ツ(tsu)、テ(te)、ト(to)\n\nツ(tsu)两点竖排，シ(shi)两点横排。记忆技巧：ツ=川(tsu)→竖的、シ=之(shi)→横的。' } },
      { type: 'flashcard', data: { kanaIds: ['katakana-ta', 'katakana-chi', 'katakana-tsu', 'katakana-te', 'katakana-to'] } },
      { type: 'quiz', data: { kanaType: 'katakana', mode: 'kana-to-romaji', count: 5, filterGroup: 'タ行' } },
    ],
  },
  {
    id: 'katakana-5',
    chapter: 2,
    order: 5,
    title: 'Katakana: ナニヌネノ',
    titleZh: '片假名：ナ行',
    type: 'kana',
    prerequisites: ['katakana-4'],
    xpReward: 50,
    estimatedMinutes: 10,
    content: [
      { type: 'text', data: { text: 'ナ行：ナ(na)、ニ(ni)、ヌ(nu)、ネ(ne)、ノ(no)\n\nノ(no)只有一画，很容易记。和汉字"ノ"（撇）很像。' } },
      { type: 'flashcard', data: { kanaIds: ['katakana-na', 'katakana-ni', 'katakana-nu', 'katakana-ne', 'katakana-no'] } },
      { type: 'quiz', data: { kanaType: 'katakana', mode: 'kana-to-romaji', count: 5, filterGroup: 'ナ行' } },
    ],
  },
  {
    id: 'katakana-6',
    chapter: 2,
    order: 6,
    title: 'Katakana: ハヒフヘホ',
    titleZh: '片假名：ハ行',
    type: 'kana',
    prerequisites: ['katakana-5'],
    xpReward: 50,
    estimatedMinutes: 10,
    content: [
      { type: 'text', data: { text: 'ハ行：ハ(ha)、ヒ(hi)、フ(fu)、ヘ(he)、ホ(ho)' } },
      { type: 'flashcard', data: { kanaIds: ['katakana-ha', 'katakana-hi', 'katakana-fu', 'katakana-he', 'katakana-ho'] } },
      { type: 'quiz', data: { kanaType: 'katakana', mode: 'kana-to-romaji', count: 5, filterGroup: 'ハ行' } },
    ],
  },
  {
    id: 'katakana-7',
    chapter: 2,
    order: 7,
    title: 'Katakana: マミムメモ',
    titleZh: '片假名：マ行',
    type: 'kana',
    prerequisites: ['katakana-6'],
    xpReward: 50,
    estimatedMinutes: 10,
    content: [
      { type: 'text', data: { text: 'マ行：マ(ma)、ミ(mi)、ム(mu)、メ(me)、モ(mo)\n\nミ(mi)只有三画，很像数字3。ム(mu)很像"厶"。' } },
      { type: 'flashcard', data: { kanaIds: ['katakana-ma', 'katakana-mi', 'katakana-mu', 'katakana-me', 'katakana-mo'] } },
      { type: 'quiz', data: { kanaType: 'katakana', mode: 'kana-to-romaji', count: 5, filterGroup: 'マ行' } },
    ],
  },
  {
    id: 'katakana-8',
    chapter: 2,
    order: 8,
    title: 'Katakana: ヤユヨ・ラリルレロ',
    titleZh: '片假名：ヤ行・ラ行',
    type: 'kana',
    prerequisites: ['katakana-7'],
    xpReward: 50,
    estimatedMinutes: 15,
    content: [
      { type: 'text', data: { text: 'ヤ行：ヤ(ya)、ユ(yu)、ヨ(yo)\nラ行：ラ(ra)、リ(ri)、ル(ru)、レ(re)、ロ(ro)\n\nル(ru)很像"儿"字！レ(re)只有一画。' } },
      { type: 'flashcard', data: { kanaIds: ['katakana-ya', 'katakana-yu', 'katakana-yo', 'katakana-ra', 'katakana-ri', 'katakana-ru', 'katakana-re', 'katakana-ro'] } },
      { type: 'quiz', data: { kanaType: 'katakana', mode: 'kana-to-romaji', count: 8 } },
    ],
  },
  {
    id: 'katakana-9',
    chapter: 2,
    order: 9,
    title: 'Katakana: ワヲン・濁音・拗音',
    titleZh: '片假名：ワ行・濁音・拗音',
    type: 'kana',
    prerequisites: ['katakana-8'],
    xpReward: 100,
    estimatedMinutes: 20,
    content: [
      {
        type: 'text',
        data: {
          text: `ワ行：ワ(wa)、ヲ(wo)
ン(n)：只有一个辅音，但发音会根据后面接的音而变化。

片假名的濁音和拗音规则和平假名完全一样。你只需要把符号加到片假名上即可。

常见外来语单词练习，注意读出来：
• コーヒー (koohii) - 咖啡
• テレビ (terebi) - 电视
• パソコン (pasokon) - 电脑
• アルバイト (arubaito) - 打工
• メニュー (menyuu) - 菜单`,
        },
      },
      { type: 'flashcard', data: { kanaType: 'katakana', filterCategories: ['dakuon', 'handakuon', 'yoon'] } },
      { type: 'quiz', data: { kanaType: 'katakana', mode: 'kana-to-romaji', count: 15 } },
    ],
  },
  {
    id: 'katakana-10',
    chapter: 2,
    order: 10,
    title: 'Katakana Final Review',
    titleZh: '片假名总复习 + 外来语挑战',
    type: 'quiz',
    prerequisites: ['katakana-9'],
    xpReward: 200,
    estimatedMinutes: 20,
    content: [
      {
        type: 'multipleChoice',
        data: { quizType: 'kana_full', kanaType: 'katakana', count: 30 },
      },
    ],
  },
];

export const allLessons: Lesson[] = [...kanaLessons];

export function getLessonsByChapter(chapter: number): Lesson[] {
  return allLessons
    .filter((l) => l.chapter === chapter)
    .sort((a, b) => a.order - b.order);
}

export function getLessonById(id: string): Lesson | undefined {
  return allLessons.find((l) => l.id === id);
}

export function getChapterInfo(chapter: number) {
  const lessons = getLessonsByChapter(chapter);
  return {
    chapter,
    lessons,
    total: lessons.length,
    totalXp: lessons.reduce((sum, l) => sum + l.xpReward, 0),
    totalMinutes: lessons.reduce((sum, l) => sum + l.estimatedMinutes, 0),
  };
}
