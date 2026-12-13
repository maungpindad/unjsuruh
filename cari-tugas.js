const categories = {
  print: 'Print & Antar', titip: 'Titip Beli', antar: 'Antar Barang', ketik: 'Ketik & Edit',
  desain: 'Desain Grafis', data: 'Olah Data', sayembara: 'Sayembara',
};
const tasks = [
  {
    category: 'print', title: 'Print & Antar Dokumen ke Gedung M', urgent: true, detailHref: './detail-tugas.html',
    description: 'Butuh print dokumen tugas sebelum kelas dimulai, tapi sedang tidak bisa meninggalkan ruang kuliah.',
    location: 'Kampus A Rawamangun', deadline: 'Hari ini, 12.30', distance: 0.4,
    poster: 'Ahmad Fadhlan', rating: '4.8', price: 25000, bidders: 3,
  },
  {
    category: 'titip', title: 'Titip Beli Makan Siang di Blok M',
    description: 'Tolong belikan nasi ayam geprek dan es teh, antar ke depan lab komputer lantai 2.',
    location: 'Kantin FT', deadline: 'Hari ini, 11.45', distance: 0.2,
    poster: 'Nadia Putri', rating: '4.9', price: 12000, bidders: 1,
  },
  {
    category: 'ketik', title: 'Ketik Ulang Catatan Kuliah 15 Halaman',
    description: 'Catatan tulisan tangan perlu diketik rapi di Word, font dan format akan dikirim lewat chat.',
    location: 'Online (remote)', deadline: 'Besok, 20.00', distance: Infinity,
    poster: 'Reza Pratama', rating: '4.7', price: 45000, bidders: 2,
  },
  {
    category: 'data', title: 'Bantu Rekap Data Survei di Excel',
    description: 'Rekap 300 responden ke tabel dan buat 3 grafik sederhana untuk laporan praktikum.',
    location: 'Online (remote)', deadline: '2 hari lagi', distance: Infinity,
    poster: 'Salsa Amelia', rating: '5.0', price: 80000, bidders: 4,
  },
  {
    category: 'print', title: 'Fotokopi & Jilid Proposal PKM',
    description: 'Fotokopi 5 rangkap proposal 24 halaman lalu jilid lakban, ambil di perpustakaan.',
    location: 'Perpustakaan UNJ', deadline: 'Besok, 09.00', distance: 0.5,
    poster: 'Dimas Aditya', rating: '4.6', price: 30000, bidders: 0,
  },
  {
    category: 'antar', title: 'Antar Berkas ke Ruang Dosen', urgent: true,
    description: 'Mengantar map berkas dari Gedung Dewi Sartika ke ruang dosen sebelum jam 14.00.',
    location: 'Gedung Dewi Sartika', deadline: 'Hari ini, 14.00', distance: 0.3,
    poster: 'Fira Anjani', rating: '4.8', price: 18000, bidders: 2,
  },
  {
    category: 'desain', title: 'Desain Poster Seminar Kampus',
    description: 'Buat satu poster digital untuk seminar mahasiswa. Materi dan logo sudah disiapkan.',
    location: 'Online (remote)', deadline: '3 hari lagi', distance: Infinity,
    poster: 'Dina Kusuma', rating: '4.9', price: 60000, bidders: 3,
  },
  {
    category: 'sayembara', title: 'Sayembara Nama Program Relawan',
    description: 'Usulkan nama pendek dan mudah diingat untuk program relawan mahasiswa baru.',
    location: 'Online (remote)', deadline: '5 hari lagi', distance: Infinity,
    poster: 'Rian Saputra', rating: '4.9', price: 50000, bidders: 6,
  },
  {
    category: 'antar', title: 'Bantu Antar Perlengkapan Acara',
    description: 'Bawa satu kotak perlengkapan dari sekretariat ke aula sebelum acara dimulai.',
    location: 'Gedung G', deadline: 'Besok, 10.30', distance: 0.55,
    poster: 'Bagas Kurnia', rating: '4.8', price: 20000, bidders: 1,
  },
  {
    category: 'ketik', title: 'Rapikan Format Daftar Pustaka',
    description: 'Susun ulang daftar pustaka yang sudah ada sesuai format APA.',
    location: 'Online (remote)', deadline: '3 hari lagi', distance: Infinity,
    poster: 'Dinda Ariani', rating: '4.8', price: 35000, bidders: 2,
  },
  {
    category: 'titip', title: 'Titip Beli Alat Tulis',
    description: 'Belikan dua spidol dan satu pak kertas dari koperasi, lalu antar ke ruang kelas.',
    location: 'Koperasi UNJ', deadline: 'Besok, 13.00', distance: 0.65,
    poster: 'Fikri Maulana', rating: '4.7', price: 15000, bidders: 0,
  },
  {
    category: 'data', title: 'Periksa Data Kehadiran Kegiatan',
    description: 'Cocokkan daftar hadir dengan daftar peserta dan tandai data ganda.',
    location: 'Online (remote)', deadline: '4 hari lagi', distance: Infinity,
    poster: 'Revani Kartika', rating: '4.9', price: 40000, bidders: 1,
  },
].map((task, index) => ({ ...task, id: index + 1, rank: -index, tone: ['main', 'soft', 'dark'][index % 3] }));

