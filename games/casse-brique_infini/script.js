const canvas = document.getElementById("game-board");
const ctx = canvas.getContext("2d");

// INITIALISATION DE L'AFFICHAGE
window.addEventListener("DOMContentLoaded", () => {
    document.getElementById("start-screen").style.display = "flex";
    document.getElementById("victory-screen").style.display = "none";
    document.getElementById("game-board").style.display = "none";
    console.log("DOM loaded - displays initialized");
});

// AUDIO
const sounds = {
    brick: new Audio("sounds/brique_destroy.mp3"),
    paddle: new Audio("sounds/paddle.mp3"),
    wall: new Audio("sounds/wall.mp3"),
    loseLife: new Audio("sounds/vie_perdue.mp3"),
    gameOver: new Audio("sounds/game_over.mp3"),
    bgm: new Audio("sounds/fond_musique.mp3")
};
sounds.bgm.loop = true;
sounds.bgm.preload = "none";

// IMAGES
const sprites = [];
const images = {
    paddleNormal: null,
    paddleLarge: null,
    paddlePlus: null,
    paddlePlasma: null,
    ball: null,
    current_paddle: null
};

// ÉTAT DU JEU
const game = {
    running: false,
    imagesLoaded: 0,
    level: 1,
    score: 0,
    lives: 3,
    bricksDestroyed: 0,
    gameOverShown: false,
    lastWallSoundTime: 0
};

// BALLE PRINCIPALE
const ball = {
    x: 340,
    y: 350,
    vx: 3,
    vy: -3,
    radius: 10
};

// BALLES SUPPLÉMENTAIRES
const extraBalls = [];

// RAQUETTE
const paddle = {
    x: 300,
    y: 385,
    width: 50,
    height: 15,
    level: 0,
    bounceStreak: 0
};

// BRIQUES
let bricks = [];
let brickRows = [];
let particles = [];

// CONSTANTES
const CONST = {
    PADDLE_WIDTHS: [50, 85, 70, 90],
    BOUNCE_STREAKS: [10, 20, 30],
    INITIAL_SPEED: 3,
    MAX_SPEED: 12,
    SPEED_PER_BRICK: 0.03,
    SPEED_BOOST_EARLY: 0.35,
    SPEED_BOOST_LATE: 0.12,
    BOOST_THRESHOLD: 6,
    HUD_WIDTH: 180,
    BRICK_COLS: 16,
    BRICK_ROWS: 8,
    SPAWN_INTERVAL_BASE: 10000,
    SPAWN_INTERVAL_MIN: 5000,
    SPAWN_REDUCTION_EARLY: 1700,
    SPAWN_REDUCTION_LATE: 700,
    PARTICLES_PER_BRICK: 18,
    PARTICLE_LIFE: 520,
    COLORS: [0, 2, 4, 6, 8, 10, 12, 14, 16],
    SPRITE_COUNT: 18,
    BGM_VOL_MIN: 0.22,
    BGM_VOL_MAX: 0.9,
    WALL_SOUND_COOLDOWN: 70,
    PARTICLE_DENSITY: 0.08,
    PARTICLE_DRAG: 0.985
};

let paletteAcceleration = 0;
let lastSpawnTime = 0;

// AUDIO
function playSound(sound) {
    sound.currentTime = 0;
    sound.play().catch(() => {});
}

function playWallSound() {
    if (performance.now() - game.lastWallSoundTime < CONST.WALL_SOUND_COOLDOWN) return;
    game.lastWallSoundTime = performance.now();
    const echo = sounds.wall.cloneNode();
    echo.play().catch(() => {});
}

function startBGM() {
    sounds.bgm.currentTime = 0;
    sounds.bgm.playbackRate = 1;
    sounds.bgm.volume = CONST.BGM_VOL_MIN;
    sounds.bgm.play().catch(() => {});
}

function stopBGM() {
    sounds.bgm.pause();
    sounds.bgm.currentTime = 0;
}

