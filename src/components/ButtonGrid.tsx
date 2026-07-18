import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ThemeConfig } from '../types';
import { playClickSound, playOperatorSound } from '../utils/audio';

interface ButtonGridProps {
  currentTheme: ThemeConfig;
  isScientific: boolean;
  onButtonClick: (value: string) => void;
  onOperatorClick: (op: string) => void;
  onClear: () => void;
  onDelete: () => void;
  onCalculate: () => void;
}

export const ButtonGrid: React.FC<ButtonGridProps> = ({
  currentTheme,
  isScientific,
  onButtonClick,
  onOperatorClick,
  onClear,
  onDelete,
  onCalculate,
}) => {
  // Scientific keys list
  const scientificKeys = [
    { label: '(', action: () => onButtonClick('('), isSpecial: true },
    { label: ')', action: () => onButtonClick(')'), isSpecial: true },
    { label: '√', action: () => onButtonClick('√('), isSpecial: true },
    { label: 'x²', action: () => onButtonClick('^2'), isSpecial: true },
    { label: 'sin', action: () => onButtonClick('sin('), isSpecial: true },
    { label: 'cos', action: () => onButtonClick('cos('), isSpecial: true },
    { label: 'tan', action: () => onButtonClick('tan('), isSpecial: true },
    { label: 'x^y', action: () => onButtonClick('^'), isSpecial: true },
    { label: 'log', action: () => onButtonClick('log('), isSpecial: true },
    { label: 'ln', action: () => onButtonClick('ln('), isSpecial: true },
    { label: 'π', action: () => onButtonClick('π'), isSpecial: true },
    { label: 'e', action: () => onButtonClick('e'), isSpecial: true },
  ];

  // Basic keys layout
  const basicRows = [
    [
      { label: 'AC', action: onClear, isClear: true },
      { label: 'DEL', action: onDelete, isDel: true },
      { label: '%', action: () => onOperatorClick('%'), isOperator: true },
      { label: '÷', action: () => onOperatorClick('÷'), isOperator: true },
    ],
    [
      { label: '7', action: () => onButtonClick('7') },
      { label: '8', action: () => onButtonClick('8') },
      { label: '9', action: () => onButtonClick('9') },
      { label: '×', action: () => onOperatorClick('×'), isOperator: true },
    ],
    [
      { label: '4', action: () => onButtonClick('4') },
      { label: '5', action: () => onButtonClick('5') },
      { label: '6', action: () => onButtonClick('6') },
      { label: '-', action: () => onOperatorClick('-'), isOperator: true },
    ],
    [
      { label: '1', action: () => onButtonClick('1') },
      { label: '2', action: () => onButtonClick('2') },
      { label: '3', action: () => onButtonClick('3') },
      { label: '+', action: () => onOperatorClick('+'), isOperator: true },
    ],
    [
      { label: '0', action: () => onButtonClick('0'), isZero: true },
      { label: '.', action: () => onButtonClick('.') },
      { label: '=', action: onCalculate, isEqual: true },
    ],
  ];

  // Custom styling utility for keys
  const getKeyStyles = (btn: {
    label: string;
    isOperator?: boolean;
    isClear?: boolean;
    isDel?: boolean;
    isEqual?: boolean;
    isSpecial?: boolean;
  }) => {
    if (btn.isEqual) {
      return `${currentTheme.accentBgClass} ${currentTheme.accentTextClass} text-3xl font-medium rounded-full shadow-lg`;
    }
    if (btn.isOperator) {
      return `${currentTheme.operatorBgClass} ${currentTheme.operatorTextClass} text-2xl font-light rounded-full transition-all duration-300`;
    }
    if (btn.isClear || btn.isDel) {
      return `${currentTheme.operatorBgClass} ${currentTheme.textPrimaryClass} text-lg font-light rounded-full`;
    }
    if (btn.isSpecial) {
      return `${currentTheme.btnBgClass} ${currentTheme.textSecondaryClass} hover:text-white border ${currentTheme.borderColorClass} text-[13px] rounded-2xl transition-colors`;
    }
    return `${currentTheme.btnBgClass} ${currentTheme.textPrimaryClass} text-2xl font-light border ${currentTheme.borderColorClass} rounded-full`;
  };

  return (
    <div className="w-full">
      <div className={`grid grid-cols-1 ${isScientific ? 'md:grid-cols-6' : 'md:grid-cols-4'} gap-4 w-full`}>
        {/* Scientific Mode Left Side Drawer / Slide Down Panel */}
        <AnimatePresence>
          {isScientific && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, x: -20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95, x: -20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="col-span-1 md:col-span-2 p-4 bg-[#111111]/80 rounded-3xl border border-neutral-800/60 overflow-hidden"
            >
              <div className="grid grid-cols-2 gap-3 h-full">
                {scientificKeys.map((btn) => (
                  <motion.button
                    key={btn.label}
                    whileHover={{ scale: 1.04, y: -1 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      playClickSound();
                      btn.action();
                    }}
                    id={`btn-sci-${btn.label.replace('²', '2').replace('^', 'pow')}`}
                    className={`flex items-center justify-center h-12 md:h-14 rounded-2xl cursor-pointer transition-colors duration-200 ${getKeyStyles(btn)}`}
                  >
                    {btn.label}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Basic Keypad Panel */}
        <div className={`col-span-1 ${isScientific ? 'md:col-span-4' : 'md:col-span-4'} flex flex-col gap-2 md:gap-3 p-1`}>
          {basicRows.map((row, rowIndex) => (
            <div key={rowIndex} className="flex gap-2 md:gap-3 w-full">
              {row.map((btn) => {
                const isDoubleWidth = btn.isZero;

                return (
                  <motion.button
                    key={btn.label}
                    whileHover={{ scale: 1.03, y: -1 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      if (btn.isEqual) {
                        playOperatorSound();
                      } else {
                        playClickSound();
                      }
                      btn.action();
                    }}
                    id={`btn-basic-${btn.label}`}
                    className={`flex items-center justify-center h-12 md:h-14 cursor-pointer transition-all duration-200 ${getKeyStyles(
                      btn
                    )}`}
                    style={{
                      flex: isDoubleWidth ? '2' : '1',
                      boxShadow: btn.isEqual ? `0 4px 15px ${currentTheme.glowColor}` : 'none',
                    }}
                  >
                    {btn.label}
                  </motion.button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
