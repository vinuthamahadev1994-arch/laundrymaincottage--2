(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var WA = '919742111147';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


  /* ---- demo-image fallback: shown only when a real image file is missing ---- */
  var ICONS = 'assets/demo/icons/';
  function demoFor(src) {
    var m = src.split('?')[0].match(/([^\/]+)\.(jpg|jpeg|png|webp|svg)$/i);
    if (!m) return null;
    var name = m[1];
    if (/(^|\/)(icons|wp-content)\//.test(src)) return ICONS + name + '.svg';
    return 'assets/demo/' + name + '.svg';
  }
  function useDemo(img) {
    if (img.dataset.demo) return;
    var d = demoFor(img.getAttribute('src') || '');
    if (!d) return;
    img.dataset.demo = '1';
    img.removeAttribute('srcset');
    img.src = d;
  }
  $$('img').forEach(function (img) {
    img.addEventListener('error', function () { useDemo(img); });
    if (img.complete && img.naturalWidth === 0 && !/\.svg(\?|$)/i.test(img.currentSrc || img.src)) useDemo(img);
  });

  /* ---- sticky nav shadow ---- */
  var nav = $('.nav');
  var onScroll = function () { nav.classList.toggle('is-stuck', window.scrollY > 24); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---- dialogs (menu + booking) ---- */
  var menu = $('#menu'), booking = $('#booking');
  function open(d) { if (d.showModal) { d.showModal(); document.documentElement.style.overflow = 'hidden'; } else { d.setAttribute('open', ''); } }
  function close(d) { if (d.close) d.close(); else d.removeAttribute('open'); }
  [menu, booking].forEach(function (d) {
    d.addEventListener('close', function () { document.documentElement.style.overflow = ''; });
    d.addEventListener('click', function (e) {
      if (e.target === d && d === booking) close(d);           // backdrop click
      if (e.target.closest('[data-close]')) close(d);
      if (d === menu && e.target.closest('a[href^="#"]')) close(d);
    });
  });
  $$('[data-open-menu]').forEach(function (b) { b.addEventListener('click', function () { open(menu); }); });
  $$('[data-open-booking]').forEach(function (b) { b.addEventListener('click', function () { if (menu.open) close(menu); open(booking); }); });

  /* ---- hero collage rotation ---- */
  var frames = $$('.frame'), dots = $$('.hero__dots button'), tag = $('#hero-tag');
  var tags = ['Fall in Love with Freshness!', 'Crisp Care for Every Garment!', 'Free Doorstep Pickup & Delivery!'];
  var front = 0, timer;
  function show(n) {
    front = n;
    frames.forEach(function (f, i) { f.dataset.pos = (i - n + 3) % 3; });
    dots.forEach(function (d, i) { d.setAttribute('aria-selected', i === n ? 'true' : 'false'); });
    tag.textContent = tags[n];
  }
  function play() { if (reduce) return; stop(); timer = setInterval(function () { show((front + 1) % 3); }, 5000); }
  function stop() { clearInterval(timer); }
  dots.forEach(function (d, i) { d.addEventListener('click', function () { show(i); play(); }); });
  var stage = $('.hero__stage');
  stage.addEventListener('mouseenter', stop); stage.addEventListener('mouseleave', play);
  stage.addEventListener('focusin', stop); stage.addEventListener('focusout', play);
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : play(); });
  play();

  /* ---- expanding service panels ---- */
  var items = $$('.svc__item');
  function activate(item) {
    items.forEach(function (it) {
      var on = it === item;
      it.classList.toggle('is-active', on);
      $('.svc__tab', it).setAttribute('aria-expanded', on ? 'true' : 'false');
    });
  }
  var canHover = window.matchMedia('(hover:hover) and (min-width:761px)').matches;
  items.forEach(function (it) {
    $('.svc__tab', it).addEventListener('click', function () { activate(it); });
    $('.svc__tab', it).addEventListener('focus', function () { activate(it); });
    if (canHover) it.addEventListener('mouseenter', function () { activate(it); });
  });

  /* ---- service guide ---- */
  var out = $('#guide-out');
  $$('#guide .guide__chips button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#guide .guide__chips button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var svc = b.dataset.svc;
      var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Hi Laundry Cottage, I would like to book ' + svc + '.');
      out.innerHTML = '';
      out.appendChild(document.createTextNode('We suggest: ' + svc + ' — '));
      var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Book Pickup →';
      out.appendChild(a);
      var idx = items.findIndex ? items.findIndex(function (it) { return $('h3', it).textContent === svc; }) : -1;
      if (idx > -1) activate(items[idx]);
    });
  });

  /* ---- solutions list + image preview ---- */
  var sols = $$('.sol__item'), imgs = $$('#sol-stack img');
  function setSol(item) {
    sols.forEach(function (s) {
      var on = s === item;
      s.classList.toggle('is-active', on);
      $('.sol__btn', s).setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    imgs.forEach(function (im, i) { im.classList.toggle('is-on', i === +item.dataset.img); });
  }
  sols.forEach(function (s) {
    $('.sol__btn', s).addEventListener('click', function () { setSol(s); });
    s.addEventListener('mouseenter', function () { if (window.matchMedia('(hover:hover)').matches) setSol(s); });
  });

  /* ---- scroll reveal ---- */
  $$('.why__tiles li').forEach(function (li, i) { li.style.setProperty('--i', i % 4); });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    $$('.reveal, .pickup').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal, .pickup').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- forms -> WhatsApp ---- */
  var date = $('#f-date');
  if (date) date.min = new Date().toISOString().slice(0, 10);

  function send(form, lines, note) {
    var ok = true;
    $$('[required]', form).forEach(function (f) {
      var bad = !f.value.trim();
      f.classList.toggle('err', bad); f.setAttribute('aria-invalid', bad);
      if (bad) ok = false;
    });
    if (!ok) { if (note) note.textContent = 'Please fill in your name and phone number.'; $$('.err', form)[0].focus(); return false; }
    var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.filter(Boolean).join('\n'));
    window.open(url, '_blank', 'noopener');
    if (note) note.textContent = 'Thank you! WhatsApp has opened with your details — just press send.';
    return true;
  }
  var enquiry = $('#enquiry');
  enquiry.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = enquiry.elements;
    send(enquiry, [
      'Hi Laundry Cottage, I would like to book a pickup.',
      'Name: ' + f.name.value, 'Phone: ' + f.phone.value,
      f.service.value && 'Service: ' + f.service.value,
      f.address.value && 'Pickup address: ' + f.address.value,
      f.date.value && 'Preferred date: ' + f.date.value,
      f.message.value && 'Message: ' + f.message.value
    ], $('#form-note'));
  });
  var popup = $('#popup-form');
  popup.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = popup.elements;
    if (send(popup, [
      'Hi Laundry Cottage, I would like to book a free pickup.',
      'Name: ' + f.name.value, 'Phone: ' + f.phone.value,
      f.email.value && 'Email: ' + f.email.value,
      f.message.value && 'Message: ' + f.message.value
    ])) close(booking);
  });
})();
