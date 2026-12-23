/* ==========================================================================
   Té de Áloe Vera — comportamiento de la landing
   Regla de oro: todo contenido es visible por defecto; este script solo lo mejora.
   ========================================================================== */

/* Número de WhatsApp (formato internacional sin «+»). Es la ÚNICA fuente: todos los enlaces lo usan. */
const WHATSAPP_NUMERO = "528115243573";

(function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const escritorio = window.matchMedia('(min-width: 900px)');
  const mouse = { x: .5, y: .5 };

  /* anime.js es opcional: se ejecuta cuando carga y nunca bloquea la página */
  function conAnime(fn) {
    const run = () => { if (window.anime) { try { fn(window.anime); } catch (e) { /* sin animación */ } } };
    if (window.anime) run(); else window.addEventListener('load', run, { once: true });
  }

  /* ---------------------------------------------------------------- WhatsApp */
  const waUrl = (msg) => 'https://wa.me/' + WHATSAPP_NUMERO + '?text=' + encodeURIComponent(msg);
  function iniciarWhatsApp() {
    const links = $$('[data-wa]');
    if (!WHATSAPP_NUMERO) {
      // Sin número: se ocultan con elegancia los botones de WhatsApp y el envío del formulario
      $('#wa-flotante')?.classList.add('sin');
      links.forEach((a) => { if (a.id !== 'wa-flotante') a.setAttribute('href', '#pedido'); });
      const btn = $('#btn-pedido'); if (btn) btn.hidden = true;
      const s = $('.sin-wa'); if (s) s.hidden = false;
      return;
    }
    links.forEach((a) => {
      a.href = waUrl(a.dataset.wa);
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  /* ---------------------------------------------------------------- Cargador */
  function iniciarCargador() {
    const c = $('#cargador'), pct = $('#cargador-pct');
    let salio = false;
    function salir() {
      if (salio) return; salio = true;
      if (c) c.classList.add('sale');
      setTimeout(() => root.classList.add('listo'), 380);
      setTimeout(() => { if (c) c.classList.add('fin'); }, 650);
      conAnime(entradaHero);
    }
    if (!c) { root.classList.add('listo'); return; }
    if (reduce) { if (pct) pct.textContent = '100%'; setTimeout(salir, 300); return; }
    const DUR = 1500, t0 = performance.now();
    (function paso(now) {
      const k = clamp((now - t0) / DUR);
      if (pct) pct.textContent = Math.round((1 - Math.pow(1 - k, 2)) * 100) + '%';
      if (k < 1) requestAnimationFrame(paso); else salir();
    })(t0);
    setTimeout(salir, 2300); // respaldo si rAF se pausa (pestaña en segundo plano)
  }

  function entradaHero(anime) {
    $$('.chip').forEach((c) => { c.style.opacity = 0; });
    anime({ targets: '.chip', opacity: [0, 1], scale: [.6, 1], delay: anime.stagger(180, { start: 650 }), duration: 1000, easing: 'easeOutElastic(1, .7)' });
    anime({ targets: '.botella', opacity: [0, 1], duration: 1100, easing: 'easeOutQuad' });
  }

  /* ---------------------------------------------------------------- Revelados */
  const porRevelar = [];
  function iniciarReveal() {
    $$('[data-stagger]').forEach((c) => Array.from(c.children).forEach((h, i) => h.style.setProperty('--i', i)));
    const els = $$('[data-reveal], [data-stagger]');
    els.forEach((e) => porRevelar.push(e));
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('visto'); io.unobserve(en.target); } });
      }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });
      els.forEach((e) => io.observe(e));
    }
    // Respaldo: si el observador falla, nada se queda oculto
    setTimeout(revelarGeometria, 2000);
    setTimeout(revelarGeometria, 3500);
    // Último recurso: a los 8 s todo queda visible
    setTimeout(() => $$('[data-reveal], [data-stagger]').forEach((e) => e.classList.add('visto')), 8000);
  }
  function revelarGeometria() {
    const vh = window.innerHeight;
    $$('[data-reveal]:not(.visto), [data-stagger]:not(.visto)').forEach((e) => {
      const r = e.getBoundingClientRect();
      if (r.top < vh * 0.96 && r.bottom > 0) e.classList.add('visto');
    });
  }

  /* ---------------------------------------------------------------- Partículas (canvas) */
  function particulas(canvas, opts) {
    if (!canvas || reduce) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w = 0, h = 0, dpr = 1, raf = 0, visible = true;
    const movil = window.innerWidth < 768;
    const n = opts.n * (movil ? 0.65 : 1);
    const lento = opts.lento || 1;
    let ps = [];
    function medir() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function nueva(inicial) {
      return {
        x: Math.random() * w, y: inicial ? Math.random() * h : h + 20,
        r: 2 + Math.random() * 8, vy: (0.15 + Math.random() * 0.5) * lento,
        ph: Math.random() * 6.28, amp: 10 + Math.random() * 30, sp: 0.4 + Math.random() * 0.8,
        c: Math.random() < 0.7 ? '123,192,67' : '244,178,74', a: 0.25 + Math.random() * 0.5, tw: Math.random() * 6.28
      };
    }
    function iniciar() { medir(); ps = Array.from({ length: Math.round(n) }, () => nueva(true)); }
    function frame(t) {
      raf = requestAnimationFrame(frame);
      ctx.clearRect(0, 0, w, h);
      const px = mouse.x - 0.5, py = mouse.y - 0.5;
      for (const p of ps) {
        p.y -= p.vy;
        if (p.y < -20) Object.assign(p, nueva(false));
        const x = p.x + Math.sin(t / 1000 * p.sp + p.ph) * p.amp + px * p.r * 6;
        const y = p.y + py * p.r * 4;
        const a = p.a * (0.6 + 0.4 * Math.sin(t / 600 + p.tw));
        ctx.beginPath();
        ctx.arc(x, y, p.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(' + p.c + ',' + (a * 0.35).toFixed(3) + ')';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(' + p.c + ',' + a.toFixed(3) + ')';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x - p.r * 0.3, y - p.r * 0.3, p.r * 0.25, 0, 6.2832);
        ctx.fillStyle = 'rgba(255,255,255,' + (a * 0.8).toFixed(3) + ')';
        ctx.fill();
      }
    }
    iniciar();
    const arrancar = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const parar = () => { cancelAnimationFrame(raf); raf = 0; };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => { visible = es[0].isIntersecting; visible ? arrancar() : parar(); }).observe(canvas);
    } else arrancar();
    window.addEventListener('resize', () => { medir(); }, { passive: true });
  }

  /* ---------------------------------------------------------------- Manifiesto (tinta que se llena) */
  let maniUnidades = [], maniN = -1;
  function iniciarMani() {
    const t = $('#mani-texto');
    if (!t || reduce) return;
    const frag = document.createDocumentFragment();
    Array.from(t.childNodes).forEach((n) => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach((tok) => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) frag.appendChild(document.createTextNode(' '));
          else { const s = document.createElement('span'); s.className = 'w'; s.textContent = tok; frag.appendChild(s); maniUnidades.push(s); }
        });
      } else {
        frag.appendChild(n);
        if (n.classList && (n.classList.contains('pill') || n.classList.contains('clave'))) maniUnidades.push(n);
      }
    });
    t.textContent = '';
    t.appendChild(frag);
    t.closest('.mani').classList.add('mani--js');
  }
  function manifiesto(p) {
    if (!maniUnidades.length) return;
    const n = Math.round(p * (maniUnidades.length + 2));
    if (n === maniN) return;
    maniN = n;
    maniUnidades.forEach((u, i) => u.classList.toggle('on', i < n));
  }

  /* ---------------------------------------------------------------- Handlers de scroll por sección */
  const escenas = $$('.esc'), pasos = $$('.paso'), marcas = $$('.marca-p');
  let procesoIdx = -1;
  function proceso(p) {
    const idx = Math.min(3, Math.floor(p * 4));
    marcas.forEach((m, i) => m.classList.toggle('on', p > i * 0.25 - 0.001 && (i === 0 || p > i * 0.25)));
    if (idx === procesoIdx) return;
    procesoIdx = idx;
    escenas.forEach((e, i) => e.classList.toggle('act', i === idx));
    pasos.forEach((e, i) => e.classList.toggle('act', i === idx));
  }

  const contador = $('[data-contador]');
  function abre(p, el) {
    el.style.setProperty('--q', clamp(p / 0.55).toFixed(4));
    el.style.setProperty('--t', clamp((p - 0.4) / 0.2).toFixed(4));
    el.style.setProperty('--c', clamp((p - 0.62) / 0.15).toFixed(4));
    if (contador) contador.textContent = Math.round(clamp((p - 0.42) / 0.33) * 100);
    el.classList.toggle('cta-on', p > 0.85);
  }

  let bienMax = 0;
  function medirBien() {
    const pista = $('.bien__pista');
    const sec = $('#bienestar');
    if (!pista || !sec) return;
    bienMax = Math.max(0, pista.scrollWidth - window.innerWidth);
    sec.style.setProperty('--max', bienMax);
  }

  const handlers = { proceso, abre };

  /* ---------------------------------------------------------------- Tick de scroll (rAF) */
  const secciones = $$('[data-prog]');
  const hero = $('.hero');
  const nav = $('#nav');
  const barra = $('#progreso');
  const mmBg = $('.mm__bg img');
  const polaroid = $('#prod-botella');
  const puestoImg = $('.puesto__img');
  let ticking = false, ultimoY = window.scrollY, velScroll = 0;

  function tick() {
    ticking = false;
    const vh = window.innerHeight, y = window.scrollY;
    velScroll = y - ultimoY; ultimoY = y;

    // barra de progreso
    const total = document.documentElement.scrollHeight - vh;
    if (barra && total > 0) barra.style.transform = 'scaleX(' + clamp(y / total).toFixed(4) + ')';

    // nav y hero
    if (nav) nav.classList.toggle('solido', y > (hero ? hero.offsetHeight * 0.8 : 400));
    if (hero && !reduce) {
      const hp = clamp(y / hero.offsetHeight);
      hero.style.setProperty('--hp', hp.toFixed(4));
    }

    // secciones con progreso
    secciones.forEach((el) => {
      const modo = el.dataset.prog;
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      let p;
      if (modo === 'pin') {
        if (reduce) return;
        const max = r.height - vh;
        p = max > 0 ? clamp(-r.top / max) : 0;
        el.style.setProperty('--p', p.toFixed(4));
      } else {
        if (reduce) return;
        p = clamp((vh * 0.95 - r.top) / (vh * 0.05 + r.height * 0.5));
        el.style.setProperty('--p', p.toFixed(4));
        manifiesto(p);
        return;
      }
      const h = handlers[el.id];
      if (h) h(p, el);
    });

    // parallax lento de la foto de mayoreo (Firefox/Zen no tienen animation-timeline)
    if (mmBg && !reduce && !(window.CSS && CSS.supports && CSS.supports('animation-timeline: view()'))) {
      const r = mmBg.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) mmBg.parentElement.style.setProperty('--par', ((r.top + r.height / 2 - vh / 2) * -0.08).toFixed(1) + 'px');
      mmBg.style.setProperty('--par', ((r.top + r.height / 2 - vh / 2) * -0.08).toFixed(1) + 'px');
    }

    // parallax interno de la foto del puesto
    if (puestoImg && !reduce) {
      const r = puestoImg.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) puestoImg.style.setProperty('--ps', (1 + 0.12 * clamp(1 - (r.top + r.height / 2) / vh * 1.1)).toFixed(4));
    }

    // inclinación de la botella con el scroll en móvil
    if (polaroid && !fino && !reduce) {
      const r = polaroid.getBoundingClientRect();
      const cy = (r.top + r.height / 2) / vh;
      polaroid.style.setProperty('--ry', clamp((0.5 - cy) * 40, -14, 14).toFixed(1) + 'deg');
    }

    revelarGeometria();
  }
  function pedirTick() { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }

  /* ---------------------------------------------------------------- Cinta (marquee modulado por scroll) */
  function iniciarCinta() {
    const cinta = $('.cinta');
    if (!cinta || reduce) return;
    const filas = $$('.cinta__fila').map((f) => ({ track: $('.cinta__track', f), dir: +f.dataset.dir, x: 0, mitad: 0 }));
    cinta.classList.add('cinta--js');
    const medir = () => filas.forEach((f) => { f.mitad = f.track.scrollWidth / 2; if (f.dir > 0) f.x = -f.mitad * 0.5; });
    medir();
    window.addEventListener('resize', medir, { passive: true });
    window.addEventListener('load', medir);
    let visible = false, ult = performance.now(), vel = 0, yPrev = window.scrollY;
    function loop(now) {
      requestAnimationFrame(loop);
      if (!visible) { ult = now; return; }
      const dt = Math.min(0.05, (now - ult) / 1000); ult = now;
      const dy = Math.abs(window.scrollY - yPrev); yPrev = window.scrollY;
      vel += (dy / Math.max(dt, 0.001) - vel) * 0.1;
      filas.forEach((f) => {
        const base = f.mitad / 40;
        const v = (base + Math.min(vel * 0.35, 700)) * f.dir * dt;
        f.x += v;
        if (f.dir < 0 && f.x <= -f.mitad) f.x += f.mitad;
        if (f.dir > 0 && f.x >= 0) f.x -= f.mitad;
        f.track.style.transform = 'translate3d(' + f.x.toFixed(1) + 'px,0,0)';
      });
    }
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(cinta);
    else visible = true;
    requestAnimationFrame(loop);
  }

  /* ---------------------------------------------------------------- Punteros: cursor, tilt, spotlight, imán */
  function iniciarPunteros() {
    window.addEventListener('pointermove', (e) => { mouse.x = e.clientX / window.innerWidth; mouse.y = e.clientY / window.innerHeight; }, { passive: true });
    if (!fino || reduce) return;

    // cursor «gota»
    const cur = $('.cursor');
    root.classList.add('cursor-on');
    let cx = -100, cy = -100, tx = -100, ty = -100;
    window.addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function loop() {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      if (cur) cur.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px) rotate(-45deg)';
      requestAnimationFrame(loop);
    })();
    document.addEventListener('pointerover', (e) => { if (cur) cur.classList.toggle('grande', !!e.target.closest('a, button, label, summary')); });

    // tilt de la botella del hero
    const tilt = $('#tilt');
    if (tilt) hero.addEventListener('pointermove', (e) => {
      tilt.style.setProperty('--ry', ((e.clientX / window.innerWidth - 0.5) * 18).toFixed(1) + 'deg');
      tilt.style.setProperty('--rx', ((0.5 - e.clientY / window.innerHeight) * 12).toFixed(1) + 'deg');
    });
    if (tilt) hero.addEventListener('pointerleave', () => { tilt.style.setProperty('--ry', '0deg'); tilt.style.setProperty('--rx', '0deg'); });

    // tilt de la botella del producto
    const prod = $('.prod'), pb = $('#prod-botella');
    if (prod && pb) {
      prod.addEventListener('pointermove', (e) => {
        const r = prod.getBoundingClientRect();
        pb.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 24).toFixed(1) + 'deg');
        pb.style.setProperty('--rx', ((0.5 - (e.clientY - r.top) / r.height) * 12).toFixed(1) + 'deg');
      });
      prod.addEventListener('pointerleave', () => { pb.style.setProperty('--ry', '0deg'); pb.style.setProperty('--rx', '0deg'); });
    }

    // tarjetas 3D
    $$('[data-tilt]').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(1) + 'deg');
        c.style.setProperty('--rx', ((0.5 - (e.clientY - r.top) / r.height) * 12).toFixed(1) + 'deg');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); });
    });

    // spotlight
    $$('[data-spot]').forEach((c) => c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }));

    // botones magnéticos
    $$('[data-mag]').forEach((b) => {
      b.style.transition += (b.style.transition ? ',' : '') + 'translate .3s cubic-bezier(.22,1,.36,1)';
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.22, dy = (e.clientY - (r.top + r.height / 2)) * 0.3;
        b.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px';
      });
      b.addEventListener('pointerleave', () => { b.style.translate = '0 0'; });
    });
  }

  /* Gotas que salen al pulsar un CTA (anime.js, opcional) */
  function iniciarGotas() {
    if (reduce) return;
    document.addEventListener('click', (e) => {
      const b = e.target.closest('.btn--amb, .final__btn');
      if (!b || !window.anime) return;
      for (let i = 0; i < 9; i++) {
        const d = document.createElement('i');
        d.style.cssText = 'position:fixed;z-index:9500;pointer-events:none;border-radius:50%;width:' + (6 + Math.random() * 8) + 'px;height:' + (6 + Math.random() * 8) + 'px;left:' + e.clientX + 'px;top:' + e.clientY + 'px;background:' + (i % 2 ? '#7BC043' : '#F4B24A');
        document.body.appendChild(d);
        const ang = Math.random() * Math.PI * 2, dist = 40 + Math.random() * 70;
        window.anime({ targets: d, translateX: Math.cos(ang) * dist, translateY: Math.sin(ang) * dist - 20, opacity: [1, 0], scale: [1, 0.3], duration: 800, easing: 'easeOutCubic', complete: () => d.remove() });
      }
    });
  }

  /* ---------------------------------------------------------------- Navegación */
  function iniciarNav() {
    const burger = $('#burger'), menu = $('#menu');
    function abrir(v) {
      burger.setAttribute('aria-expanded', v);
      burger.setAttribute('aria-label', v ? 'Cerrar menú' : 'Abrir menú');
      menu.classList.toggle('abierto', v);
      menu.setAttribute('aria-hidden', !v);
      document.body.style.overflow = v ? 'hidden' : '';
    }
    if (burger && menu) {
      burger.addEventListener('click', () => abrir(burger.getAttribute('aria-expanded') !== 'true'));
      $$('a', menu).forEach((a) => a.addEventListener('click', () => abrir(false)));
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') abrir(false); });
      escritorio.addEventListener?.('change', () => abrir(false));
    }
    // enlace activo
    const enlaces = $$('.nav__links a');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => {
        es.forEach((en) => {
          if (en.isIntersecting) enlaces.forEach((a) => a.classList.toggle('activo', a.getAttribute('href') === '#' + en.target.id));
        });
      }, { rootMargin: '-40% 0px -55% 0px' });
      ['producto', 'proceso', 'bienestar', 'pedido', 'visitanos'].forEach((id) => { const s = document.getElementById(id); if (s) io.observe(s); });
    }
  }

  /* ---------------------------------------------------------------- Pedido */
  function iniciarPedido() {
    const form = $('#form-pedido');
    if (!form) return;
    const input = $('#cantidad'), err = $('#err-cant'), live = $('#cant-live');
    const colD = $('#odo-d'), colU = $('#odo-u'), caja = $('#caja-bot'), mas = $('#caja-mas');
    const tpl = document.createElement('template');
    tpl.innerHTML = '<svg class="mb" viewBox="0 0 200 520" aria-hidden="true"><use href="#bm"/></svg>';
    const botellas = [];
    let n = 1;

    function pintar() {
      colD.style.setProperty('--n', Math.floor(n / 10));
      colU.style.setProperty('--n', n % 10);
      const objetivo = Math.min(n, 12);
      while (botellas.length < objetivo) { const b = tpl.content.firstChild.cloneNode(true); caja.appendChild(b); botellas.push(b); }
      while (botellas.length > objetivo) { const b = botellas.pop(); b.classList.add('sale'); setTimeout(() => b.remove(), 300); }
      if (n > 12) { mas.hidden = false; mas.textContent = '+' + (n - 12); } else mas.hidden = true;
      live.textContent = n + (n === 1 ? ' botella' : ' botellas');
    }
    function fijar(v) {
      n = clamp(Math.round(v) || 1, 1, 99);
      input.value = n;
      err.textContent = '';
      pintar();
    }
    $('#mas').addEventListener('click', () => fijar(n + 1));
    $('#menos').addEventListener('click', () => fijar(n - 1));
    input.addEventListener('input', () => {
      const v = parseInt(input.value, 10);
      if (v >= 1 && v <= 99) { n = v; err.textContent = ''; pintar(); }
    });
    input.addEventListener('change', () => {
      const v = parseInt(input.value, 10);
      if (!(v >= 1 && v <= 99)) err.textContent = 'Elige entre 1 y 99 botellas.';
      fijar(v);
    });

    const toggle = $('#toggle');
    $$('input[name="tipo"]', form).forEach((r) => r.addEventListener('change', () => { toggle.dataset.v = r.value; }));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = parseInt(input.value, 10);
      if (!(v >= 1 && v <= 99)) { err.textContent = 'Elige entre 1 y 99 botellas.'; input.focus(); return; }
      if (!WHATSAPP_NUMERO) return;
      const tipo = form.querySelector('input[name="tipo"]:checked').value;
      const entrega = form.querySelector('input[name="entrega"]:checked').value;
      const nombre = $('#nombre').value.trim(), nota = $('#nota').value.trim();
      let msg = 'Hola, quiero ' + v + ' botella' + (v > 1 ? 's' : '') + ' de té de áloe vera (' + tipo + '). Entrega: ' + entrega + '.';
      if (nombre) msg += ' Mi nombre: ' + nombre + '.';
      if (nota) msg += ' ' + nota;
      const w = window.open(waUrl(msg), '_blank');
      if (w) w.opener = null; else window.location.href = waUrl(msg);
    });
    pintar();
  }

  /* ---------------------------------------------------------------- Hotspots del puesto */
  function iniciarHotspots() {
    const marco = $('.puesto__rot'), pop = $('#pop');
    const hs = $$('.hs');
    if (!marco || !pop || !hs.length) return;
    hs.forEach((b) => b.setAttribute('aria-pressed', 'false'));
    let actual = null;
    function abrir(b) {
      actual = b;
      hs.forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      pop.textContent = b.dataset.t;
      const W = marco.clientWidth, H = marco.clientHeight;
      const x = parseFloat(b.style.getPropertyValue('--x')) / 100 * W;
      const y = parseFloat(b.style.getPropertyValue('--y')) / 100 * H;
      const pw = pop.offsetWidth;
      const px = clamp(x, pw / 2 + 8, W - pw / 2 - 8);
      pop.style.setProperty('--px', px + 'px');
      pop.style.setProperty('--py', y + 'px');
      pop.style.setProperty('--tail', clamp(x - px + pw / 2, 14, pw - 14) + 'px');
      pop.classList.add('abierto');
    }
    function cerrar() {
      actual = null; pop.classList.remove('abierto');
      hs.forEach((x) => x.setAttribute('aria-pressed', 'false'));
    }
    hs.forEach((b) => {
      b.addEventListener('click', (e) => { e.stopPropagation(); actual === b ? cerrar() : abrir(b); });
      b.addEventListener('mouseenter', () => { if (fino) abrir(b); });
      b.addEventListener('focus', () => abrir(b));
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('.puesto__rot')) cerrar(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
    // el primero se abre solo al entrar la sección
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => {
        if (es[0].isIntersecting) { setTimeout(() => { if (!actual) abrir(hs[0]); }, 1500); io.disconnect(); }
      }, { threshold: 0.4 });
      io.observe(marco);
    }
    window.addEventListener('resize', () => { if (actual) abrir(actual); }, { passive: true });
  }

  /* ---------------------------------------------------------------- Estado en vivo + línea de tiempo */
  function horaMonterrey() {
    try {
      const partes = new Intl.DateTimeFormat('es-MX', { timeZone: 'America/Monterrey', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
      const h = parseInt(partes.find((p) => p.type === 'hour').value, 10) % 24;
      const m = parseInt(partes.find((p) => p.type === 'minute').value, 10);
      return h + m / 60;
    } catch (e) { const d = new Date(); return d.getHours() + d.getMinutes() / 60; }
  }
  function estado(t) {
    if (t >= 7 && t < 13) return { on: true, largo: 'Abierto en el puesto · hasta 1:00 pm', corto: 'Abierto ahora · hasta 1:00 PM' };
    if (t >= 13 && t < 14) return { on: true, largo: 'Entre horarios · domicilio desde 2:00 pm', corto: 'Domicilio desde las 2:00 PM' };
    if (t >= 14 && t < 19) return { on: true, largo: 'Atendiendo en domicilio · hasta 7:00 pm', corto: 'Atendiendo en domicilio · hasta 7:00 PM' };
    return { on: false, largo: 'Cerrado ahora · abrimos a las 7:00 am', corto: 'Cerrado ahora · abrimos 7:00 AM' };
  }
  function actualizarEstado() {
    const t = horaMonterrey(), e = estado(t);
    $$('[data-estado]').forEach((x) => { x.textContent = e.largo; });
    $$('[data-estado-corto]').forEach((x) => { x.textContent = e.corto; });
    $$('.punto').forEach((p) => p.classList.toggle('off', !e.on));
    const linea = $('#linea');
    if (linea) linea.style.setProperty('--ahora', (clamp((t - 7) / 12) * 100).toFixed(2));
  }

  /* ---------------------------------------------------------------- FAQ */
  function iniciarFaq() {
    $$('.faq__q').forEach((q) => q.addEventListener('click', () => {
      const abierto = q.getAttribute('aria-expanded') === 'true';
      q.setAttribute('aria-expanded', abierto ? 'false' : 'true');
    }));
  }

  /* ---------------------------------------------------------------- Extras */
  function iniciarExtras() {
    const a = $('#anio'); if (a) a.textContent = new Date().getFullYear();
    const tip = $('#wa-tip');
    if (tip && WHATSAPP_NUMERO) {
      setTimeout(() => { tip.classList.add('ver'); setTimeout(() => tip.classList.remove('ver'), 5500); }, 6000);
    }
  }

  /* ---------------------------------------------------------------- Arranque */
  function init() {
    iniciarWhatsApp();
    iniciarCargador();
    iniciarReveal();
    iniciarMani();
    iniciarCinta();
    iniciarPunteros();
    iniciarGotas();
    iniciarNav();
    iniciarPedido();
    iniciarHotspots();
    iniciarFaq();
    iniciarExtras();
    actualizarEstado();
    setInterval(actualizarEstado, 60000);
    particulas($('#particulas'), { n: 40, lento: 1 });
    particulas($('#particulas2'), { n: 26, lento: 0.6 });
    medirBien();
    window.addEventListener('load', () => { medirBien(); pedirTick(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { medirBien(); pedirTick(); });
    window.addEventListener('scroll', pedirTick, { passive: true });
    window.addEventListener('resize', () => { medirBien(); pedirTick(); }, { passive: true });
    tick();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
