/* KHUNG · Lớp I: tìm kiếm toàn sách và Phụ lục (thuật ngữ, trục thời gian, đối chiếu nguồn, mục lục). */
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

KH.addView('apx', {nav: ['Phụ lục', 'Ilovalar'], icon: '📑', show() {
  const B = KH.B; let h = `<div class="home"><h1 style="font:600 26px var(--serif)">📑 ${esc(KH.t('apx'))}</h1>`;
  if (B.timeline.length) h += `<h3 class="sh">🕰 ${esc(KH.tx('Trục thời gian', 'Vaqt chizigʻi'))}</h3>` + B.timeline.map(x => `<div class="note"><b>${esc(x.y)}</b> — ${esc(KH.L2(x.t))}${x.u && B.unitById[x.u] ? ` · <a href="#${x.u}">${esc(KH.uTitle(B.unitById[x.u]))}</a>` : ''}</div>`).join('');
  if (B.glossary.length) h += `<h3 class="sh">📐 ${esc(KH.tx('Thuật ngữ', 'Atamalar'))} · ${B.glossary.length}</h3>` + B.glossary.slice().sort((a, b) => a.term.localeCompare(b.term)).map(g => `<div class="note"><b>${esc(g.term)}</b> — ${esc(KH.L2({vi: g.vi, uz: g.uz}))}${g.p ? ` <small>· ${KH.t('pg')} ${g.p}</small>` : ''}</div>`).join('');
  /* đối chiếu nguồn: chữ đọc lại so với ảnh trang — phục vụ Kiểm định */
  const dc = B.doiChieu, nOk = Object.values(dc).filter(x => x.ok).length, nAll = B.nPages;
  h += `<h3 class="sh">🔍 ${esc(KH.tx('Đối chiếu nguồn (chữ ↔ ảnh trang)', 'Manba bilan solishtirish'))}</h3><p class="hint">${nOk}/${nAll} ${esc(KH.tx('trang đã soát', 'bet tekshirildi'))}${Object.keys(dc).length ? '' : ' · ' + esc(KH.tx('chưa có doi-chieu.json', 'maʼlumot yoʻq'))}</p>`;
  const bad = Object.entries(dc).filter(([, v]) => !v.ok); if (bad.length) h += bad.map(([n, v]) => `<div class="note r"><a href="#${B.unitOfPage(+n)?.id || ''}/${n}">${KH.t('pg')} ${n}</a> — ${esc(v.ghi_chu || '')}</div>`).join('');
  if (!B.timeline.length && !B.glossary.length) h += `<p class="hint">${esc(KH.tx('Cuốn này chưa có dữ liệu thuật ngữ/trục thời gian (glossary.json, timeline.json).', 'Maʼlumot yoʻq.'))}</p>`;
  $('#main').innerHTML = h + '</div>'; scrollTo(0, 0); KH.emit('side');
}});
})();
