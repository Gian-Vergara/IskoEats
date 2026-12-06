const form = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");
const togglePw = document.getElementById("togglePw");
const eyeIcon = togglePw.querySelector(".icon-eye");
const eyeOffIcon = togglePw.querySelector(".icon-eye-off");

// ----- Show / hide password (hidden = ••• by default) -----
togglePw.addEventListener("click", () => {
  const show = passwordInput.type === "password";
  passwordInput.type = show ? "text" : "password";
  eyeIcon.hidden = show;
  eyeOffIcon.hidden = !show;
  togglePw.setAttribute("aria-pressed", String(show));
  togglePw.setAttribute("aria-label", show ? "Hide password" : "Show password");
  passwordInput.focus();
});

// ----- Validation -----
function setError(input, box, message) {
  box.textContent = message;
  input.classList.toggle("invalid", Boolean(message));
}

function validate() {
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  let ok = true;

  if (!email) {
    setError(emailInput, emailError, "Enter your email.");
    ok = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError(emailInput, emailError, "Enter a valid email, like juandelacruz@iskolar.edu.ph.");
    ok = false;
  } else {
    setError(emailInput, emailError, "");
  }

  if (!password) {
    setError(passwordInput, passwordError, "Enter your password.");
    ok = false;
  } else {
    setError(passwordInput, passwordError, "");
  }
  return ok;
}

emailInput.addEventListener("input", () => setError(emailInput, emailError, ""));
passwordInput.addEventListener("input", () => setError(passwordInput, passwordError, ""));

// ----- Submit -----
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validate()) return;

  const btn = form.querySelector(".login-btn");
  btn.disabled = true;
  btn.textContent = "LOGGING IN...";

  // Admin registration stays intentionally absent; the first admin is bootstrapped from environment settings.
  IskoEatsAuth.login(emailInput.value.trim(), passwordInput.value)
    .then((account) => {
      IskoEatsAuth.redirectForRole(account.role);
    })
    .catch((error) => {
      passwordError.textContent = error.message;
      passwordInput.classList.add("invalid");
    })
    .finally(() => {
    btn.disabled = false;
    btn.textContent = "LOG IN";
    });
});

// ----- Close button & forgot password (placeholders) -----
document.getElementById("closeBtn").addEventListener("click", () => {
  window.history.length > 1 ? window.history.back() : (window.location.href = "index.html");
});
document.getElementById("forgotLink").addEventListener("click", (e) => {
  e.preventDefault();
  // window.location.href = "forgot-password.html";
});
