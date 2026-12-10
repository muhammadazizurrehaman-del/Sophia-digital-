/* ==========================================================
   Sophia Digital Hub — main.js
   Progressive enhancement: everything works without the
   animation libraries; GSAP / Motion / Three only enhance.

   Libraries
   - Motion (Framer Motion's vanilla engine): mounts, reveals, menu,
     disclosure fades, hover/tap feedback.
   - GSAP + ScrollTrigger: scroll-linked storytelling, pinned showcase,
     scrubbed statement, staggered reveals, counters, parallax.
   - Three.js: one optional 3D logo coin in the hero (desktop only).
   ========================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     1. Config  (edit here)
     --------------------------------------------------------- */
  const SITE = {
    whatsapp: '971562245026',
    email: 'sophiadigitalhq@gmail.com',
    // Enquiries are emailed through Web3Forms (free). Create an access key at web3forms.com
    // using the email above and paste it here. The key is public by design.
    // While empty, visitors are offered a pre-filled WhatsApp message instead.
    formKey: '',
    formEndpoint: 'https://api.web3forms.com/submit'
  };

  const LIBS = {
    motion: 'https://cdn.jsdelivr.net/npm/motion@11.18.2/+esm',
    three: 'https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js'
  };

  /* Central motion tokens: every duration / ease used below comes from here */
  const FX = {
    ease: [0.16, 1, 0.3, 1],      // Motion cubic-bezier
    gsapEase: 'power3.out',
    dur: { fast: 0.25, base: 0.7, slow: 1.0 },
    stagger: 0.07,
    rise: 24                      // px a revealed block travels
  };

  const PLANS = [
    { name: 'Digital Presence', price: 999, points: ['Google Business Profile optimisation', 'Basic local SEO', '8 social media posts', 'Existing website maintenance', 'Monthly performance report'] },
    { name: 'Business Growth', price: 1499, recommended: true, points: ['Everything in Digital Presence', '12 social posts + 2 edited reels*', 'Local SEO improvement and basic AEO (FAQ content)', 'Customer enquiry strategy and WhatsApp Business setup', 'Monthly growth report'] },
    { name: 'Business Growth Pro', price: 2499, points: ['Everything in Business Growth', '16 social posts + 4 edited reels*', 'Advanced SEO, AEO and GEO', 'One ad platform managed', 'Lead tracking, basic CRM and follow-up strategy', 'Monthly executive strategy meeting'] }
  ];
  const TERMS = [3, 6, 12];

  /* [label, relative size, colour variant, shown on mobile] */
  const TOOLS = [
    ['Shopify', 1.0, 'navy', 1], ['SEO', 0.8, 'sky', 1], ['AEO', 0.8, 'blue', 1], ['GEO', 0.8, 'ice', 1],
    ['AI Agents', 1.0, 'ice', 1], ['Google Business Profile', 1.25, 'navy', 1], ['WhatsApp Business', 1.2, 'sky', 1],
    ['Meta Ads', 0.9, 'navy', 1], ['Google Ads', 0.9, 'ice', 1], ['CRM', 0.7, 'blue', 1], ['Analytics', 0.85, 'blue', 1],
    ['Automation', 1.0, 'navy', 1], ['ERP', 0.8, 'blue', 1], ['Web design', 0.9, 'sky', 1],
    ['Excel import', 0.95, 'ice', 0], ['Reels', 0.7, 'sky', 0], ['Instagram', 0.85, 'ice', 0], ['LinkedIn', 0.8, 'navy', 0],
    ['Schema', 0.75, 'navy', 0], ['Landing pages', 1.0, 'sky', 0], ['Reports', 0.75, 'navy', 0], ['Email', 0.7, 'ice', 0]
  ];

  /* ---------------------------------------------------------
     2. Helpers
     --------------------------------------------------------- */
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, v));
  const fmt = n => n.toLocaleString('en-US');
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hoverCapable = matchMedia('(hover: hover)').matches;
  const hasGsap = () => !!(window.gsap && window.ScrollTrigger);
  const debounce = (fn, ms) => { let t; return () => { clearTimeout(t); t = setTimeout(fn, ms); }; };
  const refreshScroll = debounce(() => { if (hasGsap()) ScrollTrigger.refresh(); }, 220);
  const smoothBehavior = reduce ? 'auto' : 'smooth';

  let M = null; // Motion module, once loaded
  const motionReady = reduce
    ? Promise.resolve(null)
    : import(LIBS.motion).then(m => { M = m; root.classList.add('motion-ready'); return m; }).catch(() => null);

  /* ---------------------------------------------------------
     3. Static wiring: links, year
     --------------------------------------------------------- */
  function initLinks() {
    const wa = 'https://wa.me/' + SITE.whatsapp + '?text=' + encodeURIComponent('Hello Sophia Digital Hub, I would like to know more.');
    $$('[data-wa]').forEach(a => { a.href = wa; });
    const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
  }

  /* ---------------------------------------------------------
     4. Header, progress bar, mobile menu
     --------------------------------------------------------- */
  function initChrome() {
    const header = $('#header'), bar = $('#progress');
    let queued = false;
    const update = () => {
      queued = false;
      header.classList.toggle('is-scrolled', scrollY > 30);
      const max = root.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? clamp(scrollY / max) : 0).toFixed(4) + ')';
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update);
    update();
  }

  function initMenu() {
    const toggle = $('#menu-toggle'), menu = $('#menu'), close = $('#menu-close');
    if (!toggle || !menu) return;
    let open = false;

    function set(next, restoreFocus) {
      if (next === open) return;
      open = next;
      toggle.setAttribute('aria-expanded', String(next));
      root.classList.toggle('menu-open', next);
      if (next) {
        menu.hidden = false;
        if (M && !reduce) {
          M.animate(menu, { opacity: [0, 1] }, { duration: FX.dur.fast });
          M.animate($$('a', menu), { opacity: [0, 1], y: [FX.rise, 0] }, { duration: FX.dur.base, delay: M.stagger(0.05, { startDelay: 0.08 }), ease: FX.ease });
        }
        close.focus();
      } else {
        const done = () => { menu.hidden = true; if (restoreFocus) toggle.focus(); };
        if (M && !reduce) { const a = M.animate(menu, { opacity: [1, 0] }, { duration: FX.dur.fast }); (a.finished || a).then(done); } else done();
      }
    }

    toggle.addEventListener('click', () => set(true));
    close.addEventListener('click', () => set(false, true));
    $$('a', menu).forEach(a => a.addEventListener('click', () => set(false, false)));
    addEventListener('keydown', e => {
      if (!open) return;
      if (e.key === 'Escape') set(false, true);
      if (e.key === 'Tab') { // keep focus inside the open menu
        const f = [close].concat($$('a', menu)), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    matchMedia('(min-width: 800px)').addEventListener('change', e => { if (e.matches) set(false, false); });
  }

  /* ---------------------------------------------------------
     5. Hero: calm mount + parallax
        Headline, lead and CTAs are never hidden: they only settle 10px.
        Only decorative pieces fade in.
     --------------------------------------------------------- */
  function initHeroMount() {
    if (reduce) return;
    const primary = $$('[data-hero="main"]'), soft = $$('[data-hero="soft"]'), visual = $('[data-hero="visual"]');
    const fadeIn = soft.concat(visual ? [visual] : []);
    fadeIn.forEach(el => { el.style.opacity = '0'; });
    let played = false;
    const play = () => {
      if (played) return; played = true;
      if (!M) { fadeIn.forEach(el => { el.style.opacity = ''; }); return; }
      M.animate(primary, { y: [10, 0] }, { duration: FX.dur.slow, delay: M.stagger(0.08), ease: FX.ease });
      M.animate(soft, { opacity: [0, 1] }, { duration: FX.dur.base, delay: M.stagger(0.12), ease: FX.ease });
      if (visual) M.animate(visual, { opacity: [0, 1], scale: [0.965, 1] }, { duration: 1.1, ease: FX.ease });
    };
    motionReady.then(play);
    setTimeout(play, 900); // never leave decorative layers hidden if Motion is slow
  }

  function initHeroScroll() {
    const hero = $('#hero'); if (!hero || reduce || !hasGsap()) return;
    gsap.matchMedia().add('(min-width: 900px)', () => {
      const trigger = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to('#hero-circle', { yPercent: -8, ease: 'none', scrollTrigger: trigger });
      gsap.to('#hero-founder', { yPercent: -12, ease: 'none', scrollTrigger: trigger });
      if (!hoverCapable) return;
      const layers = $$('[data-depth]', hero).map(el => ({
        d: parseFloat(el.dataset.depth),
        x: gsap.quickTo(el, 'x', { duration: 0.9, ease: FX.gsapEase }),
        y: gsap.quickTo(el, 'y', { duration: 0.9, ease: FX.gsapEase })
      }));
      const move = e => {
        const r = hero.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
        layers.forEach(l => { l.x(nx * l.d); l.y(ny * l.d * 0.6); });
      };
      hero.addEventListener('pointermove', move);
      return () => hero.removeEventListener('pointermove', move);
    });
  }

  /* ---------------------------------------------------------
     6. Scroll reveals
        - [data-reveal]  single blocks    -> Motion inView (once, amount "some")
        - [data-stagger] grouped children -> GSAP ScrollTrigger.batch (once)
     --------------------------------------------------------- */
  function initReveals() {
    if (reduce) return;
    motionReady.then(m => {
      if (!m) return;
      $$('[data-reveal]').forEach(el => {
        el.style.opacity = '0';
        m.inView(el, () => {
          m.animate(el, { opacity: [0, 1], y: [FX.rise, 0] }, { duration: FX.dur.base, ease: FX.ease });
        }, { amount: 'some', margin: '0px 0px -4% 0px' });
      });
    });
  }

  function initStagger() {
    if (reduce || !hasGsap()) return;
    $$('[data-stagger]').forEach(group => {
      const items = Array.from(group.children);
      gsap.set(items, { opacity: 0, y: FX.rise + 4 });
      ScrollTrigger.batch(items, {
        start: 'top 96%', once: true, interval: 0.1, batchMax: 8,
        onEnter: batch => gsap.to(batch, { opacity: 1, y: 0, duration: FX.dur.base + 0.1, ease: FX.gsapEase, stagger: FX.stagger, overwrite: true })
      });
    });
  }

  /* ---------------------------------------------------------
     7. Statement (scrubbed word reveal) + counters
     --------------------------------------------------------- */
  function initStatement() {
    const p = $('#statement'); if (!p || reduce || !hasGsap()) return;
    const words = p.textContent.trim().split(/\s+/);
    p.textContent = '';
    const spans = words.map(w => { const s = document.createElement('span'); s.className = 'word'; s.textContent = w + ' '; p.appendChild(s); return s; });
    gsap.set(spans, { opacity: 0.16 });
    gsap.to(spans, { opacity: 1, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 52%', scrub: 0.4 } });
  }

  function initCounters() {
    if (reduce || !hasGsap()) return;
    $$('[data-count]').forEach(el => {
      const end = parseFloat(el.dataset.count), state = { v: 0 };
      el.textContent = '0';
      ScrollTrigger.create({
        trigger: el, start: 'top 94%', once: true,
        onEnter: () => gsap.to(state, { v: end, duration: 1.5, ease: 'power2.out', onUpdate: () => { el.textContent = fmt(Math.round(state.v)); } })
      });
    });
  }

  /* ---------------------------------------------------------
     8. Work showcase: pinned horizontal story (desktop) /
        native snap scroller (mobile, reduced motion, no GSAP)
     --------------------------------------------------------- */
  function initWork() {
    const section = $('#work'), pin = $('#work-pin'), vp = $('#work-viewport'), track = $('#work-track');
    if (!section || !vp || !track) return;
    const cards = $$('.card', track), total = cards.length;
    const fill = $('#work-fill'), count = $('#work-count'), prev = $('#work-prev'), next = $('#work-next');
    const pad = n => String(n).padStart(2, '0');
    let shown = -1, pinned = false, st = null;

    function paint(p) {
      p = clamp(p);
      fill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      const i = Math.round(p * (total - 1));
      if (i !== shown) { shown = i; count.textContent = pad(i + 1) + ' / ' + pad(total); }
      prev.disabled = p <= 0.01; next.disabled = p >= 0.99;
    }
    const nativeProgress = () => { const max = vp.scrollWidth - vp.clientWidth; paint(max > 0 ? vp.scrollLeft / max : 0); };
    vp.addEventListener('scroll', () => { if (pinned) { vp.scrollLeft = 0; return; } nativeProgress(); }, { passive: true });
    const step = dir => vp.scrollBy({ left: dir * (cards[0].offsetWidth + 16), behavior: smoothBehavior });
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    nativeProgress();
    addEventListener('resize', () => { if (!pinned) nativeProgress(); });

    if (reduce || !hasGsap()) return;
    gsap.matchMedia().add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      pinned = true;
      section.classList.add('work--pinned');
      vp.removeAttribute('tabindex'); vp.scrollLeft = 0;
      const dist = () => Math.max(0, vp.scrollWidth - vp.clientWidth);
      const tween = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: {
          trigger: pin, start: 'top top', end: () => '+=' + Math.max(dist(), 1),
          pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: s => paint(s.progress), onRefresh: s => paint(s.progress)
        }
      });
      st = tween.scrollTrigger;
      // Keyboard: focusing an off-screen card scrolls the page to that card
      const onFocus = e => {
        const card = e.target.closest('.card'); if (!card || !st) return;
        const x = clamp(card.offsetLeft - parseFloat(getComputedStyle(vp).paddingLeft), 0, dist());
        scrollTo({ top: st.start + (dist() ? x / dist() : 0) * (st.end - st.start), behavior: 'auto' });
        vp.scrollLeft = 0;
      };
      track.addEventListener('focusin', onFocus);
      return () => {
        pinned = false; st = null;
        track.removeEventListener('focusin', onFocus);
        section.classList.remove('work--pinned');
        vp.setAttribute('tabindex', '0');
        gsap.set(track, { clearProps: 'transform' });
        nativeProgress();
      };
    });
  }

  /* Project detail dialog */
  const SERVICE_BY_CATEGORY = [['web', 'Website'], ['seo', 'SEO, AEO & GEO'], ['shopify', 'Shopify store'], ['ai', 'AI Automation'], ['erp', 'Custom ERP system']];
  function initDialog() {
    const dlg = $('#project-dialog'); if (!dlg) return;
    const f = { badge: $('#pd-badge'), cat: $('#pd-cat'), title: $('#pd-title'), body: $('#pd-body') };
    let current = null;
    const close = () => { if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open'); };
    document.addEventListener('click', e => {
      const btn = e.target.closest('.card__more'); if (!btn) return;
      const card = btn.closest('.card'), badge = $('.badge', card);
      f.badge.textContent = badge.textContent; f.badge.className = badge.className;
      f.cat.textContent = $('.card__cat', card).textContent;
      f.title.textContent = $('h3', card).textContent;
      f.body.innerHTML = $('.card__detail', card).innerHTML; // static, trusted markup from this page
      current = { cat: f.cat.textContent.toLowerCase(), title: f.title.textContent };
      if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    });
    $('#pd-close').addEventListener('click', close);
    dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
    $('#pd-cta').addEventListener('click', () => {
      const hit = current && SERVICE_BY_CATEGORY.find(([k]) => current.cat.indexOf(k) === 0);
      prefillForm({ service: hit ? hit[1] : '', message: current ? 'I would like to discuss a project like: ' + current.title + '.' : '' });
      close();
    });
  }

  /* ---------------------------------------------------------
     9. Services accordion + FAQ
     --------------------------------------------------------- */
  function initServices() {
    $$('.svc__head').forEach(btn => btn.addEventListener('click', () => {
      const wasOpen = btn.getAttribute('aria-expanded') === 'true';
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      btn.setAttribute('aria-expanded', String(!wasOpen));
      panel.hidden = wasOpen;
      if (!wasOpen && M && !reduce) M.animate(panel, { opacity: [0, 1], y: [-8, 0] }, { duration: FX.dur.base - 0.2, ease: FX.ease });
      refreshScroll();
    }));
  }

  function initFaq() {
    $$('.faq details').forEach(d => d.addEventListener('toggle', () => {
      if (d.open && M && !reduce) M.animate($('p', d), { opacity: [0, 1], y: [-8, 0] }, { duration: FX.dur.base - 0.2, ease: FX.ease });
      refreshScroll();
    }));
  }

  /* ---------------------------------------------------------
     10. Stack: tactile bubble cluster (bounded physics)
     --------------------------------------------------------- */
  function initStack() {
    const field = $('#stack-field'), list = $('#stack-list'); if (!field) return;
    const small = innerWidth < 800;
    const set = TOOLS.filter(t => !small || t[3]);
    set.forEach(t => { const li = document.createElement('li'); li.textContent = t[0]; list.appendChild(li); });

    const bodies = set.map(([name, k, variant]) => {
      const el = document.createElement('div');
      el.className = 'bubble bubble--' + variant; el.textContent = name; el.setAttribute('aria-hidden', 'true');
      const longest = Math.max.apply(null, name.split(' ').map(w => w.length));
      const r = Math.round(Math.max((small ? 30 : 44) * k, (small ? 3.2 : 3.6) * longest + (small ? 9 : 11)));
      el.style.width = el.style.height = r * 2 + 'px';
      field.appendChild(el);
      return { el, r, x: 0, y: 0, vx: 0, vy: 0, drag: false };
    });
    if (reduce) { field.classList.add('is-static'); return; }

    let W = 0, H = 0, running = false, raf = 0, last = 0, calm = 0, visible = false;
    const place = b => { b.el.style.transform = 'translate3d(' + (b.x - b.r).toFixed(1) + 'px,' + (b.y - b.r).toFixed(1) + 'px,0)'; };
    const measure = () => { W = field.clientWidth; H = field.clientHeight; };
    const spawn = () => {
      measure();
      bodies.forEach((b, i) => { b.x = b.r + Math.random() * Math.max(1, W - 2 * b.r); b.y = -b.r - i * 56; b.vx = (Math.random() - 0.5) * 2; b.vy = 0; place(b); });
    };
    const wake = () => { calm = 0; if (!running && visible) { running = true; last = performance.now(); raf = requestAnimationFrame(tick); } };

    function tick(t) {
      const dt = Math.min(2, (t - last) / 16.667 || 1); last = t;
      let fastest = 0;
      for (const b of bodies) {
        if (!b.drag) {
          b.vy += 0.42 * dt;
          const damp = Math.pow(0.995, dt); b.vx *= damp; b.vy *= damp;
          b.x += b.vx * dt; b.y += b.vy * dt;
        }
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.7; }
        if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * 0.7; }
        if (b.y > H - b.r) { b.y = H - b.r; b.vy = -Math.abs(b.vy) * 0.5; if (Math.abs(b.vy) < 1.2) b.vy = 0; b.vx *= Math.pow(0.97, dt); }
      }
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i], c = bodies[j], dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 0.01, m = a.r + c.r;
          if (d >= m) continue;
          const nx = dx / d, ny = dy / d, o = (m - d) / 2;
          if (!a.drag) { a.x -= nx * o; a.y -= ny * o; }
          if (!c.drag) { c.x += nx * o; c.y += ny * o; }
          const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
          if (rv < 0) { const imp = -rv * 0.85; if (!a.drag) { a.vx -= nx * imp; a.vy -= ny * imp; } if (!c.drag) { c.vx += nx * imp; c.vy += ny * imp; } }
        }
      }
      for (const b of bodies) { place(b); fastest = Math.max(fastest, Math.abs(b.vx) + Math.abs(b.vy)); }
      calm = fastest < 0.7 && !bodies.some(b => b.drag) ? calm + 1 : 0;
      if (calm > 90 || !visible) { running = false; return; } // sleep when everything has settled
      raf = requestAnimationFrame(tick);
    }

    bodies.forEach(b => {
      let lx = 0, ly = 0;
      b.el.addEventListener('pointerdown', e => {
        b.drag = true; b.el.setPointerCapture(e.pointerId);
        const r = field.getBoundingClientRect(); lx = e.clientX - r.left; ly = e.clientY - r.top; b.vx = b.vy = 0; wake();
      });
      b.el.addEventListener('pointermove', e => {
        if (!b.drag) return;
        const r = field.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        b.vx = (x - lx) * 0.6; b.vy = (y - ly) * 0.6;
        b.x = clamp(x, b.r, W - b.r); b.y = clamp(y, b.r, H - b.r); lx = x; ly = y; wake();
      });
      const release = () => {
        if (!b.drag) return; b.drag = false;
        if (Math.abs(b.vx) + Math.abs(b.vy) < 2) { b.vy = -9; b.vx = (Math.random() - 0.5) * 6; } // tap = gentle hop
        b.vx = clamp(b.vx, -22, 22); b.vy = clamp(b.vy, -22, 22); wake();
      };
      b.el.addEventListener('pointerup', release); b.el.addEventListener('pointercancel', release);
    });

    spawn();
    new IntersectionObserver(es => es.forEach(e => {
      visible = e.isIntersecting;
      if (visible) { if (!W) measure(); wake(); } else { cancelAnimationFrame(raf); running = false; }
    }), { threshold: 0.05 }).observe(field);
    addEventListener('resize', debounce(() => { measure(); bodies.forEach(b => { b.x = clamp(b.x, b.r, W - b.r); b.y = Math.min(b.y, H - b.r); }); wake(); }, 150));
  }

  /* ---------------------------------------------------------
     11. Process line + timeline bars
     --------------------------------------------------------- */
  function initProcess() {
    const steps = $('#steps');
    if (steps && !reduce && hasGsap()) {
      gsap.set(steps, { '--fill': 0 });
      gsap.to(steps, { '--fill': 1, ease: 'none', scrollTrigger: { trigger: steps, start: 'top 70%', end: 'bottom 60%', scrub: true } });
    }
    const tl = $('#timeline');
    if (tl && !reduce && 'IntersectionObserver' in window) {
      tl.classList.add('is-armed');
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return;
        tl.classList.remove('is-armed'); tl.classList.add('is-in'); io.disconnect();
      }), { threshold: 0.2 });
      io.observe(tl);
    }
  }

  /* ---------------------------------------------------------
     12. Investment planner
     --------------------------------------------------------- */
  function initPlanner() {
    const planBox = $('#plan-choice'), termBox = $('#term-choice'); if (!planBox) return;
    const label = $('#out-label'), big = $('#out-big'), sub = $('#out-sub'), list = $('#out-list'), live = $('#out-live');
    let pi = 1, ti = 0, shown = 0;

    const num = document.createElement('span'); const tot = document.createElement('small'); tot.textContent = ' total';
    big.append(num, tot);

    const radio = (box, name, i, checked, onChange) => {
      const input = document.createElement('input');
      input.type = 'radio'; input.name = name; input.id = name + '-' + i; input.checked = checked;
      input.addEventListener('change', () => onChange(i));
      box.appendChild(input);
      return input;
    };

    PLANS.forEach((p, i) => {
      radio(planBox, 'plan', i, i === pi, v => { pi = v; draw(); });
      const l = document.createElement('label'); l.className = 'opt'; l.htmlFor = 'plan-' + i;
      const left = document.createElement('span');
      if (p.recommended) { const t = document.createElement('span'); t.className = 'tagline'; t.textContent = 'Recommended'; left.appendChild(t); }
      left.appendChild(document.createTextNode(p.name));
      const s = document.createElement('small'); s.textContent = 'per month'; left.appendChild(s);
      const b = document.createElement('b'); b.textContent = 'AED ' + fmt(p.price);
      l.append(left, b); planBox.appendChild(l);
    });
    TERMS.forEach((m, i) => {
      radio(termBox, 'term', i, i === ti, v => { ti = v; draw(); });
      const l = document.createElement('label'); l.className = 'term'; l.htmlFor = 'term-' + i; l.textContent = m + ' months';
      termBox.appendChild(l);
    });

    function setNumber(to) {
      const write = v => { num.textContent = 'AED ' + fmt(Math.round(v)); };
      if (reduce || !hasGsap()) { write(to); shown = to; return; }
      const o = { v: shown }; shown = to;
      gsap.to(o, { v: to, duration: 0.8, ease: 'power3.out', overwrite: true, onUpdate: () => write(o.v) });
    }
    function draw() {
      const p = PLANS[pi], m = TERMS[ti], total = p.price * m;
      label.textContent = p.name + ' · ' + m + '-month investment';
      sub.textContent = 'AED ' + fmt(p.price) + ' per month × ' + m + ' months. Cancel after the first 3 months with 30 days\' notice.';
      list.textContent = '';
      p.points.forEach(t => { const li = document.createElement('li'); li.textContent = t; list.appendChild(li); });
      setNumber(total);
      live.textContent = p.name + ', ' + m + ' months: AED ' + fmt(total) + ' total.';
      if (M && !reduce) M.animate(list.children, { opacity: [0, 1], y: [8, 0] }, { duration: FX.dur.base - 0.2, delay: M.stagger(0.04), ease: FX.ease });
    }
    draw();

    $('#plan-cta').addEventListener('click', () => {
      const p = PLANS[pi], m = TERMS[ti];
      prefillForm({ service: 'Marketing', message: 'I am interested in the ' + p.name + ' plan on a ' + m + '-month term (AED ' + fmt(p.price * m) + ' total).' });
      $('#contact').scrollIntoView({ behavior: smoothBehavior });
    });
  }

  /* ---------------------------------------------------------
     13. Founder tilt (desktop only)
     --------------------------------------------------------- */
  function initFounder() {
    const arch = $('#founder-arch'); if (!arch || reduce || !hoverCapable || !hasGsap()) return;
    const frame = $('.founder__frame', arch);
    gsap.set(frame, { transformPerspective: 1000 });
    const ry = gsap.quickTo(frame, 'rotationY', { duration: 0.6, ease: FX.gsapEase });
    const rx = gsap.quickTo(frame, 'rotationX', { duration: 0.6, ease: FX.gsapEase });
    arch.addEventListener('pointermove', e => { const r = arch.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 12); rx(-((e.clientY - r.top) / r.height - 0.5) * 9); });
    arch.addEventListener('pointerleave', () => { ry(0); rx(0); });
  }

  /* ---------------------------------------------------------
     14. Tactile hover / tap feedback (Motion)
     --------------------------------------------------------- */
  function initTactile(m) {
    const targets = '.btn, .opt, .term, .card, .icon-btn, .wa-fab';
    m.hover(targets, el => {
      m.animate(el, { y: el.classList.contains('card') ? -6 : -2 }, { duration: FX.dur.fast, ease: FX.ease });
      return () => m.animate(el, { y: 0 }, { duration: FX.dur.base / 2, ease: FX.ease });
    });
    m.press(targets, el => {
      m.animate(el, { scale: 0.97 }, { duration: 0.12 });
      return () => m.animate(el, { scale: 1 }, { duration: FX.dur.base / 2, ease: FX.ease });
    });
  }

  /* ---------------------------------------------------------
     15. Contact form (Web3Forms when configured, WhatsApp fallback)
     --------------------------------------------------------- */
  const form = $('#lead');
  function prefillForm(opts) {
    if (!form) return;
    $('#form-result').hidden = true; $('#form-wrap').hidden = false;
    if (opts.service) {
      const sel = form.elements.service;
      if (Array.from(sel.options).some(o => o.value === opts.service)) sel.value = opts.service;
    }
    if (opts.message) form.elements.message.value = opts.message;
  }

  function initForm() {
    if (!form) return;
    const t0 = Date.now(), sendBtn = $('#form-send'), errEl = $('#form-error');
    const refNo = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return 'SDH-' + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + '-' + Math.random().toString(36).slice(2, 6).toUpperCase(); };
    const wa = text => 'https://wa.me/' + SITE.whatsapp + '?text=' + encodeURIComponent(text);

    function showResult(ok, ref, fallbackText) {
      $('#form-wrap').hidden = true; $('#form-result').hidden = false;
      if (ok) {
        $('#result-title').textContent = 'Request received.';
        $('#result-text').textContent = 'Thank you. We will contact you within 1 business day.';
        $('#result-ref').textContent = ref; $('#result-ref-row').hidden = false;
        $('#result-wa').textContent = 'Chat on WhatsApp';
        $('#result-wa').href = wa('Hello Sophia Digital Hub, I just submitted request ' + ref + '.');
      } else {
        $('#result-title').textContent = 'Let\'s continue on WhatsApp.';
        $('#result-text').textContent = 'Your details are already written. Just press Send in WhatsApp and we will reply within one business day.';
        $('#result-ref-row').hidden = true;
        $('#result-wa').textContent = 'Send on WhatsApp';
        $('#result-wa').href = wa(fallbackText);
      }
      if (M && !reduce) M.animate($('#form-result'), { opacity: [0, 1], y: [12, 0] }, { duration: FX.dur.base, ease: FX.ease });
      $('#form-result').scrollIntoView({ behavior: smoothBehavior, block: 'center' });
    }

    $('#result-again').addEventListener('click', () => { $('#form-result').hidden = true; $('#form-wrap').hidden = false; form.reset(); });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(form), g = k => String(fd.get(k) || '').trim();
      errEl.hidden = true;
      const contact = g('contact');
      const isMail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact), isPhone = /^[0-9+ ()\-]{7,20}$/.test(contact);
      if (!g('name') || !(isMail || isPhone) || !g('service')) {
        errEl.textContent = 'Please enter your name, a valid email or WhatsApp number, and the service you need.'; errEl.hidden = false; return;
      }
      const ref = refNo();
      if (g('bot-field') || Date.now() - t0 < 1500) { showResult(true, ref); return; } // bots get a silent success
      const lines = ['Name: ' + g('name'), g('company') && 'Company: ' + g('company'), 'Contact: ' + contact, 'Service: ' + g('service'), g('message') && 'Message: ' + g('message')].filter(Boolean);
      const original = sendBtn.textContent; sendBtn.disabled = true; sendBtn.textContent = 'Sending...';
      try {
        if (!SITE.formKey) throw new Error('form key not configured');
        const body = { access_key: SITE.formKey, subject: 'New enquiry ' + ref, from_name: 'Sophia Digital Hub Website', botcheck: '', reference: ref, name: g('name'), message: lines.join('\n') };
        if (isMail) body.email = contact;
        const res = await fetch(SITE.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success === false) throw new Error('send failed');
        showResult(true, ref); form.reset();
      } catch (err) {
        showResult(false, ref, 'New enquiry (website)\n' + lines.join('\n'));
      } finally {
        sendBtn.disabled = false; sendBtn.textContent = original;
      }
    });
  }

  /* ---------------------------------------------------------
     16. Optional 3D logo coin (desktop, motion allowed, idle load)
         If anything fails, the flat logo simply stays.
     --------------------------------------------------------- */
  function initCoin() {
    const box = $('#coin'), canvas = $('#coin-canvas');
    if (!box || !canvas || reduce || !matchMedia('(min-width: 900px)').matches) return;

    const start = () => {
      try {
        if (typeof THREE === 'undefined') return;
        const img = $('img', box);
        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setClearColor(0x000000, 0);
        const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50); camera.position.set(0, 0, 6.2);
        scene.add(new THREE.AmbientLight(0xffffff, 0.75));
        const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(3, 4, 5); scene.add(key);
        const fillLight = new THREE.PointLight(0x6cc7f0, 1.2, 20); fillLight.position.set(-4, -2, 3); scene.add(fillLight);
        const tex = new THREE.Texture(img); if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
        const ready = () => { tex.needsUpdate = true; };
        if (img.complete) ready(); else img.addEventListener('load', ready);
        const face = new THREE.MeshPhongMaterial({ map: tex, color: 0xffffff, shininess: 70, specular: 0x445566 });
        const rim = new THREE.MeshPhongMaterial({ color: 0xcfd8e3, shininess: 120, specular: 0xffffff });
        const coin = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.22, 72, 1), [rim, face, face]);
        coin.rotation.x = Math.PI / 2;
        const group = new THREE.Group(); group.add(coin); scene.add(group);
        const resize = () => { const w = box.clientWidth || 120; renderer.setSize(w, w, false); };
        resize(); addEventListener('resize', resize);

        let px = 0, py = 0, tx = 0, ty = 0, visible = true, running = false, sy = scrollY;
        const t0 = performance.now();
        addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });
        const frame = () => {
          const t = (performance.now() - t0) / 1000;
          sy += (scrollY - sy) * 0.1; px += (tx - px) * 0.06; py += (ty - py) * 0.06;
          group.rotation.y = t * 0.7 + sy * 0.004 + px * 0.5;
          group.rotation.x = py * 0.35 + Math.sin(t * 0.8) * 0.08;
          renderer.render(scene, camera);
        };
        const loop = () => {
          if (running) return; running = true;
          (function f() {
            if (!visible) { running = false; return; }
            try { frame(); } catch (err) { running = false; box.classList.remove('is-3d'); return; }
            requestAnimationFrame(f);
          })();
        };
        new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) loop(); }).observe(box);
        frame(); box.classList.add('is-3d'); loop();
      } catch (err) { box.classList.remove('is-3d'); }
    };

    const load = () => {
      const s = document.createElement('script'); s.src = LIBS.three; s.onload = start; s.onerror = () => {};
      document.head.appendChild(s);
    };
    const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 3000 }) : setTimeout(load, 1500));
    if (document.readyState === 'complete') idle(); else addEventListener('load', idle);
  }

  /* ---------------------------------------------------------
     17. Boot
     --------------------------------------------------------- */
  function init() {
    initLinks(); initChrome(); initMenu();
    initServices(); initFaq(); initDialog(); initForm(); initPlanner(); initStack(); initProcess(); initFounder();
    initHeroMount(); initReveals();

    if (hasGsap() && !reduce) {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });
    }
    // Each scroll effect is isolated so one failure can never hide content
    [initHeroScroll, initStatement, initCounters, initWork, initStagger].forEach(fn => { try { fn(); } catch (err) { if (window.console) console.warn('[sdh] ' + fn.name + ' skipped:', err); } });
    if (!hasGsap() || reduce) { try { initWork(); } catch (err) { /* native scroller only */ } }

    motionReady.then(m => { if (m) { try { initTactile(m); } catch (err) { /* optional */ } } });
    initCoin();

    addEventListener('load', () => { if (hasGsap()) ScrollTrigger.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshScroll);
  }

  init();
})();
