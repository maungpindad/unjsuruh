const taskSection = document.querySelector("#tugas");
const taskList = document.querySelector("#task-list");
const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#task-search");
const filterButtons = [...document.querySelectorAll("[data-filter]")];
const resultCount = document.querySelector("#result-count");
const emptyState = document.querySelector("#empty-state");
const dialog = document.querySelector("#site-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogDescription = document.querySelector("#dialog-description");

const helpPanels = {
  faq: [
    "Pertanyaan Umum",
    "Pilih kategori atau cari berdasarkan kata kunci. Buka Cari Tugas untuk melihat daftar lengkap atau Post Tugas untuk membuat postingan.",
  ],
  terms: [
    "Syarat & Ketentuan",
    "Ini adalah simulasi untuk presentasi. Tidak ada penugasan, transaksi, atau pembayaran sungguhan.",
  ],
  privacy: [
    "Kebijakan Privasi",
    "Postingan demo disimpan di browser ini. Jangan masukkan data pribadi saat mencoba demo.",
  ],
};

let activeFilter = "all";

function normalize(value) {
  return value
    .toLocaleLowerCase("id-ID")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

function applyFilters() {
  const terms = normalize(searchInput.value)
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  let visibleCount = 0;

  for (const card of taskList.children) {
    const matchesCategory =
      activeFilter === "all" || card.dataset.category === activeFilter;
    const searchableText = normalize(
      [
        ...card.querySelectorAll(
          "h3, .task-description, .task-category, .task-location, .poster-name, .poster-major",
        ),
      ]
        .map((item) => item.textContent)
        .join(" "),
    );
    card.hidden =
      !matchesCategory || !terms.every((term) => searchableText.includes(term));
    if (!card.hidden) visibleCount += 1;
  }

  emptyState.hidden = visibleCount > 0;
  resultCount.textContent = `${visibleCount} tugas ditampilkan.`;
}

function setCategory(category) {
  activeFilter = category;
  for (const button of filterButtons) {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.filter === category),
    );
  }
  applyFilters();
}

function scrollToTasks() {
  taskSection.scrollIntoView({ block: "start" });
}

function clearFilters() {
  searchInput.value = "";
  setCategory("all");
}

for (const button of filterButtons) {
  button.addEventListener("click", () => setCategory(button.dataset.filter));
}
searchInput.addEventListener("input", applyFilters);
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  scrollToTasks();
});
document.querySelector("#reset-filters").addEventListener("click", () => {
  clearFilters();
  filterButtons[0].focus();
});

for (const button of document.querySelectorAll("[data-open]")) {
  button.addEventListener("click", () => {
    const [title, description] = helpPanels[button.dataset.open];
    dialogTitle.textContent = title;
    dialogDescription.textContent = description;
    dialog.showModal();
  });
}

dialog.addEventListener("click", (event) => {
  if (event.target === dialog || event.target.closest("[data-close]"))
    dialog.close();
});

applyFilters();
