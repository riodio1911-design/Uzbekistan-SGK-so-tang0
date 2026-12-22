/* KHUNG · Lớp I: chọn chữ (văn bản và ảnh trang gốc), đánh dấu 3 màu, ghi chú, thanh công cụ nổi, tô lên ảnh trang nhờ geo. */
(() => {
'use strict';
const KH = window.KH, {$, $$, esc, uid, snip} = KH.u, R = KH.R, G = () => window.GOI || {};
R.NB = KH.ls.get('nb') || {};
R.MYQ = KH.ls.get('myq') || [];
KH.on('db', async () => { const nb = await KH.loadDoc('nb', null); if (nb) { R.NB = KH.mergeMap(R.NB, nb); KH.persist('nb', R.NB); if (R.u) repaint(); KH.emit('side'); } });
/* nhãn ba màu do gói phương pháp đặt (văn học: Ấn tượng · Đồng cảm · Thắc mắc) */
KH.colorName = c => KH.L2((G().mau || {y: ['Ý chính', 'Asosiy fikr'], g: ['Thuật ngữ', 'Atama'], r: ['Thắc mắc', 'Savol']})[c]);
KH.unitMarks = (u = R.u) => (R.NB[u?.id] || []);

/* ---------- vị trí chữ ---------- */
function textNodes(el) {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {acceptNode: n => n.parentElement.closest('sup,.au,.tr,.chip,.atag,.ansbox,.actbar') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
  const nodes = []; let full = '';
  while (w.nextNode()) { nodes.push([w.currentNode, full.length]); full += w.currentNode.nodeValue; }
  return {nodes, full};
}
function rangeIn(full, text) {
  let at = full.indexOf(text); if (at >= 0) return [at, at + text.length];
  const t2 = text.replace(/\s+/g, ' ').trim(); at = full.indexOf(t2); if (at >= 0) return [at, at + t2.length];
  at = full.indexOf(t2.slice(0, 40)); if (at >= 0) return [at, Math.min(full.length, at + t2.length)];
  return null;
}
function wrapRange(el, a, b, make) {
  for (const [n, s] of textNodes(el).nodes) {
    const e = s + n.nodeValue.length; if (e <= a || s >= b) continue;
    const x = Math.max(0, a - s), y = Math.min(n.nodeValue.length, b - s);
    let mid = n; if (x > 0) mid = n.splitText(x); if (y - x < mid.nodeValue.length) mid.splitText(y - x);
    const w = make(); mid.parentNode.insertBefore(w, mid); w.appendChild(mid);
  }
}
function unwrapAll(sel) { $$(sel).forEach(m => { const p = m.parentNode; while (m.firstChild) p.insertBefore(m.firstChild, m); m.remove(); p.normalize(); }); }
const blkEl = k => document.querySelector(`.pbody:not(.sr) .blk[data-k="${k}"]`) || document.querySelector(`.blk[data-k="${k}"]`);
const fullOf = k => { const b = KH.B.blockAt(R.u, k); return b ? KH.B.plain(b) : ''; };

/* ---------- tô màu ---------- */
function repaint() {
  if (!R.u || KH.view.k !== 'unit') return;
  unwrapAll('#main mark.mk'); unwrapAll('#main span.kw');
  if (R.LAY.mk) {
    const put = (k, text, cls, id, note) => { const el = blkEl(k); if (!el) return; const r = rangeIn(textNodes(el).full, text); if (r) wrapRange(el, r[0], r[1], () => { const m = document.createElement('mark'); m.className = 'mk ' + cls; m.dataset.id = id; if (note) m.dataset.note = 1; return m; }); };
    for (const m of KH.unitMarks()) put(m.k, m.text, m.c, m.id, m.note);
    for (const q of R.MYQ.filter(q => q.u === R.u.id)) put(q.k, q.quote, 'q', q.id);
  }
  if (R.LAY.kw && R.view === 'text') paintTerms();
  if (R.view === 'scan') $$('#main .ov').forEach(ov => paintScan(+ov.dataset.n));
}
KH.repaint = repaint;
function paintTerms() {
  const G2 = KH.B.glossary; if (!G2.length) return;
  for (const g of G2) {
    if (g.p && (g.p < R.u.p[0] || g.p > R.u.p[1])) continue;
    for (const el of $$('#main .pbody:not(.sr) .blk[data-k]')) {
      const full = textNodes(el).full; const at = full.toLowerCase().indexOf(String(g.term).toLowerCase()); if (at < 0) continue;
      wrapRange(el, at, at + g.term.length, () => { const s = document.createElement('span'); s.className = 'kw'; s.dataset.term = g.term; return s; }); break;
    }
  }
}
function rectsFor(n, j, a, b) {
  const out = []; for (const l of KH.B.geo[n]?.L || []) {
    if (l[0] !== j) continue; const [, x0, y0, x1, y1, s, e] = l; const ca = Math.max(a, s), cb = Math.min(b, e); if (ca >= cb) continue;
    const w = x1 - x0, len = Math.max(1, e - s); out.push([x0 + (ca - s) / len * w, y0, x0 + (cb - s) / len * w, y1]);
  }
  return out;
}
const rectHTML = (r, cls, attrs = '') => `<i class="r ${cls}" ${attrs} style="left:${r[0] / 10}%;top:${r[1] / 10}%;width:${(r[2] - r[0]) / 10}%;height:${(r[3] - r[1]) / 10}%"></i>`;
function paintScan(n) {
  const ov = document.querySelector(`.ov[data-n="${n}"]`); if (!ov) return; const g = KH.B.geo[n] || {L: []}; let h = '';
  const markOf = (k, text, cls, id) => { const [pn, j] = k.split(':').map(Number); if (pn !== n) return; const r = rangeIn(fullOf(k), text); if (!r) return; rectsFor(n, j, r[0], r[1]).forEach(x => h += rectHTML(x, cls, `data-id="${id}"`)); };
  if (R.LAY.mk) { for (const m of KH.unitMarks()) markOf(m.k, m.text, 'c' + m.c, m.id); for (const q of R.MYQ.filter(q => q.u === R.u.id)) markOf(q.k, q.quote, 'q', q.id); }
  const first = j => (g.L || []).find(l => l[0] === j);
  const page = R.u.pages.find(p => p.n === n);
  if (R.LAY.au && page) page.b.forEach((b, j) => { if (b.t === 'v' || (b.t === 'p' && KH.B.plain(b).length > 160)) { const l = first(j); if (l) h += `<button class="pin au" data-say="${n}:${j}" style="left:${l[1] / 10}%;top:${l[2] / 10}%" aria-label="${esc(KH.t('listen'))}">🔊</button>`; } });
  if (R.LAY.ai) for (const a of KH.anchors(R.u).filter(a => a.k.split(':')[0] == n && (a.on || KH.cap.isT))) { const l = first(+a.k.split(':')[1]); h += `<button class="chip${a.on ? '' : ' off'}" data-path="${a.n}" data-k="${a.k}" style="top:${(l ? l[2] : 40) / 10}%">✦ ${esc(a.label)}</button>`; }
  if (KH.hd) h += KH.hd.scanHTML(n);
  if (KH.scanExtra) h += KH.scanExtra(n);
  if (SEL && SEL.n === n) for (const x of rectsFor(n, SEL.j, SEL.a, SEL.b)) h += rectHTML(x, 'sel');
  ov.innerHTML = h;
}
KH.on('unit', () => repaint());

/* ---------- chọn chữ ---------- */
let SEL = null;   // {k, n, j, a, b, text, x, y}
function hidePop() { $('#pop').style.display = 'none'; if (SEL && R.view === 'scan') { const n = SEL.n; SEL = null; paintScan(n); } else SEL = null; }
function showPop(x, y, mark) {
  const pop = $('#pop'); const C = ['y', 'g', 'r'];
  pop.innerHTML = (mark ? `<div class="hint" style="width:100%;padding:2px 6px">«${esc(snip(mark.text || mark.quote, 70))}»</div>` : '') +
    C.map(c => `<button class="c" data-c="${c}" style="background:var(--${c}k)" title="${esc(KH.colorName(c))}" aria-label="${esc(KH.colorName(c))}"></button>`).join('') +
    `<button data-a="note">✎ ${esc(KH.t('note'))}</button><button data-a="cite">📋 ${esc(KH.tx('Trích dẫn', 'Iqtibos'))}</button><button data-a="say">🔊</button><button data-a="explain">💡 ${esc(KH.t('explain'))}</button>` +
    (KH.lang === 'vi' ? `<button data-a="trans">🌐 ${esc(KH.t('trans'))}</button>` : '') + `<button data-a="ask">❓ ${esc(KH.t('ask'))}</button>` +
    ((G().conDuong || []).length ? `<button data-a="path">✦ ${esc(KH.tx('Trải nghiệm', 'Tajriba'))}</button>` : '') +
    (mark ? `<button data-a="del">🗑 ${esc(KH.t('del'))}</button>` : '');
  pop.dataset.mid = mark?.id || '';
  pop.style.display = 'flex'; const r = pop.getBoundingClientRect();
  pop.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, x - r.width / 2)) + 'px';
  pop.style.top = (y + r.height + 20 > innerHeight ? Math.max(8, y - r.height - 14) : y + 14) + 'px';
}
function fromSelection() {
  const s = getSelection(); if (!s || s.isCollapsed || !s.rangeCount) return null;
  const rg = s.getRangeAt(0); const el = (rg.startContainer.nodeType === 1 ? rg.startContainer : rg.startContainer.parentElement).closest('.pbody:not(.sr) .blk[data-k]'); if (!el) return null;
  const {nodes, full} = textNodes(el); let a = null, b = null;
  for (const [n, st] of nodes) { if (n === rg.startContainer) a = st + rg.startOffset; if (n === rg.endContainer) b = st + rg.endOffset; }
  if (a == null) a = 0; if (b == null || !el.contains(rg.endContainer)) b = full.length;
  const text = full.slice(a, b).trim(); if (text.length < 2) return null;
  const [n, j] = el.dataset.k.split(':').map(Number); const box = rg.getBoundingClientRect();
  return {k: el.dataset.k, n, j, a, b, text, x: box.left + box.width / 2, y: box.bottom};
}
document.addEventListener('mouseup', e => { if (KH.view.k !== 'unit' || !e.target.closest || e.target.closest('#pop,dialog,#side,.ov')) return; setTimeout(() => { const s = fromSelection(); if (s) { SEL = s; showPop(s.x, s.y); } }, 10); });
document.addEventListener('touchend', e => { if (KH.view.k !== 'unit' || !e.target.closest || e.target.closest('#pop,dialog,#side,.ov')) return; setTimeout(() => { const s = fromSelection(); if (s) { SEL = s; showPop(s.x, s.y); } }, 350); });
document.addEventListener('mousedown', e => { if (e.target.closest && !e.target.closest('#pop')) { if ($('#pop').style.display === 'flex' && !e.target.closest('.ov')) hidePop(); } });
/* trên ảnh trang: chạm một dòng = chọn dòng đó; kéo = chọn từ dòng đầu tới dòng cuối (trong cùng một khối) */
function lineAt(ov, ev) {
  const r = ov.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 1000, y = (ev.clientY - r.top) / r.height * 1000;
  const L = KH.B.geo[ov.dataset.n]?.L || []; let best = null, bd = 1e9;
  for (const l of L) { const dy = y < l[2] ? l[2] - y : y > l[4] ? y - l[4] : 0, dx = x < l[1] ? l[1] - x : x > l[3] ? x - l[3] : 0; const d = dy * 3 + dx; if (d < bd) { bd = d; best = l; } }
  return bd < 40 ? best : null;
}
let drag = null;
$('#main').addEventListener('pointerdown', e => { const ov = e.target.closest('.ov'); if (!ov || e.target.closest('.chip,.achip,.pin,.qrov,i.r[data-id]')) return; const l = lineAt(ov, e); if (!l) return; drag = {ov, l0: l, l1: l}; });
$('#main').addEventListener('pointermove', e => { if (!drag) return; const l = lineAt(drag.ov, e); if (l && l[0] === drag.l0[0]) drag.l1 = l; });
$('#main').addEventListener('pointerup', e => {
  if (!drag) return; const {ov, l0, l1} = drag; drag = null; const n = +ov.dataset.n, j = l0[0], k = n + ':' + j;
  const a = Math.min(l0[5], l1[5]), b = Math.max(l0[6], l1[6]); const full = fullOf(k); const text = full.slice(a, b).trim(); if (text.length < 2) return;
  SEL = {k, n, j, a, b, text, x: e.clientX, y: e.clientY}; paintScan(n); showPop(e.clientX, e.clientY);
});
/* bấm vào chỗ đã tô */
$('#main').addEventListener('click', e => {
  const m = e.target.closest('mark.mk, i.r[data-id]'); if (!m || !getSelection().isCollapsed) return;
  const id = m.dataset.id; const mk = KH.unitMarks().find(x => x.id === id) || R.MYQ.find(q => q.id === id); if (!mk) return;
  SEL = {k: mk.k, text: mk.text || mk.quote, mark: mk}; showPop(e.clientX, e.clientY, mk);
});
$('#main').addEventListener('click', e => { const t = e.target.closest('span.kw'); if (!t) return; const g = KH.B.glossary.find(x => x.term === t.dataset.term); if (g) KH.dialog(g.term, `<p>${esc(KH.L2({vi: g.vi, uz: g.uz}))}</p>${g.p ? `<p class="hint">${KH.t('pg')} ${g.p}</p>` : ''}`); });

/* ---------- hành động ---------- */
function addMark(c) {
  const id = R.u.id; R.NB[id] = R.NB[id] || [];
  const ex = SEL.mark && R.NB[id].find(m => m.id === SEL.mark.id);
  if (ex) ex.c = c; else R.NB[id].push({id: uid(), k: SEL.k, text: SEL.text, c, note: '', t: Date.now()});
  KH.persist('nb', R.NB); getSelection().removeAllRanges(); hidePop(); repaint(); KH.emit('marks', c); KH.emit('side');
}
$('#pop').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || !SEL) return; const S = SEL;
  if (b.dataset.c) { addMark(b.dataset.c); return; }
  const a = b.dataset.a; hidePop(); getSelection().removeAllRanges();
  if (a === 'note') {
    const id = R.u.id; R.NB[id] = R.NB[id] || []; let m = S.mark && R.NB[id].find(x => x.id === S.mark.id);
    if (!m) { m = {id: uid(), k: S.k, text: S.text, c: 'y', note: '', t: Date.now()}; R.NB[id].push(m); }
    const body = KH.dialog(KH.t('note'), `<blockquote class="src">${esc(S.text)}</blockquote><textarea id="ntx" placeholder="${esc(KH.t('notePh'))}">${esc(m.note || '')}</textarea><div class="row"><button class="btn" id="nok">${esc(KH.t('saved').replace('Đã ', ''))} ✓</button></div>`);
    body.querySelector('#nok').onclick = () => { m.note = body.querySelector('#ntx').value.trim(); KH.persist('nb', R.NB); $('#dlg').close(); repaint(); KH.emit('side'); };
  } else if (a === 'cite') cite(S);
  else if (a === 'say') KH.say(S.text);
  else if (a === 'explain') KH.ai?.explain(S.text);
  else if (a === 'trans') KH.ai?.translate(S.text);
  else if (a === 'ask') KH.askTeacher?.(S);
  else if (a === 'path') KH.ai?.pickPath(S);
  else if (a === 'del') {
    const id = R.u.id; R.NB[id] = (R.NB[id] || []).filter(m => m.id !== S.mark.id); KH.persist('nb', R.NB);
    R.MYQ = R.MYQ.filter(q => q.id !== S.mark.id); KH.persist('myq', R.MYQ); repaint(); KH.emit('side');
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') hidePop(); });
/* A-L1-06: trích dẫn có nguồn — «…» (Tên sách, tr. N) vào bộ nhớ tạm; khung xem chặn clipboard thì hiện hộp để chép tay */
async function cite(S) {
  const pg = String(S.k).split(':')[0], c = `«${S.text.replace(/\s+/g, ' ').trim()}» (${KH.L2(KH.cfg.title)}, ${KH.tx('tr.', 'b.')} ${pg})`;
  try { await navigator.clipboard.writeText(c); KH.toast('📋 ' + KH.tx('Đã chép trích dẫn', 'Iqtibos nusxalandi')); return; } catch (e) {}
  const body = KH.dialog('📋 ' + KH.tx('Trích dẫn', 'Iqtibos'), `<textarea id="ctx" readonly>${esc(c)}</textarea><p class="hint">${esc(KH.tx('Chọn và chép đoạn trên (Ctrl/⌘+C).', 'Nusxalang.'))}</p>`);
  const t = body.querySelector('#ctx'); t.focus(); t.select();
}
/* ghim chú thích trên ảnh trang: khối có số mũ → nút ở đầu dòng đầu của khối */
const prevScan = KH.scanExtra;
KH.scanExtra = n => {
  let h = prevScan ? prevScan(n) : ''; if (!R.u || !R.LAY.mk && !R.LAY.kw) return h; const p = R.u.pages.find(x => x.n === n); if (!p) return h; const g = KH.B.geo[n] || {L: []};
  p.b.forEach((b, j) => { const html = b.t === 'v' ? b.lines.join(' ') : b.html || ''; const nums = [...html.matchAll(/data-fn="([^"]+)"/g)].map(m => m[1]); if (!nums.length) return; const l = (g.L || []).find(x => x[0] === j); if (!l) return;
    nums.forEach((f, i) => { if (KH.B.book.notes?.[f]) h += `<button class="pin fn" data-fnpin="${esc(f)}" style="left:${Math.min(97, l[3] / 10 + i * 2.4)}%;top:${l[2] / 10}%" aria-label="${esc(KH.tx('Chú thích', 'Izoh'))} ${esc(f.split(':')[1])}">${esc(f.split(':')[1])}</button>`; }); });
  return h;
};
$('#main').addEventListener('click', e => { const f = e.target.closest('[data-fnpin]'); if (!f) return; e.stopPropagation(); const t = KH.B.book.notes?.[f.dataset.fnpin]; if (t) KH.dialog(KH.tx('Chú thích', 'Izoh') + ' ' + f.textContent, `<p>${esc(t)}</p>`); });
})();
