const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const camera = document.getElementById('camera');
const objectif = document.getElementById('objectif');
const dureeSelect = document.getElementById('duree');
const nameInput = document.getElementById('nom');

const ecran_accueil = document.getElementById('ecran-accueil');
const tableauScoresEl = document.getElementById('tableau-scores');
const titreScoresEl = document.getElementById('titre-scores');
const listeScoresEl = document.getElementById('liste-scores');
const btnResetScores = document.getElementById('btn-reset-scores');
const ecran_jeu = document.getElementById('game-play');
const btn_play = document.getElementById('btn-play');
const pointsCameraEl = document.getElementById('points-camera');
const pointsObjectifEl = document.getElementById('points-objectif');
const infoCameraEl = document.getElementById('info-camera');
const infoObjectifEl = document.getElementById('info-objectif');
const infoDureeEl = document.getElementById('info-duree');
const detailPointsCameraEl = document.getElementById('detail-points-camera');
const detailPointsObjectifEl = document.getElementById('detail-points-objectif');
const badgeDifficulteEl = document.getElementById('badge-difficulte');
const pointsTotalEl = document.getElementById('points-total');
const ecranFinEl = document.getElementById('ecran-fin');
const badgeRecordEl = document.getElementById('badge-record');
const finResumeJoueurEl = document.getElementById('fin-resume-joueur');
const finScoreEl = document.getElementById('fin-score');
const finClichesEl = document.getElementById('fin-cliches');
const finBonusMultiEl = document.getElementById('fin-bonus-multi');
const finRaretesEl = document.getElementById('fin-raretes');
const finGalerieEl = document.getElementById('fin-galerie');
const finGalerieCompteurEl = document.getElementById('fin-galerie-compteur');
const btnRejouer = document.getElementById('btn-rejouer');
const btnMenu = document.getElementById('btn-menu');

const bgImage = new Image();
bgImage.src = "assets/images/foret.jpeg";

const FOCUS_RADIUS = {
  objectif_1: 200,
  objectif_2: 150,
  objectif_3: 75
};

const CAMERA_INFOS = {
  reflex: { label: "Reflex" },
  bridge: { label: "Bridge" },
  compact: { label: "Compact" }
};

const OBJECTIF_INFOS = {
  objectif_1: {
    label: "17-55mm",
    points: 10,
    champ: "Grand champ de vision · Facile"
  },
  objectif_2: {
    label: "75mm",
    points: 20,
    champ: "Champ de vision moyen · Moyen"
  },
  objectif_3: {
    label: "300mm",
    points: 40,
    champ: "Petit champ de vision · Tres difficile"
  }
};

// Dimensions logiques (en pixels CSS, cohérentes avec setTransform(dpr))
let viewW = window.innerWidth;
let viewH = window.innerHeight;

// État de la caméra sur l'image de fond
let scale = 1;
const minScale = 0.5;
const maxScale = 5;
let offsetX = 0;
let offsetY = 0;
let hasFittedOnce = false;

// Position du viseur en coordonnées CSS
let reticleX = viewW / 2;
let reticleY = viewH / 2;

const photos = [];
const allPhotos = [];
const PHOTO_SIZE = 110;
const PHOTO_MAX = 12;

// Oiseaux de la foret avec rarete, taille, cadrage serre et chrono
const TARGET_SIZE = 84;
const MAX_ACTIVE_TARGETS = 3;
const TARGET_SPAWN_INTERVAL_MS = 1800;
const GAME_DURATION_SECONDS = 60;
const DURATION_INFOS = {
  30: "Partie rapide · Sprint",
  60: "Partie standard",
  90: "Partie longue"
};
const HIGHSCORES_STORAGE_KEY = "jeu_photographie_meilleurs_scores_v1";
const MAX_HIGHSCORES_PER_DURATION = 5;
const MULTI_CAPTURE_BONUS = 50;
const FURTIVE_WARN_SECONDS = 2;

