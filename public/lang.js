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
    const todayDate = now.getDate();
    const firstDow = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();
    const totalCells = firstDow + daysInMonth > 35 ? 42 : 35;

    // Two realistic rental queues: each ships on Thursday and returns next Friday (8 days later)
    const thu1 = 1 + ((4 - firstDow + 7) % 7);
    const q1Start = new Date(year, month, thu1);
    const q1End = new Date(year, month, thu1 + 8);

    const thu2 = thu1 + 14;
    const q2Start = new Date(year, month, thu2);
    const q2End = new Date(year, month, thu2 + 8);

    const attemptStart = new Date(year, month, thu2 + 7);
    const attemptEnd = new Date(year, month, thu2 + 15);

    const localeOf = (lang) => (lang === "th" ? "th-TH-u-ca-gregory" : "en-US");
    const monthLong = (lang, date) =>
      new Intl.DateTimeFormat(localeOf(lang), { month: "long" }).format(date);
    const monthShort = (lang, date) =>
      new Intl.DateTimeFormat(localeOf(lang), { month: "short" }).format(date);

    const fmtDate = (lang, date) => `${date.getDate()} ${monthShort(lang, date)} ${date.getFullYear()}`;
    const fmtRange = (lang, a, b) => `${fmtDate(lang, a)} - ${fmtDate(lang, b)}`;
    const fmtMonthHeader = (lang) => `${monthLong(lang, new Date(year, month, 1))} ${year}`;

    const dayMs = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const q1S = dayMs(q1Start);
    const q1E = dayMs(q1End);
    const q2S = dayMs(q2Start);
    const q2E = dayMs(q2End);

    document.querySelectorAll("[data-dyn-month]").forEach((el) => {
      el.textContent = fmtMonthHeader(el.dataset.dynMonth);
    });

    document.querySelectorAll("[data-dyn-q1]").forEach((el) => {
      el.textContent = fmtRange(el.dataset.dynQ1, q1Start, q1End);
    });

    document.querySelectorAll("[data-dyn-q2]").forEach((el) => {
      el.textContent = fmtRange(el.dataset.dynQ2, q2Start, q2End);
    });

    document.querySelectorAll("[data-dyn-attempt-ship]").forEach((el) => {
      el.textContent = fmtDate(el.dataset.dynAttemptShip, attemptStart);
    });

    document.querySelectorAll("[data-dyn-attempt-return]").forEach((el) => {
      el.textContent = fmtDate(el.dataset.dynAttemptReturn, attemptEnd);
    });

    document.querySelectorAll("[data-dyn-overlap-err]").forEach((el) => {
      const l = el.dataset.dynOverlapErr;
      const span =
        q2Start.getMonth() === q2End.getMonth()
          ? `${q2Start.getDate()}–${q2End.getDate()} ${monthShort(l, q2Start)}`
          : `${q2Start.getDate()} ${monthShort(l, q2Start)}–${q2End.getDate()} ${monthShort(l, q2End)}`;
      el.textContent =
        l === "th"
          ? `ช่วงวันที่ทับกับคิวเดิม (${span}) ไม่สามารถบันทึกซ้อนได้`
          : `Overlaps existing queue (${span}). Booking rejected.`;
    });

    document.querySelectorAll("[data-dyn-selected-date]").forEach((el) => {
      const l = el.dataset.dynSelectedDate;
      el.textContent = `${q2End.getDate()} ${monthLong(l, q2End)} ${q2End.getFullYear()}`;
    });

    function dayClass(kind, cellDate, inCurrentMonth) {
      const t = dayMs(cellDate);
      if (kind === "hero") {
        if (t === q1S || t === q2S) return "app-cal-day app-cal-day--ship";
        if (t === q1E || t === q2E) return "app-cal-day app-cal-day--return";
        if ((t > q1S && t < q1E) || (t > q2S && t < q2E)) return "app-cal-day app-cal-day--booked";
        return inCurrentMonth ? "app-cal-day" : "app-cal-day app-cal-day--muted";
      }
      if (kind === "public") {
        if ((t >= q1S && t <= q1E) || (t >= q2S && t <= q2E)) {
          return inCurrentMonth ? "app-cal-day app-cal-day--booked" : "app-cal-day app-cal-day--booked app-cal-day--muted";
        }
        if (inCurrentMonth && cellDate.getDate() === todayDate) {
          return "app-cal-day app-cal-day--today";
        }
        return inCurrentMonth ? "app-cal-day" : "app-cal-day app-cal-day--muted";
      }
      if (kind === "buffer") {
        if (!inCurrentMonth) return "app-cal-day app-cal-day--muted";
        const d = cellDate.getDate();
        if (d === 10) return "app-cal-day app-cal-day--ship";
        if (d === 11) return "app-cal-day app-cal-day--booked";
        if (d === 12) return "app-cal-day app-cal-day--return";
        if (d === 13) return "app-cal-day app-cal-day--conflict";
        if (d === 14) return "app-cal-day app-cal-day--buffer";
        return "app-cal-day";
      }
      return inCurrentMonth ? "app-cal-day" : "app-cal-day app-cal-day--muted";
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
        const cellDate = new Date(year, month, dayNum);
        const inCurrentMonth = dayNum >= 1 && dayNum <= daysInMonth;
        s.className = dayClass(kind, cellDate, inCurrentMonth);
        s.textContent = String(
          dayNum < 1 ? prevMonthDays + dayNum : dayNum > daysInMonth ? dayNum - daysInMonth : dayNum
        );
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
