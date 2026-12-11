/* ОН КЛИНИК — интерактив и анимации. Без зависимостей и без контента в коде. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = matchMedia("(max-width: 767px)");
  const drawerBp = matchMedia("(max-width: 1199px)");

  /* шапка: компактная после прокрутки */
  const hdr = $(".js-hdr");
  if (hdr) {
    const onScroll = () => hdr.classList.toggle("is-compact", scrollY > 40);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* единое меню и поиск */
  const menuBtn = $(".js-menu");
  const nav = $(".js-nav");
  const searchPanel = $(".js-search-panel");
  const searchToggles = $$(".js-search-toggle");
  const searchInput = $(".js-search-input");
  const searchClear = $(".js-search-clear");
  const searchClose = $(".js-search-close");
  const searchSubmit = $(".js-search-submit");
  const searchGrid = $(".js-search-grid");
  const searchEmpty = $(".js-search-empty");
  const searchAll = $(".js-search-all");
  const searchTotal = $(".js-search-total");
  const searchTags = $$(".js-search-tag");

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
    searchTags.forEach((tag) => tag.classList.toggle("is-on", Boolean(q && tag.dataset.searchTag.toLowerCase() === q)));
    let total = 0;
    let firstHref = "";
    $$(".js-search-col", searchPanel).forEach((col) => {
      const limit = +(mobile.matches ? col.dataset.mobileLimit : col.dataset.defaultLimit);
      const items = $$(".js-search-item", col);
      let matched = 0;
      items.forEach((item) => {
        const hay = item.dataset.searchTerms || item.textContent.toLowerCase();
        const hit = !q || hay.includes(q);
        const show = hit && matched < limit;
        if (hit) matched += 1;
        item.hidden = !show;
        if (show && !firstHref) firstHref = item.getAttribute("href") || "";
        const hl = $(".js-search-hl", item);
        if (hl) highlightText(hl, q);
      });
      const countEl = $(".js-search-count", col);
      if (countEl) countEl.textContent = String(matched);
      col.hidden = matched === 0;
      total += matched;
    });
    if (searchGrid) searchGrid.hidden = total === 0;
    if (searchEmpty) searchEmpty.hidden = total > 0;
    if (searchAll) searchAll.hidden = total === 0;
    if (searchTotal) searchTotal.textContent = String(total);
    if (searchSubmit) searchSubmit.dataset.targetHref = firstHref || searchSubmit.dataset.defaultHref || "";
  };

  const dds = $$(".js-dd");
  const mega = $(".js-mega");
  let ddTimer;
  const closeDd = () => {
    clearTimeout(ddTimer);
    dds.forEach((d) => d.classList.remove("is-open"));
    $$(".hdr__dd-label[aria-expanded]").forEach((b) => b.setAttribute("aria-expanded", "false"));
    if (hdr) hdr.classList.remove("is-mega");
  };

  const setSearch = (open) => {
    if (!searchPanel || !hdr) return;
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
    if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
    if (nav && drawerBp.matches) nav.setAttribute("aria-hidden", String(!open));
    else if (nav) nav.removeAttribute("aria-hidden");
  };
  if (nav) {
    const syncNavA11y = () => {
      if (!drawerBp.matches) {
        nav.removeAttribute("aria-hidden");
        if (document.body.classList.contains("menu-open")) setMenu(false);
      } else {
        nav.setAttribute("aria-hidden", String(!document.body.classList.contains("menu-open")));
      }
    };
    syncNavA11y();
    drawerBp.addEventListener("change", syncNavA11y);
  }
  if (menuBtn) menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  $$(".js-close").forEach((a) => a.addEventListener("click", () => setMenu(false)));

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

  /* аккордеоны единого меню на мобильном/планшете */
  $$(".js-sub").forEach((b) => b.addEventListener("click", () => {
    const box = b.closest(".mega__group, .js-dd");
    if (!box) return;
    const open = box.classList.toggle("is-open");
    b.setAttribute("aria-expanded", String(open));
  }));

  /* выпадающие меню десктопа */
  const openDd = (dd) => {
    if (!hdr || drawerBp.matches) return;
    if (hdr.classList.contains("is-search")) setSearch(false);
    clearTimeout(ddTimer);
    dds.forEach((d) => d !== dd && d.classList.remove("is-open"));
    dd.classList.add("is-open");
    const b = $("button.hdr__dd-label", dd);
    if (b) b.setAttribute("aria-expanded", "true");
    hdr.classList.toggle("is-mega", dd.classList.contains("js-dd-mega"));
  };
  const laterClose = () => { if (!drawerBp.matches) { clearTimeout(ddTimer); ddTimer = setTimeout(closeDd, 200); } };
  dds.forEach((dd) => {
    dd.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") openDd(dd); });
    dd.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") laterClose(); });
    dd.addEventListener("focusin", () => openDd(dd));
    const b = $("button.hdr__dd-label", dd);
    if (b && !b.classList.contains("js-sub")) {
      b.addEventListener("click", () => (dd.classList.contains("is-open") ? closeDd() : openDd(dd)));
    }
  });
  if (mega) {
    mega.addEventListener("pointerenter", () => { if (!drawerBp.matches) clearTimeout(ddTimer); });
    mega.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") laterClose(); });
    mega.addEventListener("focusin", () => { if (!drawerBp.matches && hdr) { clearTimeout(ddTimer); hdr.classList.add("is-mega"); } });
  }
  const veil = $(".js-veil");
  if (veil) veil.addEventListener("click", () => { closeDd(); setSearch(false); });
  if (hdr) hdr.addEventListener("focusout", (e) => { if (!drawerBp.matches && !hdr.contains(e.relatedTarget)) closeDd(); });

  /* плашка cookie */
  const cookie = $(".js-cookie");
  if (cookie) {
    let seen = false;
    try { seen = localStorage.getItem("cookie-ok") === "1"; } catch (e) {}
    if (!seen) {
      cookie.hidden = false;
      document.body.classList.add("has-cookie");
      setTimeout(() => cookie.classList.add("is-on"), 400);
    }
    const closeCookie = $(".js-cookie-close", cookie);
    if (closeCookie) {
      closeCookie.addEventListener("click", () => {
        cookie.classList.remove("is-on");
        document.body.classList.remove("has-cookie");
        try { localStorage.setItem("cookie-ok", "1"); } catch (e) {}
        setTimeout(() => { cookie.hidden = true; }, 500);
      });
    }
  }

  /* параллакс фото первого экрана */
  const par = $(".js-parallax");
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
  $$(".js-reveal").forEach((el) => io.observe(el));

  /* счётчики */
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
  $$(".js-count").forEach((el) => countIO.observe(el));

  /* точки под горизонтальными лентами */
  $$(".js-dots").forEach((dots) => {
    const src = $(`.js-dots-src[data-dots-src="${dots.dataset.dots}"]`);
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

  /* карусели со стрелками и счётчиком (включая корректный возврат назад при широких карточках) */
  $$(".js-carousel").forEach((root) => {
    const track = $(".js-track", root);
    const nav = $(".js-snav", root);
    if (!track || !nav) return;
    const prev = $(".js-prev", nav), next = $(".js-next", nav), label = $(".js-count-label", nav);
    const items = () => [...track.children];
    const metrics = () => {
      const first = items()[0];
      if (!first) return { page: 1, pages: 1, step: 1, max: 0 };
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const rawStep = first.offsetWidth + gap || 1;
      const max = Math.max(0, track.scrollWidth - track.clientWidth);
      const step = max > 2 ? Math.min(rawStep, max) : rawStep;
      const pages = max <= 2 ? 1 : Math.max(2, Math.min(items().length, Math.round(max / rawStep) + 1));
      let page = 1;
      if (max > 2) {
        if (track.scrollLeft >= max - 2) page = pages;
        else if (track.scrollLeft <= 2) page = 1;
        else page = Math.min(pages - 1, Math.max(2, Math.round((track.scrollLeft / max) * (pages - 1)) + 1));
      }
      return { page, pages, step, max };
    };
    const update = () => {
      const { page, pages, max } = metrics();
      if (label) label.textContent = `${page}/${pages}`;
      prev.disabled = track.scrollLeft <= 2 || max <= 2;
      next.disabled = track.scrollLeft >= max - 2 || max <= 2;
    };
    prev.addEventListener("click", () => {
      const { step } = metrics();
      track.scrollTo({ left: Math.max(0, track.scrollLeft - step), behavior: reduce ? "auto" : "smooth" });
    });
    next.addEventListener("click", () => {
      const { step, max } = metrics();
      track.scrollTo({ left: Math.min(max, track.scrollLeft + step), behavior: reduce ? "auto" : "smooth" });
    });
    track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    addEventListener("resize", update);
    update();

    /* перетаскивание мышью на десктопе */
    let down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.target.closest(".js-compare, a, button")) return;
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
      const { step, max } = metrics();
      track.scrollTo({ left: Math.min(max, Math.round(track.scrollLeft / step) * step), behavior: "smooth" });
    });
    track.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  });

  /* сравнение «до / после» */
  $$(".js-compare").forEach((cmp) => {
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

  /* «Читать полностью / Свернуть» в отзывах */
  $$(".js-expand").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".rev");
      if (!card) return;
      const open = card.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  /* лицензии: увеличение */
  const lb = $(".js-lightbox");
  function closeLightbox() { if (!lb) return; lb.classList.remove("is-open"); lb.setAttribute("aria-hidden", "true"); document.body.classList.remove("is-locked"); }
  if (lb) {
    const lbImg = $("img", lb);
    $$(".js-zoom").forEach((b) => b.addEventListener("click", () => {
      lbImg.src = b.dataset.zoom;
      lb.classList.add("is-open"); lb.setAttribute("aria-hidden", "false"); document.body.classList.add("is-locked");
    }));
    lb.addEventListener("click", closeLightbox);
  }
  addEventListener("keydown", (e) => { if (e.key === "Escape") { setMenu(false); setSearch(false); closeDd(); closeLightbox(); } });

  /* карта клиник: единая карточка .js-mcard */
  const mapRoot = $(".js-map-root");
  if (mapRoot) {
    const stage = $(".js-map-stage", mapRoot);
    const show = (view) => {
      if (stage) stage.classList.toggle("is-all", view === "all");
      $$(".js-tab", mapRoot).forEach((t) => { const on = t.dataset.tab === view; t.classList.toggle("is-on", on); t.setAttribute("aria-selected", String(on)); });
      $$(".js-map", mapRoot).forEach((img) => img.classList.toggle("is-on", img.dataset.map === view));
      $$(".pin", mapRoot).forEach((el) => el.classList.toggle("is-on", el.dataset.view === view));
      const cardKey = view === "all" ? "tag" : view;
      $$(".js-mcard", mapRoot).forEach((c) => c.classList.toggle("is-on", c.dataset.clinic === cardKey));
      const back = $(".js-map-back", mapRoot);
      if (back) back.classList.toggle("is-on", view !== "all");
      const tab = $(`.js-tab[data-tab="${view}"]`, mapRoot);
      if (tab && tab.parentElement.scrollWidth > tab.parentElement.clientWidth) tab.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest", inline: "center" });
    };
    $$(".js-tab, .js-map-back", mapRoot).forEach((t) => t.addEventListener("click", () => show(t.dataset.tab)));
    $$(".js-pin", mapRoot).forEach((p) => p.addEventListener("click", () => show(p.dataset.pin)));
  }

  /* вкладки (методики операций, маршруты клиники) */
  $$(".js-tabs").forEach((root) => {
    const btns = $$(".js-tab-btn", root);
    const panels = $$(".js-tab-panel", root);
    if (!btns.length || !panels.length) return;
    const activate = (btn) => {
      const targetId = btn.getAttribute("aria-controls");
      btns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-selected", String(on));
      });
      panels.forEach((p) => { p.hidden = p.id !== targetId; });
    };
    btns.forEach((btn, idx) => {
      btn.addEventListener("click", () => activate(btn));
      btn.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        const nextIdx = (idx + (e.key === "ArrowRight" ? 1 : btns.length - 1)) % btns.length;
        btns[nextIdx].focus();
        activate(btns[nextIdx]);
      });
    });
  });

  /* аккордеон подвала на телефоне */
  $$(".js-acc").forEach((b) => b.addEventListener("click", () => { if (mobile.matches) b.parentElement.classList.toggle("is-open"); }));

  /* маска телефона */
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

  $$(".js-phone, input[type='tel']").forEach((phone) => {
    if (phone.dataset.maskReady) return;
    phone.dataset.maskReady = "1";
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

  /* серверный аккордеон «Вопрос-ответ» */
  $$(".js-faq-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".js-faq-item");
      if (!item) return;
      const open = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  /* световой градиент-шейдер ховером на .btn--primary */
  if (!reduce && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$(".btn--primary").forEach((btn) => {
      let tx = 50, ty = 50, cx = 50, cy = 50, raf = 0;
      const tick = () => {
        cx += (tx - cx) * 0.14;
        cy += (ty - cy) * 0.14;
        btn.style.setProperty("--mx", cx.toFixed(1) + "%");
        btn.style.setProperty("--my", cy.toFixed(1) + "%");
        if (Math.abs(tx - cx) > 0.2 || Math.abs(ty - cy) > 0.2) raf = requestAnimationFrame(tick);
        else raf = 0;
      };
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width * 100;
        ty = (e.clientY - r.top) / r.height * 100;
        if (!raf) raf = requestAnimationFrame(tick);
      }, { passive: true });
    });
  }

  /* формы записи (блок на странице и окно): проверка полей + чекбокс согласия */
  $$(".js-form").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      $$(".field input, .rfield input", form).forEach((inp) => {
        const field = inp.closest(".field, .rfield");
        const bad = !inp.value.trim() || (inp.type === "email" && !/^\S+@\S+\.\S+$/.test(inp.value)) || (inp.classList.contains("js-phone") && inp.value.replace(/\D/g, "").length < 11);
        field.classList.remove("is-err");
        if (bad) { void field.offsetWidth; field.classList.add("is-err"); ok = false; }
      });
      const consent = $(".js-consent", form);
      if (consent) {
        const wrap = consent.closest(".consent-check");
        if (wrap) wrap.classList.remove("is-err");
        if (!consent.checked) {
          if (wrap) { void wrap.offsetWidth; wrap.classList.add("is-err"); }
          ok = false;
        }
      }
      const noteOk = $(".js-form-ok", form);
      const noteErr = $(".js-form-err", form);
      if (noteOk) noteOk.hidden = !ok;
      if (noteErr) noteErr.hidden = ok;
    });
  });

  /* модальные окна */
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
      setTimeout(() => (mobile.matches || !target ? box : target).focus({ preventScroll: true }), reduce ? 0 : 80);
    };
    const close = () => {
      if (!isOpen()) return;
      root.classList.remove("is-open");
      root.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-locked");
      if (opener) opener.focus({ preventScroll: true });
    };
    $$(".js-modal-close", root).forEach((b) => b.addEventListener("click", close));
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

  const zm = $(".js-zmodal");
  if (zm) {
    const z = dialog(zm);
    document.addEventListener("click", (ev) => {
      const a = ev.target.closest('a[href="#zapis"], a[href="/#zapis"]');
      if (!a || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
      ev.preventDefault();
      z.open(a, $("input", zm));
    });
  }

  const cityBtn = $(".js-city");
  const cm = $(".js-cmodal");
  if (cityBtn && cm) {
    const c = dialog(cm);
    const picks = $$(".js-city-pick", cm);
    const apply = (name) => {
      const nameEl = $(".js-city-name", cityBtn);
      if (nameEl) nameEl.textContent = name;
      picks.forEach((p) => (p.dataset.cityPick === name ? p.setAttribute("aria-current", "true") : p.removeAttribute("aria-current")));
    };
    try { const saved = localStorage.getItem("city"); if (picks.some((p) => p.dataset.cityPick === saved)) apply(saved); } catch (e) {}
    cityBtn.addEventListener("click", () => c.open(cityBtn, $(".js-city-pick[aria-current]", cm)));
    picks.forEach((p) => p.addEventListener("click", () => {
      apply(p.dataset.cityPick);
      try { localStorage.setItem("city", p.dataset.cityPick); } catch (e) {}
      c.close();
    }));
  }
})();

