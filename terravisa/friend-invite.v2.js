// Arkadaş sıralaması daveti: kodu adresten okur, yalnız metin olarak yazar, hiçbir yere göndermez.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var code = location.hash.slice(1).toUpperCase();
  if (!/^[A-HJKMNP-Z2-9]{10}$/.test(code)) { $('fi-bad').hidden = false; return; }
  $('fi-code').textContent = code.slice(0, 5) + ' ' + code.slice(5);
  $('fi-ok').hidden = false;
  var ua = navigator.userAgent || '', a = $('fi-open');
  if (/Android/i.test(ua)) a.href = 'intent://trip/davet/' + code + '#Intent;scheme=terravisa;package=com.tidemobile.terravisa;S.browser_fallback_url=' + encodeURIComponent(document.querySelector('.stores a').href) + ';end';
  // iPhone: uygulama yüklüyse mesajdaki bağlantı onu zaten açar; terravisa:// uygulama yokken Safari'de hata verdiği için kullanılmaz
  if (a.href) a.hidden = false;
})();
