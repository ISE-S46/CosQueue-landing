(() => {
  const STORAGE_KEY = "cosq-landing:lang";

  function applyLang(lang, persist) {
    const root = document.documentElement;
    root.lang = lang;
    root.dataset.lang = lang;

    const title = lang === "en" ? root.dataset.titleEn : root.dataset.titleTh;
    if (title) document.title = title;

    document.querySelectorAll("[data-set-lang]").forEach((btn) => {
      const active = btn.dataset.setLang === lang;
      btn.classList.toggle("lang-switch__item--active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch {
        // Ignore storage failures in private browsing modes.
      }
    }
  }

  let initial = "th";
  try {
    if (localStorage.getItem(STORAGE_KEY) === "en") initial = "en";
  } catch {
    // Default to Thai when storage is unavailable.
  }

  applyLang(initial, false);

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target.closest("[data-set-lang]") : null;
    if (!target) return;
    const next = target.dataset.setLang === "en" ? "en" : "th";
    applyLang(next, true);
  });
})();