const SoundFX = (() => {
  let audioCtx = null;
  let muted = false;

  function getContext() {
    if (muted) return null;
    try {
      if (!audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        audioCtx = new AudioCtx();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch {
      return null;
    }
  }

  function playTone(freq, duration, options = {}) {
    const ac = getContext();
    if (!ac) return;
    const {
      type = "sine",
      volume = 0.14,
      delay = 0,
      endFreq = null
    } = options;

    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoiseBurst(duration, delay = 0, filterFreq = 2200, volume = 0.18) {
    const ac = getContext();
    if (!ac) return;

    const bufferSize = Math.max(1, Math.floor(ac.sampleRate * duration));
    const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.8);
    }

    const source = ac.createBufferSource();
    source.buffer = buffer;

    const filter = ac.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = filterFreq;
    filter.Q.value = 1.2;

    const gain = ac.createGain();
    const now = ac.currentTime + delay;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    source.start(now);
  }

  return {
    unlock() {
      getContext();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    playShutter() {
      // Double clic mecanique de declencheur reflex (ka-chik)
      playNoiseBurst(0.035, 0, 2600, 0.22);
      playTone(950, 0.03, { type: "triangle", volume: 0.12, endFreq: 260 });
      playNoiseBurst(0.045, 0.055, 1900, 0.16);
      playTone(620, 0.035, { type: "triangle", volume: 0.09, delay: 0.055, endFreq: 180 });
    },
    playCapture(bestRarityKey, isMulti = false) {
      if (bestRarityKey === "legendaire") {
        // Fanfare doree brillante
        playTone(523.25, 0.14, { type: "triangle", volume: 0.15, delay: 0.05 });
        playTone(659.25, 0.14, { type: "triangle", volume: 0.15, delay: 0.13 });
        playTone(783.99, 0.16, { type: "triangle", volume: 0.16, delay: 0.21 });
        playTone(1046.5, 0.34, { type: "sine", volume: 0.18, delay: 0.29 });
        playTone(1567.98, 0.28, { type: "sine", volume: 0.08, delay: 0.31 });
      } else if (bestRarityKey === "rare") {
        // Arpege cristallin
        playTone(587.33, 0.12, { type: "triangle", volume: 0.14, delay: 0.05 });
        playTone(739.99, 0.13, { type: "triangle", volume: 0.14, delay: 0.13 });
        playTone(987.77, 0.24, { type: "sine", volume: 0.15, delay: 0.21 });
      } else if (bestRarityKey === "peu_commun") {
        playTone(523.25, 0.11, { type: "sine", volume: 0.13, delay: 0.05 });
        playTone(698.46, 0.18, { type: "sine", volume: 0.14, delay: 0.12 });
      } else {
        playTone(440, 0.1, { type: "sine", volume: 0.11, delay: 0.05 });
        playTone(554.37, 0.14, { type: "sine", volume: 0.12, delay: 0.11 });
      }

      if (isMulti) {
        playTone(1318.51, 0.22, { type: "sine", volume: 0.13, delay: 0.34 });
      }
    },
    playIncomplete() {
      playTone(230, 0.14, { type: "sine", volume: 0.1, delay: 0.06, endFreq: 150 });
    },
    playRareSpawn(rarityKey) {
      if (rarityKey === "legendaire") {
        playTone(880, 0.16, { type: "sine", volume: 0.09, delay: 0 });
        playTone(1318.51, 0.24, { type: "sine", volume: 0.1, delay: 0.1 });
      } else if (rarityKey === "rare") {
        playTone(740, 0.16, { type: "sine", volume: 0.07, delay: 0 });
      }
    },
    playFlee() {
      playTone(520, 0.18, { type: "sine", volume: 0.09, endFreq: 190 });
    },
    playTick(secondsLeft) {
      const urgent = secondsLeft <= 3;
      playTone(urgent ? 1150 : 840, 0.055, {
        type: "triangle",
        volume: urgent ? 0.14 : 0.08,
        endFreq: urgent ? 880 : 640
      });
    },
    playTimeUp() {
      playTone(587.33, 0.16, { type: "triangle", volume: 0.14, delay: 0 });
      playTone(493.88, 0.16, { type: "triangle", volume: 0.14, delay: 0.14 });
      playTone(392.0, 0.35, { type: "triangle", volume: 0.15, delay: 0.28 });
    }
  };
})();

const RARITY_TIERS = {
  commun: {
    key: "commun",
    label: "Commun",
    weight: 54,
    points: 10,
    minSpeed: 45,
    maxSpeed: 75,
    lifetime: null,
    color: "#dce8dd"
  },
  peu_commun: {
    key: "peu_commun",
    label: "Peu commun",
    weight: 26,
    points: 25,
    minSpeed: 65,
    maxSpeed: 100,
    lifetime: null,
    color: "#5cd68d"
  },
  rare: {
    key: "rare",
    label: "Rare",
    weight: 14,
    points: 50,
    minSpeed: 90,
    maxSpeed: 130,
    lifetime: 7.5,
    color: "#60a5fa"
  },
  legendaire: {
    key: "legendaire",
    label: "Legendaire",
    weight: 6,
    points: 100,
    minSpeed: 115,
    maxSpeed: 160,
    lifetime: 5.5,
    color: "#f5c542"
  }
};

const BIRD_SPECIES = [
  {
    id: "corbeau",
    name: "Corbeau",
    file: "assets/images/corbeau.png",
    rarityKey: "commun",
    sizeScale: 1.08,
    crop: { sx: 16, sy: 47, sw: 240, sh: 208 }
  },
  {
    id: "colombe",
    name: "Colombe",
    file: "assets/images/colombe.png",
    rarityKey: "commun",
    sizeScale: 1.0,
    crop: { sx: 0, sy: 1, sw: 256, sh: 251 }
  },
  {
    id: "junco",
    name: "Junco",
    file: "assets/images/junco.png",
    rarityKey: "commun",
    sizeScale: 0.9,
    crop: { sx: 16, sy: 60, sw: 239, sh: 190 }
  },
  {
    id: "pie",
    name: "Pie",
    file: "assets/images/pie.png",
    rarityKey: "commun",
    sizeScale: 1.0,
    crop: { sx: 0, sy: 61, sw: 239, sh: 195 }
  },
  {
    id: "geaibleu",
    name: "Geai bleu",
    file: "assets/images/geaibleu.png",
    rarityKey: "peu_commun",
    sizeScale: 1.0,
    crop: { sx: 0, sy: 45, sw: 223, sh: 210 }
  },
  {
    id: "oiseaujaune",
    name: "Oiseau jaune",
    file: "assets/images/oiseaujaune.png",
    rarityKey: "peu_commun",
    sizeScale: 0.95,
    crop: { sx: 0, sy: 32, sw: 239, sh: 224 }
  },
  {
    id: "picbois",
    name: "Pic-bois",
    file: "assets/images/picbois.png",
    rarityKey: "peu_commun",
    sizeScale: 1.0,
    crop: { sx: 0, sy: 32, sw: 240, sh: 224 }
  },
  {
    id: "jet",
    name: "Geai huppe",
    file: "assets/images/jet.png",
    rarityKey: "rare",
    sizeScale: 1.02,
    crop: { sx: 0, sy: 15, sw: 240, sh: 241 }
  },
  {
    id: "cardinal",
    name: "Cardinal",
    file: "assets/images/cardinal.png",
    rarityKey: "rare",
    sizeScale: 1.0,
    crop: { sx: 15, sy: 16, sw: 208, sh: 239 }
  },
  {
    id: "colibri",
    name: "Colibri",
    file: "assets/images/colibri.png",
    rarityKey: "legendaire",
    sizeScale: 0.78,
    crop: { sx: 0, sy: 79, sw: 256, sh: 177 }
  }
];

const targetAssets = [];
const activeTargets = [];
const floatingPopups = [];
let gameStarted = false;
let gameOver = false;
let spawnIntervalId = null;
let gameLoopId = null;
let lastFrameTime = 0;
let timeRemaining = GAME_DURATION_SECONDS;
let lastTickSecond = null;
let score = 0;
let capturedCount = 0;
let totalMultiBonus = 0;
let rarityCounts = {
  commun: 0,
  peu_commun: 0,
  rare: 0,
  legendaire: 0
};
let flashAlpha = 0;
let lastAssetId = null;

// Cache hors ecran du fond (net et flou) pour eviter ctx.filter a chaque frame
const sharpBgCanvas = document.createElement("canvas");
const sharpBgCtx = sharpBgCanvas.getContext("2d");
const blurredBgCanvas = document.createElement("canvas");
const blurredBgCtx = blurredBgCanvas.getContext("2d");
let bgCacheDpr = 1;
let bgCacheDirty = true;

function markBgCacheDirty() {
  bgCacheDirty = true;
}

function requestDraw() {
  if (gameLoopId === null) {
    draw();
  }
}

function rebuildBgCacheIfNeeded() {
  if (!bgCacheDirty || !bgImage.complete || bgImage.naturalWidth === 0) return;

  bgCacheDpr = Math.min(window.devicePixelRatio || 1, 2);

  const sharpW = Math.max(1, Math.round(viewW * bgCacheDpr));
  const sharpH = Math.max(1, Math.round(viewH * bgCacheDpr));
  if (sharpBgCanvas.width !== sharpW || sharpBgCanvas.height !== sharpH) {
    sharpBgCanvas.width = sharpW;
    sharpBgCanvas.height = sharpH;
  }
  sharpBgCtx.setTransform(bgCacheDpr, 0, 0, bgCacheDpr, 0, 0);
  sharpBgCtx.clearRect(0, 0, viewW, viewH);
  sharpBgCtx.save();
  sharpBgCtx.translate(offsetX, offsetY);
  sharpBgCtx.scale(scale, scale);
  sharpBgCtx.drawImage(bgImage, 0, 0);
  sharpBgCtx.restore();

  const blurScale = 0.5;
  const blurW = Math.max(1, Math.round(viewW * blurScale));
  const blurH = Math.max(1, Math.round(viewH * blurScale));
  if (blurredBgCanvas.width !== blurW || blurredBgCanvas.height !== blurH) {
    blurredBgCanvas.width = blurW;
    blurredBgCanvas.height = blurH;
  }
  blurredBgCtx.setTransform(1, 0, 0, 1, 0, 0);
  blurredBgCtx.clearRect(0, 0, blurW, blurH);
  blurredBgCtx.save();
  blurredBgCtx.filter = "blur(6px)";
  blurredBgCtx.translate(offsetX * blurScale, offsetY * blurScale);
  blurredBgCtx.scale(scale * blurScale, scale * blurScale);
  blurredBgCtx.drawImage(bgImage, 0, 0);
  blurredBgCtx.restore();

  bgCacheDirty = false;
}

function buildBlurredBirdSprite(asset) {
  const { img, crop, rarity } = asset;
  if (!img.complete || img.naturalWidth === 0) return null;

  const { w, h } = getTargetDimensions(asset);
  const pad = rarity.key === "legendaire" ? 32 : 24;
  const spriteCanvas = document.createElement("canvas");
  spriteCanvas.width = Math.ceil(w + pad * 2);
  spriteCanvas.height = Math.ceil(h + pad * 2);

  const spriteCtx = spriteCanvas.getContext("2d");
  const sx = crop?.sx ?? 0;
  const sy = crop?.sy ?? 0;
  const sw = crop?.sw ?? img.naturalWidth;
  const sh = crop?.sh ?? img.naturalHeight;

  spriteCtx.save();
  spriteCtx.filter = "blur(8px)";
  if (rarity.key === "rare" || rarity.key === "legendaire") {
    spriteCtx.shadowColor = rarity.color;
    spriteCtx.shadowBlur = rarity.key === "legendaire" ? 20 : 12;
  }
  spriteCtx.drawImage(
    img,
    sx,
    sy,
    sw,
    sh,
    (spriteCanvas.width - w) / 2,
    (spriteCanvas.height - h) / 2,
    w,
    h
  );
  spriteCtx.restore();

  return {
    canvas: spriteCanvas,
    w: spriteCanvas.width,
    h: spriteCanvas.height
  };
}

BIRD_SPECIES.forEach((species) => {
  const img = new Image();
  const asset = {
    id: species.id,
    name: species.name,
    img,
    crop: species.crop,
    sizeScale: species.sizeScale,
    rarity: RARITY_TIERS[species.rarityKey] || RARITY_TIERS.commun,
    blurredSprite: null
  };
  img.src = encodeURI(species.file);
  img.onload = () => {
    asset.blurredSprite = buildBlurredBirdSprite(asset);
    if (gameStarted && !gameOver && activeTargets.length < MAX_ACTIVE_TARGETS) {
      spawnRandomTarget();
      requestDraw();
    }
  };
  targetAssets.push(asset);
});

function fitBackground() {
  if (!bgImage.complete || bgImage.naturalWidth === 0) return;
  scale = Math.max(viewW / bgImage.naturalWidth, viewH / bgImage.naturalHeight);
  offsetX = (viewW - bgImage.naturalWidth * scale) / 2;
  offsetY = (viewH - bgImage.naturalHeight * scale) / 2;
  hasFittedOnce = true;
  markBgCacheDirty();
}

bgImage.onload = () => {
  fitBackground();
  requestDraw();
};

canvas.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    if (!bgImage.complete || bgImage.naturalWidth === 0) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const worldX = (mouseX - offsetX) / scale;
    const worldY = (mouseY - offsetY) / scale;

    const zoomFactor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
    const nextScale = Math.min(maxScale, Math.max(minScale, scale * zoomFactor));

    offsetX = mouseX - worldX * nextScale;
    offsetY = mouseY - worldY * nextScale;
    scale = nextScale;

    reticleX = mouseX;
    reticleY = mouseY;

    markBgCacheDirty();
    requestDraw();
  },
  { passive: false }
);

