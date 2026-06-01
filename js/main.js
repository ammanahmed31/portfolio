/* ============================================================
   Amman Ahmed — Portfolio interactions
   ============================================================ */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => [...(ctx || document).querySelectorAll(sel)];

  /* ───── Hero launch + replay: load sequence runs once; the hero CONTENT
     re-animates every time you scroll back to the top ───── */
  function launchHero() {
    if (document.body.classList.contains('loaded')) return;
    document.body.classList.add('loaded');           // one-time: canvas fade + nav drop
    const hero = $('#top');
    if (!hero) return;
    const heroStats = $$('.statbar [data-count]');
    const playStats = () => setTimeout(
      () => heroStats.forEach(animateCount), reduceMotion ? 0 : 750
    );

    hero.classList.add('show-in');                   // initial play (after preloader)
    playStats();

    if (!('IntersectionObserver' in window)) return;
    const hio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          if (!hero.classList.contains('show-in')) { hero.classList.add('show-in'); playStats(); }
        } else {
          hero.classList.remove('show-in');
          heroStats.forEach(resetCount);
        }
      });
    }, { threshold: 0.2 });
    hio.observe(hero);
  }

  /* ───── Preloader → hero launch ───── */
  (function preloader() {
    const pre = $('#preloader');
    if (!pre) { launchHero(); return; }
    if (reduceMotion) { pre.classList.add('done'); launchHero(); return; }

    const numEl = $('#preloaderNum');
    const barEl = $('#preloaderBar');
    let val = 0;
    const tick = () => {
      val += Math.max(1, Math.round((100 - val) * 0.08));
      if (val >= 100) val = 100;
      if (numEl) numEl.textContent = val;
      if (barEl) barEl.style.width = val + '%';
      if (val < 100) {
        setTimeout(tick, 60 + Math.random() * 60);
      } else {
        setTimeout(() => {
          pre.classList.add('done');
          document.body.classList.remove('loading');
          launchHero();
        }, 350);
      }
    };
    setTimeout(tick, 200);
  })();

  /* ───── Custom cursor ───── */
  (function cursor() {
    if (!finePointer || reduceMotion) return;
    const cursor = $('#cursor');
    const dot = $('#cursorDot');
    const ring = $('#cursorRing');
    const label = $('#cursorLabel');
    if (!cursor || !dot || !ring) return;

    document.body.classList.add('has-cursor');

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    }, { passive: true });

    function loop() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    document.addEventListener('mouseleave', () => cursor.classList.add('hidden'));
    document.addEventListener('mouseenter', () => cursor.classList.remove('hidden'));

    // hover states via [data-cursor] and interactive elements
    const setState = (type, text) => {
      cursor.classList.toggle('hover-link', type === 'link');
      cursor.classList.toggle('hover-view', type === 'view');
      if (label) label.textContent = text || '';
    };
    $$('[data-cursor], a, button').forEach((el) => {
      const type = el.dataset.cursor != null ? el.dataset.cursor : 'link';
      if (!type) return;
      el.addEventListener('mouseenter', () => setState(type, type === 'view' ? 'View' : ''));
      el.addEventListener('mouseleave', () => setState(null, ''));
    });
  })();

  /* ───── Nav bg + scroll progress ───── */
  (function navScroll() {
    const nav = $('#nav');
    const progress = $('#progress');
    const onScroll = () => {
      const y = window.scrollY;
      if (nav) nav.classList.toggle('scrolled', y > 40);
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (progress) progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  })();

  /* ───── Mobile menu ───── */
  (function mobileMenu() {
    const toggle = $('#navToggle');
    const menu = $('#mobileMenu');
    if (!toggle || !menu) return;
    const close = () => {
      toggle.classList.remove('open');
      menu.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      toggle.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    $$('.mobile-link', menu).forEach((l) => l.addEventListener('click', close));
  })();

  /* ───── Count-up (re-runnable: newest run wins, can reset & replay) ───── */
  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = target + suffix; return; }
    const run = (el._run = (el._run || 0) + 1);
    const dur = 1300, start = performance.now();
    function tick(now) {
      if (el._run !== run) return;               // superseded by a reset / newer run
      const p = Math.min((now - start) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * e) + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target + suffix;
    }
    requestAnimationFrame(tick);
  }
  function resetCount(el) {
    el._run = (el._run || 0) + 1;                // cancel any in-flight tick
    el.textContent = '0';
  }

  /* ───── Reveal on scroll — replays every time it enters (up OR down) ───── */
  (function reveal() {
    function show(el) {
      el.classList.add('in');
      $$('[data-count]', el).forEach(animateCount);
      if (el.matches('[data-count]')) animateCount(el);
    }
    function hide(el) {
      el.classList.remove('in');                 // reset so it can re-animate next entry
      $$('[data-count]', el).forEach(resetCount);
      if (el.matches('[data-count]')) resetCount(el);
    }
    const reveals = $$('.reveal');

    // No IntersectionObserver support → just show everything (still visible)
    if (!('IntersectionObserver' in window)) {
      reveals.forEach(show);
      window.__revealReady = true;
      return;
    }

    // NOTE: we keep observing (no unobserve) so the animation re-fires each time
    // the element scrolls back into view, in either direction.
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { e.isIntersecting ? show(e.target) : hide(e.target); });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    reveals.forEach((el, i) => {
      // stagger the entrance animation for a cascading, modern feel
      el.style.animationDelay = (Math.min(i % 5, 4) * 0.08) + 's';
      io.observe(el);
    });

    // Tell the inline fail-safe the reveal system is alive (it stands down).
    window.__revealReady = true;
  })();

  /* ───── Active nav link ───── */
  (function activeNav() {
    const navLinks = $$('.nav-link');
    const navMap = { work: 'work', services: 'services', experience: 'about', about: 'about', reviews: 'about', contact: 'contact' };
    const sectionIo = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const key = navMap[e.target.id];
          navLinks.forEach((l) => l.classList.toggle('active', l.dataset.nav === key));
        }
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    ['work', 'services', 'experience', 'about', 'reviews', 'contact'].forEach((id) => {
      const s = document.getElementById(id);
      if (s) sectionIo.observe(s);
    });
  })();

  /* ───── Hero glow parallax ───── */
  (function heroParallax() {
    const glow = $('#heroGlow');
    if (!glow || reduceMotion) return;
    window.addEventListener('scroll', () => {
      glow.style.transform = 'translateY(' + (window.scrollY * 0.18) + 'px)';
    }, { passive: true });
  })();

  /* ───── Magnetic buttons ───── */
  (function magnetic() {
    if (!finePointer || reduceMotion) return;
    $$('.magnetic').forEach((el) => {
      const strength = 0.35;
      el.addEventListener('mousemove', (ev) => {
        const r = el.getBoundingClientRect();
        const x = ev.clientX - (r.left + r.width / 2);
        const y = ev.clientY - (r.top + r.height / 2);
        el.style.transform = 'translate(' + x * strength + 'px,' + y * strength + 'px)';
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  })();

  /* ───── Cursor-following case preview (lerp + velocity 3D tilt) ───── */
  (function workPreview() {
    if (!finePointer || reduceMotion) return;
    const preview = $('#workPreview');
    const tilt = $('#wpTilt');
    const wpName = $('#wpName');
    const wpTag = $('#wpTag');
    const wpArt = $('#wpArt');
    if (!preview || !tilt) return;

    const HW = 125, HH = 155;                 // half of the 250 × 310 card
    let tx = 0, ty = 0, cx = 0, cy = 0;       // target & current (lerped) position
    let px = 0, py = 0;                        // previous position → per-frame velocity
    let curRx = 0, curRy = 0;                 // eased tilt angles
    let raf = null, visible = false;

    function loop() {
      // 1 · fluid position tracking (0.12 ≈ heavy damped lag)
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      preview.style.transform = 'translate(' + (cx - HW) + 'px,' + (cy - HH) + 'px)';

      // 2 · velocity-based 3D tilt — faster motion tilts the card more
      const vx = cx - px, vy = cy - py;
      px = cx; py = cy;
      const tgtRy = Math.max(-16, Math.min(16, vx * 0.5));
      const tgtRx = Math.max(-16, Math.min(16, -vy * 0.5));
      curRx += (tgtRx - curRx) * 0.12;
      curRy += (tgtRy - curRy) * 0.12;
      tilt.style.transform = 'rotateX(' + curRx.toFixed(2) + 'deg) rotateY(' + curRy.toFixed(2) + 'deg)';

      if (visible || Math.abs(tx - cx) > 0.4 || Math.abs(ty - cy) > 0.4 ||
          Math.abs(curRx) > 0.05 || Math.abs(curRy) > 0.05) {
        raf = requestAnimationFrame(loop);
      } else { raf = null; }
    }
    window.addEventListener('mousemove', (ev) => { tx = ev.clientX; ty = ev.clientY; }, { passive: true });

    $$('.project').forEach((p) => {
      p.addEventListener('mouseenter', () => {
        // content swap → new project asset
        if (wpName) wpName.textContent = p.dataset.name;
        if (wpTag) wpTag.textContent = p.dataset.tag;
        if (wpArt) wpArt.setAttribute('data-art', p.dataset.art || 'a');
        preview.classList.add('active');
        if (!visible) { cx = tx; cy = ty; px = cx; py = cy; }   // snap on first show only
        requestAnimationFrame(() => preview.classList.add('show'));
        visible = true;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      p.addEventListener('mouseleave', () => {
        preview.classList.remove('show');
        visible = false;
        setTimeout(() => { if (!visible) preview.classList.remove('active'); }, 420);
      });
    });
  })();

  /* ───── Work row → primary store link ───── */
  (function projectLinks() {
    $$('.project').forEach((p) => {
      const href = p.dataset.href;
      if (!href) { p.style.cursor = 'default'; return; }
      p.style.cursor = 'pointer';
      p.addEventListener('click', (e) => {
        if (e.target.closest('a')) return; // let the store badge links handle their own clicks
        window.open(href, '_blank', 'noopener');
      });
    });
  })();

  /* ───── Hero 3D visual (fail-safe — CSS glow remains if this no-ops) ───── */
  (function hero3D() {
    if (reduceMotion) return;
    if (typeof THREE === 'undefined') return;          // CDN failed → keep CSS glow
    const canvas = $('#heroCanvas');
    const holder = $('#heroVisual');
    if (!canvas || !holder) return;

    try {
      let w = holder.clientWidth || 1;
      let h = holder.clientHeight || 1;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
      camera.position.z = 6;

      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);

      const NEON = 0xccff00;

      // floatGroup bobs + parallax-drifts; its children spin independently
      const floatGroup = new THREE.Group();
      scene.add(floatGroup);

      // — the "asteroid": neon wireframe icosahedron, self-rotating (~32s/rev)
      const asteroid = new THREE.Group();
      floatGroup.add(asteroid);
      const rockGeo = new THREE.IcosahedronGeometry(1.35, 1);
      asteroid.add(new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.32, 1),
        new THREE.MeshBasicMaterial({ color: 0x0b0b0b, transparent: true, opacity: 0.75 })
      ));
      asteroid.add(new THREE.LineSegments(
        new THREE.EdgesGeometry(rockGeo),
        new THREE.LineBasicMaterial({ color: NEON, transparent: true, opacity: 0.9 })
      ));
      asteroid.add(new THREE.Points(rockGeo, new THREE.PointsMaterial({ color: NEON, size: 0.055 })));

      // — orbital ring + satellite, counter-rotating (~12s/rev)
      const ringGroup = new THREE.Group();
      ringGroup.rotation.x = 1.12;     // tilt toward the viewer
      floatGroup.add(ringGroup);
      ringGroup.add(new THREE.Mesh(
        new THREE.TorusGeometry(2.0, 0.012, 12, 140),
        new THREE.MeshBasicMaterial({ color: NEON, transparent: true, opacity: 0.45 })
      ));
      const sat = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 16, 16),
        new THREE.MeshBasicMaterial({ color: NEON })
      );
      sat.position.x = 2.0;
      ringGroup.add(sat);

      let mx = 0, my = 0;
      window.addEventListener('mousemove', (e) => {
        mx = (e.clientX / window.innerWidth) - 0.5;
        my = (e.clientY / window.innerHeight) - 0.5;
      }, { passive: true });

      function resize() {
        w = holder.clientWidth || 1;
        h = holder.clientHeight || 1;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
      window.addEventListener('resize', resize);

      const clock = new THREE.Clock();
      const FLOAT = (Math.PI * 2) / 6;   // 6s float cycle (sine, yoyo)
      let raf = null;
      function animate() {
        const t = clock.getElapsedTime();
        asteroid.rotation.y += 0.00327;   // ~32s per revolution
        asteroid.rotation.x += 0.0009;
        ringGroup.rotation.z -= 0.00873;  // ~12s per revolution, counter-clockwise
        floatGroup.position.y = Math.sin(t * FLOAT) * 0.16;            // ambient float
        floatGroup.position.x += ((mx * 0.5) - floatGroup.position.x) * 0.04;
        floatGroup.rotation.x += ((my * 0.25) - floatGroup.rotation.x) * 0.04;
        floatGroup.rotation.y += ((mx * 0.25) - floatGroup.rotation.y) * 0.04;
        renderer.render(scene, camera);
        raf = requestAnimationFrame(animate);
      }
      animate();

      document.addEventListener('visibilitychange', () => {
        if (raf) { cancelAnimationFrame(raf); raf = null; }
        if (!document.hidden) animate();
      });
    } catch (err) {
      // WebGL unavailable → drop the canvas, CSS glow stays
      const c = holder.querySelector('canvas');
      if (c) c.remove();
    }
  })();

  /* ───── Smooth-scroll for in-page anchors (offset for fixed nav) ───── */
  (function smoothAnchors() {
    $$('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (id === '#' || id.length < 2) return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      });
    });
  })();

})();
