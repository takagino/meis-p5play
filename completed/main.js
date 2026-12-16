// --- 変数の準備 ---
let player;
let bullets, enemies;
let enemyImg;
let score = 0;

// ゲームの状態管理フラグ
let isGameStarted = false;
let isGameOver = false;

// --- AI連携用の設定（初期値） ---
// AIはこの gameParams の中身を書き換えて、世界観に合わせたゲームを作る
let gameParams = {
    bgColor: '#141828',    // 背景色
    speed: 5,              // 移動速度
    fireRate: 12,          // 連射間隔（小さいほど連射が速い）
    bulletSpeed: 9,        // 弾の速さ
    bulletSize: 8,         // 弾の大きさ
    bulletColor: '#00ffff',// 弾の色
    scale: 4,              // ドット絵の拡大率
    art: [                 // 10x10 ドット絵の設計図
        '....cc....',
        '....cc....',
        '...cbbc...',
        '...bbbb...',
        '..bbbbbb..',
        '.bb.bb.bb.',
        'bb..bb..bb',
        'b...bb...b',
        '..rr..rr..',
        '..r....r..'
    ],
    palette: {
        b: '#3b82f6',
        c: '#93c5fd',
        r: '#f97316'
    },
    enemySpeed: 3,         // 敵の移動速度
    enemyScale: 4,         // 敵ドット絵の拡大率
    enemyArt: [            // 敵の 10x10 ドット絵
        '..r....r..',
        '...r..r...',
        '..rrrrrr..',
        '.rr.rr.rr.',
        'rrrrrrrrrr',
        'r.rrrrrr.r',
        'r.r....r.r',
        '..rr..rr..',
        '..........',
        '..........'
    ],
    enemyPalette: {
        r: '#ef4444'
    },
    message: 'デフォルト戦闘機'
};

// 先生が用意したサーバーのURL
const serverUrl = 'https://ai-server.takagino.workers.dev/api/gemini';

// AIへの指示書（プロンプト）
const instruction = `
  あなたはシューティングゲームのデザイナーです。
  ユーザーが入力した「ゲームの世界観（テーマ）」に合わせて、背景色、自機（10マスx10マスの上向きドット絵）、攻撃・移動ステータス、敵キャラ（10マスx10マスの下向きドット絵）を決定してください。

  必ず以下のJSON形式で出力してください。
  {
    "bgColor": "16進数コード (#RRGGBB, 白い文字が見やすい暗め〜落ち着いた背景色)",
    "speed": 数値 (3〜8, 自機の移動速度),
    "fireRate": 数値 (6〜24, 連射間隔。小さいほど高速連射),
    "bulletSpeed": 数値 (6〜14, 弾の速さ),
    "bulletSize": 数値 (6〜16, 弾の大きさ),
    "bulletColor": "16進数コード (#RRGGBB, 暗い背景に映える明るい色)",
    "scale": 数値 (3〜5, 自機ドット絵の拡大率),
    "art": [
      "....cc....",
      "....cc....",
      "...cbbc...",
      "...bbbb...",
      "..bbbbbb..",
      ".bb.bb.bb.",
      "bb..bb..bb",
      "b...bb...b",
      "..rr..rr..",
      "..r....r.."
    ],
    "palette": {
      "a": "16進数コード (#RRGGBB)",
      "b": "16進数コード (#RRGGBB)",
      "c": "16進数コード (#RRGGBB)"
    },
    "enemySpeed": 数値 (2〜6, 敵の落下速度),
    "enemyScale": 数値 (3〜5, 敵ドット絵の拡大率),
    "enemyArt": [
      "..r....r..",
      "...r..r...",
      "..rrrrrr..",
      ".rr.rr.rr.",
      "rrrrrrrrrr",
      "r.rrrrrr.r",
      "r.r....r.r",
      "..rr..rr..",
      "..........",
      ".........."
    ],
    "enemyPalette": {
      "r": "16進数コード (#RRGGBB)"
    },
    "message": "世界観と自機・敵の一言解説（25文字程度）"
  }

  ※artとenemyArtの値は、必ず「横10文字 × 縦10行」のドット絵データにしてください。「a,b,c」などのアルファベットで形を構成し、空白は "." (ドット) で表現してください。
  ※paletteにはartで使用したすべての文字、enemyPaletteにはenemyArtで使用したすべての文字に対応する色を定義してください。
`;

