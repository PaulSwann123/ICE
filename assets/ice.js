/* ICE theme — global behaviour. Vanilla JS, no dependencies. */
(() => {
  'use strict';
  const ICE = (window.ICE = window.ICE || {});
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Money ---------------- */
  ICE.formatMoney = (cents, format = ICE.moneyFormat || '${{amount}}') => {
    if (typeof cents === 'string') cents = cents.replace('.', '');
    const fmt = (n, precision, thousands = ',', decimal = '.') => {
      if (isNaN(n) || n == null) return '0';
      const parts = (n / 100).toFixed(precision).split('.');
      return parts[0].replace(/(\d)(?=(\d\d\d)+(?!\d))/g, `$1${thousands}`) + (parts[1] ? decimal + parts[1] : '');
    };
    return format.replace(/\{\{\s*(\w+)\s*\}\}/, (_, key) => {
      switch (key) {
        case 'amount': return fmt(cents, 2);
        case 'amount_no_decimals': return fmt(cents, 0);
        case 'amount_with_comma_separator': return fmt(cents, 2, '.', ',');
        case 'amount_no_decimals_with_comma_separator': return fmt(cents, 0, '.', ',');
        case 'amount_with_apostrophe_separator': return fmt(cents, 2, "'", '.');
        case 'amount_with_space_separator': return fmt(cents, 2, ' ', ',');
        default: return fmt(cents, 2);
      }
    });
  };

  /* ---------------- Toast ---------------- */
  let toastTimer;
  ICE.toast = (msg) => {
    const el = $('#IceToast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.hidden = true), 3200);
  };

  /* ---------------- Drawers (accessible) ---------------- */
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])';
  let activeDrawer = null;
  let lastTrigger = null;

  ICE.openDrawer = (drawer, trigger) => {
    if (!drawer) return;
    if (activeDrawer && activeDrawer !== drawer) ICE.closeDrawer(activeDrawer, false);
    lastTrigger = trigger || document.activeElement;
    drawer.classList.add('is-open');
    document.body.classList.add('is-locked');
    activeDrawer = drawer;
    $$(`[aria-controls="${drawer.id}"]`).forEach((b) => b.setAttribute('aria-expanded', 'true'));
    requestAnimationFrame(() => {
      const first = $$(FOCUSABLE, drawer).find((el) => el.offsetParent !== null);
      (drawer.matches('.search-modal') ? $('input[type="search"]', drawer) : first || drawer).focus({ preventScroll: true });
    });
  };

  ICE.closeDrawer = (drawer = activeDrawer, restoreFocus = true) => {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    $$(`[aria-controls="${drawer.id}"]`).forEach((b) => b.setAttribute('aria-expanded', 'false'));
    if (activeDrawer === drawer) activeDrawer = null;
    if (restoreFocus && lastTrigger && document.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true });
  };

  document.addEventListener('keydown', (e) => {
    if (!activeDrawer) return;
    if (e.key === 'Escape') { ICE.closeDrawer(); return; }
    if (e.key !== 'Tab') return;
    const items = $$(FOCUSABLE, activeDrawer).filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-drawer-open]');
    if (opener) { e.preventDefault(); ICE.openDrawer(document.getElementById(opener.dataset.drawerOpen), opener); return; }
    if (e.target.closest('[data-drawer-close]')) { ICE.closeDrawer(e.target.closest('.drawer')); return; }
    const cartOpener = e.target.closest('[data-cart-open]');
    if (cartOpener && ICE.cartType === 'drawer' && $('#CartDrawer')) { e.preventDefault(); ICE.openDrawer($('#CartDrawer'), cartOpener); return; }
    if (e.target.closest('[data-search-open]')) { e.preventDefault(); ICE.openDrawer($('#SearchModal'), e.target.closest('[data-search-open]')); return; }
    if (e.target.closest('[data-search-close]')) { ICE.closeDrawer($('#SearchModal')); }
  });

  /* ---------------- Header ---------------- */
  const initHeader = () => {
    const wrap = $('.js-header');
    if (!wrap) return;
    const mode = wrap.dataset.sticky;
    const holder = wrap.closest('.section-header');
    if (mode === 'none' && holder) holder.classList.add('is-static');
    // Only overlay the header when the page actually opens with a hero
    if (wrap.classList.contains('is-transparent') && !document.querySelector('.main > .shopify-section:first-child .hero')) {
      wrap.classList.remove('is-transparent');
    }
    let lastY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      const y = window.scrollY;
      wrap.classList.toggle('is-scrolled', y > 40);
      if (mode === 'scroll-up') wrap.classList.toggle('is-hidden', y > lastY && y > 300 && !wrap.contains(document.activeElement));
      lastY = y;
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
    onScroll();

    // Desktop dropdowns: only one open, close on outside click / Esc, open on hover for mouse users
    const details = $$('.js-nav-details', wrap);
    details.forEach((d) => {
      d.addEventListener('toggle', () => { if (d.open) details.forEach((o) => o !== d && (o.open = false)); });
      if (window.matchMedia('(hover: hover)').matches) {
        let t;
        d.addEventListener('mouseenter', () => { clearTimeout(t); d.open = true; });
        d.addEventListener('mouseleave', () => { t = setTimeout(() => (d.open = false), 160); });
        // A mouse click on an already hover-opened menu should not close it (keyboard Enter still toggles)
        $('summary', d).addEventListener('click', (e) => { if (e.detail > 0 && d.open) e.preventDefault(); });
      }
    });
    document.addEventListener('click', (e) => details.forEach((d) => !d.contains(e.target) && (d.open = false)));
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      details.forEach((d) => { if (d.open) { d.open = false; $('summary', d).focus(); } });
    });
  };

  /* ---------------- Announcement ---------------- */
  const initAnnouncement = () => {
    $$('.js-announcement').forEach((bar) => {
      const msgs = $$('.announcement__msg', bar);
      if (msgs.length < 2) return;
      let i = 0, timer;
      const show = (n) => {
        msgs[i].classList.remove('is-active'); msgs[i].setAttribute('aria-hidden', 'true');
        i = (n + msgs.length) % msgs.length;
        msgs[i].classList.add('is-active'); msgs[i].removeAttribute('aria-hidden');
      };
      const play = () => {
        if (bar.dataset.autoplay !== 'true' || reduceMotion) return;
        clearInterval(timer);
        timer = setInterval(() => show(i + 1), (parseInt(bar.dataset.speed, 10) || 5) * 1000);
      };
      $$('[data-dir]', bar).forEach((b) => b.addEventListener('click', () => { show(i + parseInt(b.dataset.dir, 10)); play(); }));
      bar.addEventListener('mouseenter', () => clearInterval(timer));
      bar.addEventListener('mouseleave', play);
      bar.addEventListener('focusin', () => clearInterval(timer));
      play();
    });
  };

  /* ---------------- Reveal on scroll ---------------- */
  const initReveal = (root = document) => {
    const els = $$('.js-reveal:not(.is-in)', root);
    if (!document.body.classList.contains('has-reveal') || reduceMotion || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    els.forEach((el) => io.observe(el));
  };

  /* ---------------- Sliders ---------------- */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-slider-nav] [data-dir]');
    if (!btn) return;
    const slider = document.getElementById('Slider-' + btn.closest('[data-slider-nav]').dataset.sliderNav);
    if (slider) slider.scrollBy({ left: slider.clientWidth * 0.8 * parseInt(btn.dataset.dir, 10), behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ---------------- Quantity selectors ---------------- */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-qty-change]');
    if (!btn) return;
    const input = $('input', btn.closest('[data-qty]'));
    const min = input.min !== '' ? parseInt(input.min, 10) : 0;
    const max = input.max ? parseInt(input.max, 10) : Infinity;
    const step = parseInt(input.step, 10) || 1;
    const next = Math.min(max, Math.max(min, (parseInt(input.value, 10) || 0) + parseInt(btn.dataset.qtyChange, 10) * step));
    if (next === parseInt(input.value, 10)) return;
    input.value = next;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });

  /* ---------------- Cart ---------------- */
  const cartSectionIds = () => {
    const ids = [];
    if ($('#CartDrawer')) ids.push('cart-drawer');
    $$('[data-cart-section]').forEach((el) => ids.push(el.dataset.cartSection));
    return ids;
  };

  const renderCartSections = (sections) => {
    if (!sections) return;
    Object.entries(sections).forEach(([id, html]) => {
      if (!html) return;
      const doc = new DOMParser().parseFromString(html, 'text/html');
      if (id === 'cart-drawer') {
        const fresh = $('[data-cart-root]', doc), current = $('#CartDrawer [data-cart-root]');
        if (fresh && current) current.innerHTML = fresh.innerHTML;
      } else {
        const fresh = $(`[data-cart-section="${id}"]`, doc), current = $(`[data-cart-section="${id}"]`);
        if (fresh && current) current.innerHTML = fresh.innerHTML;
      }
    });
  };

  const updateCount = (count) => {
    $$('[data-cart-count]').forEach((el) => { el.textContent = count > 0 ? count : ''; el.dataset.count = count; });
  };

  const refreshCount = () => fetch(`${ICE.routes.cart}.js`, { headers: { Accept: 'application/json' } })
    .then((r) => r.json()).then((c) => { updateCount(c.item_count); return c; }).catch(() => {});

  ICE.cartChange = (line, quantity) => {
    const roots = $$('[data-cart-root], [data-cart-section]');
    roots.forEach((r) => r.classList.add('is-busy'));
    return fetch(`${ICE.routes.cartChange}.js`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ line, quantity, sections: cartSectionIds(), sections_url: window.location.pathname })
    })
      .then((r) => r.json().then((data) => ({ ok: r.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) throw new Error(data.description || data.message || ICE.strings.cartError);
        renderCartSections(data.sections);
        updateCount(data.item_count);
        document.dispatchEvent(new CustomEvent('ice:cart-updated', { detail: data }));
      })
      .catch((err) => { ICE.toast(err.message || ICE.strings.cartError); refreshSections(); })
      .finally(() => $$('[data-cart-root], [data-cart-section]').forEach((r) => r.classList.remove('is-busy')));
  };

  const refreshSections = () => {
    const ids = cartSectionIds();
    if (!ids.length) return;
    fetch(`${window.location.pathname}?sections=${ids.join(',')}`).then((r) => r.json()).then(renderCartSections).catch(() => {});
  };

  let qtyTimer;
  document.addEventListener('change', (e) => {
    const input = e.target.closest('.js-line-qty');
    if (input) {
      clearTimeout(qtyTimer);
      qtyTimer = setTimeout(() => ICE.cartChange(parseInt(input.dataset.line, 10), Math.max(0, parseInt(input.value, 10) || 0)), 350);
      return;
    }
    const note = e.target.closest('.js-cart-note');
    if (note) {
      fetch(`${ICE.routes.cartUpdate}.js`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ note: note.value })
      });
    }
  });

  document.addEventListener('click', (e) => {
    const rm = e.target.closest('[data-line-remove]');
    if (rm) { e.preventDefault(); ICE.cartChange(parseInt(rm.dataset.lineRemove, 10), 0); }
  });

  // Add to cart (progressive enhancement: forms still POST natively without JS)
  document.addEventListener('submit', (e) => {
    const form = e.target.closest('form.js-product-form');
    if (!form || form.classList.contains('js-no-ajax')) return;
    e.preventDefault();
    const btn = e.submitter && e.submitter.name === 'add' ? e.submitter : $('[type="submit"][name="add"]', form);
    if (!btn || btn.disabled) return;
    const errorEl = $('[data-form-error]', form);
    if (errorEl) errorEl.hidden = true;
    btn.classList.add('is-loading');
    btn.setAttribute('aria-disabled', 'true');

    const body = new FormData(form);
    const ids = cartSectionIds();
    if (ids.length) { body.append('sections', ids.join(',')); body.append('sections_url', window.location.pathname); }

    fetch(`${ICE.routes.cartAdd}.js`, { method: 'POST', headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, body })
      .then((r) => r.json().then((data) => ({ ok: r.ok, data })))
      .then(({ ok, data }) => {
        if (!ok || data.status) throw new Error(data.description || data.message || ICE.strings.cartError);
        renderCartSections(data.sections);
        refreshCount();
        document.dispatchEvent(new CustomEvent('ice:cart-added', { detail: data }));
        const drawer = $('#CartDrawer');
        if (ICE.cartType === 'drawer' && drawer) ICE.openDrawer(drawer, btn);
        else ICE.toast(ICE.strings.added);
      })
      .catch((err) => {
        if (errorEl) { errorEl.textContent = err.message; errorEl.hidden = false; }
        else ICE.toast(err.message);
      })
      .finally(() => { btn.classList.remove('is-loading'); btn.removeAttribute('aria-disabled'); });
  });

  /* ---------------- Predictive search ---------------- */
  const initPredictive = () => {
    const input = $('#SearchModalInput[data-predictive]');
    const results = $('#PredictiveResults');
    if (!input || !results) return;
    let timer, controller;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      const q = input.value.trim();
      if (q.length < 2) { results.innerHTML = ''; input.setAttribute('aria-expanded', 'false'); return; }
      timer = setTimeout(() => {
        if (controller) controller.abort();
        controller = new AbortController();
        const url = `${ICE.routes.predictiveSearch}?q=${encodeURIComponent(q)}&section_id=predictive-search&resources[type]=product,collection,page,query&resources[limit]=6&resources[options][fields]=title,product_type,variants.title,vendor`;
        fetch(url, { signal: controller.signal })
          .then((r) => r.text())
          .then((html) => {
            const doc = new DOMParser().parseFromString(html, 'text/html');
            const inner = $('#shopify-section-predictive-search', doc);
            results.innerHTML = inner ? inner.innerHTML : '';
            input.setAttribute('aria-expanded', results.textContent.trim() ? 'true' : 'false');
          })
          .catch(() => {});
      }, 220);
    });
  };

  /* ---------------- Collection filtering & sorting ---------------- */
  const initFacets = () => {
    const container = $('[data-facets-section]');
    if (!container) return;
    const sectionId = container.dataset.facetsSection;
    let timer;

    const load = (url, push = true) => {
      container.classList.add('is-busy');
      const fetchUrl = url + (url.includes('?') ? '&' : '?') + 'section_id=' + sectionId;
      fetch(fetchUrl)
        .then((r) => r.text())
        .then((html) => {
          const doc = new DOMParser().parseFromString(html, 'text/html');
          const fresh = $('[data-facets-section]', doc);
          if (!fresh) { window.location.href = url; return; }
          // Preserve open state of filter groups
          const openState = $$('.js-facets details', container).map((d) => d.open);
          const openDrawerId = activeDrawer && container.contains(activeDrawer) ? activeDrawer.id : null;
          container.innerHTML = fresh.innerHTML;
          if (openDrawerId) {
            const d = document.getElementById(openDrawerId);
            activeDrawer = d;
            d.classList.add('is-open');
            const panel = $('.drawer__panel', d);
            if (panel) { panel.style.transition = 'none'; requestAnimationFrame(() => (panel.style.transition = '')); }
          }
          $$('.js-facets details', container).forEach((d, i) => { if (openState[i] !== undefined) d.open = openState[i]; });
          initReveal(container);
          if (push) history.pushState({ facets: url }, '', url);
        })
        .catch(() => (window.location.href = url))
        .finally(() => container.classList.remove('is-busy'));
    };

    const urlFromForm = (form) => {
      const params = new URLSearchParams(new FormData(form));
      // Drop empty price inputs
      [...params.keys()].forEach((k) => { if (params.get(k) === '') params.delete(k); });
      const sort = $('[data-sort]', container);
      if (sort) params.set('sort_by', sort.value);
      return `${window.location.pathname}?${params.toString()}`;
    };

    container.addEventListener('change', (e) => {
      const form = e.target.closest('.js-facets');
      const sort = e.target.closest('[data-sort]');
      if (!form && !sort) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (form) {
          // Keep drawer + sidebar forms in sync by using the changed form only
          load(urlFromForm(form));
        } else {
          const params = new URLSearchParams(window.location.search);
          params.set('sort_by', sort.value);
          params.delete('page');
          load(`${window.location.pathname}?${params.toString()}`);
        }
      }, e.target.type === 'number' ? 600 : 150);
    });
    container.addEventListener('submit', (e) => { if (e.target.closest('.js-facets')) { e.preventDefault(); load(urlFromForm(e.target)); } });
    container.addEventListener('click', (e) => {
      const a = e.target.closest('.js-facet-link');
      if (a) { e.preventDefault(); load(a.getAttribute('href')); }
    });
    window.addEventListener('popstate', (e) => { if (e.state && e.state.facets) load(e.state.facets, false); else window.location.reload(); });
  };

  /* ---------------- Product recommendations ---------------- */
  const initRecommendations = () => {
    $$('.js-recommendations').forEach((el) => {
      const load = () => fetch(el.dataset.url).then((r) => r.text()).then((html) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const fresh = $('.js-recommendations', doc);
        if (fresh && fresh.innerHTML.trim()) { el.innerHTML = fresh.innerHTML; initReveal(el); }
      }).catch(() => {});
      if (!('IntersectionObserver' in window)) return load();
      const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '0px 0px 400px 0px' });
      io.observe(el);
    });
  };

  /* ---------------- Share ---------------- */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-share]');
    if (!btn) return;
    const data = { title: btn.dataset.title, url: btn.dataset.url };
    if (navigator.share) navigator.share(data).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(data.url).then(() => ICE.toast(ICE.strings.linkCopied || 'Link copied'));
  });

  /* ---------------- Theme editor support ---------------- */
  document.addEventListener('shopify:section:load', (e) => {
    initReveal(e.target); initAnnouncement(); initRecommendations();
    if ($('.js-header', e.target)) { initHeader(); initPredictive(); }
  });
  document.addEventListener('shopify:block:select', (e) => {
    const msg = e.target.closest('.announcement__msg');
    if (msg) { $$('.announcement__msg', msg.parentElement).forEach((m) => m.classList.toggle('is-active', m === msg)); }
  });

  /* ---------------- Init ---------------- */
  const init = () => {
    initHeader();
    initAnnouncement();
    initReveal();
    initPredictive();
    initFacets();
    initRecommendations();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
