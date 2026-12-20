const form = document.querySelector("#registration-form");
const photoInput = document.querySelector("#ktm-photo");
const dropzone = document.querySelector("#ktm-dropzone");
const filename = document.querySelector("#ktm-filename");
const successDialog = document.querySelector("#registration-success");
const submitButton = form.querySelector('button[type="submit"]');
const fields = [...form.querySelectorAll("input, select")];
const maxPhotoSize = 2 * 1024 * 1024;
let rejectedDrop = "";

const requiredMessages = {
  "full-name": "Masukkan nama lengkap sesuai KTM.",
  nim: "Masukkan NIM.",
  faculty: "Pilih fakultas.",
  "unj-email": "Masukkan email UNJ.",
  password: "Masukkan kata sandi.",
  confirmation: "Ulangi kata sandi.",
  "ktm-photo": "Pilih foto KTM UNJ.",
  agreement: "Setujui syarat dan kebijakan privasi untuk melanjutkan.",
};

function validationMessage(field) {
  if (field === photoInput) {
    if (rejectedDrop) return rejectedDrop;
    const file = photoInput.files[0];
    if (!file) return requiredMessages[field.id];
    if (!file.type.startsWith("image/"))
      return "Pilih file gambar untuk foto KTM.";
    if (file.size >= maxPhotoSize)
      return "Ukuran foto KTM harus kurang dari 2 MB.";
    return "";
  }

  if (
    field.validity.valueMissing ||
    (field.type === "text" && !field.value.trim())
  ) {
    return requiredMessages[field.id];
  }

  if (
    field.type === "email" &&
    (field.validity.typeMismatch ||
      !/@(?:mhs\.)?unj\.ac\.id$/i.test(field.value))
  ) {
    return "Gunakan email @mhs.unj.ac.id atau @unj.ac.id.";
  }

  if (
    field.id === "confirmation" &&
    field.value !== document.querySelector("#password").value
  ) {
    return "Kata sandi tidak sama.";
  }

  return "";
}

function validate(field) {
  const message = validationMessage(field);
  document.getElementById(`${field.id}-error`).textContent = message;
  if (message) field.setAttribute("aria-invalid", "true");
  else field.removeAttribute("aria-invalid");
  return !message;
}

function updatePhoto() {
  filename.textContent = photoInput.files[0]?.name ?? "";
  validate(photoInput);
}

photoInput.addEventListener("change", () => {
  rejectedDrop = "";
  updatePhoto();
});

dropzone.addEventListener("dragover", (event) => {
  if (!event.dataTransfer.types.includes("Files")) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "copy";
  dropzone.classList.add("is-dragging");
});

dropzone.addEventListener("dragleave", (event) => {
  if (!dropzone.contains(event.relatedTarget))
    dropzone.classList.remove("is-dragging");
});

dropzone.addEventListener("drop", (event) => {
  event.preventDefault();
  dropzone.classList.remove("is-dragging");
  const files = event.dataTransfer.files;
  if (!files.length) return;
  rejectedDrop = files.length > 1 ? "Pilih satu foto KTM saja." : "";
  if (rejectedDrop) photoInput.value = "";
  else photoInput.files = files;
  updatePhoto();
});

form.addEventListener("input", (event) => {
  const field = event.target;
  if (!fields.includes(field) || field === photoInput) return;
  if (field.hasAttribute("aria-invalid")) validate(field);
  const confirmation = document.querySelector("#confirmation");
  if (field.id === "password" && confirmation.value) validate(confirmation);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  let firstInvalid;

  for (const field of fields) {
    if (!validate(field) && !firstInvalid) firstInvalid = field;
  }

  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  form.reset();
  filename.textContent = "";
  successDialog.showModal();
});

successDialog.addEventListener("close", () => {
  window.location.assign("./index.html");
});

submitButton.disabled = false;
