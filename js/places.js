/* ОН КЛИНИК — «Наши клиники»: вкладки над списком фильтруют карточки клиник (карту переключает app.js). */
(() => {
  const list = document.querySelector(".js-clinics");
  const root = list && list.closest(".js-map-root");
  if (!root) return;
  const rows = [...list.querySelectorAll(".js-clinic")];
  const show = (view) => rows.forEach((r) => { r.hidden = view !== "all" && r.dataset.clinic !== view; });
  root.querySelectorAll(".js-tab, .js-pin, .js-map-back").forEach((el) =>
    el.addEventListener("click", () => show(el.dataset.tab || el.dataset.pin)));
})();
