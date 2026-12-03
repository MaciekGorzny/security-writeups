/* report.js - shared behaviour for the DFIR reports
   1. theme switch (system / light / dark), remembered across visits
   2. lightbox for screenshots
   3. copy buttons on code blocks
   Version 1.1 · 2026-12-03 - interface strings in English, matching the reports */
(function () {
  'use strict';

  /* ---------- 1. motyw ---------- */
  var KEY = 'dfir-theme';
  var root = document.documentElement;

  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function apply(mode) {
    if (mode === 'light' || mode === 'dark') {
      root.setAttribute('data-theme', mode);
    } else {
      root.removeAttribute('data-theme');
    }
    var box = document.querySelector('.theme-toggle');
    if (!box) return;
    var current = mode || 'system';
    box.querySelectorAll('button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.theme === current);
      b.setAttribute('aria-pressed', b.dataset.theme === current ? 'true' : 'false');
    });
  }

  function set(mode) {
    try {
      if (mode === 'system') { localStorage.removeItem(KEY); }
      else { localStorage.setItem(KEY, mode); }
    } catch (e) { /* private mode - the choice lasts until reload */ }
    apply(mode === 'system' ? null : mode);
  }

  function buildToggle() {
    if (document.querySelector('.theme-toggle')) return;
    var box = document.createElement('div');
    box.className = 'theme-toggle';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Document theme');
    [['system', 'Auto'], ['light', 'Light'], ['dark', 'Dark']].forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.theme = p[0];
      b.textContent = p[1];
      b.addEventListener('click', function () { set(p[0]); });
      box.appendChild(b);
    });
    document.body.appendChild(box);
  }

  /* ---------- 2. lightbox ---------- */
  function buildLightbox() {
    var imgs = document.querySelectorAll('.shot img, img.shot, .screenshot img, figure img');
    if (!imgs.length) return;

    var lb = document.querySelector('.lightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.className = 'lightbox';
      lb.innerHTML = '<button class="lightbox-close" aria-label="Close">&times;</button><img alt="">';
      document.body.appendChild(lb);
    }
    var big = lb.querySelector('img');

    function close() { lb.classList.remove('open'); }
    lb.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });

    imgs.forEach(function (im) {
      im.addEventListener('click', function () {
        big.src = im.currentSrc || im.src;
        big.alt = im.alt || '';
        lb.classList.add('open');
      });
    });
  }

  /* ---------- 3. kopiowanie kodu ---------- */
  function buildCopy() {
    document.querySelectorAll('.term, .code-block, .kql-block, pre').forEach(function (block) {
      if (block.closest('.code-wrap')) return;
      var wrap = document.createElement('div');
      wrap.className = 'code-wrap';
      block.parentNode.insertBefore(wrap, block);
      wrap.appendChild(block);

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-btn';
      btn.textContent = 'copy';
      btn.addEventListener('click', function () {
        var text = block.innerText;
        var done = function () {
          btn.textContent = 'copied';
          setTimeout(function () { btn.textContent = 'copy'; }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, fallback);
        } else { fallback(); }
        function fallback() {
          var sel = window.getSelection();
          var rng = document.createRange();
          rng.selectNodeContents(block);
          sel.removeAllRanges();
          sel.addRange(rng);
          btn.textContent = 'selected - Ctrl+C';
          setTimeout(function () { btn.textContent = 'copy'; }, 2200);
        }
      });
      wrap.appendChild(btn);
    });
  }

  function init() {
    buildToggle();
    apply(stored());
    buildLightbox();
    buildCopy();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
