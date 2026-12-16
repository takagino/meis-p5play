import { Hono } from 'hono'; // Webサーバーを作るためのフレームワーク
import { cors } from 'hono/cors'; // 異なる場所（URL）からの通信を許可する機能
import { GoogleGenAI } from '@google/genai'; // GoogleのAI「Gemini」を使うための公式ツール

// 環境変数（秘密の鍵など）の型（タイプ）を定義する
type Bindings = {
  GEMINI_API_KEY: string;
};

// アプリケーション（サーバー）の作成
const app = new Hono<{ Bindings: Bindings }>();

// 【CORSの設定】
// どのサイトからでもアクセスできるように許可証を発行する（授業用なので全許可 '*'）
app.use('/*', cors());

// 【生存確認用のルート】
app.get('/', (c) => c.text('Gemini Worker is running!'));

// 【JSON抽出関数】
// AIが「答えは { ... } です」のように余計な文字をつけてきた時に、
// データの本体である「{ ... }」の部分だけを綺麗に切り抜く関数
const extractJson = (rawString: string): string => {
  const start = rawString.indexOf('{');
  if (start === -1) return rawString;

  let depth = 0;
  for (let i = start; i < rawString.length; i++) {
    if (rawString[i] === '{') depth++;
    if (rawString[i] === '}') depth--;
    if (depth === 0) {
      return rawString.substring(start, i + 1);
    }
  }
  return rawString;
};

// 【AI分析の窓口】
app.post('/api/gemini', async (c) => {
  try {
    const body = await c.req.json<{ prompt: string; instruction?: string }>();
    const userPrompt = body.prompt;
    const systemInstruction =
      body.instruction || 'あなたは有能なアシスタントです。';

    if (!userPrompt) {
      return c.json({ error: 'プロンプトが必要です' }, 400);
    }

    const apiKey = c.env.GEMINI_API_KEY;
    if (!apiKey) {
      return c.json({ error: 'APIキーが設定されていません' }, 500);
    }

    // Geminiを起動する（キーをセット）
    const genai = new GoogleGenAI({ apiKey: apiKey });

    // AIにリクエストを送る
    const result = await genai.models.generateContent({
      model: 'gemini-3.5-flash-lite', // 2026年現在の軽量・高速モデル
      config: {
        responseMimeType: 'application/json', // 「必ずJSON形式で返してね」という指示
        systemInstruction: systemInstruction, // AIへのキャラ設定
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: userPrompt }], // ユーザーの言葉
        },
      ],
    });

    const responseText = result.text ?? '';
    const cleanText = extractJson(responseText);
    const jsonResponse = JSON.parse(cleanText);

    return c.json({ result: jsonResponse });
  } catch (error) {
    console.error(error);
    return c.json({ error: 'AIエラーが発生しました' }, 500);
  }
});

export default app;
