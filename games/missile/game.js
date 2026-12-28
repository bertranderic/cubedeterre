const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const startOverlay = document.getElementById("start-overlay");
const startButton = document.getElementById("start-button");
const startLeaderboardList = document.getElementById("start-leaderboard-list");
const shareScoreButton = document.getElementById("share-score-button");
const gameoverOverlay = document.getElementById("gameover-overlay");
const gameoverSummary = document.getElementById("gameover-summary");
const scoreForm = document.getElementById("score-form");
const playerPseudoInput = document.getElementById("player-pseudo");
const saveScoreBtn = document.getElementById("save-score-btn");
const scoreStatus = document.getElementById("score-status");
const leaderboardList = document.getElementById("leaderboard-list");
const restartButton = document.getElementById("restart-button");

// URL de l'API hébergée sur ton serveur CyberPanel (cubedeterre.com).
// Fonctionne à la fois depuis itch.io (cross-origin HTTPS) et depuis cubedeterre.com.
const API_SCORES_URL =
  window.location.hostname === "cubedeterre.com" ||
  window.location.hostname === "www.cubedeterre.com"
    ? "api/scores.php"
    : "https://cubedeterre.com/games/missile/api/scores.php";

const STORAGE_PSEUDO_KEY = "missile_infernal_pseudo";

const WIDTH = 800;
const HEIGHT = 600;
canvas.width = WIDTH;
canvas.height = HEIGHT;

const COLORS = {
  white: "#FFFFFF",
  black: "#000000",
  green: "#00FF00",
  red: "#FF3B30",
  yellow: "#FFD60A"
};

// =========================
// Chargement des assets
// =========================
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = src;
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Impossible de charger l'image : ${src}`));
  });
}

function loadSound(src, loop = false, preload = "none") {
  const audio = new Audio(src);
  audio.preload = preload;
  audio.loop = loop;
  return audio;
}

const assets = {
  images: {},
  sounds: {}
};

async function loadAssets() {
  const imageEntries = [
    ["background", "images/fond.jpeg"],
    ["canon", "images/canon.png"],
    ["canon2", "images/canon_2.png"],
    ["canon3", "images/canon_3.png"],
    ["canon4", "images/canon_4.png"],
    ["canon5", "images/canon_5.png"],
    ["canon6", "images/canon_6.png"],
    ["canon7", "images/canon_7.png"],
    ["canon8", "images/canon_8.png"],

    ["missile1a", "images/missile.png"],
    ["missile1b", "images/missile_2.png"],
    ["missile2a", "images/missile_niveau_2.png"],
    ["missile2b", "images/missile_niveau_2_2.png"],
    ["missile3a", "images/missile_niveau_3.png"],
    ["missile3b", "images/missile_niveau_3_2.png"]
  ];

  // Chargement en parallèle pour démarrer rapidement sur réseau mobile
  await Promise.all(
    imageEntries.map(async ([key, path]) => {
      try {
        assets.images[key] = await loadImage(path);
      } catch (err) {
        console.warn(err.message);
        assets.images[key] = null;
      }
    })
  );

  assets.sounds.click = loadSound("audio/click.mp3", false, "metadata");
  assets.sounds.shoot = loadSound("audio/tire.mp3", false, "metadata");
  assets.sounds.explosion = loadSound("audio/explosion.mp3", false, "metadata");
  assets.sounds.music = loadSound("audio/musique.mp3", true, "none");
  assets.sounds.gameOver = loadSound("audio/game-over.mp3", false, "none");
  assets.sounds.levelUp = loadSound("audio/level_suivant.mp3", false, "none");
  assets.sounds.win = loadSound("audio/gagner.mp3", false, "none");
}

function safePlay(audio) {
  if (!audio) return;
  audio.currentTime = 0;
  audio.play().catch(() => {
    // Les navigateurs bloquent parfois l'autoplay tant qu'il n'y a pas eu interaction.
  });
}

// =========================
// État du jeu
// =========================
const GameState = {
  START: "start",
  PLAYING: "playing",
  GAME_OVER: "game_over",
  WIN: "win"
};

let gameState = GameState.START;
let missiles = [];
let projectiles = [];
let score = 0;
let essais = 5;
let niveauMissile = 1;
let niveauAvant = 1;
let lastSpawn = 0;
let nextSpawnDelay = randomRange(1000, 2000);
let lastTime = 0;
let scoreSubmitted = false;
let lastInsertedScoreId = null;