canvas.addEventListener("mousemove", (event) => {
  const rect = canvas.getBoundingClientRect();
  reticleX = event.clientX - rect.left;
  reticleY = event.clientY - rect.top;
  requestDraw();
});

function getHudHeight() {
  return viewW < 700 ? 82 : 100;
}

function formatTime(seconds) {
  const safeSeconds = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function drawHUD() {
  const compact = viewW < 700;
  const hudHeight = getHudHeight();
  const fontSize = compact ? 13 : 20;
  const timerReserve = compact ? 86 : 150;
  const columnWidth = Math.min(210, (viewW - timerReserve) / 4);

  ctx.beginPath();
  ctx.rect(0, 0, viewW, hudHeight);
  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = "black";
  ctx.stroke();

  ctx.fillStyle = "black";
  ctx.font = `${fontSize}px Arial`;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  ctx.fillText("Photographe:", 10, compact ? 24 : 40);
  ctx.fillText(nameInput.value || "", 10, compact ? 50 : 70);

  const labelCamera = CAMERA_INFOS[camera.value]?.label || camera.value || "";
  ctx.fillText("Materiel:", columnWidth + 10, compact ? 24 : 40);
  ctx.fillText(labelCamera, columnWidth + 10, compact ? 50 : 70);

  const labelObjectif =
    OBJECTIF_INFOS[objectif.value]?.label ||
    objectif.options[objectif.selectedIndex]?.text ||
    "";
  ctx.fillText("Objectif:", columnWidth * 2 + 10, compact ? 24 : 40);
  ctx.fillText(labelObjectif, columnWidth * 2 + 10, compact ? 50 : 70);

  ctx.fillText("Cliches:", columnWidth * 3 + 10, compact ? 24 : 40);
  ctx.fillText(`${capturedCount} (${score} pts)`, columnWidth * 3 + 10, compact ? 50 : 70);

  // Compte a rebours a droite du HUD
  ctx.save();
  ctx.textAlign = "right";
  ctx.fillStyle = "black";
  ctx.font = `${fontSize}px Arial`;
  ctx.fillText("Temps:", viewW - 16, compact ? 24 : 40);
  ctx.font = `bold ${compact ? 18 : 26}px Arial`;
  ctx.fillStyle = timeRemaining <= 10 ? "#c62828" : "#172119";
  ctx.fillText(formatTime(timeRemaining), viewW - 16, compact ? 52 : 72);
  ctx.restore();
}

function getLoadedTargetAssets() {
  return targetAssets.filter(
    (asset) => asset.img.complete && asset.img.naturalWidth > 0
  );
}

function pickWeightedTargetAsset(loadedAssets) {
  const activeIds = new Set(activeTargets.map((target) => target.id));
  const freshAssets = loadedAssets.filter((asset) => !activeIds.has(asset.id));
  const candidateAssets = freshAssets.length > 0 ? freshAssets : loadedAssets;

  const availableTiers = Object.values(RARITY_TIERS).filter((tier) =>
    candidateAssets.some((asset) => asset.rarity.key === tier.key)
  );
  if (availableTiers.length === 0) return null;

  const totalWeight = availableTiers.reduce((sum, tier) => sum + tier.weight, 0);
  let roll = Math.random() * totalWeight;
  let chosenTier = availableTiers[availableTiers.length - 1];

  for (const tier of availableTiers) {
    roll -= tier.weight;
    if (roll <= 0) {
      chosenTier = tier;
      break;
    }
  }

  const tierAssets = candidateAssets.filter(
    (asset) => asset.rarity.key === chosenTier.key
  );
  let pool = tierAssets;
  if (tierAssets.length > 1) {
    pool = tierAssets.filter((asset) => asset.id !== lastAssetId);
  }

  const chosen = pool[Math.floor(Math.random() * pool.length)];
  lastAssetId = chosen.id;
  return chosen;
}

function getTargetDimensions(asset) {
  const { img, crop, sizeScale = 1 } = asset;
  const sourceW = crop?.sw || img.naturalWidth || 1;
  const sourceH = crop?.sh || img.naturalHeight || 1;
  const ratio = sourceW / sourceH;
  const baseSize = TARGET_SIZE * sizeScale;
  if (ratio >= 1) {
    return { w: baseSize, h: baseSize / ratio };
  }
  return { w: baseSize * ratio, h: baseSize };
}

function isTargetFullyInCircle(target, cx, cy, radius) {
  const halfW = Math.max(0, target.w / 2 - 4);
  const halfH = Math.max(0, target.h / 2 - 4);
  const corners = [
    [target.x - halfW, target.y - halfH],
    [target.x + halfW, target.y - halfH],
    [target.x - halfW, target.y + halfH],
    [target.x + halfW, target.y + halfH]
  ];
  return corners.every(([px, py]) => Math.hypot(px - cx, py - cy) <= radius);
}

function isTargetTouchingCircle(target, cx, cy, radius) {
  const closestX = Math.max(
    target.x - target.w / 2,
    Math.min(cx, target.x + target.w / 2)
  );
  const closestY = Math.max(
    target.y - target.h / 2,
    Math.min(cy, target.y + target.h / 2)
  );
  return Math.hypot(cx - closestX, cy - closestY) <= radius;
}

function spawnRandomTarget() {
  if (!gameStarted || gameOver || activeTargets.length >= MAX_ACTIVE_TARGETS) return;

  const loadedAssets = getLoadedTargetAssets();
  if (loadedAssets.length === 0) return;

  const asset = pickWeightedTargetAsset(loadedAssets);
  if (!asset) return;

  const { img, rarity } = asset;
  const { w, h } = getTargetDimensions(asset);
  const halfW = w / 2;
  const halfH = h / 2;
  const radius = FOCUS_RADIUS[objectif.value] ?? 90;
  const minDistFromReticle = radius + Math.max(halfW, halfH) + 28;

  const hudHeight = getHudHeight();
  const minX = halfW + 20;
  const maxX = Math.max(minX + 1, viewW - halfW - 20);
  const minY = hudHeight + halfH + 20;
  const maxY = Math.max(minY + 1, viewH - PHOTO_SIZE - 40 - halfH);

  let chosenPos = null;
  let fallbackPos = null;
  let bestFallbackDist = -1;

  for (let attempt = 0; attempt < 50; attempt++) {
    const x = minX + Math.random() * (maxX - minX);
    const y = minY + Math.random() * (maxY - minY);
    const distToReticle = Math.hypot(x - reticleX, y - reticleY);

    if (distToReticle > bestFallbackDist) {
      bestFallbackDist = distToReticle;
      fallbackPos = { x, y };
    }

    if (distToReticle < minDistFromReticle) continue;

    const overlapsOther = activeTargets.some(
      (t) => Math.hypot(t.x - x, t.y - y) < TARGET_SIZE * 1.2
    );
    if (overlapsOther) continue;

    chosenPos = { x, y };
    break;
  }

  const pos = chosenPos || (bestFallbackDist > radius + 10 ? fallbackPos : null);
  if (!pos) return;

  const angle = Math.random() * Math.PI * 2;
  const speed =
    rarity.minSpeed + Math.random() * (rarity.maxSpeed - rarity.minSpeed);

  if (!asset.blurredSprite) {
    asset.blurredSprite = buildBlurredBirdSprite(asset);
  }

  activeTargets.push({
    id: asset.id,
    name: asset.name,
    img,
    crop: asset.crop,
    blurredSprite: asset.blurredSprite,
    rarity,
    x: pos.x,
    y: pos.y,
    w,
    h,
    angle,
    targetAngle: angle,
    facingRight: Math.cos(angle) > 0,
    speed,
    turnTimer: 1 + Math.random() * 1.8,
    maxLife: rarity.lifetime,
    lifeLeft: rarity.lifetime
  });

  if (rarity.lifetime !== null) {
    SoundFX.playRareSpawn(rarity.key);
  }
}

function updateTargets(dt) {
  if (activeTargets.length === 0) return;

  const hudHeight = getHudHeight();
  let fledAny = false;

  for (let i = activeTargets.length - 1; i >= 0; i--) {
    const target = activeTargets[i];

    // Gestion du chrono de fuite pour les cibles rares et legendaires
    if (target.maxLife !== null) {
      target.lifeLeft -= dt;
      if (target.lifeLeft <= 0) {
        activeTargets.splice(i, 1);
        fledAny = true;
        addFloatingPopup(
          target.x,
          target.y,
          `${target.name} envole !`,
          target.rarity.color
        );
        SoundFX.playFlee();
        continue;
      }
    }

    target.turnTimer -= dt;
    if (target.turnTimer <= 0) {
      target.targetAngle = target.angle + (Math.random() - 0.5) * Math.PI * 1.4;
      target.turnTimer = 1 + Math.random() * 1.8;
    }

    // Virage progressif vers la nouvelle direction aleatoire
    let angleDiff = target.targetAngle - target.angle;
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
    target.angle += angleDiff * Math.min(1, dt * 3.5);

    const vx = Math.cos(target.angle);
    target.x += vx * target.speed * dt;
    target.y += Math.sin(target.angle) * target.speed * dt;

    if (vx > 0.15) {
      target.facingRight = true;
    } else if (vx < -0.15) {
      target.facingRight = false;
    }

    const halfW = target.w / 2;
    const halfH = target.h / 2;
    const minX = halfW + 20;
    const maxX = Math.max(minX, viewW - halfW - 20);
    const minY = hudHeight + halfH + 20;
    const maxY = Math.max(minY, viewH - PHOTO_SIZE - 40 - halfH);

    if (target.x < minX) {
      target.x = minX;
      target.angle = Math.PI - target.angle;
      target.targetAngle = target.angle;
      target.facingRight = true;
    } else if (target.x > maxX) {
      target.x = maxX;
      target.angle = Math.PI - target.angle;
      target.targetAngle = target.angle;
      target.facingRight = false;
    }

    if (target.y < minY) {
      target.y = minY;
      target.angle = -target.angle;
      target.targetAngle = target.angle;
    } else if (target.y > maxY) {
      target.y = maxY;
      target.angle = -target.angle;
      target.targetAngle = target.angle;
    }
  }

  if (fledAny) {
    setTimeout(() => {
      if (!gameStarted || gameOver) return;
      if (activeTargets.length < MAX_ACTIVE_TARGETS) {
        spawnRandomTarget();
      }
    }, 600);
  }
}

function getTargetBlinkAlpha(target) {
  if (target.maxLife === null || target.lifeLeft > FURTIVE_WARN_SECONDS) {
    return 1;
  }
  const urgency = 1 - Math.max(0, target.lifeLeft) / FURTIVE_WARN_SECONDS;
  const freq = 14 + urgency * 18;
  return 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(target.lifeLeft * freq));
}