/* страница услуги: оглавление, подсветка раздела, островок на телефоне */
(() => {
  const spies = [...document.querySelectorAll(".js-spy")];
  if (!spies.length) return;
  const links = [...document.querySelectorAll(".js-toc")];
  const island = document.querySelector(".js-island");
  const cur = document.querySelector(".js-island-cur");
  const num = document.querySelector(".js-island-n");
  const btn = island && island.querySelector(".island__btn");
  const ids = spies.map((s) => s.id);
  const titles = Object.fromEntries(links.filter((a) => a.closest(".intro__toc")).map((a) => [a.dataset.toc, a.textContent]));
  const setActive = (id) => {
    links.forEach((a) => a.classList.toggle("is-on", a.dataset.toc === id));
    if (cur) { cur.textContent = titles[id] || ""; if (num) num.textContent = `${ids.indexOf(id) + 1}/${ids.length}`; }
  };
  const update = () => {
    const y = innerHeight * 0.35;
    let active = ids[0];
    for (const s of spies) if (s.getBoundingClientRect().top <= y) active = s.id;
    setActive(active);
  };
  let raf = 0;
  addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive: true });
  addEventListener("resize", update);
  update();
  if (btn) {
    const toggle = (open) => { island.classList.toggle("is-open", open); btn.setAttribute("aria-expanded", String(open)); };
    btn.addEventListener("click", () => toggle(!island.classList.contains("is-open")));
    island.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => toggle(false)));
    document.addEventListener("click", (ev) => { if (!island.contains(ev.target)) toggle(false); });
    document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") toggle(false); });
  }
})();

