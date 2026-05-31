// ============================================================
// CALCULATOR APPLICATION — app.js
// ============================================================
// ARCHITECTURE: State machine approach.
// The calculator is always in one of these states:
//   'idle'     — waiting for first number input
//   'typing'   — user is entering a number
//   'operated' — operator was pressed, waiting for 2nd number
//   'result'   — equals was pressed, result is showing
//
// STATE object holds everything the calculator needs to know.
// ============================================================

// ── 1. STATE ──────────────────────────────────────────────
const state = {
  currentInput:    '0',   // What's shown on the big display
  previousInput:   '',    // First operand stored before operator press
  operator:        null,  // The pending operator: '+', '-', '*', '/'
  shouldResetNext: false  // After = is pressed, next digit starts fresh
};

// ── 2. DOM REFERENCES ─────────────────────────────────────
const currentDisplay    = document.getElementById('current');
const expressionDisplay = document.getElementById('expression');
const allButtons        = document.querySelectorAll('.btn');

// ── 3. UPDATE DISPLAY ────────────────────────────────────
// Reads state.currentInput and renders it.
// Also adjusts font size for long numbers.
function updateDisplay() {
  let display = state.currentInput;

  // Limit display length to avoid overflow
  if (display.length > 10) {
    display = parseFloat(display).toExponential(4);
  }

  currentDisplay.textContent = display;

  // Shrink text size for long strings
  const len = display.length;
  currentDisplay.classList.remove('small', 'xsmall');
  if (len > 12) currentDisplay.classList.add('xsmall');
  else if (len > 8) currentDisplay.classList.add('small');
}

// ── 4. HANDLE DIGIT ──────────────────────────────────────
// Called when a number button (0-9) is pressed.
function handleDigit(digit) {
  // If the result was just shown, start fresh on next digit
  if (state.shouldResetNext) {
    state.currentInput   = digit;
    state.shouldResetNext = false;
  } else {
    // Prevent multiple leading zeros ("000" → just "0")
    if (state.currentInput === '0') {
      state.currentInput = digit; // Replace the zero
    } else {
      // Limit to 12 digits to prevent display overflow
      if (state.currentInput.length < 12) {
        state.currentInput += digit; // Append the digit
      }
    }
  }

  updateDisplay();
}

// ── 5. HANDLE DECIMAL ────────────────────────────────────
// Ensures only one decimal point can be added.
function handleDecimal() {
  if (state.shouldResetNext) {
    state.currentInput   = '0.';
    state.shouldResetNext = false;
    updateDisplay();
    return;
  }

  // Only add '.' if there isn't one already
  if (!state.currentInput.includes('.')) {
    state.currentInput += '.';
    updateDisplay();
  }
}

// ── 6. HANDLE OPERATOR ───────────────────────────────────
// Called when +, -, *, / is pressed.
// If there was already a pending operation, calculate it first
// (allows chaining: 5 + 3 * 2 without pressing = each time)
function handleOperator(op) {
  // If we already have a pending operator and new input,
  // calculate the intermediate result first
  if (state.operator && !state.shouldResetNext) {
    calculate();
  }

  // Store the current number as the "first operand"
  state.previousInput  = state.currentInput;
  state.operator       = op;
  state.shouldResetNext = true; // Next digit should start fresh

  // Update expression display to show "12 +"
  const opSymbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  expressionDisplay.textContent = `${state.previousInput} ${opSymbols[op]}`;

  // Highlight active operator button
  allButtons.forEach(btn => btn.classList.remove('selected'));
  const activeBtn = document.querySelector(`[data-value="${op}"]`);
  if (activeBtn) activeBtn.classList.add('selected');
}

