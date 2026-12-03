/* ОН КЛИНИК — страница «Услуги»: раскрытие строк каталога (кликом по всей строке) и поиск по услугам. */
(() => {
  const cats = [...document.querySelectorAll(".js-sx-cat")];
  if (!cats.length) return;

  /* раскрытие вложенных услуг по клику на любую часть строки (кроме ссылок) */
  document.querySelectorAll(".js-sx-row").forEach((row) => {
    row.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      const item = row.closest(".js-sx-item");
      const btn = row.querySelector(".js-sx-tog");
      if (!item || !btn) return;
      const open = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  /* поиск: показываем строки, где есть совпадение (вместе с родителями), остальные прячем */
  const input = document.querySelector(".js-sx-search");
  if (!input) return;
  const items = [...document.querySelectorAll(".js-sx-item")];
  const initial = new Map(items.map((it) => [it, it.classList.contains("is-open")]));
  const nameOf = (it) => it.querySelector(":scope > .sx-row .sx-row__name").textContent.toLowerCase();
  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    items.forEach((it) => {
      if (!q) { it.hidden = false; it.classList.toggle("is-open", initial.get(it)); return; }
      const self = nameOf(it).includes(q);
      const inside = [...it.querySelectorAll(".js-sx-item")].some((c) => nameOf(c).includes(q));
      const parentHit = [...items].some((p) => p !== it && p.contains(it) && nameOf(p).includes(q));
      it.hidden = !(self || inside || parentHit);
      it.classList.toggle("is-open", inside);
    });
    items.forEach((it) => { const b = it.querySelector(":scope > .sx-row .js-sx-tog"); if (b) b.setAttribute("aria-expanded", String(it.classList.contains("is-open"))); });
    cats.forEach((c) => { c.hidden = !!q && !c.querySelector(".sx-list > .js-sx-item:not([hidden])"); });
  });
})();
