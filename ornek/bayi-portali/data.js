/* Örnek veri: gerçek bir firmaya ait değildir. */
window.SEED = {
  company: { tr: 'Örnek Üretici A.Ş.', en: 'Sample Manufacturer Ltd.' },
  categories: [
    { id: 'vana', tr: 'Vanalar', en: 'Valves' },
    { id: 'boru', tr: 'Borular', en: 'Pipes' },
    { id: 'baglanti', tr: 'Bağlantı parçaları', en: 'Fittings' },
    { id: 'isitma', tr: 'Isıtma', en: 'Heating' }
  ],
  products: [
    { id: 'p1', sku: 'KV-12', cat: 'vana', tr: 'Küresel vana 1/2"', en: 'Ball valve 1/2"', unit: 'adet', pack: 10, list: 185, stock: 840 },
    { id: 'p2', sku: 'KV-34', cat: 'vana', tr: 'Küresel vana 3/4"', en: 'Ball valve 3/4"', unit: 'adet', pack: 10, list: 245, stock: 520 },
    { id: 'p3', sku: 'KV-1', cat: 'vana', tr: 'Küresel vana 1"', en: 'Ball valve 1"', unit: 'adet', pack: 5, list: 390, stock: 60 },
    { id: 'p4', sku: 'CV-12', cat: 'vana', tr: 'Çekvalf 1/2"', en: 'Check valve 1/2"', unit: 'adet', pack: 10, list: 160, stock: 300 },
    { id: 'p5', sku: 'TV-12', cat: 'isitma', tr: 'Termostatik radyatör vanası', en: 'Thermostatic radiator valve', unit: 'adet', pack: 6, list: 420, stock: 0 },
    { id: 'p6', sku: 'PPR-20', cat: 'boru', tr: 'PPR boru Ø20, 4 m', en: 'PPR pipe Ø20, 4 m', unit: 'boy', pack: 25, list: 96, stock: 2000 },
    { id: 'p7', sku: 'PPR-25', cat: 'boru', tr: 'PPR boru Ø25, 4 m', en: 'PPR pipe Ø25, 4 m', unit: 'boy', pack: 25, list: 138, stock: 1250 },
    { id: 'p8', sku: 'PPR-32', cat: 'boru', tr: 'PPR boru Ø32, 4 m', en: 'PPR pipe Ø32, 4 m', unit: 'boy', pack: 10, list: 214, stock: 180 },
    { id: 'p9', sku: 'DR-20', cat: 'baglanti', tr: 'Dirsek 90° Ø20', en: 'Elbow 90° Ø20', unit: 'adet', pack: 100, list: 6.5, stock: 12000 },
    { id: 'p10', sku: 'TE-20', cat: 'baglanti', tr: 'Te Ø20', en: 'Tee Ø20', unit: 'adet', pack: 100, list: 8.2, stock: 9000 },
    { id: 'p11', sku: 'MN-20', cat: 'baglanti', tr: 'Manşon Ø20', en: 'Coupling Ø20', unit: 'adet', pack: 100, list: 4.9, stock: 15000 },
    { id: 'p12', sku: 'RK-12', cat: 'baglanti', tr: 'Dişli rakor 1/2"', en: 'Threaded union 1/2"', unit: 'adet', pack: 50, list: 38, stock: 2400 },
    { id: 'p13', sku: 'KL-4', cat: 'isitma', tr: 'Kollektör 4 çıkışlı', en: 'Manifold, 4 outlets', unit: 'adet', pack: 1, list: 1650, stock: 35 },
    { id: 'p14', sku: 'FL-12', cat: 'isitma', tr: 'Pislik tutucu filtre 1/2"', en: 'Strainer 1/2"', unit: 'adet', pack: 10, list: 145, stock: 410 }
  ],
  dealers: [
    { id: 'd1', name: 'Adana Merkez Bayi', city: 'Adana', email: 'adana@ornek-bayi.test', discount: 0.22, limit: 400000, balance: 168500 },
    { id: 'd2', name: 'Mersin Bayi', city: 'Mersin', email: 'mersin@ornek-bayi.test', discount: 0.18, limit: 250000, balance: 231400 },
    { id: 'd3', name: 'Hatay Bayi', city: 'Hatay', email: 'hatay@ornek-bayi.test', discount: 0.15, limit: 150000, balance: 42000 }
  ],
  orders: [
    { id: 'o1', no: 'SP-2026-0141', dealer: 'd1', daysAgo: 6, status: 'teslim', note: '', items: [{ p: 'p6', q: 200 }, { p: 'p9', q: 1000 }] },
    { id: 'o2', no: 'SP-2026-0147', dealer: 'd3', daysAgo: 3, status: 'sevk', note: 'Cuma öğleden önce teslim', items: [{ p: 'p1', q: 60 }, { p: 'p12', q: 100 }] },
    { id: 'o3', no: 'SP-2026-0152', dealer: 'd2', daysAgo: 1, status: 'onay', note: '', items: [{ p: 'p13', q: 10 }, { p: 'p7', q: 100 }] },
    { id: 'o4', no: 'SP-2026-0153', dealer: 'd1', daysAgo: 0, status: 'yeni', note: '', items: [{ p: 'p2', q: 40 }, { p: 'p10', q: 500 }, { p: 'p14', q: 20 }] }
  ],
  managerEmail: 'siparis@ornek-uretici.test'
};

