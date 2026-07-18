export class CalculatorEngine {
  private useDegrees: boolean = true;

  constructor(useDegrees: boolean = true) {
    this.useDegrees = useDegrees;
  }

  public setDegrees(useDegrees: boolean) {
    this.useDegrees = useDegrees;
  }

  /**
   * Cleans the expression to be standard mathematical syntax, inserts implicit multiplication,
   * then evaluates the expression and returns the final numerical result.
   */
  public calculate(expression: string): number {
    if (!expression || expression.trim() === '') {
      throw new Error("Empty expression");
    }

    // Step 1: Pre-process and sanitize visual symbols
    let sanitized = expression
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/√/g, 'sqrt')
      .replace(/π/g, Math.PI.toString())
      .replace(/e/g, Math.E.toString());

    // Step 2: Handle implicit multiplication (e.g., 2(3+4) -> 2*(3+4), 5sqrt(4) -> 5*sqrt(4), (2+3)(4+5) -> (2+3)*(4+5))
    // Digit/Pi/E followed by open parenthesis
    sanitized = sanitized.replace(/(\d+(\.\d+)?|π|e)\s*\(/g, '$1*(');
    // Closing parenthesis followed by digit/Pi/E
    sanitized = sanitized.replace(/\)\s*(\d+(\.\d+)?|π|e)/g, ')*$1');
    // Closing parenthesis followed by opening parenthesis
    sanitized = sanitized.replace(/\)\s*\(/g, ')*(');
    // Digit/Pi/E followed by a function (sqrt, sin, cos, tan, log, ln)
    sanitized = sanitized.replace(/(\d+(\.\d+)?|π|e)\s*(sqrt|sin|cos|tan|log|ln)/ig, '$1*$3');
    // Closing parenthesis followed by a function
    sanitized = sanitized.replace(/\)\s*(sqrt|sin|cos|tan|log|ln)/ig, ')*$1');

    // Step 3: Autocomplete unclosed parentheses
    let openCount = 0;
    let closeCount = 0;
    for (const char of sanitized) {
      if (char === '(') openCount++;
      if (char === ')') closeCount++;
    }
    if (openCount > closeCount) {
      sanitized += ')'.repeat(openCount - closeCount);
    }

    // Step 4: Parse and evaluate
    const parser = new ExpressionParser(sanitized, this.useDegrees);
    return parser.parse();
  }
}

class ExpressionParser {
  private pos = 0;
  private tokens: string[] = [];
  private useDegrees: boolean = true;

  constructor(private input: string, useDegrees: boolean = true) {
    this.useDegrees = useDegrees;
    this.tokenize();
  }

  private tokenize() {
    // Matches: numbers (with decimals), letters/words (for functions like sin, cos, etc.),
    // and operators/parentheses (+, -, *, /, %, ^, (, ))
    const regex = /\d+(\.\d+)?|[a-zA-Z]+|[\+\-\*\/\(\)\^\%]/g;
    this.tokens = this.input.match(regex) || [];
  }

  private peek(): string | null {
    return this.pos < this.tokens.length ? this.tokens[this.pos] : null;
  }

  private consume(): string {
    return this.tokens[this.pos++];
  }

  public parse(): number {
    this.pos = 0;
    if (this.tokens.length === 0) {
      throw new Error("No tokens to parse");
    }
    const val = this.expression();
    if (this.pos < this.tokens.length) {
      throw new Error("Unexpected input: '" + this.tokens[this.pos] + "'");
    }
    if (isNaN(val) || !isFinite(val)) {
      throw new Error("Invalid result");
    }
    return val;
  }

  // expression = term { ("+" | "-") term }
  private expression(): number {
    let val = this.term();
    while (true) {
      const next = this.peek();
      if (next === '+' || next === '-') {
        const op = this.consume();
        const nextVal = this.term();
        if (op === '+') val += nextVal;
        else val -= nextVal;
      } else {
        break;
      }
    }
    return val;
  }

