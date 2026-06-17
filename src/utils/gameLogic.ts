import { Player, BoardState, Difficulty } from '../types';

export const WINNING_COMBINATIONS = [
  [0, 1, 2], // Row 1
  [3, 4, 5], // Row 2
  [6, 7, 8], // Row 3
  [0, 3, 6], // Col 1
  [1, 4, 7], // Col 2
  [2, 5, 8], // Col 3
  [0, 4, 8], // Diag 1
  [2, 4, 6], // Diag 2
];

/**
 * Checks if the board has a winner, a draw, or is still playing.
 */
export function checkWinner(board: BoardState): { winner: Player | 'Draw' | null; winningLine: number[] | null } {
  for (const combo of WINNING_COMBINATIONS) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a] as Player, winningLine: combo };
    }
  }

  // Check if there are any empty cells left
  const hasEmpty = board.some((cell) => cell === null);
  if (!hasEmpty) {
    return { winner: 'Draw', winningLine: null };
  }

  return { winner: null, winningLine: null };
}

/**
 * Finds all empty indices on the board
 */
function getEmptyIndices(board: BoardState): number[] {
  return board
    .map((val, idx) => (val === null ? idx : null))
    .filter((val): val is number => val !== null);
}

/**
 * Minimax algorithm to find the absolute best move.
 */
function minimax(
  board: BoardState,
  depth: number,
  isMax: boolean,
  aiPlayer: Player
): { score: number; index: number } {
  const opponent: Player = aiPlayer === 'X' ? 'O' : 'X';
  const analysis = checkWinner(board);

  // Terminal state checks
  if (analysis.winner === aiPlayer) {
    return { score: 10 - depth, index: -1 };
  }
  if (analysis.winner === opponent) {
    return { score: depth - 10, index: -1 };
  }
  if (analysis.winner === 'Draw') {
    return { score: 0, index: -1 };
  }

  const availMoves = getEmptyIndices(board);

  if (isMax) {
    let bestScore = -Infinity;
    let bestMove = -1;

    for (const move of availMoves) {
      board[move] = aiPlayer;
      const result = minimax(board, depth + 1, false, aiPlayer);
      board[move] = null; // undo move

      if (result.score > bestScore) {
        bestScore = result.score;
        bestMove = move;
      }
    }
    return { score: bestScore, index: bestMove };
  } else {
    let bestScore = Infinity;
    let bestMove = -1;

    for (const move of availMoves) {
      board[move] = opponent;
      const result = minimax(board, depth + 1, true, aiPlayer);
      board[move] = null; // undo move

      if (result.score < bestScore) {
        bestScore = result.score;
        bestMove = move;
      }
    }
    return { score: bestScore, index: bestMove };
  }
}

/**
 * Selects the best move based on the selected difficulty.
 */
export function getBestMove(board: BoardState, aiPlayer: Player, difficulty: Difficulty): number {
  const emptyIndices = getEmptyIndices(board);
  if (emptyIndices.length === 0) return -1;

  const opponent: Player = aiPlayer === 'X' ? 'O' : 'X';

  // 1. EASY DIFFICULTY: Pick a random move
  if (difficulty === 'easy') {
    const randomIndex = Math.floor(Math.random() * emptyIndices.length);
    return emptyIndices[randomIndex];
  }

  // 2. MEDIUM DIFFICULTY:
  // - 65% chance of making an optimal move (winning or blocking)
  // - 35% chance of just picking a random move or center/corner.
  if (difficulty === 'medium') {
    const isSmartMove = Math.random() < 0.65;

    if (isSmartMove) {
      // Direct winning move?
      for (const move of emptyIndices) {
        board[move] = aiPlayer;
        const isWin = checkWinner(board).winner === aiPlayer;
        board[move] = null;
        if (isWin) return move;
      }

      // Direct blocking move?
      for (const move of emptyIndices) {
        board[move] = opponent;
        const isOpponentWin = checkWinner(board).winner === opponent;
        board[move] = null;
        if (isOpponentWin) return move;
      }
    }

    // Otherwise, try to take center if available occasionally
    if (board[4] === null) {
      return 4;
    }

    // Or pick random
    const randomIndex = Math.floor(Math.random() * emptyIndices.length);
    return emptyIndices[randomIndex];
  }

  // 3. HARD/IMPOSSIBLE DIFFICULTY: Use full Minimax
  // Optimize: if it's the very first move of the game, computer can just pick center or corner instantly
  // to skip heavy recursive calls and react instantaneously.
  if (emptyIndices.length === 9) {
    // Pick center (4) or any corner
    const choices = [4, 0, 2, 6, 8];
    return choices[Math.floor(Math.random() * choices.length)];
  }

  const decision = minimax([...board], 0, true, aiPlayer);
  return decision.index;
}
