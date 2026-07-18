import React from 'react';
import { motion } from 'motion/react';
import { X, Trash2, ArrowLeftRight, Check, CornerDownLeft } from 'lucide-react';
import { ThemeConfig, HistoryItem } from '../types';
import { playClickSound, playOperatorSound } from '../utils/audio';

interface HistorySidebarProps {
  currentTheme: ThemeConfig;
  isOpen: boolean;
  historyList: HistoryItem[];
  onClose: () => void;
  onClearHistory: () => void;
  onLoadHistory: (expression: string, result?: string) => void;
}

export const HistorySidebar: React.FC<HistorySidebarProps> = ({
  currentTheme,
  isOpen,
  historyList,
  onClose,
  onClearHistory,
  onLoadHistory,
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
        initial={{ x: '-100%' }}
        animate={{ x: 0 }}
        exit={{ x: '-100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 220 }}
        className={`absolute top-0 left-0 bottom-0 w-80 max-w-full ${currentTheme.panelClass} border-r ${currentTheme.borderColorClass} p-6 shadow-2xl flex flex-col pointer-events-auto z-10`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-5 border-b border-neutral-800/80 mb-6">
          <h3 className={`text-lg font-light tracking-wide ${currentTheme.textPrimaryClass} flex items-center space-x-2`}>
            <span>Calculation</span>
            <span className="font-semibold">History</span>
          </h3>
          <button
            onClick={() => {
              playClickSound();
              onClose();
            }}
            id="btn-close-history"
            className="p-1.5 rounded-full hover:bg-neutral-800/60 text-neutral-400 hover:text-white transition-all cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Action Controls */}
        {historyList.length > 0 && (
          <div className="flex justify-end mb-4">
            <button
              onClick={() => {
                playOperatorSound();
                onClearHistory();
              }}
              id="btn-clear-all-history"
              className="flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-500 hover:bg-rose-500/10 active:scale-95 transition-all cursor-pointer"
            >
              <Trash2 size={13} />
              <span>Clear All</span>
            </button>
          </div>
        )}

        {/* History List */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-3">
          {historyList.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 py-8">
              <div className="w-16 h-16 rounded-full bg-neutral-900/40 border border-neutral-800 flex items-center justify-center mb-4 text-neutral-600">
                <ClockIconPlaceholder />
              </div>
              <h4 className={`text-sm font-medium ${currentTheme.textPrimaryClass} mb-1`}>
                No calculations yet
              </h4>
              <p className={`text-xs ${currentTheme.textSecondaryClass} leading-relaxed`}>
                Perform simple or scientific operations and find your records stored securely here.
              </p>
            </div>
          ) : (
            historyList.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-neutral-900/30 border border-neutral-800/40 hover:border-neutral-800/90 transition-all duration-200 flex flex-col space-y-2 group"
              >
                {/* Expression */}
                <div className="text-right">
                  <div className="text-neutral-500 text-xs font-mono truncate tracking-tight">
                    {item.expression}
                  </div>
                </div>

                {/* Result */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-neutral-600 font-mono">
                    {item.timestamp}
                  </span>
                  <div className={`text-right font-mono font-medium text-sm ${currentTheme.accentClass}`}>
                    = {item.result}
                  </div>
                </div>

                {/* Quick Action Load Buttons */}
                <div className="flex items-center justify-end space-x-2 pt-1 border-t border-neutral-800/40 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200">
                  <button
                    onClick={() => {
                      playClickSound();
                      onLoadHistory(item.expression);
                    }}
                    id={`btn-use-eq-${item.id}`}
                    className={`text-[10px] px-2 py-1 rounded-md bg-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-700 active:scale-95 transition-all cursor-pointer flex items-center space-x-1`}
                    title="Paste entire expression into display"
                  >
                    <ArrowLeftRight size={10} />
                    <span>Use Eq</span>
                  </button>
                  <button
                    onClick={() => {
                      playClickSound();
                      onLoadHistory(item.result);
                    }}
                    id={`btn-use-ans-${item.id}`}
                    className={`text-[10px] px-2 py-1 rounded-md ${currentTheme.accentBgClass} ${currentTheme.accentTextClass} active:scale-95 transition-all cursor-pointer flex items-center space-x-1`}
                    title="Paste result into display"
                  >
                    <CornerDownLeft size={10} />
                    <span>Use Ans</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer info */}
        <div className="pt-4 border-t border-neutral-800/60 mt-6 text-center">
          <span className={`text-[10px] font-mono tracking-wider ${currentTheme.textSecondaryClass}`}>
            CALCULATOR+ STORAGE
          </span>
        </div>
      </motion.div>
    </div>
  );
};

const ClockIconPlaceholder = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-8 h-8"
  >
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);