window.I18N = {
  tr: {
    demo: 'Örnek veriyle çalışan demo. Gerçek kurulumda e-postalar gerçekten gönderilir; burada "Giden e-postalar" sayfasında gösterilir.',
    demoShort: 'Örnek veriyle çalışan demo',
    reset: 'Demoyu sıfırla', lang: 'EN',
    loginTitle: 'Bayi sipariş portalı', loginLead: 'Bayileriniz telefon ve WhatsApp yerine buradan sipariş verir; siz siparişi tek ekranda görür, durumunu günceller, Excel’e alırsınız.',
    asDealer: 'Bayi olarak gir', asDealerSub: 'Fiyatlarınız ve limitinizle sipariş verin', asMaker: 'Üretici paneli', asMakerSub: 'Gelen siparişler, stok, bayiler', choose: 'Bayi seçin', enter: 'Giriş',
    catalog: 'Ürünler', cart: 'Sepet', myOrders: 'Siparişlerim', logout: 'Çıkış', all: 'Tümü', search: 'Ürün adı veya kodu',
    listPrice: 'Liste', yourPrice: 'Size özel', perPack: 'Koli', inStock: 'Stokta', outStock: 'Stokta yok', low: 'Az kaldı', add: 'Sepete ekle', added: 'Sepette',
    vatEx: 'KDV hariç', subtotal: 'Ara toplam', vat: 'KDV (%20)', total: 'Genel toplam', note: 'Sipariş notu', notePh: 'Teslimat günü, adres notu…', place: 'Siparişi gönder', empty: 'Sepetiniz boş.',
    limit: 'Cari limit', balance: 'Bakiye', available: 'Kullanılabilir', overLimit: 'Bu sipariş limitinizi aşıyor. Sipariş gönderilir ama üretici onayına düşer.',
    partial: 'Stokta {s} var; kalan üretimden karşılanır.', packRule: 'Koli katlarıyla sipariş verilir.',
    sent: 'Siparişiniz alındı: {no}', orderNo: 'Sipariş no', date: 'Tarih', dealer: 'Bayi', status: 'Durum', amount: 'Tutar', items: 'Kalem', back: 'Geri', reorder: 'Aynısını tekrar sepete ekle',
    st_yeni: 'Alındı', st_onay: 'Onay bekliyor', st_hazir: 'Hazırlanıyor', st_sevk: 'Sevk edildi', st_teslim: 'Teslim edildi', st_iptal: 'İptal',
    orders: 'Siparişler', stock: 'Stok', dealers: 'Bayiler', outbox: 'Giden e-postalar', outboxNav: 'E-postalar', today: 'Bugün gelen', waiting: 'Onay bekleyen', toShip: 'Sevk edilecek', month: 'Bu ay sipariş tutarı',
    excel: 'Excel’e aktar', setStatus: 'Durumu güncelle', approve: 'Onayla', prepare: 'Hazırlanıyor yap', ship: 'Sevk et', deliver: 'Teslim edildi', cancel: 'İptal et', history: 'Geçmiş',
    product: 'Ürün', code: 'Kod', qty: 'Miktar', unitPrice: 'Birim fiyat', lineTotal: 'Tutar', save: 'Kaydet', saved: 'Kaydedildi', discount: 'İskonto', city: 'Şehir',
    to: 'Alıcı', subject: 'Konu', noMail: 'Henüz e-posta yok.', none: 'Kayıt yok.',
    mailNewMaker: 'Yeni sipariş: {no} ({d})', mailNewDealer: 'Siparişiniz alındı: {no}', mailStatus: 'Sipariş {no}: {s}',
    mailBodyNew: '{d} bayisinden {n} kalem, {t} tutarında yeni sipariş geldi.', mailBodyDealer: '{no} numaralı siparişiniz alındı. Toplam {t}. Durumu portaldan izleyebilirsiniz.', mailBodyStatus: '{no} numaralı siparişinizin durumu: {s}.',
    footer: 'Tide Technology örnek çalışması. Ürünler, bayiler ve fiyatlar örnektir.'
  },
  en: {
    demo: 'Demo running on sample data. In a real setup e-mails are actually sent; here they are shown on the "Outgoing e-mails" page.',
    demoShort: 'Demo with sample data',
    reset: 'Reset demo', lang: 'TR',
    loginTitle: 'Dealer ordering portal', loginLead: 'Your dealers order here instead of by phone and WhatsApp; you see every order on one screen, update its status and export it to Excel.',
    asDealer: 'Sign in as dealer', asDealerSub: 'Order with your own prices and credit limit', asMaker: 'Manufacturer panel', asMakerSub: 'Incoming orders, stock, dealers', choose: 'Choose dealer', enter: 'Sign in',
    catalog: 'Products', cart: 'Cart', myOrders: 'My orders', logout: 'Sign out', all: 'All', search: 'Product name or code',
    listPrice: 'List', yourPrice: 'Your price', perPack: 'Pack', inStock: 'In stock', outStock: 'Out of stock', low: 'Low stock', add: 'Add to cart', added: 'In cart',
    vatEx: 'excl. VAT', subtotal: 'Subtotal', vat: 'VAT (20%)', total: 'Total', note: 'Order note', notePh: 'Delivery day, address note…', place: 'Send order', empty: 'Your cart is empty.',
    limit: 'Credit limit', balance: 'Balance', available: 'Available', overLimit: 'This order exceeds your credit limit. It will be sent but needs manufacturer approval.',
    partial: '{s} in stock; the rest comes from production.', packRule: 'Orders are placed in multiples of the pack size.',
    sent: 'Order received: {no}', orderNo: 'Order no', date: 'Date', dealer: 'Dealer', status: 'Status', amount: 'Amount', items: 'Lines', back: 'Back', reorder: 'Add the same items to cart',
    st_yeni: 'Received', st_onay: 'Awaiting approval', st_hazir: 'Preparing', st_sevk: 'Shipped', st_teslim: 'Delivered', st_iptal: 'Cancelled',
    orders: 'Orders', stock: 'Stock', dealers: 'Dealers', outbox: 'Outgoing e-mails', outboxNav: 'E-mails', today: 'Received today', waiting: 'Awaiting approval', toShip: 'To ship', month: 'Ordered this month',
    excel: 'Export to Excel', setStatus: 'Update status', approve: 'Approve', prepare: 'Mark preparing', ship: 'Ship', deliver: 'Delivered', cancel: 'Cancel', history: 'History',
    product: 'Product', code: 'Code', qty: 'Qty', unitPrice: 'Unit price', lineTotal: 'Amount', save: 'Save', saved: 'Saved', discount: 'Discount', city: 'City',
    to: 'To', subject: 'Subject', noMail: 'No e-mails yet.', none: 'No records.',
    mailNewMaker: 'New order: {no} ({d})', mailNewDealer: 'Order received: {no}', mailStatus: 'Order {no}: {s}',
    mailBodyNew: 'New order from {d}: {n} lines, {t}.', mailBodyDealer: 'Your order {no} has been received. Total {t}. You can track it on the portal.', mailBodyStatus: 'Status of your order {no}: {s}.',
    footer: 'A Tide Technology sample project. Products, dealers and prices are examples.'
  }
};