// ── 7. CALCULATE ─────────────────────────────────────────
// Performs the actual arithmetic.
// Called when = is pressed OR when a second operator is pressed.
function calculate() {
  if (!state.operator || !state.previousInput) return;

  const a = parseFloat(state.previousInput);
  const b = parseFloat(state.currentInput);

  let result;

  // switch/case: cleaner than long if/else for multiple conditions
  switch (state.operator) {
    case '+': result = a + b; break;
    case '-': result = a - b; break;
    case '*': result = a * b; break;
    case '/':
      // Guard against division by zero!
      if (b === 0) {
        state.currentInput   = 'Error';
        state.operator       = null;
        state.previousInput  = '';
        state.shouldResetNext = true;
        updateDisplay();
        expressionDisplay.textContent = 'Cannot divide by 0';
        return;
      }
      result = a / b;
      break;
    default:
      return;
  }

  // Round to avoid floating point issues like 0.1 + 0.2 = 0.30000000000000004
  // toFixed(10) then parseFloat removes trailing zeros
  result = parseFloat(result.toFixed(10));

  // Show the completed expression: "12 + 5 ="
  const opSymbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  expressionDisplay.textContent =
    `${state.previousInput} ${opSymbols[state.operator]} ${state.currentInput} =`;

  // Update state
  state.currentInput   = String(result);
  state.operator       = null;
  state.previousInput  = '';
  state.shouldResetNext = true; // Next keypress starts a new calculation

  // Un-highlight operator buttons
  allButtons.forEach(btn => btn.classList.remove('selected'));

  updateDisplay();
}

// ── 8. HANDLE CLEAR (AC) ─────────────────────────────────
function handleClear() {
  state.currentInput   = '0';
  state.previousInput  = '';
  state.operator       = null;
  state.shouldResetNext = false;
  expressionDisplay.textContent = '';
  allButtons.forEach(btn => btn.classList.remove('selected'));
  updateDisplay();
}

// ── 9. TOGGLE SIGN ───────────────────────────────────────
function handleToggleSign() {
  if (state.currentInput === '0' || state.currentInput === 'Error') return;
  // If starts with '-', remove it; otherwise add it
  if (state.currentInput.startsWith('-')) {
    state.currentInput = state.currentInput.slice(1);
  } else {
    state.currentInput = '-' + state.currentInput;
  }
  updateDisplay();
}

// ── 10. PERCENT ──────────────────────────────────────────
function handlePercent() {
  const val = parseFloat(state.currentInput);
  if (isNaN(val)) return;
  state.currentInput = String(val / 100);
  updateDisplay();
}

// ── 11. ROUTE BUTTON CLICKS ──────────────────────────────
// Single click handler on the whole .buttons grid (delegation)
document.querySelector('.buttons').addEventListener('click', function(e) {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  const type  = btn.dataset.type;
  const value = btn.dataset.value;

  switch (type) {
    case 'digit':      handleDigit(value);    break;
    case 'operator':   handleOperator(value); break;
    case 'equals':     calculate();           break;
    case 'clear':      handleClear();         break;
    case 'decimal':    handleDecimal();       break;
    case 'toggleSign': handleToggleSign();    break;
    case 'percent':    handlePercent();       break;
  }
});

// ── 12. KEYBOARD SUPPORT ─────────────────────────────────
document.addEventListener('keydown', function(e) {
  if (e.key >= '0' && e.key <= '9') handleDigit(e.key);
  else if (e.key === '.')            handleDecimal();
  else if (e.key === '+')            handleOperator('+');
  else if (e.key === '-')            handleOperator('-');
  else if (e.key === '*')            handleOperator('*');
  else if (e.key === '/')            { e.preventDefault(); handleOperator('/'); }
  else if (e.key === 'Enter' || e.key === '=') calculate();
  else if (e.key === 'Escape')       handleClear();
  else if (e.key === 'Backspace')    {
    // Delete last character
    if (state.currentInput.length > 1) {
      state.currentInput = state.currentInput.slice(0, -1);
    } else {
      state.currentInput = '0';
    }
    updateDisplay();
  }
});

// ── 13. INITIAL RENDER ────────────────────────────────────
updateDisplay();
