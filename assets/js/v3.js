// ISN concept – v3 interactions: drop menu, scroll-aware header, image reveals and drift, staggered reveals.
(function () {
  var doc = document.documentElement, body = document.body;
  doc.classList.add('x-js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav = document.querySelector('.x-nav');
  var src = document.querySelector('.x-nav-src');
  var btn = document.querySelector('.x-menu-btn');
  var ARROW = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- Drop menu built from the page's own main navigation ---------- */
  if (nav && src && btn) {
    var here = location.pathname.split('/').pop().replace(/\.html$/, '') || './';
    var items = [];
    Array.prototype.forEach.call(src.children, function (node) {
      var a = node.matches('a') ? node : node.querySelector(':scope > a');
      if (!a) return;
      var label = a.childNodes[0] ? a.childNodes[0].textContent.trim() : a.textContent.trim();
      var cols = [];
      var panel = node.querySelector('.mm-panel');
      if (panel) {
        var grid = panel.firstElementChild;
        Array.prototype.forEach.call(grid ? grid.children : [], function (col) {
          var links = col.querySelectorAll('a');
          if (!links.length) return;
          var head = col.querySelector('span');
          cols.push({ head: head && !head.closest('a') ? head.textContent.trim() : '', links: Array.prototype.map.call(links, function (l) { return { t: l.textContent.trim(), h: l.getAttribute('href') }; }) });
        });
      }
      items.push({ label: label, href: a.getAttribute('href'), cols: cols });
    });

    var foot = document.querySelector('.x-footer');
    var addr = '';
    if (foot) { var s = foot.querySelector('span[style*="line-height: 1.6"]'); if (s) addr = s.innerHTML; }
    var socials = foot ? Array.prototype.map.call(foot.querySelectorAll('a.soc'), function (a) { return '<a href="' + a.getAttribute('href') + '" target="_blank" rel="noopener">' + esc(a.getAttribute('title') || a.getAttribute('aria-label')) + ' ↗</a>'; }).join('') : '';

    var i = 0;
    var main = items.map(function (it, n) {
      var current = it.href && it.href.split('#')[0] === here;
      var acc = it.cols.length ? '<div class="x-acc"><div>' + it.cols.map(function (c) { return c.links.map(function (l) { return '<a href="' + l.h + '">' + esc(l.t) + '</a>'; }).join(''); }).join('') + '</div></div>' : '';
      return '<li class="x-st" style="--i:' + (i++) + '" data-n="' + n + '"><a href="' + it.href + '"' + (current ? ' aria-current="page"' : '') + (it.cols.length ? ' data-has-sub' : '') + '>' + esc(it.label) + (it.cols.length ? '<span class="x-plus" aria-hidden="true">+</span>' : '') + '</a>' + acc + '</li>';
    }).join('');
    var subs = items.map(function (it, n) {
      if (!it.cols.length) return '<div class="x-sub" data-n="' + n + '"><div class="x-sub-col"><a href="' + it.href + '">' + esc(it.label) + '</a></div></div>';
      return '<div class="x-sub" data-n="' + n + '">' + it.cols.map(function (c) {
        return '<div class="x-sub-col">' + (c.head ? '<span>' + esc(c.head) + '</span>' : '') + c.links.map(function (l) { return '<a href="' + l.h + '">' + esc(l.t) + '</a>'; }).join('') + '</div>';
      }).join('') + '</div>';
    }).join('');

    var menu = document.createElement('div');
    menu.className = 'x-menu'; menu.id = 'x-menu';
    menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-modal', 'true'); menu.setAttribute('aria-label', 'Site menu');
    menu.innerHTML = '<div class="x-menu-inner">' +
      '<ul class="x-menu-main">' + main + '</ul>' +
      '<div class="x-menu-sub x-st" style="--i:3">' + subs + '</div>' +
      '<div class="x-menu-side">' +
        '<div class="x-menu-photo x-st" style="--i:4"><img src="assets/img/photos/isn-hq-ppsn.webp" alt="" loading="lazy"></div>' +
        '<div class="x-menu-meta x-st" style="--i:5"><div>' + addr + '</div><div class="x-soc">' + socials + '</div></div>' +
        '<div class="x-menu-ctas x-st" style="--i:6"><a href="contact#message" class="x-btn x-btn-gold x-btn-solo">Book an appointment<span>' + ARROW + '</span></a><a href="search" class="x-btn x-btn-line x-btn-solo">Search ISN<span>' + ARROW + '</span></a></div>' +
      '</div></div>';
    var scrim = document.createElement('div'); scrim.className = 'x-scrim';
    body.appendChild(scrim); body.appendChild(menu);

    var mainList = menu.querySelector('.x-menu-main');
    var lis = mainList.querySelectorAll(':scope > li');
    var subEls = menu.querySelectorAll('.x-sub');
    var desktop = window.matchMedia('(min-width: 861px)');
    function activate(n) {
      lis.forEach(function (li) { li.classList.toggle('is-active', li.getAttribute('data-n') === String(n)); });
      subEls.forEach(function (el) { el.classList.toggle('is-active', el.getAttribute('data-n') === String(n)); });
      mainList.classList.add('has-active');
    }
    var start = 0;
    items.forEach(function (it, n) {
      if (it.href && it.href.split('#')[0] === here) start = n;
      it.cols.forEach(function (c) { c.links.forEach(function (l) { if (l.h.split('#')[0] === here) start = n; }); });
    });
    activate(start);
    lis.forEach(function (li) {
      var a = li.querySelector(':scope > a');
      li.addEventListener('mouseenter', function () { if (desktop.matches) activate(li.getAttribute('data-n')); });
      a.addEventListener('focus', function () { if (desktop.matches) activate(li.getAttribute('data-n')); });
      a.addEventListener('click', function (e) {
        if (!desktop.matches && a.hasAttribute('data-has-sub')) { e.preventDefault(); li.classList.toggle('is-open'); }
      });
    });

    var lastFocus = null;
    function setOpen(open) {
      doc.classList.toggle('x-menu-open', open);
      menu.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.querySelector('.x-menu-label').textContent = open ? 'Close' : 'Menu';
      nav.classList.remove('x-hide');
      if (open) { lastFocus = document.activeElement; setTimeout(function () { var f = mainList.querySelector('a'); if (f) f.focus({ preventScroll: true }); }, 60); }
      else if (lastFocus) { btn.focus({ preventScroll: true }); }
    }
    btn.addEventListener('click', function () { setOpen(!menu.classList.contains('is-open')); });
    scrim.addEventListener('click', function () { setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) setOpen(false);
      if (e.key === 'Tab' && menu.classList.contains('is-open')) {
        var f = Array.prototype.filter.call(nav.querySelectorAll('a,button').length ? [].concat(Array.prototype.slice.call(nav.querySelectorAll('a,button')), Array.prototype.slice.call(menu.querySelectorAll('a,button'))) : [], function (el) { return el.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    menu.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && !a.hasAttribute('data-has-sub') && a.getAttribute('href').indexOf('#') > -1 && a.getAttribute('href').split('#')[0] === here) setOpen(false); });
  }

  /* ---------- Header hides on scroll down, returns on scroll up ---------- */
  var lastY = window.scrollY, ticking = false;
  var heroText = document.querySelector('.x-hero-text');
  var drifters = [];
  var duo = Array.prototype.slice.call(document.querySelectorAll('.x-duo-img[data-speed]'));
  function frame() {
    ticking = false;
    var y = window.scrollY;
    if (nav) nav.classList.toggle('x-scrolled', y > 40);
    lastY = y;
    if (reduce) return;
    if (heroText) {
      var p = Math.min(1, y / (window.innerHeight * 0.8));
      heroText.style.transform = 'translate3d(0,' + (p * 60).toFixed(1) + 'px,0)';
      heroText.style.opacity = (1 - p * 0.9).toFixed(3);
    }
    var vh = window.innerHeight;
    duo.forEach(function (fig) {
      var r = fig.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var c = (r.top + r.height / 2 - vh / 2);
      fig.firstElementChild.style.setProperty('--dy', (c * parseFloat(fig.getAttribute('data-speed'))).toFixed(1) + 'px');
    });
    drifters.forEach(function (img) {
      if (!img._vis) return;
      var r = img.parentNode.getBoundingClientRect();
      var c = (r.top + r.height / 2 - vh / 2) / vh; // -1..1 around centre
      img.style.setProperty('--py', (Math.max(-1, Math.min(1, c)) * -38).toFixed(1) + 'px');
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ---------- Masked image reveal + drift ---------- */
  if ('IntersectionObserver' in window) {
    var imgs = document.querySelectorAll('.zoom > .x-img');
    var vis = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        e.target._vis = e.isIntersecting;
        if (e.isIntersecting) e.target.parentNode.classList.add('x-in');
      });
      onScroll();
    }, { rootMargin: '0px 0px -10% 0px' });
    imgs.forEach(function (img) { if (img.closest('.x-hero-media')) return; drifters.push(img); vis.observe(img); });
    var duoIO = new IntersectionObserver(function (entries) { entries.forEach(function (e) { if (e.isIntersecting) { e.target.querySelectorAll('.x-duo-img').forEach(function (f) { f.classList.add('x-in'); }); duoIO.unobserve(e.target); } }); }, { threshold: 0.2 });
    document.querySelectorAll('.x-duo').forEach(function (d) { duoIO.observe(d); });

    /* stagger siblings that reveal together */
    var groups = new Map();
    document.querySelectorAll('.reveal, .reveal-l').forEach(function (el) {
      var p = el.parentNode; if (!groups.has(p)) groups.set(p, []); groups.get(p).push(el);
    });
    groups.forEach(function (list) {
      if (list.length < 2) return;
      list.forEach(function (el, n) { el.style.transitionDelay = Math.min(n, 5) * 90 + 'ms'; el.addEventListener('transitionend', function () { el.style.transitionDelay = ''; }, { once: true }); });
    });
  } else {
    document.querySelectorAll('.zoom, .x-duo-img').forEach(function (z) { z.classList.add('x-in'); });
  }
  frame();
})();