function drawTargetOnContext(targetCtx, target, dx = 0, dy = 0, crisp = true) {
  const { img, crop, x, y, w, h, facingRight } = target;
  if (!img.complete || img.naturalWidth === 0) return;

  const sx = crop?.sx ?? 0;
  const sy = crop?.sy ?? 0;
  const sw = crop?.sw ?? img.naturalWidth;
  const sh = crop?.sh ?? img.naturalHeight;

  targetCtx.save();
  targetCtx.imageSmoothingEnabled = !crisp;
  targetCtx.translate(x - dx, y - dy);
  if (facingRight) {
    targetCtx.scale(-1, 1);
  }
  targetCtx.drawImage(img, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
  targetCtx.restore();
}

function drawTargets(blur = 0) {
  if (activeTargets.length === 0) return;

  if (blur > 0) {
    activeTargets.forEach((target) => {
      const blinkAlpha = getTargetBlinkAlpha(target);
      const cached = target.blurredSprite;
      if (cached) {
        ctx.save();
        ctx.globalAlpha = blinkAlpha;
        ctx.translate(target.x, target.y);
        if (target.facingRight) {
          ctx.scale(-1, 1);
        }
        ctx.drawImage(
          cached.canvas,
          -cached.w / 2,
          -cached.h / 2,
          cached.w,
          cached.h
        );
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalAlpha = blinkAlpha;
        ctx.filter = `blur(${blur}px)`;
        drawTargetOnContext(ctx, target, 0, 0, false);
        ctx.restore();
      }
    });
    return;
  }

  activeTargets.forEach((target) => {
    const blinkAlpha = getTargetBlinkAlpha(target);
    ctx.save();
    ctx.globalAlpha = blinkAlpha;
    drawTargetOnContext(ctx, target, 0, 0, true);
    ctx.restore();
  });
}

function drawFurtiveBars() {
  activeTargets.forEach((target) => {
    if (target.maxLife === null) return;

    const ratio = Math.max(0, Math.min(1, target.lifeLeft / target.maxLife));
    const barW = 58;
    const barH = 6;
    const barX = target.x - barW / 2;
    const barY = target.y - target.h / 2 - 14;
    const isUrgent = target.lifeLeft <= FURTIVE_WARN_SECONDS;

    ctx.save();
    ctx.fillStyle = "rgba(12, 22, 15, 0.78)";
    ctx.beginPath();
    ctx.roundRect(barX - 1, barY - 1, barW + 2, barH + 2, 999);
    ctx.fill();

    ctx.fillStyle = isUrgent ? "#ff6b6b" : target.rarity.color;
    if (ratio > 0) {
      ctx.beginPath();
      ctx.roundRect(barX, barY, Math.max(4, barW * ratio), barH, 999);
      ctx.fill();
    }
    ctx.restore();
  });
}

function drawTargetOverlaysInCircle(radius) {
  activeTargets.forEach((target) => {
    if (!isTargetTouchingCircle(target, reticleX, reticleY, radius)) return;

    const isComplete = isTargetFullyInCircle(target, reticleX, reticleY, radius);
    const left = target.x - target.w / 2;
    const top = target.y - target.h / 2;

    ctx.save();
    ctx.lineWidth = isComplete ? 2 : 1.5;
    ctx.strokeStyle = isComplete ? target.rarity.color : "rgba(255, 255, 255, 0.55)";
    if (!isComplete) ctx.setLineDash([5, 4]);
    ctx.strokeRect(left - 4, top - 4, target.w + 8, target.h + 8);
    ctx.setLineDash([]);

    const label = isComplete
      ? `${target.name} · +${target.rarity.points} pts`
      : `${target.name} · Cadrer`;

    ctx.font = "700 12px Montserrat, Arial, sans-serif";
    const textW = ctx.measureText(label).width;
    const pillW = textW + 14;
    const pillH = 22;
    const pillX = target.x - pillW / 2;
    const pillY = target.y + target.h / 2 + 8;

    ctx.fillStyle = "rgba(16, 30, 20, 0.84)";
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 999);
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = isComplete ? target.rarity.color : "rgba(255, 255, 255, 0.35)";
    ctx.stroke();

    ctx.fillStyle = isComplete ? target.rarity.color : "#f8f5ea";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, target.x, pillY + pillH / 2);
    ctx.restore();
  });
}

