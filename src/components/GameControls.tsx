import React from 'react';
import { GameMode, Difficulty, Player, ThemeColors } from '../types';
import { Smartphone, Cpu, Volume2, VolumeX, Eye, Flame, Trash } from 'lucide-react';
import { playTapSound } from '../utils/audio';

interface GameControlsProps {
  gameMode: GameMode;
  onSetGameMode: (mode: GameMode) => void;
  difficulty: Difficulty;
  onSetDifficulty: (diff: Difficulty) => void;
  playerSymbol: Player;
  onSetPlayerSymbol: (symbol: Player) => void;
  muted: boolean;
  onToggleMute: () => void;
  onResetStats: () => void;
  currentTheme: ThemeColors;
}

export const GameControls: React.FC<GameControlsProps> = ({
  gameMode,
  onSetGameMode,
  difficulty,
  onSetDifficulty,
  playerSymbol,
  onSetPlayerSymbol,
  muted,
  onToggleMute,
  onResetStats,
  currentTheme,
}) => {
  return (
    <div className={`p-4 rounded-2xl ${currentTheme.cardBg} border transition-all duration-300 space-y-4`}>
      {/* 1. Play Mode Selector */}
      <div>
        <label className={`text-xs font-semibold uppercase tracking-wider block mb-2 ${currentTheme.textPrimary}`}>
          Play Mode
        </label>
        <div className="grid grid-cols-2 gap-2 bg-slate-100/50 dark:bg-slate-900/30 p-1 rounded-xl">
          <button
            onClick={() => {
              playTapSound();
              onSetGameMode('local');
            }}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              gameMode === 'local'
                ? 'bg-white shadow-xs text-indigo-600 font-bold'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            2-Player
          </button>
          <button
            onClick={() => {
              playTapSound();
              onSetGameMode('ai');
            }}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              gameMode === 'ai'
                ? 'bg-white shadow-xs text-indigo-600 font-bold'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            Vs Computer
          </button>
        </div>
      </div>

      {/* 2. Vs Computer Settings (Only visible when AI mode is active) */}
      {gameMode === 'ai' && (
        <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-3">
          {/* Difficulty Selection */}
          <div>
            <label className={`text-[11px] font-semibold uppercase tracking-wider block mb-2 ${currentTheme.textPrimary}`}>
              AI Strength
            </label>
            <div className="grid grid-cols-3 gap-1 bg-slate-100/50 dark:bg-slate-900/30 p-1 rounded-lg">
              {(['easy', 'medium', 'hard'] as const).map((diff) => (
                <button
                  key={diff}
                  onClick={() => {
                    playTapSound();
                    onSetDifficulty(diff);
                  }}
                  className={`py-1.5 px-2 rounded text-[10px] font-bold capitalize transition-all cursor-pointer ${
                    difficulty === diff
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {diff === 'hard' ? 'Unbeatable' : diff}
                </button>
              ))}
            </div>
          </div>

          {/* Symbol Select (Start as X or O) */}
          <div>
            <label className={`text-[11px] font-semibold uppercase tracking-wider block mb-2 ${currentTheme.textPrimary}`}>
              Your Avatar
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  playTapSound();
                  onSetPlayerSymbol('X');
                }}
                className={`py-1.5 px-3 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  playerSymbol === 'X'
                    ? 'border-indigo-600 bg-indigo-50/10 text-indigo-600 font-bold'
                    : 'border-transparent hover:bg-slate-50'
                }`}
              >
                Play as X (First)
              </button>
              <button
                onClick={() => {
                  playTapSound();
                  onSetPlayerSymbol('O');
                }}
                className={`py-1.5 px-3 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  playerSymbol === 'O'
                    ? 'border-rose-500 bg-rose-50/50 text-rose-500 font-bold'
                    : 'border-transparent hover:bg-slate-50'
                }`}
              >
                Play as O (Second)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Utility Button Strip (Mute + Reset Stats) */}
      <div className="flex gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
        {/* Audio Toggle */}
        <button
          onClick={() => {
            playTapSound();
            onToggleMute();
          }}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 border rounded-xl text-xs font-medium cursor-pointer transition-all ${
            muted
              ? 'border-slate-200 text-slate-400 bg-slate-50 hover:bg-slate-100'
              : 'border-indigo-100 text-indigo-600 bg-indigo-50/50 hover:bg-indigo-50'
          }`}
          title={muted ? 'Unmute game sounds' : 'Mute game sounds'}
        >
          {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          {muted ? 'Silent' : 'Sounds On'}
        </button>

        {/* Wipe stats */}
        <button
          onClick={() => {
            if (confirm('Are you sure you want to reset all game win/loss stats?')) {
              playTapSound();
              onResetStats();
            }
          }}
          className="flex items-center justify-center gap-1.5 py-2 px-3 border border-slate-200 hover:border-rose-200 text-slate-400 hover:text-rose-500 rounded-xl text-xs font-medium cursor-pointer transition-all"
          title="Reset stats scorecard"
        >
          <Trash className="w-3.5 h-3.5" />
          Clear Tally
        </button>
      </div>
    </div>
  );
};
