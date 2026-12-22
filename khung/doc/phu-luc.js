/* KHUNG · Lớp I: PHỤ LỤC — 🕰 Trục lịch sử (+ so sánh hai tác phẩm), 📐 Sổ tay lý luận (+ thẻ ghi nhớ), 📚 Giá sách mở rộng, 👥 Dự án & nhóm,
   📐 Thuật ngữ (từ chú thích của sách), 🔍 Đối chiếu nguồn. Dữ liệu: KH.B.tl, theory, shelf (nạp lười), hoạt động nhóm từ KH.hd.
   db: data/users/<uid>/{shelf, th}, cfg/shelf[@lớp] {links, extra} (GV), cfg/gx_<bài>_<khối>[@lớp] (GV), grp/<bài>_<khối>_<nhóm>[@lớp], cache/<id>. */
(() => {
'use strict';
const KH = window.KH, {$, $$, esc, snip, uid} = KH.u, R = KH.R;
const tx = (a, b) => KH.tx(a, b), isT = () => KH.cap.isT;
const W = KH.PL = {tab: KH.ls.get('apxtab') || 'tl', sh: KH.ls.get('shelf') || {}, th: KH.ls.get('th') || {}, shF: 'all', shCfg: null, gr: null, card: 0, flip: false};
KH.on('db', async () => {
  const [sh, th] = await Promise.all([KH.loadDoc('shelf', null), KH.loadDoc('th', null)]);
  if (sh) { for (const [k, v] of Object.entries(sh)) if (!W.sh[k] || (v.t || 0) > (W.sh[k].t || 0)) W.sh[k] = v; KH.persist('shelf', W.sh); }
  if (th) { W.th = Object.assign({}, th, W.th); KH.persist('th', W.th); }
  W.shCfg = null; if (KH.view.k === 'apx') render();
});
const clsNow = () => KH.hd?.clsNow?.() || '';
const uOf = id => KH.B.unitById[id];
const vSec = s => KH.secT ? KH.secT(s) : s;
const ln = (u, pg) => `<a href="#${u.id}/${pg}">${tx('tr.', 'b.')} ${pg}</a>`;
const blk = (u, k) => { const b = u && KH.B.blockAt(u, k); return b ? KH.B.readable(b) : ''; };
const viOrig = (vi, orig) => KH.lang === 'vi' && vi ? `${esc(vi)}<details class="uzo"><summary>${tx('Nguyên văn tiếng Uzbek', 'Asl matn')}</summary>${esc(orig)}</details>` : esc(orig);
const TABS = () => [['tl', '🕰 ' + tx('Trục lịch sử', 'Tarix chizigʻi')], ['th', '📐 ' + tx('Sổ tay lý luận', 'Nazariya daftari')], ['sh', '📚 ' + tx('Giá sách mở rộng', 'Tavsiya javoni')],
  ['gr', '👥 ' + tx('Dự án & nhóm', 'Loyiha va guruh')], ['gl', '🔤 ' + tx('Thuật ngữ', 'Atamalar')], ['dc', '🔍 ' + tx('Đối chiếu nguồn', 'Manba bilan solishtirish')]];

KH.addView('apx', {nav: ['Phụ lục', 'Ilovalar'], icon: '📑', show(arg) {
  if (arg?.tab) W.tab = arg.tab; if (arg?.gr) W.gr = arg.gr; KH.ls.set('apxtab', W.tab);
  render(); scrollTo(0, 0); KH.emit('side');
  const need = {th: 'theory.json', sh: 'shelf.json'}[W.tab]; if (need && KH.napLuoi && !KH.B[need.replace('.json', '')]?.length) KH.napLuoi(need).then(() => KH.view.k === 'apx' && render());
  if (W.tab === 'sh' && W.shCfg === null) loadShelfCfg().then(() => KH.view.k === 'apx' && W.tab === 'sh' && render());
}});
function render() {
  let h = `<div class="home apx"><h1 style="font:600 26px var(--serif);margin:4px 0 8px">📑 ${esc(KH.t('apx'))}</h1><div class="apxtabs" role="tablist">${TABS().map(([k, l]) => `<button role="tab" class="ib" data-apx="${k}" aria-selected="${W.tab === k}">${l}</button>`).join('')}</div><div id="apxb">`;
  h += ({tl: tlHTML, th: thHTML, sh: shHTML, gr: grHTML, gl: glHTML, dc: dcHTML}[W.tab] || tlHTML)();
  $('#main').innerHTML = h + '</div></div>';
  if (W.tab === 'gr') hydrateGr();
}
KH.on('lang', () => { if (KH.view.k === 'apx') render(); });

/* ---------- 🕰 trục lịch sử ---------- */
const TL = () => KH.B.tl || {rows: [], era: [], seg: [], ticks: []};
function tlX(y) {
  const seg = TL().seg?.length ? TL().seg : [[Math.min(...rowsY(), 1400), 2030, 0, 100]];
  for (const [a, b, x0, x1] of seg) if (y >= a && y <= b) return x0 + (y - a) / (b - a) * (x1 - x0);
  for (let i = 0; i < seg.length - 1; i++) if (y > seg[i][1] && y < seg[i + 1][0]) return (seg[i][3] + seg[i + 1][2]) / 2;
  return y < seg[0][0] ? seg[0][2] : seg.at(-1)[3];
}
const rowsY = () => TL().rows.flatMap(r => r.y || []).filter(Boolean);
KH.eraOf = u => { const r = TL().rows.find(x => x.u === u?.id); return r?.y ? `${r.y[0]}–${r.y[1] || ''}` : r?.folk ? tx('dân gian', 'xalq ogʻzaki') : ''; };
function tlHTML() {
  const T = TL(); if (!T.rows.length && !KH.B.timeline.length) return `<p class="hint">${tx('Cuốn này chưa có dữ liệu trục thời gian (timeline.json).', 'Maʼlumot yoʻq.')}</p>`;
  if (!T.rows.length) return KH.B.timeline.map(x => `<div class="note"><b>${esc(x.y)}</b> — ${esc(KH.L2(x.t))}${x.u && uOf(x.u) ? ` · <a href="#${x.u}">${esc(KH.uTitle(uOf(x.u)))}</a>` : ''}</div>`).join('');
  let h = `<h2 class="apxh">${tx('Trục lịch sử văn học', 'Adabiyot tarixi chizigʻi')}</h2><p class="hint">${tx('Sách sắp xếp theo tiến trình lịch sử. Thanh màu là cuộc đời tác giả, chấm là năm tác phẩm / sự kiện. Mọi năm tháng đều lấy từ sách, kèm số trang — bấm chấm để mở đúng trang. Bấm tên để mở bài.', 'Rangli chiziq — adibning hayot yillari, nuqta — asar yili. Barcha sanalar darslikdan olingan.')}</p>`;
  const ticks = T.ticks?.length ? T.ticks : [];
  h += `<div class="tl"><div class="tlrow tlaxis"><span class="tll"></span><div class="tlt">${ticks.map(y => `<i class="tk" style="left:${tlX(y)}%">${y}</i>`).join('')}${(T.seg || []).slice(1).map(sg => `<i class="tbrk" style="left:${sg[2] - 2}%">≈</i>`).join('')}${(T.era || []).map(([y, vi, uz, pg, u], i) => `<a class="tev${i % 2 ? ' lo' : ''}" style="left:${tlX(y)}%" href="#${u || ''}${pg ? '/' + pg : ''}" title="${esc(tx(vi, uz))} · ${tx('tr.', 'b.')} ${pg}"><b>${esc(tx(vi, uz))}</b></a>`).join('')}</div></div>`;
  let last = '';
  for (const u of KH.B.units) {
    const d = T.rows.find(r => r.u === u.id); if (!d) continue;
    if (u.sec !== last) { h += `<div class="tlsec">${esc(vSec(u.sec))}</div>`; last = u.sec; }
    let tr = (T.era || []).map(([y]) => `<i class="tvl" style="left:${tlX(y)}%"></i>`).join('');
    if (d.folk) tr += `<span class="tlfolk">${tx('Dân gian · truyền miệng, không có niên đại', 'Xalq ogʻzaki ijodi · aniq sanasi yoʻq')}</span>`;
    if (d.survey) tr += `<span class="tlfolk sv">${tx('Bài khái quát giai đoạn', 'Davrga umumiy sharh')}</span>`;
    if (d.y) { const a = tlX(d.y[0]), b = tlX(d.y[1] || 2026); tr += `<span class="tlbar${d.y[1] ? '' : ' live'}${d.world ? ' world' : ''}" style="left:${a}%;width:${Math.max(1.2, b - a)}%"><em>${d.y[0]}${d.y[1] ? '–' + d.y[1] : ''}</em></span>`; }
    for (const [y, pg, uz, vi, y2] of d.ev || []) tr += `<a class="tldot" style="left:${tlX(y)}%${y2 ? `;width:${Math.max(1, tlX(y2) - tlX(y))}%` : ''}" href="#${u.id}/${pg}" title="${esc(tx(vi, uz))} · ${tx('trang', 'bet')} ${pg}" aria-label="${esc(tx(vi, uz))}"></a>`;
    const ok = R.PROG[u.id]?.read ? '<span class="ok">✓</span> ' : '';
    h += `<div class="tlrow"><a class="tll" href="#${u.id}">${ok}<b>${esc(d.a || u.author || KH.uTitle(u))}${d.world ? ' 🌍' : ''}</b>${d.y ? `<span class="tly">${d.y[0]}${d.y[1] ? '–' + d.y[1] : ''}</span>` : ''}<small>${esc(snip(KH.uTitle(u), 60))} · ${tx('tr.', 'b.')} ${d.pg || u.p[0]}</small></a><div class="tlt">${tr}</div></div>`;
  }
  h += `</div><div class="tlkey"><span><i class="k1"></i>${tx('Cuộc đời tác giả', 'Hayot yillari')}</span><span><i class="k2"></i>${tx('Tác phẩm / sự kiện (có số trang)', 'Asar / voqea (bet bilan)')}</span><span><i class="k3"></i>${tx('Văn học thế giới', 'Jahon adabiyoti')}</span>${(T.seg || []).length > 1 ? `<span>≈ ${tx('rút gọn', 'qisqartirilgan')} ${T.seg[0][1]}–${T.seg[1][0]}</span>` : ''}</div>`;
  const opts = sel => T.rows.filter(r => r.a && uOf(r.u)).map(r => `<option value="${r.u}"${r.u === sel ? ' selected' : ''}>${KH.eraOf(uOf(r.u))} · ${esc(snip(KH.uTitle(uOf(r.u)), 60))}</option>`).join('');
  const L = T.rows.filter(r => r.a && uOf(r.u));
  h += `<div class="cmpbox"><h3>✨ ${tx('Đặt hai tác phẩm ở hai thời kỳ cạnh nhau', 'Ikki davr asarini yonma-yon qoʻyish')}</h3><p class="hint">${tx('Chọn hai bài thuộc hai thời kỳ khác nhau. AI gợi 4 câu hỏi so sánh (chủ đề, hình tượng / biểu tượng, thể loại, thái độ của tác giả với thời đại), mỗi câu chỉ ra một đoạn cụ thể trong cả hai văn bản. AI không đưa đáp án — em tự tìm câu trả lời trong sách.', 'AI 4 ta qiyosiy savol taklif qiladi; javobni oʻzingiz topasiz.')}</p>
    <div class="row"><label class="lbl">${tx('Tác phẩm 1', '1-asar')}<select id="cmpA">${opts(L[0]?.u)}</select></label><label class="lbl">${tx('Tác phẩm 2', '2-asar')}<select id="cmpB">${opts(L.at(-1)?.u)}</select></label><button class="btn" data-cmp>✨ ${tx('Gợi câu hỏi so sánh', 'Savollar')}</button></div><div class="msg ai" id="cmpOut" data-l="AI" hidden></div></div>`;
  return h;
}
const digest = (u, max = 4500) => `UNIT: ${u.title} (pages ${u.p[0]}–${u.p[1]})\n` + KH.B.unitText(u, max);
async function tlCompare() {
  const a = uOf($('#cmpA').value), b = uOf($('#cmpB').value), out = $('#cmpOut'); out.hidden = false;
  if (!a || !b || a === b) { out.textContent = tx('Hãy chọn hai bài khác nhau.', 'Ikki xil dars tanlang.'); return; }
  const G = window.GOI || {};
  await KH.ai?.ask(`${G.nguyenTac ? G.nguyenTac() : ''}\n\nTASK (cross-period comparison): Write 4 comparison questions linking the two units below (different periods). Each question must point to one concrete passage in EACH text (quote a few original words from each, verbatim) and to the historical context the textbook gives. Mix: theme, image/symbol, form/genre, the author's stance toward his time. Do not answer them. Then one line suggesting which question suits a group debate.\n\n${digest(a)}\n\n${digest(b)}`, out);
}

/* ---------- 📐 sổ tay lý luận ---------- */
const TH = () => KH.B.theory || [];
const thName = d => KH.L2(d.ten);
const thUz = d => Array.isArray(d.ten) ? d.ten[1] : thName(d);
function thDefText(d) { const u = uOf(d.dn?.u) || KH.B.unitOfPage(d.dn?.pg); return (d.dn?.k || []).map(k => blk(u, k)).filter(Boolean).join(' '); }
function thHTML() {
  const L = TH(); if (!L.length) return `<p class="hint">${esc(KH.t('wait'))}</p>`;
  const DEF = L.filter(d => d.loai === 'dinh_nghia' && d.dn), USE = L.filter(d => d.loai !== 'dinh_nghia'); const nk = DEF.filter(d => W.th[thUz(d)]).length;
  let h = `<h2 class="apxh">${tx('Sổ tay lý luận văn học', 'Adabiyot nazariyasi daftari')}</h2><p class="hint">${tx('Cột trái: những khái niệm sách tự định nghĩa (dịch sang tiếng Việt, kèm nguyên văn và số trang). Cột phải: khái niệm sách dùng nhiều lần nhưng không có ô định nghĩa — bấm để xem các chỗ chúng xuất hiện. Phần giải thích của AI luôn có nhãn và cần thầy cô kiểm tra.', 'Chapda — darslik taʼriflari, oʻngda — taʼrifsiz qoʻllangan atamalar.')}</p>`;
  h += `<div class="row"><button class="btn ghost" data-thfc>🃏 ${tx('Ôn bằng thẻ ghi nhớ', 'Kartochkalar')}</button><span class="hint">${tx('Em đã nắm', 'Oʻzlashtirildi')} ${nk}/${DEF.length}</span><span class="thprog"><i style="width:${DEF.length ? Math.round(nk / DEF.length * 100) : 0}%"></i></span></div><div id="thfc">${W.cards ? fcHTML() : ''}</div>`;
  h += `<div class="thgrid"><section><h3>📗 ${tx('Sách định nghĩa', 'Darslik taʼriflari')} · ${DEF.length}</h3>`;
  for (const d of DEF) { const u = uOf(d.dn.u) || KH.B.unitOfPage(d.dn.pg); h += `<article class="thc${W.th[thUz(d)] ? ' ok' : ''}"><header><b>${esc(thName(d))}</b>${KH.lang === 'vi' ? ` <i class="hint">${esc(thUz(d))}</i>` : ''} · ${u ? ln(u, d.dn.pg) + ' · ' + esc(snip(KH.uTitle(u), 40)) : ''}</header><blockquote class="aq">${viOrig(d.vi, thDefText(d))}</blockquote><div class="arow"><label><input type="checkbox" data-thk="${esc(thUz(d))}" ${W.th[thUz(d)] ? 'checked' : ''}> ${tx('Em đã nắm', 'Oʻzlashtirdim')}</label><button class="abtn" data-thx="${esc(d.id)}">🔎 ${tx('Tìm ví dụ ở các bài khác', 'Boshqa darslardan misol')}</button></div><div class="aout" data-tho="${esc(d.id)}"></div></article>`; }
  h += `</section><section><h3>📙 ${tx('Sách dùng mà chưa định nghĩa', 'Taʼrifsiz qoʻllangan')} · ${USE.length}</h3>`;
  for (const d of USE) {
    const ks = d.k || []; const occ = ks.map(k => { const u = KH.B.unitOfPage(+String(k).split(':')[0]); return u ? `<a href="#${u.id}/${String(k).split(':')[0]}">${esc(snip(u.author || KH.uTitle(u), 24))} · ${String(k).split(':')[0]}</a>` : ''; }).join('');
    h += `<details class="thu"><summary><b>${esc(thName(d))}</b>${KH.lang === 'vi' ? ` <i class="hint">${esc(thUz(d))}</i>` : ''} <span class="hint">${d.so_lan || ks.length}× · ${(d.dung || []).length} ${tx('bài', 'dars')}</span></summary><div class="thocc">${occ}</div><button class="abtn" data-thai="${esc(d.id)}">✨ ${tx('AI giải thích ngắn (cần kiểm tra)', 'AI qisqa izohi (tekshirish kerak)')}</button><div class="aout" data-tho="${esc(d.id)}"></div></details>`;
  }
  return h + '</section></div>';
}
function fcHTML() {
  const L = W.cards; if (!L?.length) return ''; const d = L[W.card % L.length];
  return `<div class="fc" data-thflip role="button" tabindex="0">${W.flip ? `<div><div style="font-size:15px">${viOrig(d.vi, thDefText(d))}</div><small class="hint">${tx('trang', 'bet')} ${d.dn.pg}</small></div>` : `<div><b>${esc(thName(d))}</b><br><small class="hint">${tx('Bấm để lật thẻ — em tự nhắc lại định nghĩa trước', 'Aylantirish uchun bosing')}</small></div>`}</div><div class="row" style="justify-content:center"><span class="hint">${W.card % L.length + 1}/${L.length}</span><button class="abtn" data-thfn="0">↻ ${tx('Chưa nhớ', 'Yana')}</button><button class="btn sm" data-thfn="1">✓ ${tx('Đã nhớ', 'Esladim')}</button></div>`;
}
async function cacheAsk(key, prompt, el) {
  const {db} = KH.cap; if (db) { try { const s = await db.doc('cache/' + key).get(); if (s.exists && s.data().text) { el.textContent = s.data().text; return; } } catch (e) {} }
  const r = await KH.ai?.ask(prompt, el, {modelTier: 'quick'}); if (r && db) db.doc('cache/' + key).set({text: r, t: Date.now()}).catch(() => {});
}
KH.cacheAsk = cacheAsk;
const hash = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 0).toString(36); };
async function thAI(id, mode) {
  const d = TH().find(x => x.id === id), out = document.querySelector(`[data-tho="${CSS.escape(id)}"]`); if (!d || !out) return;
  out.innerHTML = '<div class="msg ai" data-l="AI"></div>'; const box = out.firstChild; const G = window.GOI || {};
  if (mode === 'x') { const read = KH.B.units.filter(u => (R.PROG[u.id]?.read || u.id === R.u?.id) && u.id !== d.dn?.u).slice(0, 6); const pool = read.length ? read : KH.B.units.filter(u => u.id !== d.dn?.u).slice(0, 4);
    return KH.ai?.ask(`${G.nguyenTac ? G.nguyenTac() : ''}\n\nTASK: The textbook defines the concept below. Find 2–3 places in OTHER units of the textbook (excerpts supplied) where this concept can be observed. For each: unit name, quote the original words verbatim, and one neutral line on how the concept shows (form, not feelings). If none fits, say so honestly. End with a question inviting the student to find one more example.\n\nCONCEPT: ${thUz(d)}\nTEXTBOOK DEFINITION (page ${d.dn.pg}): ${thDefText(d)}\n\n${pool.map(u => digest(u, 2500)).join('\n\n')}`, box); }
  const ctxs = (d.k || []).slice(0, 6).map(k => { const u = KH.B.unitOfPage(+String(k).split(':')[0]); return `- ${u?.title}, page ${String(k).split(':')[0]}: “${snip(blk(u, k), 280)}”`; }).join('\n');
  return cacheAsk(`th_${KH.lang}_${hash(id)}`, `You help grade-11 students using the textbook "${KH.L2(KH.cfg.title)}". The textbook uses the literary term below but gives no definition box for it. Give: (1) a short, standard school-level definition in ${KH.lang === 'uz' ? 'Uzbek (Latin script)' : 'Vietnamese'} (2–3 sentences, no invented authorities); (2) one line linking it to one of the textbook contexts listed (quote a few original words). Start with the label "[AI]". Keep under 110 words.\n\nTERM: ${thUz(d)}\nCONTEXTS IN THE TEXTBOOK:\n${ctxs}`, box);
}

