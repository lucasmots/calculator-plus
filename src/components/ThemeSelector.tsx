import React from 'react';
import { motion } from 'motion/react';
import { X, Check } from 'lucide-react';
import { ThemeConfig, ThemeId } from '../types';
import { THEMES } from '../utils/themes';
import { playClickSound } from '../utils/audio';

interface ThemeSelectorProps {
  currentTheme: ThemeConfig;
  isOpen: boolean;
  onClose: () => void;
  onSelectTheme: (themeId: ThemeId) => void;
}

export const ThemeSelector: React.FC<ThemeSelectorProps> = ({
  currentTheme,
  isOpen,
  onClose,
  onSelectTheme,
}) => {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 overflow-hidden pointer-events-none">
      {/* Backdrop overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black pointer-events-auto cursor-pointer"
      />

      {/* Drawer content */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 220 }}
        className={`absolute top-0 right-0 bottom-0 w-80 max-w-full ${currentTheme.panelClass} border-l ${currentTheme.borderColorClass} p-6 shadow-2xl flex flex-col pointer-events-auto z-10`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-5 border-b border-neutral-800/80 mb-6">
          <h3 className={`text-lg font-light tracking-wide ${currentTheme.textPrimaryClass}`}>
            Aesthetic <span className="font-semibold">Themes</span>
          </h3>
          <button
            onClick={() => {
              playClickSound();
              onClose();
            }}
            id="btn-close-theme"
            className="p-1.5 rounded-full hover:bg-neutral-800/60 text-neutral-400 hover:text-white transition-all cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Info */}
        <p className={`text-xs ${currentTheme.textSecondaryClass} mb-5 leading-relaxed`}>
          Select a premium visual preset. Every theme features a custom tailored color palette, haptic glow, and typography pairing.
        </p>

        {/* Theme Grid */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-4">
          {(Object.keys(THEMES) as ThemeId[]).map((id) => {
            const theme = THEMES[id];
            const isSelected = theme.id === currentTheme.id;

            return (
              <button
                key={id}
                onClick={() => {
                  playClickSound();
                  onSelectTheme(id);
                }}
                id={`btn-theme-select-${id}`}
                className={`w-full text-left p-4 rounded-xl border transition-all duration-300 flex items-center justify-between cursor-pointer group ${
                  isSelected
                    ? `${theme.borderColorClass} bg-neutral-900/40 shadow-lg`
                    : 'border-transparent hover:bg-neutral-900/20 hover:border-neutral-800/40'
                }`}
                style={{
                  boxShadow: isSelected ? `0 4px 20px ${theme.glowColor}` : 'none'
                }}
              >
                <div className="flex items-center space-x-3">
                  {/* Visual Theme Color Pill */}
                  <div className={`w-8 h-8 rounded-lg ${theme.bgClass} border border-neutral-800 flex items-center justify-center space-x-0.5 p-1`}>
                    <span className="w-2 h-2 rounded-full bg-neutral-700" />
                    <span className={`w-2.5 h-2.5 rounded-full ${theme.accentBgClass}`} />
                    <span className="w-2 h-2 bg-neutral-600 rounded-sm" />
                  </div>

                  {/* Theme Info */}
                  <div>
                    <h4 className={`text-sm font-medium ${isSelected ? theme.accentClass : theme.textPrimaryClass} group-hover:text-white transition-colors`}>
                      {theme.name}
                    </h4>
                    <span className="text-[10px] text-neutral-500 font-mono">
                      {theme.id === 'carbon-obsidian' ? 'Primary Luxury' : 'Design Preset'}
                    </span>
                  </div>
                </div>

                {/* Selection Checkmark */}
                {isSelected && (
                  <div className={`w-5 h-5 rounded-full ${theme.accentBgClass} flex items-center justify-center text-black`}>
                    <Check size={12} strokeWidth={3} />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-neutral-800/60 mt-6 text-center">
          <span className={`text-[10px] font-mono tracking-widest ${currentTheme.textSecondaryClass} uppercase`}>
            Premium Minimalism
          </span>
        </div>
      </motion.div>
    </div>
  );
};
