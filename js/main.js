/* ==========================================================
   Sophia Digital Hub — main.js (cinematic edition)
   Zero external libraries: no CDN can fail, nothing to install.
   Motion rules (same discipline as the motion-web-craft skill):
   - transform + opacity only
   - one rAF loop for every scroll-linked scene
   - hero copy visible immediately, reveals use once-only observers
   - prefers-reduced-motion gets calm, static end states
   ========================================================== */
(function () {
  'use strict';

  /* ---------- 1. Config (edit here) ---------- */
  const SITE = {
    whatsapp: '971562245026',
    email: 'sophiadigitalhq@gmail.com',
    // Enquiries are emailed through Web3Forms (free). Create an access key at web3forms.com
    // with the email above and paste it here. The key is public by design.
    // While empty, visitors are offered a pre-filled WhatsApp message instead.
    formKey: '',
    formEndpoint: 'https://api.web3forms.com/submit'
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

  const CONCEPTS = {
    aeo: { cat: 'SEO · AEO · GEO', title: 'Visibility in Google and AI answers',
      body: '<p>A concept showing how we approach search today: local SEO for Google and Maps, AEO so assistants can answer with your business, and GEO so generative engines can cite you. No agency controls AI answers, so we focus on being accurate, consistent and machine-readable.</p><ul class="tags"><li>Local SEO</li><li>Schema markup</li><li>FAQ architecture</li><li>Consistent business data</li><li>Monthly reporting</li></ul><p class="note">Concept only. We do not promise rankings or AI mentions.</p>', service: 'SEO, AEO & GEO' },
    shop: { cat: 'Shopify', title: 'A UAE-ready online store',
      body: '<p>A turnkey Shopify store concept: your theme, your logo and colours, UAE payment gateways, shipping zones and VAT settings, plus a WhatsApp chat button. Launched in 7 to 10 business days once we have your products and photos.</p><ul class="tags"><li>Up to 50 products</li><li>Payments, shipping &amp; VAT</li><li>Policy pages</li><li>Analytics</li><li>WhatsApp chat</li></ul><p class="note">Concept only. Not a live client store.</p>', service: 'Shopify store' },
    ai: { cat: 'AI Automation', title: 'Every enquiry answered instantly',
      body: '<p>A concept workflow where an enquiry arrives, gets an instant helpful reply, is qualified, lands in your CRM and is followed up automatically, so nothing waits until tomorrow.</p><ul class="tags"><li>AI customer replies</li><li>Lead capture</li><li>CRM integration</li><li>WhatsApp &amp; email follow-ups</li></ul><p class="note">Concept only. Conversation shown is an example.</p>', service: 'AI Automation' }
  };

  /* ---------- 2. Helpers ---------- */
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const fmt = n => n.toLocaleString('en-US');
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hoverCapable = matchMedia('(hover: hover)').matches;
  const debounce = (fn, ms) => { let t; return () => { clearTimeout(t); t = setTimeout(fn, ms); }; };
  const smoothBehavior = reduce ? 'auto' : 'smooth';
  const vh = () => window.innerHeight;

  /* Scroll scenes: one listener, one rAF */
  const scenes = [];
  let ticking = false;
  const run = () => { ticking = false; scenes.forEach(fn => fn(window.scrollY)); };
  const requestRun = () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } };
  addEventListener('scroll', requestRun, { passive: true });
  addEventListener('resize', requestRun);

  /* Pointer state shared by hero scenes */
  const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener('pointermove', e => { ptr.x = (e.clientX / innerWidth - .5) * 2; ptr.y = (e.clientY / innerHeight - .5) * 2; }, { passive: true });

  /* ---------- 3. Static wiring ---------- */
  function initLinks() {
    const wa = 'https://wa.me/' + SITE.whatsapp + '?text=' + encodeURIComponent('Hello Sophia Digital Hub, I would like to know more.');
    $$('[data-wa]').forEach(a => { a.href = wa; });
    const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
  }

  function initChrome() {
    const header = $('#header'), bar = $('#progress');
    scenes.push(y => {
      header.classList.toggle('is-solid', y > 24);
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? clamp(y / h) : 0).toFixed(4) + ')';
    });
  }

  function initMenu() {
    const toggle = $('#menu-toggle'), menu = $('#menu'), close = $('#menu-close');
    if (!toggle) return;
    function set(open) {
      menu.hidden = !open; toggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
      (open ? close : toggle).focus();
    }
    toggle.addEventListener('click', () => set(true));
    close.addEventListener('click', () => set(false));
    $$('a', menu).forEach(a => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) set(false); });
  }

  /* ---------- 4. Reveals ---------- */
  function initReveals() {
    $$('[data-stagger]').forEach(g => Array.from(g.children).forEach((c, i) => c.style.setProperty('--i', i)));
    const els = $$('[data-reveal], [data-stagger]');
    if (!('IntersectionObserver' in window)) { document.body.classList.add('reveal-all'); return; }
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(el => io.observe(el));
  }

  /* ---------- 5. Page hue: the surface changes colour per section ---------- */
  const hueOverride = {};
  function initHue() {
    const secs = $$('[data-hue]').filter(s => s.tagName === 'SECTION');
    let cur = -1;
    scenes.push(() => {
      const mid = vh() * 0.5; let hit = null;
      for (const s of secs) { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) { hit = s; break; } }
      if (!hit) return;
      let h = parseFloat(hit.dataset.hue);
      if (hueOverride[hit.id]) h = hueOverride[hit.id]();
      if (h !== cur) { cur = h; root.style.setProperty('--h', h); }
    });
  }

  /* ---------- 6. Hero: particles + 3D laptop ---------- */
  function initHero() {
    const hero = $('#hero'), laptop = $('#hero-laptop'), stage = laptop && laptop.parentElement, canvas = $('#fx');
    if (!hero) return;

    // load sequence
    requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('is-loaded')));

    // crossfade between the two screens in the hero laptop
    const a = $('.shot--a', hero), b = $('.shot--b', hero);
    if (a && b && !reduce) {
      b.style.opacity = 0; a.style.transition = b.style.transition = 'opacity 1.2s ease';
      let on = false; setInterval(() => { on = !on; a.style.opacity = on ? 0 : 1; b.style.opacity = on ? 1 : 0; }, 4200);
    }

    // laptop transform: pointer tilt + scroll
    const copy = $('.hero__copy', hero);
    scenes.push(y => {
      if (!laptop) return;
      const p = clamp(y / (vh() * 0.9));
      laptop.dataset.p = p;
    });
    function laptopLoop(t) {
      requestAnimationFrame(laptopLoop);
      const r = hero.getBoundingClientRect(); if (r.bottom < 0) return;
      const p = parseFloat(laptop.dataset.p || 0);
      let px = ptr.x, py = ptr.y;
      if (!hoverCapable) { px = Math.sin(t / 2200) * 0.6; py = Math.cos(t / 2800) * 0.3; }
      ptr.sx = lerp(ptr.sx, px, 0.06); ptr.sy = lerp(ptr.sy, py, 0.06);
      const ry = -24 + ptr.sx * 9 + p * 20, rx = -14 - ptr.sy * 4 + p * 4, ty = -p * 50, tz = p * 60;
      laptop.style.transform = 'translate3d(0,' + ty.toFixed(1) + 'px,' + tz.toFixed(1) + 'px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
      stage.style.setProperty('--mx', ptr.sx.toFixed(3)); stage.style.setProperty('--my', ptr.sy.toFixed(3));
      laptop.style.setProperty('--gx', (clamp((ry + 40) / 80) * 70).toFixed(1));
      if (copy) { copy.style.transform = 'translate3d(0,' + (-p * 90).toFixed(1) + 'px,0)'; copy.style.opacity = (1 - clamp(p * 1.25)).toFixed(3); }
    }
    if (laptop && !reduce) requestAnimationFrame(laptopLoop);
    else if (laptop) laptop.style.transform = 'rotateX(-12deg) rotateY(-14deg)';

    // sparkles
    if (!canvas || reduce) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    let W = 0, H = 0, dpr = 1, vis = true, parts = [], sprite = null, spriteHue = -1;
    const makeSprite = h => {
      const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'hsla(' + h + ',95%,82%,1)'); gr.addColorStop(.25, 'hsla(' + h + ',95%,66%,.55)'); gr.addColorStop(1, 'hsla(' + h + ',95%,60%,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
    };
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = hero.clientWidth; H = hero.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      const n = W < 700 ? 34 : 78;
      parts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 3 + Math.random() * 14, vy: -(0.08 + Math.random() * 0.3), vx: (Math.random() - .5) * 0.12, ph: Math.random() * 6.28, sp: 0.4 + Math.random() * 1.2, a: 0.15 + Math.random() * 0.5 }));
    };
    size(); addEventListener('resize', debounce(size, 200));
    new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; })).observe(hero);
    let last = performance.now(), hueCheck = 0;
    (function draw(t) {
      requestAnimationFrame(draw);
      if (!vis) return;
      const dt = Math.min(2, (t - last) / 16.667); last = t;
      if (t - hueCheck > 400) { hueCheck = t; const h = Math.round(parseFloat(getComputedStyle(root).getPropertyValue('--h')) || 205); if (h !== spriteHue) { spriteHue = h; sprite = makeSprite(h); } }
      if (!sprite) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.y += p.vy * dt; p.x += p.vx * dt + ptr.sx * 0.05 * (p.r / 10);
        if (p.y < -p.r * 2) { p.y = H + p.r * 2; p.x = Math.random() * W; }
        if (p.x < -30) p.x = W + 30; if (p.x > W + 30) p.x = -30;
        const tw = 0.5 + 0.5 * Math.sin(t / 1000 * p.sp + p.ph);
        ctx.globalAlpha = p.a * (0.35 + tw * 0.65);
        const s = p.r * 2; ctx.drawImage(sprite, p.x - p.r, p.y - p.r, s, s);
      }
      ctx.globalAlpha = 1;
    })(performance.now());
  }

  /* ---------- 7. Marquee reacts to scroll speed ---------- */
  function initMarquee() {
    const tracks = $$('.marquee__track'); if (!tracks.length) return;
    if (reduce) { tracks.forEach(t => { t.style.transform = 'none'; }); return; }
    const st = tracks.map(track => {
      const o = { track, dir: parseFloat(track.dataset.dir || 1), x: 0, w: 0, vis: true, group: track.firstElementChild };
      new IntersectionObserver(es => es.forEach(e => { o.vis = e.isIntersecting; })).observe(track.parentElement);
      o.measure = () => { o.w = o.group.getBoundingClientRect().width; }; o.measure();
      return o;
    });
    addEventListener('resize', debounce(() => st.forEach(o => o.measure()), 200)); addEventListener('load', () => st.forEach(o => o.measure()));
    let lastY = scrollY, vel = 0;
    (function loop() {
      requestAnimationFrame(loop);
      const y = scrollY; vel = lerp(vel, y - lastY, 0.12); lastY = y;
      const skew = clamp(vel * -0.22, -9, 9);
      st.forEach(o => {
        if (!o.vis) return;
        o.x -= o.dir * (0.7 + Math.abs(vel) * 0.35);
        if (o.w) { if (o.x <= -o.w) o.x += o.w; if (o.x > 0) o.x -= o.w; }
        o.track.style.transform = 'translate3d(' + o.x.toFixed(2) + 'px,0,0) skewX(' + skew.toFixed(2) + 'deg)';
      });
    })();
  }

  /* ---------- 8. Statement: words light up with scroll ---------- */
  function initStatement() {
    const el = $('#statement'); if (!el) return;
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.textContent = '';
    const spans = words.map(w => { const s = document.createElement('span'); s.className = 'w'; s.textContent = w + ' '; s.setAttribute('aria-hidden', 'true'); el.appendChild(s); return s; });
    if (reduce) { spans.forEach(s => s.classList.add('on')); return; }
    scenes.push(() => {
      const r = el.getBoundingClientRect();
      const p = clamp((vh() * 0.82 - r.top) / (r.height + vh() * 0.25));
      const n = Math.round(p * spans.length * 1.05);
      spans.forEach((s, i) => s.classList.toggle('on', i < n));
    });
  }

  /* ---------- 9. Counters ---------- */
  function initCounters() {
    const els = $$('[data-count]'); if (!els.length || reduce || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      const el = e.target, to = +el.dataset.count, t0 = performance.now(), d = 1400;
      (function f(t) { const k = clamp((t - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0);
    }), { threshold: 0.6 });
    els.forEach(el => { el.textContent = '0'; io.observe(el); });
  }

  /* ---------- 10. Pinned device story ---------- */
  function initStory() {
    const sec = $('#work'), laptop = $('#story-laptop'), phone = $('#story-phone');
    if (!sec || !laptop) return;
    const steps = $$('.step', sec), count = $('#story-count'), fill = $('#story-fill');
    const wipe = $('#sh-1'), sh0 = $('#sh-0'), ghost = $('#ghost'), hues = [205, 28, 158];
    if (reduce) { sec.classList.add('is-static'); return; }
    let active = -1, wasLg = innerWidth >= 900;
    hueOverride.work = () => hues[Math.max(0, active)];
    let sx = 0, sy = 0;
    function loop() {
      requestAnimationFrame(loop);
      const r = sec.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh() + 200) return;
      const p = clamp(-r.top / (r.height - vh()));
      const idx = p < 0.3333 ? 0 : p < 0.6666 ? 1 : 2;
      if (idx !== active) {
        active = idx; steps.forEach((s, i) => s.classList.toggle('is-active', i === idx));
        count.textContent = '0' + (idx + 1) + ' / 03';
      }
      fill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      const k0 = clamp(p / 0.3333), k1 = clamp((p - 0.3333) / 0.3333);
      sh0.style.transform = 'translate3d(0,' + (-k0 * 13).toFixed(2) + '%,0) scale(1.16)';
      wipe.style.transform = 'translate3d(0,' + (-k1 * 13).toFixed(2) + '%,0) scale(1.16)';
      if (ghost) ghost.style.transform = 'translate3d(' + (lerp(6, -38, p)).toFixed(1) + '%,-50%,0)';
      const w = ease(clamp((p - 0.26) / 0.14));
      wipe.style.clipPath = 'inset(0 0 ' + ((1 - w) * 100).toFixed(2) + '% 0)';
      const ph = ease(clamp((p - 0.6) / 0.16));
      phone.style.opacity = ph.toFixed(3);
      phone.style.transform = 'translate3d(0,' + ((1 - ph) * 70).toFixed(1) + 'px,' + (90 * ph).toFixed(1) + 'px) rotateY(' + (-14 + 10 * ph).toFixed(1) + 'deg)';
      let px = hoverCapable ? ptr.x : 0, py = hoverCapable ? ptr.y : 0;
      sx = lerp(sx, px, 0.06); sy = lerp(sy, py, 0.06);
      const ry = lerp(-26, 20, ease(p)) + sx * 5, rx = lerp(-15, -8, p) - sy * 3;
      const sc = 1 + Math.sin(p * Math.PI) * 0.05;
      laptop.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
    }
    requestAnimationFrame(loop);
  }

  /* ---------- 11. Numbers: connector lines draw on scroll + arch parallax ---------- */
  function initNumbers() {
    const stage = $('#numbers'), arch = $('#arch'); if (!stage) return;
    if (reduce) { stage.style.setProperty('--lp', 1); return; }
    scenes.push(() => {
      const r = stage.getBoundingClientRect();
      const p = clamp((vh() * 0.8 - r.top) / (r.height * 0.75));
      stage.style.setProperty('--lp', p.toFixed(3));
      if (arch && innerWidth >= 900) arch.style.transform = 'translate3d(0,' + ((0.5 - clamp((vh() - r.top) / (vh() + r.height))) * 70).toFixed(1) + 'px,0)';
    });
  }

  /* ---------- 12. Coverflow + dialog ---------- */
  function initConcepts() {
    const cf = $('#cf'), track = $('#cf-track'); if (!cf) return;
    const cards = $$('.cf__card', track), count = $('#cf-count');
    let idx = 1;
    hueOverride.concepts = () => parseFloat(cards[idx].dataset.hue);

    function layout() {
      const cw = Math.min(420, innerWidth * 0.82), gap = innerWidth < 700 ? cw * 0.62 : cw * 0.78;
      cards.forEach((c, i) => {
        const off = i - idx, ab = Math.abs(off);
        c.style.transform = 'translate3d(' + (off * gap).toFixed(1) + 'px,' + (ab ? 18 : 0) + 'px,' + (-ab * 220) + 'px) rotateY(' + (-off * 36) + 'deg) scale(' + (ab ? 0.92 : 1) + ')';
        c.style.zIndex = 10 - ab; c.style.filter = ab ? 'brightness(.5) saturate(.8)' : 'none';
        c.style.opacity = ab > 1 ? 0 : 1; c.style.pointerEvents = ab ? 'auto' : 'auto';
        if (ab) c.setAttribute('inert', ''); else c.removeAttribute('inert');
        c.setAttribute('aria-hidden', ab ? 'true' : 'false');
      });
      count.textContent = '0' + (idx + 1) + ' / 0' + cards.length;
    }
    const go = n => { idx = clamp(n, 0, cards.length - 1); layout(); };
    layout(); addEventListener('resize', debounce(layout, 150));
    $('#cf-prev').addEventListener('click', () => go(idx - 1));
    $('#cf-next').addEventListener('click', () => go(idx + 1));
    cards.forEach((c, i) => c.addEventListener('click', () => { if (i !== idx && !dragged) go(i); }));
    cf.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(idx - 1); if (e.key === 'ArrowRight') go(idx + 1); });

    let sx = 0, down = false, dragged = false;
    cf.style.touchAction = 'pan-y';
    cf.addEventListener('pointerdown', e => { down = true; dragged = false; sx = e.clientX; });
    cf.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 60) { dragged = true; go(idx + (dx < 0 ? 1 : -1)); sx = e.clientX; } });
    const up = () => { down = false; setTimeout(() => { dragged = false; }, 50); };
    cf.addEventListener('pointerup', up); cf.addEventListener('pointercancel', up); cf.addEventListener('pointerleave', up);

    // dialog
    const dlg = $('#project-dialog'); if (!dlg || typeof dlg.showModal !== 'function') return;
    $$('[data-open]').forEach(btn => btn.addEventListener('click', () => {
      const d = CONCEPTS[btn.dataset.open]; if (!d) return;
      $('#pd-cat').textContent = d.cat; $('#pd-title').textContent = d.title; $('#pd-body').innerHTML = d.body;
      $('#pd-cta').dataset.service = d.service; dlg.showModal();
    }));
    $('#pd-close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    $('#pd-cta').addEventListener('click', e => {
      e.preventDefault(); dlg.close(); prefillForm({ service: e.currentTarget.dataset.service });
      $('#contact').scrollIntoView({ behavior: smoothBehavior });
    });
  }

  /* ---------- 13. Services accordion (hue follows the open row) ---------- */
  function initServices() {
    const list = $('#svc-list'); if (!list) return;
    const items = $$('.svc', list);
    const setOpen = (item, open) => {
      item.classList.toggle('is-open', open);
      $('.svc__head', item).setAttribute('aria-expanded', String(open));
      const panel = $('.svc__panel', item); if (open) panel.removeAttribute('inert'); else panel.setAttribute('inert', '');
    };
    items.forEach(item => {
      item.style.setProperty('--sh', item.dataset.hue);
      setOpen(item, item.classList.contains('is-open'));
      $('.svc__head', item).addEventListener('click', () => {
        const willOpen = !item.classList.contains('is-open');
        items.forEach(o => setOpen(o, false)); setOpen(item, willOpen);
      });
    });
    hueOverride.services = () => { const o = items.find(i => i.classList.contains('is-open')); return o ? parseFloat(o.dataset.hue) : 205; };
  }

  /* ---------- 14. Stack: draggable physics bubbles ---------- */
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
      if (calm > 90 || !visible) { running = false; return; }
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
        if (Math.abs(b.vx) + Math.abs(b.vy) < 2) { b.vy = -9; b.vx = (Math.random() - 0.5) * 6; }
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

  /* ---------- 15. Process line ---------- */
  function initProcess() {
    const ol = $('#steps'); if (!ol) return;
    const lis = $$('li', ol);
    if (reduce) { ol.style.setProperty('--p', 1); lis.forEach(l => l.classList.add('is-on')); return; }
    scenes.push(() => {
      const r = ol.getBoundingClientRect(), line = vh() * 0.62;
      ol.style.setProperty('--p', clamp((line - r.top) / r.height).toFixed(3));
      lis.forEach(l => l.classList.toggle('is-on', l.getBoundingClientRect().top < line));
    });
  }

  /* ---------- 16. Industries: duplicates hidden from assistive tech ---------- */
  function initChips() {
    $$('.chips').forEach(ul => $$('li', ul).forEach((li, i, all) => { if (i >= all.length / 2) li.setAttribute('aria-hidden', 'true'); }));
  }

  /* ---------- 17. Planner ---------- */
  function initPlanner() {
    const planBox = $('#plan-choice'), termBox = $('#term-choice'); if (!planBox) return;
    const label = $('#out-label'), big = $('#out-big'), sub = $('#out-sub'), list = $('#out-list'), live = $('#out-live');
    let pi = 1, ti = 0, shown = 0, raf = 0;
    const num = document.createElement('span'), tot = document.createElement('small'); tot.textContent = ' total';
    big.append(num, tot);

    const radio = (box, name, i, checked, onChange) => {
      const input = document.createElement('input');
      input.type = 'radio'; input.name = name; input.id = name + '-' + i; input.checked = checked;
      input.addEventListener('change', () => onChange(i)); box.appendChild(input);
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
      cancelAnimationFrame(raf);
      if (reduce) { write(to); shown = to; return; }
      const from = shown, t0 = performance.now(); shown = to;
      (function f(t) { const k = clamp((t - t0) / 800); write(lerp(from, to, 1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(f); })(t0);
    }
    function draw() {
      const p = PLANS[pi], m = TERMS[ti], total = p.price * m;
      label.textContent = p.name + ' · ' + m + '-month investment';
      sub.textContent = 'AED ' + fmt(p.price) + ' per month × ' + m + ' months. Cancel after the first 3 months with 30 days\' notice.';
      list.textContent = '';
      p.points.forEach(t => { const li = document.createElement('li'); li.textContent = t; list.appendChild(li); });
      setNumber(total);
      live.textContent = p.name + ', ' + m + ' months: AED ' + fmt(total) + ' total.';
    }
    draw();

    $('#plan-cta').addEventListener('click', () => {
      const p = PLANS[pi], m = TERMS[ti];
      prefillForm({ service: 'Marketing', message: 'I am interested in the ' + p.name + ' plan on a ' + m + '-month term (AED ' + fmt(p.price * m) + ' total).' });
      $('#contact').scrollIntoView({ behavior: smoothBehavior });
    });
  }

  /* ---------- 18. Founder tilt ---------- */
  function initFounder() {
    const arch = $('#founder-arch'); if (!arch || reduce || !hoverCapable) return;
    const frame = $('.founder__frame', arch);
    let tx = 0, ty = 0, cx = 0, cy = 0, hot = false;
    arch.addEventListener('pointermove', e => { const r = arch.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * 14; ty = -((e.clientY - r.top) / r.height - .5) * 10; hot = true; });
    arch.addEventListener('pointerleave', () => { tx = ty = 0; });
    (function loop() {
      requestAnimationFrame(loop);
      cx = lerp(cx, tx, 0.1); cy = lerp(cy, ty, 0.1);
      if (Math.abs(cx - tx) < .01 && Math.abs(cy - ty) < .01 && !hot) return;
      frame.style.transform = 'rotateY(' + cx.toFixed(2) + 'deg) rotateX(' + cy.toFixed(2) + 'deg)';
    })();
  }

  /* ---------- 19. Contact form (Web3Forms when configured, WhatsApp fallback) ---------- */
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
      if (g('bot-field') || Date.now() - t0 < 1500) { showResult(true, ref); return; }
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


  /* ---------- 3D network globe behind the hero laptop ---------- */
  function initGlobe() {
    const c = $('#globe'); if (!c || reduce) return;
    const ctx = c.getContext('2d'); if (!ctx) return;
    const N = innerWidth < 700 ? 70 : 140, pts = [];
    for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996; pts.push([Math.cos(th) * r, y, Math.sin(th) * r]); }
    const pairs = [];
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const dx = pts[i][0] - pts[j][0], dy = pts[i][1] - pts[j][1], dz = pts[i][2] - pts[j][2];
      if (dx * dx + dy * dy + dz * dz < 0.27) pairs.push([i, j]);
    }
    let S = 0, dpr = 1, vis = false, hue = 205, hc = 0;
    const size = () => { dpr = Math.min(devicePixelRatio || 1, 1.5); S = c.clientWidth; c.width = c.height = Math.max(1, Math.round(S * dpr)); };
    size(); addEventListener('resize', debounce(size, 200));
    new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; })).observe(c);
    const proj = new Array(N);
    (function draw(t) {
      requestAnimationFrame(draw);
      if (!vis || !S) return;
      if (t - hc > 500) { hc = t; hue = Math.round(parseFloat(getComputedStyle(root).getPropertyValue('--h')) || 205); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, S, S);
      const ang = t * 0.00014 + scrollY * 0.0011 + ptr.sx * 0.25, tilt = 0.42 + ptr.sy * 0.12;
      const ca = Math.cos(ang), sa = Math.sin(ang), ct = Math.cos(tilt), st = Math.sin(tilt), R = S * 0.34;
      for (let i = 0; i < N; i++) {
        const p = pts[i], x = p[0] * ca + p[2] * sa, z0 = -p[0] * sa + p[2] * ca, y = p[1] * ct - z0 * st, z = p[1] * st + z0 * ct;
        const k = 2.4 / (2.4 - z); proj[i] = [S / 2 + x * R * k, S / 2 + y * R * k, z];
      }
      ctx.lineWidth = 1;
      for (const pr of pairs) {
        const a = proj[pr[0]], b = proj[pr[1]], d = ((a[2] + b[2]) / 2 + 1) / 2;
        ctx.strokeStyle = 'hsla(' + hue + ',90%,68%,' + (0.04 + d * 0.22).toFixed(3) + ')';
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      for (const a of proj) {
        const d = (a[2] + 1) / 2;
        ctx.fillStyle = 'hsla(' + hue + ',95%,' + (60 + d * 22).toFixed(0) + '%,' + (0.15 + d * 0.8).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(a[0], a[1], 0.8 + d * 2.1, 0, 6.2832); ctx.fill();
      }
    })(performance.now());
  }

  /* ---------- Headline word reveal (rise + tilt, staggered) ---------- */
  function initSplit() {
    $$('h2.serif').forEach(h => {
      const label = h.textContent.replace(/\s+/g, ' ').trim(); let i = 0;
      const walk = node => Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(tok => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
            const o = document.createElement('span'); o.className = 'sw'; o.setAttribute('aria-hidden', 'true');
            const inn = document.createElement('span'); inn.className = 'sw__i'; inn.style.setProperty('--wi', i++); inn.textContent = tok;
            o.appendChild(inn); frag.appendChild(o);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
      walk(h); h.setAttribute('aria-label', label); h.setAttribute('data-split', '');
    });
  }

  /* ---------- Cursor spotlight on glass cards + magnetic buttons ---------- */
  function initPointerFx() {
    $$('.audit__card, .timeline, .out, .formbox, .defs div, .terms div, .stages__list li, .panel, .callout, .contact__links a, .contact__static').forEach(el => el.classList.add('spot'));
    if (!hoverCapable) return;
    addEventListener('pointermove', e => {
      const t = e.target.closest && e.target.closest('.spot'); if (!t) return;
      const r = t.getBoundingClientRect(); t.style.setProperty('--sx', (e.clientX - r.left) + 'px'); t.style.setProperty('--sy', (e.clientY - r.top) + 'px');
    }, { passive: true });
    if (reduce) return;
    $$('.btn--primary, .btn--ghost').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = 'translate3d(' + ((e.clientX - r.left - r.width / 2) * 0.2).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.32).toFixed(1) + 'px,0)';
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- 20. Init ---------- */
  function safe(fn) { try { fn(); } catch (e) { console.error(fn.name, e); } }
  function init() {
    [initLinks, initChrome, initMenu, initSplit, initReveals, initHero, initGlobe, initPointerFx, initMarquee, initStatement, initCounters, initStory,
      initNumbers, initConcepts, initServices, initStack, initProcess, initChips, initPlanner, initFounder, initForm, initHue].forEach(safe);
    requestRun();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
