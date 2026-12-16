// Configuration des categories de score disponibles dans la grille (adaptees pour 5 des).
const CATEGORIES = [
	{
		key: "ones",
		label: "As",
		score: (dice) => sumFace(dice, 1),
		desc: "Somme des des qui montrent 1",
	},
	{
		key: "twos",
		label: "Deux",
		score: (dice) => sumFace(dice, 2),
		desc: "Somme des des qui montrent 2",
	},
	{
		key: "threes",
		label: "Trois",
		score: (dice) => sumFace(dice, 3),
		desc: "Somme des des qui montrent 3",
	},
	{
		key: "fours",
		label: "Quatre",
		score: (dice) => sumFace(dice, 4),
		desc: "Somme des des qui montrent 4",
	},
	{
		key: "fives",
		label: "Cinq",
		score: (dice) => sumFace(dice, 5),
		desc: "Somme des des qui montrent 5",
	},
	{
		key: "sixes",
		label: "Six",
		score: (dice) => sumFace(dice, 6),
		desc: "Somme des des qui montrent 6",
	},
	{
		key: "brelan",
		label: "Brelan",
		score: (dice) => (hasOfAKind(dice, 3) ? sumDice(dice) : 0),
		desc: "Si 3 des identiques : somme de tous les des, sinon 0",
	},
	{
		key: "carre",
		label: "Carre",
		score: (dice) => (hasOfAKind(dice, 4) ? sumDice(dice) : 0),
		desc: "Si 4 des identiques : somme de tous les des, sinon 0",
	},
	{
		key: "full",
		label: "Main pleine (Full)",
		score: (dice) => (isFullHouse(dice) ? 25 : 0),
		desc: "Si 3 identiques + 2 identiques : 25, sinon 0",
	},
	{
		key: "petiteSuite",
		label: "Petite suite",
		score: (dice) => (isSmallStraight(dice) ? 30 : 0),
		desc: "Si 4 des consecutifs : 30, sinon 0",
	},
	{
		key: "grandeSuite",
		label: "Grande suite",
		score: (dice) => (isLargeStraight(dice) ? 40 : 0),
		desc: "Si 5 des consecutifs : 40, sinon 0",
	},
	{
		key: "yum",
		label: "Yum",
		score: (dice) => (hasOfAKind(dice, 5) ? 50 : 0),
		desc: "Si 5 des identiques : 50, sinon 0",
	},
	{
		key: "chance",
		label: "Chance",
		score: (dice) => sumDice(dice),
		desc: "Somme des 5 des",
	},
];

// Categories de la section "nombres" utilisees pour le sous-total et le bonus.
const UPPER_KEYS = ["ones", "twos", "threes", "fours", "fives", "sixes"];
const BONUS_THRESHOLD = 63; // Standard pour 5 des (3 de chaque chiffre)
const BONUS_POINTS = 35;

// Etat global de la partie (1 joueur, 5 des).
const state = {
	rollCount: 0,
	dice: [1, 1, 1, 1, 1],
	locked: [false, false, false, false, false],
	hasRolledThisTurn: false,
	player: createPlayer("Joueur 1"),
	isGameOver: false,
};

// References des elements DOM utilises pour l'interface.
const dom = {
	turnInfo: document.getElementById("turnInfo"),
	hint: document.getElementById("hint"),
	rollBtn: document.getElementById("rollBtn"),
	newGameBtn: document.getElementById("newGameBtn"),
	scoreBody: document.getElementById("scoreBody"),
	dieEls: [
		document.getElementById("die0"),
		document.getElementById("die1"),
		document.getElementById("die2"),
		document.getElementById("die3"),
		document.getElementById("die4"),
	],
	p1Head: document.getElementById("p1Head"),
	endGamePanel: document.getElementById("endGamePanel"),
	finalScore: document.getElementById("finalScore"),
	playAgainBtn: document.getElementById("playAgainBtn"),
};

init();

