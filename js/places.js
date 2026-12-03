/* ОН КЛИНИК — «Наши клиники»: вкладки над списком фильтруют карточки клиник (карту переключает app.js). */
(() => {
  const list = document.querySelector("[data-clinics]");
  const root = list && list.closest("[data-map-root]");
  if (!root) return;
  const rows = [...list.querySelectorAll("[data-clinic]")];
  const show = (view) => rows.forEach((r) => { r.hidden = view !== "all" && r.dataset.clinic !== view; });
  root.querySelectorAll("[data-tab], [data-pin]").forEach((el) =>
    el.addEventListener("click", () => show(el.dataset.tab || el.dataset.pin)));
})();
