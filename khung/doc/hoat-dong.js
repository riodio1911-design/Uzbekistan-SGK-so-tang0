/* KHUNG · Lớp I: HOẠT ĐỘNG CỦA SÁCH làm ngay tại chỗ.
   Nhận diện 9 loại (gói: GOI.hoatDong — từ label.kind của V1, nhãn chữ là dự phòng), nhãn trong văn bản + chip trên trang gốc,
   ô "✎ Em trả lời" (lưu aw: máy + data/users/<uid>/aw, sửa, 🎤), tab "Hoạt động" (x/y), ✦ AI phản hồi / hỏi thêm, chia sẻ + Bức tường lớp (wall/<uid>),
   Trước–sau khi đọc, bảng nhóm (grp/<bài>_<khối>_<nhóm>[@lớp]) + vai/tiêu chí/nhận xét của GV (cfg/gx_<bài>_<khối>[@lớp]),
   sáng tạo (gợi ý, phản hồi, tải về), kiến thức (tự kiểm tra, ví dụ), nghe–xem / đọc thêm (tìm bản ghi, phút đọc, đã đọc).
   Dùng: KH.hd = {acts(u), before(k), after(k), cls(k), scanHTML(n), endHTML(), open(k), grpDoc, gxDoc, loadGx, saveGx, myCls, allActs()} */
