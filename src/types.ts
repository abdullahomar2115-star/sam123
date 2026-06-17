export type Player = 'X' | 'O';

export type BoardState = (Player | null)[];

export type GameMode = 'local' | 'ai';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface GameStats {
  xWins: number;
  oWins: number;
  draws: number;
}

export interface GameHistoryEntry {
  id: string;
  timestamp: string;
  mode: GameMode;
  difficulty?: Difficulty;
  winner: Player | 'Draw';
}

export interface ThemeColors {
  id: string;
  name: string;
  bg: string;
  cardBg: string;
  borderClass: string;
  accentX: string;
  accentO: string;
  textPrimary: string;
  textSecondary: string;
  gridBg: string;
  gridLines: string;
}
