const form = document.querySelector("#login-form");
const loginId = document.querySelector("#login-id");
const password = document.querySelector("#login-password");
const remember = document.querySelector("#remember-me");
const passwordToggle = document.querySelector("#password-toggle");
const submit = document.querySelector("#login-submit");
const loginError = document.querySelector("#login-error");
const resetTrigger = document.querySelector("#open-reset");
const resetDialog = document.querySelector("#reset-dialog");
const resetForm = document.querySelector("#reset-form");
const resetEmail = document.querySelector("#reset-email");
const resetConfirmation = document.querySelector("#reset-confirmation");
const resetMessage = resetConfirmation.querySelector(".login-reset-message");
const emailFormat = document.createElement("input");
emailFormat.type = "email";

const demoLoginKey = "unjsuruh:demo-login";
const hour = 60 * 60 * 1000;

function isCampusEmail(value) {
  emailFormat.value = value;
  return (
    !emailFormat.validity.typeMismatch && /@(?:mhs\.)?unj\.ac\.id$/i.test(value)
  );
}

function setFieldError(field, message = "") {
  document.getElementById(`${field.id}-error`).textContent = message;
  if (message) field.setAttribute("aria-invalid", "true");
  else field.removeAttribute("aria-invalid");
  return !message;
}

function validateLoginId() {
  const value = loginId.value.trim();
  if (!value) return setFieldError(loginId, "Masukkan email UNJ atau NIM.");
  if (!/^\d+$/.test(value) && !isCampusEmail(value)) {
    return setFieldError(
      loginId,
      "Gunakan email @mhs.unj.ac.id, @unj.ac.id, atau NIM berupa angka.",
    );
  }
  return setFieldError(loginId);
}

function validatePassword() {
  return setFieldError(
    password,
    password.value.length >= 6
      ? ""
      : "Kata sandi harus terdiri dari minimal 6 karakter.",
  );
}

function setPasswordVisibility(visible) {
  password.type = visible ? "text" : "password";
  passwordToggle.setAttribute("aria-pressed", String(visible));
}

passwordToggle.addEventListener("click", () =>
  setPasswordVisibility(password.type === "password"),
);

loginId.addEventListener("input", () => {
  if (loginId.hasAttribute("aria-invalid")) validateLoginId();
});
password.addEventListener("input", () => {
  if (password.hasAttribute("aria-invalid")) validatePassword();
});

try {
  const previous = JSON.parse(localStorage.getItem(demoLoginKey));
  if (previous?.signedIn && previous.expiresAt > Date.now())
    remember.checked = previous.rememberMe === true;
  else if (previous) localStorage.removeItem(demoLoginKey);
} catch {
  // An unavailable store must not prevent the form from rendering or validating.
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  loginError.hidden = true;
  const validId = validateLoginId();
  const validPassword = validatePassword();
  if (!validId || !validPassword) {
    (validId ? password : loginId).focus();
    return;
  }

  const rememberMe = remember.checked;
  try {
    // This marker is for the prototype only; it is not proof of authentication.
    localStorage.setItem(
      demoLoginKey,
      JSON.stringify({
        signedIn: true,
        rememberMe,
        expiresAt: Date.now() + (rememberMe ? 30 * 24 : 8) * hour,
      }),
    );
  } catch {
    loginError.hidden = false;
    loginError.textContent =
      "Penyimpanan browser tidak tersedia. Izinkan penyimpanan untuk mencoba login demo.";
    return;
  }

  form.reset();
  setPasswordVisibility(false);
  window.location.assign("./index.html");
});

function validateResetEmail() {
  return setFieldError(
    resetEmail,
    isCampusEmail(resetEmail.value.trim())
      ? ""
      : "Gunakan email @mhs.unj.ac.id atau @unj.ac.id.",
  );
}

resetTrigger.addEventListener("click", () => {
  resetForm.reset();
  setFieldError(resetEmail);
  resetForm.hidden = false;
  resetConfirmation.hidden = true;
  resetMessage.textContent = "";
  resetDialog.showModal();
  resetEmail.focus();
});

resetEmail.addEventListener("input", () => {
  if (resetEmail.hasAttribute("aria-invalid")) validateResetEmail();
});

document
  .querySelector("#cancel-reset")
  .addEventListener("click", () => resetDialog.close());

resetForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validateResetEmail()) {
    resetEmail.focus();
    return;
  }

  resetForm.reset();
  resetForm.hidden = true;
  resetConfirmation.hidden = false;
  resetMessage.textContent =
    "Simulasi tautan reset berhasil. Tidak ada email yang dikirim.";
  resetConfirmation.querySelector("button").focus();
});

for (const button of [submit, passwordToggle, resetTrigger])
  button.disabled = false;
