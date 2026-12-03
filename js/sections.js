/* ОН КЛИНИК — страница «Услуги»: раскрытие строк каталога и поиск по услугам. */
(() => {
  const cats = [...document.querySelectorAll("[data-sx-cat]")];
  if (!cats.length) return;

  /* раскрытие вложенных услуг */
  document.querySelectorAll("[data-sx-tog]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".sx-item");
      const open = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open);
    });
  });

  /* поиск: показываем строки, где есть совпадение (вместе с родителями), остальные прячем */
  const input = document.querySelector("[data-sx-search]");
  if (!input) return;
  const items = [...document.querySelectorAll(".sx-item")];
  const initial = new Map(items.map((it) => [it, it.classList.contains("is-open")]));
  const nameOf = (it) => it.querySelector(":scope > .sx-row .sx-row__name").textContent.toLowerCase();
  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    items.forEach((it) => {
      if (!q) { it.hidden = false; it.classList.toggle("is-open", initial.get(it)); return; }
      const self = nameOf(it).includes(q);
      const inside = [...it.querySelectorAll(".sx-item")].some((c) => nameOf(c).includes(q));
      const parentHit = [...items].some((p) => p !== it && p.contains(it) && nameOf(p).includes(q));
      it.hidden = !(self || inside || parentHit);
      it.classList.toggle("is-open", inside);
    });
    items.forEach((it) => { const b = it.querySelector(":scope > .sx-row [data-sx-tog]"); if (b) b.setAttribute("aria-expanded", it.classList.contains("is-open")); });
    cats.forEach((c) => { c.hidden = !!q && !c.querySelector(".sx-list > .sx-item:not([hidden])"); });
  });
})();
