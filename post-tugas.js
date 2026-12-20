const form = document.querySelector("#post-form");
const title = document.querySelector("#post-title");
const fee = document.querySelector("#post-fee");
const deadline = document.querySelector("#post-deadline");
const description = document.querySelector("#post-description");
const milestoneList = document.querySelector("#post-milestones");
const milestoneTemplate = document.querySelector("#post-milestone-template");
const addMilestoneButton = document.querySelector("#post-add-milestone");
const fileInput = document.querySelector("#post-attachment");
const dropzone = document.querySelector("#post-dropzone");
const fileRow = document.querySelector("#post-file");
const filename = document.querySelector("#post-filename");
const fileError = document.querySelector("#post-attachment-error");
const saveError = document.querySelector("#post-save-error");
const submitButton = document.querySelector("#publish-task");
const confirmation = document.querySelector("#post-confirmation");
let attachmentName = "";

const digitsOnly = (value) => value.replace(/\D/g, "");

function formatFee() {
  const oldValue = fee.value;
  const oldDigits = digitsOnly(oldValue);
  const digits = oldDigits.replace(/^0+(?=\d)/, "");
  const digitsBeforeCaret =
    digitsOnly(oldValue.slice(0, fee.selectionStart)).length -
    (oldDigits.length - digits.length);
  const formatted = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  if (formatted === oldValue) return;
  fee.value = formatted;
  let caret = 0;
  let count = 0;
  while (caret < formatted.length && count < digitsBeforeCaret) {
    if (formatted[caret] !== ".") count++;
    caret++;
  }
  fee.setSelectionRange(caret, caret);
}

fee.addEventListener("input", formatFee);

function labelMilestoneRows() {
  for (const [index, row] of Array.from(milestoneList.children).entries()) {
    row
      .querySelector("input")
      .setAttribute("aria-label", `Judul tahapan ${index + 1}`);
    row
      .querySelector("button")
      .setAttribute("aria-label", `Hapus tahapan ${index + 1}`);
  }
}

function addMilestone() {
  milestoneList.append(milestoneTemplate.content.cloneNode(true));
  labelMilestoneRows();
  return milestoneList.lastElementChild.querySelector("input");
}

addMilestone();
addMilestoneButton.addEventListener("click", () => addMilestone().focus());
milestoneList.addEventListener("click", (event) => {
  const remove = event.target.closest("[data-remove-milestone]");
  if (!remove) return;
  const row = remove.closest("li");
  const nextRow = row.nextElementSibling ?? row.previousElementSibling;
  row.remove();
  labelMilestoneRows();
  (nextRow?.querySelector("input") ?? addMilestoneButton).focus();
});

function setAttachment(file) {
  attachmentName = file?.name ?? "";
  filename.textContent = attachmentName;
  fileRow.hidden = !attachmentName;
  fileError.textContent = "";
}

fileInput.addEventListener("change", () => setAttachment(fileInput.files[0]));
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
  if (files.length > 1) {
    fileError.textContent = "Pilih satu file pendukung saja.";
    return;
  }
  fileInput.value = "";
  setAttachment(files[0]);
});
document.querySelector("#remove-attachment").addEventListener("click", () => {
  fileInput.value = "";
  setAttachment();
  fileInput.focus();
});

function validate(field) {
  let error = "";
  if (field === title && !field.value.trim())
    error = "Masukkan judul tugas atau bantuan.";
  if (field === description && !field.value.trim())
    error = "Masukkan deskripsi tugas.";
  if (field === fee) {
    const price = Number(digitsOnly(field.value));
    if (!Number.isSafeInteger(price) || price <= 0)
      error = "Masukkan nominal fee yang valid, lebih dari Rp 0.";
  }
  if (
    field === deadline &&
    (!field.value || !Number.isFinite(Date.parse(field.value)))
  ) {
    error = "Pilih tanggal dan jam tenggat waktu.";
  }
  document.getElementById(`${field.id}-error`).textContent = error;
  if (error) field.setAttribute("aria-invalid", "true");
  else field.removeAttribute("aria-invalid");
  return !error;
}

const requiredFields = [title, fee, deadline, description];
for (const field of requiredFields) {
  field.addEventListener("input", () => {
    if (field.hasAttribute("aria-invalid")) validate(field);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;
  saveError.textContent = "";
  const invalidFields = requiredFields.filter((field) => !validate(field));
  if (invalidFields.length) {
    invalidFields[0].focus();
    return;
  }

  const details = new FormData(form);
  const createdAt = Date.now();
  const id =
    globalThis.crypto?.randomUUID?.() ??
    `${createdAt}-${Math.random().toString(36).slice(2)}`;
  try {
    taskStorage.publish({
      id: `post-${id}`,
      createdAt,
      title: title.value.trim(),
      category: details.get("category"),
      location: details.get("location"),
      price: Number(digitsOnly(fee.value)),
      deadline: deadline.value,
      description: description.value.trim(),
      attachmentName,
      milestones: details
        .getAll("milestones")
        .map((value) => value.trim())
        .filter(Boolean),
    });
  } catch {
    saveError.textContent =
      "Tugas belum tersimpan. Periksa izin penyimpanan browser lalu coba lagi.";
    return;
  }

  submitButton.disabled = true;
  confirmation.showModal();
});

confirmation.addEventListener("close", () =>
  window.location.assign("./cari-tugas.html"),
);
submitButton.disabled = false;