const results = document.querySelector('#market-results');
const count = document.querySelector('#market-count');
const empty = document.querySelector('#market-empty');
const loadMore = document.querySelector('#market-more');
const { dialog, content: dialogContent, openModal, modalButton, addModalActions, notify, updateDashboard } = marketShell;
const categorySelect = document.querySelector('#market-category');
const categoryButtons = [...document.querySelectorAll('[data-category]')];
const sortButtons = [...document.querySelectorAll('[data-sort]')];
const searches = [...document.querySelectorAll('#nav-query, #market-query')];
const cardTemplate = document.querySelector('#market-card-template');
const numberFormat = new Intl.NumberFormat('id-ID');
const deadlineFormat = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
const saved = new Set();
let claimed = taskStorage.readClaims();
const pageSize = 6;
const userTasks = taskStorage.read();
const catalogTaskCount = 128 + userTasks.length;
tasks.push(...userTasks.map((task) => ({
  ...task, rank: task.createdAt, deadline: deadlineFormat.format(new Date(task.deadline)),
  poster: 'Ahmad Fadhlan', rating: '', bidders: 0, tone: 'main', distance: Infinity,
})));
for (const element of document.querySelectorAll('[data-catalog-count]')) element.textContent = catalogTaskCount;
let displayLimit = pageSize;
let category = 'all';
let sort = 'recent';
let query = '';

const formatPrice = (price) => `Rp ${numberFormat.format(price)}`;
const normalize = (value) => value.toLocaleLowerCase('id-ID').normalize('NFD').replace(/\p{Diacritic}/gu, '');
const categoryLabel = (task) => taskStorage.groups[task.category]?.label ?? categories[task.category];
const inCategory = (task) => category === 'all' || task.category === category || taskStorage.groups[task.category]?.filters.includes(category);

function renderCard(task) {
  const card = cardTemplate.content.firstElementChild.cloneNode(true);
  card.dataset.taskId = task.id;
  const values = {
    ...task, category: categoryLabel(task), price: formatPrice(task.price),
    bidders: `${task.bidders} penawar`, initials: task.poster.split(' ').map((word) => word[0]).join(''),
  };
  for (const field of card.querySelectorAll('[data-field]')) field.textContent = values[field.dataset.field];
  card.querySelector('.avatar').dataset.tone = task.tone;
  card.querySelector('.market-tag--urgent').hidden = !task.urgent;
  card.querySelector('.market-rating').hidden = !task.rating;
  const bookmark = card.querySelector('[data-action="bookmark"]');
  bookmark.setAttribute('aria-label', `Simpan tugas: ${task.title}`);
  bookmark.setAttribute('aria-pressed', saved.has(task.id));
  if (task.detailHref) {
    const link = document.createElement('a');
    link.className = 'button button--outline';
    link.href = task.detailHref;
    link.textContent = 'Lihat Detail';
    card.querySelector('[data-action="detail"]').replaceWith(link);
  }
  if (claimed.has(String(task.id))) markTaken(card.querySelector('[data-action="take"]'));
  return card;
}

function markTaken(button) {
  button.textContent = 'Sudah Diambil';
  button.setAttribute('aria-disabled', 'true');
}

function renderTasks() {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  const matches = tasks.filter((task) => {
    if (!inCategory(task) || (sort === 'urgent' && !task.urgent)) return false;
    const text = normalize([task.title, task.description, task.location, task.poster, categoryLabel(task)].join(' '));
    return terms.every((term) => text.includes(term));
  });
  matches.sort((a, b) => {
    if (sort === 'price') return b.price - a.price || b.rank - a.rank;
    if (sort === 'near' && a.distance !== b.distance) return a.distance - b.distance;
    return b.rank - a.rank;
  });

  const visible = matches.slice(0, displayLimit);
  results.replaceChildren(...visible.map(renderCard));
  const total = category === 'all' && !terms.length && sort !== 'urgent' ? catalogTaskCount : matches.length;
  count.textContent = `Menampilkan ${visible.length} dari ${total} tugas`;
  empty.hidden = visible.length !== 0;
  loadMore.parentElement.hidden = visible.length === 0 || (matches.length <= pageSize && displayLimit === pageSize);
  const exhausted = visible.length >= matches.length;
  loadMore.setAttribute('aria-disabled', String(exhausted));
  loadMore.textContent = exhausted ? 'Semua Tugas Demo Dimuat' : 'Muat Lebih Banyak';
}

