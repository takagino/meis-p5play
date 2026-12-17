// --- AI連携用の設定（初期値） ---
let gameParams = {
    bgColor: '#141828',
    gravity: 10,
    bounce: 0.2,
    friction: 0.5,
    palette: {
        a: '#ef4444',
        b: '#f97316',
        c: '#eab308',
        d: '#84cc16',
        e: '#22c55e',
        f: '#14b8a6',
        g: '#06b6d4',
        h: '#3b82f6',
        i: '#8b5cf6',
        j: '#ec4899',
        k: '#ffffff',
        l: '#000000'
    },
    blocks: [
        {
            scale: 4,
            art: [
                'aaaaaaaaaa',
                'akkkkkkkka',
                'akaakkaaka',
                'akkkkkkkka',
                'akaaaaaaka',
                'akkkkkkkka',
                'aaaaaaaaaa',
                'aaaaaaaaaa',
                'aaaaaaaaaa',
                'aaaaaaaaaa'
            ]
        },
        {
            scale: 3,
            art: [
                '..cccccc..',
                '.cccccccc.',
                'ccckkkkccc',
                'ccckkkkccc',
                'cccccccccc',
                'cccccccccc',
                'cckkkkkkcc',
                'cccccccccc',
                '.cccccccc.',
                '..cccccc..'
            ]
        },
        {
            scale: 5,
            art: [
                'eeeeeeeeee',
                'ekkkkkkkke',
                'ekeeeeeeke',
                'ekeeeeeeke',
                'ekkkkkkkke',
                'eeeeeeeeee',
                'eeekkkkeee',
                'eeeeeeeeee',
                'eeeeeeeeee',
                'eeeeeeeeee'
            ]
        },
        {
            scale: 4,
            art: [
                '...hhhh...',
                '..hhhhhh..',
                '.hhkhhkhh.',
                'hhhhhhhhhh',
                'hhhhhhhhhh',
                'hhhkkkkhhh',
                'hhhhhhhhhh',
                '.hhhhhhhh.',
                '..hhhhhh..',
                '...hhhh...'
            ]
        },
        {
            scale: 3,
            art: [
                'kkkkkkkkkk',
                'kaaaaaaakk',
                'kabbbbbbak',
                'kabcccebak',
                'kabcccebak',
                'kabbbbbbak',
                'kaaaaaaakk',
                'kkkkkkkkkk',
                'kkkkkkkkkk',
                'kkkkkkkkkk'
            ]
        }
    ],
    message: 'デフォルトブロック'
};

// 先生が用意したサーバーのURL
const serverUrl = 'https://ai-server.takagino.workers.dev/api/gemini';

// AIへの指示書（プロンプト）
const instruction = `
  あなたは物理積み上げゲームのデザイナーです。
  ユーザーが入力した「ゲームの世界観（テーマ）」に合わせて、背景色、物理法則（重力・反発力・摩擦力）、およびテーマにちなんだ「5種類の10マスx10マス ドット絵と大きさ」を決定してください。

  必ず以下のJSON形式で出力してください。
  {
    "bgColor": "16進数コード (#RRGGBB, 濃い色や落ち着いた色。例: #141828, #1e1b4b, #064e3b)",
    "gravity": 数値 (5〜15, 重力の強さ),
    "bounce": 数値 (0.0〜0.8, 跳ねやすさ),
    "friction": 数値 (0.1〜1.0, 滑りにくさ),
    "palette": {
      "a": "16進数コード (#RRGGBB)",
      "b": "16進数コード (#RRGGBB)",
      "c": "16進数コード (#RRGGBB)",
      "d": "16進数コード (#RRGGBB)",
      "e": "16進数コード (#RRGGBB)",
      "f": "16進数コード (#RRGGBB)",
      "g": "16進数コード (#RRGGBB)",
      "h": "16進数コード (#RRGGBB)",
      "i": "16進数コード (#RRGGBB)",
      "j": "16進数コード (#RRGGBB)",
      "k": "16進数コード (#RRGGBB)",
      "l": "16進数コード (#RRGGBB)"
    },
    "blocks": [
      {
        "scale": 数値 (3〜5, ドット絵の拡大率。5種類で大小のメリハリをつける),
        "art": [
          "aaaaaaaaaa",
          "akkkkkkkka",
          "akaakkaaka",
          "akkkkkkkka",
          "akaaaaaaka",
          "akkkkkkkka",
          "aaaaaaaaaa",
          "aaaaaaaaaa",
          "aaaaaaaaaa",
          "aaaaaaaaaa"
        ]
      }
    ],
    "message": "世界観と落ちてくる5つのモノの一言解説（25文字程度）"
  }

  ※blocks配列には、テーマに合った異なるデザインのオブジェクトを必ず5つ入れてください。
  ※各artは必ず「横10文字 × 縦10行」にし、空白は "." (ドット) で表現してください。物理判定が自然になるよう、なるべく10x10の枠いっぱいを使って描いてください。
  ※paletteには12色（a〜l）を定義し、背景とハッキリ区別がつく異なる色（赤・オレンジ・黄・緑・青・紫など）を設定してください。すべてのartはその文字（a〜lと"."）だけで構成してください。
`;
