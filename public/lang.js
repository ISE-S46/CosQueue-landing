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

  let dynQueueBounds = null;

  function applyUpcomingBar(el, refMs, startMs, endMs) {
    const scope = el.closest("[data-upcoming-scope]")?.dataset.upcomingScope;
    if (!scope) return;
    el.classList.remove(
      "app-upcoming-item--bar",
      "app-upcoming-item--ship",
      "app-upcoming-item--booked",
      "app-upcoming-item--return"
    );
    if (refMs < startMs || refMs > endMs) return;
    el.classList.add("app-upcoming-item--bar");
    if (scope === "public") {
      el.classList.add("app-upcoming-item--booked");
    } else if (refMs === startMs) {
      el.classList.add("app-upcoming-item--ship");
    } else if (refMs === endMs) {
      el.classList.add("app-upcoming-item--return");
    } else {
      el.classList.add("app-upcoming-item--booked");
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

    const closePrevEnd = new Date(year, month, thu1 + 7);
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
    const closePrevE = dayMs(closePrevEnd);
    const closeS = dayMs(closeStart);
    const closeE = dayMs(closeEnd);
    const q2S = dayMs(q2Start);
    const q2E = dayMs(q2End);

    document.querySelectorAll("[data-dyn-month]").forEach((el) => {
      el.textContent = fmtMonthHeader(el.dataset.dynMonth);
    });

    const todayMs = dayMs(new Date(year, month, todayDate));
    const DAY_MS = 86400000;
    dynQueueBounds = { q1S, q1E, q2S, q2E };

    function isCloseFreeDay(t) {
      if ((t >= q1S && t <= q1E) || (t >= q2S && t <= q2E)) return false;
      const dist = Math.min(
        Math.abs(t - q1S),
        Math.abs(t - q1E),
        Math.abs(t - q2S),
        Math.abs(t - q2E)
      );
      return dist <= 2 * DAY_MS;
    }

    document.querySelectorAll("[data-dyn-q1]").forEach((el) => {
      el.textContent = fmtRange(el.dataset.dynQ1, q1Start, q1End);
      applyUpcomingBar(el, todayMs, q1S, q1E);
    });

    document.querySelectorAll("[data-dyn-q2]").forEach((el) => {
      el.textContent = fmtRange(el.dataset.dynQ2, q2Start, q2End);
      applyUpcomingBar(el, todayMs, q2S, q2E);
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
        q1Start.getMonth() === closePrevEnd.getMonth()
          ? `${q1Start.getDate()}–${closePrevEnd.getDate()} ${monthShort(l, q1Start)}`
          : `${q1Start.getDate()} ${monthShort(l, q1Start)}–${closePrevEnd.getDate()} ${monthShort(l, closePrevEnd)}`;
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
        return inCurrentMonth ? "app-cal-day app-cal-day--free" : "app-cal-day app-cal-day--muted";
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
        return inCurrentMonth ? "app-cal-day app-cal-day--free" : "app-cal-day app-cal-day--muted";
      }
      if (kind === "close") {
        if (t === q1S || t === closeS) return "app-cal-day app-cal-day--ship";
        if ((t > q1S && t < closePrevE) || (t > closeS && t < closeE)) return "app-cal-day app-cal-day--booked";
        if (t === closePrevE || t === closeE) return "app-cal-day app-cal-day--return";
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
        if ((kind === "hero" || kind === "public") && inCurrentMonth) {
          const btn = document.createElement("button");
          btn.type = "button";
          const t = dayMs(cellDate);
          const isSelected = t === todayMs;
          btn.className = `${cls} app-cal-day--clickable${isSelected ? " app-cal-day--selected-active" : ""}`;
          btn.dataset.calSelectDay = String(t);
          btn.dataset.calKind = kind;
          if (kind === "public") {
            btn.dataset.calClose = String(isCloseFreeDay(t));
          }
          btn.setAttribute("aria-pressed", String(isSelected));
          btn.textContent = labelText;
          frag.appendChild(btn);
        } else if (kind === "shop" && (cls.includes("--ship") || cls.includes("--booked") || cls.includes("--return"))) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `${cls} app-cal-day--clickable`;
          const t = dayMs(cellDate);
          const isQ2 = t >= q2S && t <= q2E;
          const status = t === q1S || t === q2S ? "ship" : t === q1E || t === q2E ? "return" : "booked";
          btn.dataset.shopDay = String(t);
          btn.dataset.shopGroup = isQ2 ? "2" : "1";
          btn.dataset.shopStatus = status;
          btn.dataset.shopDateLabel = `${cellDate.getDate()} ${monthLong(lang, cellDate)} ${cellDate.getFullYear()}`;
          btn.dataset.shopRange = isQ2 ? fmtRange(lang, q2Start, q2End) : fmtRange(lang, q1Start, q1End);
          btn.setAttribute("aria-pressed", String(t === q2S));
          btn.append(document.createTextNode(labelText));
          const c = document.createElement("span");
          c.className = "app-cal-count";
          c.textContent = isQ2 ? "2" : "1";
          btn.appendChild(c);
          frag.appendChild(btn);
        } else {
          s.textContent = labelText;
          frag.appendChild(s);
        }
      }

      grid.replaceChildren(frag);

      if (kind === "public") {
        const notice = grid.closest(".app-window")?.querySelector("[data-public-close-notice]");
        if (notice) notice.hidden = !isCloseFreeDay(todayMs);
      }
    });
  }

  let initial = "th";
  try {
    if (localStorage.getItem(STORAGE_KEY) === "en") initial = "en";
  } catch {
    // Default to Thai when storage is unavailable.
  }

  function initScrollReveals() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = document.querySelectorAll("[data-reveal]");
    if (reduced || !("IntersectionObserver" in window) || targets.length === 0) return;

    document.documentElement.classList.add("js-reveal");

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target;
          const isNoDouble = el.getAttribute("data-shot") === "no-double";
          if (entry.isIntersecting) {
            el.classList.add("is-visible");
            if (isNoDouble) {
              const alert = el.querySelector(".app-alert-danger--real");
              if (alert) {
                alert.classList.remove("is-shaking");
                void alert.offsetWidth;
                alert.classList.add("is-shaking");
              }
            }
          } else {
            el.classList.remove("is-visible");
            if (isNoDouble) {
              el.querySelector(".app-alert-danger--real")?.classList.remove("is-shaking");
            }
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );

    targets.forEach((el) => io.observe(el));
  }

  function buildShopQueueItem(name, size, statusKey, statusLabel, rangeText) {
    const item = document.createElement("div");
    item.className = "app-day-item";

    const top = document.createElement("div");
    top.className = "app-day-item-top";

    const nameWrap = document.createElement("span");
    nameWrap.className = "app-day-item-name";
    const strong = document.createElement("strong");
    strong.textContent = name;
    const tag = document.createElement("span");
    tag.className = "app-tag";
    tag.textContent = size;
    nameWrap.append(strong, document.createTextNode(" "), tag);

    const pill = document.createElement("span");
    pill.className = `status-pill status-pill--${statusKey} status-pill--bordered`;
    const dot = document.createElement("span");
    dot.className = "status-dot";
    pill.append(dot, document.createTextNode(statusLabel));

    top.append(nameWrap, pill);

    const range = document.createElement("div");
    range.className = `app-day-range-box app-day-range-box--${statusKey}`;
    range.textContent = rangeText;

    item.append(top, range);
    return item;
  }

  applyLang(initial, false);
  hydrateDynamicCalendars();
  initScrollReveals();

  document.addEventListener("click", (event) => {
    const langBtn = event.target instanceof Element ? event.target.closest("[data-set-lang]") : null;
    if (langBtn) {
      const next = langBtn.dataset.setLang === "en" ? "en" : "th";
      applyLang(next, true);
      return;
    }

    const selectDayBtn = event.target instanceof Element ? event.target.closest("[data-cal-select-day]") : null;
    if (selectDayBtn) {
      const card = selectDayBtn.closest(".app-window");
      if (!card) return;

      card.querySelectorAll("[data-cal-select-day]").forEach((btn) => {
        btn.classList.remove("app-cal-day--selected-active");
        btn.setAttribute("aria-pressed", "false");
      });
      selectDayBtn.classList.add("app-cal-day--selected-active");
      selectDayBtn.setAttribute("aria-pressed", "true");

      const selectedMs = Number(selectDayBtn.dataset.calSelectDay);
      if (dynQueueBounds) {
        const { q1S, q1E, q2S, q2E } = dynQueueBounds;
        card.querySelectorAll("[data-dyn-q1]").forEach((el) => applyUpcomingBar(el, selectedMs, q1S, q1E));
        card.querySelectorAll("[data-dyn-q2]").forEach((el) => applyUpcomingBar(el, selectedMs, q2S, q2E));
      }

      if (selectDayBtn.dataset.calKind === "public") {
        const notice = card.querySelector("[data-public-close-notice]");
        if (notice) notice.hidden = selectDayBtn.dataset.calClose !== "true";
      }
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
      return;
    }

    const shopDayBtn = event.target instanceof Element ? event.target.closest("[data-shop-day]") : null;
    if (shopDayBtn) {
      const widget = shopDayBtn.closest("[data-shopcal-widget]");
      if (!widget) return;

      widget.querySelectorAll("[data-shop-day]").forEach((btn) => {
        btn.classList.remove("app-cal-day--selected-ship", "app-cal-day--selected-active");
        btn.setAttribute("aria-pressed", "false");
      });
      shopDayBtn.classList.add("app-cal-day--selected-active");
      shopDayBtn.setAttribute("aria-pressed", "true");

      const lang = widget.dataset.shopcalLang;
      const group = shopDayBtn.dataset.shopGroup;
      const statusKey = shopDayBtn.dataset.shopStatus;
      const statusLabel =
        statusKey === "ship"
          ? widget.dataset.stShip
          : statusKey === "return"
            ? widget.dataset.stReturn
            : widget.dataset.stBooked;

      const dateEl = widget.querySelector("[data-dyn-selected-date]");
      const countEl = widget.querySelector("[data-shopcal-count]");
      const itemsEl = widget.querySelector("[data-shopcal-items]");
      const panelEl = widget.querySelector("[data-shopcal-panel]");

      if (dateEl) dateEl.textContent = shopDayBtn.dataset.shopDateLabel || "";
      if (countEl) {
        countEl.textContent =
          lang === "th"
            ? `${group} คิว`
            : group === "1"
              ? "1 queue"
              : `${group} queues`;
      }

      if (itemsEl) {
        const frag = document.createDocumentFragment();
        const rangeText = shopDayBtn.dataset.shopRange || "";
        frag.appendChild(
          buildShopQueueItem(widget.dataset.c1Name || "", "S", statusKey, statusLabel || "", rangeText)
        );
        if (group === "2") {
          frag.appendChild(
            buildShopQueueItem(widget.dataset.c2Name || "", "XS", statusKey, statusLabel || "", rangeText)
          );
        }
        itemsEl.replaceChildren(frag);
      }

      if (panelEl) {
        panelEl.classList.remove("is-updating");
        void panelEl.offsetWidth;
        panelEl.classList.add("is-updating");
      }
      return;
    }

    const bufferBtn = event.target instanceof Element ? event.target.closest("[data-buffer-action]") : null;
    if (bufferBtn) {
      const stage = bufferBtn.closest("[data-buffer-stage]");
      if (!stage) return;
      const action = bufferBtn.dataset.bufferAction;
      const toast = stage.querySelector("[data-buffer-toast]");
      const isThai = stage.dataset.stageLang === "th";

      if (action === "cancel") {
        stage.dataset.modalState = "dismissed";
        if (toast) toast.textContent = isThai ? "ยกเลิกการลงคิวแล้ว" : "Booking cancelled";
      } else if (action === "confirm") {
        stage.dataset.modalState = "confirmed";
        if (toast) toast.textContent = isThai ? "บันทึกคิวแล้ว (ตัวอย่าง)" : "Booking saved (preview)";
      } else if (action === "replay") {
        delete stage.dataset.modalState;
        if (toast) toast.textContent = "";
      }
    }
  });
})();
