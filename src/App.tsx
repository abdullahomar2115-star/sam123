import { useState, useEffect } from 'react';
import { Player, BoardState, GameMode, Difficulty, GameStats, GameHistoryEntry, ThemeColors } from './types';
import { checkWinner, getBestMove } from './utils/gameLogic';
import {
  playTapSound,
  playMoveX,
  playMoveO,
  playWinSound,
  playDrawSound,
  toggleGlobalMute,
} from './utils/audio';
import { GameBoard } from './components/GameBoard';
import { ScoreBoard } from './components/ScoreBoard';
import { GameControls } from './components/GameControls';
import { ThemeSelector } from './components/ThemeSelector';
import { MatchHistory } from './components/MatchHistory';
import { Confetti } from './components/Confetti';
import { RefreshCw, Cpu, Trophy, Smile, Sparkles, VolumeX, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const THEMES: ThemeColors[] = [
  {
    id: 'slate',
    name: 'Minimal Slate',
    bg: 'bg-slate-50',
    cardBg: 'bg-white border-slate-200/90 shadow-sm',
    borderClass: 'border-slate-200/80',
    accentX: 'text-indigo-600 drop-shadow-sm',
    accentO: 'text-rose-500 drop-shadow-sm',
    textPrimary: 'text-slate-900',
    textSecondary: 'text-slate-500',
    gridBg: 'bg-slate-100/60',
    gridLines: 'border-slate-200',
  },
  {
    id: 'cyber',
    name: 'Neo Cyberpunk',
    bg: 'bg-slate-950',
    cardBg: 'bg-slate-900/40 border-purple-500/30 shadow-[0_0_15px_rgba(168,85,247,0.1)]',
    borderClass: 'border-purple-500/35',
    accentX: 'text-[#06b6d4] drop-shadow-[0_0_8px_rgba(6,182,212,0.6)]',
    accentO: 'text-[#ec4899] drop-shadow-[0_0_8px_rgba(236,72,153,0.6)]',
    textPrimary: 'text-slate-100',
    textSecondary: 'text-purple-300',
    gridBg: 'bg-slate-950/80',
    gridLines: 'border-purple-500/25',
  },
  {
    id: 'forest',
    name: 'Sage Forest',
    bg: 'bg-[#faf8f4]',
    cardBg: 'bg-white border-emerald-900/10 shadow-xs',
    borderClass: 'border-emerald-900/15',
    accentX: 'text-emerald-700 drop-shadow-sm',
    accentO: 'text-amber-500 drop-shadow-sm',
    textPrimary: 'text-emerald-950',
    textSecondary: 'text-emerald-800/70',
    gridBg: 'bg-[#eeece3]/70',
    gridLines: 'border-emerald-900/15',
  },
  {
    id: 'sunset',
    name: 'Sunset Glow',
    bg: 'bg-amber-50/20',
    cardBg: 'bg-white border-orange-200/80 shadow-xs',
    borderClass: 'border-orange-200',
    accentX: 'text-orange-500 drop-shadow-sm',
    accentO: 'text-violet-600 drop-shadow-sm',
    textPrimary: 'text-slate-800',
    textSecondary: 'text-slate-500',
    gridBg: 'bg-orange-50/60',
    gridLines: 'border-orange-100',
  }
];

export default function App() {
  // Navigation screen
  const [screen, setScreen] = useState<'lobby' | 'play'>('lobby');

  // 1. Board state
  const [board, setBoard] = useState<BoardState>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState<boolean>(true);
  
  // Game modes and rules
  const [gameMode, setGameMode] = useState<GameMode>('local');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [playerSymbol, setPlayerSymbol] = useState<Player>('X');

  // Win states
  const [winner, setWinner] = useState<Player | 'Draw' | null>(null);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);

  // Stats and history (persisted in localStorage)
  const [stats, setStats] = useState<GameStats>(() => {
    try {
      const saved = localStorage.getItem('tictactoe_stats');
      return saved ? JSON.parse(saved) : { xWins: 0, oWins: 0, draws: 0 };
    } catch {
      return { xWins: 0, oWins: 0, draws: 0 };
    }
  });

  const [history, setHistory] = useState<GameHistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem('tictactoe_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // UI preferences
  const [selectedThemeId, setSelectedThemeId] = useState<string>(() => {
    return localStorage.getItem('tictactoe_theme') || 'slate';
  });
  const [muted, setMuted] = useState<boolean>(() => {
    return localStorage.getItem('tictactoe_muted') === 'true';
  });

  // AI thinking delay states
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);

  // Sync state changes to storage
  useEffect(() => {
    localStorage.setItem('tictactoe_stats', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem('tictactoe_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('tictactoe_theme', selectedThemeId);
  }, [selectedThemeId]);

  useEffect(() => {
    localStorage.setItem('tictactoe_muted', String(muted));
  }, [muted]);

  const currentTheme = THEMES.find((t) => t.id === selectedThemeId) || THEMES[0];

  // Whos active symbol
  const activeSymbol: Player = isXNext ? 'X' : 'O';
  const isAiTurn = gameMode === 'ai' && activeSymbol !== playerSymbol && !winner;

  // Handle AI turn triggers
  useEffect(() => {
    if (!isAiTurn) return;

    setIsAiThinking(true);
    const thinkingDelay = setTimeout(() => {
      const bestMove = getBestMove(board, activeSymbol, difficulty);
      if (bestMove !== -1) {
        makeMove(bestMove);
      }
      setIsAiThinking(false);
    }, 600);

    return () => clearTimeout(thinkingDelay);
  }, [isAiTurn, board, activeSymbol, difficulty]);

  // Execute a cell placing action
  const makeMove = (index: number) => {
    if (board[index] || winner) return;

    // Play move sounds
    const currentSymbol = isXNext ? 'X' : 'O';
    if (currentSymbol === 'X') {
      playMoveX();
    } else {
      playMoveO();
    }

    const nextBoard = [...board];
    nextBoard[index] = currentSymbol;
    setBoard(nextBoard);

    // Evaluate if game is ended
    const result = checkWinner(nextBoard);
    if (result.winner) {
      setWinner(result.winner);
      setWinningLine(result.winningLine);

      // Audio climax
      if (result.winner === 'Draw') {
        playDrawSound();
      } else {
        playWinSound();
      }

      // Update Statistics scorecard
      setStats((prev) => {
        const nextStats = { ...prev };
        if (result.winner === 'X') nextStats.xWins += 1;
        else if (result.winner === 'O') nextStats.oWins += 1;
        else nextStats.draws += 1;
        return nextStats;
      });

      // Write to match outcomes log
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const newEntry: GameHistoryEntry = {
        id: crypto.randomUUID(),
        timestamp: `${new Date().toLocaleDateString()} at ${timeStr}`,
        mode: gameMode,
        difficulty: gameMode === 'ai' ? difficulty : undefined,
        winner: result.winner,
      };
      setHistory((prev) => [newEntry, ...prev.slice(0, 19)]); // save last 20 entries
    } else {
      setIsXNext(!isXNext);
    }
  };

  // Restart match state
  const handleResetMatch = () => {
    playTapSound();
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
    setWinningLine(null);
  };

  // Switch game mode
  const handleSetGameMode = (mode: GameMode) => {
    setGameMode(mode);
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
    setWinningLine(null);
  };

  // Switch AI difficulty
  const handleSetDifficulty = (diff: Difficulty) => {
    setDifficulty(diff);
    // Restart to apply evenly
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
    setWinningLine(null);
  };

  // Switch player avatar
  const handleSetPlayerSymbol = (sym: Player) => {
    setPlayerSymbol(sym);
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
    setWinningLine(null);
  };

  // Toggle global mute and states
  const handleToggleMute = () => {
    const isMuted = toggleGlobalMute();
    setMuted(isMuted);
  };

  // Wipe statistics scoreboard
  const handleResetStats = () => {
    setStats({ xWins: 0, oWins: 0, draws: 0 });
    setHistory([]);
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  // Status Ticker Labels
  const getStatusText = () => {
    if (winner) {
      if (winner === 'Draw') return "It's a draw!";
      if (gameMode === 'ai') {
        return winner === playerSymbol ? 'Victory! You won!' : 'Computer won.';
      }
      return `Player ${winner} won!`;
    }

    if (isAiThinking) {
      return 'AI is planning...';
    }

    if (gameMode === 'ai') {
      return activeSymbol === playerSymbol ? 'Your Turn' : 'AI is planning...';
    }

    return `Player ${activeSymbol}'s Turn`;
  };

  return (
    <div
      className={`min-h-screen ${currentTheme.bg} flex flex-col font-sans transition-all duration-300 relative text-slate-800 dark:text-slate-100 px-4 py-6 md:py-10 select-none pb-12`}
    >
      {/* 1. Confetti Effects for Victory */}
      <Confetti active={winner !== null && winner !== 'Draw'} />

      {/* 2. Compact Application Header */}
      <header className="max-w-4xl w-full mx-auto mb-6 flex justify-between items-center px-2">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-indigo-500 to-rose-500 select-none">
            tic tac and toe
          </h1>
        </div>

        {/* Compact quick utilities */}
        <div className="flex items-center gap-2">
          {/* Quick status button */}
          <button
            onClick={handleToggleMute}
            className={`p-2 rounded-xl border cursor-pointer hover:scale-105 transition-all ${
              muted
                ? 'border-slate-200/50 bg-slate-100 text-slate-400'
                : 'border-indigo-100 bg-indigo-50/50 text-indigo-600'
            }`}
            title={muted ? 'Unmute sounds' : 'Mute sounds'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* 3. Main Bento-Grid Interactive Core / Screen Handling */}
      <AnimatePresence mode="wait">
        {screen === 'lobby' ? (
          <motion.div
            key="lobby"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="max-w-xl w-full mx-auto space-y-6"
          >
            {/* Match Setup parameters */}
            <div className={`p-6 rounded-3xl ${currentTheme.cardBg} border relative overflow-hidden transition-all duration-300`}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-rose-500/5 rounded-full blur-2xl" />

              <h2 className={`text-xl font-black tracking-tight mb-1 ${currentTheme.textPrimary}`}>Configure Match</h2>
              <p className="text-xs text-slate-400 mb-6 font-medium">Choose style, set rules, and start the battle!</p>

              <div className="space-y-4 text-left">
                <GameControls
                  gameMode={gameMode}
                  onSetGameMode={handleSetGameMode}
                  difficulty={difficulty}
                  onSetDifficulty={handleSetDifficulty}
                  playerSymbol={playerSymbol}
                  onSetPlayerSymbol={handleSetPlayerSymbol}
                  muted={muted}
                  onToggleMute={handleToggleMute}
                  onResetStats={handleResetStats}
                  currentTheme={currentTheme}
                />

                <ThemeSelector
                  themes={THEMES}
                  currentTheme={currentTheme}
                  onSelectTheme={setSelectedThemeId}
                />
              </div>

              {/* Start game match trigger button */}
              <button
                onClick={() => {
                  playTapSound();
                  // Reset states on entry for complete fresh slate
                  setBoard(Array(9).fill(null));
                  setIsXNext(true);
                  setWinner(null);
                  setWinningLine(null);
                  setScreen('play');
                }}
                className="w-full mt-6 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-extrabold py-4 px-6 rounded-[14px] text-xs uppercase tracking-wider transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-md flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                Start Game Match
              </button>
            </div>

            {/* General scoring scorecard */}
            <ScoreBoard
              stats={stats}
              currentTheme={currentTheme}
              gameMode={gameMode}
              playerSymbol={playerSymbol}
            />

            {/* Past Logs list */}
            <MatchHistory
              history={history}
              currentTheme={currentTheme}
              onClearHistory={handleClearHistory}
            />
          </motion.div>
        ) : (
          <motion.div
            key="play"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="max-w-md w-full mx-auto space-y-4"
          >
            {/* Header with Go Back Button */}
            <div className="flex items-center justify-between px-1">
              <button
                onClick={() => {
                  playTapSound();
                  setScreen('lobby');
                }}
                className={`flex items-center gap-1.5 text-xs font-semibold py-2 px-3.5 rounded-xl border transition-all cursor-pointer ${
                  currentTheme.id === 'cyber'
                    ? 'border-purple-500/40 hover:bg-purple-950/20 text-purple-300 bg-slate-900/60'
                    : 'border-slate-200 hover:bg-slate-100 bg-white text-slate-600'
                }`}
              >
                ← Go Back
              </button>

              <span className={`text-[10px] uppercase tracking-wider font-bold ${currentTheme.textSecondary}`}>
                {gameMode === 'ai' ? `Vs CPU (${difficulty})` : 'Local Game'}
              </span>
            </div>

            {/* Play game box */}
            <div className={`p-4 rounded-3xl ${currentTheme.cardBg} border relative transition-all duration-300`}>
              <div className="flex items-center justify-between mb-3 px-1.5">
                <span className={`text-xs font-mono font-bold tracking-wider capitalize ${currentTheme.textSecondary}`}>
                  {gameMode === 'ai' ? `Your Avatar: ${playerSymbol}` : 'In Play'}
                </span>

                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  isAiThinking 
                    ? 'bg-amber-100 text-amber-800 animate-pulse' 
                    : winner 
                    ? 'bg-emerald-100 text-emerald-800' 
                    : 'bg-indigo-100 text-indigo-800'
                }`}>
                  {getStatusText()}
                </span>
              </div>

              {/* Game Grid Board */}
              <div className="relative">
                <GameBoard
                  board={board}
                  onCellClick={makeMove}
                  currentTheme={currentTheme}
                  winningLine={winningLine}
                  isAiTurn={isAiThinking}
                  winner={winner}
                />
              </div>

              {/* End of game modal banner */}
              {winner && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute inset-x-4 bottom-4 bg-white/95 dark:bg-slate-950/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xl flex items-center justify-between gap-3 z-10 backdrop-blur-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-yellow-100 dark:bg-yellow-950/30 rounded-xl text-yellow-600">
                      {winner === 'Draw' ? <Smile className="w-5 h-5" /> : <Trophy className="w-5 h-5" />}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                        {winner === 'Draw' ? "It's a Draw!" : `Player ${winner} Won!`}
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {gameMode === 'ai' && winner !== 'Draw'
                          ? winner === playerSymbol
                            ? 'Excellent match!'
                            : 'Computer wins.'
                          : 'Terrific play!'}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleResetMatch}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold py-2 px-4 rounded-xl text-xs transition-transform hover:scale-[1.04] cursor-pointer shadow-xs"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Play Again
                  </button>
                </motion.div>
              )}
            </div>

            {/* Quick manual actions */}
            {!winner && (
              <div className="flex justify-between items-center px-1">
                <button
                  onClick={() => {
                    playTapSound();
                    setScreen('lobby');
                  }}
                  className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  ← Quit Match
                </button>
                <button
                  onClick={handleResetMatch}
                  className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 transition-colors py-1 px-2.5 rounded-lg hover:bg-slate-100/60 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  Restart Game
                </button>
              </div>
            )}

            {/* Scorecard */}
            <ScoreBoard
              stats={stats}
              currentTheme={currentTheme}
              gameMode={gameMode}
              playerSymbol={playerSymbol}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
