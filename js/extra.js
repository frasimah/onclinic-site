/* ОН КЛИНИК — интерактив для новых разделов (вакансии, проблемы и решения, FAQ).
 * Весь контент и тексты статусов приходят с сервера в HTML; JS управляет только состоянием UI. */
(() => {
  /* 1. Вакансии: двойная фильтрация по специализации и клинике */
  const vacSpecBtns = [...document.querySelectorAll(".js-vac-spec")];
  const vacClinicBtns = [...document.querySelectorAll(".js-vac-clinic")];
  const vacItems = [...document.querySelectorAll(".js-vac-item")];
  const vacEmpty = document.querySelector(".js-vac-empty");
  if ((vacSpecBtns.length || vacClinicBtns.length) && vacItems.length) {
    let activeSpec = "all";
    let activeClinic = "all";
    const applyVac = () => {
      let shown = 0;
      vacItems.forEach((item) => {
        const okSpec = activeSpec === "all" || item.dataset.spec === activeSpec;
        const okClinic = activeClinic === "all" || item.dataset.clinic === activeClinic;
        const vis = okSpec && okClinic;
        item.hidden = !vis;
        if (vis) shown += 1;
      });
      if (vacEmpty) vacEmpty.hidden = shown > 0;
    };
    vacSpecBtns.forEach((btn) => btn.addEventListener("click", () => {
      activeSpec = btn.dataset.vacSpec || "all";
      vacSpecBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", String(on));
      });
      applyVac();
    }));
    vacClinicBtns.forEach((btn) => btn.addEventListener("click", () => {
      activeClinic = btn.dataset.vacClinic || "all";
      vacClinicBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", String(on));
      });
      applyVac();
    }));
  }

  /* 2. Проблемы и решения: фильтрация по зоне и текстовому поиску */
  const probBtns = [...document.querySelectorAll(".js-prob-zone")];
  const probSearch = document.querySelector(".js-prob-search");
  const probCards = [...document.querySelectorAll(".js-prob-card")];
  const probEmpty = document.querySelector(".js-prob-empty");
  if ((probBtns.length || probSearch) && probCards.length) {
    let activeZone = "all";
    const applyProb = () => {
      const q = probSearch ? probSearch.value.trim().toLowerCase() : "";
      let shown = 0;
      probCards.forEach((card) => {
        const okZone = activeZone === "all" || card.dataset.zone === activeZone;
        const okQuery = !q || card.textContent.toLowerCase().includes(q);
        const vis = okZone && okQuery;
        card.hidden = !vis;
        if (vis) shown += 1;
      });
      if (probEmpty) probEmpty.hidden = shown > 0;
    };
    probBtns.forEach((btn) => btn.addEventListener("click", () => {
      activeZone = btn.dataset.probZone || "all";
      probBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", String(on));
      });
      applyProb();
    }));
    if (probSearch) probSearch.addEventListener("input", applyProb);
  }

  /* 3. Детальная проблема: FAQ аккордеон по клику на всю строку */
  document.querySelectorAll(".js-faq-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".js-faq-item");
      if (!item) return;
      const open = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  /* 4. Загрузка файла резюме на странице вакансии */
  document.querySelectorAll(".js-file-input").forEach((inp) => {
    inp.addEventListener("change", () => {
      const lbl = inp.closest("label")?.querySelector(".js-file-label");
      if (!lbl) return;
      if (inp.files && inp.files.length) {
        lbl.textContent = inp.files[0].name;
      } else if (lbl.dataset.defaultText) {
        lbl.textContent = lbl.dataset.defaultText;
      }
    });
  });

  /* 5. Кнопка «Показать ещё»: раскрывает скрытые элементы (если есть) и уведомляет доступное состояние */
  document.querySelectorAll(".js-load-more").forEach((btn) => {
    btn.addEventListener("click", () => {
      const scope = btn.closest("section") || document;
      const hiddenItems = [...scope.querySelectorAll(".is-more-hidden")];
      if (hiddenItems.length) {
        hiddenItems.forEach((el) => el.classList.remove("is-more-hidden"));
      }
      const note = scope.querySelector(".js-more-note");
      if (note) note.hidden = false;
      btn.hidden = true;
    });
  });
})();