// ==========================================
// 初期設定 (setup)
// ==========================================
function setup() {
    new Canvas(400, 500);

    // --- 弾グループの設定 ---
    bullets = new Group();
    bullets.d = 8;
    bullets.color = '#00ffff';
    bullets.vel.y = -9;
    bullets.overlaps(bullets);

    // --- 敵グループの設定 ---
    enemies = new Group();
    enemies.w = 28;
    enemies.h = 28;
    enemies.overlaps(enemies);

    // --- 弾と敵が当たった時の処理 ---
    bullets.overlaps(enemies, (bullet, enemy) => {
        bullet.remove();
        enemy.remove();
        score += 10;
    });

    // --- ボタンが押された時の処理 ---
    const btn = document.getElementById('actionButton');
    const input = document.getElementById('promptInput');
    const msgDisplay = document.getElementById('aiMessage');

    btn.addEventListener('click', async () => {
        const text = input.value.trim();

        if (text) {
            btn.disabled = true;
            msgDisplay.textContent = 'AIがゲームの世界を作っています...';

            try {
                const response = await fetch(serverUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ prompt: text, instruction: instruction })
                });
                const data = await response.json();
                if (data.error) throw new Error(data.error);

                gameParams = data.result;
                msgDisplay.textContent = `AI: 「${gameParams.message}」`;
            } catch (e) {
                console.error(e);
                msgDisplay.textContent = 'エラーが発生しました。もう一度試してください。';
                btn.disabled = false;
                return;
            }

            btn.disabled = false;
        }

        startGame();
        btn.blur();
    });
}

// ==========================================
// ゲーム開始・リセット
// ==========================================
function startGame() {
    isGameStarted = true;
    isGameOver = false;
    score = 0;

    if (player) player.remove();
    bullets.removeAll();
    enemies.removeAll();

    // 弾の設定を更新
    bullets.d = gameParams.bulletSize || 8;
    bullets.color = gameParams.bulletColor || '#00ffff';
    bullets.vel.y = -(gameParams.bulletSpeed || 9);

    // 敵のドット絵画像を生成
    enemyImg = spriteArt(
        gameParams.enemyArt,
        gameParams.enemyScale || 4,
        gameParams.enemyPalette
    );

    // 自機を生成して画像を設定
    player = new Sprite(width / 2, height - 60);
    player.rotationLock = true;
    player.overlaps(bullets);
    player.overlaps(enemies, (player, enemy) => {
        player.remove();
        isGameOver = true;
    });
    player.image = spriteArt(gameParams.art, gameParams.scale, gameParams.palette);
    player.w = 24;
    player.h = 24;
}

// ==========================================
// メインループ (draw)
// ==========================================
function draw() {
    background(gameParams.bgColor || '#141828'); // 世界観に合わせた背景色

    if (!isPlaying()) return;

    updatePlayer();  // 自機の移動
    updateBullets(); // 弾の自動連射と削除
    updateEnemies(); // 敵の出現
}

function isPlaying() {
    if (!isGameStarted) {
        fill('#ffffff');
        textAlign(CENTER);
        text('ボタンを押してスタート', width / 2, height / 2 - 20);
        textSize(14);
        text('移動: 左右矢印キー（自動連射）', width / 2, height / 2 + 15);
        textSize(20);
        return false;
    }

    fill('#ffffff');
    textAlign(LEFT);
    text(`SCORE: ${score}`, 15, 30);

    if (isGameOver) {
        textAlign(CENTER);
        text('GAME OVER', width / 2, height / 2);
        return false;
    }

    return true;
}

function updatePlayer() {
    if (kb.pressing('right')) {
        player.vel.x = gameParams.speed;
    } else if (kb.pressing('left')) {
        player.vel.x = -gameParams.speed;
    } else {
        player.vel.x = 0;
    }
    player.x = constrain(player.x, 20, width - 20);
}

function updateBullets() {
    if (frameCount % Math.round(gameParams.fireRate || 12) === 0) {
        new bullets.Sprite(player.x, player.y - 20);
    }

    for (let b of bullets) {
        if (b.y < -20 || b.x < -20 || b.x > width + 20) b.remove();
    }
}

function updateEnemies() {
    if (frameCount % 45 === 0) {
        let enemy = new enemies.Sprite(random(30, width - 30), -20);
        enemy.image = enemyImg;
        const baseSpd = gameParams.enemySpeed || 3;
        enemy.vel.y = random(baseSpd - 1, baseSpd + 1);
    }

    for (let enemy of enemies) {
        if (enemy.y > height) {
            enemy.remove();
            if (player) player.remove();
            isGameOver = true;
        }
    }
}