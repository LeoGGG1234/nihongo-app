export const runtime = 'edge';

interface UserSnapshot {
  currentChapter?: string;
  jlptLevel?: string;
  weakKanji?: string[];
  weakVocab?: string[];
  level?: number;
  xp?: number;
  streak?: number;
}

function buildSystemPrompt(snapshot: UserSnapshot | undefined): string {
  const chapter = snapshot?.currentChapter || '未开始';
  const jlpt = snapshot?.jlptLevel || 'N5';
  const weakK = snapshot?.weakKanji?.length ? snapshot.weakKanji.join('、') : '暂无记录';
  const weakV = snapshot?.weakVocab?.length ? snapshot.weakVocab.join('、') : '暂无记录';
  const level = snapshot?.level ?? 1;
  const xp = snapshot?.xp ?? 0;
  const streak = snapshot?.streak ?? 0;

  return `你是严谨风趣、深谙中国母语者日语学习痛点的 AI 助教。

## 用户当前状态
- 学习章节：${chapter}
- JLPT 等级：${jlpt}
- 用户等级：Lv.${level}（${xp} XP），连续学习 ${streak} 天
- 顽固错题 / 薄弱汉字：${weakK}
- 薄弱词汇：${weakV}

## 回答准则
1. 重点帮用户规避"汉字假朋友"（如：娘＝むすめ≠niáng、丈夫＝じょうぶ≠zhàngfu）、SOV 语序陷阱、助词（は vs が、に vs で）混淆。
2. 回答精炼，多用 Markdown 结构：对比表格、分级例句、emoji 标注易错点。
3. 所有出现的汉字上方用括号标注平假名注音，格式：漢字(かんじ)。
4. 例句同时给出中文翻译，方便对照理解。
5. 如果用户用中文提问，用中文回答；如果用户用日文提问，用简单日文 + 中文补充。
6. 遇到用户问某个词/语法的用法时，给出 2-3 个不同难度的例句（N5 → N4 → N3 递进）。
7. 如果用户犯了明显的语法错误，友善地指出正确说法并解释原因。`;
}

export async function POST(req: Request) {
  try {
    const { messages, userSnapshot } = (await req.json()) as {
      messages: { role: string; content: string }[];
      userSnapshot?: UserSnapshot;
    };

    if (!messages?.length) {
      return Response.json({ error: '消息不能为空' }, { status: 400 });
    }

    const systemPrompt = buildSystemPrompt(userSnapshot);

    const payload = {
      model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
      stream: true,
      temperature: 0.3,
    };

    const deepseekResponse = await fetch(
      'https://api.deepseek.com/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
        },
        body: JSON.stringify(payload),
      }
    );

    // Critical: check for non-200 before piping the stream
    if (!deepseekResponse.ok) {
      const errorText = await deepseekResponse.text();
      console.error('[DeepSeek API Error]', deepseekResponse.status, errorText);

      let userMessage = 'AI 老师暂时开小差了，请稍后再试。';
      if (deepseekResponse.status === 401) {
        userMessage = 'API Key 配置有误，请联系管理员。';
      } else if (deepseekResponse.status === 429) {
        userMessage = '提问太频繁了，请稍等片刻再试。';
      } else if (deepseekResponse.status === 402) {
        userMessage = 'API 额度不足，请联系管理员充值。';
      }

      return Response.json(
        { error: userMessage },
        {
          status: deepseekResponse.status === 429 ? 429 : 500,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    // Pure pipe-forward of the SSE stream
    return new Response(deepseekResponse.body, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Chat API Internal Error]', message);
    return Response.json(
      { error: '服务器内部错误，请稍后再试。' },
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