/* хлебные крошки с выпадающим списком */
(() => {
  const items = [...document.querySelectorAll(".js-crumb-dd")];
  if (!items.length) return;
  const fineHover = matchMedia("(hover: hover) and (pointer: fine)");
  const timers = new WeakMap();
  const clearTimer = (el) => { const t = timers.get(el); if (t) { clearTimeout(t); timers.delete(el); } };
  const setOpen = (el, open, pin = null) => {
    clearTimer(el);
    if (open) items.forEach((other) => { if (other !== el) setOpen(other, false, false); });
    if (!open) delete el.dataset.pinned;
    else if (pin === true) el.dataset.pinned = "1";
    else if (pin === false) delete el.dataset.pinned;
    el.classList.toggle("is-open", open);
    const btn = el.querySelector(".js-crumb-btn");
    if (btn) btn.setAttribute("aria-expanded", String(open));
    const nav = el.closest(".crumbs-in, .crumbs, .crumbs-m");
    if (nav) nav.classList.toggle("is-dd-open", !!nav.querySelector(".js-crumb-dd.is-open"));
    const hero = el.closest(".hero");
    if (hero) hero.classList.toggle("is-dd-open", !!hero.querySelector(".js-crumb-dd.is-open"));
    const menu = el.querySelector(".crumb-dd__menu");
    if (menu) {
      menu.classList.remove("is-right");
      if (open && innerWidth >= 768) {
        const r = menu.getBoundingClientRect();
        if (r.right > innerWidth - 20) menu.classList.add("is-right");
      }
    }
  };
  items.forEach((el) => {
    const btn = el.querySelector(".js-crumb-btn");
    if (!btn) return;
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const isOpen = el.classList.contains("is-open");
      if (!isOpen) setOpen(el, true, true);
      else if (el.dataset.pinned !== "1") setOpen(el, true, true);
      else setOpen(el, false, false);
    });
    el.addEventListener("mouseenter", () => {
      if (!fineHover.matches) return;
      clearTimer(el);
      if (!el.classList.contains("is-open")) setOpen(el, true, false);
    });
    el.addEventListener("mouseleave", () => {
      if (!fineHover.matches || el.dataset.pinned === "1") return;
      clearTimer(el);
      timers.set(el, setTimeout(() => setOpen(el, false, false), 150));
    });
  });
  document.addEventListener("click", (ev) => {
    if (!ev.target.closest(".js-crumb-dd")) items.forEach((el) => setOpen(el, false, false));
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") items.forEach((el) => setOpen(el, false, false));
  });
})();
