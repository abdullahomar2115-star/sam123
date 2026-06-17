import React from 'react';
import { GameStats, ThemeColors, GameMode } from '../types';
import { Trophy, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface ScoreBoardProps {
  stats: GameStats;
  currentTheme: ThemeColors;
  gameMode: GameMode;
  playerSymbol: 'X' | 'O';
}

export const ScoreBoard: React.FC<ScoreBoardProps> = ({
  stats,
  currentTheme,
  gameMode,
  playerSymbol,
}) => {
  const isVsAi = gameMode === 'ai';

  const labelX = isVsAi
    ? playerSymbol === 'X'
      ? 'You (X)'
      : 'CPU (X)'
    : 'Player 1 (X)';

  const labelO = isVsAi
    ? playerSymbol === 'O'
      ? 'You (O)'
      : 'CPU (O)'
    : 'Player 2 (O)';

  return (
    <div className="grid grid-cols-3 gap-2.5">
      {/* X Score Card */}
      <motion.div
        layout
        className={`p-3 rounded-2xl ${currentTheme.cardBg} border text-center transition-all duration-300`}
      >
        <span className={`text-[11px] font-semibold uppercase tracking-wider block opacity-75 ${currentTheme.textSecondary}`}>
          {labelX}
        </span>
        <motion.span
          key={stats.xWins}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={`text-2xl font-bold block mt-1 ${currentTheme.accentX}`}
        >
          {stats.xWins}
        </motion.span>
      </motion.div>

      {/* Tie/Draw Card */}
      <motion.div
        layout
        className={`p-3 rounded-2xl ${currentTheme.cardBg} border text-center transition-all duration-300`}
      >
        <span className={`text-[11px] font-semibold uppercase tracking-wider block opacity-75 ${currentTheme.textSecondary}`}>
          Draws
        </span>
        <motion.span
          key={stats.draws}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={`text-2xl font-bold block mt-1 ${currentTheme.textPrimary}`}
        >
          {stats.draws}
        </motion.span>
      </motion.div>

      {/* O Score Card */}
      <motion.div
        layout
        className={`p-3 rounded-2xl ${currentTheme.cardBg} border text-center transition-all duration-300`}
      >
        <span className={`text-[11px] font-semibold uppercase tracking-wider block opacity-75 ${currentTheme.textSecondary}`}>
          {labelO}
        </span>
        <motion.span
          key={stats.oWins}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={`text-2xl font-bold block mt-1 ${currentTheme.accentO}`}
        >
          {stats.oWins}
        </motion.span>
      </motion.div>
    </div>
  );
};
