/* ICE theme — product page: variants, gallery, lightbox, sticky add-to-cart. */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const strings = (window.ICE && window.ICE.strings) || {};
  const money = (c) => (window.ICE && window.ICE.formatMoney ? window.ICE.formatMoney(c) : (c / 100).toFixed(2));

  const initProduct = (root) => {
    if (root.dataset.ready) return;
    root.dataset.ready = 'true';

    /* ---------- Gallery ---------- */
    const slides = $('[data-gallery-slides]', root);
    const thumbs = $$('[data-thumb]', root);
    const counter = $('[data-gallery-current]', root);
    const slideEls = slides ? $$('.gallery__slide', slides) : [];
    const goTo = (index, smooth = true) => {
      if (!slides || !slideEls[index]) return;
      const grid = getComputedStyle(slides).display === 'grid';
      if (grid) { slideEls[index].scrollIntoView({ behavior: smooth && !reduceMotion ? 'smooth' : 'auto', block: 'nearest' }); return; }
      slides.scrollTo({ left: slideEls[index].offsetLeft, behavior: smooth && !reduceMotion ? 'smooth' : 'auto' });
    };
    const current = () => (slides ? Math.round(slides.scrollLeft / Math.max(1, slides.clientWidth)) : 0);
    if (slides) {
      let t;
      slides.addEventListener('scroll', () => {
        clearTimeout(t);
        t = setTimeout(() => {
          const i = current();
          if (counter) counter.textContent = i + 1;
          thumbs.forEach((b) => b.setAttribute('aria-current', String(parseInt(b.dataset.thumb, 10) === i)));
          // Pause videos that scrolled away
          slideEls.forEach((s, idx) => { if (idx !== i) $$('video', s).forEach((v) => v.pause()); });
        }, 60);
      }, { passive: true });
      slides.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); goTo(Math.min(slideEls.length - 1, current() + 1)); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(Math.max(0, current() - 1)); }
      });
    }
    thumbs.forEach((b) => b.addEventListener('click', () => goTo(parseInt(b.dataset.thumb, 10))));
    $$('[data-gallery-dir]', root).forEach((b) => b.addEventListener('click', () => {
      const n = (current() + parseInt(b.dataset.galleryDir, 10) + slideEls.length) % slideEls.length;
      goTo(n);
    }));

    // Load Shopify's 3D model viewer only when the product has 3D media
    if ($('model-viewer', root) && window.Shopify && window.Shopify.loadFeatures) {
      window.Shopify.loadFeatures([{ name: 'model-viewer-ui', version: '1.0', onLoad: (err) => {
        if (err) return;
        $$('model-viewer', root).forEach((mv) => { if (window.Shopify.ModelViewerUI) new window.Shopify.ModelViewerUI(mv); });
      } }]);
    }

    /* ---------- Lightbox (zoom) ---------- */
    let dialog;
    root.addEventListener('click', (e) => {
      const link = e.target.closest('[data-zoom]');
      if (!link) return;
      e.preventDefault();
      if (!dialog) {
        dialog = document.createElement('dialog');
        dialog.className = 'ice-lightbox';
        dialog.setAttribute('aria-label', link.getAttribute('aria-label') || 'Zoom');
        dialog.innerHTML = '<button type="button" class="icon-btn" aria-label="Close" style="position:fixed;top:1.6rem;right:1.6rem;background:#fff;z-index:2"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button><img alt="">';
        Object.assign(dialog.style, { width: '100vw', height: '100vh', maxWidth: '100vw', maxHeight: '100vh', margin: 0, padding: 0, border: 0, background: 'rgba(255,255,255,.96)', overflow: 'auto' });
        const img = $('img', dialog);
        Object.assign(img.style, { width: '100%', height: 'auto', minHeight: '100%', objectFit: 'contain', cursor: 'zoom-out' });
        dialog.addEventListener('click', () => dialog.close());
        document.body.appendChild(dialog);
      }
      const img = $('img', dialog);
      img.src = link.href;
      img.alt = ($('img', link) || {}).alt || '';
      dialog.showModal();
    });

    /* ---------- Variants ---------- */
    const variantsEl = $('[data-variants-json]', root);
    if (!variantsEl) return;
    const variants = JSON.parse(variantsEl.textContent);
    const inventoryEl = $('[data-inventory-json]', root);
    const inventory = inventoryEl ? JSON.parse(inventoryEl.textContent) : {};
    const picker = $('[data-variant-picker]', root);
    const form = $('form.js-product-form', root);
    const idInput = form ? $('[data-variant-id]', form) : null;
    const addBtn = $('[data-add-button]', root);
    const addLabel = $('[data-add-label]', root);
    const priceWrap = $('[data-product-price]', root);
    const showSave = priceWrap ? !!$('.price__save', priceWrap) || priceWrap.dataset.showSave === 'true' : false;
    if (priceWrap && $('.price__save', priceWrap)) priceWrap.dataset.showSave = 'true';
    const stickyPrice = $('[data-sticky-price]', root);
    const stickyBtn = $('[data-sticky-add]', root);
    const inv = $('[data-inventory]', root);

    const selectedOptions = () => {
      if (!picker) return variants[0].options;
      const count = variants[0].options.length;
      const values = [];
      for (let i = 0; i < count; i++) {
        const checked = $(`input[data-option-index="${i}"]:checked`, picker);
        const select = $(`select[data-option-index="${i}"]`, picker);
        values.push(checked ? checked.value : select ? select.value : null);
      }
      return values;
    };

    const priceHTML = (v) => {
      const sale = v.compare_at_price && v.compare_at_price > v.price;
      let html = `<div class="price${sale ? ' price--sale' : ''}" data-price><span class="price__current">${money(v.price)}</span>`;
      if (sale) {
        html += `<s class="price__compare">${money(v.compare_at_price)}</s>`;
        if (showSave) {
          const pct = Math.round(((v.compare_at_price - v.price) * 100) / v.compare_at_price);
          html += `<span class="price__save">−${pct}%</span>`;
        }
      }
      if (v.unit_price && v.unit_price_measurement) {
        const m = v.unit_price_measurement;
        html += `<span class="price__unit">${money(v.unit_price)}/${m.reference_value !== 1 ? m.reference_value : ''}${m.reference_unit}</span>`;
      }
      return html + '</div>';
    };

    const markAvailability = (selected) => {
      if (!picker) return;
      selected.forEach((_, idx) => {
        $$(`input[data-option-index="${idx}"]`, picker).forEach((input) => {
          const candidate = selected.slice();
          candidate[idx] = input.value;
          const ok = variants.some((v) => v.available && v.options.every((o, j) => o === candidate[j]));
          input.classList.toggle('is-unavailable', !ok);
        });
      });
    };

    const update = () => {
      const selected = selectedOptions();
      selected.forEach((val, i) => { const l = $(`[data-option-label="${i}"]`, root); if (l) l.textContent = val; });
      markAvailability(selected);
      const variant = variants.find((v) => v.options.every((o, i) => o === selected[i]));

      if (!variant) {
        if (addBtn) addBtn.disabled = true;
        if (addLabel) addLabel.textContent = strings.unavailable || 'Unavailable';
        if (stickyBtn) { stickyBtn.disabled = true; stickyBtn.textContent = strings.unavailable || 'Unavailable'; }
        return;
      }

      if (idInput) { idInput.value = variant.id; idInput.dispatchEvent(new Event('change', { bubbles: true })); }
      $$('form input[name="id"]', root).forEach((i) => (i.value = variant.id));
      const label = variant.available ? strings.addToCart : strings.soldOut;
      if (addBtn) addBtn.disabled = !variant.available;
      if (addLabel) addLabel.textContent = label;
      if (stickyBtn) { stickyBtn.disabled = !variant.available; stickyBtn.textContent = label; }
      if (priceWrap) priceWrap.innerHTML = priceHTML(variant);
      if (stickyPrice) stickyPrice.innerHTML = priceHTML(variant);

      if (inv) {
        const qty = inventory[variant.id];
        const threshold = parseInt(inv.dataset.threshold, 10) || 5;
        let level = 'in';
        if (!variant.available) level = 'out';
        else if (typeof qty === 'number' && qty > 0 && qty <= threshold) level = 'low';
        inv.dataset.level = level;
        inv.textContent = level === 'out' ? strings.soldOut : level === 'low' ? (strings.lowStock || '').replace('[count]', qty) : strings.inStock;
      }

      if (variant.featured_media) {
        const idx = slideEls.findIndex((s) => s.dataset.mediaId === String(variant.featured_media.id));
        if (idx > -1) goTo(idx);
      }

      if (root.dataset.productUrl) {
        const url = new URL(window.location.href);
        url.searchParams.set('variant', variant.id);
        window.history.replaceState({}, '', url.toString());
      }
      root.dispatchEvent(new CustomEvent('ice:variant-change', { bubbles: true, detail: { variant } }));
    };

    if (picker) picker.addEventListener('change', update);
    if (picker) markAvailability(selectedOptions());

    /* ---------- Sticky ATC (mobile) ---------- */
    const sticky = $('[data-sticky-atc]', root);
    if (sticky && addBtn && 'IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        const show = !entry.isIntersecting && entry.boundingClientRect.top < 0;
        sticky.classList.toggle('is-visible', show);
        sticky.setAttribute('aria-hidden', String(!show));
        stickyBtn.tabIndex = show ? 0 : -1;
      }).observe(addBtn);
      stickyBtn.addEventListener('click', () => {
        if (form.requestSubmit) form.requestSubmit(addBtn); else addBtn.click();
      });
    }
  };

  const run = () => $$('.js-product').forEach(initProduct);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  document.addEventListener('shopify:section:load', run);
})();
