// --- 変数の準備 ---
let ground;
let blocks;
let blockImgs = [];
let score = 0;
let lastDropFrame = -30;
let nextIndex = 0;

let isGameStarted = false;
let isGameOver = false;

// ==========================================
// 初期設定 (setup)
// ==========================================
function setup() {
    new Canvas(500, 500);

    ground = new Sprite(width / 2, height - 90, 380, 20);
    ground.color = '#64748b';
    ground.collider = 'static';

    blocks = new Group();

    // --- ボタンが押された時の処理（AI通信を追加） ---
    const btn = document.getElementById('actionButton');
    const input = document.getElementById('promptInput');
    const msgDisplay = document.getElementById('aiMessage');

    btn.addEventListener('click', async () => {
        const text = input.value.trim();

        if (text) {
            btn.disabled = true;
            msgDisplay.textContent = 'AIが5種類のブロックを作っています...';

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
    score = 0;
    lastDropFrame = -30;

    blocks.removeAll();

    // AIが書き換えた物理パラメータを毎回反映する
    world.gravity.y = gameParams.gravity ?? 10;
    blocks.bounciness = gameParams.bounce ?? 0.2;
    blocks.friction = gameParams.friction ?? 0.5;

    blockImgs = gameParams.blocks.map((item) =>
        spriteArt(item.art, item.scale || 4, gameParams.palette)
    );
    nextIndex = floor(random(gameParams.blocks.length));
}

// ==========================================
// メインループ (draw)
// ==========================================
function draw() {
    background(gameParams.bgColor || '#141828');

    // プレイ中でなければここで処理を止める（スタート前やゲームオーバー時）
    if (!isPlaying()) return;

    drawSamples();
    updateBlocks();
}

function drawSamples() {
    push();
    rectMode(CENTER);
    imageMode(CENTER);
    for (let i = 0; i < blockImgs.length; i++) {
        const x = 110 + i * 70;
        const y = height - 36;
        fill('#1e293b');
        stroke(i === nextIndex ? '#38bdf8' : '#475569');
        rect(x, y, 44, 44, 6);
        image(blockImgs[i], x, y, 30, 30);
    }
    pop();
}

function isPlaying() {
    if (!isGameStarted) {
        fill('#ffffff');
        textAlign(CENTER);
        text('ボタンを押してスタート', width / 2, height / 2 - 20);
        textSize(14);
        text('操作: クリックした場所からブロックを落とす', width / 2, height / 2 + 15);
        textSize(20);
        return false;
    }

    fill('#ffffff');
    textAlign(LEFT);
    text(`STACK: ${score}`, 15, 30);

    // AIが設定した物理パラメータを右上に表示
    textAlign(RIGHT);
    textSize(13);
    text(
        `重力:${gameParams.gravity ?? 10}  反発:${gameParams.bounce ?? 0.2}  摩擦:${gameParams.friction ?? 0.5}`,
        width - 15,
        28
    );
    textSize(20);

    if (isGameOver) {
        textAlign(CENTER);
        text('GAME OVER', width / 2, height / 2);
        return false;
    }

    return true;
}

function updateBlocks() {
    const nextItem = gameParams.blocks[nextIndex];
    const previewX = constrain(mouse.x, 40, width - 40);
    const previewW = nextItem.art[0].length * (nextItem.scale || 4);
    const previewH = nextItem.art.length * (nextItem.scale || 4);

    push();
    imageMode(CENTER);
    if (frameCount - lastDropFrame < 30) tint(255, 100);
    image(blockImgs[nextIndex], previewX, 50, previewW, previewH);
    pop();

    if (mouse.presses() && mouse.y >= 0 && frameCount - lastDropFrame >= 30) {
        lastDropFrame = frameCount;
        const b = new blocks.Sprite(previewX, 50);
        b.image = blockImgs[nextIndex];
        b.w = previewW * 0.85;
        b.h = previewH * 0.85;
        score++;
        nextIndex = floor(random(gameParams.blocks.length));
    }

    for (let b of blocks) {
        if (b.y > height) {
            b.remove();
            isGameOver = true;
        }
    }
}