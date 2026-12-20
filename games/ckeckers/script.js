const DraughtsPlayer = Object.freeze({
  LIGHT: 'light',
  DARK: 'dark',
});

const DraughtsStatus = Object.freeze({
  PLAYING: 'playing',
  LIGHT_WON: 'light_won',
  DARK_WON: 'dark_won',
  DRAW: 'draw',
});

const BOARD_SIZE = 8;
const MAX_NO_PROGRESS_PLIES = 80;
const AI_SEARCH_DEPTH = 4;
const AI_MOVE_DELAY_MS = 350;

const boardElement = document.getElementById('board');
const turnLabel = document.getElementById('turnLabel');
const moveLabel = document.getElementById('moveLabel');
const hintText = document.getElementById('hint');
const resetBtn = document.getElementById('resetBtn');

function isDarkSquare(index) {
  const row = Math.floor(index / BOARD_SIZE);
  const col = index % BOARD_SIZE;
  return (row + col) % 2 === 1;
}

function squareIndexToRowCol(index) {
  return { row: Math.floor(index / BOARD_SIZE), col: index % BOARD_SIZE };
}

function rowColToIndex(row, col) {
  return row * BOARD_SIZE + col;
}

function isInBounds(row, col) {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

function getOpponent(player) {
  return player === DraughtsPlayer.LIGHT ? DraughtsPlayer.DARK : DraughtsPlayer.LIGHT;
}

function getMoveRowDirections(piece) {
  if (piece.king) return [-1, 1];
  return piece.player === DraughtsPlayer.LIGHT ? [-1] : [1];
}

function getCaptureMovesForPiece(board, index) {
  const piece = board[index];
  if (!piece) return [];

  const { row, col } = squareIndexToRowCol(index);
  const opponent = getOpponent(piece.player);
  const moves = [];

  for (const dr of getMoveRowDirections(piece)) {
    for (const dc of [-1, 1]) {
      const midRow = row + dr;
      const midCol = col + dc;
      const toRow = row + dr * 2;
      const toCol = col + dc * 2;

      if (!isInBounds(toRow, toCol)) continue;

      const midIndex = rowColToIndex(midRow, midCol);
      const toIndex = rowColToIndex(toRow, toCol);
      const midPiece = board[midIndex];

      if (midPiece && midPiece.player === opponent && board[toIndex] === null) {
        moves.push({ from: index, to: toIndex, captured: midIndex });
      }
    }
  }

  return moves;
}

function getSimpleMovesForPiece(board, index) {
  const piece = board[index];
  if (!piece) return [];

  const { row, col } = squareIndexToRowCol(index);
  const moves = [];

  for (const dr of getMoveRowDirections(piece)) {
    for (const dc of [-1, 1]) {
      const toRow = row + dr;
      const toCol = col + dc;

      if (!isInBounds(toRow, toCol)) continue;

      const toIndex = rowColToIndex(toRow, toCol);
      if (board[toIndex] === null) {
        moves.push({ from: index, to: toIndex, captured: null });
      }
    }
  }

  return moves;
}

function getLegalMoves(state) {
  if (state.status !== DraughtsStatus.PLAYING) return [];

  if (state.forcedPiece !== null) {
    return getCaptureMovesForPiece(state.board, state.forcedPiece);
  }

  const captures = [];
  for (let i = 0; i < state.board.length; i += 1) {
    const piece = state.board[i];
    if (piece && piece.player === state.player) {
      captures.push(...getCaptureMovesForPiece(state.board, i));
    }
  }

  if (captures.length > 0) return captures;

  const simpleMoves = [];
  for (let i = 0; i < state.board.length; i += 1) {
    const piece = state.board[i];
    if (piece && piece.player === state.player) {
      simpleMoves.push(...getSimpleMovesForPiece(state.board, i));
    }
  }

  return simpleMoves;
}

function createInitialState() {
  const board = Array.from({ length: BOARD_SIZE * BOARD_SIZE }, (_, index) => {
    if (!isDarkSquare(index)) return null;
    const row = Math.floor(index / BOARD_SIZE);
    if (row < 3) return { player: DraughtsPlayer.DARK, king: false };
    if (row > 4) return { player: DraughtsPlayer.LIGHT, king: false };
    return null;
  });

  return {
    board,
    player: DraughtsPlayer.LIGHT,
    status: DraughtsStatus.PLAYING,
    forcedPiece: null,
    noProgressPlies: 0,
  };
}

function applyMoveToState(state, move) {
  const nextBoard = state.board.map((piece) => (piece ? { ...piece } : null));
  const movingPiece = nextBoard[move.from];
  const wasKing = movingPiece.king;

  nextBoard[move.from] = null;
  nextBoard[move.to] = movingPiece;

  if (move.captured !== null) {
    nextBoard[move.captured] = null;
  }

  const toRow = Math.floor(move.to / BOARD_SIZE);
  const promoted =
    !movingPiece.king &&
    ((movingPiece.player === DraughtsPlayer.LIGHT && toRow === 0) ||
      (movingPiece.player === DraughtsPlayer.DARK && toRow === BOARD_SIZE - 1));

  if (promoted) {
    movingPiece.king = true;
  }

  if (move.captured !== null && !promoted) {
    const followUpCaptures = getCaptureMovesForPiece(nextBoard, move.to);
    if (followUpCaptures.length > 0) {
      return {
        board: nextBoard,
        player: state.player,
        status: DraughtsStatus.PLAYING,
        forcedPiece: move.to,
        noProgressPlies: 0,
      };
    }
  }

  const nextPlayer = getOpponent(state.player);
  const noProgressPlies =
    move.captured !== null || !wasKing ? 0 : state.noProgressPlies + 1;

  const candidateState = {
    board: nextBoard,
    player: nextPlayer,
    status: DraughtsStatus.PLAYING,
    forcedPiece: null,
    noProgressPlies,
  };

  if (getLegalMoves(candidateState).length === 0) {
    candidateState.status =
      state.player === DraughtsPlayer.LIGHT
        ? DraughtsStatus.LIGHT_WON
        : DraughtsStatus.DARK_WON;
  } else if (noProgressPlies >= MAX_NO_PROGRESS_PLIES) {
    candidateState.status = DraughtsStatus.DRAW;
  }

  return candidateState;
}

function evaluateState(state, depth) {
  if (state.status === DraughtsStatus.DARK_WON) return 10000 + depth;
  if (state.status === DraughtsStatus.LIGHT_WON) return -10000 - depth;
  if (state.status === DraughtsStatus.DRAW) return 0;

  let score = 0;

  for (let i = 0; i < state.board.length; i += 1) {
    const piece = state.board[i];
    if (!piece) continue;

    const { row, col } = squareIndexToRowCol(i);
    let value = piece.king ? 175 : 100;

    if (!piece.king) {
      value += piece.player === DraughtsPlayer.DARK ? row * 4 : (7 - row) * 4;
      if (
        (piece.player === DraughtsPlayer.DARK && row === 0) ||
        (piece.player === DraughtsPlayer.LIGHT && row === 7)
      ) {
        value += 10;
      }
    }

    if (row >= 2 && row <= 5 && col >= 2 && col <= 5) {
      value += 8;
    }

    score += piece.player === DraughtsPlayer.DARK ? value : -value;
  }

  return score;
}

function minimax(state, depth, alpha, beta) {
  if (depth === 0 || state.status !== DraughtsStatus.PLAYING) {
    return evaluateState(state, depth);
  }

  const moves = getLegalMoves(state);
  if (moves.length === 0) {
    return evaluateState(state, depth);
  }

  const isMaximizing = state.player === DraughtsPlayer.DARK;

  if (isMaximizing) {
    let best = -Infinity;
    for (const move of moves) {
      const nextState = applyMoveToState(state, move);
      const score = minimax(nextState, depth - 1, alpha, beta);
      if (score > best) best = score;
      if (best > alpha) alpha = best;
      if (beta <= alpha) break;
    }
    return best;
  }

  let best = Infinity;
  for (const move of moves) {
    const nextState = applyMoveToState(state, move);
    const score = minimax(nextState, depth - 1, alpha, beta);
    if (score < best) best = score;
    if (best < beta) beta = best;
    if (beta <= alpha) break;
  }
  return best;
}

function chooseAiMove(state) {
  const moves = getLegalMoves(state);
  if (moves.length === 0) return null;
  if (moves.length === 1) return moves[0];

  let bestScore = -Infinity;
  let bestMoves = [];

  for (const move of moves) {
    const nextState = applyMoveToState(state, move);
    const score = minimax(nextState, AI_SEARCH_DEPTH - 1, -Infinity, Infinity);

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [move];
    } else if (score === bestScore) {
      bestMoves.push(move);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

let game = createInitialState();
let selectedSquare = null;
let lastMove = null;
let isAiThinking = false;
let aiTimerId = null;

function classForPiece(piece) {
  return piece.player === DraughtsPlayer.LIGHT ? 'white' : 'black';
}

function statusLabel() {
  switch (game.status) {
    case DraughtsStatus.LIGHT_WON:
      return 'Les blancs ont gagné !';
    case DraughtsStatus.DARK_WON:
      return 'Les noirs ont gagné !';
    case DraughtsStatus.DRAW:
      return 'Partie nulle !';
    default:
      return 'Partie en cours.';
  }
}

function destinationSetForSelection(legalMoves) {
  if (selectedSquare === null) return new Set();

  return new Set(
    legalMoves
      .filter((move) => move.from === selectedSquare)
      .map((move) => move.to)
  );
}

function countPieces() {
  let light = 0;
  let dark = 0;

  for (const piece of game.board) {
    if (!piece) continue;
    if (piece.player === DraughtsPlayer.LIGHT) light += 1;
    else dark += 1;
  }

  return { light, dark };
}

function renderBoard() {
  boardElement.innerHTML = '';
  const legalMoves = getLegalMoves(game);
  const possibleDestinations = destinationSetForSelection(legalMoves);

  game.board.forEach((piece, index) => {
    const { row, col } = squareIndexToRowCol(index);
    const dark = isDarkSquare(index);
    const squareElement = document.createElement('button');
    squareElement.type = 'button';
    squareElement.className = `square ${dark ? 'dark' : 'light'}`;
    squareElement.dataset.index = String(index);
    squareElement.setAttribute('aria-label', `Case ${row + 1}-${col + 1}`);

    if (lastMove && (lastMove.from === index || lastMove.to === index)) {
      squareElement.classList.add('last-move');
    }

    if (selectedSquare === index) {
      squareElement.classList.add('selected');
    }

    if (possibleDestinations.has(index) && dark) {
      squareElement.classList.add('highlight');
    }

    if (piece) {
      const pieceElement = document.createElement('span');
      pieceElement.className = `piece ${classForPiece(piece)}${piece.king ? ' king' : ''}`;
      pieceElement.title =
        piece.player === DraughtsPlayer.LIGHT
          ? piece.king
            ? 'Dame blanche'
            : 'Pion blanc'
          : piece.king
            ? 'Dame noire'
            : 'Pion noir';
      squareElement.appendChild(pieceElement);
    }

    boardElement.appendChild(squareElement);
  });

  const { light, dark } = countPieces();
  const playerLabel = game.player === DraughtsPlayer.LIGHT ? 'Blanc' : 'Noir';
  turnLabel.textContent = `Joueur : ${playerLabel}`;

  if (game.status !== DraughtsStatus.PLAYING) {
    moveLabel.textContent = `Score — Blancs : ${light} | Noirs : ${dark}`;
    hintText.textContent = statusLabel();
  } else if (selectedSquare !== null) {
    const { row, col } = squareIndexToRowCol(selectedSquare);
    moveLabel.textContent = `Sélection : ligne ${row + 1}, col ${col + 1}`;
  } else {
    moveLabel.textContent = `Blancs : ${light} | Noirs : ${dark}`;
  }
}

function selectPiece(index) {
  if (game.status !== DraughtsStatus.PLAYING || game.player !== DraughtsPlayer.LIGHT) {
    return;
  }

  const piece = game.board[index];
  if (!piece || piece.player !== DraughtsPlayer.LIGHT) {
    if (game.forcedPiece === null) {
      selectedSquare = null;
      renderBoard();
    }
    return;
  }

  const legalMoves = getLegalMoves(game);
  const pieceMoves = legalMoves.filter((move) => move.from === index);

  if (pieceMoves.length === 0) {
    const hasMandatoryCapture = legalMoves.some((move) => move.captured !== null);
    hintText.textContent = hasMandatoryCapture
      ? 'Prise obligatoire ! Choisissez une pièce blanche pouvant capturer.'
      : 'Cette pièce blanche ne peut pas se déplacer.';
    if (game.forcedPiece === null) {
      selectedSquare = null;
      renderBoard();
    }
    return;
  }

  selectedSquare = index;
  renderBoard();
  hintText.textContent =
    pieceMoves[0].captured !== null
      ? 'Capture disponible ! Cliquez sur une case en surbrillance.'
      : 'Pièce blanche sélectionnée. Cliquez sur une case en surbrillance.';
}

function applyHumanMove(index) {
  if (selectedSquare === null) return;

  const legalMoves = getLegalMoves(game);
  const move = legalMoves.find(
    (candidate) => candidate.from === selectedSquare && candidate.to === index
  );

  if (!move) {
    if (game.forcedPiece !== null) {
      hintText.textContent = 'Prise multiple obligatoire : continuez avec cette pièce.';
      return;
    }

    const clickedPiece = game.board[index];
    if (clickedPiece && clickedPiece.player === DraughtsPlayer.LIGHT) {
      selectPiece(index);
      return;
    }

    hintText.textContent = 'Ce déplacement n’est pas valide. Choisissez une case en surbrillance.';
    return;
  }

  game = applyMoveToState(game, move);
  lastMove = { from: move.from, to: move.to };

  if (game.status !== DraughtsStatus.PLAYING) {
    selectedSquare = null;
    renderBoard();
    hintText.textContent = statusLabel();
    return;
  }

  if (game.player === DraughtsPlayer.LIGHT && game.forcedPiece !== null) {
    selectedSquare = game.forcedPiece;
    renderBoard();
    hintText.textContent = 'Prise multiple ! Continuez à capturer avec cette pièce.';
    return;
  }

  selectedSquare = null;
  renderBoard();

  if (game.player === DraughtsPlayer.DARK) {
    hintText.textContent = 'Les noirs réfléchissent…';
    scheduleAiMove();
  }
}

function scheduleAiMove() {
  if (aiTimerId !== null) {
    clearTimeout(aiTimerId);
    aiTimerId = null;
  }

  isAiThinking = true;
  aiTimerId = setTimeout(() => {
    aiTimerId = null;
    playAiMove();
  }, AI_MOVE_DELAY_MS);
}

function playAiMove() {
  if (game.status !== DraughtsStatus.PLAYING || game.player !== DraughtsPlayer.DARK) {
    isAiThinking = false;
    renderBoard();
    return;
  }

  const move = chooseAiMove(game);
  if (!move) {
    isAiThinking = false;
    renderBoard();
    return;
  }

  game = applyMoveToState(game, move);
  lastMove = { from: move.from, to: move.to };
  renderBoard();

  if (game.status !== DraughtsStatus.PLAYING) {
    isAiThinking = false;
    hintText.textContent = statusLabel();
    return;
  }

  if (game.player === DraughtsPlayer.DARK) {
    hintText.textContent = 'Les noirs enchaînent une prise multiple…';
    scheduleAiMove();
    return;
  }

  isAiThinking = false;
  const nextMoves = getLegalMoves(game);
  const mustCapture = nextMoves.some((candidate) => candidate.captured !== null);
  hintText.textContent = mustCapture
    ? 'À vous de jouer : une prise est obligatoire !'
    : 'Les noirs ont joué. À votre tour !';
}

boardElement.addEventListener('click', (event) => {
  if (isAiThinking || game.player !== DraughtsPlayer.LIGHT) return;

  const targetSquare = event.target.closest('.square');
  if (!targetSquare) return;

  const index = Number(targetSquare.dataset.index);

  if (selectedSquare === index) {
    if (game.forcedPiece === null) {
      selectedSquare = null;
      renderBoard();
      hintText.textContent = 'Cliquez sur une pièce blanche pour voir ses déplacements possibles.';
    }
    return;
  }

  if (selectedSquare !== null) {
    applyHumanMove(index);
  } else {
    selectPiece(index);
  }
});

resetBtn.addEventListener('click', () => {
  if (aiTimerId !== null) {
    clearTimeout(aiTimerId);
    aiTimerId = null;
  }
  isAiThinking = false;
  selectedSquare = null;
  lastMove = null;
  game = createInitialState();
  renderBoard();
  hintText.textContent = 'Nouvelle partie ! Cliquez sur une pièce blanche pour commencer.';
});

renderBoard();
hintText.textContent = 'Cliquez sur une pièce blanche pour voir ses déplacements possibles.';
