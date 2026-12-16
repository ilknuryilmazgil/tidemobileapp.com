(function () {
  'use strict';
  var KEY = 'tide-demo-bayi-v1';
  var S = window.SEED;
  var VAT = 0.20;
  var app = document.getElementById('app');
  var st;

  /* ---------- durum ---------- */
  function fresh() {
    var now = Date.now();
    var products = S.products.map(function (p) { return Object.assign({}, p); });
    var dealers = S.dealers.map(function (d) { return Object.assign({}, d); });
    var orders = S.orders.map(function (o) {
      var dealer = dealers.find(function (d) { return d.id === o.dealer; });
      var t = now - o.daysAgo * 86400000 - 3 * 3600000;
      var items = o.items.map(function (it) {
        var p = products.find(function (x) { return x.id === it.p; });
        return { p: it.p, q: it.q, price: round2(p.list * (1 - dealer.discount)) };
      });
      var hist = [{ s: 'yeni', t: t }];
      var order = ['yeni', 'hazir', 'sevk', 'teslim'];
      if (o.status === 'onay') hist = [{ s: 'onay', t: t }];
      else for (var i = 1; i <= order.indexOf(o.status); i++) hist.push({ s: order[i], t: t + i * 9 * 3600000 });
      return { id: o.id, no: o.no, dealer: o.dealer, t: t, status: o.status, note: o.note, items: items, hist: hist };
    });
    return { lang: (navigator.language || 'tr').slice(0, 2) === 'tr' ? 'tr' : 'en', role: null, dealer: null, cart: {}, cartNote: '', products: products, dealers: dealers, orders: orders, outbox: [], seq: 154 };
  }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.products && s.orders) return s; } catch (e) {}
    return fresh();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  st = load();
  var urlLang = new URLSearchParams(location.search).get('lang');
  if (urlLang === 'tr' || urlLang === 'en') st.lang = urlLang;

  /* ---------- yardımcılar ---------- */
  function round2(n) { return Math.round(n * 100) / 100; }
  function t(k, v) { var s = (window.I18N[st.lang][k] || k); if (v) Object.keys(v).forEach(function (x) { s = s.split('{' + x + '}').join(v[x]); }); return s; }
  function money(n) { return new Intl.NumberFormat(st.lang === 'tr' ? 'tr-TR' : 'en-GB', { style: 'currency', currency: 'TRY', minimumFractionDigits: 2 }).format(n); }
  function pctTxt(n) { var v = Math.round(n * 100); return st.lang === 'tr' ? '%' + v : v + '%'; }
  function num(n) { return new Intl.NumberFormat(st.lang === 'tr' ? 'tr-TR' : 'en-GB').format(n); }
  function dt(ms) { return new Intl.DateTimeFormat(st.lang === 'tr' ? 'tr-TR' : 'en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(ms)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function prod(id) { return st.products.find(function (p) { return p.id === id; }); }
  function dealerOf(id) { return st.dealers.find(function (d) { return d.id === id; }); }
  function pname(p) { return p[st.lang]; }
  function unitName(p) { return st.lang === 'tr' ? p.unit : ({ adet: 'pcs', boy: 'lengths' })[p.unit] || p.unit; }
  function totals(items) {
    var sub = items.reduce(function (s, it) { return s + it.q * it.price; }, 0);
    sub = round2(sub); var vat = round2(sub * VAT);
    return { sub: sub, vat: vat, total: round2(sub + vat) };
  }
  function openAmount(dealerId) {
    return st.orders.filter(function (o) { return o.dealer === dealerId && (o.status === 'yeni' || o.status === 'hazir' || o.status === 'onay'); })
      .reduce(function (s, o) { return s + totals(o.items).total; }, 0);
  }
  function badge(s) { return '<span class="badge b-' + s + '">' + t('st_' + s) + '</span>'; }
  function icon(name) {
    var p = {
      box: '<path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M3 7v10l9 4 9-4V7"/><path d="M12 11v10"/>',
      cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.2a1 1 0 0 0 1 .8h9.7a1 1 0 0 0 1-.8L21 7H6"/>',
      list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
      stock: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
      users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
      mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
      out: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4"/><path d="M10 17l-5-5 5-5M5 12h11"/>',
      arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
      back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
      dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
      minus: '<path d="M5 12h14"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>'
    }[name];
    return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
  }
  function toast(msg) {
    document.querySelectorAll('.toast').forEach(function (x) { x.remove(); });
    var el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
    document.body.appendChild(el); setTimeout(function () { el.classList.add('show'); }, 10);
    setTimeout(function () { el.classList.remove('show'); setTimeout(function () { el.remove(); }, 300); }, 2600);
  }
  function mail(to, subject, body) { st.outbox.unshift({ to: to, subject: subject, body: body, t: Date.now() }); }
  function go(h) { if (location.hash === h) render(); else location.hash = h; }

  /* ---------- iskelet ---------- */
  function shell(nav, main) {
    var who = st.role === 'dealer' ? dealerOf(st.dealer).name : t('asMaker');
    return '<div class="demo-bar"><span><span class="hide-s">' + t('demo') + '</span><span class="show-s">' + t('demoShort') + '</span></span><button class="link" data-act="reset">' + t('reset') + '</button></div>' +
      '<header class="top"><div class="brand"><span class="mark" aria-hidden="true"></span><div><strong>' + esc(S.company[st.lang]) + '</strong><small>' + esc(who) + '</small></div></div>' +
      '<div class="top-r"><button class="chip" data-act="lang">' + t('lang') + '</button><button class="chip" data-act="logout" aria-label="' + t('logout') + '">' + icon('out') + '<span class="hide-s">' + t('logout') + '</span></button></div></header>' +
      '<div class="layout"><nav class="side" aria-label="Menu">' + nav + '</nav><main class="main" id="main" tabindex="-1">' + main + '</main></div>' +
      '<footer class="foot">' + t('footer') + '</footer>';
  }
  function navLink(h, ic, label, count) {
    var on = location.hash.indexOf(h) === 0;
    return '<a href="' + h + '" class="nav' + (on ? ' on' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + icon(ic) + '<span>' + label + '</span>' + (count ? '<b class="cnt">' + count + '</b>' : '') + '</a>';
  }
  function dealerNav() {
    var n = Object.keys(st.cart).length;
    return navLink('#/bayi/urunler', 'box', t('catalog')) + navLink('#/bayi/sepet', 'cart', t('cart'), n) + navLink('#/bayi/siparisler', 'list', t('myOrders'));
  }
  function makerNav() {
    var w = st.orders.filter(function (o) { return o.status === 'yeni' || o.status === 'onay'; }).length;
    return navLink('#/uretici/siparisler', 'list', t('orders'), w) + navLink('#/uretici/stok', 'stock', t('stock')) + navLink('#/uretici/bayiler', 'users', t('dealers')) + navLink('#/uretici/eposta', 'mail', t('outboxNav'), st.outbox.length);
  }

  /* ---------- giriş ---------- */
  function vLogin() {
    var opts = st.dealers.map(function (d) { return '<option value="' + d.id + '">' + esc(d.name) + '</option>'; }).join('');
    return '<div class="demo-bar"><span><span class="hide-s">' + t('demo') + '</span><span class="show-s">' + t('demoShort') + '</span></span><button class="link" data-act="lang">' + t('lang') + '</button></div>' +
      '<main class="login" id="main"><div class="login-in"><p class="eyebrow">' + esc(S.company[st.lang]) + '</p><h1>' + t('loginTitle') + '</h1><p class="lead">' + t('loginLead') + '</p>' +
      '<div class="login-grid"><form class="card login-card" data-form="dealer"><h2>' + t('asDealer') + '</h2><p>' + t('asDealerSub') + '</p>' +
      '<label class="fld"><span>' + t('choose') + '</span><select name="d">' + opts + '</select></label><button class="btn" type="submit">' + t('enter') + icon('arrow') + '</button></form>' +
      '<form class="card login-card alt" data-form="maker"><h2>' + t('asMaker') + '</h2><p>' + t('asMakerSub') + '</p><button class="btn" type="submit">' + t('enter') + icon('arrow') + '</button></form></div>' +
      '<p class="foot-s">' + t('footer') + '</p></div></main>';
  }

  /* ---------- bayi ---------- */
  var filt = { cat: 'all', q: '' };
  function creditBox() {
    var d = dealerOf(st.dealer); var used = d.balance + openAmount(d.id); var av = Math.max(0, d.limit - used);
    var pct = Math.min(100, Math.round(used / d.limit * 100));
    return '<div class="credit"><div><small>' + t('limit') + '</small><b>' + money(d.limit) + '</b></div><div><small>' + t('balance') + '</small><b>' + money(used) + '</b></div><div><small>' + t('available') + '</small><b class="' + (av < d.limit * 0.15 ? 'warn' : '') + '">' + money(av) + '</b></div>' +
      '<div class="bar" role="img" aria-label="' + pct + '%"><i style="width:' + pct + '%"></i></div></div>';
  }
  function vCatalog() {
    var d = dealerOf(st.dealer);
    var cats = '<div class="tabs" role="tablist">' + [{ id: 'all', tr: t('all'), en: t('all') }].concat(S.categories).map(function (c) {
      return '<button role="tab" aria-selected="' + (filt.cat === c.id) + '" class="tab' + (filt.cat === c.id ? ' on' : '') + '" data-cat="' + c.id + '">' + esc(c[st.lang]) + '</button>';
    }).join('') + '</div>';
    var q = filt.q.toLocaleLowerCase(st.lang);
    var list = st.products.filter(function (p) { return (filt.cat === 'all' || p.cat === filt.cat) && (!q || (pname(p) + ' ' + p.sku).toLocaleLowerCase(st.lang).indexOf(q) > -1); });
    var cards = list.map(function (p) {
      var price = round2(p.list * (1 - d.discount)); var inCart = st.cart[p.id];
      var stock = p.stock <= 0 ? '<span class="sk out">' + t('outStock') + '</span>' : p.stock < p.pack * 10 ? '<span class="sk low">' + t('low') + ': ' + num(p.stock) + '</span>' : '<span class="sk">' + t('inStock') + ': ' + num(p.stock) + '</span>';
      return '<article class="card prod"><div class="prod-h"><span class="sku">' + p.sku + '</span>' + stock + '</div><h3>' + esc(pname(p)) + '</h3>' +
        '<div class="price"><s>' + t('listPrice') + ' ' + money(p.list) + '</s><b>' + money(price) + '</b><small>/ ' + unitName(p) + ', ' + t('vatEx') + '</small></div>' +
        '<div class="prod-f"><small>' + t('perPack') + ': ' + p.pack + ' ' + unitName(p) + '</small>' +
        (inCart ? '<a class="btn ghost sm" href="#/bayi/sepet">' + t('added') + ' · ' + num(inCart) + '</a>' : '<button class="btn sm" data-add="' + p.id + '">' + t('add') + '</button>') + '</div></article>';
    }).join('') || '<p class="muted">' + t('none') + '</p>';
    return '<div class="page-h"><h1>' + t('catalog') + '</h1><p class="muted">' + d.name + ' · ' + t('discount') + ' ' + pctTxt(d.discount) + '</p></div>' + creditBox() +
      '<div class="tools"><label class="search"><span class="sr">' + t('search') + '</span><input type="search" id="q" placeholder="' + t('search') + '" value="' + esc(filt.q) + '"></label></div>' + cats + '<div class="grid">' + cards + '</div>';
  }
  function cartItems() {
    var d = dealerOf(st.dealer);
    return Object.keys(st.cart).map(function (id) { var p = prod(id); return { p: id, q: st.cart[id], price: round2(p.list * (1 - d.discount)) }; });
  }
  function vCart() {
    var items = cartItems(); var d = dealerOf(st.dealer);
    if (!items.length) return '<div class="page-h"><h1>' + t('cart') + '</h1></div><div class="card empty"><p>' + t('empty') + '</p><a class="btn" href="#/bayi/urunler">' + t('catalog') + icon('arrow') + '</a></div>';
    var tt = totals(items); var over = d.balance + openAmount(d.id) + tt.total > d.limit;
    var rows = items.map(function (it) {
      var p = prod(it.p); var warn = it.q > p.stock ? '<small class="warn-t">' + t('partial', { s: num(Math.max(0, p.stock)) }) + '</small>' : '';
      return '<div class="line"><div class="line-n"><span class="sku">' + p.sku + '</span><b>' + esc(pname(p)) + '</b><small>' + money(it.price) + ' / ' + unitName(p) + '</small>' + warn + '</div>' +
        '<div class="qty"><button class="qb" data-dec="' + p.id + '" aria-label="-' + p.pack + '">' + icon('minus') + '</button><input inputmode="numeric" data-qty="' + p.id + '" value="' + it.q + '" aria-label="' + t('qty') + '"><button class="qb" data-inc="' + p.id + '" aria-label="+' + p.pack + '">' + icon('plus') + '</button></div>' +
        '<b class="line-t">' + money(round2(it.q * it.price)) + '</b><button class="qb rm" data-rm="' + p.id + '" aria-label="x">' + icon('x') + '</button></div>';
    }).join('');
    return '<div class="page-h"><h1>' + t('cart') + '</h1><p class="muted">' + t('packRule') + '</p></div><div class="cart-l"><div class="card">' + rows + '</div>' +
      '<aside class="card sum"><dl><dt>' + t('subtotal') + '</dt><dd>' + money(tt.sub) + '</dd><dt>' + t('vat') + '</dt><dd>' + money(tt.vat) + '</dd><dt class="tot">' + t('total') + '</dt><dd class="tot">' + money(tt.total) + '</dd></dl>' +
      (over ? '<p class="alert">' + t('overLimit') + '</p>' : '') +
      '<label class="fld"><span>' + t('note') + '</span><textarea id="note" rows="2" placeholder="' + t('notePh') + '">' + esc(st.cartNote) + '</textarea></label>' +
      '<button class="btn wide" data-act="place">' + t('place') + icon('arrow') + '</button></aside></div>';
  }
  function orderRows(list, base, showDealer) {
    if (!list.length) return '<p class="muted card">' + t('none') + '</p>';
    return '<div class="card tbl-w"><table class="tbl orders"><thead><tr><th>' + t('orderNo') + '</th><th>' + t('date') + '</th>' + (showDealer ? '<th>' + t('dealer') + '</th>' : '') + '<th>' + t('items') + '</th><th class="r">' + t('amount') + '</th><th>' + t('status') + '</th></tr></thead><tbody>' +
      list.map(function (o) {
        return '<tr data-go="' + base + o.id + '" tabindex="0"><td class="c-no"><a href="' + base + o.id + '">' + o.no + '</a></td><td class="c-dt">' + dt(o.t) + '</td>' + (showDealer ? '<td class="c-dl">' + esc(dealerOf(o.dealer).name) + '</td>' : '') + '<td class="c-it">' + o.items.length + '</td><td class="r c-am">' + money(totals(o.items).total) + '</td><td class="c-st">' + badge(o.status) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function sorted(list) { return list.slice().sort(function (a, b) { return b.t - a.t; }); }
  function vMyOrders() {
    return '<div class="page-h"><h1>' + t('myOrders') + '</h1></div>' + orderRows(sorted(st.orders.filter(function (o) { return o.dealer === st.dealer; })), '#/bayi/siparis/', false);
  }
  function orderDetail(o, maker) {
    var tt = totals(o.items); var d = dealerOf(o.dealer);
    var lines = o.items.map(function (it) { var p = prod(it.p); return '<tr><td><span class="sku">' + p.sku + '</span> ' + esc(pname(p)) + '</td><td class="r">' + num(it.q) + ' ' + unitName(p) + '</td><td class="r">' + money(it.price) + '</td><td class="r">' + money(round2(it.q * it.price)) + '</td></tr>'; }).join('');
    var hist = o.hist.slice().reverse().map(function (h) { return '<li>' + badge(h.s) + '<span>' + dt(h.t) + '</span></li>'; }).join('');
    var acts = '';
    if (maker) {
      var nx = { onay: [['yeni', 'approve'], ['iptal', 'cancel']], yeni: [['hazir', 'prepare'], ['iptal', 'cancel']], hazir: [['sevk', 'ship']], sevk: [['teslim', 'deliver']] }[o.status] || [];
      acts = nx.length ? '<div class="acts"><span class="muted">' + t('setStatus') + '</span>' + nx.map(function (x) { return '<button class="btn sm' + (x[0] === 'iptal' ? ' ghost' : '') + '" data-status="' + x[0] + '">' + t(x[1]) + '</button>'; }).join('') + '</div>' : '';
    } else {
      acts = '<div class="acts"><button class="btn sm ghost" data-act="reorder">' + t('reorder') + '</button></div>';
    }
    return '<a class="back" href="' + (maker ? '#/uretici/siparisler' : '#/bayi/siparisler') + '">' + icon('back') + t('back') + '</a>' +
      '<div class="page-h row"><div><h1>' + o.no + '</h1><p class="muted">' + esc(d.name) + ' · ' + dt(o.t) + '</p></div>' + badge(o.status) + '</div>' + acts +
      '<div class="cart-l"><div class="card tbl-w"><table class="tbl"><thead><tr><th>' + t('product') + '</th><th class="r">' + t('qty') + '</th><th class="r">' + t('unitPrice') + '</th><th class="r">' + t('lineTotal') + '</th></tr></thead><tbody>' + lines + '</tbody></table>' +
      (o.note ? '<p class="note"><b>' + t('note') + ':</b> ' + esc(o.note) + '</p>' : '') + '</div>' +
      '<aside class="card sum"><dl><dt>' + t('subtotal') + '</dt><dd>' + money(tt.sub) + '</dd><dt>' + t('vat') + '</dt><dd>' + money(tt.vat) + '</dd><dt class="tot">' + t('total') + '</dt><dd class="tot">' + money(tt.total) + '</dd></dl><h3>' + t('history') + '</h3><ul class="hist">' + hist + '</ul></aside></div>';
  }

  /* ---------- üretici ---------- */
  var mfilt = 'all';
  function vMakerOrders() {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var m0 = new Date(today.getFullYear(), today.getMonth(), 1).getTime();
    var k = [
      [t('today'), st.orders.filter(function (o) { return o.t >= today.getTime(); }).length],
      [t('waiting'), st.orders.filter(function (o) { return o.status === 'onay'; }).length],
      [t('toShip'), st.orders.filter(function (o) { return o.status === 'yeni' || o.status === 'hazir'; }).length],
      [t('month'), money(st.orders.filter(function (o) { return o.t >= m0 && o.status !== 'iptal'; }).reduce(function (s, o) { return s + totals(o.items).total; }, 0))]
    ].map(function (x) { return '<div class="kpi"><small>' + x[0] + '</small><b>' + x[1] + '</b></div>'; }).join('');
    var sts = ['all', 'onay', 'yeni', 'hazir', 'sevk', 'teslim', 'iptal'];
    var tabs = '<div class="tabs" role="tablist">' + sts.map(function (s) { return '<button role="tab" aria-selected="' + (mfilt === s) + '" class="tab' + (mfilt === s ? ' on' : '') + '" data-mf="' + s + '">' + (s === 'all' ? t('all') : t('st_' + s)) + '</button>'; }).join('') + '</div>';
    var list = sorted(st.orders.filter(function (o) { return mfilt === 'all' || o.status === mfilt; }));
    return '<div class="page-h row"><h1>' + t('orders') + '</h1><button class="btn sm ghost" data-act="excel">' + icon('dl') + t('excel') + '</button></div><div class="kpis">' + k + '</div>' + tabs + orderRows(list, '#/uretici/siparis/', true);
  }
  function vStock() {
    var rows = st.products.map(function (p) {
      return '<tr><td><span class="sku">' + p.sku + '</span> ' + esc(pname(p)) + '</td><td class="r">' + money(p.list) + '</td><td class="r"><input class="inp-s" inputmode="numeric" data-stock="' + p.id + '" value="' + p.stock + '" aria-label="' + t('stock') + ' ' + p.sku + '"></td><td>' + unitName(p) + '</td></tr>';
    }).join('');
    return '<div class="page-h row"><h1>' + t('stock') + '</h1><button class="btn sm" data-act="savestock">' + t('save') + '</button></div><div class="card tbl-w"><table class="tbl"><thead><tr><th>' + t('product') + '</th><th class="r">' + t('listPrice') + '</th><th class="r">' + t('stock') + '</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }
  function vDealers() {
    var rows = st.dealers.map(function (d) {
      var used = d.balance + openAmount(d.id);
      return '<tr><td><b>' + esc(d.name) + '</b><br><small class="muted">' + d.email + '</small></td><td>' + d.city + '</td><td class="r">' + pctTxt(d.discount) + '</td><td class="r">' + money(d.limit) + '</td><td class="r' + (used > d.limit ? ' warn' : '') + '">' + money(used) + '</td></tr>';
    }).join('');
    return '<div class="page-h"><h1>' + t('dealers') + '</h1></div><div class="card tbl-w"><table class="tbl"><thead><tr><th>' + t('dealer') + '</th><th>' + t('city') + '</th><th class="r">' + t('discount') + '</th><th class="r">' + t('limit') + '</th><th class="r">' + t('balance') + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }
  function vOutbox() {
    var list = st.outbox.map(function (m) { return '<article class="card mail"><div class="mail-h"><b>' + esc(m.subject) + '</b><small>' + dt(m.t) + '</small></div><small class="muted">' + t('to') + ': ' + esc(m.to) + '</small><p>' + esc(m.body) + '</p></article>'; }).join('');
    return '<div class="page-h"><h1>' + t('outbox') + '</h1></div>' + (list || '<p class="muted card">' + t('noMail') + '</p>');
  }

  /* ---------- eylemler ---------- */
  function addToCart(id, q) {
    var p = prod(id); var cur = st.cart[id] || 0; var n = Math.max(0, cur + q);
    if (n === 0) delete st.cart[id]; else st.cart[id] = n; save();
  }
  function setQty(id, v) {
    var p = prod(id); var n = parseInt(String(v).replace(/\D/g, ''), 10) || 0;
    n = Math.ceil(n / p.pack) * p.pack; if (n <= 0) delete st.cart[id]; else st.cart[id] = n; save();
  }
  function placeOrder() {
    var items = cartItems(); if (!items.length) return;
    var d = dealerOf(st.dealer); var tt = totals(items);
    var over = d.balance + openAmount(d.id) + tt.total > d.limit;
    var no = 'SP-2026-' + String(st.seq++).padStart(4, '0');
    var s = over ? 'onay' : 'yeni';
    var o = { id: 'o' + Date.now(), no: no, dealer: d.id, t: Date.now(), status: s, note: (document.getElementById('note') || {}).value || '', items: items, hist: [{ s: s, t: Date.now() }] };
    st.orders.push(o);
    items.forEach(function (it) { var p = prod(it.p); p.stock = Math.max(0, p.stock - it.q); });
    mail(S.managerEmail, t('mailNewMaker', { no: no, d: d.name }), t('mailBodyNew', { d: d.name, n: items.length, t: money(tt.total) }));
    mail(d.email, t('mailNewDealer', { no: no }), t('mailBodyDealer', { no: no, t: money(tt.total) }));
    st.cart = {}; st.cartNote = ''; save();
    toast(t('sent', { no: no })); go('#/bayi/siparis/' + o.id);
  }
  function setStatus(o, s) {
    o.status = s; o.hist.push({ s: s, t: Date.now() });
    if (s === 'iptal') o.items.forEach(function (it) { var p = prod(it.p); p.stock += it.q; });
    var d = dealerOf(o.dealer);
    mail(d.email, t('mailStatus', { no: o.no, s: t('st_' + s) }), t('mailBodyStatus', { no: o.no, s: t('st_' + s) }));
    save(); toast(t('st_' + s)); render();
  }
  function exportExcel() {
    var rows = [];
    sorted(st.orders).forEach(function (o) {
      o.items.forEach(function (it) {
        var p = prod(it.p); var r = {};
        r[t('orderNo')] = o.no; r[t('date')] = new Date(o.t).toLocaleString(st.lang === 'tr' ? 'tr-TR' : 'en-GB'); r[t('dealer')] = dealerOf(o.dealer).name; r[t('status')] = t('st_' + o.status);
        r[t('code')] = p.sku; r[t('product')] = pname(p); r[t('qty')] = it.q; r[t('unitPrice')] = it.price; r[t('lineTotal')] = round2(it.q * it.price);
        rows.push(r);
      });
    });
    var ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [14, 18, 20, 16, 10, 30, 8, 12, 14].map(function (w) { return { wch: w }; });
    var wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, st.lang === 'tr' ? 'Siparisler' : 'Orders');
    XLSX.writeFile(wb, (st.lang === 'tr' ? 'siparisler-' : 'orders-') + new Date().toISOString().slice(0, 10) + '.xlsx');
  }

  /* ---------- yönlendirme ---------- */
  function render() {
    document.documentElement.lang = st.lang;
    document.title = t('loginTitle') + ' · Tide Technology';
    var h = location.hash || '#/';
    var m;
    if (!st.role || h === '#/') { if (st.role && h === '#/') return go(st.role === 'dealer' ? '#/bayi/urunler' : '#/uretici/siparisler'); app.innerHTML = vLogin(); return; }
    if (st.role === 'dealer') {
      var main;
      if (h === '#/bayi/sepet') main = vCart();
      else if (h === '#/bayi/siparisler') main = vMyOrders();
      else if ((m = h.match(/^#\/bayi\/siparis\/(\w+)$/))) { var o = st.orders.find(function (x) { return x.id === m[1] && x.dealer === st.dealer; }); main = o ? orderDetail(o, false) : vMyOrders(); }
      else main = vCatalog();
      app.innerHTML = shell(dealerNav(), main);
    } else {
      var mm;
      if (h === '#/uretici/stok') mm = vStock();
      else if (h === '#/uretici/bayiler') mm = vDealers();
      else if (h === '#/uretici/eposta') mm = vOutbox();
      else if ((m = h.match(/^#\/uretici\/siparis\/(\w+)$/))) { var o2 = st.orders.find(function (x) { return x.id === m[1]; }); mm = o2 ? orderDetail(o2, true) : vMakerOrders(); }
      else mm = vMakerOrders();
      app.innerHTML = shell(makerNav(), mm);
    }
  }
  window.addEventListener('hashchange', function () { render(); window.scrollTo(0, 0); var mn = document.getElementById('main'); if (mn) mn.focus({ preventScroll: true }); });

  app.addEventListener('submit', function (e) {
    var f = e.target.getAttribute('data-form'); if (!f) return; e.preventDefault();
    if (f === 'dealer') { st.role = 'dealer'; st.dealer = e.target.d.value; save(); go('#/bayi/urunler'); }
    else { st.role = 'maker'; save(); go('#/uretici/siparisler'); }
  });
  app.addEventListener('click', function (e) {
    var el = e.target.closest('button, tr[data-go]'); if (!el) return;
    var a = el.getAttribute('data-act');
    if (a === 'lang') { st.lang = st.lang === 'tr' ? 'en' : 'tr'; save(); render(); return; }
    if (a === 'reset') { var l = st.lang; st = fresh(); st.lang = l; save(); filt = { cat: 'all', q: '' }; mfilt = 'all'; go('#/'); return; }
    if (a === 'logout') { st.role = null; st.dealer = null; st.cart = {}; save(); go('#/'); return; }
    if (a === 'place') { placeOrder(); return; }
    if (a === 'excel') { exportExcel(); return; }
    if (a === 'savestock') {
      app.querySelectorAll('[data-stock]').forEach(function (i) { var p = prod(i.getAttribute('data-stock')); var v = parseInt(i.value.replace(/\D/g, ''), 10); if (!isNaN(v)) p.stock = v; });
      save(); toast(t('saved')); render(); return;
    }
    if (a === 'reorder') { var mo = location.hash.match(/siparis\/(\w+)/); var o = mo && st.orders.find(function (x) { return x.id === mo[1]; }); if (o) { o.items.forEach(function (it) { addToCart(it.p, it.q); }); go('#/bayi/sepet'); } return; }
    if (el.dataset.go && !e.target.closest('a')) { go(el.dataset.go); return; }
    if (el.dataset.add) { addToCart(el.dataset.add, prod(el.dataset.add).pack); render(); return; }
    if (el.dataset.inc) { addToCart(el.dataset.inc, prod(el.dataset.inc).pack); render(); return; }
    if (el.dataset.dec) { addToCart(el.dataset.dec, -prod(el.dataset.dec).pack); render(); return; }
    if (el.dataset.rm) { delete st.cart[el.dataset.rm]; save(); render(); return; }
    if (el.dataset.cat) { filt.cat = el.dataset.cat; render(); return; }
    if (el.dataset.mf) { mfilt = el.dataset.mf; render(); return; }
    if (el.dataset.status) { var ms = location.hash.match(/siparis\/(\w+)/); var os = ms && st.orders.find(function (x) { return x.id === ms[1]; }); if (os) setStatus(os, el.dataset.status); return; }
  });
  app.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches('tr[data-go]')) go(e.target.dataset.go); });
  app.addEventListener('input', function (e) {
    if (e.target.id === 'q') { filt.q = e.target.value; var pos = e.target.selectionStart; render(); var q = document.getElementById('q'); if (q) { q.focus(); q.setSelectionRange(pos, pos); } }
    if (e.target.id === 'note') { st.cartNote = e.target.value; save(); }
  });
  app.addEventListener('change', function (e) { if (e.target.dataset.qty) { setQty(e.target.dataset.qty, e.target.value); render(); } });
  render();
})();
