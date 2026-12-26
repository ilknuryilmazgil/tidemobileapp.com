/* TerraVisa kartı: pasaport defteri. Uygulamadaki defterin ve damgaların küçük hali.
   Görünür olunca bir damga basar, sayfayı çevirir, yeni sayfaları doldurur ve durur. Dokununca bir damga basar. */
(function () {
  var book = document.querySelector('[data-book]');
  if (!book || !book.animate) return;
  var DIR = 'assets/home/tv-defter/';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pages = [book.querySelector('.bk-top'), book.querySelector('.bk-bot')];
  var tool = book.querySelector('.bk-tool');
  // İlk iki sayfa HTML'de dolu: İtalya, Japonya. Sıra buradan sürer.
  var ORDER = ['fr', 'gr', 'tr', 'kr', 'es', 'nl', 'nz', 'th', 'pt', 'gb', 'it', 'jp'];
  var WIDE = { kr: 1, nl: 1, gb: 1 };
  var SLOTS = [[0, 'a'], [0, 'b'], [1, 'a']]; // alt sayfanın sağı ahşap damganın yeri
  var next = 0, slot = 2, busy = false, visible = false, left = 4, timer = 0, queued = false;

  function img(id) {
    var i = new Image();
    i.alt = ''; i.decoding = 'async'; i.className = 'bk-stamp' + (WIDE[id] ? ' is-wide' : ''); i.src = DIR + id + '.webp';
    return i;
  }
  var ready = null;
  function prepare() { ready = img(ORDER[next % ORDER.length]); return ready.decode ? ready.decode().catch(function () {}) : Promise.resolve(); }
  function done(a) { return a.finished.catch(function () {}); }

  function turn() {
    var bottom = pages[1], leaf = document.createElement('span'), back = document.createElement('span');
    var front = bottom.cloneNode(true);
    leaf.className = 'bk-leaf'; front.className = 'bk-page bk-face'; back.className = 'bk-page bk-face bk-back';
    leaf.appendChild(front); leaf.appendChild(back);
    if (reduce) { pages[0].textContent = ''; bottom.textContent = ''; return Promise.resolve(); }
    book.insertBefore(leaf, tool);
    bottom.textContent = '';
    return done(leaf.animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(180deg)' }], { duration: 900, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'forwards' }))
      .then(function () { pages[0].textContent = ''; leaf.remove(); });
  }

  function press() {
    var s = SLOTS[slot], page = pages[s[0]], el = ready;
    el.classList.add('is-' + s[1]);
    if (reduce) { page.appendChild(el); return Promise.resolve(); }
    el.style.opacity = 0; page.appendChild(el);
    // Damganın tabanı baskının ortasına gelir (alet görselinde taban merkezi: %50, %71)
    var cx = page.offsetLeft + el.offsetLeft + el.offsetWidth / 2, cy = page.offsetTop + el.offsetTop + el.offsetHeight / 2;
    var x = cx - tool.offsetLeft - tool.offsetWidth * 0.5, y = cy - tool.offsetTop - tool.offsetHeight * 0.71;
    var at = function (dx, dy, r, k) { return 'translate(' + (x + dx) + 'px,' + (y + dy) + 'px) rotate(' + r + 'deg) scale(' + k + ')'; };
    var rest = 'translate(0,0) rotate(0deg) scale(1)';
    var run = tool.animate([
      { transform: rest, offset: 0, easing: 'cubic-bezier(.4,0,.2,1)' },
      { transform: at(5, -26, 5, 1.08), offset: 0.36, easing: 'ease-in-out' },
      { transform: at(4, -28, 4, 1.08), offset: 0.45, easing: 'cubic-bezier(.6,0,.9,.5)' },
      { transform: at(0, 0, 0, 1), offset: 0.54, easing: 'linear' },
      { transform: at(0, 1, 0, 0.985), offset: 0.62, easing: 'cubic-bezier(.3,0,.3,1)' },
      { transform: at(4, -24, 4, 1.06), offset: 0.76, easing: 'cubic-bezier(.4,0,.2,1)' },
      { transform: rest, offset: 1 }
    ], { duration: 1420 });
    // Mürekkep, damga kâğıda değdiği anda çıkar: iki hareket aynı saatle başlar
    var ink = el.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 0.94, offset: 0.56 }, { opacity: 0.94, offset: 1 }], { duration: 1420, fill: 'forwards' });
    run.startTime = ink.startTime = document.timeline.currentTime;
    return done(run).then(function () { el.style.opacity = ''; ink.cancel(); });
  }

  function step() {
    if (busy) { queued = true; return; }
    busy = true; clearTimeout(timer);
    (ready ? Promise.resolve() : prepare())
      .then(function () { if (slot === 3) { return turn().then(function () { slot = 0; }); } })
      .then(press)
      .then(function () {
        slot++; next++; busy = false; prepare();
        if (queued) { queued = false; step(); } else plan(1500);
      });
  }
  function plan(ms) {
    clearTimeout(timer);
    if (reduce || !visible || left <= 0) return;
    timer = setTimeout(function () { if (document.hidden) { plan(1500); return; } left--; step(); }, ms);
  }

  book.addEventListener('click', step);
  book.classList.add('is-live');
  new IntersectionObserver(function (en) {
    visible = en[0].isIntersecting;
    if (visible) { if (!ready) prepare(); if (!busy) plan(900); } else clearTimeout(timer);
  }, { threshold: 0.6 }).observe(book);
})();
