/* KHUNG · Lớp II: dữ liệu và kết xuất slide (dùng chung cho mọi cuốn nhân văn).
   - Hoạt động của sách → ứng viên nội dung cho từng giai đoạn (tick đưa vào slide).
   - Dàn slide sinh từ giáo án (≈40 mẫu theo phương pháp) + giáo án mẫu viết tay (lessons.json, 20 kiểu slide:
     hook, text, quote, voices, two, cards, flow, list, table, gal, img, video, media, chat, ai, cp (🔁/🚀), sim, imm, mission, sq/sw).
   - Chế độ tiếng Việt cho nội dung lớp học (vi.json của cuốn + AI dịch trang còn thiếu, có bộ nhớ đệm).
   Mọi thứ nằm trong KH.LP; lop/trinh-chieu.js (trình chiếu) và lop/lop-hoc.js (soạn giảng) dùng lại. */
(() => {
'use strict';
const KH = window.KH, {esc, snip} = KH.u, LP = KH.LP = KH.LP || {};
const G = () => window.GOI || {}, H = () => window.GOI_VH_HS || {};
const tx = (a, b) => KH.tx(a, b), T2 = a => KH.L2(a), t = k => KH.t(k);
const LANGNAME = () => KH.lang === 'uz' ? 'Uzbek (Latin script)' : 'Vietnamese';
const GUARD = () => G().nguyenTac ? G().nguyenTac() : `Reply in ${LANGNAME()}. Rely only on the supplied text.`;
const STG = () => G().giaiDoan || [];
const stOf = k => STG().find(s => s.k === k) || {k, ic: '•', ten: [k, k], ms: {}};
const stN = s => T2(s.ten), msN = (s, m) => T2((s.ms || {})[m] || ['?', '?']);
const mx = (k, m) => G().phuongPhap ? G().phuongPhap(k, m) : {pp: [], pm: [], gv: ''};
const hashStr = x => { let h = 5381; x = String(x || ''); for (let i = 0; i < x.length; i++) h = ((h << 5) + h + x.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const plainOf = html => { const d = document.createElement('div'); d.innerHTML = String(html || '').replace(/<\/(h1|h2|h3|p|li|div|small)>/g, ' $&'); d.querySelectorAll('button,select,input').forEach(b => b.remove()); return d.textContent.replace(/\s+/g, ' ').trim(); };
const safeUrl = x => /^https:\/\//i.test(x || '') || /^\/_blob\//.test(x || '') || /^(img|pages)\/[\w./-]+$/.test(x || '') ? x : '';
const asset = x => { x = String(x || ''); return /^[0-9a-f]{32}$/.test(x) ? '/_blob/' + x : x; };
const pgOf = k => { const s = String(k ?? ''); const m = s.match(/^p0*(\d+)-/); return m ? +m[1] : +s.split(':')[0] || 0; };
Object.assign(LP, {G, H, tx, T2, LANGNAME, GUARD, STG, stOf, stN, msN, mx, hashStr, plainOf, safeUrl, asset, pgOf});

/* ================= tiếng Việt cho nội dung lớp học ================= */
const TR = KH.ls.get('tr2') || {}; const TRMISS = new Set(), TRTRIED = new Set();
function TRB(k, fb) {
  if (KH.lang !== 'vi' || k == null || KH.cfg.lang_src === 'vi') return fb;
  const v = KH.B.vi?.[k]; if (v) return String(v);
  const [n, j] = String(k).split(':').map(Number); const p = TR[n];
  if (!p) { if (n) TRMISS.add(n); return fb; }
  const x = p[j] ?? p[String(j)]; if (!x) return fb;
  return /\n/.test(fb || '') ? String(x).replace(/\s+\/\s+/g, '\n') : String(x);
}
async function cacheGet(id) { const l = KH.ls.get('cache:' + id); if (l) return l; const {db} = KH.cap; if (!db) return null; try { const s = await db.doc(`cache/${id}`).get(); if (s.exists) { const d = s.data().d; KH.ls.set('cache:' + id, d); return d; } } catch (e) {} return null; }
function cachePut(id, d) { KH.ls.set('cache:' + id, d); const {db} = KH.cap; if (db) db.doc(`cache/${id}`).set({d, t: Date.now()}).catch(() => {}); }
async function trPagesVi(ns, onp) {
  const todo = [...new Set(ns)].filter(n => !TR[n] && !TRTRIED.has(n)); const sample = KH.cap.sample;
  const one = async n => {
    TRTRIED.add(n); const u = KH.B.unitOfPage(n), page = u?.pages.find(p => p.n === n); if (!page) return;
    const items = page.b.map((b, i) => [i, b.t === 'v' ? (b.lines || []).map(KH.u.strip).join(' / ') : KH.B.readable(b)]).filter(([i, x]) => x.trim() && !KH.B.vi?.[n + ':' + i]);
    if (!items.length) { TR[n] = {}; return; }
    let out = await cacheGet(`tr2_vi_${n}`);
    if (!out && sample?.json) { try { out = await sample.json(`Translate each textbook fragment (original language: ${KH.cfg.lang_src || 'uz'}) into natural Vietnamese for a reader who does not know the original language. Keep proper names. VERSE (text with " / " line breaks) is translated as poetry: keep the " / " line breaks and roughly the same number of lines. Prose stays clear prose. Return a JSON object mapping each id to its translation.\n\n${JSON.stringify(Object.fromEntries(items))}`, {modelTier: 'quick'}); if (out && typeof out === 'object') cachePut(`tr2_vi_${n}`, out); } catch (e) { out = null; } }
    if (out && typeof out === 'object') { TR[n] = out; KH.ls.set('tr2', TR); }
  };
  for (let i = 0; i < todo.length; i += 3) { await Promise.all(todo.slice(i, i + 3).map(n => one(n).catch(() => {}))); onp && onp(Math.min(todo.length, i + 3), todo.length); }
  return todo.length;
}
/* dịch các trang còn thiếu của nội dung lớp học; msg(a, b) hiện tiến độ */
LP.trNeed = () => KH.lang === 'vi' && KH.cfg.lang_src !== 'vi' && !!KH.cap.sample && [...TRMISS].some(n => !TR[n] && !TRTRIED.has(n));
LP.trFill = async msg => { if (!LP.trNeed()) return false; const miss = [...TRMISS].filter(n => !TR[n] && !TRTRIED.has(n)); msg && msg(0, miss.length); await trPagesVi(miss, msg); return true; };
LP.trMsg = (a, b, what = 'bài') => `🌐 ${what === 'slide' ? 'Đang dịch nội dung slide sang tiếng Việt' : 'Đang dịch nội dung bài sang tiếng Việt'}… ${a}/${b} trang`;
LP.TRB = TRB;

/* ================= nội dung của sách ================= */
const rawK = (u, k) => { const b = KH.B.blockAt(u, k); return b ? KH.B.readable(b).trim() : ''; };
const blockText = (u, k) => TRB(k, rawK(u, k));
const KIND = {truoc_khi_doc: 'pre', suy_ngam: 'think', nhac_lai: 'think', thao_luan: 'disc', tranh_luan: 'disc', bay_to: 'disc', nhiem_vu: 'task', nghien_cuu: 'task', phong_thi_nghiem_van: 'task', sang_tao: 'create', nhom: 'group'};
const KRE = [[/MUTOLAADAN OLDIN|Trước khi đọc/i, 'pre'], [/MUHOKAMA|thảo luận/i, 'disc'], [/O.ylab ko.ring|Suy ngẫm/i, 'think'], [/Topshiriq|Nhiệm vụ|LABORATORIYA/i, 'task'], [/Ijodiy|sáng tạo/i, 'create'], [/Guruh|nhóm/i, 'group']];
const ACTN = {pre: ['🔮', 'Trước khi đọc', 'Oʻqishdan oldin'], think: ['💭', 'Suy ngẫm', 'Oʻylab koʻring'], disc: ['💬', 'Thảo luận', 'Muhokama'], task: ['📝', 'Nhiệm vụ', 'Topshiriq'], create: ['🎨', 'Sáng tạo', 'Ijodiy ish'], group: ['👥', 'Làm việc nhóm', 'Guruhda']};
const ACTS = {};
function acts(u) {
  if (ACTS[u.id]) return ACTS[u.id];
  const out = []; let cur = null;
  for (const p of u.pages) p.b.forEach((b, j) => {
    const k = p.n + ':' + j;
    if (b.t === 'lab') {
      const txt = KH.B.readable(b); let ty = KIND[b.kind]; if (!ty && !b.kind) ty = (KRE.find(([re]) => re.test(txt)) || [])[1];
      if (ty === 'think' && cur && cur.ty === 'pre' && !cur.items.length) { cur.blocks.push(k); return; }
      cur = ty ? {ty, k, n: p.n, title: txt, blocks: [], items: []} : null; if (cur) out.push(cur); return;
    }
    if (['h1', 'h2', 'wt'].includes(b.t)) { cur = null; return; }
    if (!cur || ['fn', 'img', 'skip', 'tbl'].includes(b.t)) return;
    const s = KH.B.readable(b).trim(); if (!s) return;
    if (cur.items.length >= 8 || (s.length > 700 && !/^\d+[.)]/.test(s) && cur.items.length)) { cur = null; return; }
    cur.blocks.push(k); cur.items.push(k);
  });
  return ACTS[u.id] = out.filter(a => a.items.length);
}
const actTitle = a => ((G().nhanMuc && KH.lang === 'vi' ? G().nhanMuc(a.title) : null) || TRB(a.k, a.title) || T2(ACTN[a.ty].slice(1))).replace(/\s+/g, ' ').trim();
const actText = (u, a) => a.items.map(k => blockText(u, k)).join('\n');
const plan = u => (KH.ai?.plan ? KH.ai.plan(u) : []);
const P = n => (G().conDuong || []).find(p => p.n === n) || {n, ten: ['', ''], mo: ['', ''], vai: ['', '']};
const pt = (p, i) => T2([p.ten, p.mo, p.vai][i]);
const inWorkBlocks = u => { const hasWt = u.pages.some(p => p.b.some(b => b.t === 'wt')); let on = !hasWt; const out = []; u.pages.forEach(p => p.b.forEach((b, j) => { if (b.t === 'wt') on = true; if (on) out.push({k: p.n + ':' + j, b, n: p.n}); })); return out; };
function candidates(u, k) {
  const A = acts(u), items = tys => A.filter(a => tys.includes(a.ty)).flatMap(a => a.items.map(x => ({key: x, text: blockText(u, x)})));
  if (k === 'warm') return items(['pre']).concat(A.filter(a => a.ty === 'think').slice(0, 1).flatMap(a => a.items.map(x => ({key: x, text: blockText(u, x)}))));
  if (k === 'read') { const inAct = new Set(A.flatMap(a => a.blocks)); return inWorkBlocks(u).filter(({k: kk, b}) => (b.t === 'v' && (b.lines || []).length >= 3) || (b.t === 'p' && KH.B.readable(b).length > 380 && !inAct.has(kk))).slice(0, 10).map(({k: kk}) => ({key: kk, text: blockText(u, kk)})); }
  if (k === 'feel') return plan(u).filter(o => o.on).map(o => ({key: String(o.n), text: `${pt(P(o.n), 0)} · ${t('pg')} ${pgOf(o.k)}`}));
  if (k === 'disc') { const BAD = /kutyapsiz|kutasiz|faksimile|nazariy ma|tushunchasini izohlang|atamasini/i, all = items(['disc', 'think']), ok = all.filter(x => !BAD.test(rawK(u, x.key))); return ok.length ? ok : all; }
  if (k === 'create' || k === 'apply') return A.filter(a => ['task', 'create', 'group'].includes(a.ty)).map(a => ({key: a.k, text: `${actTitle(a)}: ${actText(u, a)}`}));
  return [];
}
const genreOf = u => u.pages.some(p => p.b.filter(b => b.t === 'v').length > 2) ? 'poem' : 'prose';
function chOf(u) { const L = KH.B.characters?.[u.id]; const a = Array.isArray(L) ? L.map(x => T2(x.n || x.name || x)).filter(Boolean) : []; return a.length >= 2 ? a.slice(0, 2) : a.length === 1 ? [a[0], tx('Người kể / nhân vật khác', 'Hikoyachi')] : [tx('Nhân vật A', 'A qahramon'), tx('Nhân vật B', 'B qahramon')]; }
function cqOf(u, v) { const L = KH.B.lessons?.[u.id]; if (L?.cq) return T2(L.cq); const k = (v?.st || []).find(x => x.k === 'disc')?.pick?.[0]; return k ? blockText(u, k) : ''; }
function introOf(u) { for (const p of u.pages.slice(0, 3)) for (const [j, b] of p.b.entries()) { const s = KH.B.readable(b).trim(); if (b.t === 'p' && s.length > 250 && !/\?/.test(s)) return TRB(`${p.n}:${j}`, s); } return ''; }
function goalsOf(u) { const out = []; let on = false; for (const p of u.pages.slice(0, 2)) p.b.forEach((b, j) => { const s = KH.B.readable(b).trim(); if (b.t === 'lab' && (b.kind === 'muc_tieu' || /^Dars davomida/i.test(s))) { on = true; return; } if (on && /^[●•]/.test(s)) out.push(TRB(`${p.n}:${j}`, s).replace(/^[●•]\s*/, '')); else if (on && out.length) on = false; }); return out; }
function firstLines(x) { const L = String(x || '').split('\n').map(y => y.trim()).filter(Boolean); if (L.length > 2 && L[0].length < 90) return L.slice(0, 2).join(' / '); const m = (L[0] || '').match(/^.{20,220}?[.!?…](\s|$)/); return m ? m[0].trim() : snip(L[0] || '', 200); }
function pathQ(u, o) { const q = blockText(u, o.k).replace(/\n/g, ' / ').trim(), L = q.replace(/[^\p{L}]/gu, ''); if (!q || q.length < 25 || (L && L === L.toUpperCase())) return ''; return q; }
function defaultVariant(u, name) {
  const A = acts(u), pick = (k, n) => candidates(u, k).slice(0, n).map(x => x.key);
  const hasPre = A.some(a => a.ty === 'pre'), hasCreate = A.some(a => a.ty === 'create'), hasTask = A.some(a => a.ty === 'task'), adv = LP.curClass?.()?.level === 'adv';
  return {id: KH.u.uid(), name, st: [
    {k: 'warm', m: hasPre ? 'book' : 'life', min: 4, pick: pick('warm', 1), note: ''},
    {k: 'read', m: 'mark', min: 7, pick: pick('read', 2), note: ''},
    {k: 'feel', m: 'role', min: 9, pick: [], note: ''},
    {k: 'disc', m: 'socratic', min: 10, pick: pick('disc', adv ? 4 : 2), note: ''},
    {k: 'create', m: hasCreate || hasTask ? 'task' : 'review', min: 10, pick: pick('create', 1), note: ''},
    {k: 'reflect', m: 'exit', min: 5, pick: [], note: ''}
  ].filter(s => stOf(s.k).ms?.[s.m] || !STG().length), aslem: 1, sq: [], sw: [], look: {th: 'samarkand', tr: 'fade', an: 'rise'}};
}
const lsnOf = u => (u && KH.B.lessons?.[u.id]) || null;
const TPL_ID = u => 'tpl-' + u.id;
function lsnVariant(u) { const L = lsnOf(u); if (!L) return null; return {id: TPL_ID(u), tpl: 1, name: '⭐ ' + T2(L.name), st: L.st.map(x => ({k: x.k, m: x.m, min: x.min, pick: [], note: T2(x.note) || ''})), aslem: 1, sq: [], sw: [], look: {th: 'samarkand', tr: 'fade', an: 'rise', ...(L.look || {})}}; }
function lsnStage(u, v, s) { if (!v.tpl) return null; const L = lsnOf(u); const x = L && L.st.find(y => y.k === s.k); return x && x.m === s.m && x.sl ? x : null; }
Object.assign(LP, {TRB, rawK, blockText, acts, actTitle, actText, ACTN, candidates, plan, P, pt, chOf, cqOf, introOf, goalsOf, firstLines, defaultVariant, lsnOf, lsnVariant, lsnStage, TPL_ID});

/* ================= tư liệu dẫn nhập (cfg/<bài>[@lớp].world) ================= */
LP.W = {};   // id bài → world | null (đã nạp)
LP.worldOf = id => { const w = id in LP.W ? LP.W[id] : (KH.B.world?.[id] || null); if (!w) return null; const n = (w.text ? 1 : 0) + (w.items || []).length + (w.ask ? 1 : 0); return n || w.ai === false ? normWorld(w) : null; };
LP.worldCount = w => w ? (w.text ? 1 : 0) + (w.items || []).length + (w.ask ? 1 : 0) : 0;
function normWorld(w) { const L = x => Array.isArray(x) ? T2(x) : (x || ''); return {...w, text: L(w.text), ask: L(w.ask), items: (w.items || []).map(x => ({...x, url: asset(x.url || x.src), cap: L(x.cap)}))}; }
const isVid = x => x.t === 'video' && (/^\/_blob\//.test(x.url || '') || /\.(mp4|webm|mov)(\?|$)/i.test(x.url || ''));
const ytId = u => (String(u).match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/) || [])[1] || '';
function worldSlides(w, add) {
  const K = `<div class="ps-kicker" data-w="1">🎬 ${tx('Bước vào thế giới tác phẩm', 'Asar olamiga kirish')}</div>`;
  if (w.text) add('world', `${K}<div class="ps-text">${esc(w.text)}</div>`, {say: w.text});
  for (const x of w.items || []) {
    const url = safeUrl(x.url); if (!url) continue; const cap = x.cap ? `<p class="ps-src">${esc(x.cap)}</p>` : '';
    if (x.t === 'img') { add('world', `${K}<img class="ps-img ps-wimg" src="${esc(url)}" alt="${esc(x.cap || '')}">${cap}`); continue; }
    if (isVid(x)) { add('world', `${K}<video class="ps-img ps-wimg" src="${esc(url)}" controls playsinline loop preload="metadata"></video>${cap}`); continue; }
    const y = x.t === 'video' ? ytId(url) : '';
    add('world', `${K}${y ? `<img class="ps-img" src="https://i.ytimg.com/vi/${y}/hqdefault.jpg" alt="">` : `<h2>${x.t === 'video' ? '▶' : '🔗'} ${esc(x.cap || tx('Tư liệu', 'Material'))}</h2>`}${y ? cap : ''}<p><a class="ps-btn" href="${esc(url)}" target="_blank" rel="noopener">${x.t === 'video' ? '▶ ' + tx('Mở video', 'Video') : '🔗 ' + tx('Mở tư liệu', 'Ochish')}</a></p>`);
  }
  if (w.ask) add('q', `${K}<p class="ps-q">💭 ${esc(w.ask)}</p>`);
}
Object.assign(LP, {isVid, ytId, worldSlides});

/* ================= 🎬 media trong slide: QR của NXB (video/audio) + tranh của bài ================= */
const QRD = () => KH.B.qr || {};
LP.qrHref = num => (QRD()[num]?.urls || [])[0] || '';
function mediaOf(u) {
  const a = u.p[0], b = u.p[1];
  const qr = Object.entries(QRD()).map(([num, x]) => ({num: +num, pg: +x.page || pgOf(x.k), kind: x.kind || 'V', cap: T2(x.ten || ['', ''])})).filter(x => x.pg >= a && x.pg <= b);
  const img = u.pages.flatMap(p => p.b.filter(x => x.t === 'img' && x.src && !(x.w && x.w < 200)).map(x => ({src: x.src, pg: p.n, cap: x.cap ? T2(x.cap) : ''})));
  const ext = (KH.B.mediax?.[u.id] || []).map(x => ({src: asset(x.src), pg: null, cap: T2(x.cap), cr: x.cr, ext: 1, tag: x.tag || ''}));
  const W = LP.worldOf(u.id), wi = ((W && W.items) || []).filter(x => x.t === 'img' && safeUrl(x.url)).map(x => ({src: safeUrl(x.url), pg: null, cap: String(x.cap || '').slice(0, 160), wi: 1}));
  return {qr, img: [...img, ...ext, ...wi]};
}
const MKW = {V: /video|film|spektakl|treyler|trailer|phim|vở diễn|vở kịch|tomosha qil|kinotalqin|sahnalashtir/i, A: /audio|podcast|tingla|qo[ʻ‘'’]shi[qg]|bài hát|nghe đọc|nghe và|ijrosida|thu âm mẫu/i, I: /bức tranh|tranh minh|tranh vẽ|bức ảnh|ảnh chụp|minh hoạ|chân dung|rasm|surat|miniatyura|kartina|rassom|họa sĩ|hoạ sĩ|ảnh bìa|muqova/i, H: /havola/i};
function mediaStrip(u, o = {}) {
  const M = mediaOf(u), pg = o.pg || u.p[0], near = (x, y) => Math.abs((x.pg ?? pg + 99) - pg) - Math.abs((y.pg ?? pg + 99) - pg);
  const want = o.kinds || 'VAI', av = /[VA]/.test(want);
  let qr = M.qr.filter(x => av && x.kind !== 'P').sort((x, y) => (want.includes(y.kind) - want.includes(x.kind)) || near(x, y));
  if (o.samePage) qr = qr.filter(x => Math.abs(x.pg - pg) <= 1);
  qr = qr.slice(0, o.maxQ || 3);
  const imgs = want.includes('I') ? (o.portrait ? M.img.filter(x => !x.wi && (x.tag === 'portrait' || x.pg === u.p[0])) : M.img).slice().sort((x, y) => ((y.ext || 0) - (x.ext || 0)) || near(x, y)).slice(0, o.maxI || 3) : [];
  const W0 = want.includes('V') && !qr.length ? LP.worldOf(u.id) : null, wv = W0 && (W0.items || []).find(x => isVid(x) && safeUrl(x.url));
  const store = KH.cfg.urls?.qr || '';
  if (!qr.length && !imgs.length && !(o.fallback && store) && !wv) return '';
  const ic = {V: '▶', A: '🎧'};
  return `<div class="ps-media">${wv ? `<figure class="ps-wv"><video src="${esc(safeUrl(wv.url))}" controls playsinline preload="metadata"></video><figcaption>🎬 ${esc(wv.cap || '')}</figcaption></figure>` : ''}${imgs.length ? `<div class="ps-gal">${imgs.map(x => `<figure><img src="${esc(x.src)}" alt="${esc(x.cap)}" loading="lazy">${x.cap || x.cr ? `<figcaption>${esc(x.cap)}${x.cr ? ` <small>${esc(x.cr)}</small>` : ''}</figcaption>` : ''}</figure>`).join('')}</div>` : ''}${qr.length || (o.fallback && store) ? `<div class="ps-mlinks">${qr.map(x => `<a class="ps-mbtn" href="${esc(LP.qrHref(x.num))}" target="_blank" rel="noopener" data-qr="${x.num}" data-qpg="${x.pg}"><i>${ic[x.kind] || '▶'}</i><span><b>${esc(x.cap || (x.kind === 'A' ? 'Audio' : 'Video'))}</b><small>${tx('Mã QR số', 'QR №')} ${x.num} · ${t('pg')} ${x.pg} · ${x.kind === 'A' ? tx('mở audio', 'audio') : tx('mở video', 'video')} ↗</small></span></a>`).join('')}${o.fallback && store && !qr.length && !wv ? `<a class="ps-mbtn" href="${esc(store)}" target="_blank" rel="noopener"><i>🔗</i><span><b>${tx('Kho video / audio của NXB', 'Nashriyot media toʻplami')}</b><small>${esc(store.replace(/^https:\/\//, ''))} ↗</small></span></a>` : ''}</div>` : ''}</div>`;
}
/* slide nào nói tới video, bản ghi, tranh ảnh thì tự nhận media khớp của bài (mediaPass) */
function mediaPass(u, S) {
  for (const s of S) {
    if (['title', 'end', 'stage', 'read', 'check', 'goals', 'make', 'world', 'map', 'imm'].includes(s.kind) || /ps-media|<img|data-w="1"|ls-imm|ls-sim|ls-ms|ls-voices|ls-mapg/.test(s.html)) continue;
    const txt = plainOf(s.html); let k = ''; for (const c of 'VAI') if (MKW[c].test(txt)) k += c; const hv = MKW.H.test(txt);
    if (!k && !hv) continue;
    const strip = mediaStrip(u, {kinds: hv && !k ? 'VA' : k, pg: s.pg, samePage: hv && !k, fallback: /V|A/.test(k)}); if (strip) s.html += strip;
  }
}
Object.assign(LP, {mediaOf, mediaStrip, mediaPass});

/* ================= khối dựng slide ================= */
const EMO = () => KH.lang === 'uz' ? ['Gʻamgin', 'Umidvor', 'Hayajonli', 'Osuda', 'Sogʻinch', 'Aniqlash qiyin'] : ['Buồn bã', 'Hy vọng', 'Căng thẳng', 'Bình yên', 'Nhớ nhung', 'Khó xác định'];
const emoHTML = () => `<div class="ps-emo">${EMO().map(e => `<span>${esc(e)}</span>`).join('')}</div><p class="ps-src">${tx('Các lựa chọn chỉ là gợi ý – không có cảm xúc đúng hay sai.', 'Bu faqat taklif – toʻgʻri yoki notoʻgʻri tuygʻu yoʻq.')}</p>`;
const EVL = () => `<p class="ps-src ps-evl">📖 ${tx('có trong văn bản', 'matnda bor')} · 📜 ${tx('tư liệu bối cảnh', 'tarixiy maʼlumot')} · 🎨 ${tx('diễn giải / tái dựng giả định', 'taxminiy talqin')}</p>`;
function aiBox(kind, label, o = {}) { return `<div class="ps-ai" data-ai="${kind}"${o.q ? ` data-q="${esc(String(o.q).slice(0, 1500))}"` : ''}>${o.who || o.inp ? `<div class="ps-inrow">${o.who ? `<select class="ps-who">${o.who.map(w => `<option>${esc(w)}</option>`).join('')}</select>` : ''}${o.inp ? `<input class="ps-inp" placeholder="${esc(o.inp)}">` : ''}</div>` : ''}<button class="ps-btn" data-pai="${kind}">✦ ${esc(label)}</button><div class="ps-out"></div></div>`; }
const normQ = x => String(x || '').toLowerCase().replace(/[ʻʼ‘’'`]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
function langCur(u, keys) { const L = KH.B.langx?.[u.id]; if (!Array.isArray(L) || !L.length) return null; const pgs = new Set((keys || []).map(pgOf)); return L.map((x, i) => ({...x, i})).sort((a, b) => (pgs.has(b.pg) - pgs.has(a.pg)) || (a.pg - b.pg) || (a.i - b.i)); }
const lxCard = x => `<button class="lx"><span class="lx-d">${esc(T2(x.d))}</span><b>«${esc(x.q)}»</b><small>${t('pg')} ${esc(String(x.pg))}</small><span class="lx-a" hidden><i>${esc(T2(x.w))}</i><em>❓ ${esc(T2(x.a))}</em></span></button>`;
function langPicks(u, keys) {
  const SIMW = w => { const x = w.toLowerCase().replace(/[^\p{L}ʻ‘’']/gu, ''); return /^\p{L}{3,}(day|dek)$/u.test(x) && !/^(shun|qan|bun|un|osha|har)/.test(x) || /^(singari|kabi|go[ʻ‘’']?yo|misoli|như|tựa)$/.test(x); };
  const RED = /\b(\p{L}{3,}[ʻ‘’']?\p{L}*)-\1\b/iu, seen = new Set(), out = [];
  const scan = (txt, pg) => String(txt || '').split(/(?<=[.!?…;:])\s+|\s+[–—]\s+|\n+/).forEach(sent => sent.split(/,\s+/).forEach(cl => {
    if (out.length >= 6) return; let d = null, ph = cl.trim();
    if (ph.split(/\s+/).some(SIMW)) d = tx('So sánh', 'Oʻxshatish'); else if (RED.test(ph)) d = tx('Từ láy / điệp từ', 'Takroriy soʻz');
    if (!d) return; ph = ph.replace(/^[–—\-\s«"“]+|[«»"“”\s]+$/g, ''); const w = ph.split(/\s+/); if (w.length < 3) return; if (w.length > 14) ph = w.slice(0, 14).join(' ') + ' …';
    const key = normQ(ph); if (seen.has(key)) return; seen.add(key); out.push({q: ph, d, pg});
  }));
  keys.forEach(k => scan(rawK(u, k), pgOf(k)));
  return out.slice(0, 5);
}
function langHTML(u, keys) { const it = langPicks(u, keys); if (!it.length) return ''; return `<div class="ps-lx">${it.map(x => `<button class="lx"><b>«${esc(x.q)}»</b><small>${t('pg')} ${esc(String(x.pg))}</small><span class="lx-a" hidden><i>${esc(x.d)}</i>${tx('Hình ảnh nào hiện ra? Nếu thay bằng một chữ thường, câu văn mất đi điều gì?', 'Qanday manzara paydo boʻladi? Oddiy soʻz bilan almashtirsak, nima yoʻqoladi?')}</span></button>`).join('')}</div><p class="ps-src">${tx('Gợi ý tự động từ nguyên văn (so sánh, từ láy). Hỏi HS cảm nhận trước, nhấn vào chữ để mở câu hỏi phân tích.', 'Asl matndan avtomatik tanlangan.')}</p>`; }
function cmpOf(u) { const ch = chOf(u); return {a: ch[0], b: ch[1], aim: tx('Đặt hai nhân vật / hình tượng cạnh nhau để thấy nét riêng của mỗi bên và dụng ý của tác giả.', 'Ikki qahramon / obrazni qiyoslab, muallif niyatini koʻramiz.'), rows: [tx('Cảm xúc chủ đạo', 'Asosiy tuygʻu'), tx('Hình ảnh – biện pháp nghệ thuật', 'Obraz – badiiy vosita'), tx('Giọng điệu – cách xưng hô', 'Ohang – murojaat'), tx('Điều nhân vật mong muốn / lựa chọn', 'Istak / tanlov')]}; }
Object.assign(LP, {EMO, emoHTML, EVL, aiBox, normQ, langCur, lxCard, langPicks, langHTML, cmpOf});

/* ---------- 🧭 điểm kiểm tra và nhánh rẽ ---------- */
function CPQ(cp) {
  const c = G().checkpoint?.[cp] || {};
  return {text: T2(c.q) || (cp === 'c1' ? tx('Em hiểu đoạn vừa đọc đến đâu?', 'Oʻqilgan parchani qay darajada tushundingiz?') : tx('Em đã tự trả lời được câu hỏi thảo luận bằng lời của mình chưa?', 'Muhokama savoliga oʻz soʻzlaringiz bilan javob bera olasizmi?')),
    opts: (c.opts || []).map(T2).filter(Boolean).length ? c.opts.map(T2) : [tx('😕 Chưa rõ', '😕 Tushunarsiz'), tx('🙂 Hiểu ý chính', '🙂 Asosiy fikr'), tx('😀 Hiểu rõ, muốn đào sâu', '😀 Chuqurroq')], ok: null,
    lab: {re: T2(c.re) || tx('đọc lại có gợi ý + AI giải thích', 'qayta oʻqish + AI izoh'), go: cp === 'c1' ? tx('sang bước cảm thụ', 'keyingi bosqich') : tx('sang sáng tạo', 'ijodga'), ex: T2(c.ex) || tx('câu hỏi thử thách + AI', 'qiyin savol + AI')}};
}
function cpAdd(add, u, v, cp, src, qo) {
  const Q = qo ? {...CPQ(cp), ...qo} : CPQ(cp), B = (p, kind, html, extra = {}) => add(kind, html, {br: {cp, p}, ...extra});
  add('check', `<div class="ps-kicker">🧭 ${tx('Điểm kiểm tra', 'Nazorat nuqtasi')}</div><p class="ps-q">${esc(Q.text)}</p><ol class="ps-cpopts">${Q.opts.map((o, k) => `<li data-k="${k}"><span class="cpt">${esc(o)}</span><span class="cpb"><i></i></span><b class="cpn"></b></li>`).join('')}</ol><div class="ps-join"></div>`, {cp, q: Q, t: 'cp'});
  const tag = p => `<div class="ps-kicker">${p === 're' ? '🔁 ' + tx('Củng cố', 'Mustahkamlash') : '🚀 ' + tx('Mở rộng', 'Kengaytirish')}</div>`;
  if (cp === 'c1') {
    if (src) B('re', 'read', `${tag('re')}<h2>${tx('Đọc lại cùng nhau', 'Birgalikda qayta oʻqiymiz')} · ${t('pg')} ${pgOf(src.k)}</h2><div class="ps-text sm">${esc(snip(src.text, 700))}</div><ul class="ps-list ps-guide"><li>${tx('Ai đang nói, ai là nhân vật chính?', 'Kim gapiryapti, asosiy qahramon kim?')}</li><li>${tx('Chuyện gì xảy ra, ở đâu, khi nào?', 'Nima, qayerda, qachon sodir boʻldi?')}</li><li>${tx('Câu nào cho thấy cảm xúc rõ nhất?', 'Qaysi satrda his-tuygʻu eng aniq?')}</li></ul>`, {say: src.text});
    B('re', 'ai', `${tag('re')}<h2>✦ ${tx('Giải thích bằng lời giản dị', 'Oddiy soʻzlar bilan izoh')}</h2><div class="ps-ai" data-ai="simple" data-q="${esc(src ? src.text.slice(0, 1500) : '')}"><button class="ps-btn" data-pai="simple">✦ ${tx('AI giải thích đoạn vừa đọc', 'AI izohlaydi')}</button></div>`);
    const picked = (v.st.find(x => x.k === 'disc') || {pick: []}).pick || [], hard0 = candidates(u, 'disc').filter(x => !picked.includes(x.key)).pop(), hard = hard0 && (hard0.text.split(/\s+(?=\d{1,2}\.\s*[^\d\s])/).filter(x => x.trim().length > 20)[0] || hard0.text);
    if (hard) B('ex', 'q', `${tag('ex')}<h2>${tx('Câu hỏi thử thách', 'Qiyin savol')}</h2><p class="ps-q">${esc(hard)}</p>`);
    B('ex', 'ai', `${tag('ex')}<h2>✦ ${tx('Đào sâu cùng AI', 'AI bilan chuqurroq')}</h2><div class="ps-ai" data-ai="deep"><button class="ps-btn" data-pai="deep">✦ ${tx('AI đặt 2 câu hỏi đào sâu', 'AI 2 ta chuqur savol beradi')}</button></div>`);
  } else {
    B('re', 'q', `${tag('re')}<h2>${tx('Khung câu trả lời', 'Javob qolipi')}</h2><ul class="ps-list"><li>${tx('Theo em, …', 'Menimcha, …')}</li><li>${tx('vì …', 'chunki …')}</li><li>${tx('Chi tiết “…” (trang …) cho thấy …', '“…” detali (…-bet) shuni koʻrsatadiki …')}</li><li>${tx('Vì vậy, …', 'Shuning uchun …')}</li></ul>${src ? `<p class="ps-src">${esc(snip(src.text, 200))}</p>` : ''}`);
    B('re', 'ai', `${tag('re')}<h2>✦ ${tx('Đoạn trả lời mẫu để phân tích', 'Tahlil uchun namuna javob')}</h2><div class="ps-ai" data-ai="model" data-q="${esc(src ? src.text.slice(0, 600) : '')}"><button class="ps-btn" data-pai="model">✦ ${tx('AI viết bài mẫu (không để chép)', 'AI namuna yozadi')}</button></div>`);
    B('ex', 'q', `${tag('ex')}<h2>${tx('Phản biện', 'Raddiya')}</h2><ul class="ps-list"><li>${tx('Tìm một cách hiểu khác với ý kiến của nhóm em và bảo vệ nó.', 'Guruhingiz fikridan farqli talqin topib, uni himoya qiling.')}</li><li>${tx('Nếu đọc tác phẩm bằng con mắt hôm nay, điều gì thay đổi?', 'Asarni bugungi koʻz bilan oʻqisak, nima oʻzgaradi?')}</li></ul>`);
    B('ex', 'ai', `${tag('ex')}<h2>✦ ${tx('AI đưa ra một cách hiểu đối lập', 'AI qarama-qarshi talqin')}</h2><div class="ps-ai" data-ai="counter" data-q="${esc(src ? src.text.slice(0, 600) : '')}"><button class="ps-btn" data-pai="counter">✦ ${tx('Nghe AI phản biện', 'AI raddiyasi')}</button></div>`);
  }
}
LP.cpAdd = cpAdd; LP.CPQ = CPQ;

/* ---------- ✦ nhãn ASLEM: P01–P07, 7 con đường, 5 lớp GenAI ---------- */
const PMN = () => G().moDun || H().PMN || {}, PWY = () => H().PWY || [], GAI = () => G().lopAI || H().GAI || [], JRN = () => H().JRN || {};
const tgParse = s => { const [p = '', w = '', g = ''] = String(s || '').split('|'); const L = x => x.split(/[\s,]+/).filter(Boolean); return {p: L(p), w: L(w).map(Number), g: L(g).map(x => +x.replace(/\D/g, ''))}; };
const gaiN = n => GAI()[n - 1] ? T2([GAI()[n - 1][1], GAI()[n - 1][2]]) : '';
function tagHTML(s, big) {
  const g = tgParse(s); if (!g.p.length && !g.w.length && !g.g.length) return '';
  return `<div class="ls-tags${big ? ' big' : ''}">${g.p.map(k => `<span class="tg-p" title="${esc(T2(PMN()[k]))}">${k}${big ? ' · ' + esc(T2(PMN()[k])) : ''}</span>`).join('')}${g.w.map(n => `<span class="tg-w" title="${esc(T2(PWY()[n - 1]))}">🛤 ${n}${big ? ' · ' + esc(T2(PWY()[n - 1])) : ''}</span>`).join('')}${g.g.filter(n => GAI()[n - 1]).map(n => `<span class="tg-g" title="${esc(gaiN(n))}">${GAI()[n - 1][0]} ${big ? esc(gaiN(n)) : GAI()[n - 1][3] || ''}</span>`).join('')}</div>`;
}
function lsnMapHTML(L) {
  const all = {p: new Set(), w: new Set(), g: new Set()};
  const cols = L.st.map(s => { const z = {p: new Set(), w: new Set(), g: new Set()}; [s.tg, ...(s.sl || []).map(x => x.tg)].forEach(tg => { const g = tgParse(tg); g.p.forEach(v => { z.p.add(v); all.p.add(v); }); g.w.forEach(v => { z.w.add(v); all.w.add(v); }); g.g.forEach(v => { z.g.add(v); all.g.add(v); }); }); return {s, z}; });
  const meter = (lab, keys, on, nm, ic) => `<div class="ls-mt"><b>${lab} <span>${keys.filter(k => on.has(k)).length}/${keys.length}</span></b><div>${keys.map(k => `<i class="${on.has(k) ? 'on' : ''}" title="${esc(nm(k))}">${ic ? ic(k) : esc(String(k))}</i>`).join('')}</div></div>`;
  return `<div class="ps-kicker">🧭 ${tx('Bản đồ phương pháp của giáo án', 'Darsning metodik xaritasi')} · ASLEM</div>${L.sig ? `<h2 class="ls-sig">${esc(T2(L.sig))}</h2>` : ''}
  <div class="ls-mapg">${cols.map(({s, z}, i) => `<div class="ls-mc"><small>${i + 1} · ${esc(T2(JRN()[s.k] || ['', '']))} · ${s.min}′</small><b>${esc(T2(s.t))}</b>${tagHTML([...z.p].join(' ') + '|' + [...z.w].join(' ') + '|' + [...z.g].join(' '))}</div>`).join('')}</div>
  <div class="ls-mts">${meter('ASLEM P01–P07', Object.keys(PMN()), all.p, k => T2(PMN()[k]))}${meter(tx('7 con đường cảm thụ', '7 idrok yoʻli'), [1, 2, 3, 4, 5, 6, 7], all.w, n => T2(PWY()[n - 1]))}${meter(tx('5 lớp GenAI', '5 GenAI qatlami'), [1, 2, 3, 4, 5], all.g, gaiN, k => GAI()[k - 1]?.[0] || k)}</div>`;
}
Object.assign(LP, {tgParse, tagHTML, lsnMapHTML, JRN});

/* ---------- ⭐ kết xuất giáo án mẫu viết tay: 20 kiểu slide ---------- */
const AIL = () => tx('🤖 Minh hoạ do AI tạo – không phải tư liệu lịch sử', '🤖 Sunʼiy intellekt yaratgan tasvir – tarixiy hujjat emas');
function lsnRender(LS, c) {
  const {u, add} = c, A = x => esc(T2(x)), K = x => x.k ? `<div class="ps-kicker"${x.pg ? ` data-pg="${x.pg}"` : ''}>${A(x.k)}${x.pg && !/\d/.test(T2(x.k)) ? ' · ' + t('pg') + ' ' + x.pg : ''}</div>` : '';
  const vi = x => KH.lang === 'vi' && x;
  const Hh = x => (x.h ? `<h2>${A(x.h)}</h2>` : '') + (x.q ? `<p class="ps-q${x.qs ? ' sm' : ''}">${A(x.q)}</p>` : '') + (x.p ? `<p class="ps-sub">${A(x.p)}</p>` : '');
  const F = x => (x.src && typeof x.src !== 'string' ? `<p class="ps-src">${A(x.src)}</p>` : '') + (x.ai === 'evl' ? EVL() : '');
  const fig = g => `<figure><img src="${esc(asset(g.src))}" alt="${esc(T2(g.cap))}" loading="lazy"><figcaption>${A(g.cap)}${g.ai !== false && !g.real ? `<small>${AIL()}</small>` : ''}</figcaption></figure>`;
  for (const x of LS.sl || []) {
    const ty = x.t;
    if (ty === 'cp') { const from = x.from && String(x.from); cpAdd(add, u, c.v, x.cp, from ? {k: from, text: x.text ? T2(x.text) : blockText(u, from)} : null, x.q ? {text: T2(x.q), opts: (x.opts || []).map(T2)} : null); continue; }
    if (ty === 'auto') { c.tplStage({...c.s, m: x.m || c.s.m, pick: x.pick || []}, c.i, c.ST, c.cand); continue; }
    if (ty === 'sq') { c.sqSlides(); continue; }
    if (ty === 'sw') { c.swSlides(); continue; }
    let h = K(x);
    if (ty === 'hook') h += Hh(x) + (x.chips ? `<div class="ps-emo">${x.chips.map(y => `<span>${A(y)}</span>`).join('')}</div>` : '') + (x.emo ? emoHTML() : '');
    else if (ty === 'text') h += Hh(x) + (x.body ? `<div class="ps-text sm ls-body">${A(x.body)}</div>` : '');
    else if (ty === 'quote') h += Hh(x) + `<div class="ls-q${x.side ? ' ls-qside' : ''}"><blockquote class="ls-orig">${esc(x.orig || '')}</blockquote>${vi(x.vi) ? `<p class="ls-tr">${esc(x.vi)}</p>` : ''}</div>` + (x.ask ? `<ul class="ps-list ps-guide ls-ask">${x.ask.map(y => `<li>${A(y)}</li>`).join('')}</ul>` : '');
    else if (ty === 'two') h += Hh(x) + `<div class="ls-two">${(x.cols || []).map(cc => `<div class="ls-card">${cc.img ? `<img class="ls-cimg" src="${esc(asset(cc.img))}" alt="">` : ''}<b>${A(cc.h)}</b>${cc.orig ? `<blockquote class="ls-orig sm">${esc(cc.orig)}</blockquote>` : ''}${vi(cc.vi) ? `<p class="ls-tr sm">${esc(cc.vi)}</p>` : ''}${cc.p ? `<p>${A(cc.p)}</p>` : ''}${cc.li ? `<ol>${cc.li.map(y => `<li>${A(y)}</li>`).join('')}</ol>` : ''}</div>`).join('')}</div>`;
    else if (ty === 'cards') h += Hh(x) + `<div class="ls-grid${x.n ? ' n' + x.n : ''}">${(x.items || []).map((it, m) => `<div class="ls-card">${it.ic ? `<span class="ls-ic">${esc(it.ic)}</span>` : x.num ? `<span class="ls-ic">${m + 1}</span>` : ''}<b>${A(it.h)}</b>${it.p ? `<p>${A(it.p)}</p>` : ''}${it.pg ? `<small>${t('pg')} ${esc(String(it.pg))}</small>` : ''}</div>`).join('')}</div>`;
    else if (ty === 'flow') h += Hh(x) + `<ol class="ps-flow ls-flow">${(x.items || []).map((it, m) => `<li><b>${it.ic ? esc(it.ic) : m + 1}</b>${A(it.h)}${it.p ? `<small>${A(it.p)}</small>` : ''}</li>`).join('')}</ol>`;
    else if (ty === 'list') h += Hh(x) + `<${x.ol ? 'ol' : 'ul'} class="ps-list${x.big ? ' big' : ''}">${(x.items || []).map(y => `<li>${A(y)}</li>`).join('')}</${x.ol ? 'ol' : 'ul'}>`;
    else if (ty === 'table') h += Hh(x) + `<table class="ps-tbl ls-tbl"><tr>${(x.head || []).map(y => `<th>${A(y)}</th>`).join('')}</tr>${(x.rows || []).map(r => `<tr>${r.map((cl, m) => m === 0 && x.origCol ? `<td class="ls-o">${esc(T2(cl))}</td>` : `<td>${cl ? A(cl) : ''}</td>`).join('')}</tr>`).join('')}</table>`;
    else if (ty === 'gal') h += Hh(x) + `<div class="ls-gal">${(x.items || []).map(fig).join('')}</div>`;
    else if (ty === 'video') h += Hh(x) + `<figure class="ls-vid"><video src="${esc(asset(x.src))}" controls playsinline preload="metadata"${x.poster ? ` poster="${esc(asset(x.poster))}"` : ''}></video><figcaption>${A(x.cap)}<small>${AIL()}</small></figcaption></figure>`;
    else if (ty === 'img') h += Hh(x) + `<div class="ls-one">${fig(x)}</div>`;
    else if (ty === 'media') h += Hh(x) + (mediaStrip(u, {kinds: x.kinds || 'VA', pg: x.pgm || u.p[0], maxQ: x.max || 2, fallback: true}) || `<p class="ps-src">${tx('Mở mã QR trong sách giáo khoa để xem / nghe.', 'Darslikdagi QR kodni oching.')}</p>`);
    else if (ty === 'voices') h += Hh(x) + `<div class="ls-q"><blockquote class="ls-orig">${esc(x.orig || '')}</blockquote>${vi(x.vi) ? `<p class="ls-tr">${esc(x.vi)}</p>` : ''}</div><div class="ls-voices">${(x.v || []).map(o => `<button class="ls-voice" data-ls="vo" data-vo="${esc(o.voice || '')}" data-r="${o.rate || 1}" data-pi="${o.pitch || 1}"><b>${esc(o.ic || '🔊')} ${A(o.h)}</b><small>${A(o.p)}</small></button>`).join('')}</div>` + (x.ask ? `<ul class="ps-list ps-guide ls-ask">${x.ask.map(y => `<li>${A(y)}</li>`).join('')}</ul>` : '');
    else if (ty === 'imm') h = `<div class="ls-imm"><div class="ls-imm-bg" style="background-image:url('${esc(asset(x.img))}')${x.pos ? ';background-position:' + esc(x.pos) : ''}${x.bs ? ';background-size:' + esc(x.bs) : ''}"></div>${(x.hs || []).map((p, m) => `<button class="ls-hs" style="left:${+p.x || 0}%;top:${+p.y || 0}%;--k:${m}" data-ls="hs" data-i="${m}" title="${A(p.h)}">${esc(p.ic)}</button>`).join('')}<div class="ls-imm-top">${K(x)}${Hh(x)}</div><b class="ls-hscount">0/${(x.hs || []).length}</b><div class="ls-hsp"><p class="ls-hint">👆 ${A(x.hint)}</p>${(x.hs || []).map((p, m) => `<div class="ls-hsc" data-i="${m}" hidden><b>${esc(p.ic)} ${A(p.h)}</b>${p.orig ? `<blockquote class="ls-orig sm">${esc(p.orig)}</blockquote>` : ''}${vi(p.vi) ? `<p class="ls-tr sm">${esc(p.vi)}</p>` : ''}${p.p ? `<p>${A(p.p)}</p>` : ''}${p.pg ? `<small>${t('pg')} ${esc(String(p.pg))}</small>` : ''}</div>`).join('')}</div>${x.real ? '' : `<small class="ls-ail">${AIL()}</small>`}</div>`;
    else if (ty === 'sim') h += Hh(x) + `<div class="ls-sim">${(x.sc || []).length > 1 ? `<div class="ls-simt">${x.sc.map((cc, ci) => `<button data-ls="simt" data-ci="${ci}" class="${ci ? '' : 'on'}">${A(cc.y)}</button>`).join('')}</div>` : ''}${(x.sc || []).map((cc, ci) => `<div class="ls-sc" data-ci="${ci}"${ci ? ' hidden' : ''}><p class="ls-sit">${A(cc.sit)}</p><div class="ls-opts">${(cc.opts || []).map((o, oi) => `<button class="ls-op" data-ls="sim" data-oi="${oi}"><i>${'ABCD'[oi]}</i>${A(o.h)}</button>`).join('')}</div>${(cc.opts || []).map((o, oi) => `<div class="ls-rc" data-oi="${oi}" hidden>➜ ${A(o.r)}</div>`).join('')}${cc.book ? `<div class="ls-book" hidden><b>📖 ${A(cc.book.h)}</b>${cc.book.orig ? `<blockquote class="ls-orig sm">${esc(cc.book.orig)}</blockquote>` : ''}${vi(cc.book.vi) ? `<p class="ls-tr sm">${esc(cc.book.vi)}</p>` : ''}${cc.book.p ? `<p>${A(cc.book.p)}</p>` : ''}${cc.book.pg ? `<small>${t('pg')} ${esc(String(cc.book.pg))}</small>` : ''}</div>` : ''}</div>`).join('')}</div>`;
    else if (ty === 'mission') { const T = x.tasks || [], tot = T.reduce((a, k) => a + (k.pt || 10), 0); h += Hh(x) + `<div class="ls-ms"><div class="ls-mshd"><span>🎯 ${x.role ? A(x.role) : tx('Nhiệm vụ', 'Topshiriq')}</span><div class="ls-msbar"><i></i></div><b class="ls-pts">0/${tot}</b></div><div class="ls-tasks">${T.map(k => `<button class="ls-task" data-ls="ms" data-pt="${k.pt || 10}"><span class="ls-tk">${esc(k.ic || '•')}</span><b>${A(k.h)}</b><small>${A(k.p)}</small><em>+${k.pt || 10}</em></button>`).join('')}</div><div class="ls-rw" hidden><span>${esc(x.rw?.ic || '🏆')}</span><b>${A(x.rw?.h)}</b><small>${A(x.rw?.p)}</small></div></div>`; }
    else if (ty === 'chat') { if (!c.aiOn()) continue; h += Hh(x) + aiBox('char', tx('Nhân vật trả lời (diễn giải giả định)', 'Qahramon javobi (taxminiy)'), {who: (x.who || []).map(T2), inp: tx('Câu hỏi của học sinh…', 'Oʻquvchi savoli…')}) + EVL(); }
    else if (ty === 'ai') { if (!c.aiOn()) continue; h += Hh(x) + c.AIB(x.kind, T2(x.label), x.o || {}); }
    else h += Hh(x);
    if (x.lsai && c.aiOn()) { const ai = `<div class="ls-ai" data-q="${esc(x.lsai.q || '')}">${x.lsai.inp ? `<input class="ps-inp" placeholder="${A(x.lsai.inp)}">` : ''}<button class="ps-btn sm" data-ls="ai">✦ ${A(x.lsai.label)}</button><div class="ls-aio"></div></div>`; if (ty === 'imm') h = h.replace(/<\/div>(<small class="ls-ail">[\s\S]*?<\/small>)?<\/div>$/, ai + '</div>$1</div>'); else h += ai; }
    h = tagHTML(x.tg || LS.tg || '') + h + F(x);
    add(x.kind || (ty === 'imm' ? 'imm' : ty === 'quote' || ty === 'voices' ? 'read' : ty === 'video' || ty === 'gal' || ty === 'img' ? 'world' : 'q'), h, {t: ty, ...(x.say ? {say: T2(x.say)} : {}), ...(ty === 'voices' ? {vo: x.orig} : {}), ...(x.pg ? {pg: +x.pg} : {})});
  }
  if (LS.k === 'disc' && !c.done()[0]) c.sqSlides();
  if (LS.k === 'create' && !c.done()[1]) c.swSlides();
}
LP.lsnRender = lsnRender;

/* ================= dàn slide sinh từ giáo án (phong phú theo phương pháp) ================= */
LP.buildSlides = (v, ctx) => {
  const u = ctx.u, cls = ctx.cls || null;
  const S = []; let curSt = null; const aiOn = () => curSt == null || v.st[curSt]?.ai !== false;
  const add = (kind, html, extra = {}) => { if (kind === 'ai' && !aiOn()) return; S.push({kind, html, stage: curSt, pg: u.p[0], ...extra}); };
  const AIB = (...a) => aiOn() ? aiBox(...a) : '';
  const SEND = () => tx('Gửi qua tab 📤 Gửi giáo viên trong Giáo trình số', 'Darslikdagi 📤 orqali'), ch = chOf(u), cq = cqOf(u, v);
  let doneSq = false, doneSw = false;
  const sqSlides = () => { doneSq = true; const L = v.sq || []; if (!L.length) return;
    if (L.length > 1) add('sq', `<div class="ps-kicker">❓ ${tx('Từ các em · các bạn hỏi', 'Sinfdoshlar soʻradi')} · ${L.length}</div><ol class="ps-list">${L.map(q => `<li>${esc(snip(q.text, 140))}</li>`).join('')}</ol>`, {t: 'sq'});
    L.forEach((q, m) => add('sq', `<div class="ps-kicker">❓ ${tx('Các bạn hỏi', 'Sinfdoshlar soʻradi')} · ${m + 1}/${L.length}</div>${q.quote ? `<p class="ps-quote sm">«${esc(snip(q.quote, 180))}»</p>` : ''}<p class="ps-q">${esc(q.text)}</p><p class="ps-src">${tx('Câu hỏi gửi trước tiết học', 'Darsdan oldin yuborilgan')}</p>`, {t: 'sq'})); };
  const swSlides = () => { doneSw = true; (v.sw || []).forEach((w, m, L) => add('sw', `<div class="ps-kicker">📥 ${tx('Bài làm của', 'Ishi:')} ${w.name ? esc(w.name) : tx('một bạn trong lớp', 'sinfdosh')} · ${m + 1}/${L.length}</div><p class="ps-src">${esc(snip((w.title || '') + (w.q ? ' — ' + w.q : ''), 160))}</p><div class="ps-text sm">${esc(snip(w.text, 1400))}</div>`, {t: 'sw'})); };
  add('title', `<div class="ps-kicker">${esc(KH.secT ? KH.secT(u.sec) : '')}</div><h1 class="ps-big">${esc(KH.uTitle ? KH.uTitle(u) : u.title)}</h1><p class="ps-sub">${cls ? esc(cls.name) + ' · ' : ''}${new Date().toLocaleDateString(KH.lang === 'vi' ? 'vi-VN' : 'uz-UZ')}</p><div class="ps-orn"></div>`);
  const L0 = lsnOf(u); if (v.tpl && L0) add('map', lsnMapHTML(L0));
  const goals = goalsOf(u); if (goals.length) add('goals', `<h2>${tx('Mục tiêu bài học', 'Dars davomida')}</h2><ul class="ps-list">${goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul>`);
  const tplStage = (s, i, ST, cand) => {
    const picks = (s.pick || []).filter(k => cand[k] != null);
    if (s.k === 'warm') {
      if (s.m === 'life') add('q', `<div class="ps-kicker">🔮 ${tx('Trước khi gặp tác phẩm', 'Asar bilan uchrashuvdan oldin')}</div><p class="ps-q">${esc(tx(`Điều gì trong cuộc sống hôm nay khiến em nghĩ đến nhan đề «${KH.uTitle ? KH.uTitle(u) : u.title}»?`, `Bugungi hayotda nima sizni «${u.title}» haqida oʻylashga undaydi?`))}</p>${emoHTML()}${AIB('life', tx('AI gợi ý câu hỏi đời sống cho bài này', 'AI hayotiy savol taklif qiladi'))}`);
      if (s.m === 'context') { const it = introOf(u); add('lect', `<div class="ps-kicker">🎓 ${tx('Giảng giải văn học', 'Adabiy maʼruza')}</div><h2>${tx('Tác giả – thời đại – tác phẩm', 'Muallif – davr – asar')}</h2>${mediaStrip(u, {kinds: 'I', portrait: true, maxI: 1})}${it ? `<div class="ps-text sm">${esc(snip(it, 650))}</div>` : ''}${AIB('context', tx('AI giảng giải ngắn, tách tư liệu và giả định', 'AI qisqa maʼruza'))}${EVL()}`); }
      const W = LP.worldOf(u.id); if (W) worldSlides(W, add);
      if (s.m === 'world' && (!W || W.ai !== false)) add('ai', `<h2>✦ ${tx('Bước vào thế giới tác phẩm', 'Asar olami')}</h2><div class="ps-ai" data-ai="world"><button class="ps-btn" data-pai="world">✦ ${tx('AI dựng bối cảnh', 'AI muhit')}</button></div>`);
      if (s.m === 'predict') add('q', `<h2>${tx('Em đoán bài học sẽ kể về điều gì?', 'Taxmin qiling')}</h2><p class="ps-quote">${esc(KH.uTitle ? KH.uTitle(u) : u.title)}</p>${mediaStrip(u, {kinds: 'I', maxI: 3, pg: u.p[1]})}<p class="ps-src">${tx('Nhìn nhan đề và tranh, ảnh: em đoán chuyện gì sẽ xảy ra?', 'Sarlavha va rasmlarga qarab taxmin qiling.')}</p>`);
      if (s.m === 'quote') { const rk = (v.st.find(x => x.k === 'read')?.pick || [])[0] || candidates(u, 'read')[0]?.key, qt = rk ? firstLines(blockText(u, rk)) : ''; if (qt) add('q', `<div class="ps-kicker" data-pg="${pgOf(rk)}">❝ ${tx('Một câu trích gây tò mò', 'Qiziqtiruvchi iqtibos')}</div><p class="ps-quote">${esc(qt)}</p><p class="ps-src">${t('pg')} ${pgOf(rk)}</p><ul class="ps-list ps-guide"><li>${tx('Câu này gợi cho em hình ảnh, cảm xúc gì?', 'Bu satr qanday manzara, tuygʻu uygʻotadi?')}</li><li>${tx('Em đoán ai đang nói, nói với ai, trong hoàn cảnh nào?', 'Kim, kimga, qanday vaziyatda gapiryapti?')}</li></ul>`); }
      if (s.m === 'predict') add('q', `<div class="ps-kicker">📝 ${tx('Ghi lại dự đoán', 'Taxminni yozing')}</div><p class="ps-q sm">${tx('Mỗi em viết một câu dự đoán vào vở – sau khi đọc, ta sẽ quay lại xem ai đoán gần nhất và vì sao.', 'Har kim bir jumla taxmin yozadi – oʻqigach, solishtiramiz.')}</p>`);
      const wp = s.m === 'book' && !picks.length ? Object.keys(cand).slice(0, 2) : picks;
      if (s.m === 'book' && wp.length > 1) add('q', `<div class="ps-kicker">📘 ${tx('Câu hỏi “Trước khi đọc” của sách', 'Kitobdagi savollar')}</div><ol class="ps-list">${wp.map(k => `<li>${esc(snip(cand[k], 160))}</li>`).join('')}</ol><p class="ps-src">${tx('Trả lời nhanh bằng một câu – chưa cần đúng, chỉ cần thật.', 'Qisqa javob bering.')}</p>`);
      else wp.forEach(k => add('q', `<div class="ps-kicker" data-pg="${pgOf(k)}">${s.m === 'book' ? '📘 ' + tx('Câu hỏi của sách', 'Kitob savoli') : tx('Trước khi đọc', 'Oʻqishdan oldin')}</div><p class="ps-q">${esc(cand[k])}</p><p class="ps-src">${t('pg')} ${pgOf(k)}</p>`));
    } else if (s.k === 'read') {
      const pg0 = picks[0] ? pgOf(picks[0]) : '', who = ch.slice(0, 2);
      if (s.m === 'listen') add('q', `<div class="ps-kicker">🔊 ${tx('Nghe đọc', 'Tinglash')}</div><h2>${tx('Nhắm mắt lại và nghe', 'Koʻzingizni yuming va tinglang')}</h2><ul class="ps-list ps-guide"><li>${tx('Ghi lại một hình ảnh em “nhìn thấy” rõ nhất', 'Eng aniq “koʻrgan” manzarangiz')}</li><li>${tx('Ghi lại một âm thanh hoặc nhịp điệu em nhớ nhất', 'Eng esda qolgan tovush yoki ohang')}</li></ul><p class="ps-src">${tx('Ở slide sau, nhấn 🔊 để phát giọng đọc.', 'Keyingi slaydda 🔊 ni bosing.')}</p>`);
      if (s.m === 'silent') add('q', `<div class="ps-kicker">🤫 ${tx('Đọc thầm – đánh dấu 3 màu', 'Ichda oʻqish – 3 rang')}</div><ul class="ps-list big"><li>🟨 ${tx('Chữ hay, đẹp, lạ', 'Goʻzal, gʻayrioddiy soʻz')}</li><li>🟩 ${tx('Hình ảnh, chi tiết gợi cảm', 'Taʼsirli obraz, detal')}</li><li>🟥 ${tx('Chỗ em thắc mắc', 'Savol tugʻilgan joy')}</li></ul><p class="ps-src">${tx('Đọc xong: mỗi màu chia sẻ một ví dụ (có trang).', 'Har rangdan bitta misol (bet).')}</p>`);
      if (s.m === 'roles') add('q', `<div class="ps-kicker">🎭 ${tx('Đọc phân vai', 'Rollarga boʻlib oʻqish')}</div><div class="ps-cols">${[tx('Người dẫn chuyện', 'Hikoyachi'), ...who].map(r => `<div><b>${esc(r)}</b><p>${tx('Một bạn đọc · đánh dấu lời của vai mình', 'Bir oʻquvchi · oʻz satrlarini belgilaydi')}</p></div>`).join('')}</div><p class="ps-src">${tx('Giọng đọc phải cho thấy cảm xúc của vai. Đổi vai ở lượt đọc thứ hai.', 'Ikkinchi oʻqishda rollar almashadi.')}</p>`);
      if (s.m === 'aloud') add('q', `<div class="ps-kicker">🎙 ${tx('Đọc diễn cảm', 'Ifodali oʻqish')}${pg0 ? ' · ' + t('pg') + ' ' + pg0 : ''}</div><ol class="ps-flow"><li><b>1</b>${tx('Đọc mẫu', 'Namuna')}<small>${tx('GV hoặc một HS đọc', 'Oʻqituvchi yoki oʻquvchi')}</small></li><li><b>2</b>${tx('Hai cách đọc', 'Ikki usul')}<small>${tx('Đổi chỗ ngắt nhịp, chữ nhấn giọng', 'Pauza va urgʻuni oʻzgartiring')}</small></li><li><b>3</b>${tx('So sánh', 'Qiyoslash')}<small>${tx('Cách nào làm hiện rõ cảm xúc hơn? Vì sao?', 'Qaysi biri tuygʻuni yaxshiroq ochadi?')}</small></li></ol>${picks[0] ? `<p class="ps-quote sm">${esc(firstLines(cand[picks[0]]))}</p>` : ''}`);
      picks.forEach(k => add('read', `<div class="ps-kicker">📖 ${tx('Văn bản tác phẩm', 'Asar matni')} · ${t('pg')} ${pgOf(k)}</div><div class="ps-text">${esc(cand[k])}</div><button class="ps-btn sm" data-psay="${esc(k)}">🔊 ${t('listen')}</button>`, {say: cand[k], pg: pgOf(k)}));
      if (s.m === 'mark') add('q', `<div class="ps-kicker">🖍 ${tx('Ấn tượng đầu tiên', 'Ilk taassurot')}</div><h2>${tx('Đánh dấu một câu gây ấn tượng nhất với em', 'Sizga eng taʼsir qilgan satrni belgilang')}</h2>${emoHTML()}<p class="ps-q sm">${tx('Chi tiết nào trong tác phẩm khiến em có cảm xúc đó?', 'Asardagi qaysi detal sizda shu tuygʻuni uygʻotdi?')}</p>`);
      const lkeys = picks.length ? picks : candidates(u, 'read').slice(0, 2).map(x => x.key), cur = s.m === 'lang' && langCur(u, lkeys);
      if (cur) { const n = Math.ceil(cur.length / 6), sz = Math.ceil(cur.length / n);
        for (let i2 = 0; i2 < n; i2++) add('lang', `<div class="ps-kicker">✦ ${tx('Thưởng thức ngôn ngữ', 'Til jozibasi')}${n > 1 ? ` · ${i2 + 1}/${n}` : ''}</div><h2>${tx('Lời hay, ý đẹp của tác phẩm', 'Asardagi goʻzal soʻz va teran fikrlar')}</h2><div class="ps-lx cur">${cur.slice(i2 * sz, i2 * sz + sz).map(lxCard).join('')}</div><p class="ps-src">${tx('Trích nguyên văn trong SGK (có số trang). Hỏi HS cảm nhận trước, rồi nhấn vào câu để mở biện pháp, cái hay và câu hỏi.', 'Darslikdan aynan iqtibos. Avval oʻquvchidan soʻrang.')}</p>${i2 === n - 1 ? AIB('lang', tx('AI tìm thêm chữ hay, đẹp, lạ trong đoạn vừa đọc', 'AI yana goʻzal soʻzlarni topadi'), {q: lkeys.map(k => rawK(u, k)).join('\n')}) : ''}`); }
      else if (s.m === 'lang') add('lang', `<div class="ps-kicker">✦ ${tx('Thưởng thức ngôn ngữ', 'Til jozibasi')}</div><h2>${tx('Những chữ đáng dừng lại', 'Toʻxtab oʻylashga arziydigan soʻzlar')}</h2>${langHTML(u, lkeys)}${AIB('lang', tx('AI tìm chữ hay, đẹp, lạ trong đoạn vừa đọc', 'AI goʻzal soʻzlarni topadi'), {q: lkeys.map(k => rawK(u, k)).join('\n')}) || `<table class="ps-tbl"><tr><th>${tx('Chữ / câu (trang)', 'Soʻz / satr (bet)')}</th><th>${tx('Biện pháp', 'Vosita')}</th><th>${tx('Cái hay – em cảm thấy gì?', 'Goʻzalligi')}</th></tr><tr><td></td><td></td><td></td></tr><tr><td></td><td></td><td></td></tr></table>`}<p class="ps-src">${tx('Chỉ chữ có trong nguyên văn. Hỏi HS cảm nhận trước, rồi mới mở phân tích.', 'Faqat asl matndagi soʻzlar.')}</p>`);
      if (s.m === 'gloss') add('lang', `<div class="ps-kicker">🔤 ${tx('Khám phá ngôn ngữ', 'Til kashfiyoti')}</div><h2>${tx('Từ ngữ, từ cổ trong đoạn vừa đọc', 'Parchadagi soʻzlar, eskirgan soʻzlar')}</h2>${AIB('gloss', tx('AI chú giải từ khó trong ngữ cảnh', 'AI qiyin soʻzlarni izohlaydi'), {q: picks.map(k => rawK(u, k)).join('\n')}) || `<p class="ps-sub">${tx('Cả lớp tìm và giải thích 5 từ khó (dùng chú thích của sách).', '5 ta qiyin soʻzni toping va izohlang.')}</p>`}<p class="ps-src">${tx('Không hiện đại hoá nguyên văn.', 'Asl matn oʻzgartirilmaydi.')}</p>`);
      cpAdd(add, u, v, 'c1', picks[0] ? {k: picks[0], text: cand[picks[0]]} : null);
    } else if (s.k === 'feel') {
      if (s.m === 'role') {
        const qs = [tx('Nhân vật đang cảm thấy gì?', 'Qahramon nimani his qilyapti?'), tx('Câu thơ / câu văn nào cho thấy điều đó?', 'Qaysi satr buni koʻrsatadi?'), tx('Điều gì trong hoàn cảnh khiến nhân vật có cảm xúc này?', 'Qaysi vaziyat bu tuygʻuni uygʻotdi?')];
        add('role', `<div class="ps-kicker">🎭 ${tx('Bước vào thế giới nhân vật', 'Qahramon olamiga')}</div><div class="ps-cols">${ch.slice(0, 2).map((c, m) => `<div><b>${tx('Nhóm', 'Guruh')} ${'AB'[m]} · ${esc(c)}</b><ol>${qs.map(q => `<li>${esc(q)}</li>`).join('')}</ol></div>`).join('')}</div><p class="ps-src">${tx('Mỗi câu trả lời cần một dẫn chứng (trang).', 'Har bir javobga dalil (bet).')}</p>`);
        if (aiOn()) add('chat', `<div class="ps-kicker">🎭 ✦ ${tx('Đối thoại với nhân vật', 'Qahramon bilan suhbat')}</div><h2>${tx('Đặt một câu hỏi cho nhân vật', 'Qahramonga savol bering')}</h2>${aiBox('char', tx('Nhân vật trả lời (diễn giải giả định)', 'Qahramon javobi (taxminiy)'), {who: ch, inp: tx('Câu hỏi của học sinh…', 'Oʻquvchi savoli…')})}${EVL()}<p class="ps-src">${tx('AI nhập vai để gợi mở, không thay thế văn bản gốc – học sinh đối chiếu lại với nguyên tác.', 'AI faqat yoʻnaltiradi – asl matn bilan solishtiring.')}</p>`);
      }
      if (s.m === 'map') add('map', `<div class="ps-kicker">🗺 ${tx('Khám phá thế giới tác phẩm', 'Asar olamini kashf etish')}</div><h2>${tx('Bản đồ thế giới tác phẩm', 'Asar olami xaritasi')}</h2><div class="ps-map">${[['place', tx('Không gian – địa điểm', 'Makon'), tx('Ở đâu?', 'Qayerda?')], ['time', tx('Thời gian – sự kiện', 'Zamon – voqea'), tx('Khi nào, chuyện gì?', 'Qachon, nima?')], ['people', tx('Nhân vật – quan hệ', 'Qahramonlar'), tx('Ai, gắn với ai?', 'Kim, kim bilan?')], ['ev', tx('Bằng chứng', 'Dalil'), tx('Câu, chi tiết nguyên tác', 'Asl matndan')]].map(([k, l, hh]) => `<div data-k="${k}"><b>${l}</b><small>${hh}</small><ul></ul></div>`).join('')}</div>${AIB('map', tx('AI gợi ý bản đồ từ văn bản', 'AI matndan xarita taklif qiladi'))}${EVL()}${mediaStrip(u, {kinds: 'I', maxI: 3})}`);
      const fp = picks.length ? picks : ['ai', 'demo', 'pairs'].includes(s.m) ? Object.keys(cand).slice(0, 2) : [];
      if (s.m === 'ai') add('q', `<div class="ps-kicker">💻 ${tx('Mỗi em tự đi một con đường cảm thụ', 'Har kim oʻz idrok yoʻlida')}</div><ol class="ps-flow"><li><b>1</b>${tx('Mở Giáo trình số', 'Darslikni oching')}<small>${tx('đến trang ghi ở slide sau', 'keyingi slayddagi sahifa')}</small></li><li><b>2</b>${tx('Chọn ✦ con đường', '✦ yoʻlni tanlang')}<small>${tx('làm việc cùng AI', 'AI bilan')}</small></li><li><b>3</b>${tx('Ghi một phát hiện', 'Bir kashfiyot')}<small>${tx('kèm dẫn chứng (trang)', 'dalil bilan (bet)')}</small></li><li><b>4</b>${tx('Chia sẻ', 'Ulashing')}<small>${tx('2–3 em trình bày', '2–3 oʻquvchi')}</small></li></ol>`);
      if (s.m === 'pairs') add('q', `<div class="ps-kicker">👥 ${tx('Cặp đôi dùng chung máy', 'Juftlikda bitta qurilma')}</div><div class="ps-cols"><div><b>${tx('Bạn A – điều khiển', 'A – boshqaradi')}</b><p>${tx('Mở con đường, đặt câu hỏi cho AI', 'Yoʻlni ochadi, AIga savol beradi')}</p></div><div><b>${tx('Bạn B – thư ký', 'B – kotib')}</b><p>${tx('Ghi lại phát hiện và dẫn chứng (trang)', 'Kashfiyot va dalilni yozadi')}</p></div></div><p class="ps-src">${tx('Đổi vai sau 5 phút. Cuối cùng thống nhất một câu trả lời chung.', '5 daqiqadan soʻng rollar almashadi.')}</p>`);
      fp.forEach(n => { const p = P(+n), o = plan(u).find(x => x.n === +n), ln = o ? rawK(u, o.k).replace(/\n/g, ' / ').slice(0, 300) : ''; add('path', `<div class="ps-kicker">✦ ${tx('Con đường cảm thụ', 'Idrok yoʻli')} ${n}${s.m === 'demo' ? ' · ' + tx('GV làm mẫu', 'namoyish') : ''}</div><h2>${esc(pt(p, 0))}</h2><p class="ps-sub">${esc(pt(p, 1))}</p>${o ? `${pathQ(u, o) ? `<p class="ps-quote sm">«${esc(snip(pathQ(u, o), 200))}»</p>` : ''}${s.m === 'demo' ? '' : `<p class="ps-src">${tx('Mở Giáo trình số, trang', 'Darslik, sahifa')} ${pgOf(o.k)} → ✦ ${n}</p>`}` : ''}${s.m === 'demo' ? AIB('path', tx('Làm mẫu trên màn hình: AI thực hiện con đường này', 'Ekranda namoyish'), {q: `${n}|||${ln}`}) : ''}<p class="ps-role">${tx('Vai của AI', 'AI roli')}: ${esc(pt(p, 2))}</p>`, {pg: o ? pgOf(o.k) : u.p[0]}); });
    } else if (s.k === 'disc') {
      if (s.m === 'socratic') add('soc', `<div class="ps-kicker">🏛 ${tx('Phòng đối thoại Socrates', 'Sokratcha muloqot')}</div>${cq ? `<p class="ps-q sm">${esc(snip(cq, 260))}</p>` : ''}<ol class="ps-flow">${[[tx('Ý kiến', 'Fikr'), tx('Nêu nhận định ban đầu', 'Dastlabki fikr')], [tx('Dẫn chứng', 'Dalil'), tx('Chọn đoạn trích làm căn cứ', 'Parchadan dalil')], [tx('Chất vấn', 'Savol'), tx('AI hoặc bạn học hỏi ngược lại', 'AI yoki sinfdosh soʻraydi')], [tx('Điều chỉnh', 'Tuzatish'), tx('Bảo vệ hoặc sửa lập luận', 'Himoya yoki tuzatish')]].map(([a, b], m) => `<li><b>${m + 1}</b>${a}<small>${b}</small></li>`).join('')}</ol>${AIB('socratic', tx('AI hỏi tiếp – không đưa đáp án', 'AI savol beradi – javob bermaydi'), {inp: tx('Ý kiến của một bạn / một nhóm…', 'Oʻquvchi yoki guruh fikri…'), q: cq})}`);
      if (s.m === 'compare') { const C = cmpOf(u);
        add('cmp', `<div class="ps-kicker">⚖ ${tx('Phân tích so sánh', 'Qiyosiy tahlil')}</div><h2>${esc(C.a)} ⟷ ${esc(C.b)}</h2><p class="ps-sub"><b>${tx('Mục đích', 'Maqsad')}:</b> ${esc(C.aim)}</p>${cq ? `<p class="ps-q sm">❓ ${esc(snip(cq, 220))}</p>` : ''}<ol class="ps-flow"><li><b>1</b>${tx('Chia hai nhóm', 'Ikki guruh')}<small>A: ${esc(C.a)} · B: ${esc(C.b)}</small></li><li><b>2</b>${tx('Tìm dẫn chứng', 'Dalil toping')}<small>${tx('mỗi ô: một ý + một câu trích (trang)', 'har katak: fikr + iqtibos (bet)')}</small></li><li><b>3</b>${tx('Ghép bảng', 'Jadvalni birlashtiring')}<small>${tx('gạch chân điểm giống, khoanh điểm khác', 'oʻxshash va farqli jihatlar')}</small></li><li><b>4</b>${tx('Kết luận', 'Xulosa')}<small>${tx('trả lời câu hỏi trung tâm', 'markaziy savolga javob')}</small></li></ol>`);
        add('cmp', `<div class="ps-kicker">⚖ ${tx('Bảng so sánh', 'Qiyosiy jadval')}</div><table class="ps-tbl"><tr><th></th><th>A · ${esc(C.a)}</th><th>B · ${esc(C.b)}</th></tr>${C.rows.map((r, i2) => `<tr data-r="${i2}"><td>${esc(r)}</td><td></td><td></td></tr>`).join('')}</table><p class="ps-q sm">✍ ${tx(`Điểm khác cốt lõi giữa ${C.a} và ${C.b} là …, vì …`, `${C.a} va ${C.b} oʻrtasidagi asosiy farq …, chunki …`)}</p>${AIB('compare', tx('AI điền gợi ý vào bảng (để GV đối chiếu)', 'AI jadvalni toʻldiradi'))}`); }
      const dq = picks.map(k => cand[k]);
      if (s.m === 'whole') add('q', `<div class="ps-kicker">🗣 ${tx('Thảo luận cả lớp', 'Butun sinf muhokamasi')}</div><ul class="ps-list ps-guide"><li>${tx('Giơ tay – mỗi ý kiến kèm một dẫn chứng (trang)', 'Har fikr dalil bilan (bet)')}</li><li>${tx('Nối tiếp ý bạn: “Mình đồng ý / bổ sung / khác ý vì…”', '“Qoʻshilaman / toʻldiraman / boshqacha oʻylayman, chunki…”')}</li><li>${tx('GV ghi các ý chính lên bảng thành sơ đồ', 'Oʻqituvchi asosiy fikrlarni yozadi')}</li></ul>`);
      if (s.m === 'groups') add('q', `<div class="ps-kicker">👥 ${tx('Thảo luận nhóm nhỏ', 'Kichik guruhlar')}</div>${dq.length ? `<table class="ps-tbl">${dq.map((q, m) => `<tr><td>${tx('Nhóm', 'Guruh')} ${m + 1}${dq.length < 3 ? ` + ${m + 3}` : ''}</td><td colspan="2">${esc(snip(q, 200))}</td></tr>`).join('')}</table>` : `<p class="ps-q sm">${esc(snip(cq, 220))}</p>`}<p class="ps-src">${tx('5 phút thảo luận · 1 phút báo cáo · đại diện nêu một dẫn chứng (trang).', '5 daq. muhokama · 1 daq. hisobot.')}</p>`);
      if (s.m === 'debate') add('q', `<div class="ps-kicker">⚔ ${tx('Tranh luận hai phe', 'Munozara')}</div><p class="ps-q sm">${tx('Kiến nghị', 'Taklif')}: ${esc(snip(dq[0] || cq || '', 220))}</p><div class="ps-cols"><div><b>👍 ${tx('Phe ủng hộ', 'Tarafdorlar')}</b><p>${tx('3 lập luận, mỗi lập luận một dẫn chứng', '3 dalil, har biri iqtibos bilan')}</p></div><div><b>👎 ${tx('Phe phản biện', 'Raqiblar')}</b><p>${tx('3 lập luận, mỗi lập luận một dẫn chứng', '3 dalil, har biri iqtibos bilan')}</p></div></div><ol class="ps-flow"><li><b>1</b>${tx('Mở đầu', 'Kirish')}<small>2′</small></li><li><b>2</b>${tx('Phản biện', 'Raddiya')}<small>3′</small></li><li><b>3</b>${tx('Kết luận', 'Xulosa')}<small>1′</small></li></ol>`);
      if (s.m === 'fishbowl') add('q', `<div class="ps-kicker">🐟 ${tx('Bể cá (fishbowl)', 'Akvarium')}</div><div class="ps-cols"><div><b>${tx('Vòng trong · 4–5 em', 'Ichki doira · 4–5')}</b><p>${tx('Thảo luận câu hỏi, chỉ dựa vào văn bản', 'Savolni matn asosida muhokama qiladi')}</p></div><div><b>${tx('Vòng ngoài · cả lớp', 'Tashqi doira')}</b><p>${tx('Ghi: 1 lập luận hay · 1 dẫn chứng · 1 câu hỏi', '1 dalil · 1 iqtibos · 1 savol')}</p></div></div><p class="ps-src">🪑 ${tx('Ghế trống: ai ở vòng ngoài muốn nói thì vào ngồi, nói một ý rồi trở ra.', 'Boʻsh stul: tashqaridan kirib bir fikr aytadi.')}</p>`);
      picks.forEach((k, m) => add('q', `<div class="ps-kicker">💬 ${esc(msN(ST, s.m))} · ${m + 1}/${picks.length}</div><p class="ps-q">${esc(cand[k])}</p>`, {pg: pgOf(k)}));
      sqSlides();
      cpAdd(add, u, v, 'c2', picks[0] ? {k: picks[0], text: cand[picks[0]]} : null);
    } else if (s.k === 'create') {
      add('make', `<div class="ps-kicker">🎨 ${tx('Phòng sáng tạo', 'Ijod xonasi')} · ${esc(msN(ST, s.m))}</div><div class="ps-cols"><div><b>📖 ${tx('Căn cứ từ tác phẩm', 'Asardan dalil')}</b><p>${tx('Chi tiết, câu thơ / câu văn (trang) mà sản phẩm dựa vào', 'Mahsulot tayangan detal va satrlar (bet)')}</p></div><div><b>✍️ ${tx('Sáng tạo của em', 'Sizning ijodingiz')}</b><p>${tx('Đánh dấu rõ phần em tưởng tượng thêm', 'Oʻzingiz qoʻshgan qismni belgilang')}</p></div></div><ul class="ps-list ps-rub"><li>${tx('Bám văn bản: dẫn chứng đúng', 'Matnga tayanish')}</li><li>${tx('Diễn giải riêng, có lý lẽ', 'Shaxsiy, asosli talqin')}</li><li>${tx('Hình thức phù hợp, giải thích được lựa chọn của mình', 'Mos shakl, tanlovni izohlash')}</li></ul>${AIB('creative', tx('AI gợi ý cấu trúc (không viết thay)', 'AI tuzilma taklif qiladi'), {q: msN(ST, s.m)})}`);
      const CRS = {diary: [tx('Ngày… · nơi…', 'Sana… · joy…'), tx('Hôm nay đã xảy ra… (bám chi tiết tác phẩm)', 'Bugun… (asar detali)'), tx('Ta cảm thấy… vì…', 'Men … his qildim, chunki…'), tx('Điều ta không dám nói ra…', 'Aytolmagan gapim…')], letter: [tx('Lời xưng hô – mở đầu', 'Murojaat'), tx('Hồi đáp từng điều người viết đã nói (trích dẫn)', 'Har bir fikrga javob (iqtibos)'), tx('Điều mình mong muốn', 'Istagim'), tx('Thu âm 1 phút bằng giọng nhân vật', '1 daqiqa audio')], dialog: [tx('Bối cảnh: ở đâu, khi nào', 'Sahna: qayerda, qachon'), tx('6–8 lượt lời, mỗi nhân vật giữ đúng giọng', '6–8 replika'), tx('Chỉ dẫn sân khấu trong ngoặc (…)', 'Remarkalar (…)'), tx('Một câu thoại lấy nguyên văn tác phẩm', 'Bitta asl iqtibos')], review: [tx('Câu mở gây tò mò', 'Qiziqarli kirish'), tx('Một chi tiết đắt giá (trang)', 'Eng kuchli detal (bet)'), tx('Nhận xét của em + lý do', 'Fikringiz + sabab'), tx('Lời mời đọc', 'Oʻqishga taklif')]}[s.m];
      if (CRS) add('q', `<div class="ps-kicker">🧱 ${tx('Khung sản phẩm', 'Mahsulot qolipi')} · ${esc(msN(ST, s.m))}</div><ol class="ps-list">${CRS.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p class="ps-src">${SEND()}</p>`);
      if (s.m === 'media') add('q', `<div class="ps-kicker">🎬 ${tx('Sản phẩm truyền thông về sách', 'Kitob haqida media')}</div><ul class="ps-list"><li>${tx('Book trailer 60 giây: 3 cảnh + 1 câu trích có trang', 'Buktreyler 60 soniya: 3 sahna + 1 iqtibos')}</li><li>${tx('Podcast 3 phút: giới thiệu – một chi tiết – câu hỏi cho người nghe', 'Podkast 3 daqiqa')}</li><li>${tx('Audio book: đọc diễn cảm một đoạn trích, ghi rõ nguồn', 'Audiokitob: parchani ifodali oʻqish')}</li></ul><p class="ps-src">${tx('Kịch bản → lời bình → dựng → giới thiệu trước lớp', 'Ssenariy → matn → montaj → taqdimot')}</p>${mediaStrip(u, {kinds: 'VAI', maxI: 4, maxQ: 4, fallback: true})}`);
      picks.forEach(k => { const a = acts(u).find(x => x.k === k); if (a) add('q', `<div class="ps-kicker">${ACTN[a.ty][0]} ${esc(actTitle(a))} · ${t('pg')} ${a.n}</div><div class="ps-text sm">${esc(actText(u, a))}</div>`, {pg: a.n}); });
      swSlides();
    } else if (s.k === 'reflect') {
      const who = tx('tác phẩm', 'asar');
      if (s.m === 'exit') add('q', `<div class="ps-kicker">🎟 Exit ticket</div><h2>${tx('Điều tôi nhận ra', 'Men anglagan narsa')}</h2><p class="ps-q">«${esc(tx(`Điều tôi hiểu khác đi về ${who} sau bài học hôm nay là…`, `Bugungi darsdan keyin ${who} haqida boshqacha anglaganim…`))}»</p><p class="ps-src">${SEND()}</p>`);
      if (s.m === 'journal') add('q', `<div class="ps-kicker">🪞 ${tx('Nhật ký: tôi và cuộc sống', 'Mulohaza kundaligi')}</div><div class="ps-cols"><div><b>${tx('Trước khi học', 'Darsdan oldin')}</b><p>${tx('Tôi nghĩ ban đầu rằng…', 'Avval men … deb oʻylardim')}</p></div><div><b>${tx('Sau khi học', 'Darsdan keyin')}</b><p>${tx('Bây giờ tôi hiểu…', 'Endi men … tushundim')}</p></div></div><p class="ps-q sm">${tx('Tác phẩm khiến em suy nghĩ điều gì? Em có đồng ý với thông điệp của tác phẩm không?', 'Asar sizni nima haqida oʻylashga undadi?')}</p><p class="ps-src">${tx('Nhật ký là của riêng em – chỉ chia sẻ nếu em muốn.', 'Kundalik sizniki.')}</p>`);
      if (s.m === 'e321') add('q', `<h2>${tx('Phiếu ra về', 'Chiqish varaqasi')} 3 · 2 · 1</h2><ul class="ps-list big"><li><b>3</b> ${tx('điều em cảm nhận được từ tác phẩm', 'taassurot')}</li><li><b>2</b> ${tx('câu, chữ em muốn giữ lại', 'satr')}</li><li><b>1</b> ${tx('câu hỏi em còn mang về', 'savol')}</li></ul><p class="ps-src">${SEND()}</p>`);
      if (s.m === 'quiz') add('ai', `<h2>🎯 ${tx('Trắc nghiệm nhanh', 'Tezkor test')}</h2><div class="ps-ai" data-ai="quiz"><button class="ps-btn" data-pai="quiz">✦ ${tx('AI tạo câu hỏi từ bài', 'AI test')}</button></div>`);
    }
  };
  v.st.forEach((s, i) => {
    if (!(+s.min > 0)) return; const ST = stOf(s.k); const cand = Object.fromEntries(candidates(u, s.k).map(x => [x.key, x.text]));
    const LS = lsnStage(u, v, s);
    curSt = i; add('stage', `<div class="ps-num">${i + 1}</div><h1 class="ps-big">${ST.ic} ${esc(stN(ST))}</h1><p class="ps-sub">${esc(LS ? T2(LS.t) : msN(ST, s.m))} · ${s.min} ${tx('phút', 'daqiqa')}</p>${LS ? `<p class="ls-jrn">ASLEM · ${esc(T2(JRN()[s.k] || ['', '']))} · <i>${(JRN()[s.k] || [])[2] || ''}</i></p>${tagHTML(LS.tg, 1)}` : ''}`, {min: s.min, stage: i});
    if (LS) { lsnRender(LS, {u, v, s, i, ST, cand, add, AIB, aiOn, cq, ch, sqSlides, swSlides, tplStage, done: () => [doneSq, doneSw]});
      (s.xpick || []).filter(k => cand[k] != null).forEach(k => {
        if (s.k === 'read') add('read', `<div class="ps-kicker">📖 ${tx('Văn bản tác phẩm', 'Asar matni')} · ${t('pg')} ${pgOf(k)}</div><div class="ps-text">${esc(cand[k])}</div><button class="ps-btn sm" data-psay="${esc(k)}">🔊 ${t('listen')}</button>`, {say: cand[k], pg: pgOf(k)});
        else add('q', `<div class="ps-kicker">📘 ${tx('Từ sách giáo khoa', 'Darslikdan')}</div><p class="ps-q${cand[k].length > 160 ? ' sm' : ''}">${esc(cand[k])}</p>`, {pg: pgOf(k)}); });
    } else tplStage(s, i, ST, cand);
  });
  if ((!doneSq && (v.sq || []).length) || (!doneSw && (v.sw || []).length)) { curSt = null; add('stage', `<div class="ps-num">📥</div><h1 class="ps-big">${tx('Từ các em', 'Sizdan')}</h1><p class="ps-sub">${tx('Câu hỏi và bài làm các em gửi trước tiết học', 'Darsdan oldin yuborilganlar')}</p>`); if (!doneSq) sqSlides(); if (!doneSw) swSlides(); }
  curSt = null; add('end', `<h1 class="ps-big">${tx('Cảm ơn các em', 'Rahmat')}</h1><p class="ps-sub">${tx('Câu hỏi còn lại và bài làm: gửi qua tab 📤 “Gửi giáo viên” trong Giáo trình số.', 'Savol va ishlar: darslikdagi 📤 orqali.')}</p><div class="ps-orn"></div>`);
  S.forEach(s => { if (s.pg !== u.p[0] && s.pg) return; const m = s.html.match(/data-pg="(\d+)"|(?:Trang|sahifa|Sahifa|tr\.)\s+(\d+)/); if (m) s.pg = +(m[1] || m[2]); });
  mediaPass(u, S);
  return S;
};

/* ---------- biên tập dàn slide: bản sửa, ý thêm, slide tự làm / nhập, thứ tự, ẩn ---------- */
const RICH = /ls-imm|ls-sim|ls-ms|ls-voices|ls-mapg|ps-ai|data-pai|ps-opt|<video|<iframe|<img/;
function customSlide(c) {
  const img = safeUrl(c.img), link = safeUrl(c.link);
  if (c.full && img) return {kind: 'ext', t: 'img', id: c.id, custom: c, html: `<img class="ps-full" src="${esc(img)}" alt="${esc(c.title || '')}">`};
  return {kind: 'custom', t: 'text', id: c.id, custom: c, html: `${c.title ? `<h2>${esc(c.title)}</h2>` : ''}${img ? `<img class="ps-img" src="${esc(img)}" alt="">` : ''}${(c.pts || []).length ? `<ul class="ps-list">${c.pts.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}${link ? `<p><a class="ps-btn" href="${esc(link)}" target="_blank" rel="noopener">🔗 ${esc(c.linkT || tx('Mở liên kết', 'Havola'))}</a></p>` : ''}`};
}
function slParts(html) {
  const d = document.createElement('div'); d.innerHTML = html.replace(/<ul class="ps-list ps-extra">[\s\S]*$/, '');
  const k = d.querySelector('.ps-kicker'), h = d.querySelector('h1,h2') || d.querySelector('.ps-q');
  const kick = k ? k.textContent.trim() : '', title = h ? h.textContent.trim() : ''; k?.remove(); h?.remove(); d.querySelectorAll('button,script,style,.ls-tags,.ps-num').forEach(x => x.remove());
  const L = []; d.querySelectorAll('li,p,blockquote,.ps-text,figcaption,td,th,b,small').forEach(x => { if (x.querySelector('li,p,blockquote,.ps-text,td')) return; const tt = x.textContent.replace(/\s+\n/g, '\n').trim(); if (tt && !L.some(y => y.includes(tt))) L.push((x.tagName === 'LI' ? '- ' : '') + tt); });
  return {kick, title, body: L.join('\n')};
}
function ovHTML(o) {
  const out = []; let ul = []; const flush = () => { if (ul.length) out.push(`<ul class="ps-list">${ul.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`); ul = []; };
  (o.body || '').split('\n').forEach(l => { const tt = l.trim(); if (/^[-•]\s*/.test(tt) && tt.length > 1) ul.push(tt.replace(/^[-•]\s*/, '')); else { flush(); if (tt) out.push(`<p class="ps-text sm">${esc(tt)}</p>`); } }); flush();
  return `${o.kick ? `<div class="ps-kicker">${esc(o.kick)}</div>` : ''}${o.title ? `<h2>${esc(o.title)}</h2>` : ''}${out.join('')}`;
}
function arrange(v, S, u, all) {
  const X = v.sx || {}, seen = {};
  S.forEach(s => { const b = s.kind + ':' + hashStr(plainOf(s.html)); seen[b] = (seen[b] || 0) + 1; s.id = seen[b] > 1 ? b + '_' + seen[b] : b; });
  S.forEach(s => { const o = X.ov?.[s.id]; if (o) { const tg = s.html.match(/^<div class="ls-tags[^"]*">[\s\S]*?<\/div>/); s.html = (tg ? tg[0] : '') + ovHTML(o); s.edited = 1; } });
  S.forEach(s => { const p = X.pts?.[s.id]; if (p?.length) s.html += `<ul class="ps-list ps-extra">${p.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; s.extra = p?.length || 0; });
  let L = [...S];
  for (const c of X.add || []) { const sl = customSlide(c); const i = L.findIndex(s => s.id === c.after); if (i >= 0) L.splice(i + 1, 0, sl); else L.splice(Math.max(0, L.length - 1), 0, sl); }
  if (X.order?.length) { const pos = new Map(X.order.map((id, i) => [id, i])); const out = L.filter(s => pos.has(s.id)).sort((a, b) => pos.get(a.id) - pos.get(b.id)); L.forEach((s, i) => { if (pos.has(s.id)) return; let j = -1; for (let k = i - 1; k >= 0; k--) { const q = out.indexOf(L[k]); if (q >= 0) { j = q; break; } } out.splice(j + 1, 0, s); }); L = out; }
  let st = null, pg = u.p[0]; L.forEach(s => { if (s.custom) { s.stage = st; s.pg = pg; } else { st = s.stage; pg = s.pg; } });
  const hide = new Set(X.hide || []); L.forEach(s => s.hidden = hide.has(s.id));
  return all ? L : L.filter(s => !s.hidden);
}
Object.assign(LP, {RICH, customSlide, slParts, ovHTML, arrange});
})();
