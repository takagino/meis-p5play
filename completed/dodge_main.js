// --- 変数の準備 ---
let player;
let enemies;
let enemyImgs = [];
let startFrame = 0;
let survivalTime = '0.0';

let isGameStarted = false;
let isGameOver = false;

// ==========================================
// 初期設定 (setup)
// ==========================================
function setup() {
    new Canvas(500, 500);
    world.gravity.y = 0; // 避けゲームなので重力は0

    enemies = new Group();
    enemies.overlaps(enemies); // 敵同士は重なってすり抜ける

    // --- ボタンが押された時の処理（AI通信） ---
    const btn = document.getElementById('actionButton');
    const input = document.getElementById('promptInput');
    const msgDisplay = document.getElementById('aiMessage');

    btn.addEventListener('click', async () => {
        const text = input.value.trim();

        if (text) {
            btn.disabled = true;
            msgDisplay.textContent = 'AIがプレイヤーと3種類の敵を作っています...';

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

    // 同じ設定のままリセットするボタン（AI通信しない）
    const resetBtn = document.getElementById('resetButton');
    resetBtn.addEventListener('click', () => {
        startGame();
        resetBtn.blur();
    });
}

// ==========================================
// ゲーム開始・リセット
// ==========================================
function startGame() {
    isGameStarted = true;
    isGameOver = false;
    startFrame = frameCount;
    survivalTime = '0.0';

    if (player) player.remove();
    enemies.removeAll();

    // プレイヤーを生成
    const pData = gameParams.player;
    player = new Sprite(width / 2, height / 2);
    player.image = spriteArt(pData.art, pData.scale || 3, gameParams.palette);
    player.w = pData.art[0].length * (pData.scale || 3) * 0.7;
    player.h = pData.art.length * (pData.scale || 3) * 0.7;
    player.rotationLock = true;
    player.overlaps(enemies, () => {
        player.remove();
        isGameOver = true;
    });

    // 3種類の敵画像をあらかじめ生成
    enemyImgs = gameParams.enemies.map((item) =>
        spriteArt(item.art, item.scale || 3, gameParams.palette)
    );
}

// ==========================================
// メインループ (draw)
// ==========================================
function draw() {
    background(gameParams.bgColor || '#141828');

    if (!isPlaying()) return;

    updatePlayer();
    updateEnemies();
}

function isPlaying() {
    if (!isGameStarted) {
        fill('#ffffff');
        textAlign(CENTER);
        text('ボタンを押してスタート', width / 2, height / 2 - 20);
        textSize(14);
        text('操作: 上下左右の矢印キーで敵を避けよう', width / 2, height / 2 + 15);
        textSize(20);
        return false;
    }

    if (!isGameOver) {
        survivalTime = ((frameCount - startFrame) / 60).toFixed(1);
    }

    fill('#ffffff');
    textAlign(LEFT);
    text(`TIME: ${survivalTime}s`, 15, 30);

    textAlign(RIGHT);
    textSize(13);
    text(
        `自機速:${gameParams.playerSpeed ?? 5}  敵速:${gameParams.enemySpeed ?? 4.5}  頻度:${gameParams.spawnRate ?? 15}`,
        width - 15,
        28
    );
    textSize(20);

    if (isGameOver) {
        textAlign(CENTER);
        text('GAME OVER', width / 2, height / 2 - 15);
        textSize(16);
        text(`記録: ${survivalTime}秒`, width / 2, height / 2 + 20);
        textSize(20);
        return false;
    }

    return true;
}

function updatePlayer() {
    const speed = gameParams.playerSpeed ?? 5;
    player.vel.x = 0;
    player.vel.y = 0;

    if (kb.pressing('left')) player.vel.x = -speed;
    if (kb.pressing('right')) player.vel.x = speed;
    if (kb.pressing('up')) player.vel.y = -speed;
    if (kb.pressing('down')) player.vel.y = speed;

    player.x = constrain(player.x, 20, width - 20);
    player.y = constrain(player.y, 20, height - 20);
}

function updateEnemies() {
    const rate = Math.max(5, Math.round(gameParams.spawnRate ?? 15));

    if (frameCount % rate === 0) {
        const idx = floor(random(gameParams.enemies.length));
        const eData = gameParams.enemies[idx];
        const side = floor(random(4)); // 0:上, 1:下, 2:左, 3:右

        let x, y;
        if (side === 0) {
            x = random(width);
            y = -30;
        } else if (side === 1) {
            x = random(width);
            y = height + 30;
        } else if (side === 2) {
            x = -30;
            y = random(height);
        } else {
            x = width + 30;
            y = random(height);
        }

        // 自機の周辺を狙って直進させる（角待ち対策）
        const targetX = player.x + random(-80, 80);
        const targetY = player.y + random(-80, 80);
        const angle = atan2(targetY - y, targetX - x);
        const speed = (gameParams.enemySpeed ?? 4.5) * random(0.9, 1.4);

        const e = new enemies.Sprite(x, y);
        e.image = enemyImgs[idx];
        e.w = eData.art[0].length * (eData.scale || 3) * 0.75;
        e.h = eData.art.length * (eData.scale || 3) * 0.75;
        e.rotationLock = true;
        e.vel.x = cos(angle) * speed;
        e.vel.y = sin(angle) * speed;
    }

    // 画面外に出た敵を削除
    for (let e of enemies) {
        if (e.x < -60 || e.x > width + 60 || e.y < -60 || e.y > height + 60) {
            e.remove();
        }
    }
}