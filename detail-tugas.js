(() => {
  const { dialog, content, openModal, modalButton, addModalActions, notify } =
    marketShell;
  const taskId = document.querySelector("#root").dataset.taskId;
  const title = document.querySelector("#detail-task-title").textContent;
  const claimButton = document.querySelector("#detail-claim");
  const progress = document.querySelector("#detail-progress");
  const progressHeading = progress.querySelector("summary");
  const paymentConfirm = document.querySelector("#detail-payment-confirm");
  const paymentStatus = document.querySelector("#detail-payment-status");
  const paymentReceipt = document.querySelector("#detail-payment-receipt");
  const chat = document.querySelector("#detail-chat");
  const chatTrigger = document.querySelector("#detail-chat-trigger");
  const chatForm = document.querySelector("#detail-chat-form");
  const chatInput = document.querySelector("#detail-chat-input");
  const chatMessages = document.querySelector("#detail-chat-messages");
  const chatLog = chatMessages.parentElement;

  function clockTime(now = new Date()) {
    const time = document.createElement("time");
    time.dateTime = now.toISOString();
    time.textContent = now.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return time;
  }

  function syncClaim() {
    if (!taskStorage.readClaims().has(taskId)) return;
    claimButton.textContent = "Tugas Sedang Kamu Kerjakan";
    claimButton.disabled = true;
  }

  syncClaim();
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) syncClaim();
  });

  claimButton.addEventListener("click", () => {
    openModal("Ambil Tugas", title, claimButton);
    content.append(
      document.querySelector("#detail-claim-template").content.cloneNode(true),
    );
    addModalActions(
      modalButton("Batal", "quiet", () => dialog.close()),
      modalButton("Konfirmasi Ambil Tugas", "hero", () => {
        taskStorage.claim(taskId);
        syncClaim();
        progress.open = true;
        dialog.addEventListener(
          "close",
          () => {
            progressHeading.focus();
            notify("Tugas diambil. Lihat progress pengerjaan di bawah.");
          },
          { once: true },
        );
        dialog.close();
      }),
    );
  });

  paymentConfirm.addEventListener("click", () => {
    const now = new Date();
    const receiptTime = paymentReceipt.querySelector("time");
    receiptTime.dateTime = now.toISOString();
    receiptTime.textContent = now.toLocaleString("id-ID", {
      dateStyle: "long",
      timeStyle: "short",
    });

    paymentStatus.classList.replace(
      "detail-badge--amber",
      "escrow-status--verified",
    );
    paymentStatus.querySelector(".icon").removeAttribute("hidden");
    paymentStatus.querySelector("span").textContent = "DP 50% Diamankan Escrow";

    document.querySelector("#detail-payment-reminder").hidden = true;
    paymentConfirm.hidden = true;
    paymentReceipt.hidden = false;
    paymentReceipt.focus({ preventScroll: true });
    notify("Simulasi berhasil. DP 50% diamankan di escrow.");
  });

  document.querySelector("#detail-download").addEventListener("click", () => {
    notify("Simulasi unduh tugas-desweb.pdf. Tidak ada file yang diunduh.");
  });

  document
    .querySelector("#detail-report")
    .addEventListener("click", (event) => {
      openModal(
        "Laporkan tugas ini",
        "Ini simulasi pelaporan. Tidak ada laporan yang akan dikirim.",
        event.currentTarget,
      );
      addModalActions(
        modalButton("Batal", "quiet", () => dialog.close()),
        modalButton("Simulasikan Laporan", "hero", () => {
          dialog.close();
          notify("Simulasi laporan selesai.");
        }),
      );
    });

  chatTrigger.addEventListener("click", () => {
    chat.showModal();
    chatInput.focus();
    chatLog.scrollTop = chatLog.scrollHeight;
  });
  chat.addEventListener("click", (event) => {
    if (event.target === chat) chat.close();
  });

  chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = chatInput.value.trim();
    if (!text) {
      chatInput.setCustomValidity("Tulis balasan sebelum mengirim.");
      chatInput.reportValidity();
      return;
    }
    const message = document.createElement("li");
    message.className = "detail-message detail-message--reply";
    const sender = document.createElement("span");
    sender.append("Kamu · ", clockTime());
    const body = document.createElement("p");
    body.textContent = text;
    message.append(sender, body);
    chatMessages.append(message);
    chatForm.reset();
    chatInput.focus();
    chatLog.scrollTop = chatLog.scrollHeight;
  });
  chatInput.addEventListener("input", () => chatInput.setCustomValidity(""));

  function initChecklist() {
    const checklist = document.querySelector("#detail-checklist");
    const rows = checklist.querySelector("#detail-checklist-rows");
    const rowTemplate = checklist.querySelector(
      "#detail-checklist-row-template",
    );
    const roleButtons = checklist.querySelectorAll("[data-checklist-role]");
    const addButton = checklist.querySelector("#detail-checklist-add");
    const completeButton = checklist.querySelector(
      "#detail-checklist-complete",
    );
    const ratingLink = checklist.querySelector("#detail-checklist-rating");
    const updated = checklist.querySelector("#detail-checklist-updated");
    const milestones = [
      {
        title: "Cover & halaman judul",
        state: "approved",
        doneAt: "09.40",
        reviewedAt: "10.05",
        file: "cover.docx",
      },
      {
        title: "Kata pengantar & daftar isi",
        state: "approved",
        doneAt: "10.30",
        reviewedAt: "11.15",
        file: "kata-pengantar.docx",
      },
      {
        title: "Bab 1 — Pendahuluan",
        state: "review",
        doneAt: "12.45",
        file: "bab-1.docx",
      },
      {
        title: "Bab 2 — Landasan teori",
        state: "revision",
        doneAt: "11.50",
        reviewedAt: "12.20",
        file: "bab-2.docx",
        note: "Tolong tambahkan sitasi pada sub-bab 2.3 dan rapikan format tabel.",
      },
      {
        title: "Bab 3 — Pembahasan & screenshot",
        state: "active",
        startedAt: "13.00",
        example: "bab-3.docx",
      },
      {
        title: "Daftar pustaka",
        state: "todo",
        example: "daftar-pustaka.docx",
      },
      { title: "Export PDF final", state: "todo", example: "tugas-final.pdf" },
    ];
    let role = "volunteer";
    let released = false;

    function render() {
      for (const button of roleButtons)
        button.setAttribute(
          "aria-pressed",
          String(role === button.dataset.checklistRole),
        );
      addButton.hidden = role !== "client" || released;
      completeButton.disabled =
        released || !milestones.every((item) => item.state === "approved");

      for (const [index, item] of milestones.entries()) {
        if (!rows.children[index])
          rows.append(rowTemplate.content.cloneNode(true));
        const row = rows.children[index];
        const { title, state, doneAt, reviewedAt, file, note, startedAt } =
          item;
        const done = Boolean(doneAt);
        const work = row.querySelector('[data-checkpoint-action="submit"]');
        const upload = row.querySelector('[data-checkpoint-action="attach"]');
        const review = row.querySelector('[data-checkpoint-action="review"]');
        const actionLabel =
          state === "revision"
            ? "Kirim ulang revisi"
            : done
              ? "Sudah dikerjakan"
              : "Tandai selesai";
        const [status, hint, timing] = {
          approved: [
            "Disetujui client",
            "Bagian ini sudah di-ACC",
            `Selesai ${doneAt} · Disetujui ${reviewedAt}`,
          ],
          review: [
            "Menunggu review",
            "Client sedang mengecek",
            `Selesai ${doneAt} · Menunggu review client`,
          ],
          revision: [
            "Perlu revisi",
            "Perbaiki lalu kirim ulang",
            `Selesai ${doneAt} · Revisi diminta ${reviewedAt}`,
          ],
          active: [
            "Belum dikirim",
            "Centang kolom kiri jika selesai",
            `Sedang dikerjakan sejak ${startedAt}`,
          ],
          todo: ["Belum dikirim", "-", "Belum dimulai"],
        }[state];

        row.dataset.state = state;
        row.querySelector(".checklist-task-title").textContent = title;
        row.querySelector(".checklist-timing span").textContent = timing;
        row.querySelector(".checklist-file").hidden = !file;
        row.querySelector(".checklist-file span").textContent = file || "";
        row.querySelector(".checklist-note").hidden = state !== "revision";
        row.querySelector(".checklist-note span").textContent = note || "";

        work.setAttribute("aria-checked", String(done));
        work.setAttribute("aria-label", `${actionLabel}: ${title}`);
        work.title = actionLabel;
        work.disabled =
          released || role !== "volunteer" || (done && state !== "revision");
        upload.hidden = released || role !== "volunteer" || state !== "active";
        upload.setAttribute(
          "aria-label",
          `Upload file hasil sementara: ${title}`,
        );
        review.disabled = released || role !== "client" || state !== "review";
        review.setAttribute(
          "aria-label",
          `${review.disabled ? status : "Review checkpoint"}: ${title}`,
        );
        review.querySelector("strong").textContent = status;
        review.querySelector(".checklist-review-hint").textContent = hint;
      }
    }

    function refresh(message) {
      updated.textContent = `Diperbarui pukul ${clockTime().textContent}`;
      render();
      notify(message);
    }

    function openEditor(
      source,
      {
        heading,
        description,
        label,
        submitLabel,
        value = "",
        multiline = false,
        onSave,
        onApprove,
      },
    ) {
      openModal(heading, description, source);
      const form = document.createElement("form");
      form.className = "modal-form checklist-form";
      const fieldLabel = document.createElement("label");
      const field = document.createElement(multiline ? "textarea" : "input");
      field.value = value;
      field.required = true;
      field.maxLength = multiline ? 500 : 120;
      if (multiline) field.rows = 3;
      fieldLabel.append(label, field);

      const actions = document.createElement("div");
      actions.className = "modal-actions";
      const submit = document.createElement("button");
      submit.className = `button ${onApprove ? "button--outline" : "button--solid"}`;
      submit.type = "submit";
      submit.textContent = submitLabel;
      actions.append(
        modalButton("Batal", "quiet", () => dialog.close()),
        submit,
      );
      if (onApprove)
        actions.append(modalButton("Setujui", "solid", () => save(onApprove)));
      form.append(fieldLabel, actions);
      content.append(form);
      field.focus();

      function save(action, text) {
        action(text);
        if (source.disabled || source.hidden) {
          dialog.addEventListener(
            "close",
            () => source.closest("tr")?.focus({ preventScroll: true }),
            { once: true },
          );
        }
        dialog.close();
      }

      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const text = field.value.trim();
        if (!text) {
          field.setCustomValidity("Kolom ini tidak boleh kosong.");
          field.reportValidity();
          return;
        }
        save(onSave, text);
      });
      field.addEventListener("input", () => field.setCustomValidity(""));
    }

    for (const button of roleButtons) {
      button.addEventListener("click", () => {
        role = button.dataset.checklistRole;
        render();
      });
    }

    addButton.addEventListener("click", () => {
      openEditor(addButton, {
        heading: "Tambah Checkpoint",
        description:
          "Checkpoint baru juga harus dikerjakan dan disetujui sebelum tugas selesai.",
        label: "Nama bagian pekerjaan",
        submitLabel: "Tambah Checkpoint",
        onSave(title) {
          milestones.push({ title, state: "todo" });
          refresh("Checkpoint ditambahkan.");
        },
      });
    });

    rows.addEventListener("click", (event) => {
      const source = event.target.closest("[data-checkpoint-action]");
      if (!source || source.disabled || source.hidden) return;
      const item = milestones[source.closest("tr").sectionRowIndex];
      const action = source.dataset.checkpointAction;

      if (action === "review") {
        openEditor(source, {
          heading: "Review Checkpoint",
          description: item.title,
          label: "Catatan client (wajib jika meminta revisi)",
          submitLabel: "Minta revisi",
          multiline: true,
          onSave(note) {
            Object.assign(item, {
              state: "revision",
              note,
              reviewedAt: clockTime().textContent,
            });
            refresh("Revisi diminta. Catatan client ditambahkan.");
          },
          onApprove() {
            Object.assign(item, {
              state: "approved",
              reviewedAt: clockTime().textContent,
              note: "",
            });
            refresh("Checkpoint disetujui client.");
          },
        });
        return;
      }

      const temporary = action === "attach";
      openEditor(source, {
        heading: temporary
          ? "Upload Hasil Sementara"
          : item.state === "revision"
            ? "Kirim Ulang Revisi"
            : "Kirim Bagian Pekerjaan",
        description: `${item.title}. Ini simulasi; hanya nama file yang dicatat dan tidak ada file yang dikirim.`,
        label: "Nama file",
        value: item.file || item.example || "hasil-checkpoint.docx",
        submitLabel: temporary ? "Lampirkan file" : "Kirim untuk review",
        onSave(file) {
          item.file = file;
          if (!temporary)
            Object.assign(item, {
              state: "review",
              doneAt: clockTime().textContent,
              note: "",
            });
          refresh(
            temporary
              ? "File sementara dilampirkan dalam simulasi."
              : "Checkpoint dikirim untuk review client.",
          );
        },
      });
    });

    completeButton.addEventListener("click", () => {
      openModal(
        "Konfirmasi Pencairan Escrow",
        "Semua checkpoint disetujui client. Tandai tugas selesai dan simulasikan pencairan dana escrow ke saldo Volunteer. Tidak ada dana yang ditransfer.",
        completeButton,
      );
      addModalActions(
        modalButton("Batal", "quiet", () => dialog.close()),
        modalButton("Simulasi Pencairan", "solid", () => {
          released = true;
          completeButton.hidden = true;
          ratingLink.hidden = false;
          refresh("Simulasi selesai. Dana escrow ditandai sebagai dicairkan.");
          dialog.addEventListener(
            "close",
            () => ratingLink.focus({ preventScroll: true }),
            { once: true },
          );
          dialog.close();
        }),
      );
    });

    render();
  }

  initChecklist();
})();