(() => {
'use strict';
const KH = window.KH, {$, $$, esc, snip} = KH.u, R = KH.R, G = () => window.GOI || {};
const HDG = () => G().hoatDong || {loai: {}, nhan: [], cauHoi: /\?/, noiTiep: /^[a-z]/, ten: {}};
R.AW = KH.ls.get('aw') || {};
const S = {
  answer: ['✎ Em trả lời', '✎ Javob yozish'], yourA: ['Câu trả lời của em', 'Javobingiz'], save: ['Lưu', 'Saqlash'], edit: ['Sửa', 'Tahrirlash'],
  share: ['👥 Chia sẻ với lớp', '👥 Sinf bilan ulashish'], shared: ['👥 Đã chia sẻ', '👥 Ulashildi'], more: ['✦ AI hỏi thêm', '✦ AI savoli'], fb: ['✦ Nhận phản hồi', '✦ Fikr olish'],
  wall: ['👥 Bức tường lớp', '👥 Sinf devori'], wallLock: ['Em hãy trả lời trước, rồi xem các bạn nghĩ gì.', 'Avval oʻzingiz javob bering.'], wallEmpty: ['Chưa bạn nào chia sẻ.', 'Hali hech kim ulashmagan.'],
  preNote: ['Câu trả lời của em sẽ hiện lại ở cuối bài để em so sánh trước và sau khi đọc.', 'Javobingiz dars oxirida qayta chiqadi.'],
  ba: ['Trước và sau khi đọc', 'Oʻqishdan oldin va keyin'], before: ['Trước khi đọc em nghĩ', 'Oʻqishdan oldin'], after: ['Bây giờ, sau khi đọc, em nghĩ khác đi thế nào?', 'Endi fikringiz qanday oʻzgardi?'],
  ws: ['Bài sáng tạo của em', 'Ijodiy ishingiz'], ideas: ['✦ Gợi ý ý tưởng', '✦ Gʻoyalar'], dl: ['⬇ Tải về', '⬇ Yuklab olish'], mine: ['Sáng tác của em, tách biệt với nguyên tác', 'Sizning ijodingiz, asl matndan alohida'],
  group: ['Nhóm của em', 'Guruhingiz'], grpNote: ['Bảng chung của nhóm. Mọi thành viên chọn cùng số nhóm sẽ thấy và sửa cùng một bảng.', 'Guruhning umumiy taxtasi.'],
  grpPh: ['Phân công, dàn ý, luận điểm, dẫn chứng từ văn bản…', 'Vazifalar, reja, dalillar…'], critic: ['✦ Người phản biện', '✦ Opponent'], coach: ['✦ Trợ lý nhóm', '✦ Guruh yordamchisi'],
  grpNoDb: ['Bảng nhóm cần kết nối lớp. Hiện đang lưu trên máy em.', 'Qurilmada saqlanmoqda.'], link: ['🔗 Link sản phẩm của nhóm (video, slide, bài trình bày…)', '🔗 Guruh mahsuloti havolasi'],
  quiz: ['🧠 Tự kiểm tra', '🧠 Oʻzingizni tekshiring'], ex: ['🔎 Tìm ví dụ trong bài', '🔎 Matndan misollar'], find: ['🔍 Tìm bản ghi trên YouTube', '🔍 YouTube’dan topish'],
  findNote: ['Liên kết tìm kiếm bên ngoài, không phải nguồn của sách; giáo viên nên kiểm tra bản ghi.', 'Tashqi qidiruv havolasi.'], readDone: ['Em đã đọc phần này', 'Oʻqib chiqdim'],
  readTime: ['khoảng {m} phút đọc', '~{m} daqiqa'], acts: ['Hoạt động trong bài', 'Darsdagi topshiriqlar'],
  actsNote: ['Các mục của sách gốc, giờ làm trực tiếp ngay trong trang. Bấm để mở và trả lời.', 'Kitob rubrikalari endi sahifaning oʻzida bajariladi.'],
  orig: ['Nguyên văn tiếng Uzbek', 'Asl matn'], gv: ['👥 Bảng điều phối nhóm (giáo viên)', '👥 Guruhlarni boshqarish'], allGrp: ['Bảng của các nhóm', 'Guruhlar taxtalari'],
  role: ['Vai của nhóm', 'Guruh vazifasi'], crit: ['Tiêu chí đánh giá', 'Baholash mezonlari'], tfb: ['Thầy cô nhận xét', 'Oʻqituvchi'], words: ['chữ', 'soʻz']
};
const s = k => KH.tx(S[k][0], S[k][1]);
const ten = ty => { const x = HDG().ten[ty] || ['•', ty, ty]; return [x[0], KH.tx(x[1], x[2])]; };

/* ---------- lưu câu trả lời ---------- */
KH.on('db', async () => {
  const aw = await KH.loadDoc('aw', null); if (!aw) return;
  for (const [k, v] of Object.entries(aw)) if (!R.AW[k] || (v.t || 0) > (R.AW[k].t || 0)) R.AW[k] = v;
  KH.persist('aw', R.AW); if (R.u && KH.view.k === 'unit') KH.reRender(); KH.emit('side');
});
const myCls = () => { if (KH.myCls) return KH.myCls(); const m = KH.ls.get('mycls'); return m && typeof m === 'object' ? m : {id: '', name: KH.ls.get('cls') || ''}; };
const clsNow = () => KH.QL?.clsNow ? KH.QL.clsNow() : KH.cap.isT ? (KH.ls.get('tcls') || '') : (myCls().id || '');
const myName = () => KH.ls.get('name') || KH.cap.me?.name || '';
async function setShare(k, on) {
  R.AW[k].sh = on; KH.persist('aw', R.AW); refresh(k);
  const {db, uid} = KH.cap; if (!db || !uid) return;
  const items = {}; for (const [x, v] of Object.entries(R.AW)) if (v.sh && v.text) items[x] = {text: v.text, t: v.t, u: v.u};
  const c = myCls();
  try { await db.doc(`wall/${uid}`).set({name: myName(), cls: c.id || '', cn: c.name || '', items, t: Date.now()}); } catch (e) { KH.toast('⚠ ' + (e?.code || '')); }
}
function saveAns(k, text) {
  R.AW[k] = Object.assign(R.AW[k] || {}, {text: text.trim(), t: Date.now(), u: R.u.id}); KH.persist('aw', R.AW);
  if (R.AW[k].sh) setShare(k, true); KH.toast(KH.t('saved'));
}

/* ---------- nhận diện hoạt động ---------- */
const CACHE = {};
function compute(u) {
  if (CACHE[u.id]) return CACHE[u.id];
  const H = HDG(), bl = KH.B.blocks(u).map(x => ({...x, tx: x.tx.trim()})), out = [];
  const tyOf = x => H.loai[x.b.kind] || (H.nhan.find(([re]) => re.test(x.tx)) || [])[1];
  bl.forEach((x, i) => {
    if (x.b.t !== 'lab') return; const ty = tyOf(x); if (!ty) return;
    const blocks = []; let chars = 0;
    for (let m = i + 1; m < bl.length; m++) {
      const y = bl[m], tt = y.b.t;
      if (tt === 'lab' || tt === 'wt' || tt === 'h1') break;
      if (tt === 'h2' && !(ty === 'know' && !blocks.length)) break;
      if (tt === 'img' || tt === 'skip' || !y.tx) continue;
      const q = H.cauHoi.test(y.tx);
      if (blocks.length && ['think', 'pre', 'media', 'read'].includes(ty) && y.tx.length > 320 && !q) break;
      if (ty === 'read' && blocks.length) break;
      if (ty === 'know' && chars > 1400) break;
      blocks.push(y); chars += y.tx.length;
    }
    if (!blocks.length) return;
    let items = [];
    if (['pre', 'disc', 'think', 'task'].includes(ty)) {
      blocks.forEach((y, m) => {
        if (y.b.t !== 'p' && y.b.t !== 'v') return; const nx = blocks[m + 1];
        if (nx && H.noiTiep.test(nx.tx) && !/[?.!:]\s*$/.test(y.tx)) return;   // câu còn tiếp ở khối sau
        const q = H.cauHoi.test(y.tx) || (!nx && /[.!]\s*$/.test(y.tx) && y.tx.length < 400);
        if (q && !(y.tx.length > 420 && !/\?/.test(y.tx))) items.push(y.k);
      });
      if (!items.length) items = [blocks.at(-1).k];
    }
    out.push({u: u.id, k: x.k, n: x.n, ty, title: x.tx.replace(/\s+/g, ' ').trim(), blocks: blocks.map(y => y.k), items, end: blocks.at(-1).k, text: blocks.map(y => y.tx).join('\n')});
  });
  const map = {inAct: {}, item: {}, end: {}, head: {}};
  for (const a of out) { a.blocks.forEach(k => map.inAct[k] = a.ty); a.items.forEach(k => map.item[k] = a.ty); (map.end[a.end] = map.end[a.end] || []).push(a); map.head[a.k] = a; }
  return CACHE[u.id] = {list: out, ...map};
}
const acts = (u = R.u) => u ? compute(u).list : [];
const actOf = k => acts().find(a => a.k === k);
const allActs = () => KH.B.units.flatMap(u => compute(u).list);
const labVi = t => KH.lang === 'vi' ? (G().nhanMuc?.(t) || null) : null;
const aTitle = a => labVi(a.title) || a.title;
const rawK = k => { const b = KH.B.blockAt(R.u, k); return b ? KH.B.readable(b) : ''; };
const viK = k => KH.lang === 'vi' ? KH.B.vi[k] || null : null;
const qText = k => k.startsWith('after:') ? s('after') : (viK(k) || rawK(k));
const done = a => (a.ty === 'create' || a.ty === 'group') ? !!R.AW[a.k]?.text : a.ty === 'read' ? !!R.PROG[a.u]?.r?.[a.k] : a.items.length ? a.items.filter(k => R.AW[k]?.text).length : null;
const doneTxt = a => { const d = done(a); return d === null ? '' : typeof d === 'number' ? `${d}/${a.items.length}` : d ? '✓' : ''; };

/* ---------- ô trả lời ---------- */
const EDIT = new Set();
function ansInner(k, ty) {
  const a = R.AW[k], ed = EDIT.has(k);
  if (!a?.text || ed) {
    if (!ed) return `<button class="abtn" data-aw="open" data-q="${esc(k)}">${s('answer')}</button>`;
    return `<textarea data-awta="${esc(k)}" placeholder="${esc(s('yourA'))}…">${esc(a?.text || '')}</textarea><div class="arow"><button class="btn sm" data-aw="save" data-q="${esc(k)}" data-ty="${ty}">${s('save')}</button>${KH.cap.dict ? `<button class="abtn" data-mic="${esc(k)}">🎤</button>` : ''}</div>`;
  }
  return `<div class="amine" data-l="${esc(s('yourA'))}">${esc(a.text)}</div><div class="arow"><button class="abtn" data-aw="edit" data-q="${esc(k)}">${s('edit')}</button><button class="abtn" data-aw="ai" data-q="${esc(k)}" data-ty="${ty}">${ty === 'task' ? s('fb') : s('more')}</button>${KH.cap.db ? `<button class="abtn${a.sh ? ' on' : ''}" data-aw="share" data-q="${esc(k)}">${a.sh ? s('shared') : s('share')}</button>` : ''}</div><div class="aout" data-aout="${esc(k)}"></div>`;
}
const ansBox = (k, ty) => `<div class="ansbox act-${ty}" data-q="${esc(k)}" data-ty="${ty}">${ansInner(k, ty)}</div>`;
function refresh(k) { $$(`.ansbox[data-q="${CSS.escape(k)}"]`).forEach(el => el.innerHTML = ansInner(k, el.dataset.ty)); $$('.atag').forEach(t => { const a = actOf(t.dataset.goact); if (a) t.querySelector('.ok').textContent = doneTxt(a); }); KH.emit('side'); }

/* ---------- thanh công cụ cuối mỗi hoạt động ---------- */
const isGrp = a => a.ty === 'group' || (a.ty === 'create' && /guruh|loyiha|sahna|munozara/i.test(a.title + ' ' + a.text.slice(0, 300)));
const grpDoc = (u, k, g, c = clsNow()) => `grp/${u}_${k.replace(':', '-')}_${g}${c ? '@' + c : ''}`;
const gxDoc = (u, k, c = clsNow()) => `cfg/gx_${u}_${k.replace(':', '-')}${c ? '@' + c : ''}`;
function readMin(a) { const w = a.blocks.map(rawK).join(' ').split(/\s+/).length; return Math.max(1, Math.round(w / 150)); }
function actBar(a) {
  const ty = a.ty; let h = '';
  if (ty === 'pre') h += `<p class="hint">${esc(s('preNote'))}</p>`;
  if (['disc', 'think', 'task', 'pre'].includes(ty) && KH.cap.db) h += `<button class="abtn" data-hd="wall" data-a="${a.k}">${s('wall')}</button>`;
  if (ty === 'create') h += `<label class="lbl">${s('ws')} <span class="hint" data-wc="${a.k}"></span></label><div class="mine-tag">✦ ${s('mine')}</div><textarea class="ws" data-wsta="${a.k}" placeholder="${esc(s('mine'))}">${esc(R.AW[a.k]?.text || '')}</textarea>
    <div class="arow"><button class="abtn" data-hd="ideas" data-a="${a.k}">${s('ideas')}</button><button class="abtn" data-hd="wsfb" data-a="${a.k}">${s('fb')}</button>${KH.cap.db ? `<button class="abtn${R.AW[a.k]?.sh ? ' on' : ''}" data-aw="share" data-q="${a.k}">${R.AW[a.k]?.sh ? s('shared') : s('share')}</button><button class="abtn" data-hd="wall" data-a="${a.k}">${s('wall')}</button>` : ''}<button class="abtn" data-hd="dl" data-a="${a.k}">${s('dl')}</button></div><div class="aout" data-aout="${a.k}"></div>`;
  if (isGrp(a)) {
    if (KH.cap.isT) h += `<div class="arow"><button class="abtn" data-hd="gx" data-a="${a.k}">${s('gv')}</button><button class="abtn" data-hd="allgrp" data-a="${a.k}">👀 ${s('allGrp')}</button></div><div class="grall" data-grall="${a.k}"></div>`;
    const g = R.AW[a.k]?.g || '';
    h += `<div class="arow"><label class="lbl" style="margin:0">${s('group')}</label>${[1, 2, 3, 4, 5, 6].map(i => `<button class="abtn${+g === i ? ' on' : ''}" data-hd="grp" data-a="${a.k}" data-g="${i}">${i}</button>`).join('')}</div>`;
    if (g) { const deb = HDG().tranhLuan?.test(a.title); h += `<p class="hint">${esc(s('grpNote'))}</p><div class="gxin" data-gxin="${a.k}"></div><textarea class="ws" data-grpta="${a.k}" placeholder="${esc(s('grpPh'))}"></textarea><label class="lbl">${s('link')}</label><input type="text" inputmode="url" data-grplink="${a.k}" placeholder="https://"><div class="arow"><button class="abtn" data-hd="${deb ? 'critic' : 'coach'}" data-a="${a.k}">${deb ? s('critic') : s('coach')}</button><span class="hint" data-grps="${a.k}"></span></div><div class="aout" data-aout="${a.k}"></div>`; }
  }
  if (ty === 'know') h += `<div class="arow"><button class="abtn" data-hd="quiz" data-a="${a.k}">${s('quiz')}</button><button class="abtn" data-hd="ex" data-a="${a.k}">${s('ex')}</button><button class="abtn" data-apx="th">📐 ${KH.tx('Sổ tay lý luận cả năm', 'Nazariya daftari')}</button></div><div class="aout" data-aout="${a.k}"></div>`;
  if (ty === 'media' || /tingla|tomosha|havola/i.test(a.text)) h += `<div class="arow"><a class="abtn" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(snip(a.text.replace(/\s+/g, ' '), 90))}">${s('find')}</a><button class="abtn" data-apx="sh">📚 ${KH.tx('Giá sách mở rộng cả năm', 'Tavsiya javoni')}</button></div><p class="hint">${esc(s('findNote'))}</p>`;
  if (ty === 'read') { const ok = R.PROG[a.u]?.r?.[a.k]; h += `<label class="arow" style="cursor:pointer"><input type="checkbox" data-hdread="${a.k}" ${ok ? 'checked' : ''}> ${s('readDone')} <span class="hint">· ${s('readTime').replace('{m}', readMin(a))}</span></label><button class="abtn" data-apx="sh">📚 ${KH.tx('Giá sách mở rộng', 'Tavsiya javoni')}</button>`; }
  return h ? `<div class="actbar act-${ty}" data-actbar="${a.k}">${h}</div>` : '';
}
function panel(a) {
  let h = `<div class="acthead act-${a.ty}"><span class="atype">${ten(a.ty).join(' ')}</span> <b>${esc(aTitle(a))}</b> <small>${KH.t('pg')} ${a.n}</small></div>`;
  for (const k of a.blocks) {
    const ox = rawK(k); if (!ox) continue; const vi = viK(k);
    h += vi && vi.trim() !== ox.trim() ? `<blockquote class="aq">${esc(vi)}<details class="uzo"><summary>${s('orig')}</summary>${esc(ox)}</details></blockquote>` : `<blockquote class="aq">${esc(ox)}</blockquote>`;
    if (a.items.includes(k)) h += ansBox(k, a.ty);
  }
  return h + actBar(a);
}
function open(k) { const a = actOf(k); if (!a) return; const body = KH.dialog(`${ten(a.ty)[0]} ${aTitle(a)}`, panel(a)); hydrate(body); }

/* ---------- móc vào trang đọc (doc.js gọi) ---------- */
const before = k => { const a = R.u && compute(R.u).head[k]; if (!a) return ''; return `<button class="atag act-${a.ty}" data-goact="${a.k}">${ten(a.ty).join(' ')} <span class="ok">${doneTxt(a)}</span></button>`; };
const after = k => { if (!R.u) return ''; const c = compute(R.u); let h = ''; if (c.item[k]) h += ansBox(k, c.item[k]); for (const a of c.end[k] || []) h += actBar(a); return h; };
const cls = k => { if (!R.u) return ''; const c = compute(R.u); return c.head[k] ? ' act-' + c.head[k].ty : c.inAct[k] ? ' inact act-' + c.inAct[k] : ''; };
function scanHTML(n) {
  if (!R.u) return ''; const g = KH.B.geo[n] || {L: []}; let h = '';
  for (const a of acts().filter(x => x.n === n)) { const j = +a.k.split(':')[1]; const l = (g.L || []).find(x => x[0] === j); h += `<button class="achip act-${a.ty}" data-goact="${a.k}" style="top:${(l ? l[2] : 10) / 10}%">${ten(a.ty).join(' ')}${doneTxt(a) ? ' · ' + doneTxt(a) : ''}</button>`; }
  return h;
}
function endHTML() {
  if (!R.u) return ''; const pres = acts().filter(a => a.ty === 'pre').flatMap(a => a.items).filter(k => R.AW[k]?.text);
  if (!pres.length) return '';
  return `<div class="actbar act-pre ba uhead"><b>🔮 ${s('ba')}</b>${pres.map(k => `<div class="amine" data-l="${esc(s('before'))}">${esc(R.AW[k].text)}</div>`).join('')}<label class="lbl">${s('after')}</label>${ansBox('after:' + R.u.id, 'think')}</div>`;
}
KH.on('unit', () => hydrate(document.getElementById('main')));

/* ---------- bảng nhóm ---------- */
const SUBS = {};
function hydrate(root) {
  root = root || document;
  $$('[data-wsta]', root).forEach(wc);
  fillGx(root).catch(() => {});
  $$('[data-grpta]', root).forEach(ta => {
    const k = ta.dataset.grpta, g = R.AW[k]?.g; if (!g) return; const id = grpDoc(R.u.id, k, g); const st = root.querySelector(`[data-grps="${CSS.escape(k)}"]`);
    const {db} = KH.cap;
    if (!db) { ta.value = KH.ls.get('g:' + id) || ''; const l = root.querySelector(`[data-grplink="${CSS.escape(k)}"]`); if (l) l.value = KH.ls.get('gl:' + id) || ''; if (st) st.textContent = s('grpNoDb'); return; }
    try { SUBS[id]?.(); SUBS[id] = db.doc(id).onSnapshot(sn => { const v = sn.exists ? sn.data() : null; if (!v) return;
      $$(`[data-grpta="${CSS.escape(k)}"]`).forEach(x => { if (document.activeElement !== x) x.value = v.text || ''; });
      $$(`[data-grplink="${CSS.escape(k)}"]`).forEach(x => { if (document.activeElement !== x) x.value = v.link || ''; });
      $$(`[data-grps="${CSS.escape(k)}"]`).forEach(x => x.textContent = `${v.by || ''} · ${new Date(v.t).toLocaleTimeString()}`); }, () => {}); } catch (e) {}
  });
}
const GT = {};
function grpPut(id, o) { const {db} = KH.cap; if (!db) return; db.doc(id).update(o).catch(() => db.doc(id).set(o).catch(() => KH.toast(s('grpNoDb')))); }
function grpWrite(k, field, val) {
  const g = R.AW[k]?.g; if (!g) return; const id = grpDoc(R.u.id, k, g); val = field === 'link' ? val.trim() : val;
  if (field === 'link' && val && !/^https:\/\//i.test(val)) return;
  KH.ls.set((field === 'link' ? 'gl:' : 'g:') + id, val); clearTimeout(GT[id + field]);
  GT[id + field] = setTimeout(() => grpPut(id, {[field]: val, t: Date.now(), by: myName()}), 900);
}
const GX = {};
const gxDef = () => ({n: 4, roles: {}, fb: {}, crit: (HDG().tieuChi || []).map(x => KH.L2(x))});
async function loadGx(u, k) {
  if (KH.QL?.loadGx) return KH.QL.loadGx(u, k);
  const id = gxDoc(u, k); const {db} = KH.cap; if (!db) return GX[id] = GX[id] || gxDef();
  try { const sn = await db.doc(id).get(); GX[id] = sn.exists ? Object.assign(gxDef(), JSON.parse(JSON.stringify(sn.data()))) : (GX[id] || gxDef()); } catch (e) { GX[id] = GX[id] || gxDef(); }
  return GX[id];
}
async function saveGx(u, k, gx) { const {db} = KH.cap; const id = gxDoc(u, k); GX[id] = gx; if (!db) { KH.toast(KH.tx('Cần mở sách khi đã đăng nhập để lưu cho lớp.', 'Saqlash uchun tizimga kiring.')); return false; } try { await db.doc(id).set(gx); KH.toast('✓ ' + (clsNow() || KH.tx('mọi lớp', 'barcha'))); return true; } catch (e) { KH.toast('⚠ ' + (e?.code || '')); return false; } }
async function fillGx(root) {
  for (const el of $$('[data-gxin]', root)) {
    const k = el.dataset.gxin, g = R.AW[k]?.g; if (!g) continue; const gx = await loadGx(R.AW[k]?.u || R.u.id, k);
    el.innerHTML = `${gx.roles[g] ? `<div class="role">🎯 ${s('role')}: <b>${esc(gx.roles[g])}</b></div>` : ''}${gx.fb[g] ? `<div class="msg ai" data-l="${esc(s('tfb'))}">${esc(gx.fb[g])}</div>` : ''}<details class="hint"><summary>📋 ${s('crit')}</summary><ul>${gx.crit.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`;
  }
}
async function allGroups(k) {
  const box = document.querySelector(`[data-grall="${CSS.escape(k)}"]`); const {db} = KH.cap; if (!box) return; if (!db) { box.textContent = s('grpNoDb'); return; }
  box.innerHTML = '…'; const pre = `${R.u.id}_${k.replace(':', '-')}_`, c = clsNow();
  try { const q = await db.collection('grp').get(); const rows = q.docs.filter(d => d.id.startsWith(pre) && (c ? d.id.endsWith('@' + c) : !d.id.includes('@'))).map(d => ({g: d.id.slice(pre.length).split('@')[0], ...d.data()})).sort((a, b) => a.g - b.g);
    box.innerHTML = rows.length ? rows.map(r => `<div class="note"><b>${KH.tx('Nhóm', 'Guruh')} ${esc(r.g)}</b><div style="white-space:pre-wrap">${esc(r.text || '')}</div>${r.link && /^https:\/\//.test(r.link) ? `🔗 <a href="${esc(r.link)}" target="_blank" rel="noopener">${KH.tx('Sản phẩm', 'Mahsulot')}</a>` : ''}<small>${esc(r.by || '')}${r.t ? ' · ' + new Date(r.t).toLocaleString() : ''}</small></div>`).join('') : `<p class="hint">${KH.tx('Chưa nhóm nào viết.', 'Hali yozilmagan.')}</p>`; }
  catch (e) { box.textContent = '⚠ ' + (e?.code || ''); }
}
function wc(ta) { const el = document.querySelector(`[data-wc="${CSS.escape(ta.dataset.wsta)}"]`); if (el) { const n = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0; el.textContent = n ? n + ' ' + s('words') : ''; } }

/* ---------- Bức tường lớp ---------- */
function sameCls(d) { const x = d.data(); if (d.id === KH.cap.uid) return true; const c = KH.cap.isT ? clsNow() : myCls().id, n = KH.cap.isT ? '' : myCls().name; if (!c && !n) return true; if (x.cls && c) return x.cls === c; return !!x.cn && !!n && x.cn.toLowerCase().replace(/\s/g, '') === n.toLowerCase().replace(/\s/g, ''); }
const wallRow = r => `<div class="note"><small style="color:var(--acc);font-weight:700">${esc(r.name)}${r.me ? ' (' + KH.t('you') + ')' : ''}</small><div style="white-space:pre-wrap">${esc(r.text)}</div></div>`;
async function openWall(k) {
  const L = k ? [actOf(k)].filter(Boolean) : acts().filter(a => ['pre', 'disc', 'think', 'task', 'create'].includes(a.ty));
  const keysOf = a => a.items.length ? a.items : [a.k];
  if (KH.QL?.openWall) return KH.QL.openWall(R.u, k && L[0] ? keysOf(L[0]) : null, k && L[0] ? aTitle(L[0]) : '');   // có kiểm duyệt của GV (cfg/wall)
  const mine = KH.cap.isT || L.some(a => keysOf(a).some(x => R.AW[x]?.text));
  const body = KH.dialog(`${s('wall')} · ${k && L[0] ? aTitle(L[0]) : KH.uTitle(R.u)}`, `<div id="wallB" class="hint">${mine ? '…' : esc(k ? s('wallLock') : KH.tx('Em hãy trả lời ít nhất một câu hỏi trong bài và bấm “👥 Chia sẻ với lớp”, rồi quay lại đây để xem các bạn nghĩ gì.', 'Avval javob berib ulashing.'))}</div>`);
  if (!mine) return; const {db} = KH.cap; if (!db) { body.querySelector('#wallB').textContent = s('grpNoDb'); return; }
  try {
    const q = await db.collection('wall').get(); const docs = q.docs.filter(sameCls).map(d => ({id: d.id, ...d.data()})); let h = '';
    for (const a of L) {
      const sec = keysOf(a).map(x => { const rows = docs.filter(d => d.items?.[x]).map(d => ({name: d.name || '—', text: d.items[x].text, me: d.id === KH.cap.uid})); return rows.length ? `<blockquote class="aq">${esc(snip(qText(x) || a.title, 220))}</blockquote>${rows.map(wallRow).join('')}` : ''; }).join('');
      if (sec) h += `<h4 class="sh">${ten(a.ty)[0]} ${esc(aTitle(a))} · ${KH.t('pg')} ${a.n}</h4>${sec}`;
    }
    body.querySelector('#wallB').outerHTML = h || `<p class="empty">${esc(s('wallEmpty'))}</p>`;
  } catch (e) { body.querySelector('#wallB').textContent = '⚠ ' + (e?.code || ''); }
}

/* ---------- AI ---------- */
const guard = () => G().nguyenTac ? G().nguyenTac() : '';
const ctx = n => `SOURCE TEXT (unit "${R.u.title}"):\n` + KH.B.unitText(R.u, 9000);
function outBox(k) { const out = document.querySelector(`dialog[open] [data-aout="${CSS.escape(k)}"]`) || document.querySelector(`[data-aout="${CSS.escape(k)}"]`); if (!out) return null; out.innerHTML = '<div class="msg ai" data-l="AI"></div>'; return out.firstChild; }
async function aiAnswer(k, ty) {
  const box = outBox(k); if (!box) return; const a = R.AW[k]?.text || '';
  const task = ty === 'task' ? `TASK: formative feedback on the student's answer to a textbook task. One line each, citing the student's own words: 1) responds to the task; 2) grounded in the text (details/quotes from the original — check any quote really appears); 3) personal voice; 4) organisation and language. Then two concrete next steps. Do NOT rewrite sentences, supply missing ideas, give a model answer or a score.`
    : ty === 'disc' ? `TASK: you are a fellow reader in a class discussion. Do not judge or correct the student's view and give no interpretation of your own. Reflect back in one sentence what you understood, then say whether the answer is anchored in the text; if not, name (by quoting) one or two lines of the original worth rereading for this question, without saying what they mean. End with one deeper question.`
    : `TASK: you are a fellow reader and friend. Do not grade, correct or interpret. Reflect back the student's thought in one sentence and ask at most two open questions that deepen it or connect it to a specific line of the text${ty === 'pre' ? ' they are about to read (do not reveal the plot)' : ''}.`;
  await KH.ai?.ask(`${guard()}\n\n${task}\n\nTEXTBOOK QUESTION:\n${qText(k)}\n\nSTUDENT ANSWER:\n"""${a.slice(0, 5000)}"""\n\n${ctx()}`, box);
}
async function actAI(kind, k) {
  const a = actOf(k); if (!a) return; const box = outBox(k); if (!box) return;
  const ws = R.AW[k]?.text || '', grp = document.querySelector(`[data-grpta="${CSS.escape(k)}"]`)?.value || '';
  const base = `TEXTBOOK ACTIVITY "${a.title}" (page ${a.n}):\n${a.text}\n\n${ctx()}`, L = KH.lang === 'uz' ? 'Uzbek (Latin script)' : 'Vietnamese';
  if (kind === 'ideas') return KH.ai?.ask(`${guard()}\n\nTASK: creative coach. Give 3 short, different starting ideas for this creative activity, each rooted in a concrete detail of the source text (quote it). Do not write any part of the work. End with one question that helps the student choose.\n\n${base}`, box);
  if (kind === 'wsfb') { if (ws.length < 30) { box.textContent = KH.tx('Hãy viết thêm một chút trước đã.', 'Avval yozing.'); return; } return KH.ai?.ask(`${guard()}\n\nTASK: feedback on a student's creative work for this activity: one strength (quote their words), one question about consistency with the original characters/world, one craft suggestion. Do not rewrite. Remind that it is their creation, separate from the original.\n\nSTUDENT WORK:\n"""${ws.slice(0, 6000)}"""\n\n${base}`, box); }
  if (kind === 'critic') return KH.ai?.ask(`${guard()}\n\nTASK: the group is preparing a literary debate. Act as a fair opponent: read the group's notes and raise the 3 strongest counter-questions an opposing team could ask, each pointing to a passage of the text the group should be ready to discuss (quote it). Do not supply their arguments or answers.\n\nGROUP NOTES:\n"""${grp.slice(0, 5000)}"""\n\n${base}`, box);
  if (kind === 'coach') return KH.ai?.ask(`${guard()}\n\nTASK: group work assistant. Help the group organise: suggest a fair split of roles for this activity, a 3–4 step plan, and which parts of the source text each role should reread (quote short phrases). Do not produce the content of their work. Then comment briefly on the group notes if any.\n\nGROUP NOTES:\n"""${grp.slice(0, 4000)}"""\n\n${base}`, box);
  if (kind === 'ex') return KH.ai?.ask(`${guard()}\n\nTASK: the box above explains a literary concept. Find 2–3 places in the source text of this unit that illustrate it. For each, quote the original words exactly and add one short neutral note on WHERE the concept shows (form, not feelings). Then ask the student to find one more example themselves.\n\n${base}`, box);
  if (kind === 'quiz') {
    const sm = KH.cap.sample; if (!sm?.json) { box.textContent = KH.t('noai'); return; } box.textContent = '…';
    try {
      const qs = await sm.json(`From this textbook box, write 3 multiple-choice questions in ${L} that check understanding of the concept/facts (not opinions). Use only information in the box. Return a JSON array: [{"q": "...", "o": ["...", "...", "..."], "a": index_of_correct, "why": "one-sentence explanation quoting the box"}].\n\nBOX:\n${a.title}\n${a.text}`, {modelTier: 'quick'});
      if (!Array.isArray(qs) || !qs.length) throw 0;
      box.parentNode.innerHTML = qs.slice(0, 4).map((q, i) => `<div class="quiz" data-ans="${+q.a}"><b>${i + 1}. ${esc(q.q)}</b>${(q.o || []).map((o, m) => `<button class="abtn" data-qz="${m}">${esc(o)}</button>`).join('')}<div class="hint" hidden>${esc(q.why || '')}</div></div>`).join('') + `<p class="tag-ai">AI</p>`;
    } catch (e) { box.textContent = KH.tx('⚠ AI chưa tạo được câu hỏi, thử lại sau.', '⚠ Qayta urinib koʻring.'); }
  }
}

/* ---------- sự kiện ---------- */
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-goact],[data-aw],[data-hd],[data-qz],[data-mic],[data-apx]'); if (!b) return;
  if (b.dataset.goact) { e.preventDefault(); e.stopPropagation(); open(b.dataset.goact); return; }
  if (b.dataset.apx) { e.preventDefault(); $('#dlg').open && $('#dlg').close(); KH.go('apx', {tab: b.dataset.apx}); return; }
  if (b.dataset.qz != null) { const qz = b.closest('.quiz'); const ok = +b.dataset.qz === +qz.dataset.ans; b.classList.add(ok ? 'ok' : 'no'); b.textContent = (ok ? '✓ ' : '✗ ') + b.textContent; qz.querySelector('.hint').hidden = false; return; }
  if (b.dataset.mic) {
    const ta = b.closest('.ansbox')?.querySelector('textarea'), d = KH.cap.dict; if (!ta || !d) return;
    if (b.dataset.on) { d.stop().catch(() => {}); return; } b.dataset.on = 1; b.textContent = '⏺';
    const f = d.onFinal(({text}) => { ta.value += (ta.value && !/\s$/.test(ta.value) ? ' ' : '') + text; });
    const st = d.onState(({state}) => { if (state === 'idle') { delete b.dataset.on; b.textContent = '🎤'; try { f?.(); st?.(); } catch (x) {} } });
    d.start().catch(() => { delete b.dataset.on; b.textContent = '🎤'; }); return;
  }
  if (b.dataset.aw) {
    const k = b.dataset.q, act = b.dataset.aw;
    if (act === 'open' || act === 'edit') { EDIT.add(k); refresh(k); setTimeout(() => (document.querySelector(`dialog[open] [data-awta="${CSS.escape(k)}"]`) || document.querySelector(`[data-awta="${CSS.escape(k)}"]`))?.focus(), 30); }
    else if (act === 'save') { const ta = b.closest('.ansbox').querySelector('textarea'); const v = ta.value.trim(); EDIT.delete(k); if (v) saveAns(k, v); refresh(k); }
    else if (act === 'ai') aiAnswer(k, b.dataset.ty);
    else if (act === 'share') { if (!R.AW[k]?.text) return; await setShare(k, !R.AW[k].sh); }
    return;
  }
  const k = b.dataset.a, act = b.dataset.hd;
  if (act === 'wall') openWall(k);
  else if (act === 'wallu') openWall(null);
  else if (act === 'grp') { R.AW[k] = Object.assign(R.AW[k] || {}, {g: +b.dataset.g, u: R.u.id}); KH.persist('aw', R.AW); const bar = b.closest('.actbar'); const tmp = document.createElement('div'); tmp.innerHTML = actBar(actOf(k)); bar.replaceWith(tmp.firstElementChild); hydrate(document); }
  else if (act === 'gx') { $('#dlg').open && $('#dlg').close(); KH.go('apx', {tab: 'gr', gr: `${R.u.id}|${k}`}); }
  else if (act === 'allgrp') allGroups(k);
  else if (act === 'dl') { const a = actOf(k); KH.download(`${KH.cfg.book}-${R.u.id}-${k.replace(':', '-')}.md`, `# ${aTitle(a)}\n\n_${s('mine')}_\n\n${R.AW[k]?.text || ''}\n`); }
  else if (act) actAI(act, k);
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.wsta) { const k = t.dataset.wsta; R.AW[k] = Object.assign(R.AW[k] || {}, {text: t.value, t: Date.now(), u: R.u.id}); KH.persist('aw', R.AW); wc(t); clearTimeout(GT.ws); GT.ws = setTimeout(() => { if (R.AW[k]?.sh) setShare(k, true); KH.emit('side'); }, 1200); }
  else if (t.dataset.grpta) grpWrite(t.dataset.grpta, 'text', t.value);
  else if (t.dataset.grplink) grpWrite(t.dataset.grplink, 'link', t.value);
});
document.addEventListener('change', e => { const k = e.target.dataset.hdread; if (!k) return; const id = R.u.id; R.PROG[id] = R.PROG[id] || {}; R.PROG[id].r = Object.assign(R.PROG[id].r || {}, {[k]: e.target.checked ? Date.now() : 0}); KH.persist('prog', R.PROG); KH.emit('side'); });

