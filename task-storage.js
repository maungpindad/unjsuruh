const taskStorage = (() => {
  const key = "unjsuruh:posted-tasks";
  const claimKey = "unjsuruh:demo-claims";
  const claims = new Set();
  const groups = {
    errand: { label: "Errand & Jastip", filters: ["print", "titip", "antar"] },
    academic: { label: "Akademik & Tutoring", filters: ["ketik", "data"] },
    creative: { label: "Desain & Media", filters: ["desain"] },
    other: { label: "Lainnya", filters: [] },
  };

  function read() {
    try {
      const tasks = JSON.parse(localStorage.getItem(key));
      return Array.isArray(tasks)
        ? tasks.filter(
            (task) =>
              task &&
              typeof task.id === "string" &&
              Object.hasOwn(groups, task.category) &&
              typeof task.title === "string" &&
              typeof task.description === "string" &&
              typeof task.location === "string" &&
              Number.isSafeInteger(task.price) &&
              task.price > 0 &&
              typeof task.deadline === "string" &&
              Number.isFinite(Date.parse(task.deadline)) &&
              Number.isFinite(task.createdAt),
          )
        : [];
    } catch {
      return [];
    }
  }

  function publish(task) {
    localStorage.setItem(key, JSON.stringify([task, ...read()]));
  }

  function readClaims() {
    try {
      const stored = JSON.parse(sessionStorage.getItem(claimKey));
      if (Array.isArray(stored)) {
        for (const id of stored) if (typeof id === "string") claims.add(id);
      }
    } catch {
      /* Keep the current page's demo state if storage is unavailable. */
    }
    return new Set(claims);
  }

  function claim(id) {
    readClaims();
    claims.add(String(id));
    try {
      sessionStorage.setItem(claimKey, JSON.stringify([...claims]));
    } catch {
      /* Keep the in-memory claim. */
    }
  }

  return { read, publish, groups, readClaims, claim };
})();
