/* ОН КЛИНИК — группа «info»: аккордеон «Вопрос-ответ», форма поиска на 404. Поверх app.js. */
(() => {
  /* вопрос-ответ: раскрытие ответа */
  document.querySelectorAll(".js-qa .qa-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const open = btn.closest(".js-qa").classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  /* 404: страницы поиска нет — форма никуда не уходит */
  const search = document.querySelector(".js-search");
  if (search) search.addEventListener("submit", (e) => e.preventDefault());

  /* Лицензии: «Показать ещё» раскрывает скрытые сканы */
  const lcMore = document.querySelector(".js-lc-more");
  const lcGrid = document.querySelector(".lc-grid");
  if (lcMore && lcGrid) {
    lcMore.addEventListener("click", () => {
      const hidden = [...lcGrid.querySelectorAll(".lc-doc")].filter((el) => getComputedStyle(el).display === "none");
      hidden.slice(0, 5).forEach((el) => { el.classList.remove("lc-doc--extra", "lc-doc--extra-m"); el.classList.add("is-in"); });
      if (hidden.length <= 5) lcMore.parentElement.classList.add("is-done");
    });
  }
})();
