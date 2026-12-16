const initialBoard = [
      2, 0, 0, 0, 0, -5, 0, -3, 0, 0, 0, 5,
      -5, 0, 0, 0, 3, 0, 5, 0, 0, 0, 0, -2
    ];

    let etat = 'presentation';
    let plateau = [...initialBoard];
    let barreBlanc = 0, barreNoir = 0;
    let sortisBlanc = 0, sortisNoir = 0;
    
    let desDisponibles = [];
    let deChoisiIndex = null;
    let selectedFrom = null;
    let possibleDestinations = [];
    let tour = 'joueur';
    let resultatPartie = '';
    let gameGeneration = 0;
    let aiStepTimeout = null;

    const boardEl = document.getElementById('board');
    const barWhiteEl = document.getElementById('barWhite');
    const barBlackEl = document.getElementById('barBlack');
    const bearWhiteStack = document.getElementById('bearWhiteStack');
    const bearBlackStack = document.getElementById('bearBlackStack');
    const bearWhiteBox = document.getElementById('bearWhiteBox');
    const logEl = document.getElementById('log');
    const turnBadge = document.getElementById('turnBadge');
    const stateText = document.getElementById('stateText');
    const selectionText = document.getElementById('selectionText');

    const startBtn = document.getElementById('startBtn');
    const rollBtn = document.getElementById('rollBtn');
    const restartBtn = document.getElementById('restartBtn');
    const cancelSelectionBtn = document.getElementById('cancelSelection');
    const endIfBlockedBtn = document.getElementById('endIfBlocked');
    const dicePoolEl = document.getElementById('dicePool');
    const matchEndScreen = document.getElementById('match-end-screen');
    const matchEndTitle = document.getElementById('match-end-title');
    const matchEndResult = document.getElementById('match-end-result');
    const playAgainBtn = document.getElementById('play-again-btn');
    const shareScoreBtn = document.getElementById('share-score-button');

    function nombreHasard(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

    function log(message, who = 'Jeu') {
      const entry = document.createElement('div');
      entry.className = 'entry';
      entry.innerHTML = `<small>${who}</small>${message}`;
      logEl.prepend(entry);
    }

    function resetGame() {
      gameGeneration++;
      if (aiStepTimeout !== null) {
        clearTimeout(aiStepTimeout);
        aiStepTimeout = null;
      }
      etat = 'presentation';
      resultatPartie = '';
      plateau = [...initialBoard];
      barreBlanc = 0; barreNoir = 0; sortisBlanc = 0; sortisNoir = 0;
      desDisponibles = []; deChoisiIndex = null; selectedFrom = null; possibleDestinations = [];
      tour = 'joueur';
      logEl.innerHTML = '';
      log('Cliquez sur <strong>Commencer</strong>.');
      buildBoard();
      updateUI();
      matchEndScreen.hidden = true;
    }

    function createPoint(index) {
      const point = document.createElement('div');
      const isTop = index >= 12;
      point.className = `point ${isTop ? 'top' : 'bottom'} ${(isTop ? index - 12 : 11 - index) % 2 === 1 ? 'alt' : ''}`;
      point.dataset.index = index;
      point.style.gridRow = isTop ? '1' : '3';
      point.style.gridColumn = isTop ? String(24 - index) : String(12 - index);

      const num = document.createElement('div');
      num.className = 'num';
      num.textContent = index + 1;
      point.appendChild(num);

      const stack = document.createElement('div');
      stack.className = 'stack';
      point.appendChild(stack);

      point.addEventListener('click', () => handlePointClick(index));
      return point;
    }

    function buildBoard() {
      Array.from(boardEl.querySelectorAll('.point')).forEach(el => el.remove());
      for (let i = 12; i < 24; i++) boardEl.appendChild(createPoint(i));
      for (let i = 11; i >= 0; i--) boardEl.appendChild(createPoint(i));
    }

    function stackCheckers(stackEl, count, color) {
      stackEl.innerHTML = '';
      if (count === 0) return;
      const maxVisible = 5;
      const visible = Math.min(count, maxVisible);
      for (let i = 0; i < visible; i++) {
        const c = document.createElement('div');
        c.className = `checker ${color}`;
        if (i === visible - 1 && count > maxVisible) c.textContent = count;
        stackEl.appendChild(c);
      }
    }

    function renderBoard() {
      document.querySelectorAll('.point').forEach(point => {
        point.classList.remove('selected', 'possible');
        const index = Number(point.dataset.index);
        const stack = point.querySelector('.stack');
        const val = plateau[index];
        if (val > 0) stackCheckers(stack, val, 'white');
        else if (val < 0) stackCheckers(stack, Math.abs(val), 'black');
        else stack.innerHTML = '';

        if (selectedFrom === index) point.classList.add('selected');
        if (possibleDestinations.includes(index)) point.classList.add('possible');
      });

      stackCheckers(barWhiteEl, barreBlanc, 'white');
      stackCheckers(barBlackEl, barreNoir, 'black');
      stackCheckers(bearWhiteStack, sortisBlanc, 'white');
      stackCheckers(bearBlackStack, sortisNoir, 'black');

      bearWhiteBox.classList.toggle('active', possibleDestinations.includes(24));
    }

    function updateDiceUI() {
      dicePoolEl.innerHTML = '';
      if (desDisponibles.length === 0) {
        dicePoolEl.innerHTML = '<span class="subtle">Aucun dé</span>';
        return;
      }
      desDisponibles.forEach((val, idx) => {
        const token = document.createElement('div');
        token.className = `die-token ${tour === 'ia' ? 'ia-die' : ''} ${deChoisiIndex === idx ? 'selected' : ''}`;
        token.textContent = val;
        if (tour === 'joueur' && etat === 'jouer') {
          token.addEventListener('click', (e) => { e.stopPropagation(); selectDie(idx); });
        }
        dicePoolEl.appendChild(token);
      });
    }

    function updateUI() {
      renderBoard();
      updateDiceUI();
      stateText.textContent = etat;
      turnBadge.textContent = tour === 'joueur' ? 'Tour du Joueur (Blancs)' : "Tour de l'IA (Noirs)";
      selectionText.textContent = deChoisiIndex !== null ? `Dé [${desDisponibles[deChoisiIndex]}] actif` : 'Aucune';

      startBtn.disabled = (etat !== 'presentation');
      rollBtn.disabled = !(etat === 'jouer' && desDisponibles.length === 0 && tour === 'joueur');
      cancelSelectionBtn.disabled = !(tour === 'joueur' && deChoisiIndex !== null);
      endIfBlockedBtn.disabled = !(etat === 'jouer' && tour === 'joueur' && desDisponibles.length > 0);
      if (etat === 'termine') {
        matchEndTitle.textContent = resultatPartie;
        matchEndResult.textContent = `Sorties : Blancs ${sortisBlanc}/15 · Noirs ${sortisNoir}/15`;
        matchEndScreen.hidden = false;
      } else {
        matchEndScreen.hidden = true;
      }
    }

    function startGame() {
      etat = 'jouer'; tour = 'joueur';
      log('Partie lancée. Brassez vos dés !');
      updateUI();
    }

    function rollDice() {
      if (desDisponibles.length > 0 || tour !== 'joueur') return;
      const d1 = nombreHasard(1, 6), d2 = nombreHasard(1, 6);
      if (d1 === d2) {
        desDisponibles = [d1, d1, d1, d1];
        log(`DOUBLE ! Vous obtenez 4 coups de <strong>${d1}</strong> !`, 'Joueur');
      } else {
        desDisponibles = [d1, d2];
        log(`Dés lancés : <strong>${d1}</strong> et <strong>${d2}</strong>.`, 'Joueur');
      }
      cancelSelection();
      autoPassIfBlocked();
    }

    function selectDie(idx) {
      if (tour !== 'joueur' || etat !== 'jouer') return;
      deChoisiIndex = idx; selectedFrom = null; possibleDestinations = [];
      const val = desDisponibles[idx];

      if (barreBlanc > 0) {
        if (plateau[val - 1] >= -1) {
          possibleDestinations = [val - 1];
          log(`Pion à la barre ! Destination forcée : case ${val}.`, 'Jeu');
        } else {
          log(`Case d'entrée ${val} bloquée par l'adversaire.`, 'Jeu');
        }
      }
      updateUI();
    }

    function cancelSelection() { deChoisiIndex = null; selectedFrom = null; possibleDestinations = []; updateUI(); }

    function canBearOff(color) {
      if (color === 'white') {
        if (barreBlanc > 0) return false;
        for (let i = 0; i < 18; i++) if (plateau[i] > 0) return false;
        return true;
      } else {
        if (barreNoir > 0) return false;
        for (let i = 6; i < 24; i++) if (plateau[i] < 0) return false;
        return true;
      }
    }

    function computePossibleDestinations(from) {
      possibleDestinations = [];
      if (deChoisiIndex === null) return;
      const val = desDisponibles[deChoisiIndex];
      const to = from + val;

      if (to < 24) {
        if (plateau[to] >= -1) possibleDestinations.push(to);
      } else if (canBearOff('white')) {
        if (to === 24) possibleDestinations.push(24);
        else {
          let hasPionBehind = false;
          for (let i = 18; i < from; i++) if (plateau[i] > 0) { hasPionBehind = true; break; }
          if (!hasPionBehind) possibleDestinations.push(24);
        }
      }
    }

    function handlePointClick(index) {
      if (etat !== 'jouer' || tour !== 'joueur' || deChoisiIndex === null) return;

      if (barreBlanc > 0) {
        if (possibleDestinations.includes(index)) executeMove(-1, index);
        return;
      }

      if (selectedFrom === null) {
        if (plateau[index] <= 0) return;
        selectedFrom = index;
        computePossibleDestinations(index);
        updateUI();
      } else {
        if (possibleDestinations.includes(index)) executeMove(selectedFrom, index);
        else if (plateau[index] > 0) { selectedFrom = index; computePossibleDestinations(index); updateUI(); }
      }
    }

    bearWhiteBox.addEventListener('click', () => {
      if (selectedFrom !== null && possibleDestinations.includes(24)) executeMove(selectedFrom, 24);
    });

    function executeMove(from, to) {
      desDisponibles.splice(deChoisiIndex, 1);
      deChoisiIndex = null;

      if (from === -1) barreBlanc--;
      else plateau[from]--;

      if (to === 24) { sortisBlanc++; log(`Vous sortez un pion (${sortisBlanc}/15).`, 'Joueur'); }
      else {
        if (plateau[to] === -1) { plateau[to] = 1; barreNoir++; log(`Pion adverse capturé en case ${to+1} !`, 'Joueur'); }
        else plateau[to]++;
        log(`Déplacement de ${from===-1?'Barre':from+1} à ${to+1}.`, 'Joueur');
      }

      selectedFrom = null; possibleDestinations = [];
      if (checkWin()) return;

      if (desDisponibles.length === 0) passTurnToIA();
      else { updateUI(); autoPassIfBlocked(); }
    }

    function checkWin() {
      if (sortisBlanc === 15) { etat = 'termine'; resultatPartie = 'Victoire ! Vous gagnez.'; log('🎉 Victoire ! Vous gagnez !', 'Jeu'); updateUI(); return true; }
      if (sortisNoir === 15) { etat = 'termine'; resultatPartie = 'Défaite : l’IA gagne.'; log('😢 Défaite ! L\'IA gagne.', 'Jeu'); updateUI(); return true; }
      return false;
    }

    function passTurnToIA() {
      if (etat !== 'jouer') return;
      tour = 'ia'; cancelSelection(); updateUI();
      const generation = gameGeneration;
      programmerEtapeIA(() => runAITurn(generation), 800, generation);
    }

    function programmerEtapeIA(callback, delai, generation) {
      if (aiStepTimeout !== null) clearTimeout(aiStepTimeout);
      aiStepTimeout = setTimeout(() => {
        aiStepTimeout = null;
        if (generation !== gameGeneration) return;
        callback();
      }, delai);
    }

    function autoPassIfBlocked() {
      if (desDisponibles.length === 0 || tour !== 'joueur') return;
      let moveOk = false;
      const uniques = [...new Set(desDisponibles)];

      for (let val of uniques) {
        if (barreBlanc > 0) {
          if (plateau[val - 1] >= -1) { moveOk = true; break; }
        } else {
          for (let i = 0; i < 24; i++) {
            if (plateau[i] > 0) {
              const to = i + val;
              if (to < 24 && plateau[to] >= -1) { moveOk = true; break; }
              if (to >= 24 && canBearOff('white')) {
                if (to === 24) { moveOk = true; break; }
                let behind = false;
                for (let k = 18; k < i; k++) if (plateau[k] > 0) behind = true;
                if (!behind) { moveOk = true; break; }
              }
            }
          }
        }
        if (moveOk) break;
      }

      if (!moveOk) {
        log("Aucun coup légal possible. Votre tour passe automatiquement.", "Jeu");
        desDisponibles = [];
        const generation = gameGeneration;
        programmerEtapeIA(passTurnToIA, 1500, generation);
      }
    }

    endIfBlockedBtn.addEventListener('click', () => { desDisponibles = []; passTurnToIA(); });

    function runAITurn(generation = gameGeneration) {
      if (generation !== gameGeneration || etat !== 'jouer' || tour !== 'ia') return;
      const d1 = nombreHasard(1, 6), d2 = nombreHasard(1, 6);
      desDisponibles = (d1 === d2) ? [d1, d1, d1, d1] : [d1, d2];
      log(`L'IA lance les dés et obtient : ${desDisponibles.join(', ')}.`, 'IA');
      updateUI();

      function step() {
        if (generation !== gameGeneration || etat !== 'jouer' || tour !== 'ia') return;
        if (desDisponibles.length === 0 || etat === 'termine') { tour = 'joueur'; updateUI(); return; }
        const val = desDisponibles[0];
        let moved = false;

        if (barreNoir > 0) {
          const to = 24 - val;
          if (plateau[to] <= 1) {
            barreNoir--;
            if (plateau[to] === 1) { plateau[to] = -1; barreBlanc++; }
            else plateau[to]--;
            log(`L'IA sort de la barre vers la case ${to+1}.`, 'IA');
            moved = true;
          }
        } else {
          for (let i = 23; i >= 0; i--) {
            if (plateau[i] < 0) {
              const to = i - val;
              if (to >= 0) {
                if (plateau[to] <= 1) {
                  plateau[i]++;
                  if (plateau[to] === 1) { plateau[to] = -1; barreBlanc++; }
                  else plateau[to]--;
                  log(`L'IA déplace de ${i+1} vers ${to+1}.`, 'IA');
                  moved = true; break;
                }
              } else if (canBearOff('black')) {
                if (i === val - 1) { plateau[i]++; sortisNoir++; moved = true; break; }
                else {
                  let behind = false;
                  for (let k = 5; k > i; k--) if (plateau[k] < 0) behind = true;
                  if (!behind) { plateau[i]++; sortisNoir++; moved = true; break; }
                }
              }
            }
          }
        }

        desDisponibles.shift();
        if (!moved) log(`L'IA ne peut jouer le dé [${val}].`, 'IA');
        if (checkWin()) return;
        updateUI();
        programmerEtapeIA(step, 800, generation);
      }
      programmerEtapeIA(step, 800, generation);
    }

    startBtn.addEventListener('click', startGame);
    rollBtn.addEventListener('click', rollDice);
    restartBtn.addEventListener('click', resetGame);
    cancelSelectionBtn.addEventListener('click', cancelSelection);
    if (shareScoreBtn) {
      shareScoreBtn.addEventListener('click', function () {
        partagerScore({
          nomJeu: 'Backgammon',
          score: `${resultatPartie} · Blancs ${sortisBlanc}/15, Noirs ${sortisNoir}/15`,
          unite: '',
          bouton: this
        });
      });
    }
    playAgainBtn.addEventListener('click', () => { resetGame(); startGame(); });

    buildBoard();
    resetGame();