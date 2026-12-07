/* Акции — список: фильтр «Направление» и вертикальная подгрузка на мобильном («Показать ещё»). */
(() => {
  const chips = [...document.querySelectorAll(".js-dir-filter")];
  const sections = [...document.querySelectorAll(".js-dir-sec")];
  if (chips.length && sections.length) {
    chips.forEach((chip) => chip.addEventListener("click", () => {
      const key = chip.dataset.dirFilter;
      chips.forEach((c) => { const on = c === chip; c.classList.toggle("is-on", on); c.setAttribute("aria-pressed", String(on)); });
      sections.forEach((s) => { s.hidden = key !== "all" && s.dataset.dir !== key; });
      window.dispatchEvent(new Event("resize"));
    }));
  }

  document.querySelectorAll(".js-nw-more").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sec = btn.closest("section");
      if (!sec) return;
      const hidden = [...sec.querySelectorAll(".nw-promo--extra, .nw-oc--extra")];
      hidden.slice(0, 3).forEach((el) => { el.classList.remove("nw-promo--extra", "nw-oc--extra"); el.classList.add("is-in"); });
      if (hidden.length <= 3) btn.parentElement.classList.add("is-done");
    });
  });
})();
