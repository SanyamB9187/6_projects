// ============================================================
// FORM VALIDATION APPLICATION — app.js
// ============================================================
// CONCEPTS COVERED:
//   - Regex (Regular Expressions) for pattern matching
//   - Real-time validation on blur and input events
//   - DOM class toggling for valid/invalid states
//   - Preventing default form submission
//   - Password strength scoring
// ============================================================

// ── 1. DOM REFERENCES ─────────────────────────────────────
const form          = document.getElementById('signupForm');
const successMsg    = document.getElementById('successMsg');

const nameInput     = document.getElementById('name');
const emailInput    = document.getElementById('email');
const passwordInput = document.getElementById('password');
const confirmInput  = document.getElementById('confirm');
const termsInput    = document.getElementById('terms');
const togglePwdBtn  = document.getElementById('togglePassword');

const nameError     = document.getElementById('nameError');
const emailError    = document.getElementById('emailError');
const passwordError = document.getElementById('passwordError');
const confirmError  = document.getElementById('confirmError');
const termsError    = document.getElementById('termsError');

const strengthFill  = document.getElementById('strengthFill');
const strengthLabel = document.getElementById('strengthLabel');

// ── 2. VALIDATION RULES ───────────────────────────────────
// Each validator returns an error string (if invalid) or ''
// (empty string = valid). Empty string is falsy in JS.

