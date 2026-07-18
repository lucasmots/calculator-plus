import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ThemeConfig } from '../types';

interface DisplayProps {
  currentTheme: ThemeConfig;
  expression: string;
  result: string;
  error: string | null;
}

export const Display: React.FC<DisplayProps> = ({
  currentTheme,
  expression,
  result,
  error,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to the right whenever the expression changes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [expression]);

  // Determine the dynamic font size based on the expression length
  const getFontSizeClass = (text: string) => {
    const len = text.length;
    if (len < 10) return 'text-6xl sm:text-7xl font-extralight';
    if (len < 16) return 'text-4xl sm:text-5xl font-extralight';
    if (len < 24) return 'text-3xl sm:text-4xl font-extralight';
    return 'text-2xl sm:text-3xl font-mono';
  };

  return (
    <div
      className={`relative flex flex-col justify-end items-end px-6 py-8 sm:py-12 min-h-[180px] sm:min-h-[240px] select-all overflow-hidden transition-all duration-300`}
      style={{
        textShadow: `0 0 30px ${currentTheme.glowColor}`
      }}
    >
      {/* Background radial glow */}
      <div 
        className="absolute right-0 top-1/2 -translate-y-1/2 w-48 h-48 rounded-full pointer-events-none blur-[80px] opacity-25 transition-all duration-500"
        style={{
          background: currentTheme.accentClass.includes('text-') ? currentTheme.glowColor : 'rgba(255,255,255,0.05)'
        }}
      />

      {/* Elegant Display Label */}
      <div className={`text-[10px] sm:text-[11px] uppercase tracking-[0.25em] ${currentTheme.textSecondaryClass} mb-4 font-medium select-none`}>
        Current Calculation
      </div>

      {/* Expression container */}
      <div
        ref={scrollRef}
        className="w-full text-right overflow-x-auto scrollbar-none whitespace-nowrap scroll-smooth py-1"
      >
        <span
          id="calculator-expression"
          className={`inline-block transition-all duration-200 tracking-tighter leading-none ${currentTheme.textPrimaryClass} ${getFontSizeClass(expression)}`}
          style={{ fontFamily: expression.length < 24 ? 'Georgia, Cambria, "Times New Roman", Times, serif' : 'var(--font-mono)' }}
        >
          {expression || '0'}
        </span>
      </div>

      {/* Result or Error preview */}
      <div className="h-10 mt-3 sm:mt-5 overflow-hidden w-full flex items-center justify-end">
        <AnimatePresence mode="wait">
          {error ? (
            <motion.span
              key="error"
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="text-red-500 text-lg font-medium font-mono flex items-center space-x-1"
            >
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping mr-2" />
              {error}
            </motion.span>
          ) : result ? (
            <motion.span
              key="result"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className={`text-2xl sm:text-3xl font-light tracking-wide flex items-center gap-3 ${currentTheme.accentClass}`}
            >
              <span className={`text-[10px] uppercase tracking-[0.15em] ${currentTheme.textSecondaryClass} font-sans font-medium`}>Preview</span>
              <span>{result}</span>
            </motion.span>
          ) : (
            <span key="empty" className="h-px" />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
