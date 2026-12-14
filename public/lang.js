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

    // Two realistic queues in the current month: each ships Thursday, returns next Friday (+8 days).
    const firstThu = 1 + ((4 - firstDow + 7) % 7);
    const q1 = { ship: firstThu, ret: firstThu + 8 };
    const q2 = { ship: firstThu + 14, ret: firstThu + 22 };

    const localeOf = (lang) => (lang === "th" ? "th-TH-u-ca-gregory" : "en-US");
    const fmtMonthLong = (lang, d) =>
      new Intl.DateTimeFormat(localeOf(lang), { month: "long" }).format(d);
    const fmtMonthShort = (lang, d) =>
      new Intl.DateTimeFormat(localeOf(lang), { month: "short" }).format(d);
    const fmtDate = (lang, dayOffset) => {
      const d = new Date(year, month, dayOffset);
      return `${d.getDate()} ${fmtMonthShort(lang, d)} ${d.getFullYear()}`;
    };

    const thisMonthDate = new Date(year, month, 1);

    document.querySelectorAll("[data-dyn-month]").forEach((el) => {
      const l = el.dataset.dynMonth;
      el.textContent = `${fmtMonthLong(l, thisMonthDate)} ${year}`;
    });

    document.querySelectorAll("[data-dyn-range-1]").forEach((el) => {
      const l = el.dataset.dynRange1;
      el.textContent = `${fmtDate(l, q1.ship)} - ${fmtDate(l, q1.ret)}`;
    });

    document.querySelectorAll("[data-dyn-range-2]").forEach((el) => {
      const l = el.dataset.dynRange2;
      el.textContent = `${fmtDate(l, q2.ship)} - ${fmtDate(l, q2.ret)}`;
    });

    // Overlap example: attempts to ship 2 days before q1 returns
    const overlapShip = q1.ret - 2;
    const overlapRet = overlapShip + 8;
    document.querySelectorAll("[data-dyn-attempt-ship]").forEach((el) => {
      el.textContent = fmtDate(el.dataset.dynAttemptShip, overlapShip);
    });
    document.querySelectorAll("[data-dyn-attempt-return]").forEach((el) => {
      el.textContent = fmtDate(el.dataset.dynAttemptReturn, overlapRet);
    });
    document.querySelectorAll("[data-dyn-overlap-err]").forEach((el) => {
      const l = el.dataset.dynOverlapErr;
      const m = fmtMonthShort(l, thisMonthDate);
      el.textContent =
        l === "th"
          ? `ช่วงวันที่ทับกับคิวเดิม (${q1.ship}–${q1.ret} ${m}) ไม่สามารถบันทึกซ้อนได้`
          : `Overlaps existing queue (${q1.ship}–${q1.ret} ${m}). Booking rejected.`;
    });

    // Cleaning buffer example: 2 days after q1 return (ret+1 conflict, ret+2 buffer)
    const buf1 = q1.ret + 1;
    const buf2 = q1.ret + 2;
    document.querySelectorAll("[data-dyn-buffer-warn]").forEach((el) => {
      const l = el.dataset.dynBufferWarn;
      el.textContent =
        l === "th"
          ? `คิวเดิมรับชุดคืนวันที่ ${q1.ret} · พักซัก ${buf1}–${buf2} · คิวใหม่เริ่ม ${buf1}`
          : `Previous return ${q1.ret} · 2-day buffer (${buf1}–${buf2}) · New booking starts ${buf1}`;
    });

    document.querySelectorAll("[data-dyn-selected-date]").forEach((el) => {
      const l = el.dataset.dynSelectedDate;
      el.textContent = `${q1.ret} ${fmtMonthLong(l, thisMonthDate)} ${year}`;
    });

    function dayClass(kind, dayNum) {
      if (kind === "hero") {
        if (dayNum === q1.ship || dayNum === q2.ship) return "app-cal-day app-cal-day--ship";
        if (dayNum === q1.ret || dayNum === q2.ret) return "app-cal-day app-cal-day--return";
        if ((dayNum > q1.ship && dayNum < q1.ret) || (dayNum > q2.ship && dayNum < q2.ret)) {
          return "app-cal-day app-cal-day--booked";
        }
      } else if (kind === "buffer") {
        if (dayNum === q1.ship) return "app-cal-day app-cal-day--ship";
        if (dayNum > q1.ship && dayNum < q1.ret) return "app-cal-day app-cal-day--booked";
        if (dayNum === q1.ret) return "app-cal-day app-cal-day--return";
        if (dayNum === buf1) return "app-cal-day app-cal-day--conflict";
        if (dayNum === buf2) return "app-cal-day app-cal-day--buffer";
      } else if (kind === "public") {
        if ((dayNum >= q1.ship && dayNum <= q1.ret) || (dayNum >= q2.ship && dayNum <= q2.ret)) {
          return "app-cal-day app-cal-day--booked";
        }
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
          const cls = dayClass(kind, dayNum);
          s.className = cls === "app-cal-day" ? "app-cal-day app-cal-day--muted" : cls;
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
