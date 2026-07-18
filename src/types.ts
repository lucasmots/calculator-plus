export type ThemeId = 'carbon-obsidian' | 'nordic-slate' | 'emerald-royal' | 'crimson-velvet' | 'cyber-amber';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  bgClass: string;          // Tailwind class for body bg (e.g. bg-[#0A0A0A])
  panelClass: string;       // Panel bg (e.g. bg-[#161616])
  textPrimaryClass: string; // e.g. text-[#FFFFFF]
  textSecondaryClass: string;// e.g. text-[#8E8E93]
  accentClass: string;      // Accent color (e.g. text-[#D4AF37])
  accentBgClass: string;    // Accent background (e.g. bg-[#D4AF37])
  accentHoverClass: string; // Accent background hover
  accentTextClass: string;  // e.g. text-[#000000]
  operatorBgClass: string;  // Operators e.g. bg-[#2C2C2E]
  operatorTextClass: string;// Operators text color
  btnBgClass: string;       // Numbers background e.g. bg-[#1C1C1E]
  btnTextClass: string;     // Numbers text color
  borderColorClass: string; // Borders for display or drawers
  glowColor: string;        // Glow color code
}

export interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: string;
}

export type CalculatorAction =
  | { type: 'APPEND'; value: string }
  | { type: 'SET_OP'; op: string }
  | { type: 'CLEAR' }
  | { type: 'DELETE' }
  | { type: 'CALCULATE' }
  | { type: 'TOGGLE_SCIENTIFIC' }
  | { type: 'TOGGLE_RAD_DEG' }
  | { type: 'SET_THEME'; themeId: ThemeId }
  | { type: 'TOGGLE_SOUND' }
  | { type: 'LOAD_HISTORY'; expression: string; result?: string };