// Contrôles clavier
const keys = {
  left: false,
  right: false,
  shoot: false,
  moveLeft: false,
  moveRight: false
};

// =========================
// Utilitaires
// =========================
function randomRange(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function rectsCollide(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

// =========================
// Classes
// =========================
class Missile {
  constructor(x, y, vitesseX, vitesseY, niveau) {
    this.x = x;
    this.y = y;
    this.vitesseX = vitesseX;
    this.vitesseY = vitesseY;
    this.trail = [];
    this.niveau = niveau;

    const typeVisuel = ((niveau - 1) % 3) + 1;
    if (typeVisuel === 1) {
      this.images = [assets.images.missile1a, assets.images.missile1b];
    } else if (typeVisuel === 2) {
      this.images = [assets.images.missile2a, assets.images.missile2b];
    } else {
      this.images = [assets.images.missile3a, assets.images.missile3b];
    }

    this.currentFrame = 0;
    this.frameRate = 10;
    this.frameCount = 0;

    const fallbackWidth = niveau === 1 ? 28 : niveau === 2 ? 35 : 42;
    const fallbackHeight = niveau === 1 ? 48 : niveau === 2 ? 56 : 64;

    this.width = this.images[0]?.width || fallbackWidth;
    this.height = this.images[0]?.height || fallbackHeight;
  }

  update() {
    this.x += this.vitesseX;
    this.y += this.vitesseY;

    this.trail.push({ x: this.x + this.width / 2, y: this.y + this.height / 2 });
    if (this.trail.length > 25) this.trail.shift();

    this.frameCount++;
    if (this.frameCount >= this.frameRate) {
      this.currentFrame = (this.currentFrame + 1) % this.images.length;
      this.frameCount = 0;
    }
  }

  draw(ctx) {
    // Traînée visuelle
    for (let i = 0; i < this.trail.length; i++) {
      const alpha = i / this.trail.length;
      ctx.fillStyle = `rgba(255, 120, 0, ${alpha * 0.45})`;
      ctx.beginPath();
      ctx.arc(this.trail[i].x, this.trail[i].y, 5 * alpha + 1, 0, Math.PI * 2);
      ctx.fill();
    }

    const currentImage = this.images[this.currentFrame];
    if (currentImage) {
      ctx.drawImage(currentImage, this.x, this.y);
    } else {
      ctx.fillStyle = COLORS.red;
      ctx.fillRect(this.x, this.y, this.width, this.height);
    }
  }

  isOutOfBounds() {
    return this.y > HEIGHT;
  }
}

class Canon {
  constructor(largeurFenetre, hauteurFenetre, niveau) {
    this.largeurFenetre = largeurFenetre;
    this.hauteurFenetre = hauteurFenetre;
    this.image = assets.images.canon;
    this.largeur = this.image?.width || 64;
    this.hauteur = this.image?.height || 64;
    this.x = largeurFenetre / 2 - this.largeur / 2;
    this.y = hauteurFenetre - this.hauteur;
    this.angle = 0;
    this.dernierTir = 0;
    this.intervalleTir = 100; // ms
    this.width = this.largeur;
    this.height = this.hauteur;
    this.niveau = niveau
  }

  pivoterGauche() {
    this.angle -= 1;
    if (this.angle >= 360) this.angle -= 360;
  }

  pivoterDroite() {
    this.angle += 1;
    if (this.angle < 0) this.angle += 360;
  }
    moveLeft() {
    this.x = Math.max(0, this.x - 5);
  }

  moveRight() {
    this.x = Math.min(this.largeurFenetre - this.largeur, this.x + 5);
  }
  viserVers(cibleX, cibleY) {
    const centerX = this.x + this.largeur / 2;
    const centerY = this.y + this.hauteur / 2;

    const dx = cibleX - centerX;
    const dy = cibleY - centerY;

    const angleDeg = (Math.atan2(dx, -dy) * 180) / Math.PI;
    this.angle = clamp(angleDeg, -85, 85);
  }
  tirer() {
    const maintenant = performance.now();
  

    if (maintenant - this.dernierTir >= this.intervalleTir) {
      this.dernierTir = maintenant;

      // ✅ angle du canon
      const angleRadians = (this.angle * Math.PI) / 180;

      // ✅ direction du tir (IMPORTANT)
      const dirX = Math.sin(angleRadians);
      const dirY = -Math.cos(angleRadians);

      // ✅ position du centre du canon
      const centerX = this.x + 75 / 2;
      const centerY = this.y + 75/2;

      // ✅ distance jusqu’au bout (milieu haut du canon)
      const longueurCanon = 37.5;

      // ✅ position exacte du bout
      const startX = centerX + dirX * longueurCanon;
      const startY = centerY + dirY * longueurCanon;

      // ✅ vitesse
      const vitesseX = dirX * 5;
      const vitesseY = dirY * 5;

      const projectile = new Projectile(startX, startY, vitesseX, vitesseY);
      projectiles.push(projectile);

      safePlay(assets.sounds.shoot);
    }
  }


  draw(ctx) {
    ctx.save();

    const centerX = this.x + this.largeur / 2;
    const centerY = this.y + this.hauteur / 2;

    ctx.translate(centerX, centerY);
    ctx.rotate((this.angle * Math.PI) / 180);

    if (this.image) {
      ctx.drawImage(
        this.image,
        -this.largeur / 2,
        -this.hauteur / 2,
        this.largeur,
        this.hauteur
      );
    } else {
      ctx.fillStyle = COLORS.white;
      ctx.fillRect(-8, -30, 16, 60);
    }

    ctx.restore();
  }
}

class Projectile {
  constructor(x, y, vitesseX, vitesseY, maxDistance = 800) {
    this.x = x;
    this.y = y;
    this.vitesseX = vitesseX;
    this.vitesseY = vitesseY;
    this.width = 3;
    this.height = 3;
    this.color = COLORS.green;
    this.distanceParcourue = 0;
    this.maxDistance = maxDistance;
  }

  update() {
    this.x += this.vitesseX;
    this.y += this.vitesseY;
    this.distanceParcourue += Math.sqrt(this.vitesseX ** 2 + this.vitesseY ** 2);
    return this.distanceParcourue < this.maxDistance;
  }

  draw(ctx) {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }
}

// =========================
// Initialisation canon
// =========================
let canon = null;

// =========================
// Gestion des événements
// =========================
function isTypingInInput(target) {
  return (
    target instanceof HTMLElement &&
    (target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.isContentEditable)
  );
}

window.addEventListener("keydown", (e) => {
  if (isTypingInInput(e.target)) return;

  const key = e.key.toLowerCase();

  if (key === "arrowleft" || key === "a" || key === "q") keys.moveLeft = true;
  if (key === "arrowright" || key === "d") keys.moveRight = true;
  if (key === " " || key === "spacebar") keys.shoot = true;

  if (gameState === GameState.START) {
    if (key === "enter" || key === "b" || key === " ") {
      startGame();
    }
  } else if (gameState === GameState.GAME_OVER || gameState === GameState.WIN) {
    if (key === "r") {
      resetGame();
    }
  }
});

window.addEventListener("keyup", (e) => {
  if (isTypingInInput(e.target)) return;

  const key = e.key.toLowerCase();
  if (key === "arrowleft" || key === "a" || key === "q") keys.moveLeft = false;
  if (key === "arrowright" || key === "d") keys.moveRight = false;
  if (key === " " || key === "spacebar") keys.shoot = false;
});

// Contrôles tactiles mobile
function bindTouchControl(id, keyName) {
  const btn = document.getElementById(id);
  if (!btn) return;
  const press = (e) => {
    e.preventDefault();
    if (gameState === GameState.START) {
      startGame();
      return;
    }
    if (gameState === GameState.GAME_OVER) {
      return;
    }
    if (gameState === GameState.WIN) {
      resetGame();
      return;
    }
    keys[keyName] = true;
    btn.classList.add("active");
  };
  const release = (e) => {
    e.preventDefault();
    keys[keyName] = false;
    btn.classList.remove("active");
  };
  btn.addEventListener("pointerdown", press);
  btn.addEventListener("pointerup", release);
  btn.addEventListener("pointercancel", release);
  btn.addEventListener("pointerleave", release);
}
bindTouchControl("btn-left", "left");
bindTouchControl("btn-right", "right");
bindTouchControl("btn-fire", "shoot");

canvas.addEventListener("pointerdown", (e) => {
  if (gameState === GameState.START) {
    e.preventDefault();
    startGame();
  } else if (gameState === GameState.WIN) {
    e.preventDefault();
    resetGame();
  }
});

// =========================
// Gamepad (optionnel)
// =========================
function pollGamepad() {
  const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
  const gp = gamepads[0];
  if (!gp) return;

  // Start sur bouton B (index 1) pour coller à ton écran d'attente Python
  if (gameState === GameState.START && gp.buttons[1]?.pressed) {
    startGame();
  }

  if (gameState === GameState.PLAYING) {
    // Stick horizontal ou D-pad
    const axisX = gp.axes[0] || 0;
    if (axisX < -0.2 || gp.buttons[14]?.pressed) canon.pivoterGauche();
    if (axisX > 0.2 || gp.buttons[15]?.pressed) canon.pivoterDroite();

    // Tir sur bouton A ou gâchette
    if (gp.buttons[0]?.pressed || gp.buttons[7]?.pressed) {
      canon.tirer();
    }
  }

  if ((gameState === GameState.GAME_OVER || gameState === GameState.WIN) && gp.buttons[1]?.pressed) {
    resetGame();
  }
}

// =========================
// Logique de jeu
// =========================
function genererMissile(largeurFenetre, niveau) {
  const x = randomRange(0, largeurFenetre - 40);
  const y = -40;
  const vitesseX = 0;
  const vitesseY = Math.min(2 + (niveau - 1) * 0.4, 8);

  return new Missile(x, y, vitesseX, vitesseY, niveau);
}

function updateNiveau() {
  niveauMissile = Math.floor(score / 10) + 1;

  if (niveauMissile !== niveauAvant) {
    niveauAvant = niveauMissile;
    safePlay(assets.sounds.levelUp);
  }
}

// =========================
// Classement en ligne (API CyberPanel)
// =========================
function loadSavedPseudo() {
  try {
    return localStorage.getItem(STORAGE_PSEUDO_KEY) || "";
  } catch {
    return "";
  }
}

function savePseudoLocally(pseudo) {
  try {
    localStorage.setItem(STORAGE_PSEUDO_KEY, pseudo);
  } catch {
    // Ignore si localStorage est bloqué dans l'iframe itch.io
  }
}

function setScoreStatus(message, type = "") {
  if (!scoreStatus) return;
  scoreStatus.textContent = message;
  scoreStatus.className = type ? `score-status ${type}` : "score-status";
}

function getLeaderboardLists() {
  return [startLeaderboardList, leaderboardList].filter(Boolean);
}

function renderLeaderboardInto(listEl, scores, highlightId = null) {
  listEl.innerHTML = "";

  if (!Array.isArray(scores) || scores.length === 0) {
    const empty = document.createElement("li");
    empty.className = "leaderboard-empty";
    empty.textContent = "Aucun score enregistré pour le moment.";
    listEl.appendChild(empty);
    return;
  }

  scores.slice(0, 10).forEach((entry, index) => {
    const li = document.createElement("li");
    li.className = "leaderboard-row";
    if (highlightId !== null && Number(entry.id) === Number(highlightId)) {
      li.classList.add("is-me");
    }

    const rankSpan = document.createElement("span");
    rankSpan.className = "lb-rank";
    rankSpan.textContent = `#${index + 1}`;

    const pseudoSpan = document.createElement("span");
    pseudoSpan.className = "lb-pseudo";
    pseudoSpan.textContent = String(entry.pseudo || "Anonyme");

    const levelSpan = document.createElement("span");
    levelSpan.className = "lb-level";
    levelSpan.textContent = `Niv. ${Number(entry.niveau) || 1}`;

    const scoreSpan = document.createElement("span");
    scoreSpan.className = "lb-score";
    scoreSpan.textContent = `${Number(entry.score) || 0} pts`;

    li.append(rankSpan, pseudoSpan, levelSpan, scoreSpan);
    listEl.appendChild(li);
  });
}

function renderLeaderboard(scores, highlightId = null) {
  for (const listEl of getLeaderboardLists()) {
    renderLeaderboardInto(listEl, scores, highlightId);
  }
}

async function chargerClassement() {
  const lists = getLeaderboardLists();
  if (lists.length === 0) return;

  for (const listEl of lists) {
    listEl.innerHTML = "";
    const loading = document.createElement("li");
    loading.className = "leaderboard-empty";
    loading.textContent = "Chargement du classement…";
    listEl.appendChild(loading);
  }

  try {
    const response = await fetch(API_SCORES_URL, {
      method: "GET",
      headers: { Accept: "application/json" }
    });
    const data = await response.json();
    if (!response.ok || !data.ok) {
      throw new Error(data.error || "Erreur serveur");
    }
    renderLeaderboard(data.scores, lastInsertedScoreId);
  } catch (err) {
    console.warn("Impossible de charger le classement :", err);
    for (const listEl of lists) {
      listEl.innerHTML = "";
      const errorItem = document.createElement("li");
      errorItem.className = "leaderboard-empty";
      errorItem.textContent = "Classement indisponible pour le moment.";
      listEl.appendChild(errorItem);
    }
  }
}

async function enregistrerScore(e) {
  e.preventDefault();
  if (scoreSubmitted) return;

  const pseudo = (playerPseudoInput?.value || "").trim();
  if (pseudo.length < 2 || pseudo.length > 20) {
    setScoreStatus("Ton pseudo doit contenir entre 2 et 20 caractères.", "error");
    return;
  }

  saveScoreBtn.disabled = true;
  playerPseudoInput.disabled = true;
  setScoreStatus("Enregistrement en cours…");

  try {
    const response = await fetch(API_SCORES_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({
        pseudo,
        score,
        niveau: niveauMissile
      })
    });

    const data = await response.json();
    if (!response.ok || !data.ok) {
      throw new Error(data.error || "Impossible d'enregistrer le score.");
    }

    scoreSubmitted = true;
    lastInsertedScoreId = data.id ?? null;
    savePseudoLocally(pseudo);
    setScoreStatus("Score enregistré dans le classement !", "ok");

    if (Array.isArray(data.scores)) {
      renderLeaderboard(data.scores, lastInsertedScoreId);
    } else {
      chargerClassement();
    }
  } catch (err) {
    console.warn("Erreur enregistrement score :", err);
    saveScoreBtn.disabled = false;
    playerPseudoInput.disabled = false;
    setScoreStatus(err.message || "Erreur de connexion au serveur.", "error");
  }
}

function triggerGameOver() {
  gameState = GameState.GAME_OVER;
  keys.left = false;
  keys.right = false;
  keys.moveLeft = false;
  keys.moveRight = false;
  keys.shoot = false;

  if (assets.sounds.music) assets.sounds.music.pause();
  safePlay(assets.sounds.gameOver);

  scoreSubmitted = false;
  lastInsertedScoreId = null;

  if (gameoverSummary) {
    gameoverSummary.textContent = `Score final : ${score} point${score > 1 ? "s" : ""} • Niveau ${niveauMissile}`;
  }
  if (playerPseudoInput) {
    playerPseudoInput.disabled = false;
    if (!playerPseudoInput.value) {
      playerPseudoInput.value = loadSavedPseudo();
    }
  }
  if (saveScoreBtn) {
    saveScoreBtn.disabled = false;
  }
  setScoreStatus("");

  if (shareScoreButton) {
    shareScoreButton.hidden = typeof partagerScore !== "function";
  }
  if (gameoverOverlay) {
    gameoverOverlay.hidden = false;
  }

  chargerClassement();
}

function startGame() {
  safePlay(assets.sounds.click);
  assets.sounds.music.play().catch(() => {});
  if (startOverlay) startOverlay.hidden = true;
  if (gameoverOverlay) gameoverOverlay.hidden = true;
  if (shareScoreButton) shareScoreButton.hidden = true;
  gameState = GameState.PLAYING;
}

function resetGame() {
  missiles = [];
  projectiles = [];
  score = 0;
  essais = 5;
  niveauMissile = 1;
  niveauAvant = 1;
  lastSpawn = 0;
  nextSpawnDelay = randomRange(1000, 2000);
  scoreSubmitted = false;
  lastInsertedScoreId = null;
  keys.left = false;
  keys.right = false;
  keys.moveLeft = false;
  keys.moveRight = false;
  keys.shoot = false;
  gameState = GameState.START;
  canon = new Canon(WIDTH, HEIGHT);

  if (gameoverOverlay) gameoverOverlay.hidden = true;
  if (shareScoreButton) shareScoreButton.hidden = true;
  if (startOverlay) startOverlay.hidden = false;
  chargerClassement();

  // Rejouer la musique au prochain départ
  if (assets.sounds.music) {
    assets.sounds.music.pause();
    assets.sounds.music.currentTime = 0;
  }
}

function update(deltaTime, timestamp) {
  pollGamepad();
  if (keys.moveLeft) canon.moveLeft();
  if (keys.moveRight) canon.moveRight();
  if (keys.left) canon.pivoterGauche();
  if (keys.right) canon.pivoterDroite();
  if (keys.shoot) canon.tirer();

  // Spawn missiles entre 1000 et 2000 ms
  if (timestamp - lastSpawn >= nextSpawnDelay) {
    missiles.push(genererMissile(WIDTH, niveauMissile));
    lastSpawn = timestamp;
    const minDelay = Math.max(300, 1000 - (niveauMissile - 1) * 70);
    const maxDelay = Math.max(600, 2000 - (niveauMissile - 1) * 120);
    nextSpawnDelay = randomRange(minDelay, maxDelay);
  }

  // Update missiles
  for (let i = missiles.length - 1; i >= 0; i--) {
    const missile = missiles[i];
    missile.update();

    if (missile.isOutOfBounds()) {
      missiles.splice(i, 1);
      essais--;

      if (essais <= 0) {
        triggerGameOver();
        return;
      }
    }
  }

  // Update projectiles
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const stillActive = projectiles[i].update();
    if (!stillActive) {
      projectiles.splice(i, 1);
    }
  }

  // Collisions
  for (let mi = missiles.length - 1; mi >= 0; mi--) {
    for (let pi = projectiles.length - 1; pi >= 0; pi--) {
      if (rectsCollide(projectiles[pi], missiles[mi])) {
        missiles.splice(mi, 1);
        projectiles.splice(pi, 1);
        score++;
        safePlay(assets.sounds.explosion);
        updateNiveau();
        break;
      }
    }
  }
}

