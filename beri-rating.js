(() => {
  const form = document.querySelector("#rating-form");
  const submit = document.querySelector("#rating-submit");
  const review = document.querySelector("#rating-review-text");
  const counter = document.querySelector("#rating-counter");
  const showName = document.querySelector("#rating-show-name");
  const roleButtons = [...document.querySelectorAll("[data-rating-role]")];
  const criteria = [...document.querySelectorAll("[data-rating-criterion]")];
  const bars = [...document.querySelectorAll(".rating-bars li")];
  const tags = document.querySelector("#rating-tags");
  const starTemplate = document.querySelector("#rating-star-template");
  const tagTemplate = document.querySelector("#rating-tag-template");
  const sentiments = [
    "Kurang",
    "Cukup",
    "Bagus",
    "Sangat bagus",
    "Luar biasa!",
  ];

  const profiles = {
    client: {
      name: "Rafif Wiryawan",
      initials: "RA",
      score: "4.9",
      profile: "FT · Pend. Teknik Informatika · 42 tugas selesai",
      message:
        "Dana Rp 25.000 sudah dicairkan ke volunteer. Yuk, nilai pengalamanmu.",
      question: "Bagaimana pengalamanmu dengan Rafif?",
      hint: "Rating kamu membantu volunteer lain naik di leaderboard.",
      criteria: ["Ketepatan waktu", "Komunikasi", "Kualitas hasil"],
      tags: [
        "Cepat & tepat waktu",
        "Sopan & ramah",
        "Hasil rapi",
        "Komunikatif",
        "Sesuai instruksi",
        "Terpercaya",
      ],
      breakdownTitle: "Rating Rafif",
      counts: [34, 3, 1, 0, 0],
    },
    volunteer: {
      name: "Ahmad Fadhlan",
      initials: "AF",
      score: "4.8",
      profile: "FE · Pendidikan Ekonomi · 19 tugas diposting",
      message:
        "Selamat! Dana Rp 25.000 sudah masuk ke Saldo UNJ Suruh kamu. Yuk, nilai client!",
      question: "Bagaimana pengalamanmu bekerja dengan Ahmad?",
      hint: "Rating kamu membantu volunteer lain memilih client dengan lebih yakin.",
      criteria: [
        "Kejelasan instruksi",
        "Komunikasi & respon",
        "Kecepatan konfirmasi",
      ],
      tags: [
        "Instruksi jelas",
        "Fast respon",
        "Ramah & sopan",
        "ACC cepat",
        "Fee sesuai",
        "Client terpercaya",
      ],
      breakdownTitle: "Rating Ahmad",
      counts: [16, 2, 1, 0, 0],
    },
  };
  const drafts = {
    client: {
      ratings: [5, 5, 5, 4],
      tags: new Set([0, 1, 2]),
      changed: new Set(),
      review: review.value,
      showName: showName.checked,
    },
    volunteer: {
      ratings: [5, 5, 5, 5],
      tags: new Set(),
      changed: new Set(),
      review: "",
      showName: true,
    },
  };
  let role = "client";

  function updateRating(index) {
    const { stars, output } = groups[index];
    const draft = drafts[role];
    const value = draft.ratings[index];
    stars.forEach(({ label, input }) => {
      input.checked = Number(input.value) === value;
      label.classList.toggle("is-filled", Number(input.value) <= value);
    });
    output.value = sentiments[value - 1];
    output.hidden = index !== 0 && !draft.changed.has(index);
  }

  const groups = [...form.querySelectorAll("[data-rating-group]")].map(
    (group, index) => {
      const stars = sentiments.map((sentiment, starIndex) => {
        const label = starTemplate.content.firstElementChild.cloneNode(true);
        const input = label.querySelector("input");
        const value = starIndex + 1;
        input.name = group.dataset.ratingGroup;
        input.value = value;
        input.setAttribute("aria-label", `${value} bintang — ${sentiment}`);
        input.addEventListener("change", () => {
          drafts[role].ratings[index] = value;
          drafts[role].changed.add(index);
          updateRating(index);
        });
        group.append(label);
        return { label, input };
      });
      return { stars, output: group.nextElementSibling };
    },
  );

  function updateCounter() {
    counter.textContent = `${review.value.length}/${review.maxLength}`;
  }

  function updateTag(button, selected) {
    button.setAttribute("aria-pressed", String(selected));
    button.querySelector(".icon").toggleAttribute("hidden", !selected);
  }

  function renderRole() {
    const profile = profiles[role];
    const draft = drafts[role];
    const content = {
      "rating-hero-message": profile.message,
      "rating-initials": profile.initials,
      "rating-name": profile.name,
      "rating-profile": profile.profile,
      "rating-profile-score": profile.score,
      "rating-question": profile.question,
      "rating-hint": profile.hint,
      "rating-breakdown-title": profile.breakdownTitle,
      "rating-average": profile.score,
    };
    for (const [id, text] of Object.entries(content))
      document.getElementById(id).textContent = text;
    roleButtons.forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.ratingRole === role),
      ),
    );
    criteria.forEach((label, index) => {
      label.textContent = profile.criteria[index];
    });
    groups.forEach((_, index) => updateRating(index));

    tags.replaceChildren(
      ...profile.tags.map((text, index) => {
        const button = tagTemplate.content.firstElementChild.cloneNode(true);
        button.dataset.ratingTag = index;
        button.querySelector("span").textContent = text;
        updateTag(button, draft.tags.has(index));
        return button;
      }),
    );

    review.value = draft.review;
    showName.checked = draft.showName;
    updateCounter();

    const total = profile.counts.reduce((sum, count) => sum + count, 0);
    document.querySelector("#rating-review-count").textContent =
      `${total} ulasan`;
    bars.forEach((bar, index) => {
      const count = profile.counts[index];
      const progress = bar.querySelector("progress");
      progress.max = total;
      progress.value = count;
      bar.lastElementChild.textContent = count;
    });
  }

  for (const button of roleButtons) {
    button.addEventListener("click", () => {
      if (role === button.dataset.ratingRole) return;
      role = button.dataset.ratingRole;
      renderRole();
    });
  }

  tags.addEventListener("click", (event) => {
    const button = event.target.closest("[data-rating-tag]");
    if (!button) return;
    const selected = drafts[role].tags;
    const tag = Number(button.dataset.ratingTag);
    if (selected.has(tag)) selected.delete(tag);
    else selected.add(tag);
    updateTag(button, selected.has(tag));
  });

  review.addEventListener("input", () => {
    drafts[role].review = review.value;
    updateCounter();
  });
  showName.addEventListener("change", () => {
    drafts[role].showName = showName.checked;
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    marketShell.openModal(
      "Ulasan berhasil dikirim!",
      "Poin reputasi telah diperbarui.",
      submit,
    );
    marketShell.content.append(
      document
        .querySelector("#rating-success-template")
        .content.cloneNode(true),
    );
  });

  renderRole();
  submit.disabled = false;
})();
