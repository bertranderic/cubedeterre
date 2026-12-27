(() => {
  // URL HTTPS de ton script PHP sur ton serveur distant (ne jamais mettre d'identifiants MySQL ici)
  const API_SCORES_URL = "https://cubedeterre.com/server/api-scores.php";

  const DUREE_PARTIE = 30;
  const CHANCE_CAROTTE = 0.14;
  const MODES = {
    cool: { label: "Cool", delaiBase: 1150, delaiMin: 780 },
    classique: { label: "Classique", delaiBase: 980, delaiMin: 600 },
    turbo: { label: "Turbo", delaiBase: 760, delaiMin: 430 }
  };

  const IMAGE_HERBE = "assets/images/herbe.png";
  const IMAGE_TROU = "assets/images/trousmarmote.png";
  const IMAGE_MAIN = "assets/images/main.png";
  const IMAGE_MAIN_TAPER = "assets/images/maintaper.png";
  const IMAGE_MARMOTTE = "assets/images/marmotedetourer.png";
  const IMAGE_CAROTTE = "assets/images/marmotecarotte.png";

  // Préchargement de toutes les images pour un affichage instantané dans l'iframe itch.io
  [IMAGE_HERBE, IMAGE_TROU, IMAGE_MAIN, IMAGE_MAIN_TAPER, IMAGE_MARMOTTE, IMAGE_CAROTTE].forEach((src) => {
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
  const leaderboardBox = document.getElementById("leaderboard-box");
  const leaderboardList = document.getElementById("leaderboard-list");
  const gameoverLeaderboard = document.getElementById("gameover-leaderboard");
  const gameoverLeaderboardList = document.getElementById("gameover-leaderboard-list");
  const saveScoreForm = document.getElementById("save-score-form");
  const playerPseudoInput = document.getElementById("player-pseudo");
  const btnEnregistrerScore = document.getElementById("btn-enregistrer-score");
  const saveScoreStatus = document.getElementById("save-score-status");
  const diffButtons = Array.from(document.querySelectorAll(".diff-btn"));
  const soundToggle = document.getElementById("sound-toggle");
  const soundIcon = document.getElementById("sound-icon");
  const soundLabel = document.getElementById("sound-label");
  const fullscreenToggle = document.getElementById("fullscreen-toggle");
  const fullscreenIcon = document.getElementById("fullscreen-icon");
  const fullscreenLabel = document.getElementById("fullscreen-label");
  const curseurMain = document.getElementById("curseur-main");

  // État du jeu
  let modeActuel = "classique";
  let enCours = false;
  let enPauseOnglet = false;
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
  let timerPartage = null;
  let scoreEnregistreSurPartie = false;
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
      localStorage.setItem("high-score", String(val)); // deuxieme item pour itch.io
    } catch {
      // Stockage local indisponible (ex: iframe sandboxée ou navigation privée)
    }
  }

  function lirePreferenceSon() {
    try {
      return localStorage.getItem("tapemarmotte-sound") !== "off";
    } catch {
      return true;
    }
  }

  function lirePseudoSauve() {
    try {
      return localStorage.getItem("tapemarmotte-pseudo") || "";
    } catch {
      return "";
    }
  }

  function sauverPseudo(pseudo) {
    try {
      localStorage.setItem("tapemarmotte-pseudo", pseudo);
    } catch {
      // Stockage local indisponible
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
    try {
      const AudioContextClass = window.AudioContext;
      if (!AudioContextClass) return null;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch {
      return null;
    }
  }

  function jouerTon(freqDebut, freqFin, duree, type = "sine", volume = 0.14, delai = 0) {
    const ctx = assurerAudio();
    if (!ctx) return;
    try {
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
    } catch {
      // Ignore les erreurs audio transitoires en iframe
    }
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

  // Plein écran (affiché seulement si autorisé par le navigateur / l'iframe itch.io)
  const pleinEcranDispo = Boolean(document.fullscreenEnabled && document.documentElement.requestFullscreen);

  function majBoutonPleinEcran() {
    if (!fullscreenToggle || !pleinEcranDispo) return;
    const actif = Boolean(document.fullscreenElement);
    fullscreenToggle.setAttribute("aria-pressed", String(actif));
    if (fullscreenIcon) fullscreenIcon.textContent = actif ? "✕" : "⛶";
    if (fullscreenLabel) fullscreenLabel.textContent = actif ? "Quitter" : "Plein écran";
  }

  function basculerPleinEcran() {
    if (!pleinEcranDispo) return;
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch {
      // Bloqué par l'iframe
    }
  }

  if (fullscreenToggle && pleinEcranDispo) {
    fullscreenToggle.hidden = false;
    fullscreenToggle.addEventListener("click", basculerPleinEcran);
    document.addEventListener("fullscreenchange", majBoutonPleinEcran);
    majBoutonPleinEcran();
  }

  // Curseur main (uniquement souris desktop dans l'arène pendant la partie)
  const estPointeurFin = window.matchMedia("(pointer: fine)").matches;

  function cacherCurseurMain() {
    if (!curseurMain) return;
    curseurMain.classList.remove("visible");
    document.body.classList.remove("curseur-perso-actif");
  }

  function positionnerCurseurMain(event) {
    if (!curseurMain || !enCours || event.pointerType !== "mouse") return;
    curseurMain.style.left = `${event.clientX}px`;
    curseurMain.style.top = `${event.clientY}px`;
    curseurMain.classList.add("visible");
    document.body.classList.add("curseur-perso-actif");
  }

  if (curseurMain && estPointeurFin) {
    arena.addEventListener("pointerenter", positionnerCurseurMain);
    arena.addEventListener("pointermove", positionnerCurseurMain);
    arena.addEventListener("pointerleave", cacherCurseurMain);
    arena.addEventListener("pointerdown", (event) => {
      if (!enCours || event.pointerType !== "mouse") return;
      positionnerCurseurMain(event);
      taperMain();
      jouerTon(160, 85, 0.05, "sine", 0.06, 0);
    });
  }

  // Empêche le menu contextuel et le glisser-déposer parasiter dans l'arène
  arena.addEventListener("contextmenu", (event) => event.preventDefault());
  arena.addEventListener("dragstart", (event) => event.preventDefault());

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
    const arenaRect = arena.getBoundingClientRect();
    const clone = document.createElement("div");
    clone.className = "marmotte-frappee";
    clone.style.left = `${rect.left - arenaRect.left}px`;
    clone.style.top = `${rect.top - arenaRect.top}px`;
    clone.style.width = `${rect.width}px`;
    clone.style.height = `${rect.height}px`;
    clone.style.backgroundImage = marmotte.style.backgroundImage;

    fxLayer.appendChild(clone);
    clone.addEventListener("animationend", () => clone.remove(), { once: true });
  }

  function programmerProchaineMarmotte() {
    clearTimeout(timerMarmotte);
    if (!enCours || enPauseOnglet) return;
    timerMarmotte = setTimeout(() => {
      if (!enCours || enPauseOnglet) return;
      // Si la marmotte précédente n'a pas été frappée, la série retombe à 0
      if (!marmotteFrappeeSurTour && combo > 0) {
        combo = 0;
        majHud();
      }
      placerMarmotte();
    }, calculerDelaiApparition());
  }

  function lancerHorlogeJeu() {
    clearInterval(timerJeu);
    timerJeu = setInterval(() => {
      if (!enCours || enPauseOnglet) return;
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
      positionnerCurseurMain(event);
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

  function formaterDateRecord(dateSql) {
    if (!dateSql) return "";
    const parsed = new Date(String(dateSql).replace(" ", "T"));
    if (Number.isNaN(parsed.getTime())) return String(dateSql).slice(0, 10);
    return parsed.toLocaleDateString("fr-CA", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    });
  }

  function remplirListeTopScores(listeEl, containerEl, topScores) {
    if (!listeEl || !containerEl) return;
    listeEl.innerHTML = "";
    const podium = Array.isArray(topScores) ? topScores.slice(0, 3) : [];
    if (podium.length === 0) {
      containerEl.hidden = true;
      return;
    }

    const medailles = ["🥇", "🥈", "🥉"];
    podium.forEach((entry, idx) => {
      if (!entry || !entry.pseudo || typeof entry.score !== "number") return;
      const li = document.createElement("li");
      li.className = `leaderboard-item rank-${idx + 1}`;

      const topRow = document.createElement("div");
      topRow.className = "lb-top-row";

      const medal = document.createElement("span");
      medal.className = "lb-medal";
      medal.setAttribute("aria-hidden", "true");
      medal.textContent = medailles[idx] || `#${idx + 1}`;

      const pseudoSpan = document.createElement("span");
      pseudoSpan.className = "lb-pseudo";
      pseudoSpan.textContent = entry.pseudo;
      pseudoSpan.title = entry.pseudo;

      topRow.appendChild(medal);
      topRow.appendChild(pseudoSpan);

      const meta = document.createElement("div");
      meta.className = "lb-meta-row";

      const scoreSpan = document.createElement("span");
      scoreSpan.className = "lb-meta";
      scoreSpan.textContent = `${entry.score} ${entry.score > 1 ? "pts" : "pt"}`;

      const modeKey = typeof entry.mode === "string" && MODES[entry.mode] ? entry.mode : "classique";
      const modeSpan = document.createElement("span");
      modeSpan.className = `lb-mode mode-${modeKey}`;
      modeSpan.textContent = MODES[modeKey].label;

      meta.appendChild(scoreSpan);
      meta.appendChild(modeSpan);

      li.appendChild(topRow);
      li.appendChild(meta);

      const dateTexte = formaterDateRecord(entry.date);
      if (dateTexte) {
        const dateSpan = document.createElement("span");
        dateSpan.className = "lb-date";
        dateSpan.textContent = dateTexte;
        li.appendChild(dateSpan);
      }

      listeEl.appendChild(li);
    });

    containerEl.hidden = listeEl.children.length === 0;
  }

  function afficherTopScores(topScores) {
    remplirListeTopScores(leaderboardList, leaderboardBox, topScores);
    remplirListeTopScores(gameoverLeaderboardList, gameoverLeaderboard, topScores);
  }

  function extraireTopScores(data) {
    if (data && Array.isArray(data.top)) return data.top;
    if (data && data.record) return [data.record];
    return [];
  }

  async function chargerRecordMondial() {
    if (!API_SCORES_URL || (!leaderboardBox && !gameoverLeaderboard)) return;
    try {
      const res = await fetch(API_SCORES_URL, { method: "GET", cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.ok) {
        afficherTopScores(extraireTopScores(data));
      }
    } catch {
      // Serveur distant injoignable ou hors ligne : le jeu reste 100 % jouable
    }
  }

  function afficherStatutEnregistrement(message, estErreur = false) {
    if (!saveScoreStatus) return;
    saveScoreStatus.textContent = message;
    saveScoreStatus.classList.toggle("error", estErreur);
    saveScoreStatus.hidden = !message;
  }

  async function soumettreScoreDistant(event) {
    event.preventDefault();
    if (!API_SCORES_URL || !playerPseudoInput || !btnEnregistrerScore || scoreEnregistreSurPartie) return;

    const pseudo = playerPseudoInput.value.trim();
    if (pseudo.length < 2 || pseudo.length > 20) {
      afficherStatutEnregistrement("Entre un pseudo de 2 à 20 caractères.", true);
      playerPseudoInput.focus();
      return;
    }

    sauverPseudo(pseudo);
    btnEnregistrerScore.disabled = true;
    btnEnregistrerScore.textContent = "Envoi...";
    afficherStatutEnregistrement("");

    try {
      const res = await fetch(API_SCORES_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pseudo, score, mode: modeActuel })
      });
      const data = await res.json().catch(() => null);

      if (!res.ok || !data || !data.ok) {
        throw new Error(data?.error || "Envoi refusé par le serveur.");
      }

      scoreEnregistreSurPartie = true;
      const top = extraireTopScores(data);
      if (top.length > 0) {
        afficherTopScores(top);
      }
      if (saveScoreForm) saveScoreForm.hidden = true;
      const rangPodium = top.findIndex((entry) => entry && entry.pseudo === pseudo);
      const medailles = ["🥇", "🥈", "🥉"];
      afficherStatutEnregistrement(
        rangPodium >= 0
          ? `${medailles[rangPodium]} Score enregistré ! Tu es #${rangPodium + 1} du Top 3 mondial !`
          : `✓ Meilleur score enregistré pour ${pseudo} !`
      );
    } catch (err) {
      btnEnregistrerScore.disabled = false;
      btnEnregistrerScore.textContent = "Enregistrer";
      afficherStatutEnregistrement(
        err instanceof Error && err.message ? err.message : "Serveur injoignable pour le moment.",
        true
      );
    }
  }

  function terminerPartie() {
    enCours = false;
    enPauseOnglet = false;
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

    if (btnPartager) {
      clearTimeout(timerPartage);
      btnPartager.textContent = "Défier un ami";
    }

    scoreEnregistreSurPartie = false;
    afficherStatutEnregistrement("");
    if (saveScoreForm && btnEnregistrerScore && playerPseudoInput) {
      const peutEnregistrer = Boolean(API_SCORES_URL) && score > 0;
      saveScoreForm.hidden = !peutEnregistrer;
      btnEnregistrerScore.disabled = false;
      btnEnregistrerScore.textContent = "Enregistrer";
      if (!playerPseudoInput.value) {
        playerPseudoInput.value = lirePseudoSauve();
      }
    }

    gameoverOverlay.hidden = false;
    if (saveScoreForm && !saveScoreForm.hidden && playerPseudoInput && !playerPseudoInput.value) {
      playerPseudoInput.focus();
    } else {
      btnRejouer.focus();
    }
  }

  function demarrerJeu() {
    assurerAudio();

    clearInterval(timerJeu);
    clearTimeout(timerMarmotte);
    marmotte?.remove();
    fxLayer.innerHTML = "";

    enCours = true;
    enPauseOnglet = false;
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
    lancerHorlogeJeu();
  }

  // Partage autonome (fonctionne 100 % hors ligne / dans l'iframe itch.io)
  function copierTexteFallback(texte) {
    const zone = document.createElement("textarea");
    zone.value = texte;
    zone.setAttribute("readonly", "");
    zone.style.position = "fixed";
    zone.style.opacity = "0";
    zone.style.pointerEvents = "none";
    document.body.appendChild(zone);
    zone.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    zone.remove();
    return ok;
  }

  async function partagerScoreAutonome() {
    const unite = score > 1 ? "points" : "point";
    const modeLabel = MODES[modeActuel]?.label || "Classique";
    const texte = `🐹 J'ai marqué ${score} ${unite} à Tape la marmotte (mode ${modeLabel}, meilleure série ×${bestCombo}) ! Peux-tu battre mon score ?`;

    if (typeof window.partagerScore === "function") {
      window.partagerScore({
        nomJeu: "Tape la marmotte",
        score,
        unite,
        bouton: btnPartager
      });
      return;
    }

    let partageReussi = false;

    if (!estPointeurFin && navigator.share) {
      try {
        await navigator.share({ title: "Tape la marmotte", text: texte });
        partageReussi = true;
      } catch {
        // Utilisateur a annulé ou partage bloqué par l'iframe -> fallback copie
      }
    }

    if (!partageReussi) {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(texte);
          partageReussi = true;
        } else {
          partageReussi = copierTexteFallback(texte);
        }
      } catch {
        partageReussi = copierTexteFallback(texte);
      }
    }

    if (btnPartager) {
      clearTimeout(timerPartage);
      btnPartager.textContent = partageReussi ? "Score copié ! ✓" : `Score : ${score} pts`;
      timerPartage = setTimeout(() => {
        btnPartager.textContent = "Défier un ami";
      }, 2200);
    }
  }

  // Gestion propre de la perte de focus / changement d'onglet dans l'iframe itch.io
  window.addEventListener("blur", cacherCurseurMain);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cacherCurseurMain();
      if (enCours) {
        enPauseOnglet = true;
        clearInterval(timerJeu);
        clearTimeout(timerMarmotte);
      }
    } else if (enCours && enPauseOnglet) {
      enPauseOnglet = false;
      lancerHorlogeJeu();
      programmerProchaineMarmotte();
    }
  });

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
    btnPartager.addEventListener("click", partagerScoreAutonome);
  }

  if (saveScoreForm) {
    saveScoreForm.addEventListener("submit", soumettreScoreDistant);
  }

  // Raccourcis clavier (Espace pour démarrer/rejouer, M pour le son, F pour plein écran)
  document.addEventListener("keydown", (event) => {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    const key = event.key.toLowerCase();

    if (key === "m") {
      sonActif = !sonActif;
      sauverPreferenceSon(sonActif);
      majBoutonSon();
      return;
    }

    if (key === "f" && pleinEcranDispo && !event.ctrlKey && !event.metaKey && !event.altKey) {
      basculerPleinEcran();
      return;
    }

    if (event.code === "Space") {
      if (tag !== "BUTTON" && tag !== "A") {
        event.preventDefault();
        if (!enCours && (!startOverlay.hidden || !gameoverOverlay.hidden)) {
          demarrerJeu();
        }
      }
    }
  });

  // Initialisation affichage
  majBoutonSon();
  majHud();
  chargerRecordMondial();
})();
