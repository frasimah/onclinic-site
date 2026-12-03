/* Группа «people»: фильтры на странице «Наши врачи».
   Данных о направлениях и клиниках врачей в макете нет — переключается только активный чип, список не фильтруется. */
(() => {
  document.querySelectorAll("[data-filter]").forEach((group) => {
    const chips = [...group.querySelectorAll(".fchip")];
    chips.forEach((chip) => chip.addEventListener("click", () => {
      chips.forEach((c) => {
        const on = c === chip;
        c.classList.toggle("is-on", on);
        c.setAttribute("aria-pressed", on);
      });
    }));
  });
})();