function init() {
	buildScoreTable();

	dom.rollBtn.addEventListener("click", rollDice);
	dom.newGameBtn.addEventListener("click", resetGame);
	dom.playAgainBtn.addEventListener("click", resetGame);
	document.getElementById("share-score-button").addEventListener("click", function () {
		partagerScore({ nomJeu: "Yum 5 dés", score: getTotal(state.player), unite: "points", bouton: this });
	});
	dom.dieEls.forEach((dieEl, i) => {
		if (dieEl) {
			dieEl.addEventListener("click", () => toggleLock(i));
		}
	});

	// Raccourcis clavier: R lancer, 1 a 5 verrouiller, N nouvelle partie.
	window.addEventListener("keydown", onKeyDown);

	renderAll();
}

function createPlayer(name) {
	return {
		name,
		scores: Object.fromEntries(CATEGORIES.map((cat) => [cat.key, null])),
	};
}

function buildScoreTable() {
	// Cree les lignes avec une seule colonne de score.
	const rows = CATEGORIES.map((cat) => {
		return `
			<tr data-cat="${cat.key}">
				<td>
					<strong>${cat.label}</strong>
					<div class="hint">${cat.desc}</div>
				</td>
				<td class="score-cell"></td>
			</tr>
		`;
	});

	rows.push(`
		<tr class="subtotal-row">
			<td>Sous-total nombres (As a Six)</td>
			<td id="subUpper">0</td>
		</tr>
	`);

	rows.push(`
		<tr class="subtotal-row">
			<td>Bonus +${BONUS_POINTS} si sous-total >= ${BONUS_THRESHOLD}</td>
			<td id="bonus">0</td>
		</tr>
	`);

	rows.push(`
		<tr class="total-row">
			<td>Total</td>
			<td id="total">0</td>
		</tr>
	`);

	dom.scoreBody.innerHTML = rows.join("");
}

function renderAll() {
	renderHeads();
	renderTurnInfo();
	renderDice();
	renderScoreTable();
	renderButtons();
}

function renderHeads() {
	if (dom.p1Head) {
		dom.p1Head.textContent = state.player.name;
	}
}

function renderTurnInfo() {
	if (state.isGameOver) {
		const finalScore = getTotal(state.player);
		dom.turnInfo.textContent = `Partie terminee !`;
		dom.hint.textContent = `Score final : ${finalScore} points. Appuie sur Nouvelle partie pour rejouer.`;
		dom.finalScore.textContent = `${finalScore} points${getUpperSubtotal(state.player) >= BONUS_THRESHOLD ? ` · bonus de ${BONUS_POINTS} points inclus` : ""}`;
		dom.endGamePanel.hidden = false;
		return;
	}
	dom.endGamePanel.hidden = true;

	dom.turnInfo.textContent = `${state.player.name} - Lancer ${Math.min(state.rollCount + 1, 3)}/3`;

	if (!state.hasRolledThisTurn) {
		dom.hint.textContent = "Lance les des pour commencer le tour.";
	} else if (state.rollCount < 3) {
		dom.hint.textContent = "Tu peux verrouiller les des a garder (touches 1-5) puis relancer, ou choisir une categorie.";
	} else {
		dom.hint.textContent = "3 lancers atteints : choisis une categorie dans ta grille.";
	}
}

function renderDice() {
	state.dice.forEach((value, i) => {
		const die = dom.dieEls[i];
		if (!die) return;
		die.querySelector(".pip").textContent = value;
		die.querySelector(".lock-label").textContent = state.locked[i] ? "Verrouille" : "Libre";
		die.classList.toggle("locked", state.locked[i]);
	});
}

function renderScoreTable() {
	for (const cat of CATEGORIES) {
		const row = dom.scoreBody.querySelector(`tr[data-cat="${cat.key}"]`);
		const cell = row.querySelector(".score-cell");
		const saved = state.player.scores[cat.key];

		if (saved !== null) {
			cell.innerHTML = `<span class="score-fixed">${saved}</span>`;
			continue;
		}

		const preview = state.hasRolledThisTurn ? cat.score(state.dice) : "-";
		const disabled = state.isGameOver || !state.hasRolledThisTurn;

		const btn = document.createElement("button");
		btn.type = "button";
		btn.className = "score-btn";
		btn.disabled = disabled;
		btn.textContent = `Prendre (${preview})`;
		btn.addEventListener("click", () => chooseCategory(cat.key));

		cell.innerHTML = "";
		cell.appendChild(btn);
	}

	// Met a jour les totaux du joueur.
	const upper = getUpperSubtotal(state.player);
	const bonus = upper >= BONUS_THRESHOLD ? BONUS_POINTS : 0;
	const total = getTotal(state.player);

	const upperEl = document.getElementById("subUpper");
	const bonusEl = document.getElementById("bonus");
	const totalEl = document.getElementById("total");

	upperEl.textContent = String(upper);
	bonusEl.textContent = String(bonus);
	totalEl.textContent = String(total);

	bonusEl.classList.toggle("bonus-on", bonus > 0);
}

