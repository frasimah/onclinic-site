/* ОН КЛИНИК — группа «Кейсы»: фильтр и «Показать ещё» в списке кейсов, форма записи на лендинге акции. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* фильтр кейсов: данных о принадлежности кейсов к направлениям нет — переключается только активное состояние */
  const tags = $$("[data-ktag]");
  const sel = $("[data-kselect]");
  if (tags.length || sel) {
    const setActive = (v) => {
      tags.forEach((t) => { const on = t.dataset.ktag === v; t.classList.toggle("is-on", on); t.setAttribute("aria-pressed", on); });
      if (sel) sel.value = v;
    };
    tags.forEach((t) => t.addEventListener("click", () => setActive(t.classList.contains("is-on") ? "" : t.dataset.ktag)));
    if (sel) sel.addEventListener("change", () => setActive(sel.value));
  }

  /* «Показать ещё»: скрытые на этой ширине кейсы (телефон — после трёх, две колонки — девятый) открываются по три */
  const more = $("[data-kmore]");
  const grid = $("[data-kgrid]");
  if (more && grid) {
    more.addEventListener("click", () => {
      const hidden = $$(".kcard", grid).filter((c) => getComputedStyle(c).display === "none");
      if (!hidden.length) return;
      hidden.slice(0, 3).forEach((c) => { c.classList.remove("is-extra", "is-extra-t"); c.classList.add("is-in"); });
      if (hidden.length <= 3) more.parentElement.classList.add("is-done");
    });
  }

  /* форма записи на акцию: обязателен только телефон */
  const form = $("[data-lform]");
  if (form) {
    const phone = $("[data-lphone]", form);
    const note = $("[data-lnote]", form);
    phone.addEventListener("input", () => {
      let d = phone.value.replace(/\D/g, "");
      if (d.startsWith("8")) d = "7" + d.slice(1);
      if (!d.startsWith("7")) d = "7" + d;
      const p = d.slice(1, 11);
      let out = "+7";
      if (p.length) out += " (" + p.slice(0, 3);
      if (p.length >= 3) out += ")";
      if (p.length > 3) out += " " + p.slice(3, 6);
      if (p.length > 6) out += "-" + p.slice(6, 8);
      if (p.length > 8) out += "-" + p.slice(8, 10);
      phone.value = out;
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const field = phone.closest(".field");
      const ok = phone.value.replace(/\D/g, "").length === 11;
      field.classList.remove("is-err");
      if (!ok) { void field.offsetWidth; field.classList.add("is-err"); }
      note.classList.toggle("is-ok", ok);
      note.textContent = ok ? "Это тестовая страница: заявка никуда не отправляется." : "Заполните поля, отмеченные звёздочкой.";
    });
  }
})();
