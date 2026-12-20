(() => {
  const tabs = [...document.querySelectorAll('.profil-tabs [role="tab"]')];

  function selectTab(selected) {
    for (const tab of tabs) {
      const active = tab === selected;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden =
        !active;
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (event) => {
      const next = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      selectTab(tabs[next]);
      tabs[next].focus();
    });
  });

  const badges = [...document.querySelectorAll("[data-criterion]")];
  const badgeDetail = document.querySelector("#profil-badge-detail");
  const badgeHint = badgeDetail.textContent;
  let pinnedBadge;

  function showCriterion(badge = pinnedBadge) {
    badgeDetail.textContent = badge?.dataset.criterion ?? badgeHint;
  }

  for (const badge of badges) {
    badge.addEventListener("pointerenter", () => showCriterion(badge));
    badge.addEventListener("pointerleave", () => showCriterion());
    badge.addEventListener("focus", () => showCriterion(badge));
    badge.addEventListener("blur", () => showCriterion());
    badge.addEventListener("click", () => {
      pinnedBadge = pinnedBadge === badge ? undefined : badge;
      for (const item of badges)
        item.setAttribute("aria-pressed", String(item === pinnedBadge));
      showCriterion();
    });
  }

  const chat = document.querySelector("#profil-chat");
  const chatTrigger = document.querySelector("#profil-chat-trigger");
  const chatInput = document.querySelector("#profil-chat-input");
  const chatMessages = document.querySelector("#profil-chat-messages");
  const chatLog = chatMessages.parentElement;

  function scrollToLatestMessage() {
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  chatTrigger.addEventListener("click", () => {
    chat.showModal();
    scrollToLatestMessage();
  });
  chat.addEventListener("click", (event) => {
    if (event.target === chat) chat.close();
  });
  chat.addEventListener("close", () =>
    chatTrigger.focus({ preventScroll: true }),
  );
  chatInput.addEventListener("input", () => chatInput.setCustomValidity(""));
  document
    .querySelector("#profil-chat-form")
    .addEventListener("submit", (event) => {
      event.preventDefault();
      const text = chatInput.value.trim();
      if (!text) {
        chatInput.setCustomValidity("Tulis pesan sebelum mengirim.");
        chatInput.reportValidity();
        return;
      }
      const message = document.createElement("li");
      const author = document.createElement("span");
      const body = document.createElement("p");
      message.className = "detail-message detail-message--reply";
      author.textContent = "Kamu · Demo";
      body.textContent = text;
      message.append(author, body);
      chatMessages.append(message);
      chatInput.value = "";
      chatInput.focus();
      scrollToLatestMessage();
    });
})();
