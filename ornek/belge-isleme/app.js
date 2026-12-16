(function () {
  'use strict';
  var KEY = 'tide-demo-belge-v1';
  var S = window.SEED;
  var app = document.getElementById('app');
  var st;

  /* ---------- durum ---------- */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function fresh(lang) {
    var docs = clone(S.docs).map(function (d) { d.status = null; d.note = ''; d.ok = {}; d.hist = [{ s: 'in', t: d.received }]; return d; });
    return { lang: lang || ((navigator.language || 'tr').slice(0, 2) === 'tr' ? 'tr' : 'en'), started: false, docs: docs, orders: clone(S.orders), calc: { docs: 400, manual: 6, check: 1 } };
  }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.docs && s.orders) return s; } catch (e) {}
    return fresh();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  st = load();
  var urlLang = new URLSearchParams(location.search).get('lang');
  if (urlLang === 'tr' || urlLang === 'en') st.lang = urlLang;

  /* ---------- yardımcılar ---------- */
  function L(lang) { return window.I18N[lang || st.lang]; }
  function t(k, v, lang) { var s = L(lang)[k]; if (s == null) s = k; if (v) Object.keys(v).forEach(function (x) { s = String(s).split('{' + x + '}').join(v[x]); }); return s; }
  function loc(lang) { return (lang || st.lang) === 'tr' ? 'tr-TR' : 'en-GB'; }
  function r2(n) { return Math.round(n * 100) / 100; }
  function money(n, cur, lang, unit) {
    return new Intl.NumberFormat(loc(lang), { style: 'currency', currency: cur || 'TRY', minimumFractionDigits: 2, maximumFractionDigits: unit ? 4 : 2 }).format(n);
  }
  function num(n, lang) { return new Intl.NumberFormat(loc(lang), { maximumFractionDigits: 3 }).format(n); }
  function day(iso, lang) {
    if (!iso) return '';
    var d = new Date(iso.length === 10 ? iso + 'T12:00' : iso);
    if (isNaN(d)) return esc(iso);
    return (lang || st.lang) === 'tr' ? d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function unitName(u, lang) { return L(lang).qtyUnit[u] || u; }
  function docById(id) { return st.docs.find(function (d) { return d.id === id; }); }
  function orderByNo(no) { return st.orders.find(function (o) { return o.no === String(no || '').trim(); }); }
  function isInvoice(d) { return d.type !== 'irsaliye'; }
  function icon(name) {
    var p = {
      inbox: '<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5 5h14l2 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z"/>',
      list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
      dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', up: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
      chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
      back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
      ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', warn: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.01"/>',
      info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
      copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'
    }[name];
    return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
  }
  function toast(msg) {
    document.querySelectorAll('.toast').forEach(function (x) { x.remove(); });
    var el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
    document.body.appendChild(el); setTimeout(function () { el.classList.add('show'); }, 10);
    setTimeout(function () { el.classList.remove('show'); setTimeout(function () { el.remove(); }, 300); }, 2800);
  }
  function go(h) { if (location.hash === h) render(); else location.hash = h; }

  /* ---------- doğrulamalar ---------- */
  function vknValid(v) {
    v = String(v || '').replace(/\s/g, '');
    if (/^\d{11}$/.test(v)) return tcknValid(v);
    if (!/^\d{10}$/.test(v)) return false;
    var d = v.split('').map(Number), s = 0;
    for (var i = 0; i < 9; i++) {
      var tmp = (d[i] + 9 - i) % 10;
      if (tmp) { var x = (tmp * Math.pow(2, 9 - i)) % 9; s += x === 0 ? 9 : x; }
    }
    return (10 - (s % 10)) % 10 === d[9];
  }
  function tcknValid(v) {
    var d = v.split('').map(Number); if (d[0] === 0) return false;
    var o = d[0] + d[2] + d[4] + d[6] + d[8], e = d[1] + d[3] + d[5] + d[7];
    if (((o * 7 - e) % 10 + 10) % 10 !== d[9]) return false;
    return d.slice(0, 10).reduce(function (a, b) { return a + b; }, 0) % 10 === d[10];
  }
  function ibanValid(iban) {
    var s = String(iban || '').replace(/\s/g, '').toUpperCase();
    if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(s)) return false;
    if (s.slice(0, 2) === 'TR' && s.length !== 26) return false;
    s = s.slice(4) + s.slice(0, 4);
    var r = 0;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i), v = c >= 65 ? String(c - 55) : s[i];
      for (var j = 0; j < v.length; j++) r = (r * 10 + Number(v[j])) % 97;
    }
    return r === 1;
  }
  function ibanFmt(s) { return String(s || '').replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim(); }

  /* ---------- hesap ve eşleştirme ---------- */
  function numIn(n) { return st.lang === 'tr' ? String(n).replace('.', ',') : String(n); }
  function lineAmount(l) { return l.amount != null ? l.amount : r2(l.qty * l.price); }
  function totals(d) {
    if (!isInvoice(d)) return null;
    var net = 0, vat = 0;
    d.lines.forEach(function (l) { var a = lineAmount(l); net += a; vat += a * ((l.vatRate != null ? l.vatRate : d.vatRate || 0) / 100); });
    net -= d.allowance || 0;
    if (d.allowance && d.lines.length) vat -= (d.allowance * (d.vatRate || 0) / 100);
    net = r2(net); vat = r2(vat);
    return { net: net, vat: vat, total: r2(net + vat) };
  }
  function receiptFor(d, order) {
    if (!order) return null;
    var c = st.docs.filter(function (x) { return x.type === 'irsaliye' && x.orderRef === order.no && x.status !== 'red' && x.id !== d.id; });
    if (d.despatchRef) { var exact = c.find(function (x) { return x.no === d.despatchRef; }); if (exact) return exact; }
    return c[0] || null;
  }
  function analyse(d) {
    var order = orderByNo(d.orderRef);
    var rec = isInvoice(d) ? receiptFor(d, order) : null;
    var rows = [], over = 0, mism = false;
    if (order) {
      var seen = {};
      d.lines.forEach(function (l, i) {
        var ol = order.lines.find(function (x) { return x.code === l.code; });
        var rl = rec ? rec.lines.find(function (x) { return x.code === l.code; }) : null;
        var row = { i: i, code: l.code, name: l.name, ord: ol ? ol.qty : null, ordPrice: ol ? ol.price : null, rec: rl ? rl.qty : (rec ? 0 : null), qty: l.qty, price: l.price, flags: [] };
        if (!ol) { row.flags.push('m_extra'); if (isInvoice(d)) over += lineAmount(l); }
        else {
          seen[l.code] = 1;
          if (isInvoice(d)) {
            if (Math.abs(l.price - ol.price) > ol.price * 0.001) row.flags.push('m_price');
            var basis = rec ? row.rec : ol.qty;
            if (l.qty > basis + 1e-9) row.flags.push(rec ? 'm_qty' : 'm_over');
            over += lineAmount(l) - r2(Math.min(l.qty, basis) * ol.price);
          } else {
            if (l.qty < ol.qty - 1e-9) row.flags.push('m_short');
            if (l.qty > ol.qty + 1e-9) row.flags.push('m_over');
          }
        }
        rows.push(row);
      });
      order.lines.forEach(function (ol) {
        if (seen[ol.code]) return;
        rows.push({ code: ol.code, name: ol[d.lang] || ol.tr, ord: ol.qty, ordPrice: ol.price, rec: null, qty: 0, price: null, flags: [isInvoice(d) ? 'm_missing' : 'm_short'] });
      });
      mism = rows.some(function (r) { return r.flags.length; });
    }
    var tt = totals(d), sumOk = true;
    if (tt && d.stated) sumOk = Math.abs(tt.total - d.stated.total) < 0.011 && Math.abs(tt.net - d.stated.net) < 0.011;
    var foreign = !/^\d{10,11}$/.test(String(d.supplier.taxId || '').replace(/\s/g, ''));
    var vknOk = foreign ? null : vknValid(d.supplier.taxId);
    var ibanOk = d.supplier.iban ? ibanValid(d.supplier.iban) : null;
    var lowConf = Object.keys(d.conf || {}).filter(function (k) { return d.conf[k] < 90 && !(d.ok && d.ok[k]); });
    var vatRate = d.vatRate || 0;
    over = r2(over * (1 + vatRate / 100));
    if (over < 0.01) over = 0;
    return { order: order, rec: rec, rows: rows, mism: mism, over: over, tt: tt, sumOk: sumOk, vknOk: vknOk, foreign: foreign, ibanOk: ibanOk, lowConf: lowConf };
  }
  function autoStatus(d, a) {
    a = a || analyse(d);
    if (a.lowConf.length || !a.order) return 'kontrol';
    if (a.mism || !a.sumOk || a.vknOk === false || a.ibanOk === false) return 'fark';
    return 'uyumlu';
  }
  function status(d) { return d.status || autoStatus(d); }
  function badge(s) { return '<span class="badge b-' + s + '">' + t('st_' + s) + '</span>'; }
  function docAmount(d) { var tt = totals(d); return tt ? money(tt.total, d.cur) : '<span class="muted">–</span>'; }

  /* ---------- iskelet ---------- */
  function shell(main) {
    var n = st.docs.filter(function (d) { var s = status(d); return s === 'kontrol' || s === 'fark' || s === 'uyumlu'; }).length;
    var ex = st.docs.filter(function (d) { return d.status === 'onay'; }).length;
    var nav = navLink('#/belgeler', 'inbox', t('inbox'), n, ['#/belge/']) + navLink('#/siparisler', 'list', t('orders')) + navLink('#/aktarim', 'dl', t('exportNav'), ex) + navLink('#/rapor', 'chart', t('report'));
    return demoBar(true) +
      '<header class="top"><div class="brand"><span class="mark" aria-hidden="true"></span><div><strong>' + esc(S.company.name) + '</strong><small>' + t('eyebrow').split('·')[1].trim() + '</small></div></div>' +
      '<div class="top-r"><button class="chip" data-act="lang" lang="' + (st.lang === 'tr' ? 'en' : 'tr') + '">' + t('lang') + '</button></div></header>' +
      '<div class="layout"><nav class="side" aria-label="Menu">' + nav + '</nav><main class="main" id="main" tabindex="-1">' + main + '</main></div>' +
      '<footer class="foot">' + t('footer') + '</footer>';
  }
  function demoBar(reset) {
    return '<div class="demo-bar"><span><span class="hide-s">' + t('demo') + '</span><span class="show-s">' + t('demoShort') + '</span></span>' +
      (reset ? '<button class="link" data-act="reset">' + t('reset') + '</button>' : '<button class="link" data-act="lang">' + t('lang') + '</button>') + '</div>';
  }
  function navLink(h, ic, label, count, also) {
    var on = location.hash.indexOf(h) === 0 || (also || []).some(function (a) { return location.hash.indexOf(a) === 0; });
    return '<a href="' + h + '" class="nav' + (on ? ' on' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + icon(ic) + '<span>' + label + '</span>' + (count ? '<b class="cnt">' + count + '</b>' : '') + '</a>';
  }

  /* ---------- giriş ---------- */
  function vHome() {
    var steps = t('steps').map(function (s, i) { return '<li><span>0' + (i + 1) + '</span>' + esc(s) + '</li>'; }).join('');
    return demoBar(false) + '<main class="login" id="main" tabindex="-1"><div class="login-in">' +
      '<p class="eyebrow">' + t('eyebrow') + '</p><h1>' + t('h1') + '</h1><p class="lead">' + t('lead') + '</p>' +
      '<ol class="steps">' + steps + '</ol>' +
      '<p class="muted small">' + t('stepsNote') + '</p>' +
      '<a class="btn" href="#/belgeler">' + t('start') + icon('arrow') + '</a>' +
      '<p class="foot-s">' + t('footer') + '</p></div></main>';
  }

  /* ---------- gelen belgeler ---------- */
  function vInbox() {
    var rows = st.docs.slice().sort(function (a, b) { return a.received < b.received ? 1 : -1; }).map(function (d) {
      return '<tr data-go="#/belge/' + d.id + '" tabindex="0"><td class="c-ty">' + t('t_' + d.type) + (d.scanned ? ' <small class="muted">· ' + t('scanned') + '</small>' : '') + '</td>' +
        '<td class="c-fr">' + esc(d.supplier.name) + '</td><td class="c-no"><a href="#/belge/' + d.id + '">' + esc(d.no) + '</a></td>' +
        '<td class="c-dt">' + day(d.date) + '</td><td class="r c-am">' + docAmount(d) + '</td><td class="c-st">' + badge(status(d)) + '</td></tr>';
    }).join('');
    return '<div class="page-h"><h1>' + t('inbox') + '</h1></div>' +
      '<label class="drop" id="drop"><input type="file" id="file" accept=".xml,text/xml,application/xml,.pdf,image/*" class="sr">' +
      '<span class="drop-i">' + icon('up') + '</span><span><b>' + t('upload') + '</b><small>' + t('uploadHint') + '</small></span></label>' +
      '<p class="drop-x"><button class="linkbtn" data-act="sample">' + icon('dl') + t('sampleXml') + '</button></p>' +
      '<div class="card tbl-w"><table class="tbl docs"><thead><tr><th>' + t('colType') + '</th><th>' + t('colFrom') + '</th><th>' + t('colNo') + '</th><th>' + t('colDate') + '</th><th class="r">' + t('colAmount') + '</th><th>' + t('colStatus') + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  /* ---------- belge önizlemesi (belgenin kendi dilinde) ---------- */
  var P = {
    tr: { fatura: 'e-FATURA', irsaliye: 'e-İRSALİYE', irsaliyeScan: 'SEVK İRSALİYESİ', no_f: 'Fatura No', no_i: 'İrsaliye No', date: 'Düzenlenme Tarihi', order: 'Sipariş No', desp: 'İrsaliye No', buyer: 'SAYIN', vkn: 'VKN', vd: 'Vergi Dairesi',
      item: 'Mal / Hizmet', code: 'Kod', qty: 'Miktar', price: 'Birim Fiyat', amount: 'Tutar', net: 'Mal Hizmet Toplam Tutarı', vat: 'Hesaplanan KDV (%{r})', total: 'Ödenecek Tutar', due: 'Vade', iban: 'IBAN', plate: 'Araç Plaka', driver: 'Şoför', giver: 'Teslim Eden', taker: 'Teslim Alan', ship: 'Fiili Sevk Tarihi', prof: 'Senaryo', itype: 'Fatura Tipi' },
    en: { proforma: 'PROFORMA INVOICE', commercial: 'COMMERCIAL INVOICE', no_f: 'Invoice No', date: 'Date', order: 'Your PO', buyer: 'BUYER', vkn: 'VAT / Tax ID',
      item: 'Description', code: 'Item', hs: 'HS Code', qty: 'Qty', price: 'Unit Price', amount: 'Amount', net: 'Subtotal', total: 'Total', inco: 'Incoterms', pay: 'Payment terms', deliv: 'Delivery', bank: 'Bank details', iban: 'IBAN', swift: 'SWIFT' }
  };
  function mk(f, v) { return '<mark data-f="' + f + '">' + v + '</mark>'; }
  function vPreview(d) {
    var dl = d.lang === 'en' ? 'en' : 'tr', p = P[dl], inv = isInvoice(d), tt = totals(d);
    var title = d.type === 'irsaliye' ? (d.scanned ? p.irsaliyeScan : p.irsaliye) : p[d.type];
    var hs = d.lines.some(function (l) { return l.hs; });
    var head = '<div class="pp-h"><div><b>' + mk('supplier', esc(d.supplier.name)) + '</b><small>' + esc(d.supplier.address || '') + '</small>' +
      '<small>' + (d.supplier.taxOffice ? esc(d.supplier.taxOffice) + ' · ' : '') + p.vkn + ': ' + mk('taxId', esc(d.supplier.taxId)) + '</small></div>' +
      '<div class="pp-t">' + title + '</div></div>';
    var meta = '<dl class="pp-m"><dt>' + (inv ? p.no_f : p.no_i) + '</dt><dd>' + mk('no', esc(d.no)) + '</dd>' +
      '<dt>' + p.date + '</dt><dd>' + mk('date', day(d.date, dl)) + '</dd>' +
      (d.orderRef ? '<dt>' + p.order + '</dt><dd>' + mk('orderRef', esc(d.orderRef)) + '</dd>' : '') +
      (d.despatchRef ? '<dt>' + p.desp + '</dt><dd>' + mk('despatchRef', esc(d.despatchRef)) + '</dd>' : '') +
      (d.due ? '<dt>' + p.due + '</dt><dd>' + mk('due', day(d.due, dl)) + '</dd>' : '') +
      (d.shipDate ? '<dt>' + p.ship + '</dt><dd>' + day(d.shipDate, dl) + '</dd>' : '') +
      (d.profile ? '<dt>' + p.prof + '</dt><dd>' + esc(d.profile) + '</dd>' : '') + (d.invType ? '<dt>' + p.itype + '</dt><dd>' + esc(d.invType) + '</dd>' : '') +
      (d.uuid ? '<dt>ETTN</dt><dd class="ettn">' + esc(d.uuid) + '</dd>' : '') + '</dl>';
    var buyer = '<div class="pp-b"><small>' + p.buyer + '</small><b>' + esc(S.company.name) + '</b><small>' + esc(S.company.city) + (dl === 'en' ? ', Türkiye' : '') + ' · ' + p.vkn + ': ' + S.company.vkn + '</small></div>';
    var th = '<tr><th>' + p.code + '</th><th>' + p.item + '</th>' + (hs ? '<th>' + p.hs + '</th>' : '') + '<th class="r">' + p.qty + '</th>' + (inv ? '<th class="r">' + p.price + '</th><th class="r">' + p.amount + '</th>' : '') + '</tr>';
    var tr = d.lines.map(function (l, i) {
      return '<tr><td>' + esc(l.code) + '</td><td>' + esc(l.name) + '</td>' + (hs ? '<td>' + esc(l.hs || '') + '</td>' : '') +
        '<td class="r">' + mk('l' + i + '.qty', num(l.qty, dl) + ' ' + esc(unitName(l.unit, dl))) + '</td>' +
        (inv ? '<td class="r">' + mk('l' + i + '.price', money(l.price, d.cur, dl, true)) + '</td><td class="r">' + money(lineAmount(l), d.cur, dl) + '</td>' : '') + '</tr>';
    }).join('');
    var tot = '';
    if (inv) {
      var sv = d.stated || tt;
      tot = '<dl class="pp-s"><dt>' + p.net + '</dt><dd>' + mk('net', money(sv.net, d.cur, dl)) + '</dd>' +
        (d.vatRate ? '<dt>' + p.vat.replace('{r}', d.vatRate) + '</dt><dd>' + mk('vat', money(sv.vat, d.cur, dl)) + '</dd>' : '') +
        '<dt class="b">' + p.total + '</dt><dd class="b">' + mk('total', money(sv.total, d.cur, dl)) + '</dd></dl>';
    }
    var foot = '';
    if (d.incoterms) foot += '<p><b>' + p.inco + ':</b> ' + mk('incoterms', esc(d.incoterms)) + '</p>';
    if (d.payment) foot += '<p><b>' + p.pay + ':</b> ' + mk('payment', esc(d.payment)) + '</p>';
    if (d.delivery) foot += '<p><b>' + p.deliv + ':</b> ' + esc(d.delivery) + '</p>';
    if (d.supplier.iban) foot += '<p><b>' + (dl === 'en' ? p.bank + ' · ' : '') + p.iban + ':</b> ' + mk('iban', ibanFmt(d.supplier.iban)) + (d.supplier.swift ? ' · ' + p.swift + ': ' + esc(d.supplier.swift) : '') + '</p>';
    if (d.type === 'irsaliye') foot += '<p><b>' + p.plate + ':</b> ' + mk('vehicle', esc(d.vehicle || '')) + (d.driver ? ' · <b>' + p.driver + ':</b> ' + esc(d.driver) : '') + '</p><div class="pp-sig"><span>' + p.giver + '</span><span>' + p.taker + '</span></div>';
    return '<div class="paper' + (d.scanned ? ' scan' : '') + '" lang="' + dl + '">' + head + '<div class="pp-r">' + buyer + meta + '</div>' +
      '<table class="pp-l"><thead>' + th + '</thead><tbody>' + tr + '</tbody></table>' + tot + (foot ? '<div class="pp-f">' + foot + '</div>' : '') + '</div>' +
      (d.xml ? '<p class="muted small center">' + t('fromXml') + '</p>' : '');
  }

  /* ---------- belge ayrıntısı ---------- */
  function check(ok, text) { var c = ok === true ? 'ok' : ok === false ? 'bad' : 'neu'; return '<li class="ck ' + c + '">' + icon(ok === true ? 'ok' : ok === false ? 'warn' : 'info') + '<span>' + text + '</span></li>'; }
  function field(d, f, label, val, conf) {
    var low = d.conf && d.conf[f] < 90 && !(d.ok && d.ok[f]);
    var date = (f === 'date' || f === 'due') && /^\d{4}-\d{2}-\d{2}$/.test(val || '');
    var wide = f === 'iban' || f === 'supplier' || f === 'payment' || f === 'incoterms';
    return '<label class="fx' + (low ? ' low' : '') + (wide ? ' wide' : '') + '"><span>' + label + '</span><input' + (date ? ' type="date"' : '') + ' data-f="' + f + '" value="' + esc(val == null ? '' : val) + '"' + (d.status === 'aktarildi' ? ' readonly' : '') + '>' +
      (low ? '<small class="warn-t">' + t('lowConf', { p: d.conf[f] }) + ' <button class="linkbtn" data-act="okf" data-f="' + f + '">' + t('confirm') + '</button></small>' : (d.ok && d.ok[f] ? '<small class="ok-t">' + t('confirmed') + '</small>' : '')) + '</label>';
  }
  function vDoc(id) {
    var d = docById(id);
    if (!d) return vInbox();
    var a = analyse(d), s = status(d), inv = isInvoice(d), locked = d.status === 'aktarildi';
    /* kontroller */
    var ck = '';
    if (inv && a.tt) ck += check(a.sumOk, a.sumOk ? t('c_sum') : t('c_sumBad', { a: money(a.tt.total, d.cur), b: money((d.stated || a.tt).total, d.cur) }));
    ck += check(a.foreign ? null : a.vknOk, a.foreign ? t('c_vknForeign') : a.vknOk ? t('c_vkn') : t('c_vknBad'));
    if (a.ibanOk !== null) ck += check(a.ibanOk, a.ibanOk ? t('c_iban') : t('c_ibanBad'));
    ck += check(!!a.order, a.order ? t('c_order', { no: esc(a.order.no) }) : t('c_orderNone'));
    if (d.type === 'fatura' && a.order) ck += check(a.rec ? true : null, a.rec ? t('c_desp', { no: esc(a.rec.no) }) : t('c_despNone'));
    if (d.conf && Object.keys(d.conf).length) ck += check(!a.lowConf.length, a.lowConf.length ? t('c_conf') : t('c_confOk'));
    ck += check(true, t('c_dup'));
    /* karşılaştırma */
    var cmp = '';
    if (a.order) {
      var showRec = inv && a.rec, showPrice = inv;
      cmp = '<section class="card"><h2>' + t('compare') + ' · ' + esc(a.order.no) + '</h2><div class="tbl-w flat"><table class="tbl cmp"><thead><tr><th>' + t('l_item') + '</th><th class="r">' + t('m_ord') + '</th>' + (showRec ? '<th class="r">' + t('m_rec') + '</th>' : '') + '<th class="r">' + t('m_doc') + '</th>' +
        (showPrice ? '<th class="r">' + t('m_ordPrice') + '</th><th class="r">' + t('m_docPrice') + '</th>' : '') + '</tr></thead><tbody>' +
        a.rows.map(function (r) {
          var fl = r.flags;
          var tag = fl.length ? fl.map(function (f) { return '<span class="badge b-fark">' + t(f) + '</span>'; }).join(' ') : '<span class="badge b-uyumlu">' + t('m_ok') + '</span>';
          var qBad = fl.indexOf('m_qty') > -1 || fl.indexOf('m_over') > -1 || fl.indexOf('m_short') > -1, pBad = fl.indexOf('m_price') > -1;
          return '<tr><td><b>' + esc(r.code) + '</b><small class="muted d">' + esc(r.name) + '</small><span class="tags">' + tag + '</span></td><td class="r" data-l="' + t('m_ord') + '">' + (r.ord != null ? num(r.ord) : '–') + '</td>' +
            (showRec ? '<td class="r" data-l="' + t('m_rec') + '">' + (r.rec != null ? num(r.rec) : '–') + '</td>' : '') + '<td class="r' + (qBad ? ' hot' : '') + '" data-l="' + t('m_doc') + '">' + num(r.qty) + '</td>' +
            (showPrice ? '<td class="r" data-l="' + t('m_ordPrice') + '">' + (r.ordPrice != null ? money(r.ordPrice, d.cur, null, true) : '–') + '</td><td class="r' + (pBad ? ' hot' : '') + '" data-l="' + t('m_docPrice') + '">' + (r.price != null ? money(r.price, d.cur, null, true) : '–') + '</td>' : '') +
            '</tr>';
        }).join('') + '</tbody></table></div></section>';
    }
    var overBox = a.over > 0 ? '<div class="over"><small>' + t('overpay') + '</small><b>' + money(a.over, d.cur) + '</b><p>' + t(a.rec ? 'overpayNote' : 'overpayNoteOrd') + (d.vatRate ? ' ' + t('vatIncl') : '') + '</p></div>' : '';
    /* çıkarılan alanlar */
    var f = field(d, 'no', t('f_no'), d.no) + field(d, 'date', t('f_date'), d.date) + field(d, 'supplier', t('f_supplier'), d.supplier.name) + field(d, 'taxId', t('f_taxId'), d.supplier.taxId) +
      field(d, 'orderRef', t('f_orderRef'), d.orderRef || '') + (d.type === 'fatura' ? field(d, 'despatchRef', t('f_despatchRef'), d.despatchRef || '') : '') +
      (inv ? field(d, 'cur', t('f_cur'), d.cur) : '') + (d.due ? field(d, 'due', t('f_due'), d.due) : '') + (d.incoterms ? field(d, 'incoterms', t('f_incoterms'), d.incoterms) : '') +
      (d.payment ? field(d, 'payment', t('f_payment'), d.payment) : '') + (d.supplier.iban ? field(d, 'iban', t('f_iban'), ibanFmt(d.supplier.iban)) : '') + (d.vehicle ? field(d, 'vehicle', t('f_vehicle'), d.vehicle) : '');
    var hs = d.lines.some(function (l) { return l.hs; });
    var lines = '<div class="tbl-w flat"><table class="tbl lines"><thead><tr><th>' + t('l_item') + '</th>' + '<th class="r">' + t('l_qty') + '</th>' + (inv ? '<th class="r">' + t('l_price') + '</th><th class="r">' + t('l_amount') + '</th>' : '') + '</tr></thead><tbody>' +
      d.lines.map(function (l, i) {
        var k = 'l' + i + '.qty', low = d.conf && d.conf[k] < 90 && !(d.ok && d.ok[k]);
        return '<tr><td><b>' + esc(l.code) + '</b><small class="muted d">' + esc(l.name) + (l.hs ? ' · ' + t('l_hs') + ' ' + esc(l.hs) : '') + '</small></td>' +
          '<td class="r" data-l="' + t('l_qty') + '"><input class="inp-s' + (low ? ' low' : '') + '" inputmode="decimal" data-f="' + k + '" value="' + numIn(l.qty) + '" aria-label="' + t('l_qty') + ' ' + esc(l.code) + '"' + (locked ? ' readonly' : '') + '> <small class="muted">' + esc(unitName(l.unit)) + '</small>' +
          (low ? '<small class="warn-t d">' + t('lowConf', { p: d.conf[k] }) + ' <button class="linkbtn" data-act="okf" data-f="' + k + '">' + t('confirm') + '</button></small>' : '') + '</td>' +
          (inv ? '<td class="r" data-l="' + t('l_price') + '"><input class="inp-s" inputmode="decimal" data-f="l' + i + '.price" value="' + numIn(l.price) + '" aria-label="' + t('l_price') + ' ' + esc(l.code) + '"' + (locked ? ' readonly' : '') + '></td><td class="r" data-l="' + t('l_amount') + '">' + money(lineAmount(l), d.cur) + '</td>' : '') + '</tr>';
      }).join('') + '</tbody></table></div>' +
      (a.tt ? '<dl class="tt"><dt>' + t('f_net') + '</dt><dd>' + money(a.tt.net, d.cur) + '</dd>' + (d.vatRate ? '<dt>' + t('f_vat') + ' %' + d.vatRate + '</dt><dd>' + money(a.tt.vat, d.cur) + '</dd>' : '') + '<dt class="b">' + t('f_total') + '</dt><dd class="b">' + money(a.tt.total, d.cur) + '</dd></dl>' : '');
    /* işlem */
    var needNote = autoStatus(d, a) !== 'uyumlu';
    var act;
    if (d.status === 'onay' || d.status === 'red' || d.status === 'aktarildi') {
      act = '<div class="act done">' + badge(d.status) + (d.note ? '<p class="note-v">' + esc(d.note) + '</p>' : '') + (d.status !== 'aktarildi' ? '<button class="btn ghost sm" data-act="undo">' + t('undo') + '</button>' : '') + '</div>';
    } else {
      act = '<div class="act"><label class="fld"><span>' + t('note') + (needNote ? ' *' : '') + '</span><input id="note" value="' + esc(d.note) + '" placeholder="' + t('notePh') + '"></label>' +
        '<div class="act-b"><button class="btn" data-act="approve">' + icon('ok') + (autoStatus(d, a) === 'fark' ? t('approveDiff') : t('approve')) + '</button><button class="btn ghost" data-act="reject">' + t('reject') + '</button></div></div>';
    }
    /* tedarikçiye yazı */
    var draft = '';
    var issues = a.rows.filter(function (r) { return r.flags.length; });
    if (issues.length && d.status !== 'aktarildi') {
      var txt = mailDraft(d, a, issues);
      draft = '<details class="card dr"><summary>' + t('draft') + '</summary><pre id="draft">' + esc(txt) + '</pre><div class="dr-f"><small class="muted">' + t('draftNote') + '</small><button class="btn ghost sm" data-act="copy">' + icon('copy') + t('copy') + '</button></div></details>';
    }
    return '<a class="back" href="#/belgeler">' + icon('back') + t('back') + '</a>' +
      '<div class="page-h row"><div><h1>' + esc(d.no) + '</h1><p class="muted sub">' + t('t_' + d.type) + ' · ' + esc(d.supplier.name) + ' · ' + t('received') + ' ' + day(d.received) + ' · ' + esc(d.source) + '</p></div>' + badge(s) + '</div>' +
      '<div class="split"><section class="pv" aria-label="' + t('preview') + '">' + vPreview(d) + '</section>' +
      '<div class="rt">' + act + overBox + '<section class="card"><h2>' + t('checks') + '</h2><ul class="cks">' + ck + '</ul></section>' + cmp +
      '<section class="card"><h2>' + t('extracted') + '</h2><div class="fxs">' + f + '</div>' + lines + '</section>' + draft + '</div></div>';
  }
  function mailDraft(d, a, issues) {
    var lg = d.lang;
    var lines = issues.map(function (r) {
      var parts = r.flags.map(function (f) {
        if (f === 'm_price') return t(f, null, lg) + ': ' + money(r.price, d.cur, lg, true) + ' / ' + t('m_ord', null, lg).toLowerCase() + ' ' + money(r.ordPrice, d.cur, lg, true);
        if (f === 'm_qty') return t(f, null, lg) + ': ' + num(r.qty, lg) + ' / ' + t('m_rec', null, lg).toLowerCase() + ' ' + num(r.rec, lg);
        if (f === 'm_over' || f === 'm_short') return t(f, null, lg) + ': ' + num(r.qty, lg) + ' / ' + t('m_ord', null, lg).toLowerCase() + ' ' + num(r.ord, lg);
        return t(f, null, lg);
      });
      return '- ' + r.code + ' ' + r.name + ': ' + parts.join('; ');
    }).join('\n');
    return t('mailSubj', { no: d.no }, lg) + '\n\n' + t('mailHi', null, lg) + '\n\n' + t('mailBody', { no: d.no, order: a.order.no }, lg) + '\n\n' + lines + '\n\n' + t('mailEnd', null, lg);
  }

  /* ---------- siparişler ---------- */
  function vOrders() {
    var cards = st.orders.map(function (o) {
      var docs = st.docs.filter(function (d) { return d.orderRef === o.no; });
      var total = o.lines.reduce(function (s, l) { return s + l.qty * l.price; }, 0);
      return '<section class="card ord"><div class="ord-h"><div><h2>' + esc(o.no) + '</h2><p class="muted sub">' + esc(o.supplier) + ' · ' + day(o.date) + '</p></div><b>' + money(total, o.cur) + '</b></div>' +
        '<div class="tbl-w flat"><table class="tbl"><thead><tr><th>' + t('l_code') + '</th><th>' + t('l_name') + '</th><th class="r">' + t('l_qty') + '</th><th class="r">' + t('l_price') + '</th></tr></thead><tbody>' +
        o.lines.map(function (l) { return '<tr><td>' + esc(l.code) + '</td><td>' + esc(l[st.lang]) + '</td><td class="r">' + num(l.qty) + ' ' + esc(unitName(l.unit)) + '</td><td class="r">' + money(l.price, o.cur, null, true) + '</td></tr>'; }).join('') +
        '</tbody></table></div>' + (docs.length ? '<div class="ord-d">' + docs.map(function (d) { return '<a href="#/belge/' + d.id + '" class="dchip">' + t('t_' + d.type) + ' ' + esc(d.no) + ' ' + badge(status(d)) + '</a>'; }).join('') + '</div>' : '') + '</section>';
    }).join('');
    return '<div class="page-h"><h1>' + t('ordersH') + '</h1><p class="muted sub">' + t('ordersLead') + '</p></div><div class="ords">' + cards + '</div>';
  }

  /* ---------- aktarım ---------- */
  function vExport() {
    var ready = st.docs.filter(function (d) { return d.status === 'onay'; });
    var done = st.docs.filter(function (d) { return d.status === 'aktarildi'; });
    function rows(list) {
      return list.map(function (d) { return '<tr data-go="#/belge/' + d.id + '" tabindex="0"><td>' + t('t_' + d.type) + '</td><td>' + esc(d.supplier.name) + '</td><td><a href="#/belge/' + d.id + '">' + esc(d.no) + '</a></td><td class="r">' + docAmount(d) + '</td><td>' + badge(d.status) + '</td></tr>'; }).join('');
    }
    var head = '<thead><tr><th>' + t('colType') + '</th><th>' + t('colFrom') + '</th><th>' + t('colNo') + '</th><th class="r">' + t('colAmount') + '</th><th>' + t('colStatus') + '</th></tr></thead>';
    return '<div class="page-h row"><div><h1>' + t('exportH') + '</h1><p class="muted sub">' + t('exportLead') + '</p></div>' +
      (ready.length ? '<button class="btn" data-act="export">' + icon('dl') + t('exportBtn') + ' (' + ready.length + ')</button>' : '') + '</div>' +
      (ready.length ? '<div class="card tbl-w"><table class="tbl">' + head + '<tbody>' + rows(ready) + '</tbody></table></div>' : '<div class="card"><p class="muted">' + t('exportNone') + '</p></div>') +
      (done.length ? '<h2 class="sec">' + t('st_aktarildi') + '</h2><div class="card tbl-w"><table class="tbl">' + head + '<tbody>' + rows(done) + '</tbody></table></div>' : '');
  }
  function doExport() {
    var ready = st.docs.filter(function (d) { return d.status === 'onay'; });
    if (!ready.length || !window.XLSX) return;
    var tr = st.lang === 'tr';
    var H1 = tr ? ['Belge türü', 'Belge no', 'Tarih', 'Gönderen', 'Vergi no', 'Sipariş no', 'İrsaliye no', 'Para birimi', 'Ara toplam', 'KDV', 'Genel toplam', 'Durum', 'Not']
                : ['Document type', 'Number', 'Date', 'From', 'Tax ID', 'Order no', 'Delivery note no', 'Currency', 'Subtotal', 'VAT', 'Total', 'Status', 'Note'];
    var H2 = tr ? ['Belge no', 'Gönderen', 'Kod', 'Açıklama', 'GTİP', 'Miktar', 'Birim', 'Birim fiyat', 'Tutar', 'Para birimi']
                : ['Number', 'From', 'Code', 'Description', 'HS code', 'Qty', 'Unit', 'Unit price', 'Amount', 'Currency'];
    var a1 = [H1], a2 = [H2];
    ready.forEach(function (d) {
      var tt = totals(d);
      var flag = autoStatus(d) === 'uyumlu' ? t('st_onay') : t('approvedDiff');
      a1.push([t('t_' + d.type), d.no, d.date, d.supplier.name, d.supplier.taxId, d.orderRef || '', d.despatchRef || '', d.cur || '', tt ? tt.net : '', tt ? tt.vat : '', tt ? tt.total : '', flag, d.note || '']);
      d.lines.forEach(function (l) { a2.push([d.no, d.supplier.name, l.code, l.name, l.hs || '', l.qty, unitName(l.unit), isInvoice(d) ? l.price : '', isInvoice(d) ? lineAmount(l) : '', d.cur || '']); });
    });
    var wb = XLSX.utils.book_new();
    var w1 = XLSX.utils.aoa_to_sheet(a1), w2 = XLSX.utils.aoa_to_sheet(a2);
    w1['!cols'] = H1.map(function (h, i) { return { wch: [16, 20, 12, 34, 16, 14, 18, 10, 14, 12, 14, 20, 36][i] }; });
    w2['!cols'] = H2.map(function (h, i) { return { wch: [20, 34, 10, 32, 10, 10, 8, 12, 14, 10][i] }; });
    XLSX.utils.book_append_sheet(wb, w1, tr ? 'Belgeler' : 'Documents');
    XLSX.utils.book_append_sheet(wb, w2, tr ? 'Satirlar' : 'Lines');
    var today = new Date(), iso = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
    XLSX.writeFile(wb, (tr ? 'belgeler-' : 'documents-') + iso + '.xlsx');
    ready.forEach(function (d) { d.status = 'aktarildi'; d.hist.push({ s: 'aktarildi', t: new Date().toISOString() }); });
    save(); toast(t('exported', { n: ready.length })); render();
  }

  /* ---------- rapor ---------- */
  function vReport() {
    var an = st.docs.map(function (d) { return { d: d, a: analyse(d) }; });
    var diff = an.filter(function (x) { return x.a.mism || !x.a.sumOk || x.a.vknOk === false || x.a.ibanOk === false; }).length;
    var overBy = {};
    an.forEach(function (x) { if (x.a.over > 0 && x.d.status !== 'red') overBy[x.d.cur] = (overBy[x.d.cur] || 0) + x.a.over; });
    var overTxt = Object.keys(overBy).map(function (c) { return money(overBy[c], c); }).join('<br>') || money(0, 'TRY');
    var wait = st.docs.filter(function (d) { return !d.status; }).length;
    var c = st.calc;
    return '<div class="page-h"><h1>' + t('reportH') + '</h1></div>' +
      '<div class="kpis"><div class="kpi"><small>' + t('k_docs') + '</small><b>' + st.docs.length + '</b></div><div class="kpi"><small>' + t('k_diff') + '</small><b>' + diff + '</b></div>' +
      '<div class="kpi"><small>' + t('k_over') + '</small><b class="sm">' + overTxt + '</b></div><div class="kpi"><small>' + t('k_wait') + '</small><b>' + wait + '</b></div></div>' +
      '<section class="card calc"><h2>' + t('calcH') + '</h2><p class="muted sub">' + t('calcLead') + '</p><div class="calc-g">' +
      '<label class="fld"><span>' + t('i_docs') + '</span><input type="number" min="0" step="1" data-c="docs" value="' + c.docs + '"></label>' +
      '<label class="fld"><span>' + t('i_manual') + '</span><input type="number" min="0" step="0.5" data-c="manual" value="' + c.manual + '"></label>' +
      '<label class="fld"><span>' + t('i_check') + '</span><input type="number" min="0" step="0.5" data-c="check" value="' + c.check + '"></label></div>' +
      '<div class="calc-r" id="calcR" aria-live="polite">' + calcText() + '</div></section>';
  }
  function calcText() {
    var c = st.calc, n = Math.max(0, +c.docs || 0), m = Math.max(0, +c.manual || 0), k = Math.max(0, +c.check || 0);
    var a = n * m / 60, b = n * k / 60, h = Math.max(0, a - b);
    var f = function (x) { return new Intl.NumberFormat(loc(), { maximumFractionDigits: 1 }).format(x); };
    return '<b>' + t('calcRes', { h: f(h) }) + '</b><small>' + t('calcSub', { a: f(a), b: f(b) }) + '</small>';
  }

  /* ---------- e-Fatura XML (UBL-TR) okuma ---------- */
  function kids(el, name) { var out = []; if (!el) return out; for (var i = 0; i < el.children.length; i++) if (el.children[i].localName === name) out.push(el.children[i]); return out; }
  function kid(el, name) { return kids(el, name)[0] || null; }
  function path(el, names) { for (var i = 0; i < names.length && el; i++) el = kid(el, names[i]); return el; }
  function txt(el) { return el ? el.textContent.trim() : ''; }
  function nf(el) { var v = parseFloat(txt(el)); return isNaN(v) ? 0 : v; }
  var UNIT = { C62: 'adet', NIU: 'adet', H87: 'adet', KGM: 'kg', MTR: 'm', LTR: 'lt', SET: 'set', ROL: 'rulo', RO: 'rulo' };
  function parseUBL(text) {
    var x = new DOMParser().parseFromString(text.replace(/^﻿/, ''), 'application/xml');
    var root = x.documentElement;
    if (!root || x.getElementsByTagName('parsererror').length || root.localName !== 'Invoice') throw new Error('bad');
    var party = path(root, ['AccountingSupplierParty', 'Party']);
    if (!party) throw new Error('bad');
    var name = txt(path(party, ['PartyName', 'Name']));
    if (!name) { var pe = kid(party, 'Person'); name = (txt(kid(pe, 'FirstName')) + ' ' + txt(kid(pe, 'FamilyName'))).trim(); }
    var taxId = '';
    kids(party, 'PartyIdentification').forEach(function (pi) { var id = kid(pi, 'ID'); var sch = id ? (id.getAttribute('schemeID') || '').toUpperCase() : ''; if (!taxId && (sch === 'VKN' || sch === 'TCKN')) taxId = txt(id); });
    var adr = kid(party, 'PostalAddress');
    var address = [txt(kid(adr, 'StreetName')), txt(kid(adr, 'BuildingNumber')), txt(kid(adr, 'CitySubdivisionName')), txt(kid(adr, 'CityName'))].filter(Boolean).join(', ');
    var taxOffice = txt(path(party, ['PartyTaxScheme', 'TaxScheme', 'Name']));
    var email = txt(path(party, ['Contact', 'ElectronicMail']));
    var docRate = nf(path(root, ['TaxTotal', 'TaxSubtotal', 'Percent']));
    var lines = kids(root, 'InvoiceLine').map(function (il) {
      var q = kid(il, 'InvoicedQuantity'), item = kid(il, 'Item');
      var code = txt(path(item, ['SellersItemIdentification', 'ID'])) || txt(path(item, ['BuyersItemIdentification', 'ID'])) || txt(path(item, ['ManufacturersItemIdentification', 'ID']));
      var rate = path(il, ['TaxTotal', 'TaxSubtotal', 'Percent']);
      var uc = q ? (q.getAttribute('unitCode') || '') : '';
      return { code: code || '–', name: txt(kid(item, 'Name')) || txt(kid(item, 'Description')), qty: nf(q), unit: UNIT[uc] || uc.toLowerCase() || 'adet',
        price: nf(path(il, ['Price', 'PriceAmount'])), amount: kid(il, 'LineExtensionAmount') ? nf(kid(il, 'LineExtensionAmount')) : null, vatRate: rate ? nf(rate) : null };
    });
    if (!lines.length) throw new Error('bad');
    var allowance = 0;
    kids(root, 'AllowanceCharge').forEach(function (ac) { var ind = txt(kid(ac, 'ChargeIndicator')); allowance += (ind === 'false' ? 1 : -1) * nf(kid(ac, 'Amount')); });
    var lmt = kid(root, 'LegalMonetaryTotal');
    var vatAmt = nf(path(root, ['TaxTotal', 'TaxAmount']));
    var profile = txt(kid(root, 'ProfileID'));
    var payIban = txt(path(root, ['PaymentMeans', 'PayeeFinancialAccount', 'ID']));
    return { id: 'u' + Date.now().toString(36), type: 'fatura', lang: 'tr', xml: true, received: new Date().toISOString().slice(0, 16), source: (profile === 'EARSIVFATURA' ? 'e-Arşiv' : 'e-Fatura') + ' XML',
      supplier: { name: name || '–', taxId: taxId, taxOffice: taxOffice, address: address, email: email, iban: payIban || undefined },
      uuid: txt(kid(root, 'UUID')), profile: profile, invType: txt(kid(root, 'InvoiceTypeCode')),
      no: txt(kid(root, 'ID')), date: txt(kid(root, 'IssueDate')), orderRef: txt(path(root, ['OrderReference', 'ID'])), despatchRef: txt(path(root, ['DespatchDocumentReference', 'ID'])),
      cur: txt(kid(root, 'DocumentCurrencyCode')) || 'TRY', vatRate: docRate || (lines[0].vatRate || 0), due: txt(path(root, ['PaymentMeans', 'PaymentDueDate'])) || '',
      allowance: allowance > 0 ? r2(allowance) : 0,
      lines: lines, stated: { net: lmt ? nf(kid(lmt, 'TaxExclusiveAmount')) : 0, vat: vatAmt, total: lmt ? nf(kid(lmt, 'PayableAmount')) : 0 }, conf: {},
      status: null, note: '', ok: {}, hist: [{ s: 'in', t: new Date().toISOString() }] };
  }
  function handleFile(file) {
    if (!file) return;
    var isXml = /\.xml$/i.test(file.name) || /xml/.test(file.type);
    if (!isXml) { toast(t('notXml')); return; }
    var rd = new FileReader();
    rd.onload = function () {
      var d;
      try { d = parseUBL(String(rd.result)); } catch (e) { toast(t('badXml')); return; }
      var dup = st.docs.find(function (x) { return x.no === d.no && String(x.supplier.taxId) === String(d.supplier.taxId); });
      if (dup) { toast(t('dupDoc', { no: d.no })); go('#/belge/' + dup.id); return; }
      st.docs.push(d); save(); toast(t('added', { no: d.no })); go('#/belge/' + d.id);
    };
    rd.readAsText(file, 'utf-8');
  }
  function sampleXml() {
    var L1 = [['AM-40', 'Koli 40x30x20', 1500, 'C62', 14.75], ['AM-12', 'Streç film 50 cm', 60, 'ROL', 425.00]];
    var net = 0;
    var lines = L1.map(function (l, i) {
      var amt = r2(l[2] * l[4]); net += amt; var vat = r2(amt * 0.2);
      return '  <cac:InvoiceLine>\n    <cbc:ID>' + (i + 1) + '</cbc:ID>\n    <cbc:InvoicedQuantity unitCode="' + l[3] + '">' + l[2] + '</cbc:InvoicedQuantity>\n    <cbc:LineExtensionAmount currencyID="TRY">' + amt.toFixed(2) + '</cbc:LineExtensionAmount>\n' +
        '    <cac:TaxTotal>\n      <cbc:TaxAmount currencyID="TRY">' + vat.toFixed(2) + '</cbc:TaxAmount>\n      <cac:TaxSubtotal>\n        <cbc:TaxableAmount currencyID="TRY">' + amt.toFixed(2) + '</cbc:TaxableAmount>\n        <cbc:TaxAmount currencyID="TRY">' + vat.toFixed(2) + '</cbc:TaxAmount>\n        <cbc:Percent>20</cbc:Percent>\n        <cac:TaxCategory><cac:TaxScheme><cbc:Name>KDV</cbc:Name><cbc:TaxTypeCode>0015</cbc:TaxTypeCode></cac:TaxScheme></cac:TaxCategory>\n      </cac:TaxSubtotal>\n    </cac:TaxTotal>\n' +
        '    <cac:Item>\n      <cbc:Name>' + l[1] + '</cbc:Name>\n      <cac:SellersItemIdentification><cbc:ID>' + l[0] + '</cbc:ID></cac:SellersItemIdentification>\n    </cac:Item>\n    <cac:Price><cbc:PriceAmount currencyID="TRY">' + l[4].toFixed(2) + '</cbc:PriceAmount></cac:Price>\n  </cac:InvoiceLine>';
    }).join('\n');
    net = r2(net); var vat = r2(net * 0.2), tot = r2(net + vat);
    var xml = '<?xml version="1.0" encoding="UTF-8"?>\n<!-- Tide Technology belge işleme demosu için ÖRNEK e-Fatura. Firmalar ve numaralar kurgusaldır. -->\n' +
      '<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">\n' +
      '  <cbc:UBLVersionID>2.1</cbc:UBLVersionID>\n  <cbc:CustomizationID>TR1.2</cbc:CustomizationID>\n  <cbc:ProfileID>TICARIFATURA</cbc:ProfileID>\n  <cbc:ID>SEA2026000000093</cbc:ID>\n  <cbc:CopyIndicator>false</cbc:CopyIndicator>\n' +
      '  <cbc:UUID>3f6c2a1e-8b7d-4c19-9e2f-5a0d7b4c6e81</cbc:UUID>\n  <cbc:IssueDate>2026-12-13</cbc:IssueDate>\n  <cbc:InvoiceTypeCode>SATIS</cbc:InvoiceTypeCode>\n  <cbc:DocumentCurrencyCode>TRY</cbc:DocumentCurrencyCode>\n  <cbc:LineCountNumeric>2</cbc:LineCountNumeric>\n' +
      '  <cac:OrderReference><cbc:ID>SA-2026-0322</cbc:ID><cbc:IssueDate>2026-12-08</cbc:IssueDate></cac:OrderReference>\n  <cac:DespatchDocumentReference><cbc:ID>A-004517</cbc:ID><cbc:IssueDate>2026-12-12</cbc:IssueDate></cac:DespatchDocumentReference>\n' +
      '  <cac:AccountingSupplierParty>\n    <cac:Party>\n      <cac:PartyIdentification><cbc:ID schemeID="VKN">6152039482</cbc:ID></cac:PartyIdentification>\n      <cac:PartyName><cbc:Name>Seyhan Ambalaj San. Tic. Ltd. Şti.</cbc:Name></cac:PartyName>\n' +
      '      <cac:PostalAddress><cbc:StreetName>Yeşiloba Mah. 46022 Sk.</cbc:StreetName><cbc:BuildingNumber>7</cbc:BuildingNumber><cbc:CitySubdivisionName>Seyhan</cbc:CitySubdivisionName><cbc:CityName>Adana</cbc:CityName><cac:Country><cbc:Name>Türkiye</cbc:Name></cac:Country></cac:PostalAddress>\n' +
      '      <cac:PartyTaxScheme><cac:TaxScheme><cbc:Name>Çukurova V.D.</cbc:Name></cac:TaxScheme></cac:PartyTaxScheme>\n      <cac:Contact><cbc:ElectronicMail>satis@seyhanambalaj.test</cbc:ElectronicMail></cac:Contact>\n    </cac:Party>\n  </cac:AccountingSupplierParty>\n' +
      '  <cac:AccountingCustomerParty>\n    <cac:Party>\n      <cac:PartyIdentification><cbc:ID schemeID="VKN">' + S.company.vkn + '</cbc:ID></cac:PartyIdentification>\n      <cac:PartyName><cbc:Name>' + S.company.name + '</cbc:Name></cac:PartyName>\n      <cac:PostalAddress><cbc:CityName>Adana</cbc:CityName><cac:Country><cbc:Name>Türkiye</cbc:Name></cac:Country></cac:PostalAddress>\n    </cac:Party>\n  </cac:AccountingCustomerParty>\n' +
      '  <cac:PaymentMeans><cbc:PaymentMeansCode>42</cbc:PaymentMeansCode><cbc:PaymentDueDate>2027-01-12</cbc:PaymentDueDate><cac:PayeeFinancialAccount><cbc:ID>TR380099900000000987654321</cbc:ID></cac:PayeeFinancialAccount></cac:PaymentMeans>\n' +
      '  <cac:TaxTotal>\n    <cbc:TaxAmount currencyID="TRY">' + vat.toFixed(2) + '</cbc:TaxAmount>\n    <cac:TaxSubtotal>\n      <cbc:TaxableAmount currencyID="TRY">' + net.toFixed(2) + '</cbc:TaxableAmount>\n      <cbc:TaxAmount currencyID="TRY">' + vat.toFixed(2) + '</cbc:TaxAmount>\n      <cbc:Percent>20</cbc:Percent>\n      <cac:TaxCategory><cac:TaxScheme><cbc:Name>KDV</cbc:Name><cbc:TaxTypeCode>0015</cbc:TaxTypeCode></cac:TaxScheme></cac:TaxCategory>\n    </cac:TaxSubtotal>\n  </cac:TaxTotal>\n' +
      '  <cac:LegalMonetaryTotal>\n    <cbc:LineExtensionAmount currencyID="TRY">' + net.toFixed(2) + '</cbc:LineExtensionAmount>\n    <cbc:TaxExclusiveAmount currencyID="TRY">' + net.toFixed(2) + '</cbc:TaxExclusiveAmount>\n    <cbc:TaxInclusiveAmount currencyID="TRY">' + tot.toFixed(2) + '</cbc:TaxInclusiveAmount>\n    <cbc:PayableAmount currencyID="TRY">' + tot.toFixed(2) + '</cbc:PayableAmount>\n  </cac:LegalMonetaryTotal>\n' +
      lines + '\n</Invoice>\n';
    var blob = new Blob([xml], { type: 'application/octet-stream' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'ornek-e-fatura-SEA2026000000093.xml';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 30000);
  }
  /* ---------- çizim ---------- */
  function render() {
    var h = location.hash || '#/', m;
    document.documentElement.lang = st.lang;
    var y = window.scrollY, same = render.last === h;
    if (h === '#/' || h === '#') { app.innerHTML = vHome(); document.title = (st.lang === 'tr' ? 'Belge işleme' : 'Document processing') + ' · Tide Technology'; }
    else {
      var main;
      if ((m = /^#\/belge\/([\w-]+)/.exec(h))) main = vDoc(m[1]);
      else if (h.indexOf('#/siparisler') === 0) main = vOrders();
      else if (h.indexOf('#/aktarim') === 0) main = vExport();
      else if (h.indexOf('#/rapor') === 0) main = vReport();
      else main = vInbox();
      app.innerHTML = shell(main);
      document.title = (st.lang === 'tr' ? 'Belge işleme' : 'Document processing') + ' · Tide Technology';
    }
    if (same) window.scrollTo(0, y); else { window.scrollTo(0, 0); var mm = document.getElementById('main'); if (mm && render.last) mm.focus({ preventScroll: true }); }
    render.last = h;
  }
  render.last = null;

  /* ---------- olaylar ---------- */
  function setField(d, f, v) {
    v = String(v).trim();
    var lm = /^l(\d+)\.(qty|price)$/.exec(f);
    if (lm) { var n = parseFloat(v.replace(/\s/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); if (isNaN(n) || n < 0) return false; var l = d.lines[+lm[1]]; l[lm[2]] = n; l.amount = null; if (d.conf && d.conf[f]) { d.ok = d.ok || {}; d.ok[f] = 1; } return true; }
    if (f === 'supplier') d.supplier.name = v; else if (f === 'taxId') d.supplier.taxId = v.replace(/\s/g, ''); else if (f === 'iban') d.supplier.iban = v.replace(/\s/g, '').toUpperCase(); else d[f] = v;
    if (d.conf && d.conf[f]) { d.ok = d.ok || {}; d.ok[f] = 1; }
    return true;
  }
  function curDoc() { var m = /^#\/belge\/([\w-]+)/.exec(location.hash); return m ? docById(m[1]) : null; }
  app.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (b) {
      var a = b.getAttribute('data-act'), d = curDoc();
      if (a === 'lang') { st.lang = st.lang === 'tr' ? 'en' : 'tr'; save(); render(); return; }
      if (a === 'reset') { st = fresh(st.lang); save(); go('#/belgeler'); toast(st.lang === 'tr' ? 'Demo sıfırlandı' : 'Demo reset'); return; }
      if (a === 'sample') { e.preventDefault(); sampleXml(); return; }
      if (a === 'export') { doExport(); return; }
      if (a === 'copy') { var txtv = document.getElementById('draft').textContent; (navigator.clipboard ? navigator.clipboard.writeText(txtv) : Promise.reject()).then(function () { toast(t('copied')); }, function () { var r = document.createRange(); r.selectNodeContents(document.getElementById('draft')); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }); return; }
      if (!d) return;
      if (a === 'okf') { d.ok = d.ok || {}; d.ok[b.getAttribute('data-f')] = 1; save(); render(); return; }
      if (a === 'approve' || a === 'reject') {
        var note = (document.getElementById('note') || {}).value || '';
        if (a === 'approve' && autoStatus(d) !== 'uyumlu' && !note.trim()) { toast(t('noteReq')); var ni = document.getElementById('note'); if (ni) { ni.focus(); ni.classList.add('err'); } return; }
        d.note = note.trim(); d.status = a === 'approve' ? 'onay' : 'red'; d.hist.push({ s: d.status, t: new Date().toISOString() });
        save(); toast(a === 'approve' ? t('approvedT') : t('rejectedT')); render(); return;
      }
      if (a === 'undo') { d.status = null; d.hist.push({ s: 'undo', t: new Date().toISOString() }); save(); render(); return; }
    }
    var row = e.target.closest('tr[data-go]');
    if (row && !e.target.closest('a,button,input')) go(row.getAttribute('data-go'));
  });
  app.addEventListener('keydown', function (e) {
    var row = e.target.closest && e.target.closest('tr[data-go]');
    if (row && e.target === row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go(row.getAttribute('data-go')); }
  });
  app.addEventListener('change', function (e) {
    var el = e.target;
    if (el.id === 'file') { handleFile(el.files[0]); el.value = ''; return; }
    var f = el.getAttribute('data-f'), d = curDoc();
    if (f && d && !el.readOnly) { if (setField(d, f, el.value)) { save(); render(); } else { el.value = ''; el.focus(); } }
  });
  app.addEventListener('input', function (e) {
    var c = e.target.getAttribute && e.target.getAttribute('data-c');
    if (c) { st.calc[c] = e.target.value; save(); var r = document.getElementById('calcR'); if (r) r.innerHTML = calcText(); }
    if (e.target.id === 'note') { var d = curDoc(); if (d) { d.note = e.target.value; save(); } e.target.classList.remove('err'); }
  });
  app.addEventListener('focusin', function (e) {
    var f = e.target.getAttribute && e.target.getAttribute('data-f');
    document.querySelectorAll('mark.hl').forEach(function (m) { m.classList.remove('hl'); });
    if (f) { var m = document.querySelector('mark[data-f="' + f + '"]'); if (m) { m.classList.add('hl'); } }
  });
  ['dragover', 'dragleave', 'drop'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var z = document.getElementById('drop'); if (!z) return;
      if (ev !== 'dragleave') e.preventDefault();
      z.classList.toggle('over', ev === 'dragover');
      if (ev === 'drop' && e.dataTransfer && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    });
  });
  window.addEventListener('hashchange', render);
  render();
})();
