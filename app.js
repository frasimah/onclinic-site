/* ОН КЛИНИК — тестовая Главная: интерактив и анимации. Без зависимостей. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = matchMedia("(max-width: 767px)");

  /* шапка: компактная после прокрутки */
  const hdr = $("[data-hdr]");
  const onScroll = () => hdr.classList.toggle("is-compact", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* мобильное меню и поиск */
  const menuBtn = $("[data-menu]");
  const searchPanel = $("[data-search-panel]");
  const searchToggles = $$("[data-search-toggle]");
  const searchInput = $("[data-search-input]");
  const searchClear = $("[data-search-clear]");
  const searchClose = $("[data-search-close]");
  const searchSubmit = $("[data-search-submit]");
  const searchGrid = $("[data-search-grid]");
  const searchEmpty = $("[data-search-empty]");
  const searchAll = $("[data-search-all]");
  const searchTotal = $("[data-search-total]");
  const searchTags = $$("[data-search-tag]");

  const highlightText = (el, query) => {
    const raw = el.dataset.raw || el.textContent;
    if (!el.dataset.raw) el.dataset.raw = raw;
    el.textContent = "";
    if (!query) { el.textContent = raw; return; }
    const idx = raw.toLowerCase().indexOf(query);
    if (idx === -1) { el.textContent = raw; return; }
    if (idx > 0) el.appendChild(document.createTextNode(raw.slice(0, idx)));
    const mark = document.createElement("mark");
    mark.className = "sdrop__hl";
    mark.textContent = raw.slice(idx, idx + query.length);
    el.appendChild(mark);
    if (idx + query.length < raw.length) el.appendChild(document.createTextNode(raw.slice(idx + query.length)));
  };

  const renderSearch = () => {
    if (!searchPanel) return;
    const q = searchInput ? searchInput.value.trim().toLowerCase() : "";
    if (searchClear) searchClear.hidden = !q;
    searchTags.forEach((tag) => tag.classList.toggle("is-on", q && tag.dataset.searchTag.toLowerCase() === q));
    let total = 0;
    let firstHref = "";
    $$("[data-search-col]", searchPanel).forEach((col) => {
      const limit = +(mobile.matches ? col.dataset.mobileLimit : col.dataset.defaultLimit);
      const items = $$("[data-search-item]", col);
      let matched = 0;
      items.forEach((item) => {
        const hay = item.dataset.searchTerms || item.textContent.toLowerCase();
        const hit = !q || hay.includes(q);
        const show = hit && matched < limit;
        if (hit) matched += 1;
        item.hidden = !show;
        if (show && !firstHref) firstHref = item.getAttribute("href") || "";
        const hl = $("[data-hl]", item);
        if (hl) highlightText(hl, q);
      });
      const countEl = $("[data-search-count]", col);
      if (countEl) countEl.textContent = String(matched);
      col.hidden = matched === 0;
      total += matched;
    });
    if (searchGrid) searchGrid.hidden = total === 0;
    if (searchEmpty) searchEmpty.hidden = total > 0;
    if (searchAll) searchAll.hidden = total === 0;
    if (searchTotal) searchTotal.textContent = String(total);
    if (searchSubmit) searchSubmit.dataset.targetHref = firstHref || "uslugi.html";
  };

  const setSearch = (open) => {
    if (!searchPanel) return;
    if (open) { closeDd(); if (document.body.classList.contains("menu-open")) setMenu(false); }
    hdr.classList.toggle("is-search", open);
    document.body.classList.toggle("search-open", open);
    if (mobile.matches) document.body.classList.toggle("is-locked", open);
    searchPanel.setAttribute("aria-hidden", String(!open));
    searchToggles.forEach((b) => b.setAttribute("aria-expanded", String(open)));
    if (open) { renderSearch(); if (searchInput) setTimeout(() => searchInput.focus({ preventScroll: true }), 40); }
  };

  const setMenu = (open) => {
    if (open) setSearch(false);
    document.body.classList.toggle("menu-open", open);
    document.body.classList.toggle("is-locked", open);
    menuBtn.setAttribute("aria-expanded", open);
    $("#mmenu").setAttribute("aria-hidden", !open);
  };
  menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  $$("[data-close]").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape") { setMenu(false); setSearch(false); closeLightbox(); } });

  searchToggles.forEach((btn) => btn.addEventListener("click", () => setSearch(!hdr.classList.contains("is-search"))));
  if (searchClose) searchClose.addEventListener("click", () => setSearch(false));
  if (searchInput) {
    searchInput.addEventListener("input", renderSearch);
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && searchSubmit && searchSubmit.dataset.targetHref) {
        location.href = searchSubmit.dataset.targetHref;
      }
    });
  }
  if (searchClear) searchClear.addEventListener("click", () => { if (searchInput) { searchInput.value = ""; searchInput.focus(); renderSearch(); } });
  if (searchSubmit) searchSubmit.addEventListener("click", () => { if (searchSubmit.dataset.targetHref) location.href = searchSubmit.dataset.targetHref; });
  searchTags.forEach((tag) => tag.addEventListener("click", () => {
    if (!searchInput) return;
    searchInput.value = tag.dataset.searchTag;
    renderSearch();
    searchInput.focus();
  }));
  if (searchPanel) {
    renderSearch();
    addEventListener("resize", renderSearch);
  }

  /* мобильное меню: разделы и подразделы раскрываются по тапу */
  $$("[data-sub]").forEach((b) => b.addEventListener("click", () => {
    const open = b.parentElement.classList.toggle("is-open");
    b.setAttribute("aria-expanded", open);
  }));

  /* выпадающие меню шапки: наведение мышью, фокус с клавиатуры, клик по кнопке; «Услуги» — во всю ширину */
  const dds = $$("[data-dd]");
  const mega = $("[data-mega]");
  let ddTimer;
  const closeDd = () => {
    clearTimeout(ddTimer);
    dds.forEach((d) => d.classList.remove("is-open"));
    $$(".hdr__dd-label[aria-expanded]").forEach((b) => b.setAttribute("aria-expanded", "false"));
    hdr.classList.remove("is-mega");
  };
  const openDd = (dd) => {
    if (hdr.classList.contains("is-search")) setSearch(false);
    clearTimeout(ddTimer);
    dds.forEach((d) => d !== dd && d.classList.remove("is-open"));
    dd.classList.add("is-open");
    const b = $("button.hdr__dd-label", dd);
    if (b) b.setAttribute("aria-expanded", "true");
    hdr.classList.toggle("is-mega", dd.dataset.dd === "mega");
  };
  const laterClose = () => { clearTimeout(ddTimer); ddTimer = setTimeout(closeDd, 200); };
  dds.forEach((dd) => {
    dd.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") openDd(dd); });
    dd.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") laterClose(); });
    dd.addEventListener("focusin", () => openDd(dd));
    const b = $("button.hdr__dd-label", dd);
    if (b) b.addEventListener("click", () => (dd.classList.contains("is-open") ? closeDd() : openDd(dd)));
  });
  if (mega) {
    mega.addEventListener("pointerenter", () => clearTimeout(ddTimer));
    mega.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") laterClose(); });
    mega.addEventListener("focusin", () => { clearTimeout(ddTimer); hdr.classList.add("is-mega"); });
  }
  const veil = $("[data-veil]");
  if (veil) veil.addEventListener("click", () => { closeDd(); setSearch(false); });
  hdr.addEventListener("focusout", (e) => { if (!hdr.contains(e.relatedTarget)) closeDd(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") { closeDd(); setSearch(false); } });

  /* плашка cookie: показываем, пока посетитель её не закрыл */
  const cookie = $("[data-cookie]");
  if (cookie) {
    let seen = false;
    try { seen = localStorage.getItem("cookie-ok") === "1"; } catch (e) { /* хранилище недоступно — просто показываем */ }
    if (!seen) {
      cookie.hidden = false;
      document.body.classList.add("has-cookie");
      setTimeout(() => cookie.classList.add("is-on"), 400);
    }
    $("[data-cookie-close]", cookie).addEventListener("click", () => {
      cookie.classList.remove("is-on");
      document.body.classList.remove("has-cookie");
      try { localStorage.setItem("cookie-ok", "1"); } catch (e) { /* не запомним — покажем снова */ }
      setTimeout(() => { cookie.hidden = true; }, 500);
    });
  }

  /* параллакс фото первого экрана */
  const par = $("[data-parallax]");
  if (par && !reduce) {
    let ticking = false;
    addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(scrollY, innerHeight);
        par.style.transform = `translate3d(0, ${y * 0.18}px, 0)`;
        ticking = false;
      });
    }, { passive: true });
  }

  /* появление блоков при прокрутке */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("is-in");
      io.unobserve(en.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  $$("[data-reveal]").forEach((el) => io.observe(el));

  /* счётчики 17 / 50+ / 30 */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      countIO.unobserve(el);
      const to = +el.dataset.count, suf = el.dataset.suffix || "";
      if (reduce) return;
      const t0 = performance.now(), dur = 1600;
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        const eased = 1 - Math.pow(1 - k, 4);
        el.textContent = Math.round(to * eased) + suf;
        if (k < 1) requestAnimationFrame(step);
      };
      el.textContent = "0" + suf;
      requestAnimationFrame(step);
    });
  }, { threshold: 0.4 });
  $$("[data-count]").forEach((el) => countIO.observe(el));

  /* точки под горизонтальными лентами (мобильная версия) */
  $$("[data-dots]").forEach((dots) => {
    const src = $(`[data-dots-src="${dots.dataset.dots}"]`);
    if (!src) return;
    const items = [...src.children];
    dots.innerHTML = items.map(() => "<i></i>").join("");
    const marks = [...dots.children];
    const update = () => {
      const mid = src.scrollLeft + src.clientWidth / 2;
      let best = 0, bd = Infinity;
      items.forEach((it, i) => { const d = Math.abs(it.offsetLeft + it.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
      marks.forEach((m, i) => m.classList.toggle("is-on", i === best));
    };
    src.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    addEventListener("resize", update);
    update();
  });

  /* карусели со стрелками и счётчиком */
  $$("[data-carousel]").forEach((root) => {
    const track = $("[data-track]", root);
    const nav = $("[data-snav]", root);
    if (!track || !nav) return;
    const prev = $("[data-prev]", nav), next = $("[data-next]", nav), label = $("[data-count-label]", nav);
    const items = () => [...track.children];
    const metrics = () => {
      const first = items()[0];
      if (!first) return { page: 1, pages: 1, step: 1 };
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const step = first.offsetWidth + gap;
      const perView = Math.max(1, Math.floor((track.clientWidth + gap + 2) / step));
      const max = track.scrollWidth - track.clientWidth;
      const pages = max <= 2 ? 1 : Math.max(1, items().length - perView + 1);
      const page = max <= 2 ? 1 : Math.min(pages, Math.round(track.scrollLeft / step) + 1);
      return { page, pages, step, max };
    };
    const update = () => {
      const { page, pages, max } = metrics();
      label.textContent = `${page}/${pages}`;
      prev.disabled = page <= 1 || max <= 2;
      next.disabled = page >= pages || max <= 2;
    };
    prev.addEventListener("click", () => track.scrollBy({ left: -metrics().step, behavior: reduce ? "auto" : "smooth" }));
    next.addEventListener("click", () => track.scrollBy({ left: metrics().step, behavior: reduce ? "auto" : "smooth" }));
    track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    addEventListener("resize", update);
    update();

    /* перетаскивание мышью на десктопе */
    let down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.target.closest("[data-compare], a, button")) return;
      down = true; moved = false; sx = e.clientX; sl = track.scrollLeft;
      track.style.scrollSnapType = "none"; track.style.scrollBehavior = "auto";
    });
    addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 4) moved = true;
      track.scrollLeft = sl - dx;
    });
    addEventListener("pointerup", () => {
      if (!down) return;
      down = false;
      track.style.scrollSnapType = ""; track.style.scrollBehavior = "";
      const { step } = metrics();
      track.scrollTo({ left: Math.round(track.scrollLeft / step) * step, behavior: "smooth" });
    });
    track.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  });

  /* сравнение «до / после» */
  $$("[data-compare]").forEach((cmp) => {
    let pos = 50, drag = false;
    const set = (p) => {
      pos = Math.max(2, Math.min(98, p));
      cmp.style.setProperty("--pos", pos + "%");
      cmp.setAttribute("aria-valuenow", Math.round(pos));
    };
    const fromEvent = (e) => { const r = cmp.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
    cmp.addEventListener("pointerdown", (e) => { drag = true; cmp.classList.add("is-drag"); cmp.setPointerCapture(e.pointerId); fromEvent(e); });
    cmp.addEventListener("pointermove", (e) => { if (drag) fromEvent(e); });
    const stop = () => { drag = false; cmp.classList.remove("is-drag"); };
    cmp.addEventListener("pointerup", stop);
    cmp.addEventListener("pointercancel", stop);
    cmp.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { set(pos - 5); e.preventDefault(); }
      if (e.key === "ArrowRight") { set(pos + 5); e.preventDefault(); }
    });
    /* подсказка: ручка один раз «показывает», что её можно двигать */
    if (!reduce) {
      const hint = new IntersectionObserver(([en]) => {
        if (!en.isIntersecting) return;
        hint.disconnect();
        const t0 = performance.now(), dur = 1800;
        const step = (t) => {
          if (drag) return;
          const k = Math.min(1, (t - t0) / dur);
          set(50 + Math.sin(k * Math.PI * 2) * 14 * (1 - k));
          if (k < 1) requestAnimationFrame(step);
        };
        setTimeout(() => requestAnimationFrame(step), 400);
      }, { threshold: 0.6 });
      hint.observe(cmp);
    }
  });

  /* «Читать полностью» в отзывах */
  $$("[data-expand]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".rev");
      const open = card.classList.toggle("is-open");
      btn.textContent = open ? "Свернуть" : "Читать полностью";
    });
  });

  /* лицензии: увеличение */
  const lb = $("[data-lightbox]");
  function closeLightbox() { if (!lb) return; lb.classList.remove("is-open"); lb.setAttribute("aria-hidden", "true"); document.body.classList.remove("is-locked"); }
  if (lb) {
    const lbImg = $("img", lb);
    $$("[data-zoom]").forEach((b) => b.addEventListener("click", () => {
      lbImg.src = b.dataset.zoom;
      lb.classList.add("is-open"); lb.setAttribute("aria-hidden", "false"); document.body.classList.add("is-locked");
    }));
    lb.addEventListener("click", closeLightbox);
  }

  /* карта клиник: вкладки и метки */
  const mapRoot = $("[data-map-root]");
  if (mapRoot) {
    const show = (view) => {
      $$(".tab", mapRoot).forEach((t) => { const on = t.dataset.tab === view; t.classList.toggle("is-on", on); t.setAttribute("aria-selected", on); });
      $$("[data-map]", mapRoot).forEach((img) => img.classList.toggle("is-on", img.dataset.map === view));
      $$(".pin, .mcard", mapRoot).forEach((el) => el.classList.toggle("is-on", el.dataset.view === view));
      $$("[data-view-m]", mapRoot).forEach((c) => (c.hidden = c.dataset.viewM !== view));
      $(".map__back", mapRoot).classList.toggle("is-on", view !== "all");
      const tab = $(`.tab[data-tab="${view}"]`, mapRoot);
      if (tab && tab.parentElement.scrollWidth > tab.parentElement.clientWidth) tab.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest", inline: "center" });
    };
    $$("[data-tab]", mapRoot).forEach((t) => t.addEventListener("click", () => show(t.dataset.tab)));
    $$("[data-pin]", mapRoot).forEach((p) => p.addEventListener("click", () => show(p.dataset.pin)));
  }

  /* аккордеон подвала на телефоне */
  $$("[data-acc]").forEach((b) => b.addEventListener("click", () => { if (mobile.matches) b.parentElement.classList.toggle("is-open"); }));

  /* красивая маска телефона (+7 (999) 123-45-67 с умным Backspace и индикатором готовности) */
  const formatPhone = (raw) => {
    let d = raw.replace(/\D/g, "");
    if (!d) return "";
    if (d.startsWith("8")) d = "7" + d.slice(1);
    else if (!d.startsWith("7")) d = "7" + d;
    d = d.slice(0, 11);
    const p = d.slice(1);
    let out = "+7";
    if (p.length) out += " (" + p.slice(0, 3);
    if (p.length >= 3) out += ")";
    if (p.length > 3) out += " " + p.slice(3, 6);
    if (p.length > 6) out += "-" + p.slice(6, 8);
    if (p.length > 8) out += "-" + p.slice(8, 10);
    return out;
  };

  $$("[data-phone], input[type='tel']").forEach((phone) => {
    if (phone.dataset.maskReady) return;
    phone.dataset.maskReady = "1";
    phone.setAttribute("placeholder", "+7 (999) 123-45-67");
    const field = phone.closest(".field, .rfield");
    if (field) field.classList.add("field--phone");
    const syncState = () => {
      const digits = phone.value.replace(/\D/g, "");
      if (field) field.classList.toggle("is-phone-valid", digits.length === 11);
    };
    phone.addEventListener("focus", () => {
      if (!phone.value.trim()) phone.value = "+7 (";
      syncState();
    });
    phone.addEventListener("blur", () => {
      if (phone.value.replace(/\D/g, "").length <= 1) phone.value = "";
      syncState();
    });
    phone.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && phone.selectionStart === phone.selectionEnd) {
        const v = phone.value;
        if (v === "+7 (" || v === "+7") { phone.value = ""; e.preventDefault(); syncState(); return; }
        if (/[\s\-()]$/.test(v)) {
          const digits = v.replace(/\D/g, "").slice(0, -1);
          phone.value = digits.length > 1 ? formatPhone(digits) : "+7 (";
          e.preventDefault();
          syncState();
        }
      }
    });
    phone.addEventListener("input", () => {
      const digits = phone.value.replace(/\D/g, "");
      phone.value = digits.length <= 1 ? (digits ? "+7 (" : "") : formatPhone(digits);
      syncState();
    });
    syncState();
  });

  /* аккордеон «Вопрос-ответ» на всех страницах (где li.faq__q без <details>) */
  const FAQ_ANSWERS = {
    "отек после операции": "Да, умеренный отёк в первые 7–14 дней — естественный этап восстановления тканей. Для ускорения реабилитации в клинике назначают микротоковую терапию и аппаратный лимфодренаж.",
    "видны шрамы после блефаропластики": "Разрез проходит в естественной складке верхнего века или по ресничному краю нижнего века. После полного заживления (обычно 2–3 месяца) след практически незаметен.",
    "подготовиться к операции": "Перед операцией проводится бесплатная консультация хирурга и стандартное предоперационное обследование: общий и биохимический анализ крови, коагулограмма, ЭКГ и консультация анестезиолога. Все анализы можно сдать в клинике за один день.",
    "вернуться к работе": "К офисной работе и привычному ритму большинство пациентов возвращаются через 7–10 дней после снятия фиксирующей повязки. Интенсивные физические нагрузки ограничивают на 3–4 недели.",
    "какой наркоз используется": "В собственной операционной ОН КЛИНИК применяется современный безопасный эндотрахеальный или внутривенный наркоз под непрерывным контролем опытного анестезиолога-реаниматолога.",
    "входит в стоимость операции": "В стоимость входят операция, наркоз, пребывание в комфортабельном стационаре и послеоперационные осмотры. В клинике доступна беспроцентная рассрочка — подробности уточняйте на консультации."
  };
  $$("li.faq__q").forEach((li) => {
    if (li.closest("details") || li.dataset.faqReady) return;
    li.dataset.faqReady = "1";
    const qText = (li.textContent || "").trim();
    const low = qText.toLowerCase();
    const key = Object.keys(FAQ_ANSWERS).find((k) => low.includes(k));
    const ansText = key ? FAQ_ANSWERS[key] : "Точный ответ с учётом ваших индивидуальных особенностей врач даст на бесплатной очной консультации в ОН КЛИНИК.";
    const head = document.createElement("button");
    head.type = "button";
    head.className = "faq__head";
    head.setAttribute("aria-expanded", "false");
    while (li.firstChild) head.appendChild(li.firstChild);
    const body = document.createElement("div");
    body.className = "faq__ans";
    body.innerHTML = `<div class="faq__ans-in"><p class="b muted">${ansText}</p></div>`;
    li.classList.add("faq__item");
    li.appendChild(head);
    li.appendChild(body);
    head.addEventListener("click", () => {
      const open = li.classList.toggle("is-open");
      head.setAttribute("aria-expanded", String(open));
    });
  });

  /* мягкий световой градиент-шейдер с плавной инерцией на .btn--primary */
  if (!reduce && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$(".btn--primary").forEach((btn) => {
      let tx = 50, ty = 50, cx = 50, cy = 50, raf = 0;
      const tick = () => {
        cx += (tx - cx) * 0.14;
        cy += (ty - cy) * 0.14;
        btn.style.setProperty("--mx", cx.toFixed(1) + "%");
        btn.style.setProperty("--my", cy.toFixed(1) + "%");
        if (Math.abs(tx - cx) > 0.2 || Math.abs(ty - cy) > 0.2) {
          raf = requestAnimationFrame(tick);
        } else {
          raf = 0;
        }
      };
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width * 100;
        ty = (e.clientY - r.top) / r.height * 100;
        if (!raf) raf = requestAnimationFrame(tick);
      }, { passive: true });
    });
  }

  /* формы записи (блок на странице и окно): проверка */
  $$("[data-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      $$("input", form).forEach((inp) => {
        const field = inp.closest(".field, .rfield");
        const bad = !inp.value.trim() || (inp.type === "email" && !/^\S+@\S+\.\S+$/.test(inp.value)) || (inp.dataset.phone !== undefined && inp.value.replace(/\D/g, "").length < 11);
        field.classList.remove("is-err");
        if (bad) { void field.offsetWidth; field.classList.add("is-err"); ok = false; }
      });
      const note = $("[data-note]", form);
      note.classList.toggle("is-ok", ok);
      note.textContent = ok ? "Это тестовая страница: заявка никуда не отправляется." : "Заполните поля, отмеченные звёздочкой.";
    });
  });

  /* окна поверх страницы (запись, выбор города): крестик, подложка, Esc, фокус внутри окна, прокрутка заблокирована */
  const dialog = (root) => {
    const box = $(".rmodal__box", root);
    let opener = null;
    const isOpen = () => root.classList.contains("is-open");
    const open = (from, target) => {
      opener = from;
      if (document.body.classList.contains("menu-open")) setMenu(false);
      root.classList.add("is-open");
      root.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-locked");
      /* на телефоне фокус на окне, а не на поле — клавиатура не выезжает сама */
      setTimeout(() => (mobile.matches || !target ? box : target).focus({ preventScroll: true }), reduce ? 0 : 80);
    };
    const close = () => {
      if (!isOpen()) return;
      root.classList.remove("is-open");
      root.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-locked");
      if (opener) opener.focus({ preventScroll: true });
    };
    $$("[data-modal-close]", root).forEach((b) => b.addEventListener("click", close));
    document.addEventListener("keydown", (ev) => {
      if (!isOpen()) return;
      if (ev.key === "Escape") { close(); return; }
      if (ev.key !== "Tab") return;
      const items = $$("button, a[href], input", box), first = items[0], last = items[items.length - 1];
      if (ev.shiftKey && (document.activeElement === first || !box.contains(document.activeElement))) { last.focus(); ev.preventDefault(); }
      else if (!ev.shiftKey && (document.activeElement === last || !box.contains(document.activeElement))) { first.focus(); ev.preventDefault(); }
    });
    return { open, close };
  };

  /* окно записи: открывается всеми ссылками на форму записи */
  const zm = $("[data-zmodal]");
  if (zm) {
    const z = dialog(zm);
    document.addEventListener("click", (ev) => {
      const a = ev.target.closest('a[href="#zapis"], a[href="/#zapis"], a[href="index.html#zapis"]');
      if (!a || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
      ev.preventDefault();
      z.open(a, $("input", zm));
    });
  }

  /* выбор города: окно по клику на строку города, выбор подставляется в строку и запоминается; содержимое страниц — по макетам Москвы */
  const cityBtn = $("[data-city]");
  const cm = $("[data-cmodal]");
  if (cityBtn && cm) {
    const c = dialog(cm);
    const picks = $$("[data-city-pick]", cm);
    const apply = (name) => {
      $("[data-city-name]", cityBtn).textContent = name;
      picks.forEach((p) => (p.dataset.cityPick === name ? p.setAttribute("aria-current", "true") : p.removeAttribute("aria-current")));
    };
    try { const saved = localStorage.getItem("city"); if (picks.some((p) => p.dataset.cityPick === saved)) apply(saved); } catch (e) { /* хранилище недоступно — остаётся Москва */ }
    cityBtn.addEventListener("click", () => c.open(cityBtn, $("[data-city-pick][aria-current]", cm)));
    picks.forEach((p) => p.addEventListener("click", () => {
      apply(p.dataset.cityPick);
      try { localStorage.setItem("city", p.dataset.cityPick); } catch (e) { /* не запомнили — не страшно */ }
      c.close();
    }));
  }
})();