function renderButtons() {
	const canRoll = !state.isGameOver && state.rollCount < 3;
	dom.rollBtn.disabled = !canRoll;
}

function onKeyDown(e) {
	const key = e.key.toLowerCase();

	if (key === "r") {
		rollDice();
		return;
	}

	// Touches 1 a 5 pour verrouiller les 5 des
	if (["1", "2", "3", "4", "5"].includes(key)) {
		toggleLock(Number(key) - 1);
		return;
	}

	if (key === "n") {
		resetGame();
	}
}

function rollDice() {
	if (state.isGameOver || state.rollCount >= 3) return;

	for (let i = 0; i < state.dice.length; i += 1) {
		if (!state.locked[i]) {
			state.dice[i] = randomDie();
		}
	}

	state.rollCount += 1;
	state.hasRolledThisTurn = true;
	renderAll();
}

function toggleLock(dieIndex) {
	if (state.isGameOver || !state.hasRolledThisTurn || state.rollCount >= 3) return;
	state.locked[dieIndex] = !state.locked[dieIndex];
	renderDice();
}

function chooseCategory(categoryKey) {
	if (state.isGameOver || !state.hasRolledThisTurn) return;

	if (state.player.scores[categoryKey] !== null) return;

	const category = CATEGORIES.find((c) => c.key === categoryKey);
	state.player.scores[categoryKey] = category.score(state.dice);

	if (isBoardFilled(state.player)) {
		state.isGameOver = true;
		renderAll();
		return;
	}

	nextTurn();
}

function nextTurn() {
	// Reinitialise simplement les des pour le tour suivant du joueur unique.
	state.rollCount = 0;
	state.hasRolledThisTurn = false;
	state.locked = [false, false, false, false, false];
	state.dice = [1, 1, 1, 1, 1];
	renderAll();
}

function resetGame() {
	state.rollCount = 0;
	state.dice = [1, 1, 1, 1, 1];
	state.locked = [false, false, false, false, false];
	state.hasRolledThisTurn = false;
	state.player = createPlayer("Joueur 1");
	state.isGameOver = false;
	renderAll();
}

function getUpperSubtotal(player) {
	return UPPER_KEYS.reduce((acc, key) => acc + (player.scores[key] || 0), 0);
}

function getTotal(player) {
	const base = CATEGORIES.reduce((acc, c) => acc + (player.scores[c.key] || 0), 0);
	const bonus = getUpperSubtotal(player) >= BONUS_THRESHOLD ? BONUS_POINTS : 0;
	return base + bonus;
}

function isBoardFilled(player) {
	return CATEGORIES.every((cat) => player.scores[cat.key] !== null);
}

function randomDie() {
	return Math.floor(Math.random() * 6) + 1;
}

// --- Fonctions de calcul adaptees pour 5 des ---

function sumFace(dice, face) {
	return dice.filter((d) => d === face).reduce((a, b) => a + b, 0);
}

function sumDice(dice) {
	// Additionne la totalite des 5 des
	return dice.reduce((a, b) => a + b, 0);
}

function getCounts(dice) {
	const counts = {};
	for (const d of dice) {
		counts[d] = (counts[d] || 0) + 1;
	}
	return Object.values(counts);
}

function hasOfAKind(dice, n) {
	return getCounts(dice).some((count) => count >= n);
}

function isFullHouse(dice) {
	const counts = getCounts(dice);
	return counts.includes(3) && counts.includes(2);
}

function isSmallStraight(dice) {
	const unique = [...new Set(dice)].sort((a, b) => a - b).join("");
	return unique.includes("1234") || unique.includes("2345") || unique.includes("3456");
}

function isLargeStraight(dice) {
	const unique = [...new Set(dice)].sort((a, b) => a - b).join("");
	return unique === "12345" || unique === "23456";
}