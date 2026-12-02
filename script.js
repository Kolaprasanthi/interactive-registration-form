const form = document.getElementById('registrationForm');
const formStatus = document.getElementById('formStatus');

const usernameInput = document.getElementById('username');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const confirmPasswordInput = document.getElementById('confirmPassword');


const fields = [
  { input: usernameInput, error: document.getElementById('usernameError') },
  { input: emailInput, error: document.getElementById('emailError') },
  { input: passwordInput, error: document.getElementById('passwordError') },
  { input: confirmPasswordInput, error: document.getElementById('confirmPasswordError') },
];

const USERNAME_KEY = 'savedUsername';


function getErrorMessage(input) {
  const v = input.validity;

  switch (input.id) {
    case 'username':
      if (v.valueMissing) return 'Please enter a username.';
      if (v.tooShort) return `Username must be at least ${input.minLength} characters (currently ${input.value.length}).`;
      if (v.patternMismatch) return 'Use only letters, numbers, and underscores.';
      break;

    case 'email':
      if (v.valueMissing) return 'Please enter your email address.';
      if (v.typeMismatch) return 'Enter a valid email address, like name@example.com.';
      break;

    case 'password':
      if (v.valueMissing) return 'Please enter a password.';
      if (v.tooShort) return `Password must be at least ${input.minLength} characters long.`;
      if (v.patternMismatch) return 'Include an uppercase letter, a lowercase letter, and a number.';
      break;

    case 'confirmPassword':
      if (v.valueMissing) return 'Please confirm your password.';
      if (v.customError) return input.validationMessage; // set in checkPasswordMatch()
      break;
  }
  return '';
}


function validateField({ input, error }) {

  if (input === confirmPasswordInput) checkPasswordMatch();

  const message = getErrorMessage(input);

  error.textContent = message;
  input.classList.toggle('invalid', message !== '');
  input.classList.toggle('valid', message === '');
  input.setAttribute('aria-invalid', message !== '' ? 'true' : 'false');

  return message === '';
}


function checkPasswordMatch() {
  const mismatch =
    confirmPasswordInput.value !== '' &&
    confirmPasswordInput.value !== passwordInput.value;

  confirmPasswordInput.setCustomValidity(mismatch ? 'Passwords do not match.' : '');
}


fields.forEach((field) => {

  field.input.addEventListener('input', () => {
    formStatus.textContent = '';
    validateField(field);


    if (field.input === passwordInput && confirmPasswordInput.value !== '') {
      validateField(fields[3]);
    }
  });

  // 'blur' catches fields the user tabs through without typing (e.g. required).
  field.input.addEventListener('blur', () => validateField(field));
});


form.addEventListener('submit', (event) => {
  // Stop the browser from reloading the page / sending the form.
  event.preventDefault();


  const results = fields.map((field) => validateField(field));
  const allValid = results.every(Boolean);

  if (!allValid) {
    // Move focus to the first invalid field.
    const firstInvalid = fields.find((_, i) => !results[i]);
    firstInvalid.input.focus();
    formStatus.textContent = '';
    return;
  }


  saveUsername(usernameInput.value.trim());
  formStatus.textContent = `Welcome, ${usernameInput.value.trim()}! Your registration was successful.`;

  form.reset();
  fields.forEach(({ input, error }) => {
    input.classList.remove('valid', 'invalid');
    input.removeAttribute('aria-invalid');
    error.textContent = '';
  });
  confirmPasswordInput.setCustomValidity('');
});


function saveUsername(username) {
  try {
    localStorage.setItem(USERNAME_KEY, username);
  } catch (err) {
    console.warn('Could not save username to localStorage:', err);
  }
}

function loadUsername() {
  try {
    return localStorage.getItem(USERNAME_KEY);
  } catch (err) {
    console.warn('Could not read localStorage:', err);
    return null;
  }
}

const savedUsername = loadUsername();
if (savedUsername) {
  usernameInput.value = savedUsername;
}