// =========================
// Draw
// =========================
function drawBackground() {
  if (assets.images.background) {
    ctx.drawImage(assets.images.background, 0, 0, WIDTH, HEIGHT);
  } else {
    ctx.fillStyle = COLORS.black;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }
}

function drawHUD() {
  ctx.fillStyle = COLORS.white;
  ctx.font = '28px "KanitCustom", Arial, sans-serif';
  ctx.textAlign = "left";
  ctx.fillText(`Score: ${score}`, 10, 40);
  ctx.fillText(`Essais: ${essais}`, 10, 80);
  ctx.fillText(`Niveau: ${niveauMissile}`, 10, 120);
}

function drawStartScreen() {
  drawBackground();
}

function drawGameOver() {
  drawBackground();
}

function drawWin() {
  drawBackground();

  ctx.fillStyle = "rgba(0,0,0,0.65)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.white;

  ctx.font = '84px "BebasCustom", Arial, sans-serif';
  ctx.fillText("VOUS GAGNEZ!", WIDTH / 2, HEIGHT / 2 - 20);

  ctx.font = '30px "KanitCustom", Arial, sans-serif';
  ctx.fillText(`Vous avez un score de ${score} points`, WIDTH / 2, HEIGHT / 2 + 45);
  ctx.fillText("Touche l'écran ou R pour recommencer", WIDTH / 2, HEIGHT / 2 + 95);
}

