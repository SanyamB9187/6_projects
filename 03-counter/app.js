// ============================================================
// COUNTER APPLICATION — app.js
// ============================================================
// CONCEPTS: State management, DOM updates, classList,
// conditional styling, arrays as history log.
// ============================================================

// ── 1. STATE ──────────────────────────────────────────────
let count   = 0;        // The current counter value
let history = [];       // Array of recent change strings (last 5)

// ── 2. DOM REFERENCES ─────────────────────────────────────
const display      = document.getElementById('display');
const stateLabel   = document.getElementById('stateLabel');
const incrementBtn = document.getElementById('incrementBtn');
const decrementBtn = document.getElementById('decrementBtn');
const resetBtn     = document.getElementById('resetBtn');
const stepInput    = document.getElementById('stepInput');
const historyList  = document.getElementById('historyList');

// ── 3. GET STEP SIZE ─────────────────────────────────────
// Reads the step input value and ensures it's a valid positive number
function getStep() {
  const val = parseInt(stepInput.value, 10);
  // isNaN checks if parsing failed. We fall back to 1 if invalid.
  return isNaN(val) || val < 1 ? 1 : val;
}

// ── 4. UPDATE DISPLAY ────────────────────────────────────
// Called after every count change.
// Updates the number text, applies color class, adds bounce,
// updates the label, and adds to history.
function updateDisplay(change, action) {
  // Set the number text
  display.textContent = count;

  // ── COLOR BASED ON VALUE ──
  // Remove all color classes first, then add the right one
  display.classList.remove('positive', 'negative', 'neutral');
  if (count > 0)      display.classList.add('positive');
  else if (count < 0) display.classList.add('negative');
  else                display.classList.add('neutral');

  // ── STATE LABEL ──
  if (count > 0)      stateLabel.textContent = 'Positive ↑';
  else if (count < 0) stateLabel.textContent = 'Negative ↓';
  else                stateLabel.textContent = 'Neutral';

  // ── BUMP ANIMATION ──
  // Add 'bump' class to trigger CSS scale transform,
  // then remove it after 100ms so it can animate again next click
  display.classList.add('bump');
  setTimeout(() => display.classList.remove('bump'), 100);

  // ── ADD TO HISTORY ──
  if (action) addHistory(action, change);
}

// ── 5. HISTORY LOG ───────────────────────────────────────
// Adds a line to the history. Keeps only last 5 entries.
function addHistory(action, change) {
  const sign = change > 0 ? `+${change}` : `${change}`;

  // Build a description string
  const entry = `${action}: ${sign} → now ${count}`;

  // Add to the beginning of the array (newest first)
  history.unshift(entry);

  // Keep only the 5 most recent entries
  // Array.slice(0, 5) returns elements from index 0 up to (not including) 5
  if (history.length > 5) {
    history = history.slice(0, 5);
  }

  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = '';

  if (history.length === 0) {
    historyList.innerHTML = '<li class="history-empty">No actions yet</li>';
    return;
  }

  history.forEach(function(entry, index) {
    const li = document.createElement('li');
    li.textContent = entry;
    historyList.appendChild(li);
  });
}

// ── 6. CORE ACTIONS ───────────────────────────────────────

function increment() {
  const step = getStep();
  count += step;          // Add step to count
  updateDisplay(step, 'Increment');
}

function decrement() {
  const step = getStep();
  count -= step;          // Subtract step from count
  updateDisplay(-step, 'Decrement');
}

function reset() {
  const previous = count;
  count = 0;
  updateDisplay(-previous, 'Reset');
}

// ── 7. EVENT LISTENERS ────────────────────────────────────
incrementBtn.addEventListener('click', increment);
decrementBtn.addEventListener('click', decrement);
resetBtn.addEventListener('click', reset);

// Keyboard support: + / - keys also work
document.addEventListener('keydown', function(e) {
  if (e.key === '+' || e.key === 'ArrowUp')   increment();
  if (e.key === '-' || e.key === 'ArrowDown') decrement();
  if (e.key === 'r' || e.key === 'R')         reset();
});

// ── 8. INITIAL RENDER ─────────────────────────────────────
updateDisplay(0, null);
renderHistory();
