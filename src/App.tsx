import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Keyboard, Info, Sparkles, Check, ChevronRight } from 'lucide-react';

import { ThemeConfig, ThemeId, HistoryItem } from './types';
import { THEMES } from './utils/themes';
import { Navbar } from './components/Navbar';
import { Display } from './components/Display';
import { ButtonGrid } from './components/ButtonGrid';
import { HistorySidebar } from './components/HistorySidebar';
import { ThemeSelector } from './components/ThemeSelector';
import { setSoundEnabled, playClickSound, playOperatorSound } from './utils/audio';

function formatResult(value: number): string {
  if (isNaN(value)) return 'Error';
  if (!isFinite(value)) return 'Infinity';
  
  // Clean up floating point representation precision (e.g. 0.1 + 0.2 = 0.3)
  const str = value.toPrecision(14);
  const formatted = parseFloat(str).toString();
  return formatted;
}

export default function App() {
  // --- States ---
  const [expression, setExpression] = useState<string>('');
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const [isScientific, setIsScientific] = useState<boolean>(() => {
    const saved = localStorage.getItem('calculator_plus_scientific');
    return saved ? JSON.parse(saved) : false;
  });

  const [useDegrees, setUseDegrees] = useState<boolean>(() => {
    const saved = localStorage.getItem('calculator_plus_degrees');
    return saved ? JSON.parse(saved) : true;
  });

  const [isSoundEnabled, setIsSoundEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('calculator_plus_sound');
    const enabled = saved ? JSON.parse(saved) : true;
    setSoundEnabled(enabled);
    return enabled;
  });

  const [themeId, setThemeId] = useState<ThemeId>(() => {
    const saved = localStorage.getItem('calculator_plus_theme');
    return (saved as ThemeId) || 'carbon-obsidian';
  });

  const [historyList, setHistoryList] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem('calculator_plus_history');
    return saved ? JSON.parse(saved) : [];
  });

  const [isThemeSelectorOpen, setIsThemeSelectorOpen] = useState<boolean>(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [showShortcuts, setShowShortcuts] = useState<boolean>(false);

  const currentTheme = THEMES[themeId] || THEMES['carbon-obsidian'];

  // --- Real-time Preview Calculation ---
  const updatePreview = useCallback((expr: string, degreesMode: boolean) => {
    if (!expr || expr.trim() === '') {
      setResult('');
      setError(null);
      return;
    }

    try {
      // Do not try to parse if expression ends with incomplete operators or incomplete functions
      const lastChar = expr.trim().slice(-1);
      if (['+', '-', '×', '÷', '^', '%', '('].includes(lastChar)) {
        setResult('');
        return;
      }

      if (
        expr.endsWith('sin') ||
        expr.endsWith('cos') ||
        expr.endsWith('tan') ||
        expr.endsWith('log') ||
        expr.endsWith('ln') ||
        expr.endsWith('sqrt')
      ) {
        setResult('');
        return;
      }

      // Dynamically load parser to evaluate
      import('./utils/calculatorEngine').then(({ CalculatorEngine }) => {
        const engine = new CalculatorEngine(degreesMode);
        const computed = engine.calculate(expr);
        const formatted = formatResult(computed);
        setResult(formatted);
        setError(null);
      }).catch(() => {
        setResult('');
      });
    } catch (e) {
      // Silent on preview during active typing to prevent annoying syntax logs
      setResult('');
    }
  }, []);

  // Sync state to local storage and trigger previews
  useEffect(() => {
    localStorage.setItem('calculator_plus_scientific', JSON.stringify(isScientific));
  }, [isScientific]);

  useEffect(() => {
    localStorage.setItem('calculator_plus_degrees', JSON.stringify(useDegrees));
    updatePreview(expression, useDegrees);
  }, [useDegrees, expression, updatePreview]);

  useEffect(() => {
    localStorage.setItem('calculator_plus_sound', JSON.stringify(isSoundEnabled));
    setSoundEnabled(isSoundEnabled);
  }, [isSoundEnabled]);

  useEffect(() => {
    localStorage.setItem('calculator_plus_theme', themeId);
  }, [themeId]);

  // --- Event Actions ---
  const handleButtonClick = useCallback((value: string) => {
    setExpression((prev) => {
      let updated = prev;
      
      // Auto-insert leading '0' before a decimal if input is empty
      if (value === '.' && prev === '') {
        updated = '0.';
      } 
      // Prevent multiple consecutive decimals in the same number token
      else if (value === '.') {
        // Find the last number block
        const lastNumberMatch = prev.match(/[\d\.]+$/);
        if (lastNumberMatch && lastNumberMatch[0].includes('.')) {
          return prev; // ignore secondary decimals
        }
        updated = prev + value;
      } 
      // General append
      else {
        updated = prev + value;
      }

      setError(null);
      return updated;
    });
  }, []);

  const handleOperatorClick = useCallback((op: string) => {
    setExpression((prev) => {
      if (prev === '') {
        // Allow negative prefix or auto prepend 0 for other operators
        if (op === '-') return '-';
        return '0 ' + op + ' ';
      }

      // Swap operator if expression already ends with an operator to enable fluid correction
      const trimmed = prev.trim();
      const lastThree = prev.slice(-3);
      if ([' + ', ' - ', ' × ', ' ÷ ', ' % ', ' ^ '].includes(lastThree)) {
        return prev.slice(0, -3) + ` ${op} `;
      }

      // Check single character trailing operators
      const lastChar = prev.slice(-1);
      if (['+', '-', '×', '÷', '%', '^'].includes(lastChar)) {
        return prev.slice(0, -1) + `${op}`;
      }

      setError(null);
      return prev + ` ${op} `;
    });
  }, []);

  const handleClear = useCallback(() => {
    setExpression('');
    setResult('');
    setError(null);
  }, []);

  const handleDelete = useCallback(() => {
    setExpression((prev) => {
      if (prev.length === 0) return '';

      // Check smart backspaces for multi-char scientific function tokens
      const matches = [
        { suffix: 'sin(', len: 4 },
        { suffix: 'cos(', len: 4 },
        { suffix: 'tan(', len: 4 },
        { suffix: 'log(', len: 4 },
        { suffix: 'ln(', len: 3 },
        { suffix: 'sqrt(', len: 5 },
        { suffix: '√(', len: 2 },
        { suffix: ' ^ ', len: 3 },
        { suffix: ' + ', len: 3 },
        { suffix: ' - ', len: 3 },
        { suffix: ' × ', len: 3 },
        { suffix: ' ÷ ', len: 3 },
        { suffix: ' % ', len: 3 },
      ];

      for (const match of matches) {
        if (prev.endsWith(match.suffix)) {
          return prev.slice(0, -match.len);
        }
      }

      return prev.slice(0, -1);
    });
    setError(null);
  }, []);

  const handleCalculate = useCallback(() => {
    if (!expression || expression.trim() === '') return;

    // Load engine asynchronously to keep the primary bundle featherlight
    import('./utils/calculatorEngine').then(({ CalculatorEngine }) => {
      try {
        const engine = new CalculatorEngine(useDegrees);
        const computed = engine.calculate(expression);
        const formatted = formatResult(computed);

        // Record entry into local state and localStorage history
        const now = new Date();
        const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const newHistoryItem: HistoryItem = {
          id: Math.random().toString(36).substr(2, 9),
          expression: expression,
          result: formatted,
          timestamp: timeString,
        };

        setHistoryList((prev) => {
          const updated = [newHistoryItem, ...prev].slice(0, 50); // limit to recent 50 entries
          localStorage.setItem('calculator_plus_history', JSON.stringify(updated));
          return updated;
        });

        setExpression(formatted);
        setResult('');
        setError(null);
      } catch (e: any) {
        setError(e.message || 'Syntax Error');
        setResult('');
      }
    });
  }, [expression, useDegrees]);

  const handleClearHistory = useCallback(() => {
    setHistoryList([]);
    localStorage.removeItem('calculator_plus_history');
  }, []);

  const handleLoadHistory = useCallback((expr: string, res?: string) => {
    if (res) {
      setExpression((prev) => prev + res);
    } else {
      setExpression(expr);
    }
    setError(null);
    setIsHistoryOpen(false);
  }, []);

  // --- Keyboard Bindings ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore inputs with active modifier keys (e.g. Cmd+R, Ctrl+C)
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const key = e.key;

      if (key >= '0' && key <= '9') {
        playClickSound();
        handleButtonClick(key);
      } else if (key === '.') {
        playClickSound();
        handleButtonClick('.');
      } else if (key === '(' || key === ')') {
        playClickSound();
        handleButtonClick(key);
      } else if (key === '+') {
        playClickSound();
        handleOperatorClick('+');
      } else if (key === '-') {
        playClickSound();
        handleOperatorClick('-');
      } else if (key === '*' || key.toLowerCase() === 'x') {
        playClickSound();
        handleOperatorClick('×');
      } else if (key === '/') {
        e.preventDefault();
        playClickSound();
        handleOperatorClick('÷');
      } else if (key === '%') {
        playClickSound();
        handleOperatorClick('%');
      } else if (key === '^') {
        playClickSound();
        handleButtonClick('^');
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        playOperatorSound();
        handleCalculate();
      } else if (key === 'Backspace') {
        e.preventDefault();
        playClickSound();
        handleDelete();
      } else if (key === 'Escape') {
        e.preventDefault();
        playClickSound();
        if (isThemeSelectorOpen) {
          setIsThemeSelectorOpen(false);
        } else if (isHistoryOpen) {
          setIsHistoryOpen(false);
        } else {
          handleClear();
        }
      } else if (key.toLowerCase() === 'c') {
        playClickSound();
        handleClear();
      } else if (key.toLowerCase() === 's') {
        playClickSound();
        handleButtonClick('sin(');
      } else if (key.toLowerCase() === 'o') {
        playClickSound();
        handleButtonClick('cos(');
      } else if (key.toLowerCase() === 't') {
        playClickSound();
        handleButtonClick('tan(');
      } else if (key.toLowerCase() === 'l') {
        playClickSound();
        handleButtonClick('log(');
      } else if (key.toLowerCase() === 'r') {
        playClickSound();
        handleButtonClick('√(');
      } else if (key.toLowerCase() === 'p') {
        playClickSound();
        handleButtonClick('π');
      } else if (key.toLowerCase() === 'e') {
        playClickSound();
        handleButtonClick('e');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    handleButtonClick,
    handleOperatorClick,
    handleCalculate,
    handleDelete,
    handleClear,
    isThemeSelectorOpen,
    isHistoryOpen,
  ]);

  return (
    <div className={`min-h-screen ${currentTheme.bgClass} flex flex-col items-center justify-center p-4 sm:p-6 md:p-8 font-sans transition-all duration-500 overflow-x-hidden`}>
      {/* Background Ambience Dots */}
      <div className="absolute inset-0 bg-[radial-gradient(#ffffff03_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

      {/* Primary Calculator Core Card */}
      <div
        className={`relative w-full max-w-md md:max-w-xl rounded-3xl ${currentTheme.panelClass} border ${currentTheme.borderColorClass} shadow-2xl overflow-hidden theme-glow flex flex-col`}
        style={{
          boxShadow: `0 15px 50px -10px ${currentTheme.glowColor}, 0 0 80px -20px ${currentTheme.glowColor}`,
        }}
      >
        {/* Navigation Bar */}
        <Navbar
          currentTheme={currentTheme}
          useDegrees={useDegrees}
          isSoundEnabled={isSoundEnabled}
          hasHistory={historyList.length > 0}
          onToggleRadDeg={() => setUseDegrees(!useDegrees)}
          onToggleSound={() => setIsSoundEnabled(!isSoundEnabled)}
          onOpenThemeSelector={() => setIsThemeSelectorOpen(true)}
          onOpenHistory={() => setIsHistoryOpen(true)}
          isScientific={isScientific}
          onToggleScientific={() => setIsScientific(!isScientific)}
        />

        {/* Display Screen */}
        <Display
          currentTheme={currentTheme}
          expression={expression}
          result={result}
          error={error}
        />

        {/* Tactical Keypad */}
        <div className={`p-4 md:p-6 border-t ${currentTheme.borderColorClass} bg-black/10`}>
          <ButtonGrid
            currentTheme={currentTheme}
            isScientific={isScientific}
            onButtonClick={handleButtonClick}
            onOperatorClick={handleOperatorClick}
            onClear={handleClear}
            onDelete={handleDelete}
            onCalculate={handleCalculate}
          />
        </div>

        {/* Interactive Drawers */}
        <AnimatePresence>
          {isThemeSelectorOpen && (
            <ThemeSelector
              currentTheme={currentTheme}
              isOpen={isThemeSelectorOpen}
              onClose={() => setIsThemeSelectorOpen(false)}
              onSelectTheme={(id) => setThemeId(id)}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isHistoryOpen && (
            <HistorySidebar
              currentTheme={currentTheme}
              isOpen={isHistoryOpen}
              historyList={historyList}
              onClose={() => setIsHistoryOpen(false)}
              onClearHistory={handleClearHistory}
              onLoadHistory={handleLoadHistory}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Decorative Interactive Tooltips / Keyboard Shortcuts Guide */}
      <div className="mt-8 w-full max-w-md flex flex-col items-center">
        <button
          onClick={() => {
            playClickSound();
            setShowShortcuts(!showShortcuts);
          }}
          id="btn-shortcuts-toggle"
          className="flex items-center space-x-1.5 px-4 py-2 rounded-full bg-neutral-900/40 border border-neutral-800/40 hover:border-neutral-800 transition-all text-neutral-400 hover:text-white text-xs cursor-pointer"
        >
          <Keyboard size={13} />
          <span>Physical Keyboard Bindings</span>
          <motion.span
            animate={{ rotate: showShortcuts ? 90 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronRight size={12} />
          </motion.span>
        </button>

        <AnimatePresence>
          {showShortcuts && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -10 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -10 }}
              className="w-full mt-3 overflow-hidden"
            >
              <div className="bg-neutral-900/30 border border-neutral-800/50 rounded-2xl p-4 text-xs text-neutral-400 space-y-2.5 backdrop-blur-sm">
                <div className="flex items-center justify-between font-mono pb-2 border-b border-neutral-800/40 text-[10px] text-neutral-500 tracking-wider">
                  <span>KEYBOARD ENTRY</span>
                  <span>CALCULATOR KEY</span>
                </div>
                <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 font-mono text-[11px]">
                  <div className="flex justify-between border-b border-neutral-800/20 pb-1">
                    <span>0 - 9</span>
                    <span className="text-white">Numbers</span>
                  </div>
                  <div className="flex justify-between border-b border-neutral-800/20 pb-1">
                    <span>+ , - , * , /</span>
                    <span className="text-white">+ , - , × , ÷</span>
                  </div>
                  <div className="flex justify-between border-b border-neutral-800/20 pb-1">
                    <span>Enter or =</span>
                    <span className="text-white">Calculate</span>
                  </div>
                  <div className="flex justify-between border-b border-neutral-800/20 pb-1">
                    <span>Backspace</span>
                    <span className="text-white">DEL</span>
                  </div>
                  <div className="flex justify-between border-b border-neutral-800/20 pb-1">
                    <span>Escape or C</span>
                    <span className="text-white">AC (Clear)</span>
                  </div>
                  <div className="flex justify-between border-b border-neutral-800/20 pb-1">
                    <span>s , o , t</span>
                    <span className="text-white">sin, cos, tan</span>
                  </div>
                  <div className="flex justify-between border-b border-neutral-800/20 pb-1">
                    <span>l , r</span>
                    <span className="text-white">log , √ (Sqrt)</span>
                  </div>
                  <div className="flex justify-between border-b border-neutral-800/20 pb-1">
                    <span>p , e</span>
                    <span className="text-white">π , e</span>
                  </div>
                </div>
                <p className="text-[10px] italic text-center text-neutral-500 pt-1">
                  Type seamlessly with your number pad or keyboard letters anytime.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
