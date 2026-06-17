import React from 'react';
import { BoardState, Player, ThemeColors } from '../types';
import { motion } from 'motion/react';
import { X, Circle } from 'lucide-react';
import { playTapSound } from '../utils/audio';

interface GameBoardProps {
  board: BoardState;
  onCellClick: (index: number) => void;
  currentTheme: ThemeColors;
  winningLine: number[] | null;
  isAiTurn: boolean;
  winner: Player | 'Draw' | null;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  board,
  onCellClick,
  currentTheme,
  winningLine,
  isAiTurn,
  winner,
}) => {
  return (
    <div className="relative">
      {/* 3x3 Grid Wrapper */}
      <div
        className={`grid grid-cols-3 gap-3 p-3.5 rounded-3xl ${currentTheme.gridBg} border ${currentTheme.borderClass} transition-all duration-300 relative overflow-hidden`}
        style={{ aspectRatio: '1/1' }}
      >
        {board.map((cell, idx) => {
          const isWinningCell = winningLine?.includes(idx);
          const isInteractive = cell === null && !isAiTurn && !winner;

          return (
            <button
              key={idx}
              id={`tictactoe-cell-${idx}`}
              onClick={() => {
                if (isInteractive) {
                  onCellClick(idx);
                } else {
                  playTapSound();
                }
              }}
              disabled={!isInteractive}
              className={`relative rounded-2xl flex items-center justify-center transition-all duration-300 cursor-pointer ${
                cell === null ? 'bg-white bg-opacity-70 dark:bg-slate-900/40 hover:bg-opacity-100' : 'bg-white dark:bg-slate-900/75'
              } ${
                isWinningCell
                  ? 'ring-4 ring-amber-400 dark:ring-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.5)] scale-[1.03] z-10'
                  : 'shadow-xs border border-transparent'
              }`}
            >
              {/* Draw hover guide silhouettes */}
              {cell === null && isInteractive && (
                <div className="absolute opacity-0 hover:opacity-10 transition-opacity duration-300 flex items-center justify-center inset-0">
                  <X className="w-1/2 h-1/2" />
                </div>
              )}

              {/* Render Selected Moves */}
              <div className="w-full h-full flex items-center justify-center p-4">
                {cell === 'X' && (
                  <motion.div
                    initial={{ scale: 0, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', damping: 11, stiffness: 120 }}
                    className={`w-full h-full max-w-[50px] max-h-[50px] flex items-center justify-center ${currentTheme.accentX}`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-full h-full"
                    >
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </motion.div>
                )}

                {cell === 'O' && (
                  <motion.div
                    initial={{ scale: 0, rotate: 90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', damping: 11, stiffness: 120 }}
                    className={`w-full h-full max-w-[460px] max-h-[46px] flex items-center justify-center ${currentTheme.accentO}`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-[90%] h-[90%]"
                    >
                      <circle cx="12" cy="12" r="8" />
                    </svg>
                  </motion.div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
