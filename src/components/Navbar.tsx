import React from 'react';
import { Clock, Volume2, VolumeX, Palette, Activity } from 'lucide-react';
import { ThemeConfig } from '../types';
import { playClickSound } from '../utils/audio';

interface NavbarProps {
  currentTheme: ThemeConfig;
  useDegrees: boolean;
  isSoundEnabled: boolean;
  hasHistory: boolean;
  onToggleRadDeg: () => void;
  onToggleSound: () => void;
  onOpenThemeSelector: () => void;
  onOpenHistory: () => void;
  isScientific: boolean;
  onToggleScientific: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTheme,
  useDegrees,
  isSoundEnabled,
  hasHistory,
  onToggleRadDeg,
  onToggleSound,
  onOpenThemeSelector,
  onOpenHistory,
  isScientific,
  onToggleScientific
}) => {
  return (
    <header className={`flex items-center justify-between px-5 py-4 border-b ${currentTheme.borderColorClass} transition-colors duration-300`}>
      {/* Brand Name */}
      <div className="flex items-center space-x-3">
        <div className={`w-7 h-7 rounded-full border ${currentTheme.id === 'cyber-amber' ? 'border-[#FFB000]' : 'border-[#D4AF37]'} flex items-center justify-center transition-all duration-300`}>
          <div className={`w-2 h-2 ${currentTheme.id === 'cyber-amber' ? 'bg-[#FFB000]' : 'bg-[#D4AF37]'} rounded-full`}></div>
        </div>
        <span className={`text-xs uppercase tracking-[0.3em] sm:tracking-[0.4em] font-semibold ${currentTheme.accentClass} transition-colors duration-300`}>
          Calculator+
        </span>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center space-x-3">
        {/* Rad / Deg Toggle Pill */}
        <button
          onClick={() => {
            playClickSound();
            onToggleRadDeg();
          }}
          id="btn-rad-deg-toggle"
          className={`relative flex items-center h-7 w-20 rounded-full p-1 bg-neutral-900/60 border ${currentTheme.borderColorClass} cursor-pointer overflow-hidden transition-all duration-300`}
          title="Toggle Radian / Degree calculation"
        >
          {/* Animated Slider Pill */}
          <div
            className={`absolute top-0.5 bottom-0.5 w-9 rounded-full ${currentTheme.accentBgClass} opacity-90 transition-transform duration-300`}
            style={{
              transform: useDegrees ? 'translateX(0)' : 'translateX(36px)',
            }}
          />
          <span
            className={`absolute left-2.5 text-[9px] font-semibold tracking-wider transition-colors duration-300 ${
              useDegrees ? currentTheme.accentTextClass : 'text-neutral-500'
            }`}
          >
            DEG
          </span>
          <span
            className={`absolute right-2.5 text-[9px] font-semibold tracking-wider transition-colors duration-300 ${
              !useDegrees ? currentTheme.accentTextClass : 'text-neutral-500'
            }`}
          >
            RAD
          </span>
        </button>

        {/* Sound Feedback Toggle */}
        <button
          onClick={() => {
            // Note: playClickSound will respect updated status, but we play it here before toggling for confirmation
            playClickSound();
            onToggleSound();
          }}
          id="btn-sound-toggle"
          className={`p-2 rounded-lg bg-neutral-900/30 border border-transparent hover:${currentTheme.borderColorClass} active:scale-95 transition-all text-neutral-400 hover:${currentTheme.textPrimaryClass}`}
          title={isSoundEnabled ? 'Mute Key Sounds' : 'Unmute Key Sounds'}
        >
          {isSoundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>

        {/* Theme Picker Trigger */}
        <button
          onClick={() => {
            playClickSound();
            onOpenThemeSelector();
          }}
          id="btn-theme-selector"
          className={`p-2 rounded-lg bg-neutral-900/30 border border-transparent hover:${currentTheme.borderColorClass} active:scale-95 transition-all text-neutral-400 hover:${currentTheme.textPrimaryClass} flex items-center space-x-1.5`}
          title="Switch Premium Theme"
        >
          <Palette size={16} />
          <span className={`w-2 h-2 rounded-full ${currentTheme.accentBgClass}`} />
        </button>

        {/* Calculation History Trigger */}
        <button
          onClick={() => {
            playClickSound();
            onOpenHistory();
          }}
          id="btn-history-trigger"
          className="relative p-2 rounded-lg bg-neutral-900/30 border border-transparent hover:border-neutral-800 active:scale-95 transition-all text-neutral-400 hover:text-white"
          title="Calculation History"
        >
          <Clock size={16} />
          {hasHistory && (
            <span className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full ${currentTheme.accentBgClass} animate-pulse`} />
          )}
        </button>

        {/* Scientific mode switcher */}
        <button
          onClick={() => {
            playClickSound();
            onToggleScientific();
          }}
          id="btn-scientific-mode-toggle"
          className={`px-2.5 py-1 text-[10px] uppercase font-bold tracking-wider rounded-md border ${
            isScientific 
              ? `${currentTheme.accentBgClass} ${currentTheme.accentTextClass} border-transparent` 
              : `bg-transparent text-neutral-400 ${currentTheme.borderColorClass} hover:${currentTheme.textPrimaryClass}`
          } transition-all duration-300`}
        >
          Sci ⚙
        </button>
      </div>
    </header>
  );
};
