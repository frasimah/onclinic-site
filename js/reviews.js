/* Группа «Отзывы»: окно «Оставить отзыв» и переключатель «Только с видео». Без зависимостей. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* окно «Оставить отзыв» */
  const modal = document.querySelector(".js-rmodal");
  if (modal) {
    const box = modal.querySelector(".rmodal__box");
    const form = modal.querySelector(".js-rform");
    const select = form.querySelector("select");
    const text = form.querySelector("textarea");
    const textField = text.closest(".rfield");
    const consent = form.querySelector(".js-consent");
    const noteOk = form.querySelector(".js-form-ok");
    const noteErr = form.querySelector(".js-form-err");
    let opener = null;

    const isOpen = () => modal.classList.contains("is-open");
    const focusables = () => [...box.querySelectorAll("button, a[href], input, select, textarea")].filter((el) => !el.disabled);
    const open = (btn) => {
      opener = btn;
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-locked");
      if (noteOk) noteOk.hidden = true;
      if (noteErr) noteErr.hidden = true;
      setTimeout(() => form.querySelector("input").focus({ preventScroll: true }), reduce ? 0 : 80);
    };
    const close = () => {
      if (!isOpen()) return;
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-locked");
      textField.classList.remove("is-err");
      if (consent) {
        const cw = consent.closest(".consent-check");
        if (cw) cw.classList.remove("is-err");
      }
      if (opener) opener.focus({ preventScroll: true });
    };

    document.querySelectorAll(".js-rmodal-open").forEach((b) => b.addEventListener("click", () => open(b)));
    modal.querySelectorAll(".js-rmodal-close").forEach((b) => b.addEventListener("click", close));
    document.addEventListener("keydown", (ev) => {
      if (!isOpen()) return;
      if (ev.key === "Escape") { close(); return; }
      if (ev.key !== "Tab") return;
      const items = focusables(), first = items[0], last = items[items.length - 1];
      if (ev.shiftKey && (document.activeElement === first || !box.contains(document.activeElement))) { last.focus(); ev.preventDefault(); }
      else if (!ev.shiftKey && (document.activeElement === last || !box.contains(document.activeElement))) { first.focus(); ev.preventDefault(); }
    });

    const syncSelect = () => select.classList.toggle("is-empty", !select.value);
    select.addEventListener("change", syncSelect);
    syncSelect();

    text.addEventListener("input", () => textField.classList.remove("is-err"));
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      let ok = true;
      textField.classList.remove("is-err");
      if (!text.value.trim()) {
        void textField.offsetWidth;
        textField.classList.add("is-err");
        text.focus();
        ok = false;
      }
      if (consent) {
        const cw = consent.closest(".consent-check");
        if (cw) cw.classList.remove("is-err");
        if (!consent.checked) {
          if (cw) { void cw.offsetWidth; cw.classList.add("is-err"); }
          ok = false;
        }
      }
      if (noteOk) noteOk.hidden = !ok;
      if (noteErr) noteErr.hidden = ok;
      if (!ok) return;
      form.reset();
      syncSelect();
      setTimeout(close, reduce ? 0 : 900);
    });
  }

  /* фильтр по направлениям */
  const dirChips = [...document.querySelectorAll(".js-rv-dir")];
  const rvItems = [...document.querySelectorAll(".rv-item")];
  const rvEmpty = document.querySelector(".js-rv-empty");
  const rvMore = document.querySelector(".rv__more");
  if (dirChips.length && rvItems.length) {
    dirChips.forEach((chip) => chip.addEventListener("click", () => {
      const dir = chip.dataset.dir || "all";
      dirChips.forEach((c) => {
        const on = c === chip;
        c.classList.toggle("is-on", on);
        c.setAttribute("aria-pressed", String(on));
      });
      let visible = 0;
      rvItems.forEach((item) => {
        const match = dir === "all" || item.dataset.dir === dir;
        item.hidden = !match;
        if (match) {
          item.classList.add("is-in");
          visible++;
        }
      });
      if (rvEmpty) rvEmpty.hidden = visible > 0;
      if (rvMore) rvMore.hidden = visible === 0;
    }));
  }

  /* «Только с видео» */
  document.querySelectorAll(".js-rswitch").forEach((a) => {
    const initial = a.classList.contains("is-on");
    const set = (on) => { a.classList.toggle("is-on", on); a.setAttribute("aria-checked", String(on)); };
    const go = () => {
      set(!initial);
      setTimeout(() => { location.href = a.href; }, reduce ? 0 : 300);
    };
    addEventListener("pageshow", (ev) => { if (ev.persisted) set(initial); });
    a.addEventListener("click", (ev) => {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
      ev.preventDefault();
      go();
    });
    a.addEventListener("keydown", (ev) => { if (ev.key === " ") { ev.preventDefault(); go(); } });
  });
})();