function drawPlaying() {
  drawBackground();

  canon.draw(ctx);

  for (const missile of missiles) missile.draw(ctx);
  for (const projectile of projectiles) projectile.draw(ctx);

  drawHUD();
}

// =========================
// Boucle principale
// =========================
function gameLoop(timestamp) {
  const deltaTime = timestamp - lastTime;
  lastTime = timestamp;

  if (gameState === GameState.START) {
    pollGamepad();
    drawStartScreen();
  } else if (gameState === GameState.PLAYING) {
    update(deltaTime, timestamp);
    drawPlaying();
  } else if (gameState === GameState.GAME_OVER) {
    pollGamepad();
    drawGameOver();
  } else if (gameState === GameState.WIN) {
    if (shareScoreButton) {
      shareScoreButton.hidden = typeof partagerScore !== "function";
    }
    pollGamepad();
    drawWin();
  }

  requestAnimationFrame(gameLoop);
}

if (startButton) {
  startButton.addEventListener("click", startGame);
}

if (scoreForm) {
  scoreForm.addEventListener("submit", enregistrerScore);
}

if (restartButton) {
  restartButton.addEventListener("click", resetGame);
}

if (shareScoreButton) {
  shareScoreButton.addEventListener("click", function () {
    if (typeof partagerScore === "function") {
      partagerScore({ nomJeu: "Attack d'Aliens", score, unite: "points", bouton: this });
    }
  });
}

// =========================
// Boot
// =========================
(async function init() {
  await loadAssets();
  canon = new Canon(WIDTH, HEIGHT);
  chargerClassement();
  requestAnimationFrame(gameLoop);
})();