function resetLimit() {
  displayLimit = pageSize;
  renderTasks();
}

function setCategory(value) {
  category = value;
  categorySelect.value = value;
  for (const button of categoryButtons) button.setAttribute('aria-pressed', String(button.dataset.category === value));
  resetLimit();
}

function setSort(value) {
  sort = value;
  for (const button of sortButtons) button.setAttribute('aria-pressed', String(button.dataset.sort === value));
  resetLimit();
}

function setQuery(value) {
  query = value;
  for (const input of searches) if (input.value !== value) input.value = value;
  resetLimit();
}

function clearFilters() {
  query = '';
  for (const input of searches) input.value = '';
  sort = 'recent';
  for (const button of sortButtons) button.setAttribute('aria-pressed', String(button.dataset.sort === sort));
  setCategory('all');
}

for (const input of searches) {
  input.addEventListener('input', () => setQuery(input.value));
  input.form.addEventListener('submit', (event) => {
    event.preventDefault();
    document.querySelector('#market-feed').scrollIntoView({ block: 'start' });
  });
}
for (const button of categoryButtons) button.addEventListener('click', () => setCategory(button.dataset.category));
for (const button of sortButtons) button.addEventListener('click', () => setSort(button.dataset.sort));
categorySelect.addEventListener('change', () => setCategory(categorySelect.value));
document.querySelector('#clear-market').addEventListener('click', () => {
  clearFilters();
  categoryButtons[0].focus();
});
loadMore.addEventListener('click', () => {
  if (loadMore.getAttribute('aria-disabled') === 'true') return;
  const previousLimit = displayLimit;
  displayLimit += pageSize;
  renderTasks();
  const nextHeading = results.children[previousLimit]?.querySelector('h3');
  if (nextHeading) {
    nextHeading.tabIndex = -1;
    nextHeading.focus();
  }
});

function showTaskModal(task, isTake, origin) {
  openModal(isTake ? 'Ambil Tugas' : task.title, isTake ? 'Konfirmasi untuk menambahkan tugas ini ke dashboard demo.' : task.description, origin);
  const summary = document.createElement('div');
  summary.className = 'task-summary';
  const title = document.createElement('strong');
  title.textContent = isTake ? task.title : `${task.location} · ${task.deadline}`;
  const fee = document.createElement('span');
  fee.textContent = formatPrice(task.price);
  summary.append(title, fee);
  if (!isTake && typeof task.attachmentName === 'string' && task.attachmentName) {
    const attachment = document.createElement('small');
    attachment.textContent = `Lampiran: ${task.attachmentName} (nama file saja)`;
    summary.append(attachment);
  }
  dialogContent.append(summary);
  const close = modalButton(isTake ? 'Batal' : 'Tutup', 'quiet', () => dialog.close());
  if (claimed.has(String(task.id))) {
    addModalActions(close);
  } else if (isTake) {
    addModalActions(close, modalButton('Konfirmasi', 'hero', () => {
      taskStorage.claim(task.id);
      markTaken(origin.closest('.market-card').querySelector('[data-action="take"]'));
      syncClaims();
      dialog.close();
      notify('Tugas ditambahkan ke dashboard demo.');
    }));
  } else {
    addModalActions(close, modalButton('Ambil Tugas', 'hero', () => {
      showTaskModal(task, true, origin);
      dialog.querySelector('[data-close]').focus();
    }));
  }
}

results.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button || button.getAttribute('aria-disabled') === 'true') return;
  const task = tasks.find((item) => String(item.id) === button.closest('[data-task-id]').dataset.taskId);
  if (button.dataset.action === 'bookmark') {
    const toSave = !saved.has(task.id);
    if (toSave) saved.add(task.id);
    else saved.delete(task.id);
    button.setAttribute('aria-pressed', String(toSave));
    notify(toSave ? 'Tugas disimpan.' : 'Tugas dihapus dari simpanan.');
    return;
  }
  showTaskModal(task, button.dataset.action === 'take', button);
});

function syncClaims() {
  claimed = taskStorage.readClaims();
  updateDashboard(tasks.filter((item) => claimed.has(String(item.id))).map((item) => item.title));
}

syncClaims();
setQuery(new URLSearchParams(window.location.search).get('q') ?? '');
window.addEventListener('pageshow', (event) => {
  if (!event.persisted) return;
  syncClaims();
  renderTasks();
});