function stopGameLoop() {
  if (gameLoopId !== null) {
    cancelAnimationFrame(gameLoopId);
    gameLoopId = null;
  }
}

function stopTargetSpawner() {
  if (spawnIntervalId !== null) {
    clearInterval(spawnIntervalId);
    spawnIntervalId = null;
  }
}

function renderEndGallery() {
  if (!finGalerieEl) return;
  finGalerieEl.innerHTML = "";

  if (finGalerieCompteurEl) {
    const count = allPhotos.length;
    finGalerieCompteurEl.textContent = `${count} ${count > 1 ? "photos" : "photo"}`;
  }

  if (allPhotos.length === 0) {
    const empty = document.createElement("div");
    empty.className = "fin-galerie-vide";
    empty.textContent = "Aucune photo prise durant cette partie.";
    finGalerieEl.appendChild(empty);
    return;
  }

  allPhotos.forEach((photo, index) => {
    const card = document.createElement("div");
    card.className = `galerie-carte${photo.targetCount > 1 ? " multi-capture" : ""}`;

    const num = document.createElement("span");
    num.className = "galerie-numero";
    num.textContent = `#${index + 1}`;
    card.appendChild(num);

    if (photo.targetCount > 1) {
      const badge = document.createElement("span");
      badge.className = "galerie-badge-multi";
      badge.textContent = `x${photo.targetCount}`;
      card.appendChild(badge);
    }

    const thumb = document.createElement("canvas");
    thumb.className = "galerie-canvas";
    thumb.width = 160;
    thumb.height = 160;
    thumb.style.borderColor = photo.borderColor;
    const thumbCtx = thumb.getContext("2d");
    thumbCtx.drawImage(photo.canvas, 0, 0, thumb.width, thumb.height);
    card.appendChild(thumb);

    const meta = document.createElement("div");
    meta.className = "galerie-meta";

    const pts = document.createElement("span");
    pts.className = "galerie-points";
    pts.textContent = photo.totalPoints > 0 ? `+${photo.totalPoints} pts` : "0 pt";
    meta.appendChild(pts);

    const detail = document.createElement("span");
    detail.className = "galerie-detail";
    if (photo.targetCount > 0) {
      detail.textContent = photo.rarityLabels.join(" + ");
    } else if (photo.hadPartialTarget) {
      detail.textContent = "Cadre incomplet";
    } else {
      detail.textContent = "Paysage";
    }
    meta.appendChild(detail);

    if (photo.multiBonus > 0) {
      const bonus = document.createElement("span");
      bonus.className = "galerie-bonus";
      bonus.textContent = `Bonus multi +${photo.multiBonus} pts`;
      meta.appendChild(bonus);
    }

    card.appendChild(meta);
    finGalerieEl.appendChild(card);
  });
}

function getSelectedDuration() {
  const parsed = parseInt(dureeSelect?.value || "", 10);
  return [30, 60, 90].includes(parsed) ? parsed : GAME_DURATION_SECONDS;
}

