import React from 'react';
import { GameHistoryEntry, ThemeColors } from '../types';
import { History, Trash2, Calendar, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playTapSound } from '../utils/audio';

interface MatchHistoryProps {
  history: GameHistoryEntry[];
  currentTheme: ThemeColors;
  onClearHistory: () => void;
}

export const MatchHistory: React.FC<MatchHistoryProps> = ({
  history,
  currentTheme,
  onClearHistory,
}) => {
  return (
    <div className={`p-4 rounded-2xl ${currentTheme.cardBg} border transition-all duration-300 flex-1 flex flex-col min-h-[180px]`}>
      <div className="flex items-center justify-between mb-3 border-b pb-2 border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-slate-500" />
          <h3 className={`text-xs font-semibold uppercase tracking-wider ${currentTheme.textPrimary}`}>
            Match History
          </h3>
        </div>
        {history.length > 0 && (
          <button
            onClick={() => {
              playTapSound();
              onClearHistory();
            }}
            className="text-xs flex items-center gap-1 text-rose-500 hover:text-rose-600 transition-colors py-1 px-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            Clear
          </button>
        )}
      </div>

      <div className="overflow-y-auto max-h-[160px] flex-1 space-y-2 pr-1 custom-scrollbar">
        <AnimatePresence initial={false}>
          {history.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-6">
              <span className="text-xs text-slate-400 font-mono block">No matches recorded yet</span>
              <p className="text-[11px] text-slate-400 mt-1">Play a game to log the results!</p>
            </div>
          ) : (
            history.map((entry) => {
              const isWinX = entry.winner === 'X';
              const isWinO = entry.winner === 'O';
              const isDraw = entry.winner === 'Draw';

              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  className="bg-slate-50/75 dark:bg-slate-900/30 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/50 flex items-center justify-between text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className={`font-semibold capitalize rounded px-1.5 py-0.5 text-[10px] ${
                        entry.mode === 'ai' 
                          ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600' 
                          : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600'
                      }`}>
                        {entry.mode === 'ai' ? 'Vs AI' : '2-Player'}
                      </span>
                      {entry.mode === 'ai' && entry.difficulty && (
                        <span className="font-mono text-[9px] text-slate-400 capitalize bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">
                          {entry.difficulty}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 block font-mono">
                      {entry.timestamp}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className={`font-bold inline-block px-2 py-0.5 rounded-lg text-[11px] ${
                      isDraw
                        ? 'bg-slate-100 text-slate-600'
                        : isWinX
                        ? 'bg-indigo-50 text-indigo-600'
                        : 'bg-rose-50 text-rose-600'
                    }`}>
                      {isDraw ? 'Draw Match' : `${entry.winner} Wins`}
                    </span>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
