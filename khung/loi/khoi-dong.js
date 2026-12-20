/* KHUNG · nối trợ giúp (help.js dùng chung) rồi khởi động. Nạp CUỐI CÙNG. */
(() => {
'use strict';
const KH = window.KH;
if (window.HELP) HELP.init({book: KH.L2(KH.cfg.title), data: window.HELPDATA, lang: () => KH.lang, isT: () => KH.cap.isT,
  busy: () => !document.getElementById('pres').hidden,
  where: () => KH.view.k === 'unit' ? 'unit' : KH.view.k,
  go: async w => { if (w === 'unit' && KH.view.k !== 'unit') KH.go('unit', {id: KH.ls.get('last') || KH.B.units[0].id}); else if (w !== 'unit' && KH.views[w]) KH.go(w); },
  ask: p => KH.cap.sample ? KH.cap.sample(p).then(r => r.text) : null,
  guides: KH.cfg.guides || {}});
KH.boot();
})();
