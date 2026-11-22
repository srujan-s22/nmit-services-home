/* NMIT Digital Services - home page behaviour.
   Plain JavaScript, no dependencies. Every effect is optional: the page is
   fully readable and usable with JavaScript off (see css/styles.css). */
(function () {
  'use strict';

  var reduceMotion = false;
  try { reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function ready(fn) {
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fn); }
    else { fn(); }
  }

  /* ---- 1. Mobile menu -------------------------------------------------- */
  function initMenu() {
    var header = document.querySelector('.header');
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('primary-nav');
    if (!header || !toggle || !nav) { return; }

    function setOpen(open) {
      header.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) { setOpen(false); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ---- 2. Scroll reveal ------------------------------------------------ */
  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) { return; }
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.documentElement.classList.add('reveal-on');
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---- 3. Hero grid spotlight ------------------------------------------ */
  function initSpotlight() {
    var hero = document.querySelector('.hero');
    var spot = document.querySelector('.hero__spot');
    if (!hero || !spot || reduceMotion) { return; }
    if (window.matchMedia && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) { return; }

    var x = -999, y = -999, raf = 0;
    function paint() {
      raf = 0;
      spot.style.setProperty('--mx', x + 'px');
      spot.style.setProperty('--my', y + 'px');
    }
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      x = e.clientX - r.left;
      y = e.clientY - r.top;
      if (!raf) { raf = requestAnimationFrame(paint); }
    });
    hero.addEventListener('pointerleave', function () {
      x = -999; y = -999;
      if (!raf) { raf = requestAnimationFrame(paint); }
    });
  }

  /* ---- 4. Quick access: text scrambles into place ---------------------- */
  function initLaunch() {
    var panel = document.querySelector('[data-launch]');
    if (!panel) { return; }
    var targets = Array.prototype.slice.call(panel.querySelectorAll('[data-scramble]'));
    var tiles = Array.prototype.slice.call(panel.querySelectorAll('[data-tile]'));

    if (reduceMotion || !targets.length) {
      panel.classList.add('is-ready');
      return;
    }

    var POOL = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz0123456789#%&*+=/<>';
    var TOTAL = 96;       // frames
    var STEP_MS = 45;     // ms per frame
    var frame = 0;
    var timer = null;

    // Build per-character spans. A hidden copy of the real text stays in the
    // DOM for screen readers; the animated copy is aria-hidden.
    var items = targets.map(function (el, k) {
      var text = el.textContent;
      var sr = document.createElement('span');
      sr.className = 'sr-only';
      sr.textContent = text;
      var vis = document.createElement('span');
      vis.className = 'scr-vis';
      vis.setAttribute('aria-hidden', 'true');
      var chars = Array.from(text).map(function (ch, j) {
        var node = document.createElement('i');
        node.textContent = ch;
        vis.appendChild(node);
        var jit = (Math.imul(k * 97 + j * 13 + 7, 2654435761) >>> 0) % 7;
        return { node: node, ch: ch, at: 6 + k * 5 + Math.round(j * 1.15) + jit, shown: ch, dim: false };
      });
      el.textContent = '';
      el.appendChild(sr);
      el.appendChild(vis);
      return { k: k, chars: chars };
    });

    function draw(f) {
      items.forEach(function (item) {
        item.chars.forEach(function (c, j) {
          var show, dim;
          if (c.ch === ' ' || f >= c.at) { show = c.ch; dim = false; }
          else {
            var h = Math.imul((item.k + 1) * 7919 + j * 104729 + Math.floor(f / 2) * 15485863, 2654435761) >>> 0;
            show = POOL.charAt(h % POOL.length); dim = true;
          }
          if (c.shown !== show) { c.node.textContent = show; c.shown = show; }
          if (c.dim !== dim) { c.node.className = dim ? 'is-scr' : ''; c.dim = dim; }
        });
      });
      tiles.forEach(function (tile, i) {
        var o = Math.max(0, Math.min(1, (f - (8 + i * 10)) / 10));
        tile.style.opacity = o;
      });
    }

    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function play() {
      stop();
      frame = 0;
      draw(0);
      timer = setInterval(function () {
        frame += 1;
        if (frame >= TOTAL) { frame = TOTAL; draw(TOTAL); stop(); tiles.forEach(function (t) { t.style.opacity = ''; }); }
        else { draw(frame); }
      }, STEP_MS);
    }

    draw(0);
    panel.classList.add('is-ready');
    play();
    // Hovering the panel after it has finished plays it once more.
    panel.addEventListener('mouseenter', function () { if (!timer && frame >= TOTAL) { play(); } });
  }

  /* ---- 5. Live service previews ---------------------------------------- */
  function initPreviews() {
    if (reduceMotion) { return; }
    var route = document.querySelector('[data-route]');
    var stops = route ? Array.prototype.slice.call(route.querySelectorAll('.stop')) : [];
    var validator = document.querySelector('[data-validator]');
    var board = document.querySelector('[data-board]');
    var bars = board ? Array.prototype.slice.call(board.querySelectorAll('[data-pts]')) : [];
    if (!stops.length && !validator && !bars.length) { return; }

    var base = [74, 56, 64, 46];
    var step = 0;

    function render() {
      if (stops.length) {
        var a = step % stops.length;
        stops.forEach(function (s, i) {
          s.classList.toggle('is-passed', i < a);
          s.classList.toggle('is-active', i === a);
        });
        route.style.setProperty('--fill', ((a / (stops.length - 1)) * 100).toFixed(1) + '%');
      }
      if (validator) {
        validator.setAttribute('data-state', step % 3 === 2 ? 'verified' : 'checking');
      }
      bars.forEach(function (bar, i) {
        var wob = ((step * 29 + i * 47) % 26) - 8;
        bar.style.width = Math.max(30, Math.min(92, base[i % base.length] + wob)) + '%';
      });
    }

    var timer = null;
    function start() { if (!timer) { timer = setInterval(function () { step += 1; render(); }, 1800); } }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    render();
    start();
    document.addEventListener('visibilitychange', function () { if (document.hidden) { stop(); } else { start(); } });
  }

  ready(function () {
    initMenu();
    initReveal();
    initSpotlight();
    initLaunch();
    initPreviews();
  });
})();
