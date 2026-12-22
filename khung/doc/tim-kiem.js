/* KHUNG · Lớp I: tìm kiếm toàn sách (Phụ lục ở doc/phu-luc.js). */
(() => {
'use strict';
const KH = window.KH, {$, esc, fold} = KH.u;
function search(q) {
  const f = fold(q.trim()); if (f.length < 2) return;
  const res = KH.B.idx.filter(x => x.f.includes(f)).slice(0, 80);
  const hi = t => { const i = fold(t).indexOf(f); if (i < 0) return esc(KH.u.snip(t, 160)); const a = Math.max(0, i - 60); return (a ? '…' : '') + esc(t.slice(a, i)) + '<mark class="mk y">' + esc(t.slice(i, i + q.trim().length)) + '</mark>' + esc(KH.u.snip(t.slice(i + q.trim().length), 100)); };
  const body = KH.dialog(`🔎 «${q}» · ${res.length} ${KH.t('results')}`, res.length ? res.map(r => `<div class="note" style="cursor:pointer" data-hit="${r.u}|${r.k}"><small>${esc(KH.uTitle(KH.B.unitById[r.u]))} · ${KH.t('pg')} ${r.n}</small><div>${hi(r.t)}</div></div>`).join('') : `<div class="empty">${esc(KH.t('noRes'))}</div>`);
  body.onclick = e => { const h = e.target.closest('[data-hit]'); if (!h) return; const [u, k] = h.dataset.hit.split('|'); $('#dlg').close(); if (KH.R.view === 'scan') { KH.R.view = 'text'; } KH.go('unit', {id: u, k}); };
}
KH.search = search;
$('#q').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); search(e.target.value); } });
$('#q').addEventListener('search', e => { if (e.target.value) search(e.target.value); });

/* Phụ lục: doc/phu-luc.js */
})();
