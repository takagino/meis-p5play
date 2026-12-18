let gameParams = {
    bgColor: '#141828',
    playerSpeed: 5,
    enemySpeed: 4.5,
    spawnRate: 15,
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
    // 自機（1種類）
    player: {
        scale: 3,
        art: [
            '....gg....',
            '...gggg...',
            '..ggkkgg..',
            '..gggggg..',
            '.gggggggg.',
            'gggggggggg',
            'gg.gggg.gg',
            '...g..g...',
            '..bb..bb..',
            '..........'
        ]
    },
    // 敵（3種類）
    enemies: [
        {
            scale: 3,
            art: [
                '..aaaaaa..',
                '.aaaaaaaa.',
                'aakkaaaaka',
                'aaaaaaaaaa',
                'aaakkkkaaa',
                'aaaaaaaaaa',
                '.aaaaaaaa.',
                '..aa..aa..',
                '.aa....aa.',
                '..........'
            ]
        },
        {
            scale: 4,
            art: [
                '...iiii...',
                '..iiiiii..',
                '.iikiiiki.',
                'iiiiiiiiii',
                'iiiiiiiiii',
                'iiikkkkiii',
                'iiiiiiiiii',
                '.iiiiiiii.',
                '..ii..ii..',
                '..........'
            ]
        },
        {
            scale: 3,
            art: [
                '..cccccc..',
                '.cccccccc.',
                'cckkcckkcc',
                'cccccccccc',
                'ccckkkkccc',
                '.cccccccc.',
                '..cccccc..',
                '.cc....cc.',
                'cc......cc',
                '..........'
            ]
        }
    ],
    message: 'デフォルト避けゲーム'
};

// 先生が用意したサーバーのURL（※先ほど設定したURLを入力）
const serverUrl = 'https://ai-server.takagino.workers.dev/api/gemini';

// AIへの指示書（プロンプト）
const instruction = `
  あなたは全方位避けゲームのデザイナーです。
  ユーザーが入力した「ゲームの世界観（テーマ）」に合わせて、背景色、移動・敵の出現バランス、およびテーマにちなんだ「プレイヤー1種類のドット絵」と「敵3種類のドット絵」を決定してください。

  必ず以下のJSON形式で出力してください。
  {
    "bgColor": "16進数コード (#RRGGBB, 濃い色や落ち着いた色。例: #141828, #1e1b4b, #064e3b)",
    "playerSpeed": 数値 (4〜8, 自機の移動速度),
    "enemySpeed": 数値 (3.5〜7, 敵の移動速度),
    "spawnRate": 数値 (8〜22, 敵の出現間隔フレーム数。小さいほど大量に出る),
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
    "player": {
      "scale": 数値 (3〜4, ドット絵の拡大率),
      "art": [
        "....gg....",
        "...gggg...",
        "..ggkkgg..",
        "..gggggg..",
        ".gggggggg.",
        "gggggggggg",
        "gg.gggg.gg",
        "...g..g...",
        "..bb..bb..",
        ".........."
      ]
    },
    "enemies": [
      {
        "scale": 数値 (3〜4, ドット絵の拡大率),
        "art": [
          "..aaaaaa..",
          ".aaaaaaaa.",
          "aakkaaaaka",
          "aaaaaaaaaa",
          "aaakkkkaaa",
          "aaaaaaaaaa",
          ".aaaaaaaa.",
          "..aa..aa..",
          ".aa....aa.",
          ".........."
        ]
      }
    ],
    "message": "世界観とプレイヤー・敵の一言解説（25文字程度）"
  }

  ※enemies配列には、テーマに合った異なるデザインの敵を必ず3つ入れてください。
  ※各artは必ず「横10文字 × 縦10行」にし、空白は "." (ドット) で表現してください。
  ※paletteには12色（a〜l）を定義し、背景とハッキリ区別がつく異なる色を設定してください。すべてのartはその文字（a〜lと"."）だけで構成してください。
`;