function updateBGM() {
    const interval = getSpawnInterval();
    const progress = (CONST.SPAWN_INTERVAL_BASE - interval) / (CONST.SPAWN_INTERVAL_BASE - CONST.SPAWN_INTERVAL_MIN);
    const norm = Math.max(0, Math.min(1, progress));
    sounds.bgm.playbackRate = 1 + norm * 0.85;
    sounds.bgm.volume = Math.max(0, Math.min(1, CONST.BGM_VOL_MIN + norm * (CONST.BGM_VOL_MAX - CONST.BGM_VOL_MIN)));
}

// PHYSIQUE
function getGameZone() {
    return {
        x: CONST.HUD_WIDTH,
        width: canvas.width - CONST.HUD_WIDTH,
        maxX: canvas.width
    };
}

function getPaddleWidth() {
    return CONST.PADDLE_WIDTHS[Math.min(paddle.level, 3)];
}

function getSpeedBonus() {
    const early = Math.min(paletteAcceleration, CONST.BOOST_THRESHOLD);
    const late = Math.max(0, paletteAcceleration - CONST.BOOST_THRESHOLD);
    return early * CONST.SPEED_BOOST_EARLY + late * CONST.SPEED_BOOST_LATE;
}

function getSpawnIntervalReduction() {
    const early = Math.min(paletteAcceleration, CONST.BOOST_THRESHOLD);
    const late = Math.max(0, paletteAcceleration - CONST.BOOST_THRESHOLD);
    return early * CONST.SPAWN_REDUCTION_EARLY + late * CONST.SPAWN_REDUCTION_LATE;
}

function getSpawnInterval() {
    return Math.max(CONST.SPAWN_INTERVAL_MIN, CONST.SPAWN_INTERVAL_BASE - getSpawnIntervalReduction());
}

function updateBallSpeed() {
    const speedBonus = getSpeedBonus();
    const targetSpeed = Math.min(CONST.MAX_SPEED, CONST.INITIAL_SPEED + game.bricksDestroyed * CONST.SPEED_PER_BRICK + speedBonus);
    const norm = Math.hypot(ball.vx, ball.vy);
    
    if (norm < 0.001) {
        ball.vx = targetSpeed;
        ball.vy = -targetSpeed;
        return;
    }
    
    ball.vx = (ball.vx / norm) * targetSpeed;
    ball.vy = (ball.vy / norm) * targetSpeed;
}

function updatePaddleSprite() {
    const sprites_map = [images.paddleNormal, images.paddleLarge, images.paddlePlus, images.paddlePlasma];
    images.current_paddle = sprites_map[Math.min(paddle.level, 3)];
}

function updatePaddleLevel() {
    if (paddle.bounceStreak >= CONST.BOUNCE_STREAKS[2]) paddle.level = 3;
    else if (paddle.bounceStreak >= CONST.BOUNCE_STREAKS[1]) paddle.level = 2;
    else if (paddle.bounceStreak >= CONST.BOUNCE_STREAKS[0]) paddle.level = 1;
    else paddle.level = 0;
    updatePaddleSprite();
}

function getLowestBrick() {
    for (let r = brickRows.length - 1; r >= 0; r--) {
        for (let c = 0; c < CONST.BRICK_COLS; c++) {
            if (bricks[c][r].health > 0) {
                const brickH = sprites[0].height / 4;
                return brickRows[r].y + brickH;
            }
        }
    }
    return 0;
}

function getPointsPerBrick() {
    if (paddle.level === 3) return 200;
    if (paddle.level === 2) return 100;
    return 1;
}

function handlePaddleBounce() {
    const w = getPaddleWidth();
    const ballCenter = ball.x + ball.radius;
    const paddleCenter = paddle.x + w / 2;
    const halfWidth = Math.max(1, w / 2);
    const impact = Math.max(-1, Math.min(1, (ballCenter - paddleCenter) / halfWidth));
    const speed = Math.max(CONST.INITIAL_SPEED, Math.hypot(ball.vx, ball.vy));
    
    ball.vx = impact * speed * 0.92;
    ball.vy = -Math.sqrt(Math.max(0, speed * speed - ball.vx * ball.vx));
}

