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
})();
