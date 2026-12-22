/* KHUNG · Lớp I: trang chủ, mục lục, đọc bài (Văn bản / Trang gốc), các lớp bật/tắt, đọc xong. */
(() => {
'use strict';
const KH = window.KH, {$, $$, esc, strip, pad3} = KH.u, G = () => window.GOI || {};
const R = KH.R = {u: null, view: KH.ls.get('view') || 'text', LAY: Object.assign({mk: true, kw: true, au: true, ai: true, vi: false}, KH.ls.get('lay') || {}), PROG: KH.ls.get('prog') || {}};
KH.on('db', async () => { const pg = await KH.loadDoc('prog', null); if (pg) { R.PROG = Object.assign({}, pg, R.PROG); KH.persist('prog', R.PROG); toc(); } });

const secT = s => (KH.B.secTen?.[s] && KH.L2(KH.B.secTen[s])) || KH.L2(G().tenPhan?.(s)) || KH.B.secName[s] || s;
const uTitle = u => !u ? '' : (KH.lang === 'vi' && u.title_vi) ? u.title_vi : (KH.lang === 'uz' && u.title_uz) ? u.title_uz : u.title;
KH.uTitle = uTitle; KH.secT = secT;

/* ---------- mục lục ---------- */
function toc() {
  const B = KH.B; if (!B) return; let h = `<a href="#" data-home><span>🏠 ${esc(KH.t('home'))}</span></a>`, last = '';
  for (const u of B.units) {
    if (u.sec !== last) { h += `<h3>${esc(secT(u.sec))}</h3>`; last = u.sec; }
    h += `<a href="#${u.id}" data-u="${u.id}" class="${R.u?.id === u.id && KH.view.k === 'unit' ? 'cur' : ''}">${R.PROG[u.id]?.read ? '<span class="ok">✓</span>' : ''}<span>${esc(uTitle(u))}</span><small>${u.p[0]}–${u.p[1]}</small></a>`;
  }
  $('#toc').innerHTML = h;
}
KH.toc = toc;
$('#toc').addEventListener('click', e => {
  if (e.target.closest('[data-home]')) { e.preventDefault(); KH.go('home'); return; }
  const a = e.target.closest('a[data-u]'); if (!a) return; e.preventDefault(); KH.go('unit', {id: a.dataset.u});
});
KH.on('book', toc); KH.on('lang', toc); KH.on('view', toc);

/* ---------- trang chủ ---------- */
KH.addView('home', {show() {
  const B = KH.B, read = B.units.filter(u => R.PROG[u.id]?.read).length, g = G();
  const L3 = g.baLop || [['I · Giáo trình số', 'Đọc nguyên tác, đánh dấu, ghi chú, ôn tập.'], ['II · Lớp học số', 'Giáo án, trình chiếu, lớp trực tiếp.'], ['III · Trải nghiệm AI', 'AI tạo điều kiện, không cảm nhận thay em.']];
  let h = `<div class="home"><div class="hero"><img src="img/cover.webp" alt="" onerror="this.remove()"><div><h1>${esc(KH.L2(KH.cfg.title))}</h1><p class="hint">${esc(KH.L2(KH.cfg.sub || ''))}</p>
    <div class="stats"><div><b>${B.units.length}</b>${KH.tx('bài', 'dars')}</div><div><b>${B.nPages}</b>${KH.tx('trang', 'bet')}</div><div><b>${read}/${B.units.length}</b>${KH.tx('đã đọc', 'oʻqildi')}</div></div>
    <div class="row"><button class="btn" data-cont>${esc(KH.tx('Đọc tiếp', 'Davom etish'))} →</button>${KH.views.cls && (KH.cap.isT || KH.cfg.ban === 'lop') ? `<button class="btn ghost" data-gocls>🎓 ${esc(KH.t('cls'))}</button>` : ''}</div></div></div>
    <div class="layers3">${L3.map(x => `<div><b>${esc(KH.L2(x[0]))}</b><span class="hint">${esc(KH.L2(x[1]))}</span></div>`).join('')}</div>`;
  let last = '';
  for (const u of B.units) {
    if (u.sec !== last) { if (last) h += '</div>'; h += `<h3 class="sh">${esc(secT(u.sec))}</h3><div class="grid">`; last = u.sec; }
    h += `<button class="gi" data-u="${u.id}"><b>${R.PROG[u.id]?.read ? '✓ ' : ''}${esc(uTitle(u))}</b><small>${KH.t('pg')} ${u.p[0]}–${u.p[1]}${u.author ? ' · ' + esc(u.author) : ''}</small></button>`;
  }
  h += '</div></div>';
  $('#main').innerHTML = h; $('#main').scrollTop = 0; scrollTo(0, 0);
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  KH.emit('side');
}});
$('#main').addEventListener('click', e => {
  const u = e.target.closest('.gi[data-u]'); if (u) { KH.go('unit', {id: u.dataset.u}); return; }
  if (e.target.closest('[data-cont]')) { KH.go('unit', {id: KH.ls.get('last') || KH.B.units[0].id}); return; }
  if (e.target.closest('[data-gocls]')) KH.go('cls');
});
KH.addView('book', {nav: ['I · Giáo trình số', 'I · Darslik'], icon: '📖', show() { KH.go('unit', {id: KH.ls.get('last') || KH.B.units[0].id}); }});

/* ---------- đọc một bài ---------- */
const labVi = raw => KH.lang === 'vi' ? (G().nhanMuc?.(raw) || null) : null;
function blockHTML(b, k) {
  const id = 'b-' + k.replace(':', '-'); const A = `id="${id}" data-k="${k}"`;
  switch (b.t) {
    case 'p': return `<p class="blk${b.ind ? ' ind' : ''}${b.c ? ' ctr' : ''}${b.cap ? ' cap' : ''}" ${A}>${b.html}</p>`;
    case 'fn': return `<p class="blk fn" ${A}>${b.html}</p>`;
    case 'skip': return '';
    case 'v': return `<div class="blk v" ${A}>${b.lines.map(l => `<span>${l}</span>`).join('')}</div>`;
    case 'q': return `<div class="blk q" ${A}>${b.html}</div>`;
    case 'lab': { const lv = labVi(strip(b.html)); return `<div class="blk lab" ${A}>${lv ? `${esc(lv)} <span class="lab-uz">· ${b.html}</span>` : b.html}</div>`; }
    case 'h1': case 'h2': case 'wt': return `<div class="blk ${b.t}" ${A}>${b.html}</div>`;
    case 'img': return `<figure class="blk" id="${id}"><img loading="lazy" src="${esc(b.src)}" alt="${esc(b.cap || '')}" width="${b.w || ''}" height="${b.h || ''}">${b.cap ? `<figcaption>${esc(b.cap)}</figcaption>` : ''}</figure>`;
    case 'tbl': return `<div class="blk" ${A}><table class="tb">${(b.rows || []).map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;
    default: return '';
  }
}
/* phần phụ đặt cạnh khối (không nằm trong khối để không lẫn vào chữ dùng tính vị trí đánh dấu) */
function extras(b, k) {
  let h = '';
  if (R.LAY.au && (b.t === 'v' || (b.t === 'p' && strip(b.html).length > 160))) h += `<button class="au" data-say="${k}" title="${esc(KH.t('listen'))}" aria-label="${esc(KH.t('listen'))}">🔊</button>`;
  if (R.LAY.vi && KH.lang === 'vi' && KH.B.vi[k]) h += `<span class="tr" data-l="${esc(KH.t('trTag'))}">${esc(KH.B.vi[k])}</span>`;
  return h;
}
KH.anchors = () => [];   // Lớp III điền: [{n, k, label, on}] cho bài đang mở
function chipsFor(k) {
  if (!R.LAY.ai) return '';
  return KH.anchors(R.u).filter(a => a.k === k && (a.on || KH.cap.isT)).map(a => `<button class="chip${a.on ? '' : ' off'}" data-path="${a.n}" data-k="${k}" title="${esc(a.title || '')}">✦ ${esc(a.label)}</button>`).join(' ');
}
function layBar() {
  const L = [['mk', 'l_mk'], ['kw', 'l_kw'], ['au', 'l_au'], ['ai', 'l_ai']]; if (KH.lang === 'vi' && Object.keys(KH.B.vi).length) L.push(['vi', 'l_vi']);
  return `<div class="lay" role="group">${L.map(([k, s]) => `<label><input type="checkbox" data-lay="${k}"${R.LAY[k] ? ' checked' : ''}>${esc(KH.t(s))}</label>`).join('')}</div>`;
}
function renderUnit(arg) {
  const u = KH.B.unitById[arg?.id] || KH.B.units[0]; const same = R.u === u;
  R.u = u; KH.ls.set('last', u.id);
  if (location.hash.slice(1).split('/')[0] !== u.id) history.replaceState(null, '', '#' + u.id);
  let h = `<div class="uhead"><div class="sec">${esc(secT(u.sec))}</div><h1>${esc(uTitle(u))}</h1>${KH.eraOf?.(u) ? `<button class="ib erachip" data-apx="tl">🕰 ${esc(KH.eraOf(u))} · ${esc(KH.tx('xem trên trục lịch sử', 'tarix chizigʻida'))}</button>` : ''}
    <div class="vbar"><button class="ib" data-view="text" aria-pressed="${R.view === 'text'}">${esc(KH.t('v_text'))}</button><button class="ib" data-view="scan" aria-pressed="${R.view === 'scan'}">${esc(KH.t('v_scan'))}</button>${KH.trBtn ? KH.trBtn() : ''}${layBar()}</div></div>`;
  for (const p of u.pages) {
    h += `<section class="page${R.view === 'scan' ? ' sheet' : ''}" id="pg${p.n}" data-n="${p.n}"><div class="phead"><span>${esc(KH.t('pg'))} ${p.n}</span><button data-flip="${p.n}">${R.view === 'scan' ? esc(KH.t('v_text')) : esc(KH.t('v_scan'))}</button></div>`;
    if (R.view === 'scan') {
      h += `<div class="simgw"><img class="simg" loading="lazy" src="pages/p${pad3(p.n)}.webp" alt="${esc(KH.t('pg'))} ${p.n}" onerror="this.closest('.simgw').classList.add('noimg')"><div class="ov" data-n="${p.n}"></div></div>`;
      h += `<div class="pbody sr" aria-hidden="false">${p.b.map((b, j) => blockHTML(b, p.n + ':' + j)).join('')}</div>`;
    } else {
      const HD = KH.hd;
      h += `<div class="pbody">${p.b.map((b, j) => { const k = p.n + ':' + j; let bh = blockHTML(b, k); const c = HD ? HD.cls(k) : ''; if (c) bh = bh.replace('class="blk', 'class="blk' + c);
        return chipsFor(k) + (HD ? HD.before(k) : '') + bh + extras(b, k) + (HD ? HD.after(k) : '') + (KH.qrAfter ? KH.qrAfter(p.n, j) : ''); }).join('')}</div>`;
    }
    h += '</section>';
  }
  const done = R.PROG[u.id]?.read;
  if (KH.hd) h += KH.hd.endHTML();
  h += `<div class="uhead" style="text-align:center"><button class="btn${done ? ' ghost' : ''}" data-done>${esc(KH.t(done ? 'endDone' : 'endBtn'))}</button>
    <div class="row" style="justify-content:center">${u.i > 0 ? `<button class="ib" data-u2="${KH.B.units[u.i - 1].id}">← ${esc(KH.u.snip(uTitle(KH.B.units[u.i - 1]), 40))}</button>` : ''}${u.i < KH.B.units.length - 1 ? `<button class="ib" data-u2="${KH.B.units[u.i + 1].id}">${esc(KH.u.snip(uTitle(KH.B.units[u.i + 1]), 40))} →</button>` : ''}</div></div>`;
  const keep = same ? scrollY : 0;
  $('#main').innerHTML = h;
  KH.emit('unit', u);
  if (arg?.page) setTimeout(() => $('#pg' + arg.page)?.scrollIntoView({block: 'start'}), 60);
  else if (arg?.k) setTimeout(() => KH.gotoBlock(arg.k), 60);
  else scrollTo(0, keep);
  KH.emit('side');
}
KH.addView('unit', {show: renderUnit});
/* quyền GV biết sau khi nạp (canEdit): vẽ lại trang chủ để HS/GV thấy đúng lối vào */
KH.on('db', () => { if (KH.view.k === 'home') KH.render(); });
/* A-N-12: cấu hình của GV cập nhật trực tiếp — nghe cfg/<bài> và cfg/<bài>@<lớp>; mô-đun nào dùng cấu hình thì nghe KH.on('cfg', {u, id, data}) */
const CFGW = {};
function cfgWatch(u) {
  const {db} = KH.cap; if (!db || !u) return; const c = KH.hd?.clsNow?.() || '';
  for (const id of [u.id, c ? `${u.id}@${c}` : null].filter(Boolean)) {
    if (CFGW[id]) continue; let first = true;
    try { CFGW[id] = db.doc(`cfg/${id}`).onSnapshot(sn => { if (first) { first = false; return; } KH.emit('cfg', {u: u.id, id, data: sn.exists ? sn.data() : null}); }, () => {}); } catch (e) {}
  }
}
KH.on('unit', cfgWatch); KH.on('db', () => R.u && cfgWatch(R.u)); KH.on('mycls', () => R.u && cfgWatch(R.u));
KH.reRender = () => { if (KH.view.k === 'unit') renderUnit({id: R.u.id}); };
KH.gotoBlock = k => {
  const [n] = k.split(':'); const el = R.view === 'scan' ? $('#pg' + n) : document.querySelector(`.pbody:not(.sr) .blk[data-k="${k}"]`);
  if (!el) { $('#pg' + n)?.scrollIntoView({block: 'start'}); return; }
  el.scrollIntoView({block: R.view === 'scan' ? 'start' : 'center'}); el.animate?.([{background: 'var(--accbg)'}, {}], 1400);
};
$('#main').addEventListener('change', e => { const k = e.target.dataset.lay; if (!k) return; R.LAY[k] = e.target.checked; KH.ls.set('lay', R.LAY); KH.reRender(); });
$('#main').addEventListener('click', e => {
  const v = e.target.closest('[data-view]'); if (v) { R.view = v.dataset.view; KH.ls.set('view', R.view); KH.reRender(); return; }
  const f = e.target.closest('[data-flip]'); if (f) { R.view = R.view === 'scan' ? 'text' : 'scan'; KH.ls.set('view', R.view); KH.go('unit', {id: R.u.id, page: +f.dataset.flip}); return; }
  const fn = e.target.closest('sup[data-fn]'); if (fn) { const t = KH.B.book.notes?.[fn.dataset.fn]; if (t) KH.dialog(KH.tx('Chú thích', 'Izoh') + ' ' + fn.textContent, `<p>${esc(t)}</p>`); return; }
  const s = e.target.closest('[data-say]'); if (s) { const b = KH.B.blockAt(R.u, s.dataset.say); if (b) KH.say(KH.B.readable(b)); return; }
  const u2 = e.target.closest('[data-u2]'); if (u2) { KH.go('unit', {id: u2.dataset.u2}); return; }
  if (e.target.closest('[data-done]')) { const id = R.u.id; R.PROG[id] = Object.assign(R.PROG[id] || {}, {read: R.PROG[id]?.read ? 0 : Date.now()}); KH.persist('prog', R.PROG); KH.reRender(); toc(); }
});
})();