function chooseColor(avoid = -1) {
    const valid = CONST.COLORS.filter(c => c !== avoid);
    const list = valid.length > 0 ? valid : CONST.COLORS;
    return list[Math.floor(Math.random() * list.length)];
}

// BRIQUES & PARTICULES
function updateLevel() {
    const newLevel = Math.floor(game.bricksDestroyed / 20) + 1;
    game.level = newLevel;
}

function createBrickParticles(x, y, w, h, color) {
    const cx = x + w / 2;
    const cy = y + h / 2;
    
    for (let i = 0; i < CONST.PARTICLES_PER_BRICK; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 3.5;
        particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.1,
            radius: 1.8 + Math.random() * 2.2,
            color,
            life: CONST.PARTICLE_LIFE
        });
    }
}

function initBricks() {
    brickRows = [];
    for (let r = 0; r < CONST.BRICK_ROWS; r++) {
        brickRows.push({ y: r * 15, color: CONST.COLORS[r % CONST.COLORS.length] });
    }
    
    for (let c = 0; c < CONST.BRICK_COLS; c++) {
        bricks[c] = [];
        for (let r = 0; r < CONST.BRICK_ROWS; r++) {
            bricks[c][r] = {
                health: 2,
                color: CONST.COLORS[r % CONST.COLORS.length]
            };
        }
    }
}

function allBricksDestroyed() {
    for (let c = 0; c < CONST.BRICK_COLS; c++) {
        for (let r = 0; r < CONST.BRICK_ROWS; r++) {
            if (bricks[c][r].health > 0) return false;
        }
    }
    return true;
}

function isRowComplete(row) {
    for (let c = 0; c < CONST.BRICK_COLS; c++) {
        if (bricks[c][row].health > 0) return false;
    }
    return true;
}

function spawnExtraBalls(row) {
    const zone = getGameZone();
    const brickW = (zone.width) / CONST.BRICK_COLS;
    const brickH = sprites[0].height / 4;
    const centerY = brickRows[row].y + brickH / 2;
    const centerX = zone.x + zone.width / 2;
    const speed = Math.hypot(ball.vx, ball.vy);
    
    for (let i = 0; i < 4; i++) {
        const angle = Math.PI * 1.5 + (Math.PI * 2 * i) / 4;
        extraBalls.push({
            x: centerX + Math.cos(angle) * 50,
            y: centerY + Math.sin(angle) * 50,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: 10
        });
    }
    
    game.score += 500;
}

function descendRows() {
    const rowCount = brickRows.length;
    const neighborColor = rowCount > 1 ? brickRows[1].color : -1;
    
    // Snapshot complet avant décalage pour conserver exactement la disposition.
    const previousBricks = bricks.map(col => col.map(brick => ({
        health: brick.health,
        color: brick.color
    })));
    
    for (let r = rowCount - 1; r > 0; r--) {
        brickRows[r].color = brickRows[r - 1].color;
    }
    
    const newRowColor = chooseColor(neighborColor);
    brickRows[0].color = newRowColor;
    
    for (let c = 0; c < CONST.BRICK_COLS; c++) {
        for (let r = rowCount - 1; r > 0; r--) {
            bricks[c][r] = {
                health: previousBricks[c][r - 1].health,
                color: previousBricks[c][r - 1].color
            };
        }
        bricks[c][0] = {
            health: 2,
            color: newRowColor
        };
    }
    
    paletteAcceleration++;
    updateBallSpeed();
}

