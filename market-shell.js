const marketShell = (() => {
  const panels = {
    profile: ['Profil Saya', 'Ahmad Fadhlan · 1512XXXXXX · Mahasiswa UNJ Verified'],
    settings: ['Pengaturan Akun', 'Pengaturan akun tidak diubah dalam demo ini.'],
    dashboard: ['Tugas Saya', 'Lihat tugas yang kamu ambil dalam demo ini.'],
    notifications: ['Semua Notifikasi', 'Riwayat notifikasi akun demo UNJ Suruh.'],
    faq: ['Pertanyaan Umum', 'Cari berdasarkan kata kunci, pilih kategori, lalu buka detail atau ambil tugas untuk mencoba alurnya.'],
    terms: ['Syarat & Ketentuan', 'Ini simulasi. Tidak ada penugasan, transaksi, atau pembayaran sungguhan.'],
    privacy: ['Kebijakan Privasi', 'Postingan demo disimpan di browser ini. Jangan masukkan data pribadi ke dalam demo.'],
  };
  const popoverButtons = [...document.querySelectorAll('[data-popover]')];
  const notificationList = document.querySelector('#notification-items');
  const dialog = document.querySelector('#market-dialog');
  const dialogTitle = document.querySelector('#dialog-title');
  const dialogDescription = document.querySelector('#dialog-description');
  const content = document.querySelector('#dialog-content');
  const toast = document.querySelector('#market-toast');
  let returnFocus;
  let toastTimer;
  let dashboardTasks = [];

  function notify(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toastTimer = setTimeout(() => { toast.textContent = ''; }, 4000);
  }

  function setPopover(active = null) {
    for (const button of popoverButtons) {
      const open = active === button;
      button.setAttribute('aria-expanded', String(open));
      document.getElementById(button.dataset.popover).hidden = !open;
    }
  }

  for (const button of popoverButtons) {
    button.addEventListener('click', () => setPopover(button.getAttribute('aria-expanded') === 'true' ? null : button));
  }

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const open = popoverButtons.find((button) => button.getAttribute('aria-expanded') === 'true');
    if (!open) return;
    setPopover();
    open.focus();
  });

  document.querySelector('#mark-read').addEventListener('click', (event) => {
    if (event.currentTarget.getAttribute('aria-disabled') === 'true') return;
    for (const row of notificationList.children) row.classList.remove('is-unread');
    for (const element of notificationList.querySelectorAll('.unread-dot, .unread-label')) element.hidden = true;
    document.querySelector('.bell-dot').hidden = true;
    document.querySelector('.market-bell').setAttribute('aria-label', 'Notifikasi');
    event.currentTarget.setAttribute('aria-disabled', 'true');
    notify('Semua notifikasi telah ditandai dibaca.');
  });

  document.querySelector('#market-logout').addEventListener('click', () => {
    try { localStorage.removeItem('unjsuruh:demo-login'); } catch { /* Proceed to login without storage. */ }
  });

  function openModal(title, description, source) {
    const popover = source.closest('.market-popover');
    returnFocus = popover ? popoverButtons.find((button) => button.dataset.popover === popover.id) : source;
    setPopover();
    dialogTitle.textContent = title;
    dialogDescription.textContent = description;
    content.replaceChildren();
    if (!dialog.open) dialog.showModal();
  }

  function modalButton(text, variant, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `button button--${variant}`;
    button.textContent = text;
    button.addEventListener('click', action);
    return button;
  }

  function addModalActions(...buttons) {
    const actions = document.createElement('div');
    actions.className = 'modal-actions';
    actions.append(...buttons);
    content.append(actions);
  }

  function showInfoModal(kind, source) {
    const [title, description] = panels[kind];
    openModal(title, description, source);
    if (kind === 'notifications') {
      const list = notificationList.cloneNode(true);
      list.removeAttribute('id');
      content.append(list);
    }
    if (kind === 'dashboard' && dashboardTasks.length) {
      const list = document.createElement('ul');
      list.className = 'market-dialog-list';
      for (const title of dashboardTasks) {
        const item = document.createElement('li');
        item.textContent = title;
        list.append(item);
      }
      content.append(list);
    }
    addModalActions(modalButton('Tutup', 'quiet', () => dialog.close()));
  }

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-panel]');
    if (trigger && Object.hasOwn(panels, trigger.dataset.panel)) showInfoModal(trigger.dataset.panel, trigger);
    if (!event.target.closest('[data-popover], .market-popover')) setPopover();
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target.closest('[data-close]')) dialog.close();
  });

  dialog.addEventListener('close', () => returnFocus?.focus({ preventScroll: true }));

  function updateDashboard(titles) {
    dashboardTasks = titles;
    document.querySelector('#dashboard-count').textContent = 2 + titles.length;
  }

  return { dialog, content, openModal, modalButton, addModalActions, notify, updateDashboard };
})();
