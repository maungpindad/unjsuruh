(() => {
  const people = {
    RA: [
      "Rafif Wiryawan",
      "FT · Pend. Teknik Informatika",
      "4.9",
      ["Cepat & tepat waktu", "Hasil rapi", "Sopan & ramah"],
    ],
    NW: [
      "Naswa Ayunda",
      "FBS · Sastra Inggris",
      "4.9",
      ["Teliti", "Komunikatif", "Cepat merespons"],
    ],
    DP: [
      "Dimas Prasetyo",
      "FE · Manajemen",
      "4.8",
      ["Sesuai instruksi", "Terpercaya", "Tepat waktu"],
    ],
    NA: [
      "Nabila Azzahra",
      "FIP · PGSD",
      "4.9",
      ["Sabar", "Hasil rapi", "Ramah"],
    ],
    FR: [
      "Farhan Ramadhan",
      "FMIPA · Matematika",
      "4.8",
      ["Teliti", "Komunikatif", "Tepat waktu"],
    ],
    AF: [
      "Ahmad Fadhlan",
      "FT · Teknik Elektro",
      "4.8",
      ["Sesuai instruksi", "Cepat & tepat waktu", "Terpercaya"],
    ],
    AP: [
      "Aulia Putri",
      "FIS · Sosiologi",
      "4.7",
      ["Ramah", "Komunikatif", "Responsif"],
    ],
    BS: [
      "Bagas Saputra",
      "FIK · Ilmu Keolahragaan",
      "4.7",
      ["Sigap", "Tepat waktu", "Terpercaya"],
    ],
    JD: [
      "Jaka Pratama",
      "FBS · Seni Rupa",
      "4.9",
      ["Kreatif", "Hasil rapi", "Sesuai instruksi"],
    ],
    PS: [
      "Putri Salsabila",
      "FE · Akuntansi",
      "4.6",
      ["Teliti", "Terpercaya", "Ramah"],
    ],
  };
  // Each entry holds the volunteer ID, points, completed tasks, and rank movement.
  const periods = {
    week: {
      label: "Minggu Ini",
      movementLabel: "minggu ini",
      entries: [
        ["RA", 2450, 42, 0],
        ["NW", 1980, 39, 1],
        ["DP", 1720, 37, -1],
        ["NA", 1540, 36, 2],
        ["FR", 1470, 34, -1],
        ["AF", 1390, 31, 4],
        ["AP", 1280, 29, 0],
        ["BS", 1190, 27, 1],
        ["JD", 1120, 25, -3],
        ["PS", 1050, 23, 0],
      ],
    },
    month: {
      label: "Bulan Ini",
      movementLabel: "bulan ini",
      entries: [
        ["NW", 9140, 153, 2],
        ["RA", 8920, 148, -1],
        ["NA", 7830, 132, 2],
        ["DP", 7540, 127, -2],
        ["AF", 7260, 121, 3],
        ["FR", 7040, 117, 0],
        ["JD", 6720, 112, 1],
        ["AP", 6380, 106, -1],
        ["PS", 6010, 101, 1],
        ["BS", 5680, 95, -2],
      ],
    },
    all: {
      label: "Semua Waktu",
      movementLabel: "sejak pembaruan terakhir",
      entries: [
        ["DP", 28450, 456, 1],
        ["RA", 27380, 439, -1],
        ["NW", 26140, 418, 0],
        ["NA", 24670, 397, 1],
        ["JD", 23120, 373, 2],
        ["FR", 21980, 355, 0],
        ["AF", 21530, 348, -1],
        ["BS", 20220, 328, 1],
        ["AP", 19840, 319, -1],
        ["PS", 18150, 293, 0],
      ],
    },
  };

  const root = document.querySelector("#root");
  const spotlights = document.querySelector("#leaderboard-spotlights");
  const tableRows = document.querySelector("#leaderboard-rows");
  const periodButtons = [...document.querySelectorAll("[data-period]")];
  const spotlightTemplate = document.querySelector(
    "#leaderboard-spotlight-template",
  );
  const rowTemplate = document.querySelector("#leaderboard-row-template");
  const profileTemplate = document.querySelector(
    "#leaderboard-profile-template",
  );
  const progress = document.querySelector("#leaderboard-progress");
  const userTrend = document.querySelector("#leaderboard-user-trend");
  const number = new Intl.NumberFormat("id-ID");
  let activePeriod = "week";
  let rankings = [];

  function movement(change) {
    return change > 0
      ? `naik ${change}`
      : change < 0
        ? `turun ${Math.abs(change)}`
        : "tetap";
  }

  function direction(change) {
    return change > 0 ? "up" : change < 0 ? "down" : "steady";
  }

  function makeRankings(entries) {
    return entries.map(([initials, points, tasks, change], index) => {
      const [name, faculty, rating, tags] = people[initials];
      return {
        initials,
        points,
        tasks,
        change,
        rank: index + 1,
        name,
        faculty,
        rating,
        tags,
      };
    });
  }

  function fillFields(element, values) {
    for (const field of element.querySelectorAll("[data-field]")) {
      field.textContent = values[field.dataset.field];
    }
  }

  function renderEntry(entry, spotlight) {
    const template = spotlight ? spotlightTemplate : rowTemplate;
    const element = template.content.firstElementChild.cloneNode(true);
    const { rank, initials, points, tasks, change } = entry;
    const trigger = element.querySelector("[data-profile-preview]");
    trigger.dataset.profilePreview = initials;
    trigger.setAttribute(
      "aria-label",
      `Lihat profil ${entry.name}, peringkat ${rank}`,
    );
    fillFields(element, {
      ...entry,
      rank: spotlight ? `#${rank}` : rank,
      points: `${number.format(points)}${spotlight ? " poin" : ""}`,
      tasks: `${number.format(tasks)}${spotlight ? " tugas" : ""}`,
      movement:
        change > 0 ? `▲ ${change}` : change < 0 ? `▼ ${Math.abs(change)}` : "—",
      movementLabel: movement(change),
    });
    if (spotlight) {
      element.dataset.rank = rank;
      element.querySelector(".leaderboard-verified").hidden = initials !== "RA";
      if (initials === "RA")
        trigger.setAttribute(
          "aria-label",
          `${trigger.getAttribute("aria-label")}, terverifikasi`,
        );
    } else {
      const current = initials === "AF";
      element.classList.toggle("is-current", current);
      element.querySelector(".leaderboard-you").hidden = !current;
      element.querySelector(".leaderboard-movement").dataset.trend =
        direction(change);
      if (current)
        trigger.setAttribute(
          "aria-label",
          `${trigger.getAttribute("aria-label")}, kamu`,
        );
    }
    return element;
  }

  function personalStanding(ranks) {
    const index = ranks.findIndex(({ initials }) => initials === "AF");
    const user = ranks[index];
    const ahead = ranks[index - 1];
    return { user, ahead, gap: ahead.points - user.points };
  }

  function renderPeriod(key, announce = false) {
    const period = periods[key];
    activePeriod = key;
    rankings = makeRankings(period.entries);
    spotlights.replaceChildren(
      ...rankings.slice(0, 3).map((entry) => renderEntry(entry, true)),
    );
    tableRows.replaceChildren(
      ...rankings.slice(3).map((entry) => renderEntry(entry, false)),
    );
    for (const button of periodButtons)
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.period === key),
      );

    const { user, ahead, gap } = personalStanding(rankings);
    document.querySelector("#leaderboard-user-rank").textContent =
      `#${user.rank}`;
    document.querySelector("#leaderboard-user-points").textContent =
      `${number.format(user.points)} poin`;
    userTrend.textContent = `${movement(user.change)} ${period.movementLabel}`;
    userTrend.dataset.trend = direction(user.change);
    progress.max = ahead.points;
    progress.value = user.points;
    document.querySelector("#leaderboard-gap").textContent =
      `${number.format(gap)} poin lagi`;
    document.querySelector("#leaderboard-next-rank").textContent =
      `untuk menyalip ${ahead.name.split(" ")[0]} di peringkat #${ahead.rank}.`;
    if (announce)
      document.querySelector("#leaderboard-period-status").textContent =
        `Peringkat ${period.label} ditampilkan. Peringkat kamu nomor ${user.rank}.`;
  }

  function openProfile(trigger) {
    const entry = rankings.find(
      ({ initials }) => initials === trigger.dataset.profilePreview,
    );
    const profile = profileTemplate.content.cloneNode(true);
    fillFields(profile, {
      period: `${periods[activePeriod].label} · Peringkat #${entry.rank}`,
      tasks: number.format(entry.tasks),
      rating: `${entry.rating} / 5`,
      points: number.format(entry.points),
    });
    profile.querySelector(".leaderboard-review-tags").append(
      ...entry.tags.map((tag) => {
        const item = document.createElement("li");
        item.textContent = tag;
        return item;
      }),
    );
    profile.querySelector("[data-full-profile]").hidden =
      entry.initials !== "AF";
    marketShell.openModal(entry.name, entry.faculty, trigger);
    marketShell.content.append(profile);
    marketShell.addModalActions(
      marketShell.modalButton("Tutup", "quiet", () =>
        marketShell.dialog.close(),
      ),
    );
  }

  for (const button of periodButtons) {
    button.addEventListener("click", () => {
      if (button.dataset.period !== activePeriod)
        renderPeriod(button.dataset.period, true);
    });
  }
  root.addEventListener("click", (event) => {
    const trigger =
      event.target.closest("[data-profile-preview]") ??
      event.target
        .closest("[data-leaderboard-row]")
        ?.querySelector("[data-profile-preview]");
    if (trigger) openProfile(trigger);
  });

  renderPeriod(activePeriod);
})();
