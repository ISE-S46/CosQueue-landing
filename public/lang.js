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

  function hydrateDynamicCalendars() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDow = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();
    const totalCells = firstDow + daysInMonth > 35 ? 42 : 35;

    const localeOf = (lang) => (lang === "th" ? "th-TH-u-ca-gregory" : "en-US");
    const monthLong = (lang) =>
      new Intl.DateTimeFormat(localeOf(lang), { month: "long" }).format(new Date(year, month, 1));
    const monthShort = (lang) =>
      new Intl.DateTimeFormat(localeOf(lang), { month: "short" }).format(new Date(year, month, 1));

    const fmtFull = (lang) => `${monthLong(lang)} ${year}`;
    const fmtDate = (lang, day) => `${day} ${monthShort(lang)} ${year}`;

    document.querySelectorAll("[data-dyn-month]").forEach((el) => {
      el.textContent = fmtFull(el.dataset.dynMonth);
    });

    document.querySelectorAll("[data-dyn-range]").forEach((el) => {
      const l = el.dataset.dynRange;
      el.textContent = `${fmtDate(l, 18)} - ${fmtDate(l, 21)}`;
    });

    document.querySelectorAll("[data-dyn-attempt-ship]").forEach((el) => {
      el.textContent = fmtDate(el.dataset.dynAttemptShip, 20);
    });

    document.querySelectorAll("[data-dyn-attempt-return]").forEach((el) => {
      el.textContent = fmtDate(el.dataset.dynAttemptReturn, 22);
    });

    document.querySelectorAll("[data-dyn-overlap-err]").forEach((el) => {
      const l = el.dataset.dynOverlapErr;
      const m = monthShort(l);
      el.textContent =
        l === "th"
          ? `ช่วงวันที่ทับกับคิวเดิม (18–21 ${m}) ไม่สามารถบันทึกซ้อนได้`
          : `Overlaps existing queue (18–21 ${m}). Booking rejected.`;
    });

    document.querySelectorAll("[data-dyn-selected-date]").forEach((el) => {
      const l = el.dataset.dynSelectedDate;
      el.textContent = `21 ${monthLong(l)} ${year}`;
    });

    function dayClass(kind, d) {
      if (kind === "hero") {
        if (d === 18) return "app-cal-day app-cal-day--ship";
        if (d === 19 || d === 20) return "app-cal-day app-cal-day--booked";
        if (d === 21) return "app-cal-day app-cal-day--return";
      } else if (kind === "buffer") {
        if (d === 10) return "app-cal-day app-cal-day--ship";
        if (d === 11) return "app-cal-day app-cal-day--booked";
        if (d === 12) return "app-cal-day app-cal-day--return";
        if (d === 13) return "app-cal-day app-cal-day--conflict";
        if (d === 14) return "app-cal-day app-cal-day--buffer";
      } else if (kind === "public") {
        if (d >= 18 && d <= 21) return "app-cal-day app-cal-day--booked";
      }
      return "app-cal-day";
    }

    document.querySelectorAll("[data-dyn-cal]").forEach((grid) => {
      const kind = grid.dataset.dynCal;
      const lang = grid.dataset.calLang;
      const dows =
        lang === "th"
          ? ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."]
          : ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

      const frag = document.createDocumentFragment();
      for (const label of dows) {
        const s = document.createElement("span");
        s.className = "app-cal-dow";
        s.textContent = label;
        frag.appendChild(s);
      }

      for (let i = 0; i < totalCells; i++) {
        const s = document.createElement("span");
        const dayNum = i - firstDow + 1;
        if (dayNum < 1) {
          s.className = "app-cal-day app-cal-day--muted";
          s.textContent = String(prevMonthDays + dayNum);
        } else if (dayNum > daysInMonth) {
          s.className = "app-cal-day app-cal-day--muted";
          s.textContent = String(dayNum - daysInMonth);
        } else {
          s.className = dayClass(kind, dayNum);
          s.textContent = String(dayNum);
        }
        frag.appendChild(s);
      }

      grid.replaceChildren(frag);
    });
  }

  let initial = "th";
  try {
    if (localStorage.getItem(STORAGE_KEY) === "en") initial = "en";
  } catch {
    // Default to Thai when storage is unavailable.
  }

  applyLang(initial, false);
  hydrateDynamicCalendars();

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target.closest("[data-set-lang]") : null;
    if (!target) return;
    const next = target.dataset.setLang === "en" ? "en" : "th";
    applyLang(next, true);
  });
})();
