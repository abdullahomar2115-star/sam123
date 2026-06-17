import React from 'react';
import { ThemeColors } from '../types';
import { Palette } from 'lucide-react';

interface ThemeSelectorProps {
  themes: ThemeColors[];
  currentTheme: ThemeColors;
  onSelectTheme: (id: string) => void;
}

export const ThemeSelector: React.FC<ThemeSelectorProps> = ({
  themes,
  currentTheme,
  onSelectTheme,
}) => {
  return (
    <div className={`p-4 rounded-2xl ${currentTheme.cardBg} border transition-all duration-300`}>
      <div className="flex items-center gap-2 mb-3">
        <Palette className="w-4 h-4 text-slate-500" />
        <h3 className={`text-xs font-semibold uppercase tracking-wider ${currentTheme.textPrimary}`}>
          Visual Style
        </h3>
      </div>
      
      <div className="grid grid-cols-2 gap-2">
        {themes.map((t) => {
          const isActive = t.id === currentTheme.id;
          return (
            <button
              key={t.id}
              onClick={() => onSelectTheme(t.id)}
              className={`flex items-center justify-between p-2 rounded-xl text-left border transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'border-indigo-500 bg-indigo-50/10'
                  : 'border-transparent hover:bg-slate-50/50'
              }`}
            >
              <span className={`text-sm font-medium ${currentTheme.textPrimary}`}>
                {t.name}
              </span>
              <div className="flex gap-1">
                <div
                  className={`w-3.5 h-3.5 rounded-full`}
                  style={{
                    backgroundColor: t.id === 'slate' ? '#4f46e5' : t.id === 'cyber' ? '#06b6d4' : t.id === 'forest' ? '#047857' : '#f97316'
                  }}
                />
                <div
                  className={`w-3.5 h-3.5 rounded-full`}
                  style={{
                    backgroundColor: t.id === 'slate' ? '#f43f5e' : t.id === 'cyber' ? '#ec4899' : t.id === 'forest' ? '#f59e0b' : '#7c3aed'
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
