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

    const closeStart = new Date(year, month, thu1 + 9);
    const closeEnd = new Date(year, month, thu1 + 16);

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
    const closeS = dayMs(closeStart);
    const closeE = dayMs(closeEnd);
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

    document.querySelectorAll("[data-dyn-close-ship]").forEach((el) => {
      el.textContent = fmtDate(el.dataset.dynCloseShip, closeStart);
    });

    document.querySelectorAll("[data-dyn-close-return]").forEach((el) => {
      el.textContent = fmtDate(el.dataset.dynCloseReturn, closeEnd);
    });

    document.querySelectorAll("[data-dyn-close-warn]").forEach((el) => {
      const l = el.dataset.dynCloseWarn;
      const span =
        q1Start.getMonth() === q1End.getMonth()
          ? `${q1Start.getDate()}–${q1End.getDate()} ${monthShort(l, q1Start)}`
          : `${q1Start.getDate()} ${monthShort(l, q1Start)}–${q1End.getDate()} ${monthShort(l, q1End)}`;
      el.textContent =
        l === "th"
          ? `คิวที่ต้องการจะลงอยู่ในช่วงวันเผื่อสำหรับทำความสะอาดและจัดส่ง (คิวเดิม ${span}) ยืนยันที่จะลงคิวต่อหรือไม่`
          : `The queue slot falls within the buffer period set aside for cleaning and shipping (existing booking ${span}). Do you wish to proceed?`;
    });

    document.querySelectorAll("[data-dyn-selected-date]").forEach((el) => {
      const l = el.dataset.dynSelectedDate;
      el.textContent = `${q2Start.getDate()} ${monthLong(l, q2Start)} ${q2Start.getFullYear()}`;
    });

    function dayClass(kind, cellDate, inCurrentMonth) {
      const t = dayMs(cellDate);
      if (kind === "hero") {
        if (t === q1S || t === q2S) return "app-cal-day app-cal-day--ship";
        if (t === q1E || t === q2E) return "app-cal-day app-cal-day--return";
        if ((t > q1S && t < q1E) || (t > q2S && t < q2E)) return "app-cal-day app-cal-day--booked";
        if (inCurrentMonth && cellDate.getDate() === todayDate) return "app-cal-day app-cal-day--today";
        return inCurrentMonth ? "app-cal-day" : "app-cal-day app-cal-day--muted";
      }
      if (kind === "shop") {
        if (t === q2S) return "app-cal-day app-cal-day--ship app-cal-day--selected-ship";
        if (t === q1S) return "app-cal-day app-cal-day--ship";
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
      if (kind === "close") {
        if (t === closeS) return "app-cal-day app-cal-day--ship";
        if (t > closeS && t < closeE) return "app-cal-day app-cal-day--booked";
        if (t === closeE) return "app-cal-day app-cal-day--return";
        return inCurrentMonth ? "app-cal-day" : "app-cal-day app-cal-day--muted";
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
        const cls = dayClass(kind, cellDate, inCurrentMonth);
        s.className = cls;
        const labelText = String(
          dayNum < 1 ? prevMonthDays + dayNum : dayNum > daysInMonth ? dayNum - daysInMonth : dayNum
        );
        if (kind === "shop" && (cls.includes("--ship") || cls.includes("--booked") || cls.includes("--return"))) {
          s.append(document.createTextNode(labelText));
          const c = document.createElement("span");
          c.className = "app-cal-count";
          const t = dayMs(cellDate);
          c.textContent = t >= q2S && t <= q2E ? "2" : "1";
          s.appendChild(c);
        } else {
          s.textContent = labelText;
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
    const langBtn = event.target instanceof Element ? event.target.closest("[data-set-lang]") : null;
    if (langBtn) {
      const next = langBtn.dataset.setLang === "en" ? "en" : "th";
      applyLang(next, true);
      return;
    }

    const filterBtn = event.target instanceof Element ? event.target.closest("[data-cal-filter]") : null;
    if (filterBtn) {
      const card = filterBtn.closest(".hero-calendar-card");
      const grid = card?.querySelector('[data-dyn-cal="hero"]');
      if (!card || !grid) return;

      const value = filterBtn.dataset.calFilter;
      const isAlreadyActive = grid.dataset.activeFilter === value;

      if (isAlreadyActive) {
        delete grid.dataset.activeFilter;
      } else {
        grid.dataset.activeFilter = value;
      }

      card.querySelectorAll("[data-cal-filter]").forEach((btn) => {
        btn.setAttribute("aria-pressed", String(!isAlreadyActive && btn.dataset.calFilter === value));
      });
    }
  });
})();
