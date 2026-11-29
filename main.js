/**
 * Portfolio behaviour: navigation, scroll effects, tabs, timeline, modal, posts.
 */
(function () {
  'use strict';

  // Fill these in with your profile URLs. Empty entries are hidden.
  var LINKS = {
    linkedin: '',
    youtube: '',
    instagram: ''
  };

  var ICONS = {
    linkedin: '<path fill-rule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clip-rule="evenodd"/>',
    youtube: '<path d="M10,15L15.19,12L10,9V15M21.56,7.17C21.69,7.64 21.78,8.27 21.84,9.07C21.91,9.87 21.94,10.56 21.94,11.16L22,12C22,14.19 21.84,15.8 21.56,16.83C21.31,17.73 20.73,18.31 19.83,18.56C19.36,18.69 18.73,18.78 17.93,18.84C17.13,18.91 16.44,18.94 15.84,18.94L15,19C12.81,19 11.2,18.84 10.17,18.56C9.27,18.31 8.69,17.73 8.44,16.83C8.31,16.36 8.22,15.73 8.16,14.93C8.09,14.13 8.06,13.44 8.06,12.84L8,12C8,9.81 8.16,8.2 8.44,7.17C8.69,6.27 9.27,5.69 10.17,5.44C10.64,5.31 11.27,5.22 12.07,5.16C12.87,5.09 13.56,5.06 14.16,5.06L15,5C17.19,5 18.8,5.16 19.83,5.44C20.73,5.69 21.31,6.27 21.56,7.17Z"/>',
    instagram: '<path d="M7.8,2H16.2C19.4,2 22,4.6 22,7.8V16.2A5.8,5.8 0 0,1 16.2,22H7.8C4.6,22 2,19.4 2,16.2V7.8A5.8,5.8 0 0,1 7.8,2M7.6,4A3.6,3.6 0 0,0 4,7.6V16.4C4,18.39 5.61,20 7.6,20H16.4A3.6,3.6 0 0,0 20,16.4V7.6C20,5.61 18.39,4 16.4,4H7.6M17.25,5.5A1.25,1.25 0 0,1 18.5,6.75A1.25,1.25 0 0,1 17.25,8A1.25,1.25 0 0,1 16,6.75A1.25,1.25 0 0,1 17.25,5.5M12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9Z"/>'
  };
  var LABELS = { linkedin: 'LinkedIn', youtube: 'YouTube', instagram: 'Instagram' };

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  document.documentElement.classList.add('js');

  // --- Social links (only those with a URL) ---
  var socialsHtml = Object.keys(LINKS).filter(function (k) { return LINKS[k]; }).map(function (k) {
    return '<a href="' + LINKS[k] + '" target="_blank" rel="noopener" aria-label="' + LABELS[k] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[k] + '</svg></a>';
  }).join('');
  $$('[data-socials]').forEach(function (el) { if (socialsHtml) el.innerHTML = socialsHtml; else el.remove(); });

  // --- Year ---
  var year = $('#copyright-year');
  if (year) year.textContent = new Date().getFullYear();

  // --- Mobile menu ---
  var header = $('#header');
  var menuBtn = $('#menu-btn');
  var menu = $('#mobile-menu');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    header.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  }
  menuBtn.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  // --- Scroll: progress bar, header hide/show, timeline fill ---
  var progress = $('#progress');
  var timeline = $('#timeline');
  var lastY = 0, ticking = false;
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.setProperty('--scroll', max > 0 ? Math.min(1, y / max) : 0);
    header.classList.toggle('scrolled', y > 24);
    var menuOpen = menu.classList.contains('open');
    header.classList.toggle('hidden', y > lastY && y > 120 && !menuOpen);
    lastY = y <= 0 ? 0 : y;
    if (timeline) {
      var r = timeline.getBoundingClientRect();
      var p = (window.innerHeight * 0.6 - r.top) / r.height;
      timeline.style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(3));
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // --- Reveal on scroll ---
  var counted = false;
  function countUp(el) {
    var end = parseFloat(el.getAttribute('data-count'));
    if (reduceMotion || isNaN(end)) return;
    var start = null, dur = 1100;
    function step(t) {
      if (start === null) start = t;
      var k = Math.min(1, (t - start) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) window.requestAnimationFrame(step);
    }
    el.textContent = '0';
    window.requestAnimationFrame(step);
  }
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        $$('[data-count]', e.target).forEach(countUp);
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  // --- Scrollspy ---
  var links = $$('.nav-links a[href^="#"]');
  var sections = links.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  // --- Timeline toggles ---
  $$('.toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      panel.classList.toggle('open', open);
      window.requestAnimationFrame(onScroll);
    });
  });

  // --- Project tabs ---
  var tabsWrap = $('#tabs');
  var indicator = $('#tab-indicator');
  var tabs = $$('.tab', tabsWrap);
  function moveIndicator() {
    var active = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0];
    if (!active) return;
    indicator.style.width = active.offsetWidth + 'px';
    indicator.style.transform = 'translateX(' + active.offsetLeft + 'px)';
  }
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    moveIndicator();
    if (focus) tab.focus();
    if (tab.scrollIntoView) tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab, false); });
    tab.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') n = tabs[0];
      else if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });
  window.addEventListener('resize', moveIndicator);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveIndicator);
  moveIndicator();

  // --- Modal ---
  var modal = $('#modal');
  var modalBody = $('#modal-body');
  function openModal(html) {
    modalBody.innerHTML = html;
    var h = modalBody.querySelector('h1, h2');
    if (h) h.id = 'modal-title';
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
    modal.scrollTop = 0;
  }
  function closeModal() { if (typeof modal.close === 'function') modal.close(); else modal.removeAttribute('open'); }
  $('#modal-close').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });

  function md(text) {
    if (window.marked) return window.marked.parse(text);
    return '<p>' + text.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }).replace(/\n\n/g, '</p><p>') + '</p>';
  }
  function loadMarkdown(path) {
    return fetch(path).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); });
  }

  $('#read-more-about').addEventListener('click', function () {
    loadMarkdown('about.md').then(function (t) { openModal(md(t)); }).catch(function () {
      openModal('<h1>My story</h1><p>As an immigrant who has built a career across continents, I bring a unique perspective on resilience and adaptation.</p>');
    });
  });

  // --- Insights: posts/index.json -> list, each post is a markdown file ---
  var grid = $('#insights-grid');
  fetch('posts/index.json').then(function (r) { return r.ok ? r.json() : []; }).then(function (posts) {
    if (!Array.isArray(posts) || !posts.length) return;
    grid.innerHTML = '';
    posts.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'post';
      var date = p.date ? '<time>' + p.date + '</time>' : '';
      b.innerHTML = date + '<h3></h3><p></p>';
      b.querySelector('h3').textContent = p.title || 'Untitled';
      b.querySelector('p').textContent = p.summary || '';
      b.addEventListener('click', function () {
        loadMarkdown('posts/' + p.file).then(function (t) { openModal(md(t)); }).catch(function () { openModal('<h2>Post unavailable</h2><p>This post could not be loaded.</p>'); });
      });
      grid.appendChild(b);
    });
  }).catch(function () { /* keep the empty state */ });

  // --- Copy email ---
  var copyBtn = $('#copy-email');
  var emailEl = $('#email');
  copyBtn.addEventListener('click', function () {
    var done = function () { copyBtn.textContent = 'Copied'; setTimeout(function () { copyBtn.textContent = 'Copy address'; }, 1800); };
    var fallback = function () {
      var rng = document.createRange(); rng.selectNodeContents(emailEl);
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(rng);
      copyBtn.textContent = 'Press Ctrl+C';
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(emailEl.textContent).then(done, fallback);
    else fallback();
  });
})();