  // term = factor { ("*" | "/" | "%") factor }
  private term(): number {
    let val = this.factor();
    while (true) {
      const next = this.peek();
      if (next === '*' || next === '/' || next === '%') {
        const op = this.consume();
        const nextVal = this.factor();
        if (op === '*') {
          val *= nextVal;
        } else if (op === '/') {
          if (nextVal === 0) {
            throw new Error("Division by zero");
          }
          val /= nextVal;
        } else {
          if (nextVal === 0) {
            throw new Error("Modulo by zero");
          }
          val %= nextVal;
        }
      } else {
        break;
      }
    }
    return val;
  }

  // factor = power [ "^" factor ]
  private factor(): number {
    let val = this.power();
    if (this.peek() === '^') {
      this.consume(); // consume '^'
      const powerVal = this.factor(); // right-associative power
      val = Math.pow(val, powerVal);
    }
    return val;
  }

  // power = { "-" | "+" } primary
  private power(): number {
    let isNegative = false;
    while (this.peek() === '-' || this.peek() === '+') {
      if (this.consume() === '-') {
        isNegative = !isNegative;
      }
    }
    const val = this.primary();
    return isNegative ? -val : val;
  }

  // primary = number | "(" expression ")" | function "(" expression ")" | function primary
  private primary(): number {
    const token = this.peek();
    if (!token) throw new Error("Incomplete expression");

    if (this.isNumber(token)) {
      this.consume();
      return parseFloat(token);
    }

    if (token === '(') {
      this.consume(); // consume '('
      const val = this.expression();
      if (this.peek() !== ')') {
        throw new Error("Unclosed parenthesis");
      }
      this.consume(); // consume ')'
      return val;
    }

    if (this.isFunction(token)) {
      const funcName = this.consume();
      // Handle optional parenthesis: sin(x) or sin x
      let hasParen = false;
      if (this.peek() === '(') {
        this.consume(); // consume '('
        hasParen = true;
      }

      const val = this.expression();

      if (hasParen) {
        if (this.peek() !== ')') {
          throw new Error(`Unclosed parenthesis in ${funcName}`);
        }
        this.consume(); // consume ')'
      }

      return this.applyFunction(funcName, val);
    }

    throw new Error("Invalid symbol: " + token);
  }

  private isNumber(token: string): boolean {
    return !isNaN(parseFloat(token));
  }

  private isFunction(token: string): boolean {
    return ['sin', 'cos', 'tan', 'log', 'ln', 'sqrt'].includes(token.toLowerCase());
  }

  private applyFunction(func: string, arg: number): number {
    switch (func.toLowerCase()) {
      case 'sin': {
        // Clean up small float imprecisions for standard angles
        const angle = this.useDegrees ? (arg * Math.PI) / 180 : arg;
        const res = Math.sin(angle);
        return Math.abs(res) < 1e-14 ? 0 : res;
      }
      case 'cos': {
        const angle = this.useDegrees ? (arg * Math.PI) / 180 : arg;
        const res = Math.cos(angle);
        return Math.abs(res) < 1e-14 ? 0 : res;
      }
      case 'tan': {
        const angle = this.useDegrees ? (arg * Math.PI) / 180 : arg;
        if (Math.abs(Math.cos(angle)) < 1e-14) {
          throw new Error("Undefined tangent");
        }
        const res = Math.tan(angle);
        return Math.abs(res) < 1e-14 ? 0 : res;
      }
      case 'log':
        if (arg <= 0) throw new Error("Logarithm domain error");
        return Math.log10(arg);
      case 'ln':
        if (arg <= 0) throw new Error("Logarithm domain error");
        return Math.log(arg);
      case 'sqrt':
        if (arg < 0) throw new Error("Complex number result");
        return Math.sqrt(arg);
      default:
        throw new Error("Unknown function " + func);
    }
  }
}