// IMAGE LOADING
function loadSprites() {
    for (let i = 1; i <= CONST.SPRITE_COUNT; i++) {
        const img = new Image();
        img.src = `images/sprites-${i}.png`;
        img.onload = checkImagesLoaded;
        sprites.push(img);
    }
    
    images.ball = new Image();
    images.ball.src = "images/sprites_boule.png";
    images.ball.onload = checkImagesLoaded;
    
    images.paddleNormal = new Image();
    images.paddleNormal.src = "images/sprites_raquette.png";
    images.paddleNormal.onload = checkImagesLoaded;
    
    images.paddleLarge = new Image();
    images.paddleLarge.src = "images/sprites_raquette_large.png";
    images.paddleLarge.onload = checkImagesLoaded;
    
    images.paddlePlus = new Image();
    images.paddlePlus.src = "images/sprites-plus_100.png";
    images.paddlePlus.onload = checkImagesLoaded;
    
    images.paddlePlasma = new Image();
    images.paddlePlasma.src = "images/sprites-plasmas_rouge.png";
    images.paddlePlasma.onload = checkImagesLoaded;
}

function checkImagesLoaded() {
    game.imagesLoaded++;
    console.log(`Images chargées: ${game.imagesLoaded} / ${CONST.SPRITE_COUNT + 5}`);
    if (game.imagesLoaded === CONST.SPRITE_COUNT + 5) {
        console.log("Toutes les images sont chargées!");
        // Initialiser la raquette actuelle
        images.current_paddle = images.paddleNormal;
        initBricks();
        // Afficher l'écran de démarrage une fois les images chargées
        document.getElementById("start-screen").style.display = "flex";
        document.getElementById("game-board").style.display = "none";
        console.log("Jeu prêt! Appuyez sur Y pour démarrer.");
    }
}

