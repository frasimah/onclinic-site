/* ОН КЛИНИК — группа «info»: аккордеон «Вопрос-ответ», форма поиска на 404. Поверх app.js. */
(() => {
  /* вопрос-ответ: раскрытие ответа (только у вопросов, где ответ есть в макете) */
  document.querySelectorAll("[data-qa] .qa-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const open = btn.closest("[data-qa]").classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open);
    });
  });

  /* 404: страницы поиска нет — форма никуда не уходит */
  const search = document.querySelector("[data-search]");
  if (search) search.addEventListener("submit", (e) => e.preventDefault());
})();
