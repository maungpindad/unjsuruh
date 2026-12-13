const taskSection = document.querySelector('#tugas');
const taskList = document.querySelector('#task-list');
const taskPrototype = taskList.firstElementChild.cloneNode(true);
const searchForm = document.querySelector('#search-form');
const searchInput = document.querySelector('#task-search');
const filterButtons = [...document.querySelectorAll('[data-filter]')];
const resultCount = document.querySelector('#result-count');
const emptyState = document.querySelector('#empty-state');
const notification = document.querySelector('#notification');
const dialog = document.querySelector('#site-dialog');
const dialogTitle = document.querySelector('#dialog-title');
const dialogDescription = document.querySelector('#dialog-description');
const dialogContent = document.querySelector('#dialog-content');
const rupiah = new Intl.NumberFormat('id-ID');

const panels = {
  post: ['Post Tugas', 'Isi rincian tugas untuk menambahkannya ke daftar demo.'],
  take: ['Ambil Tugas', 'Konfirmasi untuk menandai tugas ini sudah diambil dalam demo.'],
  ranking: ['Leaderboard Mingguan', 'Peringkat mahasiswa teraktif berdasarkan penyelesaian tugas dan rating.'],
  faq: ['Pertanyaan Umum', 'Pilih kategori atau cari berdasarkan kata kunci. Kamu bisa mencoba membuat postingan dan mengambil tugas tanpa akun.'],
  terms: ['Syarat & Ketentuan', 'Ini adalah simulasi untuk presentasi. Tidak ada penugasan, transaksi, atau pembayaran sungguhan.'],
  privacy: ['Kebijakan Privasi', 'Perubahan tugas hanya berlaku selama halaman ini terbuka. Jangan masukkan data pribadi saat mencoba demo.'],
};

let activeFilter = 'all';
let selectedTask = null;
let toastTimer;

function normalize(value) {
  return value.toLocaleLowerCase('id-ID').normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

function applyFilters() {
  const terms = normalize(searchInput.value).trim().split(/\s+/).filter(Boolean);
  let visibleCount = 0;

  for (const card of taskList.children) {
    const matchesCategory = activeFilter === 'all' || card.dataset.category === activeFilter;
    const searchableText = normalize([...card.querySelectorAll('h3, .task-description, .task-category, .task-location, .poster-name, .poster-major')]
      .map((item) => item.textContent).join(' '));
    card.hidden = !matchesCategory || !terms.every((term) => searchableText.includes(term));
    if (!card.hidden) visibleCount += 1;
  }

  emptyState.hidden = visibleCount > 0;
  resultCount.textContent = `${visibleCount} tugas ditampilkan.`;
}

function setCategory(category) {
  activeFilter = category;
  for (const button of filterButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  }
  applyFilters();
}

function scrollToTasks() {
  taskSection.scrollIntoView({ block: 'start' });
}

function clearFilters() {
  searchInput.value = '';
  setCategory('all');
}

for (const button of filterButtons) {
  button.addEventListener('click', () => setCategory(button.dataset.filter));
}
searchInput.addEventListener('input', applyFilters);
searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  scrollToTasks();
});
document.querySelector('#reset-filters').addEventListener('click', () => {
  clearFilters();
  filterButtons[0].focus();
});

function showNotification(message) {
  clearTimeout(toastTimer);
  notification.textContent = message;
  toastTimer = setTimeout(() => { notification.textContent = ''; }, 4200);
}

function openPanel(kind, trigger) {
  const [title, description] = panels[kind];
  const template = document.querySelector(`#${kind}-template`);
  dialogTitle.textContent = title;
  dialogDescription.textContent = description;
  dialogContent.replaceChildren();
  if (template) dialogContent.append(template.content.cloneNode(true));

  if (kind === 'take') {
    selectedTask = trigger.closest('.task-card');
    dialogContent.querySelector('.task-summary strong').textContent = selectedTask.querySelector('h3').textContent;
    dialogContent.querySelector('.task-summary span').textContent = selectedTask.querySelector('.task-price').textContent;
  }

  dialog.showModal();
  if (kind === 'post') dialogContent.querySelector('[name="title"]').focus();
}

document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-open]');
  if (trigger && trigger.getAttribute('aria-disabled') !== 'true') {
    openPanel(trigger.dataset.open, trigger);
  }
});

dialog.addEventListener('click', (event) => {
  if (event.target === dialog || event.target.closest('[data-close]')) {
    dialog.close();
    return;
  }
  if (!event.target.closest('[data-confirm]') || !selectedTask) return;

  const button = selectedTask.querySelector('[data-open="take"]');
  const status = selectedTask.querySelector('.task-status');
  status.textContent = 'Diambil';
  status.classList.remove('sr-only');
  button.textContent = 'Sudah Diambil';
  button.setAttribute('aria-disabled', 'true');
  dialog.close();
  showNotification('Tugas sudah diambil dalam demo.');
});

dialog.addEventListener('close', () => {
  selectedTask = null;
  dialogContent.replaceChildren();
});

dialog.addEventListener('input', (event) => {
  if (event.target.matches('[name="title"], [name="description"]')) {
    event.target.setCustomValidity('');
  }
});

dialog.addEventListener('submit', (event) => {
  const form = event.target;
  if (form.id !== 'post-form') return;
  event.preventDefault();

  const data = new FormData(form);
  for (const name of ['title', 'description']) {
    if (!data.get(name).trim()) {
      const field = form.elements.namedItem(name);
      field.setCustomValidity('Kolom ini tidak boleh kosong.');
      field.reportValidity();
      return;
    }
  }

  const category = data.get('category');
  const categoryLabel = filterButtons.find((button) => button.dataset.filter === category).textContent;
  const card = taskPrototype.cloneNode(true);
  const heading = card.querySelector('h3');
  card.dataset.category = category;
  heading.textContent = data.get('title').trim();
  card.querySelector('.task-category').textContent = categoryLabel;
  card.querySelector('.task-description').textContent = data.get('description').trim();
  card.querySelector('.task-price').textContent = `Rp ${rupiah.format(Number(data.get('price')))}`;
  card.querySelector('.task-place').hidden = true;
  card.querySelector('.task-status').classList.remove('sr-only');
  card.querySelector('.deadline span').textContent = 'Baru diposting';
  card.querySelector('.avatar').textContent = 'KM';
  card.querySelector('.poster-name').textContent = 'Kamu';
  card.querySelector('.poster-major').textContent = 'Postingan demo';

  taskList.prepend(card);
  clearFilters();
  dialog.close();
  scrollToTasks();
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  showNotification('Postingan ditambahkan ke daftar demo.');
});

applyFilters();