// DRAWING
function drawParticles(dt) {
    particles = particles.filter(p => p.life > 0);
    
    for (const p of particles) {
        p.life -= dt;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += CONST.PARTICLE_DENSITY;
        p.vx *= CONST.PARTICLE_DRAG;
        p.vy *= CONST.PARTICLE_DRAG;
        
        const alpha = Math.max(0, p.life / CONST.PARTICLE_LIFE);
        ctx.beginPath();
        ctx.fillStyle = p.color.replace("__ALPHA__", alpha.toFixed(3));
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawPlasmaBall() {
    if (paddle.level !== 3) return;
    
    const cx = ball.x + ball.radius;
    const cy = ball.y + ball.radius;
    
    for (let i = 0; i < 12; i++) {
        const angle = (Math.PI * 2 * i) / 12;
        const r = 13 + Math.random() * 5;
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;
        
        ctx.beginPath();
        ctx.fillStyle = (i % 2 === 0) ? "rgba(255, 90, 0, 0.62)" : "rgba(255, 190, 0, 0.52)";
        ctx.arc(px, py, 2.4, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawBackground() {
    const interval = getSpawnInterval();
    const progress = (CONST.SPAWN_INTERVAL_BASE - interval) / (CONST.SPAWN_INTERVAL_BASE - CONST.SPAWN_INTERVAL_MIN);
    const diff = Math.max(0, Math.min(1, progress));
    
    const r = Math.round(0 + (217 - 0) * diff);
    const g = Math.round(60 + (4 - 60) * diff);
    const b = Math.round(255 + (41 - 255) * diff);
    
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = "rgba(4, 10, 24, 0.72)";
    ctx.fillRect(0, 0, CONST.HUD_WIDTH, canvas.height);
    ctx.fillStyle = "rgba(140, 190, 255, 0.35)";
    ctx.fillRect(CONST.HUD_WIDTH - 2, 0, 2, canvas.height);
    
    ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawDangerBorder(now) {
    const brickH = sprites[0].height / 4;
    const lowestY = getLowestBrick();
    const criticalLine = 385 - 55;
    const inDanger = lowestY > 0 && lowestY >= criticalLine;
    
    if (!inDanger) {
        canvas.style.borderColor = "var(--bordure-canvas)";
        canvas.style.boxShadow = "0 0 0 rgba(255, 0, 0, 0)";
        return;
    }
    
    const blink = Math.sin(now / 130);
    const intensity = 0.35 + ((blink + 1) / 2) * 0.65;
    const glow = 12 + intensity * 18;
    
    canvas.style.borderColor = `rgba(255, 55, 55, ${0.55 + intensity * 0.45})`;
    canvas.style.boxShadow = `0 0 ${glow}px rgba(255, 40, 40, ${0.35 + intensity * 0.55})`;
}

function drawHUD() {
    const x = 10, y = 100, w = CONST.HUD_WIDTH - 20, h = 14;
    
    ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
    ctx.fillRect(x, y - 16, w, 8 * h + 8);
    
    ctx.textAlign = "left";
    ctx.fillStyle = "#b9dcff";
    ctx.font = "bold 9px 'Press Start 2P', monospace";
    ctx.fillText("STATUT", x + 6, y);
    
    ctx.font = "8px 'Press Start 2P', monospace";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("SCORE " + game.score, x + 6, y + h);
    
    let hearts = "";
    for (let i = 0; i < game.lives; i++) hearts += "♥";
    ctx.fillText("VIES " + hearts, x + 6, y + 2 * h);
    ctx.fillText("NIVEAU " + game.level, x + 6, y + 3 * h);
    
    ctx.fillStyle = "#1dff72";
    ctx.fillText("PTS/BRIQUE " + getPointsPerBrick(), x + 6, y + 4 * h);
    
    ctx.fillStyle = "#8fe3ff";
    ctx.fillText("SERIE " + paddle.bounceStreak + "/10/20/30", x + 6, y + 5 * h);
    
    const padMode = ["BASE", "LARGE", "+100", "PLASMA"][paddle.level];
    ctx.fillText("RAQUETTE " + padMode, x + 6, y + 6 * h);
    
    ctx.fillStyle = "#ffd28f";
    ctx.fillText("DESCENTE " + Math.round(getSpawnInterval() / 1000) + "s", x + 6, y + 7 * h);
}

// GAME LOGIC
function handleBrickCollision(brickX, brickY, brickW, brickH, ballObj, colIndex) {
    if (ballObj.x + ballObj.radius * 2 <= brickX || ballObj.x >= brickX + brickW ||
        ballObj.y + ballObj.radius * 2 <= brickY || ballObj.y >= brickY + brickH) return;
    
    ballObj.vy = -ballObj.vy;
    return true;
}

function resetBall() {
    const w = getPaddleWidth();
    ball.x = paddle.x + w / 2 - ball.radius;
    ball.y = 360;
    ball.vx = CONST.INITIAL_SPEED;
    ball.vy = -CONST.INITIAL_SPEED;
    updateBallSpeed();
}

function showGameOver(completed = false) {
    if (game.gameOverShown) return;
    game.gameOverShown = true;
    game.running = false;
    stopBGM();
    
    const endScreen = document.getElementById("victory-screen");
    const scoreEl = document.getElementById("victory-score");
    document.getElementById("end-screen-title").textContent = completed ? "ZONE NETTOYÉE !" : "PARTIE TERMINÉE";
    document.getElementById("end-screen-message").textContent = completed ? "Toutes les briques ont disparu !" : "Tes trois vies sont épuisées.";
    const bonus = game.lives * 1000;
    
    if (scoreEl) {
        scoreEl.innerHTML = "GAME OVER<br><br>Score : " + game.score +
                          "<br>Bonus vies : " + game.lives + " x 1000 = " + bonus +
                          "<br>Total : " + (game.score + bonus);
    }
    
    document.getElementById("start-screen").style.display = "none";
    document.getElementById("game-board").style.display = "none";
    endScreen.style.display = "flex";
    
    playSound(sounds.gameOver);
}

function gameLoop() {
    if (!game.running) return;
    
    const zone = getGameZone();
    const now = performance.now();
    const dt = 16;
    
    while (now - lastSpawnTime >= getSpawnInterval()) {
        descendRows();
        lastSpawnTime += getSpawnInterval();
    }
    
    updateBGM();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBackground();
    ctx.imageSmoothingEnabled = false;
    
    const brickW = zone.width / CONST.BRICK_COLS;
    const brickH = sprites[0].height / 4;
    drawDangerBorder(now);
    
    // BRICK COLLISION
    for (let c = 0; c < CONST.BRICK_COLS; c++) {
        const brickX = zone.x + c * brickW;
        
        for (let r = 0; r < brickRows.length; r++) {
            const brick = bricks[c][r];
            const brickY = brickRows[r].y;
            
            if (brick.health <= 0) continue;
            
            const colorIdx = brick.color;
            const idx = brick.health === 1 ? colorIdx + 1 : colorIdx;
            ctx.drawImage(sprites[idx] || sprites[0], brickX, brickY, brickW, brickH);
            
            if (handleBrickCollision(brickX, brickY, brickW, brickH, ball, c)) {
                const color = paddle.level === 3 ? "rgba(255, 140, 40, __ALPHA__)" :
                             (brick.health === 1 ? "rgba(120, 200, 255, __ALPHA__)" : "rgba(200, 230, 255, __ALPHA__)");
                
                if (paddle.level !== 3) brick.health--;
                else brick.health = 0;
                
                if (brick.health === 0) {
                    game.score += getPointsPerBrick();
                    game.bricksDestroyed++;
                    updateLevel();
                    createBrickParticles(brickX, brickY, brickW, brickH, color);
                    updateBallSpeed();
                    
                    if (isRowComplete(r)) {
                        spawnExtraBalls(r);
                    }
                }
                playSound(sounds.brick);
            }
        }
    }
    
    // EXTRA BALLS
    for (let i = extraBalls.length - 1; i >= 0; i--) {
        const eb = extraBalls[i];
        eb.x += eb.vx;
        eb.y += eb.vy;
        
        if (eb.x <= zone.x || eb.x + eb.radius * 2 >= zone.maxX) {
            eb.vx = -eb.vx;
            eb.x = eb.x < zone.x ? zone.x : zone.maxX - eb.radius * 2;
        }
        if (eb.y <= 0) eb.vy = -eb.vy;
        
        // BRICK COLLISION WITH EXTRA BALLS
        for (let c = 0; c < CONST.BRICK_COLS; c++) {
            const brickX = zone.x + c * brickW;
            for (let r = 0; r < brickRows.length; r++) {
                const brick = bricks[c][r];
                if (brick.health > 0 && handleBrickCollision(brickX, brickRows[r].y, brickW, brickH, eb, c)) {
                    if (paddle.level !== 3) brick.health--;
                    else brick.health = 0;
                    
                    if (brick.health === 0) {
                        game.score += getPointsPerBrick();
                        game.bricksDestroyed++;
                        updateLevel();
                        const color = paddle.level === 3 ? "rgba(255, 140, 40, __ALPHA__)" : "rgba(200, 230, 255, __ALPHA__)";
                        createBrickParticles(brickX, brickRows[r].y, brickW, brickH, color);
                        updateBallSpeed();
                    }
                }
            }
        }
        
        // PADDLE COLLISION
        if (eb.x + eb.radius * 2 > paddle.x && eb.x < paddle.x + getPaddleWidth() &&
            eb.y + eb.radius * 2 > paddle.y && eb.y < paddle.y + paddle.height) {
            if (eb.vy > 0) eb.vy = -Math.abs(eb.vy);
        }
        
        if (eb.y >= canvas.height) {
            extraBalls.splice(i, 1);
        }
    }
    
    drawParticles(dt);
    
    // MAIN BALL PHYSICS
    ball.x += ball.vx;
    ball.y += ball.vy;
    
    if (ball.x <= zone.x || ball.x + ball.radius * 2 >= zone.maxX) {
        ball.vx = -ball.vx;
        ball.x = ball.x < zone.x ? zone.x : zone.maxX - ball.radius * 2;
        playWallSound();
    }
    
    if (ball.y <= 0) {
        ball.vy = -ball.vy;
        playWallSound();
    }
    
    if (ball.y >= canvas.height) {
        game.lives--;
        
        if (game.lives <= 0) {
            showGameOver();
            return;
        }
        
        playSound(sounds.loseLife);
        paddle.bounceStreak = 0;
        updatePaddleLevel();
        extraBalls.length = 0;
        resetBall();
    }
    
    if (allBricksDestroyed()) {
        showGameOver(true);
        return;
    }
    
    // PADDLE COLLISION
    if (ball.x + ball.radius * 2 > paddle.x && ball.x < paddle.x + getPaddleWidth() &&
        ball.y + ball.radius * 2 > paddle.y && ball.y < paddle.y + paddle.height) {
        if (ball.vy > 0) {
            handlePaddleBounce();
            paddle.bounceStreak++;
            updatePaddleLevel();
            playSound(sounds.paddle);
        }
    }
    
    // DRAWING
    ctx.drawImage(images.current_paddle, paddle.x, paddle.y, getPaddleWidth(), paddle.height);
    drawPlasmaBall();
    ctx.drawImage(images.ball, ball.x, ball.y, ball.radius * 2, ball.radius * 2);
    
    for (const eb of extraBalls) {
        ctx.drawImage(images.ball, eb.x, eb.y, eb.radius * 2, eb.radius * 2);
    }
    
    drawHUD();
    
    requestAnimationFrame(gameLoop);
}

// EVENTS
function startNewGame() {
    game.running = true;
    game.gameOverShown = false;
    game.level = 1;
    game.score = 0;
    game.lives = 3;
    game.bricksDestroyed = 0;
    game.lastWallSoundTime = 0;
    paddle.level = 0;
    paddle.bounceStreak = 0;
    updatePaddleLevel();
    const zone = getGameZone();
    const paddleWidth = getPaddleWidth();
    paddle.x = zone.x + zone.width / 2 - paddleWidth / 2;
    paletteAcceleration = 0;
    extraBalls.length = 0;
    particles.length = 0;
    initBricks();
    resetBall();
    lastSpawnTime = performance.now();
    updateBallSpeed();
    document.getElementById("start-screen").style.display = "none";
    document.getElementById("victory-screen").style.display = "none";
    document.getElementById("game-board").style.display = "block";
    startBGM();
    gameLoop();
}

document.getElementById("restart-game").addEventListener("click", startNewGame);
document.getElementById("share-score-button").addEventListener("click", function () {
    const total = game.score + game.lives * 1000;
    partagerScore({ nomJeu: "Casse-brique infini", score: total, unite: "points", bouton: this });
});

function tryStartFromMenu() {
    if (game.running || game.imagesLoaded < CONST.SPRITE_COUNT + 5) return;
    startNewGame();
}

const startGameBtn = document.getElementById("start-game");
if (startGameBtn) startGameBtn.addEventListener("click", tryStartFromMenu);
document.getElementById("start-screen").addEventListener("click", tryStartFromMenu);

document.addEventListener("keydown", (e) => {
    if ((e.key === "y" || e.key === "Y") && !game.running) {
        tryStartFromMenu();
    }
});

function movePaddleToClientX(clientX) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    const scale = canvas.width / rect.width;
    const zone = getGameZone();
    const mouseX = (clientX - rect.left) * scale;
    const w = getPaddleWidth();

    paddle.x = mouseX - w / 2;
    if (paddle.x < zone.x) paddle.x = zone.x;
    if (paddle.x > zone.maxX - w) paddle.x = zone.maxX - w;
}

canvas.addEventListener("mousemove", (e) => {
    movePaddleToClientX(e.clientX);
});
canvas.addEventListener("pointerdown", (e) => {
    if (e.cancelable) e.preventDefault();
    movePaddleToClientX(e.clientX);
});
canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" && e.cancelable) e.preventDefault();
    movePaddleToClientX(e.clientX);
});
canvas.addEventListener("touchmove", (e) => {
    if (!e.touches.length) return;
    if (e.cancelable) e.preventDefault();
    movePaddleToClientX(e.touches[0].clientX);
}, { passive: false });

loadSprites();