/* страница услуги: оглавление, подсветка раздела, островок на телефоне */
(() => {
  const spies = [...document.querySelectorAll("[data-spy]")];
  if (!spies.length) return;
  const links = [...document.querySelectorAll("[data-toc]")];
  const island = document.querySelector("[data-island]");
  const cur = document.querySelector("[data-island-cur]");
  const num = document.querySelector("[data-island-n]");
  const btn = island && island.querySelector(".island__btn");
  const ids = spies.map((s) => s.id);
  const titles = Object.fromEntries(links.filter((a) => a.closest(".intro__toc")).map((a) => [a.dataset.toc, a.textContent]));
  const setActive = (id) => {
    links.forEach((a) => a.classList.toggle("is-on", a.dataset.toc === id));
    if (cur) { cur.textContent = titles[id] || ""; num.textContent = `${ids.indexOf(id) + 1}/${ids.length}`; }
  };
  const update = () => {
    const y = innerHeight * 0.35;
    let active = ids[0];
    for (const s of spies) if (s.getBoundingClientRect().top <= y) active = s.id;
    setActive(active);
    if (island) {
      const first = spies[0].getBoundingClientRect().top;
      const last = spies[spies.length - 1].getBoundingClientRect().bottom;
      island.classList.toggle("is-shown", first < innerHeight * 0.8 && last > innerHeight * 0.3);
    }
  };
  let raf = 0;
  addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive: true });
  addEventListener("resize", update);
  update();
  if (btn) {
    const toggle = (open) => { island.classList.toggle("is-open", open); btn.setAttribute("aria-expanded", open); };
    btn.addEventListener("click", () => toggle(!island.classList.contains("is-open")));
    island.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => toggle(false)));
    document.addEventListener("click", (ev) => { if (!island.contains(ev.target)) toggle(false); });
  }
})();
