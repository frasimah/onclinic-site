/* ОН КЛИНИК — группа «Кейсы»: фильтр и «Показать ещё» в списке кейсов, форма записи на лендинге акции. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* фильтр кейсов: переключается активное состояние */
  const tags = $$(".js-ktag");
  const sel = $(".js-kselect");
  if (tags.length || sel) {
    const setActive = (v) => {
      tags.forEach((t) => { const on = t.dataset.ktag === v; t.classList.toggle("is-on", on); t.setAttribute("aria-pressed", String(on)); });
      if (sel) sel.value = v;
    };
    tags.forEach((t) => t.addEventListener("click", () => setActive(t.classList.contains("is-on") ? "" : t.dataset.ktag)));
    if (sel) sel.addEventListener("change", () => setActive(sel.value));
  }

  /* раскрытие списка тегов (+10 / Свернуть) */
  const tagsBox = $(".js-ktags");
  const tagsMore = $(".js-ktags-more");
  if (tagsBox && tagsMore) {
    tagsMore.addEventListener("click", () => {
      const open = tagsBox.classList.toggle("is-expanded");
      tagsMore.setAttribute("aria-expanded", String(open));
      tagsMore.textContent = open ? tagsMore.dataset.close : tagsMore.dataset.open;
    });
  }

  /* «Показать ещё» */
  const more = $(".js-kmore");
  const grid = $(".js-kgrid");
  if (more && grid) {
    more.addEventListener("click", () => {
      const hidden = $$(".kcard", grid).filter((c) => getComputedStyle(c).display === "none");
      if (!hidden.length) return;
      hidden.slice(0, 3).forEach((c) => { c.classList.remove("is-extra", "is-extra-t"); c.classList.add("is-in"); });
      if (hidden.length <= 3) more.parentElement.classList.add("is-done");
    });
  }

  /* форма записи на акцию: телефон + чекбокс согласия */
  const form = $(".js-lform");
  if (form) {
    const phone = $(".js-lphone", form);
    const consent = $(".js-consent", form);
    const noteOk = $(".js-form-ok", form);
    const noteErr = $(".js-form-err", form);
    if (phone) {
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
    }
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      if (phone) {
        const field = phone.closest(".field");
        const phoneOk = phone.value.replace(/\D/g, "").length === 11;
        if (field) field.classList.remove("is-err");
        if (!phoneOk) {
          if (field) { void field.offsetWidth; field.classList.add("is-err"); }
          ok = false;
        }
      }
      if (consent) {
        const wrap = consent.closest(".consent-check");
        if (wrap) wrap.classList.remove("is-err");
        if (!consent.checked) {
          if (wrap) { void wrap.offsetWidth; wrap.classList.add("is-err"); }
          ok = false;
        }
      }
      if (noteOk) noteOk.hidden = !ok;
      if (noteErr) noteErr.hidden = ok;
    });
  }
})();
