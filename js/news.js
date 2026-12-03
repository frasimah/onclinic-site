/* Акции — список: фильтр «Направление» показывает раздел выбранного направления. */
(() => {
  const chips = [...document.querySelectorAll("[data-dir-filter]")];
  const sections = [...document.querySelectorAll("[data-dir]")];
  if (!chips.length || !sections.length) return;
  chips.forEach((chip) => chip.addEventListener("click", () => {
    const key = chip.dataset.dirFilter;
    chips.forEach((c) => { const on = c === chip; c.classList.toggle("is-on", on); c.setAttribute("aria-pressed", on); });
    sections.forEach((s) => { s.hidden = key !== "all" && s.dataset.dir !== key; });
    window.dispatchEvent(new Event("resize")); /* пересчитать счётчики каруселей */
  }));
})();