/* ---------- 📚 giá sách mở rộng ---------- */
async function loadShelfCfg() {
  W.shCfg = {links: {}, extra: []}; const {db} = KH.cap; if (!db) return;
  try { const c = clsNow(); let sn = c ? await db.doc(`cfg/shelf@${c}`).get() : null; if (!sn?.exists) sn = await db.doc('cfg/shelf').get(); if (sn.exists) W.shCfg = Object.assign({links: {}, extra: []}, JSON.parse(JSON.stringify(sn.data()))); } catch (e) {}
}
async function saveShelfCfg() { const {db} = KH.cap; if (!db || !isT()) { KH.toast(tx('Cần mở sách khi đã đăng nhập (giáo viên) để lưu cho lớp.', 'Saqlash uchun kiring.')); return; } const c = clsNow(); try { await db.doc(c ? `cfg/shelf@${c}` : 'cfg/shelf').set(W.shCfg); KH.toast('✓ ' + (c || tx('mọi lớp', 'barcha'))); } catch (e) { KH.toast('⚠ ' + (e?.code || '')); } }
const SHK = () => ({watch: ['🎬', tx('Xem', 'Tomosha')], listen: ['🎧', tx('Nghe', 'Tinglash')], read: ['📖', tx('Đọc thêm', 'Mutolaa')]});
const shKey = x => x.key_mau || x.id;
function shItems() {
  const L = (KH.B.shelf || []).map(x => ({...x, key: shKey(x)}));
  for (const x of W.shCfg?.extra || []) L.push({key: 'x|' + x.id, id: x.id, u: x.u, pg: uOf(x.u)?.p[0], ten: [x.title, x.title], mo_ta: [x.note || '', x.note || ''], kind: x.kind || 'read', extra: x});
  return L;
}
function qrBtn(num) { const q = KH.B.qr?.[num]; if (!q) return ''; const kind = {V: tx('Video', 'Video'), A: tx('Audio', 'Audio'), P: 'PDF'}[q.kind] || 'QR'; return `<button class="abtn" data-qr="${esc(num)}">▶ ${tx('NXB', 'Nashriyot')}: ${kind} ${tx('số', '№')} ${esc(num)}</button>`; }
function shHTML() {
  const L = shItems(), K = SHK(), S = W.sh; if (!L.length && !KH.B.shelf) return `<p class="hint">${esc(KH.t('wait'))}</p>`;
  const done = L.filter(x => S[x.key]?.done).length;
  let h = `<h2 class="apxh">${tx('Giá sách mở rộng cả năm', 'Yillik tavsiya javoni')}</h2><p class="hint">${tx('Mọi mục “Tavsiya” (gợi ý) và “Mutolaa / Mustaqil oʻqish” (đọc thêm) của sách ở một chỗ. Em đánh dấu đã xem / đã đọc và ghi phiếu đọc ngắn. Thầy cô có thể gắn đường link đã kiểm tra cho từng mục.', 'Barcha “Tavsiya” va “Mustaqil oʻqish” boʻlimlari bir joyda.')}</p>`;
  h += `<div class="row"><div class="seg">${[['all', tx('Tất cả', 'Hammasi')], ['watch', K.watch.join(' ')], ['listen', K.listen.join(' ')], ['read', K.read.join(' ')], ['todo', tx('Chưa làm', 'Qolganlari')]].map(([k, l]) => `<button class="ib" data-shf="${k}" aria-pressed="${W.shF === k}">${l}</button>`).join('')}</div><span class="hint">${tx('Đã xong', 'Bajarildi')} ${done}/${L.length}</span><span class="thprog"><i style="width:${L.length ? Math.round(done / L.length * 100) : 0}%"></i></span>${isT() ? `<button class="abtn" data-shadd>＋ ${tx('Thêm tư liệu', 'Qoʻshish')}</button>` : ''}</div>`;
  if (isT()) h += `<p class="hint">${tx('Đang sửa cho', 'Tahrir')}: <b>${esc(clsNow() || tx('mọi lớp', 'barcha sinflar'))}</b></p>`;
  let last = '';
  for (const x of L) {
    if (W.shF === 'todo' ? S[x.key]?.done : (W.shF !== 'all' && x.kind !== W.shF)) continue;
    const u = uOf(x.u); if (!u) continue;
    if (u.sec !== last) { h += `<h3 class="sh">${esc(vSec(u.sec))}</h3>`; last = u.sec; }
    const lk = x.extra ? {url: x.extra.url} : W.shCfg?.links?.[x.key]; const st = S[x.key] || {}; const k = K[x.kind] || K.read;
    h += `<article class="shi${st.done ? ' ok' : ''}"><div class="shk">${k[0]}</div><div><b>${esc(KH.L2(x.ten))}</b><small class="hint" style="display:block">${esc(snip(KH.uTitle(u), 60))} · ${ln(u, x.pg || u.p[0])}${x.extra ? ' · ' + tx('thầy cô thêm', 'oʻqituvchi') : ''}${x.tac_gia?.name ? ' · ' + esc(x.tac_gia.name) : ''}</small>${x.mo_ta ? `<p class="shp">${KH.lang === 'vi' && !x.extra ? viOrig(x.mo_ta[0], x.mo_ta[1]) : esc(KH.L2(x.mo_ta))}</p>` : ''}
      <div class="arow">${lk?.url && /^https:\/\//i.test(lk.url) ? `<a class="btn sm" target="_blank" rel="noopener" href="${esc(lk.url)}">▶ ${tx('Mở (thầy cô đã kiểm tra)', 'Ochish (tekshirilgan)')}</a>${lk.note ? `<span class="hint">${esc(lk.note)}</span>` : ''}` : ''}${(x.qr || []).map(qrBtn).join('')}
      <label class="abtn"><input type="checkbox" data-shdone="${esc(x.key)}" ${st.done ? 'checked' : ''}> ${x.kind === 'read' ? tx('Đã đọc', 'Oʻqidim') : tx('Đã xem / nghe', 'Koʻrdim')}</label><button class="abtn" data-shnote="${esc(x.key)}">📝 ${tx('Phiếu đọc', 'Mutolaa qaydi')}${st.note ? ' ✓' : ''}</button>${isT() && !x.extra ? `<button class="abtn" data-shlink="${esc(x.key)}">🔗 ${tx('Link đã kiểm tra', 'Tekshirilgan havola')}</button>` : ''}${isT() && x.extra ? `<button class="abtn" data-shdel="${esc(x.id)}">🗑</button>` : ''}</div></div></article>`;
  }
  return h + `<p class="hint">${tx('Nút “NXB: Video/Audio/PDF số …” mở thẳng tư liệu của đúng mã QR in cạnh mục đó. Link có nhãn “đã kiểm tra” là do thầy cô chọn.', '“Nashriyot” tugmasi QR-kod materialini ochadi.')}</p>`;
}
function shNoteDlg(key) {
  const st = W.sh[key] || {}, n = st.note || {};
  const F = [['a', tx('Điều còn đọng lại trong em', 'Menda qolgan taassurot')], ['b', tx('Một chi tiết hoặc câu em nhớ (trích nếu được)', 'Esimda qolgan tafsilot')], ['c', tx('Nối với bài trong sách: giống và khác ở đâu?', 'Darslikdagi asar bilan bogʻlang')], ['d', tx('Câu hỏi em muốn mang lên lớp', 'Darsga savolim')]];
  const body = KH.dialog('📝 ' + tx('Phiếu đọc / xem', 'Mutolaa qaydi'), `${F.map(([k, l]) => `<label class="lbl">${l}</label><textarea data-shf2="${k}" rows="2" style="min-height:54px">${esc(n[k] || '')}</textarea>`).join('')}<div class="row"><button class="btn" id="shOk">${tx('Lưu', 'Saqlash')}</button></div><p class="hint">${tx('Phiếu lưu trong tài khoản của em.', 'Hisobingizda saqlanadi.')}</p>`);
  body.querySelector('#shOk').onclick = () => { const o = {}; body.querySelectorAll('[data-shf2]').forEach(t => { if (t.value.trim()) o[t.dataset.shf2] = t.value.trim(); }); W.sh[key] = Object.assign(W.sh[key] || {}, {note: Object.keys(o).length ? o : null, done: Object.keys(o).length ? true : W.sh[key]?.done, t: Date.now()}); KH.persist('shelf', W.sh); $('#dlg').close(); render(); };
}
function shLinkDlg(key) {
  const cur = W.shCfg.links[key] || {};
  const body = KH.dialog('🔗 ' + tx('Link đã kiểm tra', 'Tekshirilgan havola'), `<label class="lbl">URL (https://…)</label><input type="text" id="shU" value="${esc(cur.url || '')}" placeholder="https://"><label class="lbl">${tx('Ghi chú cho học sinh (tuỳ chọn)', 'Izoh')}</label><input type="text" id="shN" value="${esc(cur.note || '')}"><div class="row"><button class="btn" id="shOk">${tx('Lưu', 'Saqlash')}</button>${cur.url ? `<button class="btn ghost" id="shRm">${tx('Xoá link', 'Oʻchirish')}</button>` : ''}</div>`);
  body.querySelector('#shOk').onclick = async () => { const url = body.querySelector('#shU').value.trim(); if (url && !/^https:\/\//i.test(url)) { KH.toast(tx('Link phải bắt đầu bằng https://', 'https:// kerak')); return; } if (url) W.shCfg.links[key] = {url, note: body.querySelector('#shN').value.trim()}; else delete W.shCfg.links[key]; $('#dlg').close(); await saveShelfCfg(); render(); };
  const rm = body.querySelector('#shRm'); if (rm) rm.onclick = async () => { delete W.shCfg.links[key]; $('#dlg').close(); await saveShelfCfg(); render(); };
}
function shAddDlg() {
  const body = KH.dialog('＋ ' + tx('Thêm tư liệu đọc / xem thêm', 'Qoʻshimcha manba qoʻshish'), `<label class="lbl">${tx('Tên tư liệu', 'Nomi')}</label><input type="text" id="axT"><label class="lbl">${tx('Gắn với bài', 'Dars')}</label><select id="axU">${KH.B.units.map(u => `<option value="${u.id}"${u.id === R.u?.id ? ' selected' : ''}>${esc(KH.uTitle(u))}</option>`).join('')}</select><label class="lbl">${tx('Loại', 'Turi')}</label><select id="axK">${Object.entries(SHK()).map(([k, v]) => `<option value="${k}">${v.join(' ')}</option>`).join('')}</select><label class="lbl">URL (https://)</label><input type="text" id="axL" placeholder="https://"><label class="lbl">${tx('Ghi chú', 'Izoh')}</label><input type="text" id="axN"><div class="row"><button class="btn" id="axOk">${tx('Thêm', 'Qoʻshish')}</button></div>`);
  body.querySelector('#axOk').onclick = async () => { const title = body.querySelector('#axT').value.trim(), url = body.querySelector('#axL').value.trim(); if (!title) return; if (url && !/^https:\/\//i.test(url)) { KH.toast('https://'); return; } W.shCfg.extra.push({id: uid(), title, url, u: body.querySelector('#axU').value, kind: body.querySelector('#axK').value, note: body.querySelector('#axN').value.trim()}); $('#dlg').close(); await saveShelfCfg(); render(); };
}

/* ---------- 👥 dự án & nhóm ---------- */
const grActs = () => (KH.hd?.allActs() || []).filter(a => KH.hd.isGrp(a));
function grHTML() {
  const L = grActs(); if (W.gr && !L.some(a => `${a.u}|${a.k}` === W.gr)) W.gr = null;
  let h = `<h2 class="apxh">${tx('Dự án & nhóm', 'Loyiha va guruh')}</h2><div class="grwrap"><aside class="grlist"><h3 class="sh">${tx('Hoạt động nhóm & dự án trong sách', 'Guruh ishlari va loyihalar')} · ${L.length}</h3>`;
  let last = '';
  for (const a of L) { const u = uOf(a.u); if (u.sec !== last) { h += `<div class="hint" style="margin-top:8px">${esc(vSec(u.sec))}</div>`; last = u.sec; } const key = `${a.u}|${a.k}`, g = R.AW[a.k]?.g;
    h += `<button class="gri${W.gr === key ? ' on' : ''}" data-grsel="${esc(key)}"><span>${a.ty === 'group' ? '👥' : '🎨'}</span><b>${esc(snip(KH.hd.aTitle(a), 44))}</b><small>${esc(snip(u.author || KH.uTitle(u), 30))} · ${tx('tr.', 'b.')} ${a.n}${g ? ' · ' + tx('nhóm em', 'guruhim') + ' ' + g : ''}</small></button>`; }
  h += `</aside><section class="grmain" id="grmain">${W.gr ? '…' : `<p class="hint">${isT() ? tx('Chọn một hoạt động bên trái để mở bảng điều phối nhóm: số nhóm, giao vai hoặc phe tranh luận, tiêu chí chấm, xem bảng của từng nhóm theo thời gian thực và nhận xét từng nhóm.', 'Boshqaruv panelini ochish uchun faoliyatni tanlang.') : tx('Chọn một hoạt động để xem nhóm em được giao vai gì, tiêu chí chấm và nhận xét của thầy cô.', 'Guruhingiz roli, mezonlar va oʻqituvchi fikrini koʻrish uchun tanlang.')}</p>`}</section></div>`;
  return h;
}
const GRSUB = {};
async function hydrateGr() {
  const main = $('#grmain'); if (!main || !W.gr) return;
  const [uid0, k] = W.gr.split('|'); const a = grActs().find(x => x.u === uid0 && x.k === k); if (!a) return; const u = uOf(uid0);
  const gx = await KH.hd.loadGx(uid0, k); const c = clsNow(); const V = (window.GOI?.hoatDong?.vai || []).map(x => KH.L2(x));
  let h = `<div class="acthead"><span class="atype">${KH.hd.ten(a.ty).join(' ')}</span> <b>${esc(KH.hd.aTitle(a))}</b> <small>${esc(snip(KH.uTitle(u), 50))} · <a href="#${u.id}/${a.n}">${tx('tr.', 'b.')} ${a.n} · ${tx('mở trong sách', 'kitobda')}</a></small></div><blockquote class="aq">${esc(snip(a.text, 900))}</blockquote>`;
  h += `<p class="hint">${tx('Lớp', 'Sinf')}: <b>${esc(c || tx('chưa chọn lớp, đang dùng chung', 'umumiy'))}</b>${isT() ? '' : R.AW[k]?.g ? ` · ${tx('Em ở nhóm', 'Guruhingiz')} <b>${R.AW[k].g}</b>` : ` · ${tx('Em chưa chọn nhóm — chọn trong trang sách (✎ hoạt động)', 'Guruh tanlanmagan')}`}</p>`;
  h += `<div class="crit"><b>📋 ${tx('Tiêu chí đánh giá', 'Baholash mezonlari')}</b>${isT() ? `<textarea id="gxCrit" rows="4">${esc(gx.crit.join('\n'))}</textarea>` : `<ul>${gx.crit.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`}</div>`;
  if (isT()) h += `<div class="row"><label class="lbl" style="margin:0">${tx('Số nhóm', 'Guruhlar soni')}</label><select id="gxN" style="width:auto">${[2, 3, 4, 5, 6].map(n => `<option${+gx.n === n ? ' selected' : ''}>${n}</option>`).join('')}</select><button class="btn" data-gxsave>${tx('Lưu điều phối', 'Saqlash')}</button>${!c ? `<span class="hint">⚠ ${tx('Chưa chọn lớp: bảng nhóm dùng chung cho mọi lớp.', 'Sinf tanlanmagan.')}</span>` : ''}</div>`;
  const groups = isT() ? Array.from({length: gx.n}, (_, i) => i + 1) : (R.AW[k]?.g ? [R.AW[k].g] : []);
  h += `<div class="grgrid">`;
  for (const g of groups) {
    const role = gx.roles[g] || '';
    h += `<div class="grc"><header><b>${tx('Nhóm', 'Guruh')} ${g}</b> ${isT() ? `<input type="text" list="gxVai" data-gxr="${g}" value="${esc(role)}" placeholder="${esc(tx('Vai / nhiệm vụ của nhóm', 'Guruh roli'))}">` : role ? `<span class="role">🎯 ${esc(role)}</span>` : ''}</header><div class="grboard" data-grb="${g}"><span class="hint">${tx('Bảng nhóm còn trống.', 'Taxta boʻsh.')}</span></div><div data-grl="${g}"></div>`;
    h += isT() ? `<label class="lbl">💬 ${tx('Nhận xét của thầy cô', 'Oʻqituvchi fikri')}</label><textarea data-gxf="${g}" rows="2" style="min-height:50px">${esc(gx.fb[g] || '')}</textarea><button class="abtn" data-gxai="${g}">✨ ${tx('AI gợi ý nhận xét theo tiêu chí', 'AI fikr taklifi')}</button><div class="aout" data-gxo="${g}"></div>` : gx.fb[g] ? `<div class="msg ai" data-l="${tx('Thầy cô', 'Oʻqituvchi')}">${esc(gx.fb[g])}</div>` : `<p class="hint">${tx('Chưa có nhận xét.', 'Hali fikr yoʻq.')}</p>`;
    h += '</div>';
  }
  if (!groups.length) h += `<p class="hint">${tx('Mở hoạt động trong sách, chọn số nhóm của em để cùng viết bảng chung với các bạn.', 'Darslikda guruh raqamingizni tanlang.')}</p>`;
  main.innerHTML = h + `</div><datalist id="gxVai">${V.map(v => `<option value="${esc(v)}">`).join('')}</datalist>`;
  for (const x in GRSUB) { try { GRSUB[x](); } catch (e) {} delete GRSUB[x]; }
  for (const g of groups) {
    const id = KH.hd.grpDoc(uid0, k, g, c);
    const paint = v => { const b = main.querySelector(`[data-grb="${g}"]`), l = main.querySelector(`[data-grl="${g}"]`); if (!b) return; b.innerHTML = v?.text ? `<div style="white-space:pre-wrap">${esc(v.text)}</div><small class="hint">${esc(v.by || '')}${v.t ? ' · ' + new Date(v.t).toLocaleString() : ''}</small>` : `<span class="hint">${tx('Bảng nhóm còn trống.', 'Taxta boʻsh.')}</span>`; l.innerHTML = v?.link && /^https:\/\//i.test(v.link) ? `🔗 <a href="${esc(v.link)}" target="_blank" rel="noopener">${tx('Sản phẩm của nhóm', 'Guruh mahsuloti')}</a>` : ''; };
    const {db} = KH.cap; if (!db) { paint({text: KH.ls.get('g:' + id) || ''}); continue; }
    try { GRSUB[id] = db.doc(id).onSnapshot(sn => paint(sn.exists ? sn.data() : null), () => {}); } catch (e) {}
  }
}
function gxCollect(gx) {
  const m = $('#grmain'); gx.n = +m.querySelector('#gxN').value; gx.crit = m.querySelector('#gxCrit').value.split('\n').map(x => x.trim()).filter(Boolean);
  m.querySelectorAll('[data-gxr]').forEach(i => { const v = i.value.trim(); if (v) gx.roles[i.dataset.gxr] = v; else delete gx.roles[i.dataset.gxr]; });
  m.querySelectorAll('[data-gxf]').forEach(t => { const v = t.value.trim(); if (v) gx.fb[t.dataset.gxf] = v; else delete gx.fb[t.dataset.gxf]; });
  return gx;
}
async function gxAI(g) {
  const [uid0, k] = W.gr.split('|'); const a = grActs().find(x => x.u === uid0 && x.k === k); const gx = await KH.hd.loadGx(uid0, k);
  const board = $('#grmain').querySelector(`[data-grb="${g}"]`)?.innerText || ''; const out = $('#grmain').querySelector(`[data-gxo="${g}"]`); out.innerHTML = '<div class="msg ai" data-l="AI"></div>';
  if (board.length < 20) { out.firstChild.textContent = tx('Bảng của nhóm chưa có đủ nội dung để nhận xét.', 'Mazmun yetarli emas.'); return; }
  await KH.ai?.ask(`You assist a literature TEACHER (not the students). Draft short feedback for group ${g} on the textbook activity below, organised by the teacher's criteria: for each criterion, one sentence (what is solid, quoting the group's words; what to improve). Then one question that pushes the group back to the source text. Do not grade with numbers, do not rewrite their work. The teacher will edit before sending. Reply in ${KH.lang === 'uz' ? 'Uzbek (Latin script)' : 'Vietnamese'}, under 170 words.\n\nACTIVITY "${a.title}" (page ${a.n}): ${a.text.slice(0, 1500)}\nGROUP ROLE: ${gx.roles[g] || '—'}\nCRITERIA: ${gx.crit.join('; ')}\n\nGROUP BOARD:\n"""${board.slice(0, 5000)}"""`, out.firstChild);
}

/* ---------- thuật ngữ + đối chiếu nguồn (giữ từ bản trước: V-01, V-03) ---------- */
function glHTML() {
  const G2 = KH.B.glossary; if (!G2.length) return `<p class="hint">${tx('Cuốn này chưa có glossary.json.', 'Maʼlumot yoʻq.')}</p>`;
  return `<h2 class="apxh">${tx('Thuật ngữ (từ chú thích của sách)', 'Atamalar')} · ${G2.length}</h2>` + G2.slice().sort((a, b) => a.term.localeCompare(b.term)).map(g => `<div class="note"><b>${esc(g.term)}</b> — ${esc(KH.L2({vi: g.vi, uz: g.uz}))}${g.p ? ` <small>· ${KH.t('pg')} ${g.p}</small>` : ''}</div>`).join('');
}
function dcHTML() {
  const B = KH.B, dc = B.doiChieu, nOk = Object.values(dc).filter(x => x.ok).length;
  let h = `<h2 class="apxh">${tx('Đối chiếu nguồn (chữ ↔ ảnh trang)', 'Manba bilan solishtirish')}</h2><p class="hint">${nOk}/${B.nPages} ${tx('trang đã soát', 'bet tekshirildi')}${Object.keys(dc).length ? '' : ' · ' + tx('chưa có doi-chieu.json', 'maʼlumot yoʻq')}</p>`;
  return h + Object.entries(dc).filter(([, v]) => !v.ok).map(([n, v]) => `<div class="note r"><a href="#${B.unitOfPage(+n)?.id || ''}/${n}">${KH.t('pg')} ${n}</a> — ${esc(v.ghi_chu || '')}</div>`).join('');
}

/* ---------- sự kiện ---------- */
$('#main').addEventListener('click', async e => {
  if (KH.view.k !== 'apx') return; const t = e.target;
  const tb = t.closest('[data-apx]'); if (tb) { e.preventDefault(); e.stopPropagation(); KH.go('apx', {tab: tb.dataset.apx}); return; }
  if (t.closest('[data-cmp]')) { tlCompare(); return; }
  if (t.closest('[data-thfc]')) { W.cards = TH().filter(d => d.loai === 'dinh_nghia' && d.dn).sort((a, b) => (W.th[thUz(a)] ? 1 : 0) - (W.th[thUz(b)] ? 1 : 0)); W.card = 0; W.flip = false; $('#thfc').innerHTML = fcHTML(); return; }
  if (t.closest('[data-thflip]')) { W.flip = !W.flip; $('#thfc').innerHTML = fcHTML(); return; }
  const fn = t.closest('[data-thfn]'); if (fn) { const d = W.cards[W.card % W.cards.length]; if (fn.dataset.thfn === '1') { W.th[thUz(d)] = Date.now(); KH.persist('th', W.th); } W.card++; W.flip = false; $('#thfc').innerHTML = fcHTML(); return; }
  const tx2 = t.closest('[data-thx]'); if (tx2) { thAI(tx2.dataset.thx, 'x'); return; }
  const ta = t.closest('[data-thai]'); if (ta) { thAI(ta.dataset.thai, 'ai'); return; }
  const sf = t.closest('[data-shf]'); if (sf) { W.shF = sf.dataset.shf; render(); return; }
  const sn = t.closest('[data-shnote]'); if (sn) { shNoteDlg(sn.dataset.shnote); return; }
  const sl = t.closest('[data-shlink]'); if (sl) { shLinkDlg(sl.dataset.shlink); return; }
  if (t.closest('[data-shadd]')) { shAddDlg(); return; }
  const sd = t.closest('[data-shdel]'); if (sd) { if (!await KH.confirm(tx('Xoá tư liệu này?', 'Oʻchirilsinmi?'))) return; W.shCfg.extra = W.shCfg.extra.filter(x => x.id !== sd.dataset.shdel); await saveShelfCfg(); render(); return; }
  const gs = t.closest('[data-grsel]'); if (gs) { W.gr = gs.dataset.grsel; render(); return; }
  if (t.closest('[data-gxsave]')) { const [u0, k] = W.gr.split('|'); const gx = gxCollect(JSON.parse(JSON.stringify(await KH.hd.loadGx(u0, k)))); if (KH.QL?.GX) KH.QL.GX[KH.hd.gxDoc(u0, k)] = gx; if (await KH.hd.saveGx(u0, k, gx)) hydrateGr(); return; }
  const ga = t.closest('[data-gxai]'); if (ga) { gxAI(ga.dataset.gxai); return; }
});
$('#main').addEventListener('change', e => {
  if (KH.view.k !== 'apx') return; const t = e.target;
  if (t.dataset.thk) { if (t.checked) W.th[t.dataset.thk] = Date.now(); else delete W.th[t.dataset.thk]; KH.persist('th', W.th); render(); }
  if (t.dataset.shdone) { const k = t.dataset.shdone; W.sh[k] = Object.assign(W.sh[k] || {}, {done: t.checked, t: Date.now()}); KH.persist('shelf', W.sh); render(); }
});
})();