// NAME: at least 2 characters, letters and spaces only
function validateName(value) {
  const trimmed = value.trim();
  if (!trimmed)               return 'Full name is required.';
  if (trimmed.length < 2)     return 'Name must be at least 2 characters.';
  if (!/^[a-zA-Z\s'-]+$/.test(trimmed)) return 'Name can only contain letters, spaces, hyphens, or apostrophes.';
  return ''; // valid
}

// EMAIL: must match standard email format
// REGEX EXPLAINED: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
//   ^          — start of string
//   [^\s@]+    — one or more chars that are NOT space or @
//   @          — literal @ symbol
//   [^\s@]+    — domain name part
//   \.         — literal dot (escaped)
//   [^\s@]+$   — TLD (com, org, etc.), end of string
function validateEmail(value) {
  const trimmed = value.trim();
  if (!trimmed) return 'Email address is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return '';
}

// PASSWORD: min 8 chars, at least 1 uppercase, 1 lowercase, 1 digit
function validatePassword(value) {
  if (!value)            return 'Password is required.';
  if (value.length < 8)  return 'Password must be at least 8 characters.';
  if (!/[A-Z]/.test(value)) return 'Password must contain at least one uppercase letter.';
  if (!/[a-z]/.test(value)) return 'Password must contain at least one lowercase letter.';
  if (!/[0-9]/.test(value)) return 'Password must contain at least one number.';
  return '';
}

// CONFIRM PASSWORD: must match the password field
function validateConfirm(value) {
  if (!value) return 'Please confirm your password.';
  if (value !== passwordInput.value) return 'Passwords do not match.';
  return '';
}

// TERMS: checkbox must be checked
function validateTerms(checked) {
  if (!checked) return 'You must agree to the terms to continue.';
  return '';
}

// ── 3. SHOW / CLEAR ERROR ────────────────────────────────
// Sets the error message text AND toggles valid/invalid CSS classes.

function showError(input, errorEl, message) {
  errorEl.textContent = message;
  input.classList.add('invalid');
  input.classList.remove('valid');
}

function clearError(input, errorEl) {
  errorEl.textContent = '';
  input.classList.remove('invalid');
  input.classList.add('valid');
}

// ── 4. VALIDATE SINGLE FIELD ─────────────────────────────
// Runs the right validator and shows/clears the error.
// Returns true if valid, false if not.
// This DRY (Don't Repeat Yourself) approach lets us call
// the same logic on blur AND on form submit.

function checkField(input, errorEl, validatorFn, value) {
  const error = validatorFn(value);
  if (error) {
    showError(input, errorEl, error);
    return false;
  } else {
    clearError(input, errorEl);
    return true;
  }
}

// ── 5. PASSWORD STRENGTH METER ───────────────────────────
// Scores the password and updates the strength bar + label.
function updatePasswordStrength(password) {
  let score = 0;

  if (password.length >= 8)        score++;   // Length ok
  if (password.length >= 12)       score++;   // Good length
  if (/[A-Z]/.test(password))      score++;   // Has uppercase
  if (/[0-9]/.test(password))      score++;   // Has number
  if (/[^a-zA-Z0-9]/.test(password)) score++; // Has symbol

  // Reset classes
  strengthFill.className  = 'strength-fill';
  strengthLabel.className = 'strength-label';

  if (!password) {
    strengthFill.style.width = '0';
    strengthLabel.textContent = '';
    return;
  }

  // Apply class based on score
  if (score <= 1)      { strengthFill.classList.add('weak');   strengthLabel.textContent = 'Weak';   strengthLabel.classList.add('weak');   }
  else if (score <= 2) { strengthFill.classList.add('fair');   strengthLabel.textContent = 'Fair';   strengthLabel.classList.add('fair');   }
  else if (score <= 3) { strengthFill.classList.add('good');   strengthLabel.textContent = 'Good';   strengthLabel.classList.add('good');   }
  else                 { strengthFill.classList.add('strong'); strengthLabel.textContent = 'Strong'; strengthLabel.classList.add('strong'); }
}

// ── 6. REAL-TIME VALIDATION (on blur) ────────────────────
// "blur" fires when the user leaves a field (clicks away).
// This gives immediate feedback AFTER they finish typing.
// We don't validate on every keystroke (too noisy for new users).

nameInput.addEventListener('blur',    () => checkField(nameInput,     nameError,     validateName,    nameInput.value));
emailInput.addEventListener('blur',   () => checkField(emailInput,    emailError,    validateEmail,   emailInput.value));
passwordInput.addEventListener('blur',() => checkField(passwordInput, passwordError, validatePassword,passwordInput.value));
confirmInput.addEventListener('blur', () => checkField(confirmInput,  confirmError,  validateConfirm, confirmInput.value));

// ── 7. RE-VALIDATE ON INPUT (after first error is shown) ──
// Once an error is visible, we switch to validating on every
// keystroke so the error clears as soon as the user fixes it.
nameInput.addEventListener('input', () => {
  if (nameInput.classList.contains('invalid')) {
    checkField(nameInput, nameError, validateName, nameInput.value);
  }
});

emailInput.addEventListener('input', () => {
  if (emailInput.classList.contains('invalid')) {
    checkField(emailInput, emailError, validateEmail, emailInput.value);
  }
});

passwordInput.addEventListener('input', () => {
  updatePasswordStrength(passwordInput.value); // Always update strength meter
  if (passwordInput.classList.contains('invalid')) {
    checkField(passwordInput, passwordError, validatePassword, passwordInput.value);
  }
  // Also re-check confirm if it has been touched
  if (confirmInput.value) {
    checkField(confirmInput, confirmError, validateConfirm, confirmInput.value);
  }
});

confirmInput.addEventListener('input', () => {
  if (confirmInput.classList.contains('invalid') || confirmInput.value) {
    checkField(confirmInput, confirmError, validateConfirm, confirmInput.value);
  }
});

// ── 8. TOGGLE PASSWORD VISIBILITY ────────────────────────
togglePwdBtn.addEventListener('click', function() {
  const isPassword = passwordInput.type === 'password';
  passwordInput.type = isPassword ? 'text' : 'password';
  this.textContent   = isPassword ? '🙈' : '👁';
});

// ── 9. FORM SUBMIT HANDLER ────────────────────────────────
// When user clicks "Create Account", we:
//   1. Prevent the default browser form submission (page reload)
//   2. Validate ALL fields at once
//   3. Show errors for any invalid fields
//   4. If ALL valid, show the success message
form.addEventListener('submit', function(event) {
  // CRITICAL: This stops the form from reloading the page.
  // Default browser behavior on submit is to navigate to action URL.
  event.preventDefault();

  // Validate all fields and collect results
  const isNameValid     = checkField(nameInput,     nameError,     validateName,     nameInput.value);
  const isEmailValid    = checkField(emailInput,    emailError,    validateEmail,    emailInput.value);
  const isPasswordValid = checkField(passwordInput, passwordError, validatePassword, passwordInput.value);
  const isConfirmValid  = checkField(confirmInput,  confirmError,  validateConfirm,  confirmInput.value);
  const isTermsValid    = validateTerms(termsInput.checked)
    ? (clearError(termsInput, termsError), true)
    : (showError(termsInput, termsError, validateTerms(termsInput.checked)), false);

  // Only proceed if EVERY field is valid
  const allValid = isNameValid && isEmailValid && isPasswordValid && isConfirmValid && isTermsValid;

  if (allValid) {
    // Show success message
    successMsg.classList.remove('hidden');
    form.reset(); // Clear all form inputs

    // Reset all input styles back to neutral
    [nameInput, emailInput, passwordInput, confirmInput].forEach(inp => {
      inp.classList.remove('valid', 'invalid');
    });
    strengthFill.className  = 'strength-fill';
    strengthLabel.textContent = '';

    // Scroll to top of card to show the success message
    successMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } else {
    // Scroll to first error
    const firstError = form.querySelector('.invalid');
    if (firstError) firstError.focus();
  }
});