function loadHighScores() {
  try {
    const raw = localStorage.getItem(HIGHSCORES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveHighScoresData(data) {
  try {
    localStorage.setItem(HIGHSCORES_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Stockage local indisponible
  }
}

function recordRoundScore(entry) {
  if (entry.score <= 0) {
    return { isNewBest: false, rank: -1 };
  }

  const key = String(entry.duree);
  const allScores = loadHighScores();
  const list = Array.isArray(allScores[key]) ? [...allScores[key]] : [];
  const previousBest = list.length > 0 ? list[0].score : 0;

  list.push(entry);
  list.sort((a, b) => b.score - a.score || b.cliches - a.cliches || a.date - b.date);

  const trimmed = list.slice(0, MAX_HIGHSCORES_PER_DURATION);
  allScores[key] = trimmed;
  saveHighScoresData(allScores);

  const rank = trimmed.findIndex((item) => item.date === entry.date);
  return {
    isNewBest: rank === 0 && entry.score > previousBest,
    rank
  };
}

function updateDurationUI() {
  const duree = getSelectedDuration();
  if (infoDureeEl) {
    infoDureeEl.textContent = DURATION_INFOS[duree] || `${duree} secondes`;
  }
  renderHighScores();
}

function renderHighScores() {
  if (!listeScoresEl) return;

  const duree = getSelectedDuration();
  const key = String(duree);
  const allScores = loadHighScores();
  const scores = Array.isArray(allScores[key]) ? allScores[key] : [];

  if (titreScoresEl) {
    titreScoresEl.textContent = `Meilleurs scores · ${duree}s`;
  }
  if (btnResetScores) {
    btnResetScores.style.display = scores.length > 0 ? "inline-flex" : "none";
  }

  listeScoresEl.innerHTML = "";

  if (scores.length === 0) {
    const empty = document.createElement("li");
    empty.className = "scores-vide";
    empty.textContent = `Aucun score enregistre pour ${duree}s. Lance une partie pour etablir le premier record !`;
    listeScoresEl.appendChild(empty);
    return;
  }

  scores.forEach((entry, index) => {
    const li = document.createElement("li");
    li.className = "score-ligne";

    const left = document.createElement("div");
    left.className = "score-gauche";

    const rank = document.createElement("span");
    rank.className = `score-rang${index < 3 ? ` rang-${index + 1}` : ""}`;
    rank.textContent = `#${index + 1}`;
    left.appendChild(rank);

    const nom = document.createElement("span");
    nom.className = "score-nom";
    nom.textContent = entry.nom || "Photographe";
    left.appendChild(nom);

    const equip = document.createElement("span");
    equip.className = "score-equip";
    equip.textContent = `${entry.camera} · ${entry.objectif}`;
    left.appendChild(equip);

    const right = document.createElement("div");
    right.className = "score-droite";

    const cliches = document.createElement("span");
    cliches.className = "score-cliches";
    cliches.textContent = `${entry.cliches} ${entry.cliches > 1 ? "captures" : "capture"}`;
    right.appendChild(cliches);

    const val = document.createElement("strong");
    val.className = "score-valeur";
    val.textContent = `${entry.score} pts`;
    right.appendChild(val);

    li.appendChild(left);
    li.appendChild(right);
    listeScoresEl.appendChild(li);
  });
}

function resetCurrentDurationScores() {
  const key = String(getSelectedDuration());
  const allScores = loadHighScores();
  delete allScores[key];
  saveHighScoresData(allScores);
  renderHighScores();
}

function endGame() {
  gameOver = true;
  timeRemaining = 0;
  stopGameLoop();
  stopTargetSpawner();
  SoundFX.playTimeUp();
  draw();

  const nom = nameInput.value.trim() || "Photographe";
  const labelCamera = CAMERA_INFOS[camera.value]?.label || camera.value;
  const labelObjectif = OBJECTIF_INFOS[objectif.value]?.label || objectif.value;
  const duree = getSelectedDuration();

  const { isNewBest } = recordRoundScore({
    nom,
    score,
    cliches: capturedCount,
    camera: labelCamera,
    objectif: labelObjectif,
    duree,
    date: Date.now()
  });

  if (badgeRecordEl) {
    badgeRecordEl.style.display = isNewBest ? "inline-block" : "none";
  }
  if (finResumeJoueurEl) {
    finResumeJoueurEl.textContent = `${nom} · ${labelCamera} + ${labelObjectif} · ${duree}s`;
  }
  if (finScoreEl) finScoreEl.textContent = `${score} pts`;
  if (finClichesEl) finClichesEl.textContent = String(capturedCount);
  if (finBonusMultiEl) finBonusMultiEl.textContent = `+${totalMultiBonus} pts`;
  if (finRaretesEl) {
    finRaretesEl.innerHTML = Object.values(RARITY_TIERS)
      .map(
        (tier) =>
          `<div class="fin-rarete-item" style="color: ${tier.color}">
            <span>${tier.label}</span>
            <strong>${rarityCounts[tier.key]}</strong>
          </div>`
      )
      .join("");
  }

  renderHighScores();
  renderEndGallery();
  if (ecranFinEl) ecranFinEl.style.display = "flex";
}

function startGameLoop() {
  stopGameLoop();
  lastFrameTime = performance.now();

  function loop(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    timeRemaining = Math.max(0, timeRemaining - dt);
    const wholeSec = Math.ceil(timeRemaining);
    if (wholeSec <= 10 && wholeSec >= 1 && wholeSec !== lastTickSecond) {
      lastTickSecond = wholeSec;
      SoundFX.playTick(wholeSec);
    }

    updateTargets(dt);

    if (flashAlpha > 0) {
      flashAlpha = Math.max(0, flashAlpha - dt * 3.2);
    }

    for (let i = floatingPopups.length - 1; i >= 0; i--) {
      const p = floatingPopups[i];
      p.y -= 52 * dt;
      p.alpha -= 1.05 * dt;
      if (p.alpha <= 0) {
        floatingPopups.splice(i, 1);
      }
    }

    draw();

    if (timeRemaining <= 0) {
      endGame();
      return;
    }

    gameLoopId = requestAnimationFrame(loop);
  }

  gameLoopId = requestAnimationFrame(loop);
}

function triggerFlash() {
  flashAlpha = 0.35;
}

function addFloatingPopup(x, y, text, color) {
  floatingPopups.push({
    x,
    y,
    text,
    color,
    alpha: 1
  });
}

function drawFloatingPopups() {
  if (floatingPopups.length === 0) return;

  ctx.save();
  ctx.font = "800 16px Montserrat, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  floatingPopups.forEach((popup) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, popup.alpha);
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(12, 22, 15, 0.85)";
    ctx.strokeText(popup.text, popup.x, popup.y);
    ctx.fillStyle = popup.color;
    ctx.fillText(popup.text, popup.x, popup.y);
    ctx.restore();
  });

  ctx.restore();
}

function takePhotoOnClick() {
  if (!gameStarted || gameOver) return;

  SoundFX.unlock();
  SoundFX.playShutter();

  const radius = FOCUS_RADIUS[objectif.value] ?? 90;
  const equipmentBonus = getTotalEquipmentPoints();
  const capturedTargets = [];
  let hadPartialTarget = false;

  for (let i = activeTargets.length - 1; i >= 0; i--) {
    const target = activeTargets[i];
    if (isTargetFullyInCircle(target, reticleX, reticleY, radius)) {
      capturedTargets.push(target);
    } else if (isTargetTouchingCircle(target, reticleX, reticleY, radius)) {
      hadPartialTarget = true;
    }
  }

  // Couleur de bordure de la miniature selon la meilleure rarete capturee
  let bestBorderColor = "rgba(255, 255, 255, 0.7)";
  let bestRarityKey = null;
  if (capturedTargets.length > 0) {
    const bestTarget = capturedTargets.reduce((best, curr) =>
      curr.rarity.points > best.rarity.points ? curr : best
    );
    bestBorderColor = bestTarget.rarity.color;
    bestRarityKey = bestTarget.rarity.key;
  }

  const targetCount = capturedTargets.length;
  const multiBonus =
    targetCount > 1 ? (targetCount - 1) * MULTI_CAPTURE_BONUS : 0;
  const rarityLabels =
    targetCount === 1
      ? [`${capturedTargets[0].name} · ${capturedTargets[0].rarity.label}`]
      : capturedTargets.map((t) => t.name);
  let photoTotalPoints = multiBonus;

  if (targetCount > 0) {
    capturedTargets.forEach((target) => {
      photoTotalPoints += target.rarity.points + equipmentBonus;
    });
  }

  captureCircle(false, {
    borderColor: bestBorderColor,
    targetCount,
    rarityLabels,
    multiBonus,
    totalPoints: photoTotalPoints,
    hadPartialTarget
  });

  if (targetCount > 0) {
    SoundFX.playCapture(bestRarityKey, targetCount > 1);

    capturedTargets.forEach((target) => {
      const idx = activeTargets.indexOf(target);
      if (idx !== -1) activeTargets.splice(idx, 1);

      const gained = target.rarity.points + equipmentBonus;
      capturedCount += 1;
      rarityCounts[target.rarity.key] += 1;
      score += gained;

      addFloatingPopup(
        target.x,
        target.y - target.h / 2 - 12,
        `${target.name} (${target.rarity.label}) ! +${target.rarity.points} pts (+${equipmentBonus} equip.)`,
        target.rarity.color
      );
    });

    if (multiBonus > 0) {
      score += multiBonus;
      totalMultiBonus += multiBonus;
      addFloatingPopup(
        reticleX,
        reticleY - radius * 0.35,
        `MULTI-CAPTURE x${targetCount} ! +${multiBonus} pts bonus`,
        "#f5c542"
      );
    }

    setTimeout(() => {
      if (!gameStarted || gameOver) return;
      while (activeTargets.length < MAX_ACTIVE_TARGETS) {
        const before = activeTargets.length;
        spawnRandomTarget();
        if (activeTargets.length === before) break;
      }
      requestDraw();
    }, 350);
  } else if (hadPartialTarget) {
    SoundFX.playIncomplete();
    addFloatingPopup(
      reticleX,
      reticleY - 12,
      "Cadre incomplet (0 pt)",
      "#ff9f9f"
    );
  }

  triggerFlash();
}

function startTargetSpawner() {
  activeTargets.length = 0;

  for (let i = 0; i < MAX_ACTIVE_TARGETS; i++) {
    spawnRandomTarget();
  }

  if (spawnIntervalId !== null) {
    clearInterval(spawnIntervalId);
  }
  spawnIntervalId = setInterval(() => {
    if (gameStarted && !gameOver && activeTargets.length < MAX_ACTIVE_TARGETS) {
      spawnRandomTarget();
    }
  }, TARGET_SPAWN_INTERVAL_MS);
}

function drawBackground(blur = 0, clipBounds = null) {
  if (!bgImage.complete || bgImage.naturalWidth === 0) return;

  rebuildBgCacheIfNeeded();

  if (blur > 0) {
    ctx.drawImage(blurredBgCanvas, 0, 0, viewW, viewH);
    return;
  }

  if (clipBounds) {
    const sx = Math.max(0, Math.floor(clipBounds.x * bgCacheDpr));
    const sy = Math.max(0, Math.floor(clipBounds.y * bgCacheDpr));
    const sx2 = Math.min(
      sharpBgCanvas.width,
      Math.ceil((clipBounds.x + clipBounds.w) * bgCacheDpr)
    );
    const sy2 = Math.min(
      sharpBgCanvas.height,
      Math.ceil((clipBounds.y + clipBounds.h) * bgCacheDpr)
    );
    const sw = sx2 - sx;
    const sh = sy2 - sy;
    if (sw > 0 && sh > 0) {
      ctx.drawImage(
        sharpBgCanvas,
        sx,
        sy,
        sw,
        sh,
        sx / bgCacheDpr,
        sy / bgCacheDpr,
        sw / bgCacheDpr,
        sh / bgCacheDpr
      );
    }
    return;
  }

  ctx.drawImage(sharpBgCanvas, 0, 0, viewW, viewH);
}

function captureCircle(shouldRedraw = true, meta = {}) {
  if (!bgImage.complete || bgImage.naturalWidth === 0) return;

  const radius = FOCUS_RADIUS[objectif.value] ?? 90;
  const photoCanvas = document.createElement("canvas");
  photoCanvas.width = radius * 2;
  photoCanvas.height = radius * 2;

  const photoCtx = photoCanvas.getContext("2d");
  photoCtx.beginPath();
  photoCtx.arc(radius, radius, radius, 0, Math.PI * 2);
  photoCtx.clip();

  photoCtx.save();
  photoCtx.translate(
    offsetX - (reticleX - radius),
    offsetY - (reticleY - radius)
  );
  photoCtx.scale(scale, scale);
  photoCtx.drawImage(bgImage, 0, 0);
  photoCtx.restore();

  activeTargets.forEach((target) => {
    drawTargetOnContext(photoCtx, target, reticleX - radius, reticleY - radius);
  });

  const photoEntry = {
    canvas: photoCanvas,
    borderColor: meta.borderColor || "rgba(255, 255, 255, 0.7)",
    targetCount: meta.targetCount || 0,
    rarityLabels: meta.rarityLabels || [],
    multiBonus: meta.multiBonus || 0,
    totalPoints: meta.totalPoints || 0,
    hadPartialTarget: Boolean(meta.hadPartialTarget)
  };

  allPhotos.push(photoEntry);
  photos.unshift(photoEntry);
  if (photos.length > PHOTO_MAX) photos.pop();
  if (shouldRedraw) draw();
}

function drawPhotos() {
  if (photos.length === 0) return;

  const bottom = 20;
  const gap = 12;

  ctx.save();
  ctx.globalAlpha = 0.85;

  photos.forEach((photo, index) => {
    const x = 20 + index * (PHOTO_SIZE + gap);
    const y = viewH - bottom - PHOTO_SIZE;
    const cx = x + PHOTO_SIZE / 2;
    const cy = y + PHOTO_SIZE / 2;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, PHOTO_SIZE / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(photo.canvas, x, y, PHOTO_SIZE, PHOTO_SIZE);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, PHOTO_SIZE / 2, 0, Math.PI * 2);
    ctx.strokeStyle = photo.targetCount > 1 ? "#f5c542" : photo.borderColor;
    ctx.lineWidth = photo.targetCount > 1 ? 3.5 : 2.5;
    ctx.stroke();

    if (photo.targetCount > 1) {
      ctx.save();
      ctx.fillStyle = "#f5c542";
      ctx.beginPath();
      ctx.roundRect(x + PHOTO_SIZE - 28, y + 2, 26, 18, 999);
      ctx.fill();
      ctx.fillStyle = "#172119";
      ctx.font = "800 11px Montserrat, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`x${photo.targetCount}`, x + PHOTO_SIZE - 15, y + 11);
      ctx.restore();
    }
  });

  ctx.restore();
}

function draw() {
  ctx.clearRect(0, 0, viewW, viewH);

  // 1. Fond flou et images cibles floutées à l'extérieur du viseur
  const radius = FOCUS_RADIUS[objectif.value] ?? 90;
  drawBackground(12);
  drawTargets(8);

  // 2. Zone nette à l'intérieur du cercle
  ctx.save();
  ctx.beginPath();
  ctx.arc(reticleX, reticleY, radius, 0, Math.PI * 2);
  ctx.clip();
  drawBackground(0, {
    x: reticleX - radius,
    y: reticleY - radius,
    w: radius * 2,
    h: radius * 2
  });
  drawTargets(0);
  drawTargetOverlaysInCircle(radius);
  if (flashAlpha > 0) {
    ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
    ctx.fillRect(reticleX - radius, reticleY - radius, radius * 2, radius * 2);
  }
  ctx.restore();

  // 3. Cercle de visée
  ctx.beginPath();
  ctx.arc(reticleX, reticleY, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.stroke();

  // 4. Barres de fuite des cibles rares et legendaires
  drawFurtiveBars();

  // 5. Messages de points flottants
  drawFloatingPopups();

  // 6. Bandeau HUD par-dessus
  drawHUD();

  // 7. Photos prises en bas de l'écran
  drawPhotos();
}

function startRound() {
  SoundFX.unlock();
  gameStarted = true;
  gameOver = false;
  timeRemaining = getSelectedDuration();
  lastTickSecond = null;
  score = 0;
  capturedCount = 0;
  totalMultiBonus = 0;
  rarityCounts = {
    commun: 0,
    peu_commun: 0,
    rare: 0,
    legendaire: 0
  };
  photos.length = 0;
  allPhotos.length = 0;
  floatingPopups.length = 0;
  flashAlpha = 0;
  if (ecranFinEl) ecranFinEl.style.display = "none";

  resizeCanvas();
  if (!hasFittedOnce) {
    fitBackground();
  }
  startTargetSpawner();
  startGameLoop();
}

function playGame() {
  ecran_accueil.style.display = "none";
  if (tableauScoresEl) tableauScoresEl.style.display = "none";
  document.querySelector("header").style.display = "none";
  btn_play.style.display = "none";
  ecran_jeu.style.display = "block";

  startRound();

  if (document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen().catch(() => {});
  }
}

function returnToMenu() {
  gameStarted = false;
  gameOver = false;
  stopGameLoop();
  stopTargetSpawner();
  activeTargets.length = 0;
  floatingPopups.length = 0;
  if (ecranFinEl) ecranFinEl.style.display = "none";
  ecran_jeu.style.display = "none";
  ecran_accueil.style.display = "flex";
  if (tableauScoresEl) tableauScoresEl.style.display = "block";
  document.querySelector("header").style.display = "flex";
  btn_play.style.display = "flex";
  renderHighScores();

  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  viewW = window.innerWidth;
  viewH = window.innerHeight;

  canvas.width = Math.round(viewW * dpr);
  canvas.height = Math.round(viewH * dpr);
  canvas.style.width = viewW + "px";
  canvas.style.height = viewH + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (!hasFittedOnce) {
    reticleX = viewW / 2;
    reticleY = viewH / 2;
    fitBackground();
  } else {
    markBgCacheDirty();
  }

  const hudHeight = getHudHeight();
  activeTargets.forEach((target) => {
    const halfW = target.w / 2;
    const halfH = target.h / 2;
    const minX = halfW + 20;
    const maxX = Math.max(minX, viewW - halfW - 20);
    const minY = hudHeight + halfH + 20;
    const maxY = Math.max(minY, viewH - PHOTO_SIZE - 40 - halfH);
    target.x = Math.min(maxX, Math.max(minX, target.x));
    target.y = Math.min(maxY, Math.max(minY, target.y));
  });

  requestDraw();
}

window.addEventListener("resize", resizeCanvas);

canvas.addEventListener("mousedown", (event) => {
  if (event.button === 0) {
    takePhotoOnClick();
  }
});

const allowedObjectives = {
  reflex: ["objectif_1", "objectif_2", "objectif_3"],
  bridge: ["objectif_2"],
  compact: ["objectif_1"]
};

function getCameraPoints(cameraKey) {
  const maxChoix = Math.max(
    ...Object.values(allowedObjectives).map((liste) => liste.length)
  );
  const nbChoix = allowedObjectives[cameraKey]?.length ?? 1;
  return 10 + (maxChoix - nbChoix) * 5;
}

function getObjectifPoints(objectifKey) {
  return OBJECTIF_INFOS[objectifKey]?.points ?? 0;
}

function getDifficultyInfo(totalPoints) {
  if (totalPoints <= 20) return { label: "Facile", className: "facile" };
  if (totalPoints <= 30) return { label: "Moyen", className: "moyen" };
  if (totalPoints <= 40) return { label: "Difficile", className: "difficile" };
  return { label: "Tres difficile", className: "tres-difficile" };
}

function getTotalEquipmentPoints() {
  return getCameraPoints(camera.value) + getObjectifPoints(objectif.value);
}

function populateOptionLabels() {
  Array.from(camera.options).forEach((option) => {
    const label = CAMERA_INFOS[option.value]?.label || option.value;
    const pts = getCameraPoints(option.value);
    option.textContent = `${label} (+${pts} pts)`;
  });

  Array.from(objectif.options).forEach((option) => {
    const label = OBJECTIF_INFOS[option.value]?.label || option.value;
    const pts = getObjectifPoints(option.value);
    option.textContent = `${label} (+${pts} pts)`;
  });
}

function updatePointsDisplay() {
  const nbChoix = allowedObjectives[camera.value]?.length ?? 0;
  const ptsCamera = getCameraPoints(camera.value);
  const ptsObjectif = getObjectifPoints(objectif.value);
  const total = ptsCamera + ptsObjectif;
  const champLabel = OBJECTIF_INFOS[objectif.value]?.champ || "";
  const difficulte = getDifficultyInfo(total);

  if (pointsCameraEl) pointsCameraEl.textContent = `+${ptsCamera} pts`;
  if (pointsObjectifEl) pointsObjectifEl.textContent = `+${ptsObjectif} pts`;
  if (infoCameraEl) {
    infoCameraEl.textContent =
      nbChoix > 1
        ? `${nbChoix} objectifs au choix · Facile`
        : "1 objectif fixe · Difficile";
  }
  if (infoObjectifEl) infoObjectifEl.textContent = champLabel;
  if (detailPointsCameraEl) detailPointsCameraEl.textContent = `${ptsCamera} pts`;
  if (detailPointsObjectifEl) detailPointsObjectifEl.textContent = `${ptsObjectif} pts`;
  if (badgeDifficulteEl) {
    badgeDifficulteEl.textContent = difficulte.label;
    badgeDifficulteEl.className = `badge-difficulte ${difficulte.className}`;
  }
  if (pointsTotalEl) pointsTotalEl.textContent = `${total} pts`;
}

function updateAvailableObjectives() {
  const allowed = allowedObjectives[camera.value] || [];

  Array.from(objectif.options).forEach((option) => {
    option.disabled = !allowed.includes(option.value);
  });

  if (!allowed.includes(objectif.value)) {
    objectif.value = allowed[0];
  }

  updatePointsDisplay();
  requestDraw();
}

function cycleSelect(select) {
  const selectableOptions = Array.from(select.options).filter((option) => !option.disabled);
  if (selectableOptions.length === 0) return;

  const currentIndex = selectableOptions.findIndex(
    (option) => option.value === select.value
  );
  const nextOption = selectableOptions[(currentIndex + 1) % selectableOptions.length];
  select.value = nextOption.value;
  select.dispatchEvent(new Event("change"));
  requestDraw();
}

window.addEventListener("keydown", (event) => {
  if (event.repeat || document.activeElement === nameInput || gameOver) return;

  const key = event.key.toLowerCase();

  if (key === "c") {
    cycleSelect(camera);
  } else if (key === "b") {
    cycleSelect(objectif);
  } else if (key === "m") {
    const isMuted = SoundFX.toggleMute();
    if (gameStarted) {
      addFloatingPopup(
        reticleX,
        reticleY - 20,
        isMuted ? "Son coupe" : "Son active",
        "#e9d48b"
      );
    }
  }
});

populateOptionLabels();
camera.addEventListener("change", updateAvailableObjectives);
objectif.addEventListener("change", () => {
  updatePointsDisplay();
  requestDraw();
});
if (dureeSelect) {
  dureeSelect.addEventListener("change", updateDurationUI);
}
if (btnResetScores) {
  btnResetScores.addEventListener("click", resetCurrentDurationScores);
}
updateAvailableObjectives();
updateDurationUI();

btn_play.addEventListener("click", playGame);
if (btnRejouer) btnRejouer.addEventListener("click", startRound);
if (btnMenu) btnMenu.addEventListener("click", returnToMenu);