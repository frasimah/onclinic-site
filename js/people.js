/* Группа «people»: фильтры на странице «Наши врачи». */
(() => {
  document.querySelectorAll(".js-filter").forEach((group) => {
    const chips = [...group.querySelectorAll(".fchip")];
    chips.forEach((chip) => chip.addEventListener("click", () => {
      chips.forEach((c) => {
        const on = c === chip;
        c.classList.toggle("is-on", on);
        c.setAttribute("aria-pressed", String(on));
      });
    }));
  });
})();