/* ---------- tab "✎ Hoạt động" ---------- */
KH.addTab('act', () => '✎ ' + KH.tx('Hoạt động', 'Topshiriqlar'), pane => {
  const u = R.u; if (!u) { pane.innerHTML = `<div class="empty">${esc(KH.tx('Mở một bài để xem các hoạt động.', 'Darsni oching.'))}</div>`; return; }
  const L = acts(u), nd = L.filter(a => { const d = done(a); return d === true || (typeof d === 'number' && d === a.items.length && d > 0); }).length;
  let h = `<h4 class="sh">${s('acts')} · ${nd}/${L.length}</h4><p class="hint">${esc(s('actsNote'))}</p>`;
  h += L.map(a => { const st = doneTxt(a); return `<a href="#" class="ali act-${a.ty}" data-goact="${a.k}"><span>${ten(a.ty)[0]}</span><b>${esc(snip(aTitle(a), 40))}</b><small>${KH.t('pg')} ${a.n}${st ? ' · ' + st : ''}</small></a>`; }).join('') || `<p class="empty">${KH.tx('Bài này không có mục hoạt động của sách.', 'Topshiriq yoʻq.')}</p>`;
  if (L.some(a => ['pre', 'disc', 'think', 'task', 'create'].includes(a.ty))) h += `<div class="wallbox"><b>${s('wall')}</b><span class="hint">${esc(KH.tx('Xem các bạn trong lớp đã chia sẻ gì cho các câu hỏi của bài này. Em cần trả lời và bấm “Chia sẻ với lớp” ít nhất một câu trước.', 'Sinfdoshlar javoblari.'))}</span><button class="btn ghost" data-hd="wallu">👥 ${KH.tx('Mở bức tường lớp', 'Ochish')}</button></div>`;
  pane.innerHTML = h;
});

/* ---------- dữ liệu cho Sổ tay / Phụ lục / nộp bài ---------- */
const actFor = (k, u) => acts(u).find(a => a.k === k || a.items.includes(k));
const myAnswers = (u = R.u) => Object.entries(R.AW).filter(([, v]) => v.u === u?.id && v.text).map(([k, v]) => { const a = actFor(k, u); return {k, ...v, a, q: k.startsWith('after:') ? s('after') : a && a.k === k ? aTitle(a) : (KH.lang === 'vi' && KH.B.vi[k]) || (KH.B.blockAt(u, k) ? KH.B.readable(KH.B.blockAt(u, k)) : k)}; });
KH.hd = {acts, allActs, before, after, cls, scanHTML, endHTML, open, grpDoc, gxDoc, loadGx, saveGx, myCls, clsNow, isGrp, ten, aTitle, myAnswers, done, doneTxt, openWall, hydrate};
KH.addStrings({vi: {}, uz: {}});
})();
