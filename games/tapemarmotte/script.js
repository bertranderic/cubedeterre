(() => {
  const DUREE_PARTIE = 30;
  const CHANCE_CAROTTE = 0.14;
  const MODES = {
    cool: { label: "Cool", delaiBase: 1150, delaiMin: 780 },
    classique: { label: "Classique", delaiBase: 980, delaiMin: 600 },
    turbo: { label: "Turbo", delaiBase: 760, delaiMin: 430 }
  };

  const IMAGE_MAIN = "assets/images/main.png?v=2";
  const IMAGE_MAIN_TAPER = "assets/images/maintaper.png?v=2";
  const IMAGE_MARMOTTE = "assets/images/marmotedetourer.png?v=2";
  const IMAGE_CAROTTE = "assets/images/marmotecarotte.png?v=2";

  // Préchargement des images pour éviter tout clignotement
  [IMAGE_MAIN, IMAGE_MAIN_TAPER, IMAGE_MARMOTTE, IMAGE_CAROTTE].forEach((src) => {
    const img = new Image();
    img.src = src;
  });

  // Éléments DOM
  const scoreEl = document.getElementById("score");
  const highScoreEl = document.getElementById("high-score");
  const comboEl = document.getElementById("combo");
  const tempsEl = document.getElementById("temps-restant");
  const timerCard = document.getElementById("timer-card");
  const timerBar = document.getElementById("timer-bar");
  const arena = document.getElementById("arena");
  const grilleTrous = document.getElementById("grille-trous");
  const trous = Array.from(grilleTrous.querySelectorAll(".trou"));
  const fxLayer = document.getElementById("fx-layer");

  const startOverlay = document.getElementById("start-overlay");
  const gameoverOverlay = document.getElementById("gameover-overlay");
  const gameoverKicker = document.getElementById("gameover-kicker");
  const gameoverTitle = document.getElementById("gameover-title");
  const finalScoreEl = document.getElementById("final-score");
  const finalUnitEl = document.getElementById("final-unit");
  const statHitsEl = document.getElementById("stat-hits");
  const statCarrotsEl = document.getElementById("stat-carrots");
  const statBestComboEl = document.getElementById("stat-best-combo");

  const btnDemarrer = document.getElementById("btn-demarrer");
  const btnRejouer = document.getElementById("btn-rejouer");
  const btnPartager = document.getElementById("btn-partager");
  const btnChangerMode = document.getElementById("btn-changer-mode");
  const diffButtons = Array.from(document.querySelectorAll(".diff-btn"));
  const soundToggle = document.getElementById("sound-toggle");
  const soundIcon = document.getElementById("sound-icon");
  const soundLabel = document.getElementById("sound-label");
  const curseurMain = document.getElementById("curseur-main");

  // État du jeu
  let modeActuel = "classique";
  let enCours = false;
  let score = 0;
  let highScore = lireHighScore();
  let combo = 0;
  let bestCombo = 0;
  let hits = 0;
  let carrots = 0;
  let tempsRestant = DUREE_PARTIE;
  let dernierTrouIndex = -1;
  let marmotteFrappeeSurTour = false;
  let timerJeu = null;
  let timerMarmotte = null;
  let timerTaper = null;
  let marmotte = null;

  // Audio synthétisé léger (Web Audio API, zéro dépendance)
  let audioCtx = null;
  let sonActif = lirePreferenceSon();

  function lireHighScore() {
    try {
      const nouveau = Number(localStorage.getItem("tapemarmotte-highscore")) || 0;
      const ancien = Number(localStorage.getItem("hight-score")) || 0;
      return Math.max(nouveau, ancien);
    } catch {
      return 0;
    }
  }

  function sauverHighScore(val) {
    try {
      localStorage.setItem("tapemarmotte-highscore", String(val));
      localStorage.setItem("hight-score", String(val));
    } catch {
      // Stockage local indisponible
    }
  }

  function lirePreferenceSon() {
    try {
      return localStorage.getItem("tapemarmotte-sound") !== "off";
    } catch {
      return true;
    }
  }

  function sauverPreferenceSon(actif) {
    try {
      localStorage.setItem("tapemarmotte-sound", actif ? "on" : "off");
    } catch {
      // Stockage local indisponible
    }
  }

  function majBoutonSon() {
    if (!soundToggle) return;
    soundToggle.setAttribute("aria-pressed", String(sonActif));
    if (soundIcon) soundIcon.textContent = sonActif ? "🔊" : "🔇";
    if (soundLabel) soundLabel.textContent = sonActif ? "Son : ON" : "Son : OFF";
  }

  function assurerAudio() {
    if (!sonActif) return null;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function jouerTon(freqDebut, freqFin, duree, type = "sine", volume = 0.14, delai = 0) {
    const ctx = assurerAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delai;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqDebut, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqFin), now + duree);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duree);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duree + 0.02);
  }

  function sonTape(estCarotte) {
    if (estCarotte) {
      jouerTon(520, 880, 0.11, "triangle", 0.18, 0);
      jouerTon(780, 1280, 0.16, "sine", 0.16, 0.07);
    } else {
      jouerTon(300, 110, 0.09, "triangle", 0.18, 0);
      jouerTon(480, 620, 0.06, "sine", 0.08, 0.02);
    }
  }

  function sonTick() {
    jouerTon(680, 520, 0.06, "square", 0.06, 0);
  }

  function sonFin(nouveauRecord) {
    if (nouveauRecord) {
      jouerTon(523, 523, 0.11, "triangle", 0.15, 0);
      jouerTon(659, 659, 0.11, "triangle", 0.15, 0.11);
      jouerTon(784, 784, 0.12, "triangle", 0.16, 0.22);
      jouerTon(1046, 1046, 0.26, "triangle", 0.18, 0.34);
    } else {
      jouerTon(440, 330, 0.14, "triangle", 0.14, 0);
      jouerTon(330, 220, 0.24, "triangle", 0.14, 0.14);
    }
  }

  // Curseur main (uniquement souris desktop dans l'arène pendant la partie)
  const estPointeurFin = window.matchMedia("(pointer: fine)").matches;

  function cacherCurseurMain() {
    if (!curseurMain) return;
    curseurMain.classList.remove("visible");
    document.body.classList.remove("curseur-perso-actif");
  }

  if (curseurMain && estPointeurFin) {
    arena.addEventListener("pointermove", (event) => {
      if (!enCours || event.pointerType !== "mouse") return;
      curseurMain.style.left = `${event.clientX}px`;
      curseurMain.style.top = `${event.clientY}px`;
      curseurMain.classList.add("visible");
      document.body.classList.add("curseur-perso-actif");
    });

    arena.addEventListener("pointerleave", cacherCurseurMain);
    arena.addEventListener("pointerdown", (event) => {
      if (!enCours || event.pointerType !== "mouse") return;
      taperMain();
      jouerTon(160, 85, 0.05, "sine", 0.06, 0);
    });
  }

  function taperMain() {
    if (!curseurMain || !curseurMain.classList.contains("visible")) return;
    curseurMain.src = IMAGE_MAIN_TAPER;
    curseurMain.classList.add("tape");

    clearTimeout(timerTaper);
    timerTaper = setTimeout(() => {
      curseurMain.src = IMAGE_MAIN;
      curseurMain.classList.remove("tape");
    }, 150);
  }

  function majHud() {
    scoreEl.textContent = String(score);
    highScoreEl.textContent = String(highScore);
    comboEl.textContent = `×${combo}`;
    tempsEl.textContent = String(tempsRestant);

    const ratio = Math.max(0, Math.min(100, (tempsRestant / DUREE_PARTIE) * 100));
    timerBar.style.width = `${ratio}%`;
    timerBar.classList.toggle("warning", tempsRestant <= 10 && tempsRestant > 5);
    timerBar.classList.toggle("danger", tempsRestant <= 5);
    timerCard.classList.toggle("urgent", enCours && tempsRestant <= 5);
  }

  function calculerDelaiApparition() {
    const cfg = MODES[modeActuel] || MODES.classique;
    const progression = (DUREE_PARTIE - tempsRestant) / DUREE_PARTIE;
    return Math.round(cfg.delaiBase - (cfg.delaiBase - cfg.delaiMin) * progression);
  }

  function creerEffetImpact(clientX, clientY, points, estCarotte) {
    const arenaRect = arena.getBoundingClientRect();
    const x = clientX - arenaRect.left;
    const y = clientY - arenaRect.top;

    const ring = document.createElement("div");
    ring.className = estCarotte ? "hit-ring bonus" : "hit-ring";
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    fxLayer.appendChild(ring);
    ring.addEventListener("animationend", () => ring.remove(), { once: true });

    const popup = document.createElement("div");
    popup.className = estCarotte ? "score-popup bonus" : "score-popup";
    popup.textContent = estCarotte ? `+${points} 🥕` : `+${points}`;
    popup.style.left = `${x}px`;
    popup.style.top = `${y - 12}px`;
    fxLayer.appendChild(popup);
    popup.addEventListener("animationend", () => popup.remove(), { once: true });

    if (estCarotte) {
      arena.classList.remove("shake");
      void arena.offsetWidth;
      arena.classList.add("shake");
    }
  }

  function animerChuteMarmotte() {
    if (!marmotte) return;
    const rect = marmotte.getBoundingClientRect();
    const clone = document.createElement("div");
    clone.className = "marmotte-frappee";
    clone.style.left = `${rect.left}px`;
    clone.style.top = `${rect.top}px`;
    clone.style.width = `${rect.width}px`;
    clone.style.height = `${rect.height}px`;
    clone.style.backgroundImage = marmotte.style.backgroundImage;

    document.body.appendChild(clone);
    clone.addEventListener("animationend", () => clone.remove(), { once: true });
  }

  function programmerProchaineMarmotte() {
    clearTimeout(timerMarmotte);
    if (!enCours) return;
    timerMarmotte = setTimeout(() => {
      if (!enCours) return;
      // Si la marmotte précédente n'a pas été frappée, la série retombe à 0
      if (!marmotteFrappeeSurTour && combo > 0) {
        combo = 0;
        majHud();
      }
      placerMarmotte();
    }, calculerDelaiApparition());
  }

  function placerMarmotte() {
    if (!enCours || !marmotte) return;

    let index = Math.floor(Math.random() * trous.length);
    if (trous.length > 1 && index === dernierTrouIndex) {
      index = (index + 1 + Math.floor(Math.random() * (trous.length - 1))) % trous.length;
    }
    dernierTrouIndex = index;
    marmotteFrappeeSurTour = false;

    const estCarotte = Math.random() < CHANCE_CAROTTE;
    marmotte.dataset.points = estCarotte ? "5" : "1";
    marmotte.dataset.carotte = estCarotte ? "1" : "0";
    marmotte.classList.toggle("marmotte-carotte", estCarotte);
    marmotte.style.backgroundImage = estCarotte
      ? `url("${IMAGE_CAROTTE}")`
      : `url("${IMAGE_MARMOTTE}")`;
    marmotte.setAttribute(
      "aria-label",
      estCarotte ? "Attraper la marmotte carotte bonus (+5 points)" : "Attraper la marmotte (+1 point)"
    );

    trous[index].appendChild(marmotte);
    marmotte.classList.remove("marmotte-apparait");
    void marmotte.offsetWidth;
    marmotte.classList.add("marmotte-apparait");

    programmerProchaineMarmotte();
  }

  function frapperMarmotte(event) {
    if (!enCours || !marmotte) return;
    event.stopPropagation();

    const points = Number(marmotte.dataset.points) || 1;
    const estCarotte = marmotte.dataset.carotte === "1";

    marmotteFrappeeSurTour = true;
    score += points;
    hits += 1;
    if (estCarotte) carrots += 1;
    combo += 1;
    if (combo > bestCombo) bestCombo = combo;

    if (event.pointerType === "mouse") {
      taperMain();
    }

    const rect = marmotte.getBoundingClientRect();
    const fxX = event.clientX || rect.left + rect.width / 2;
    const fxY = event.clientY || rect.top + rect.height / 2;

    sonTape(estCarotte);
    animerChuteMarmotte();
    creerEffetImpact(fxX, fxY, points, estCarotte);
    majHud();
    placerMarmotte();
  }

  function terminerPartie() {
    enCours = false;
    clearInterval(timerJeu);
    clearTimeout(timerMarmotte);
    timerJeu = null;
    timerMarmotte = null;

    document.body.classList.remove("jeu-en-cours");
    cacherCurseurMain();

    marmotte?.remove();
    marmotte = null;

    const nouveauRecord = score > highScore && score > 0;
    if (nouveauRecord) {
      highScore = score;
      sauverHighScore(highScore);
    }

    majHud();
    sonFin(nouveauRecord);

    gameoverKicker.textContent = nouveauRecord ? "Nouveau record battu !" : `Temps écoulé · Mode ${MODES[modeActuel].label}`;
    gameoverKicker.classList.toggle("record", nouveauRecord);
    gameoverTitle.textContent = nouveauRecord ? "Champion des marmottes !" : "Partie terminée !";
    finalScoreEl.textContent = String(score);
    finalUnitEl.textContent = score > 1 ? "points" : "point";
    statHitsEl.textContent = String(hits);
    statCarrotsEl.textContent = String(carrots);
    statBestComboEl.textContent = `×${bestCombo}`;

    gameoverOverlay.hidden = false;
    btnRejouer.focus();
  }

  function demarrerJeu() {
    assurerAudio();

    clearInterval(timerJeu);
    clearTimeout(timerMarmotte);
    marmotte?.remove();
    document.querySelectorAll(".marmotte-frappee").forEach((el) => el.remove());
    fxLayer.innerHTML = "";

    enCours = true;
    score = 0;
    combo = 0;
    bestCombo = 0;
    hits = 0;
    carrots = 0;
    tempsRestant = DUREE_PARTIE;
    dernierTrouIndex = -1;

    startOverlay.hidden = true;
    gameoverOverlay.hidden = true;
    document.body.classList.add("jeu-en-cours");

    marmotte = document.createElement("button");
    marmotte.type = "button";
    marmotte.className = "marmotte";
    marmotte.addEventListener("pointerdown", frapperMarmotte);
    // Support clavier (Entrée / Espace) sans doubler le pointerdown
    marmotte.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        frapperMarmotte(e);
      }
    });

    majHud();
    placerMarmotte();

    timerJeu = setInterval(() => {
      tempsRestant -= 1;
      if (tempsRestant > 0 && tempsRestant <= 5) {
        sonTick();
      }
      majHud();
      if (tempsRestant <= 0) {
        terminerPartie();
      }
    }, 1000);
  }

  // Sélection de vitesse
  diffButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      modeActuel = btn.dataset.mode || "classique";
      diffButtons.forEach((b) => {
        const actif = b === btn;
        b.classList.toggle("active", actif);
        b.setAttribute("aria-pressed", String(actif));
      });
    });
  });

  // Bouton son
  if (soundToggle) {
    soundToggle.addEventListener("click", () => {
      sonActif = !sonActif;
      sauverPreferenceSon(sonActif);
      majBoutonSon();
      if (sonActif) jouerTon(520, 740, 0.08, "sine", 0.1, 0);
    });
  }

  // Boutons d'action
  btnDemarrer.addEventListener("click", demarrerJeu);
  btnRejouer.addEventListener("click", demarrerJeu);

  if (btnChangerMode) {
    btnChangerMode.addEventListener("click", () => {
      gameoverOverlay.hidden = true;
      startOverlay.hidden = false;
      btnDemarrer.focus();
    });
  }

  if (btnPartager) {
    btnPartager.addEventListener("click", () => {
      if (typeof partagerScore === "function") {
        partagerScore({
          nomJeu: "Tape la marmotte",
          score,
          unite: score > 1 ? "points" : "point",
          bouton: btnPartager
        });
      }
    });
  }

  // Raccourcis clavier (Espace pour démarrer/rejouer, M pour le son)
  document.addEventListener("keydown", (event) => {
    if (event.key.toLowerCase() === "m") {
      sonActif = !sonActif;
      sauverPreferenceSon(sonActif);
      majBoutonSon();
      return;
    }

    if (event.code === "Space" && !enCours && (!startOverlay.hidden || !gameoverOverlay.hidden)) {
      const tag = document.activeElement?.tagName;
      if (tag !== "BUTTON" && tag !== "A") {
        event.preventDefault();
        demarrerJeu();
      }
    }
  });

  // Initialisation affichage
  majBoutonSon();
  majHud();
})();
