/* Группа «Отзывы»: окно «Оставить отзыв» и переключатель «Только с видео». Без зависимостей. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* окно «Оставить отзыв»: крестик, подложка, Esc; фокус внутри окна; прокрутка страницы заблокирована */
  const modal = document.querySelector("[data-rmodal]");
  if (modal) {
    const box = modal.querySelector(".rmodal__box");
    const form = modal.querySelector("[data-rform]");
    const select = form.querySelector("select");
    const text = form.querySelector("textarea");
    const textField = text.closest(".rfield");
    let opener = null;

    const isOpen = () => modal.classList.contains("is-open");
    const focusables = () => [...box.querySelectorAll("button, a[href], input, select, textarea")].filter((el) => !el.disabled);
    const open = (btn) => {
      opener = btn;
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-locked");
      setTimeout(() => form.querySelector("input").focus({ preventScroll: true }), reduce ? 0 : 80);
    };
    const close = () => {
      if (!isOpen()) return;
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-locked");
      textField.classList.remove("is-err");
      if (opener) opener.focus({ preventScroll: true });
    };

    document.querySelectorAll("[data-rmodal-open]").forEach((b) => b.addEventListener("click", () => open(b)));
    modal.querySelectorAll("[data-rmodal-close]").forEach((b) => b.addEventListener("click", close));
    document.addEventListener("keydown", (ev) => {
      if (!isOpen()) return;
      if (ev.key === "Escape") { close(); return; }
      if (ev.key !== "Tab") return;
      const items = focusables(), first = items[0], last = items[items.length - 1];
      if (ev.shiftKey && (document.activeElement === first || !box.contains(document.activeElement))) { last.focus(); ev.preventDefault(); }
      else if (!ev.shiftKey && (document.activeElement === last || !box.contains(document.activeElement))) { first.focus(); ev.preventDefault(); }
    });

    /* «Врач» серым, пока врач не выбран — как подсказка в остальных полях */
    const syncSelect = () => select.classList.toggle("is-empty", !select.value);
    select.addEventListener("change", syncSelect);
    syncSelect();

    /* обязательное поле в макете одно — «Текст отзыва: *». Отправки нет, состояния «спасибо» в макете нет — окно закрывается */
    text.addEventListener("input", () => textField.classList.remove("is-err"));
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      textField.classList.remove("is-err");
      if (!text.value.trim()) {
        void textField.offsetWidth;
        textField.classList.add("is-err");
        text.focus();
        return;
      }
      form.reset();
      syncSelect();
      close();
    });
  }

  /* «Только с видео»: ручка переезжает, затем переход на соседнюю страницу (отзывы ↔ видеоотзывы) */
  document.querySelectorAll("[data-rswitch]").forEach((a) => {
    const initial = a.classList.contains("is-on");
    const set = (on) => { a.classList.toggle("is-on", on); a.setAttribute("aria-checked", on); };
    const go = () => {
      set(!initial);
      setTimeout(() => { location.href = a.href; }, reduce ? 0 : 300);
    };
    addEventListener("pageshow", (ev) => { if (ev.persisted) set(initial); }); /* «назад» из кэша браузера — вернуть исходное положение */
    a.addEventListener("click", (ev) => {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
      ev.preventDefault();
      go();
    });
    a.addEventListener("keydown", (ev) => { if (ev.key === " ") { ev.preventDefault(); go(); } });
  });
})();
