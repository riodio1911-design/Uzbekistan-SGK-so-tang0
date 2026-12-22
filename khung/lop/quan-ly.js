/* KHUNG · Lớp II–I: QUẢN LÝ LỚP (dữ liệu lớp dùng chung + màn của giáo viên).
   Đường db giữ y như bản mẫu Adabiyot 11 để dữ liệu không mất khi chuyển:
     roster/<id> {name, cur, due, msg, at}            — công khai cho HS chọn lớp (GV ghi)
     data/users/<uid>/cls {list:[{id,name,level,len,note,cur,due,msg,at}]} — danh sách riêng của GV
     data/users/<uid>/mycls {id, name}                — lớp HS đã chọn
     qa/<uid> {name, cls, cn, items[]} · anon/<id> {q, quote, k, u, ut, cls, cn, t} · faq/<id> {q, quote, u, cls, cn, a, t}
     ans/<uid> {items:{<id>|sub:<bài>: {a, t}}} · sub/<uid> {name, cls, cn, units:{<bài>: {at, ut, note, items[], rep}}}
     wall/<uid> {name, cls, cn, items:{<k>: {text, t, u}}} · grp/<bài>_<k>_<g>[@lớp] {text, link, by, t}
     cfg/gx_<bài>_<k>[@lớp] {n, roles, fb, crit} · cfg/wall {an, ok, duyet} (mới: GV ẩn/duyệt bài trên Bức tường lớp)
   Quyền: GV = canEdit() ghi roster/cfg/faq/ans; HS chỉ ghi phần của mình (qa, sub, wall, anon mới, data/users/<mình>).
   API cho lop-hoc.js (k-vh11-b) và Phụ lục/hoạt động (k-vh11-a): KH.QL.* — xem khung/_yeu-cau/. */
(() => {
'use strict';
const KH = window.KH, {$, $$, esc, snip} = KH.u;
const QL = KH.QL = KH.QL || {};
const tx = (a, b) => KH.tx(a, b);
const gen = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const db = () => KH.cap.db, me = () => KH.cap.uid, isT = () => !!KH.cap.isT;
const clone = x => JSON.parse(JSON.stringify(x ?? null));
const norm = s => String(s || '').toLowerCase().replace(/\s/g, '');
const loc = () => KH.lang === 'vi' ? 'vi-VN' : 'uz-UZ';
const fD = t => t ? new Date(t).toLocaleDateString(loc()) : '', fDT = t => t ? new Date(t).toLocaleString(loc()) : '';
const safeUrl = u => /^https:\/\//i.test(String(u || '').trim()) || /^\/_blob\//.test(String(u || '')) ? String(u).trim() : '';
const pgOf = k => String(k || '').split(':')[0];
QL.u = {gen, clone, norm, fD, fDT, safeUrl};

/* ---------- kiểu dáng riêng của mô-đun ---------- */
const css = document.createElement('style'); css.textContent = `
.ql-row{display:grid;grid-template-columns:minmax(90px,1.2fr) 110px 76px minmax(120px,2fr) auto;gap:6px;align-items:center;margin:6px 0}
@media (max-width:640px){.ql-row{grid-template-columns:1fr 1fr}.ql-row input[data-ce="note"]{grid-column:span 2}}
.ql-tools{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0}
.ql-assign{border:1px solid var(--acc);background:var(--accbg);border-radius:10px;padding:8px 10px;margin:8px 0;font-size:13.5px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.ql-assign.late{border-color:var(--acc2)}
.ql-rep{font-size:13px;background:var(--bg);border:1px dashed var(--line);border-radius:8px;padding:6px 10px;margin:6px 0}
.ql-q{border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin:8px 0;background:var(--paper);font-size:13.5px}
.ql-q q{display:block;font-family:var(--serif);color:var(--mut);margin:2px 0}.ql-q small{color:var(--mut)}
.ql-q.hid{opacity:.5;border-style:dashed}.ql-q.pend{border-color:var(--acc2)}
.ql-ans{background:var(--accbg);border-radius:8px;padding:6px 9px;margin-top:6px;white-space:pre-wrap}
.ql-ans::before{content:attr(data-l);display:block;font:600 11px var(--sans);color:var(--acc)}
.ql-subi{display:flex;gap:8px;align-items:flex-start;border:1px solid var(--line);border-radius:8px;padding:6px 8px;margin:5px 0;font-size:13px;background:var(--paper)}
.ql-subi input{margin-top:3px}
.ql-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.ql-grc{border:1px solid var(--line);border-radius:12px;padding:10px;background:var(--paper)}
.ql-grc header{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:6px}
.ql-board{min-height:70px;white-space:pre-wrap;background:var(--bg);border-radius:8px;padding:6px 8px;font-size:13.5px}
.ql-acts{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}
.ql-acts button[aria-pressed="true"]{background:var(--accbg);border-color:var(--acc);color:var(--acc)}
dialog.ql-hoi{border:0;border-radius:14px;padding:16px;width:min(440px,92vw);background:var(--paper);color:var(--ink);box-shadow:0 20px 60px rgba(0,0,0,.35)}
dialog.ql-hoi::backdrop{background:rgba(0,0,0,.35)}
`; document.head.append(css);

/* ---------- hộp xác nhận / nhập TRONG TRANG (không dùng confirm/prompt của trình duyệt) ---------- */
QL.hoi = (msg, o = {}) => new Promise(res => {
  const d = document.createElement('dialog'); d.className = 'ql-hoi';
  d.innerHTML = `<p style="margin:0 0 10px;white-space:pre-wrap">${esc(msg)}</p>${o.input != null ? `<input type="text" id="qlIn" value="${esc(o.input)}" placeholder="${esc(o.ph || '')}">` : ''}<div class="row" style="justify-content:flex-end"><button class="btn ghost" data-v="0">${esc(o.no || tx('Huỷ', 'Bekor'))}</button><button class="btn" data-v="1">${esc(o.ok || 'OK')}</button></div>`;
  document.body.append(d); d.showModal(); const inp = d.querySelector('#qlIn'); inp?.focus();
  const end = v => { d.close(); d.remove(); res(v); };
  d.onclick = e => { const b = e.target.closest('[data-v]'); if (b) end(b.dataset.v === '1' ? (inp ? inp.value.trim() : true) : (inp ? null : false)); };
  d.oncancel = e => { e.preventDefault(); end(inp ? null : false); };
  inp?.addEventListener('keydown', e => { if (e.key === 'Enter') end(inp.value.trim()); });
});

/* ================= DANH SÁCH LỚP ================= */
QL.ROSTER = [];            // [{id,name,cur,due,msg}] công khai
QL.list = null;            // danh sách riêng của GV
QL.MYCLS = KH.ls.get('mycls') || (KH.ls.get('cls') ? {id: '', name: String(KH.ls.get('cls'))} : {id: '', name: ''});
QL.loadRoster = async () => {
  const d = db(); if (!d) return QL.ROSTER;
  try {
    const s = await d.collection('roster').get();
    QL.ROSTER = s.docs.map(x => ({id: x.id, ...(x.data() || {})})).filter(r => r.name).map(r => ({id: r.id, name: r.name, cur: r.cur || '', due: r.due || '', msg: r.msg || ''})).sort((a, b) => a.name.localeCompare(b.name));
    // dữ liệu khung cũ: roster/list {items:[{id,name}]}
    const old = s.docs.find(x => x.id === 'list'); if (old) for (const r of old.data().items || []) if (r && r.id && !QL.ROSTER.some(x => x.id === r.id)) QL.ROSTER.push({id: r.id, name: r.name || r.id, cur: '', due: '', msg: '', old: 1});
  } catch (e) {}
  return QL.ROSTER;
};
QL.clsLoad = async (force) => {
  if (QL.list && !force) return QL.list;
  const d = db(), u = me();
  if (d && u) { try { const s = await d.doc(`data/users/${u}/cls`).get(); QL.list = s.exists ? clone(s.data().list || s.data().data?.list || []) : []; QL.remote = true; } catch (e) { QL.list = KH.ls.get('classes') || []; } }
  else QL.list = KH.ls.get('classes') || [];
  // nhận lớp tạo bằng khung cũ (roster/list) để không mất giáo án theo lớp
  if (QL.remote && isT()) { await QL.loadRoster(); for (const r of QL.ROSTER) if (!QL.list.some(c => c.id === r.id)) QL.list.push({id: r.id, name: r.name, level: 'basic', len: 45, note: '', cur: r.cur, due: r.due, msg: r.msg, at: Date.now()}); }
  return QL.list;
};
QL.clsSave = async () => {
  KH.ls.set('classes', QL.list); const d = db(), u = me();
  if (!(d && u && isT())) return;
  try { await d.doc(`data/users/${u}/cls`).set({list: QL.list}); } catch (e) {}
  try {
    const s = await d.collection('roster').get();
    const pub = c => JSON.stringify({name: c.name || '', cur: c.cur || '', due: c.due || '', msg: c.msg || ''});
    const have = new Map(s.docs.filter(x => x.id !== 'list').map(x => [x.id, pub(x.data())]));
    for (const c of QL.list) if (have.get(c.id) !== pub(c)) await d.doc(`roster/${c.id}`).set({...JSON.parse(pub(c)), at: Date.now()});
    for (const id of have.keys()) if (!QL.list.some(c => c.id === id)) await d.doc(`roster/${id}`).delete();
    QL.ROSTER = QL.list.map(c => ({id: c.id, name: c.name, cur: c.cur || '', due: c.due || '', msg: c.msg || ''}));
  } catch (e) { KH.toast('⚠ ' + (e?.code || '')); }
  syncCL(); KH.emit('roster', QL.ROSTER);
};
QL.clsNow = () => isT() ? (KH.CL?.cls || KH.ls.get('tcls') || '') : (QL.MYCLS.id || '');
QL.clsName = id => (QL.list || []).find(c => c.id === id)?.name || QL.ROSTER.find(c => c.id === id)?.name || '';
QL.curClass = () => (QL.list || []).find(c => c.id === QL.clsNow()) || null;
/* bản ghi của HS thuộc lớp đang xem? (như sameCls/inCls của mẫu; nhận cả "cls" chữ tự do của khung cũ) */
QL.inCls = (x, cls = QL.clsNow()) => {
  if (!cls) return true; const nm = QL.clsName(cls) || cls;
  if (x.cls) return x.cls === cls || norm(x.cls) === norm(nm);
  return !!x.cn && norm(x.cn) === norm(nm);
};
KH.myCls = () => QL.MYCLS;      // hoat-dong.js (k-vh11-a) đọc lớp của HS qua đây
QL.saveMyCls = c => {
  QL.MYCLS = {id: c.id || '', name: c.name || ''}; KH.ls.set('mycls', QL.MYCLS); KH.ls.set('cls', QL.MYCLS.id || QL.MYCLS.name);
  const d = db(), u = me(); if (d && u) d.doc(`data/users/${u}/mycls`).set({id: QL.MYCLS.id, name: QL.MYCLS.name, t: Date.now()}).catch(() => {});
  KH.emit('mycls', QL.MYCLS);
};
KH.on('db', async () => {
  await QL.loadRoster();
  const d = db(), u = me();
  if (!isT()) { try { const s = await d.doc(`data/users/${u}/mycls`).get(); if (s.exists) { const v = s.data(); const c = v.data || v; if ((c.id || c.name) && !QL.MYCLS.id && !QL.MYCLS.name) { QL.MYCLS = {id: c.id || '', name: c.name || ''}; KH.ls.set('mycls', QL.MYCLS); KH.emit('mycls', QL.MYCLS); } } } catch (e) {} }
  else await QL.clsLoad(true);
  syncCL(); KH.emit('roster', QL.ROSTER); KH.emit('side');
});
/* đồng bộ sang ô chọn lớp của Lớp học số (lop-hoc.js dùng KH.CL.roster) */
function syncCL() {
  const CL = KH.CL; if (!CL) return; const L = (QL.list && QL.list.length ? QL.list : QL.ROSTER).map(c => ({id: c.id, name: c.name}));
  if (JSON.stringify(CL.roster || []) === JSON.stringify(L)) return; CL.roster = L;
  const sel = $('#cc'); if (sel) { const v = CL.cls; sel.innerHTML = `<option value="">${esc(tx('Giáo án chung (mọi lớp)', 'Umumiy reja'))}</option>` + L.map(r => `<option value="${esc(r.id)}"${r.id === v ? ' selected' : ''}>${esc(r.name)}</option>`).join(''); }
}

/* ---------- hoạt động của bài (dùng KH.acts của k-vh11-a nếu có; không thì suy từ nhãn mục của sách) ---------- */
const GRP_RE = /guruh|jamoa|munozara|loyiha|bahs|nhóm|dự án|tranh luận|đóng vai/i;
QL.acts = u => {
  if (!u) return [];
  const H = KH.hd; if (H?.acts) { try { const L = H.acts(u); if (Array.isArray(L)) return L.map(a => ({k: a.k, items: a.items?.length ? a.items : [a.k], ty: (H.isGrp?.(a) ? 'group' : a.ty) || '', ty0: a.ty, title: (H.aTitle ? H.aTitle(a) : a.title) || '', text: a.text || '', n: a.n || +pgOf(a.k), raw: a})); } catch (e) {} }
  const bl = KH.B.blocks(u), out = []; let cur = null;
  for (const x of bl) {
    if (x.b.t === 'lab') { cur = {k: x.k, items: [], ty: GRP_RE.test(x.tx) ? 'group' : '', title: x.tx.replace(/\s+/g, ' ').trim(), text: '', n: x.n}; out.push(cur); continue; }
    if (/^(h1|h2|wt)$/.test(x.b.t)) { cur = null; continue; }
    if (cur && x.tx && (x.b.t === 'p' || x.b.t === 'q')) { cur.text += (cur.text ? '\n' : '') + x.tx; if (/^\s*\d+[.)]\s/.test(x.tx) || /\?\s*$/.test(x.tx)) cur.items.push(x.k); if (GRP_RE.test(x.tx)) cur.ty = cur.ty || 'group'; }
  }
  return out.filter(a => a.text).map(a => ({...a, items: a.items.length ? a.items : [a.k]}));
};
QL.blockText = (u, k) => { const b = u && KH.B.blockAt(u, k); return b ? KH.B.readable(b) : ''; };
QL.unitOfK = k => KH.B.unitOfPage(+pgOf(k));
QL.AW = () => KH.R?.AW || KH.ls.get('aw') || {};

/* ---------- báo cáo học tập của một bài (như unitReport của mẫu) ---------- */
QL.report = u => {
  const R = KH.R, AW = QL.AW(); const ms = KH.unitMarks ? KH.unitMarks(u) : [];
  const acts = QL.acts(u); const full = a => { if (KH.hd?.done && a.raw) { const d = KH.hd.done(a.raw); return d === true || (typeof d === 'number' && d > 0 && d === a.items.length); } return a.items.some(k => AW[k]?.text); }; const done = acts.filter(full).length;
  const aw = Object.values(AW).filter(v => v && v.u === u.id && v.text).length;
  return {read: !!R?.PROG?.[u.id]?.read, acts: [done, acts.length], aw, marks: {y: ms.filter(m => m.c === 'y').length, g: ms.filter(m => m.c === 'g').length, r: ms.filter(m => m.c === 'r').length}, paths: Object.keys(R?.PROG?.[u.id]?.p || {}).length, notes: ms.filter(m => m.note).length, jr: (R?.JR || []).filter(j => j.u === u.id).length};
};
QL.repLine = r => `${r.read ? tx('✓ Đã đọc hết bài', '✓ Oʻqildi') : tx('○ Chưa đánh dấu đọc xong', '○ Oʻqilmagan')} · ${tx('Hoạt động', 'Topshiriqlar')} ${r.acts?.[0] || 0}/${r.acts?.[1] || 0} · 🟡${r.marks?.y || 0} 🟢${r.marks?.g || 0} 🔴${r.marks?.r || 0} · ✦ ${r.paths || 0} ${tx('con đường cảm thụ', 'idrok yoʻli')}${r.jr ? ` · 📓 ${r.jr}` : ''}`;

/* ---------- thông báo bài được giao (HS) ---------- */
QL.assignHTML = (u, forT) => {
  const r = QL.ROSTER.find(x => x.id === QL.MYCLS.id); if (!r?.cur) return '';
  const au = KH.B.unitById[r.cur]; if (!au) return '';
  const late = r.due && Date.now() > r.due;
  return `<div class="ql-assign${late ? ' late' : ''}">📌 <span><b>${tx('Lớp', 'Guruh')} ${esc(r.name)} ${tx('đang học', 'oʻqimoqda')}:</b> ${esc(KH.uTitle(au))}${r.due ? ` · ${tx('hạn nộp', 'muddat')} ${fD(r.due)}${late ? ' ⏰' : ''}` : ''}${r.msg ? `<br><small>${esc(r.msg)}</small>` : ''}</span>${u?.id !== au.id ? `<button class="btn" data-ql="goassign" data-u="${au.id}">${tx('Mở bài', 'Ochish')}</button>` : `<small>✓ ${tx('Em đang ở bài này', 'Shu dars')}</small>`}</div>`;
};

/* ================= GIÁO VIÊN: hộp thoại Quản lý lớp, Giao bài ================= */
QL.classesDialog = async () => {
  if (!isT()) return; await QL.clsLoad();
  const body = KH.dialog('⚙ ' + tx('Quản lý lớp', 'Guruhlar'), `<p class="hint">${tx('Tên lớp được công khai cho học sinh chọn khi gửi câu hỏi và nộp bài. Trình độ, thời lượng và ghi chú về lớp chỉ mình bạn thấy (AI dùng khi soạn phương án).', 'Guruh nomi oʻquvchilarga koʻrinadi; izoh faqat sizga.')}</p><div id="clList"></div><div class="row"><input type="text" id="clNew" placeholder="${tx('Tên lớp, ví dụ 11A1', '11-A')}" style="flex:1;min-width:140px"><button class="btn" id="clAdd">＋ ${tx('Thêm lớp', 'Qoʻshish')}</button></div>${db() ? '' : `<p class="hint">⚠ ${tx('Chưa kết nối cơ sở dữ liệu: danh sách chỉ lưu trên máy này.', 'Maʼlumotlar bazasi yoʻq.')}</p>`}`);
  const T = {};
  const draw = () => { body.querySelector('#clList').innerHTML = QL.list.map((c, i) => `<div class="ql-row"><input type="text" data-ce="name" data-i="${i}" value="${esc(c.name)}" aria-label="${tx('Tên lớp', 'Nomi')}"><select data-ce="level" data-i="${i}"><option value="basic"${c.level !== 'adv' ? ' selected' : ''}>${tx('Cơ bản', 'Asosiy')}</option><option value="adv"${c.level === 'adv' ? ' selected' : ''}>${tx('Nâng cao', 'Chuqur')}</option></select><select data-ce="len" data-i="${i}">${[45, 80, 90].map(n => `<option value="${n}"${+(c.len || 45) === n ? ' selected' : ''}>${n}′</option>`).join('')}</select><input type="text" data-ce="note" data-i="${i}" value="${esc(c.note || '')}" placeholder="${tx('Ghi chú về lớp: sĩ số, điểm mạnh, khó khăn…', 'Izoh')}"><button class="ib" data-ce="del" data-i="${i}" title="${tx('Xoá lớp', 'Oʻchirish')}">🗑</button></div>`).join('') || `<p class="empty">${tx('Chưa có lớp nào.', '—')}</p>`; };
  draw();
  const add = () => { const inp = body.querySelector('#clNew'), n = inp.value.trim(); if (!n) { inp.focus(); return; } QL.list.push({id: 'c' + gen(), name: n.slice(0, 40), level: 'basic', len: 45, note: '', at: Date.now()}); inp.value = ''; draw(); QL.clsSave(); };
  body.querySelector('#clAdd').onclick = add; body.querySelector('#clNew').onkeydown = e => { if (e.key === 'Enter') add(); };
  body.oninput = body.onchange = e => { const f = e.target.dataset.ce, i = +e.target.dataset.i; if (!f || f === 'del' || !QL.list[i]) return; QL.list[i][f] = f === 'len' ? +e.target.value : e.target.value; clearTimeout(T.h); T.h = setTimeout(() => QL.clsSave(), 700); };
  body.onclick = async e => { const b = e.target.closest('[data-ce="del"]'); if (!b) return; const c = QL.list[+b.dataset.i]; if (!await QL.hoi(tx(`Xoá lớp ${c.name}? Giáo án riêng của lớp vẫn được giữ lại.`, `${c.name} oʻchirilsinmi?`), {ok: tx('Xoá', 'Oʻchirish')})) return; QL.list.splice(+b.dataset.i, 1); if (KH.CL?.cls === c.id) { KH.CL.cls = ''; KH.ls.set('tcls', ''); } draw(); QL.clsSave(); };
  $('#dlg').addEventListener('close', () => { if (KH.view.k === 'cls') KH.render(); }, {once: true});
};
QL.assignDialog = async (u = KH.CL?.u || KH.R?.u) => {
  if (!isT() || !u) return; await QL.clsLoad(); const c = QL.curClass();
  if (!c) { KH.dialog('📌 ' + tx('Giao bài cho lớp', 'Guruhga berish'), `<p class="hint">${tx('Chọn một lớp ở ô “lớp” (hoặc tạo lớp trong ⚙ Quản lý lớp) rồi giao bài cho lớp đó.', 'Avval guruhni tanlang.')}</p><button class="btn" data-ql="mgr">⚙ ${tx('Quản lý lớp', 'Guruhlar')}</button>`); return; }
  const body = KH.dialog(`📌 ${tx('Giao bài cho lớp', 'Guruhga berish')} ${c.name}`, `<p class="hint">${tx('Học sinh lớp này sẽ thấy thông báo ở tab 📤 Gửi GV (bài đang học, hạn nộp, lời dặn) với nút mở thẳng bài. Mỗi lớp có thể đang học một bài khác nhau.', 'Oʻquvchilar xabarni koʻradi.')}</p><p><b>${esc(KH.uTitle(u))}</b></p><label class="hint">${tx('Hạn nộp (không bắt buộc)', 'Muddat')}</label><input type="date" id="asDue" value="${c.cur === u.id && c.due ? new Date(c.due).toISOString().slice(0, 10) : ''}"><label class="hint">${tx('Lời dặn (không bắt buộc)', 'Izoh')}</label><input type="text" id="asMsg" maxlength="160" value="${esc(c.cur === u.id ? c.msg || '' : '')}" placeholder="${tx('Ví dụ: đọc trang 9–15 và trả lời câu hỏi thảo luận trước tiết học', '')}"><div class="row"><button class="btn" id="asOk">📌 ${tx('Giao bài', 'Berish')}</button>${c.cur ? `<button class="btn ghost" id="asClr">${tx('Bỏ giao bài', 'Bekor qilish')}</button>` : ''}</div>`);
  const done = async () => { await QL.clsSave(); $('#dlg').close(); KH.toast('✓ ' + c.name); if (KH.view.k === 'cls') KH.render(); };
  body.querySelector('#asOk').onclick = () => { const d = body.querySelector('#asDue').value; c.cur = u.id; c.due = d ? new Date(d + 'T23:59').getTime() : ''; c.msg = body.querySelector('#asMsg').value.trim(); done(); };
  const clr = body.querySelector('#asClr'); if (clr) clr.onclick = () => { c.cur = ''; c.due = ''; c.msg = ''; done(); };
};

/* ================= GIÁO VIÊN: các tab Hộp câu hỏi · Bài nộp · Bức tường lớp · Bảng nhóm ================= */
const IN = QL.IN = {Q: null, SUB: null, FAQ: {}, ANS: {}, WALL: null, WCFG: null, err: ''};
QL.loadInbox = async () => {
  const d = db(); if (!d) { IN.Q = []; IN.SUB = []; IN.err = 'nodb'; return; }
  const get = c => d.collection(c).get().then(s => s.docs.map(x => ({id: x.id, ...clone(x.data())}))).catch(e => { IN.err = e?.code || 'err'; return []; });
  IN.err = '';
  const [qa, an, sb, fq, ans] = await Promise.all(['qa', 'anon', 'sub', 'faq', 'ans'].map(get));
  IN.FAQ = Object.fromEntries(fq.map(x => [x.id, x])); IN.ANS = Object.fromEntries(ans.map(x => [x.id, x.items || {}]));
  const Q = [];
  qa.forEach(x => (x.items || []).forEach(it => { if (it.anon) return; /* khung cũ: không đưa câu "ẩn danh" cũ ra kèm uid */ Q.push({src: 'qa', sid: x.id, name: it.name || x.name, cls: x.cls || it.cls, cn: x.cn, ...it}); }));
  qa.forEach(x => (x.items || []).filter(it => it.anon).forEach(it => Q.push({src: 'qa', sid: x.id, name: '', anonOld: 1, cls: it.cls || x.cls, cn: x.cn, ...it})));
  an.forEach(x => Q.push({src: 'anon', ...x}));
  IN.Q = Q.sort((a, b) => (b.t || 0) - (a.t || 0)); IN.SUB = sb;
};
const qref = r => r.src === 'anon' ? r.id : r.sid + '/' + r.id;
/* đưa câu hỏi / bài làm vào giáo án (slide "Từ các em") — lop-hoc.js đọc CL.v.sq / CL.v.sw */
QL.toSlide = async (kind, item) => {
  const CL = KH.CL; if (!CL?.v) { KH.toast(tx('Mở Lớp học số để đưa vào slide.', 'Raqamli sinfni oching.')); return false; }
  const L = CL.v[kind] = CL.v[kind] || []; const i = L.findIndex(x => x.ref === item.ref);
  if (i >= 0) L.splice(i, 1); else L.push(item);
  if (typeof CL.savePlan === 'function') await CL.savePlan(); else { KH.emit('ql-slide', {kind, item}); KH.toast(i >= 0 ? tx('Đã bỏ khỏi slide', 'Olib tashlandi') : tx('✓ Đã thêm vào slide “Từ các em” · nhớ 💾 Lưu giáo án', '✓ Slaydga qoʻshildi')); }
  return i < 0;
};
const inSlide = (kind, ref) => (KH.CL?.v?.[kind] || []).some(x => x.ref === ref);
const unitNow = () => KH.CL?.u || KH.R?.u || KH.B.units[0];
const head = (u, what) => `<p class="hint">${what} · <b>${esc(KH.uTitle(u))}</b>${QL.clsNow() ? ` · ${tx('lớp', 'guruh')} <b>${esc(QL.clsName(QL.clsNow()) || QL.clsNow())}</b>` : ` · ${tx('mọi lớp', 'barcha guruhlar')}`}</p>`;
const errHTML = () => IN.err === 'nodb' ? `<p class="hint">⚠ ${tx('Cần mở trên claude.ai (đã đăng nhập, quyền chỉnh sửa) để đọc dữ liệu của lớp.', 'claude.ai kerak.')}</p>` : IN.err ? `<p class="hint">⚠ ${esc(IN.err)}</p>` : '';
const SUBS = {};
function unsub() { for (const k in SUBS) { try { SUBS[k](); } catch (e) {} delete SUBS[k]; } }

QL.tab = async (el, k) => {
  unsub(); el.innerHTML = `<p class="hint">${esc(KH.t('wait'))}</p>`;
  if (k === 'qa' || k === 'sub') { if (!IN.Q) await QL.loadInbox(); }
  if (!el.isConnected) return;
  ({qa: qaPane, sub: subPane, wall: wallPane, grp: grpPane}[k] || qaPane)(el);
};
function qaPane(el) {
  const u = unitNow(); const rows = (IN.Q || []).filter(r => r.u === u.id && QL.inCls(r));
  const faqU = Object.entries(IN.FAQ).filter(([, f]) => f.u === u.id && QL.inCls(f));
  let h = head(u, '❓ ' + tx('Câu hỏi học sinh gửi từ Giáo trình số', 'Oʻquvchilar savollari')) + `<p class="hint">📮 ${tx('Câu ẩn danh không kèm tên; câu trả lời được công bố chung cho cả lớp. ✉ Câu kèm tên: trả lời riêng, hoặc 📌 ghim vào hỏi–đáp chung (ẩn tên).', 'Anonim savolga javob butun sinfga koʻrinadi.')}</p>
    <div class="ql-tools"><button class="ib" data-ql="reload">↻ ${tx('Tải lại', 'Yangilash')}</button>${rows.length > 1 ? `<button class="ib" data-ql="group">✦ ${tx('AI gom nhóm câu hỏi', 'AI guruhlash')}</button>` : ''}<span class="hint">${rows.length} ${tx('câu', 'ta')}</span></div><div id="qlGrp"></div>` + errHTML();
  h += rows.map(r => { const ref = qref(r); const ans = r.src === 'anon' ? IN.FAQ[r.id]?.a : IN.ANS[r.sid]?.[r.id]?.a; const pin = r.src === 'qa' && IN.FAQ['q_' + r.sid + '_' + r.id];
    return `<div class="ql-q"><small>${r.src === 'anon' || r.anonOld ? '📮 ' + tx('Ẩn danh', 'Anonim') : '✉ ' + esc(r.name || '—')}${r.cn || r.cls ? ' · ' + esc(r.cn || QL.clsName(r.cls) || r.cls) : ''} · ${fD(r.t)}${r.k ? ` · ${KH.t('pg')} ${pgOf(r.k)}` : ''}</small>${r.quote ? `<q>${esc(snip(r.quote, 160))}</q>` : ''}<div>${esc(r.q)}</div>${ans ? `<div class="ql-ans" data-l="${r.src === 'anon' ? tx('Đã trả lời chung', 'Umumiy javob') : tx('Đã trả lời riêng', 'Javob berildi')}">${esc(ans)}</div>` : ''}${pin ? `<div class="ql-ans" data-l="📌 ${tx('Đã ghim hỏi–đáp chung', 'FAQ')}">${esc(pin.a)}</div>` : ''}
      <div class="ql-tools"><button class="ib${inSlide('sq', ref) ? ' on' : ''}" data-ql="tosq" data-ref="${esc(ref)}">${inSlide('sq', ref) ? '✓ ' + tx('Đã ở slide', 'Slaydda') : '＋ ' + tx('Đưa vào slide', 'Slaydga')}</button><button class="ib" data-ql="reply" data-ref="${esc(ref)}">↩ ${tx('Trả lời', 'Javob')}</button>${r.src === 'anon' ? `<button class="ib" data-ql="anondel" data-ref="${esc(ref)}" title="${tx('Xoá câu hỏi không phù hợp', 'Oʻchirish')}">🗑</button>` : ''}</div></div>`; }).join('') || `<div class="empty">${tx('Chưa có câu hỏi cho bài này.', 'Savol yoʻq.')}</div>`;
  if (faqU.length) h += `<h4 class="sh">📌 ${tx('Hỏi–đáp chung của bài (HS thấy ở tab 📤)', 'Umumiy savol-javob')}</h4>` + faqU.map(([id, f]) => `<div class="ql-q"><div>${esc(f.q)}</div><div class="ql-ans" data-l="${tx('Giáo viên', 'Oʻqituvchi')}">${esc(f.a)}</div><div class="ql-tools"><button class="ib" data-ql="faqdel" data-id="${esc(id)}">✕ ${tx('Bỏ ghim', 'Olib tashlash')}</button></div></div>`).join('');
  el.innerHTML = h;
}
function subRows(u) {
  return (IN.SUB || []).map(s => {
    const x = s.units?.[u.id]; const legacy = (s.items || []).filter(it => it.u === u.id);
    if (!x && !legacy.length) return null;
    return {sid: s.id, name: s.name || '', cls: s.cls || '', cn: s.cn || '', x: x || {at: Math.max(...legacy.map(i => i.t || 0)), items: [], note: '', rep: null}, legacy};
  }).filter(Boolean).filter(QL.inCls).sort((a, b) => (b.x.at || 0) - (a.x.at || 0));
}
function subPane(el) {
  const u = unitNow(); const rows = subRows(u);
  let h = head(u, '📝 ' + tx('Bài làm và báo cáo học tập học sinh đã nộp', 'Topshirilgan ishlar')) + `<div class="ql-tools"><button class="ib" data-ql="reload">↻ ${tx('Tải lại', 'Yangilash')}</button>${rows.length ? `<button class="ib" data-ql="subai">✦ ${tx('AI gợi ý ý chính của cả lớp', 'AI asosiy gʻoyalar')}</button>` : ''}<span class="hint">${rows.length} ${tx('học sinh', 'oʻquvchi')}</span></div><div id="qlSubAi"></div>` + errHTML();
  h += rows.map(s => { const x = s.x; const fb = IN.ANS[s.sid]?.['sub:' + u.id];
    const items = [...(x.items || []).map((it, m) => ({...it, ref: s.sid + '/' + u.id + '/' + m})), ...s.legacy.map(it => ({title: it.title, text: it.text, ref: s.sid + '/old/' + it.id}))];
    return `<details class="ql-q"><summary><b>${esc(s.name || '—')}</b>${s.cn || s.cls ? ' · ' + esc(s.cn || QL.clsName(s.cls) || s.cls) : ''} <small>${fDT(x.at)} · ${items.length} ${tx('bài', 'ish')}${fb ? ' · ✓ ' + tx('đã nhận xét', 'fikr berildi') : ''}</small></summary>
      ${x.rep ? `<div class="ql-rep">📊 ${QL.repLine(x.rep)}</div>` : ''}${x.note ? `<div class="ql-ans" data-l="${tx('Lời nhắn của học sinh', 'Izoh')}">${esc(x.note)}</div>` : ''}
      ${items.map(it => `<div class="ql-q"><q>${esc(snip((it.title || '') + (it.q ? ' — ' + it.q : ''), 180))}</q><div style="white-space:pre-wrap">${esc(it.text || '')}</div><div class="ql-tools">${inSlide('sw', it.ref) ? `<button class="ib on" data-ql="tosw" data-ref="${esc(it.ref)}">✓ ${tx('Đã ở slide – bỏ ra', 'Slaydda')}</button>` : `<button class="ib" data-ql="tosw" data-ref="${esc(it.ref)}" data-mode="anon">＋ ${tx('Đưa vào slide (ẩn tên)', 'Slaydga (anonim)')}</button><button class="ib" data-ql="tosw" data-ref="${esc(it.ref)}" data-mode="name">＋ ${tx('Đưa vào slide (kèm tên)', 'Slaydga (ism bilan)')}</button>`}</div></div>`).join('')}
      <label class="hint">${tx('Nhận xét gửi học sinh', 'Oʻquvchiga fikr')}</label><textarea data-qlfb="${esc(s.sid)}" style="min-height:60px">${esc(fb?.a || '')}</textarea>
      <div class="ql-tools"><button class="btn" data-ql="fb" data-sid="${esc(s.sid)}">${tx('Gửi nhận xét', 'Yuborish')}</button><button class="ib" data-ql="fbai" data-sid="${esc(s.sid)}">✦ ${tx('AI gợi ý ý chính để nhận xét', 'AI taklif')}</button></div><div data-qlfbo="${esc(s.sid)}"></div></details>`; }).join('') || `<div class="empty">${tx('Chưa có bài nộp cho bài này.', 'Ish yoʻq.')}</div>`;
  el.innerHTML = h;
}
function replyDialog(ref) {
  const r = (IN.Q || []).find(x => qref(x) === ref); if (!r) return; const anon = r.src === 'anon';
  const cur = anon ? IN.FAQ[r.id]?.a : (IN.ANS[r.sid]?.[r.id]?.a || '');
  const body = KH.dialog('↩ ' + tx('Trả lời học sinh', 'Javob'), `<blockquote class="src">${r.quote ? esc(r.quote) + '\n\n' : ''}${esc(r.q)}</blockquote><p class="hint">${anon ? tx('Câu hỏi ẩn danh: câu trả lời được công bố chung cho cả lớp trong tab “📤 Gửi GV” của bài này.', 'Javob butun sinfga koʻrinadi.') : tx('Câu trả lời chỉ học sinh này thấy.', 'Javobni faqat shu oʻquvchi koʻradi.')}</p><textarea id="rta">${esc(cur || '')}</textarea>${anon ? '' : `<label class="hint" style="display:block;margin:6px 0"><input type="checkbox" id="rPin"> 📌 ${tx('Đồng thời ghim vào hỏi–đáp chung của lớp (ẩn tên học sinh)', 'Umumiy savol-javobga ham (ismsiz)')}</label>`}<div class="row"><button class="btn" id="rOk">${tx('Gửi trả lời', 'Javob yuborish')}</button><button class="btn ghost" id="rAi">✦ ${tx('AI gợi ý ý chính để trả lời', 'AI taklif')}</button></div><div id="rOut"></div>`);
  body.querySelector('#rOk').onclick = async () => {
    const a = body.querySelector('#rta').value.trim(); if (!a) return; const d = db(); if (!d) { KH.toast('⚠'); return; }
    try {
      if (anon) { const f = {q: r.q, quote: r.quote || '', u: r.u, cls: r.cls || '', cn: r.cn || '', a, t: Date.now()}; await d.doc(`faq/${r.id}`).set(f); IN.FAQ[r.id] = f; }
      else {
        const s = await d.doc(`ans/${r.sid}`).get(); const items = Object.assign({}, s.exists ? clone(s.data().items || {}) : {}, {[r.id]: {a, t: Date.now()}}); await d.doc(`ans/${r.sid}`).set({items}); IN.ANS[r.sid] = items;
        if (body.querySelector('#rPin')?.checked) { const id = 'q_' + r.sid + '_' + r.id, f = {q: r.q, quote: r.quote || '', u: r.u, cls: r.cls || '', cn: r.cn || '', a, t: Date.now(), from: 'qa'}; await d.doc(`faq/${id}`).set(f); IN.FAQ[id] = f; }
      }
      KH.toast('✓'); $('#dlg').close(); rerender();
    } catch (e) { KH.toast('⚠ ' + (e?.code || '')); }
  };
  body.querySelector('#rAi').onclick = () => { const o = document.createElement('div'); o.className = 'msg ai'; o.dataset.l = 'AI'; body.querySelector('#rOut').replaceChildren(o); const u = KH.B.unitById[r.u] || unitNow();
    KH.ai?.ask(`You help a literature TEACHER answer a student's question about the textbook unit below. Give 3–4 key points the teacher could use (facts, context, which lines to point the student to, quoting the original verbatim), and one question to send back to the student. Do not write a finished answer. Reply in ${KH.lang === 'uz' ? 'Uzbek (Latin script)' : 'Vietnamese'}.\n\nQUESTION: ${r.q}\nPASSAGE: ${r.quote || ''}\n\nUNIT:\n${KH.B.unitText(u, 9000)}`, o); };
}
async function aiGroupQs() {
  const out = $('#qlGrp'); if (!out) return; const u = unitNow(); const rows = (IN.Q || []).filter(r => r.u === u.id && QL.inCls(r));
  const S = KH.cap.sample; if (!S) { out.textContent = KH.t('noai'); return; } out.innerHTML = `<p class="hint">${esc(KH.t('wait'))}</p>`;
  try {
    const g = await S.json(`Students sent these questions about a literature lesson (some anonymous). Group them into 2–5 themes. For each theme write one clear representative question in ${KH.lang === 'uz' ? 'Uzbek (Latin script)' : 'Vietnamese'} that the teacher can put on a slide (keep students' wording where possible, never names), and count how many questions belong to it. Return a JSON array: [{"theme": "...", "q": "...", "n": number}].\n\n${rows.map((r, i) => `${i + 1}. ${r.q}${r.quote ? ' [about: ' + r.quote.slice(0, 80) + ']' : ''}`).join('\n')}`, {modelTier: 'quick'});
    const L = Array.isArray(g) ? g : [];
    out.innerHTML = L.length ? L.map(x => `<div class="ql-q"><small>✦ ${esc(x.theme)} · ${+x.n || 1} ${tx('câu', 'ta')}</small><div>${esc(x.q)}</div><button class="ib" data-ql="tosqtext" data-text="${esc(x.q)}">＋ ${tx('Đưa vào slide', 'Slaydga')}</button></div>`).join('') + `<p class="hint">✦ AI</p>` : `<p class="hint">—</p>`;
  } catch (e) { out.textContent = '⚠ ' + (e?.code || ''); }
}
function subAI(sid) {
  const u = unitNow(); const rows = subRows(u).filter(s => !sid || s.sid === sid); if (!rows.length) return;
  const out = sid ? $(`[data-qlfbo="${CSS.escape(sid)}"]`) : $('#qlSubAi'); if (!out) return;
  const o = document.createElement('div'); o.className = 'msg ai'; o.dataset.l = 'AI'; out.replaceChildren(o);
  const txt = rows.map((s, i) => `--- ${sid ? 'STUDENT' : 'STUDENT ' + (i + 1)} ---\n${(s.x.items || []).map(it => `[${it.title || ''}${it.q ? ' — ' + it.q : ''}]\n${it.text}`).join('\n')}${s.legacy.map(it => `\n[${it.title}]\n${it.text}`).join('')}${s.x.note ? '\nNOTE: ' + s.x.note : ''}`).join('\n\n').slice(0, 12000);
  const task = sid ? 'Draft short formative feedback the teacher can edit and send to this student: 2 strengths (quote the student), 2 concrete next steps tied to the source text. No score, do not rewrite their work.' : 'Summarise the key ideas across the class: 3–5 main ideas students share (quote short phrases, no names), 2 common misunderstandings or gaps worth addressing in the next lesson, and 2 answers worth discussing in class (describe them, no names).';
  KH.ai?.ask(`You assist a literature TEACHER (not the students). ${task} Reply in ${KH.lang === 'uz' ? 'Uzbek (Latin script)' : 'Vietnamese'}, under 200 words.\n\nSTUDENT WORK:\n${txt}\n\nUNIT (for grounding):\n${KH.B.unitText(u, 5000)}`, o).then(t => { if (sid && t) { const ta = $(`[data-qlfb="${CSS.escape(sid)}"]`); if (ta && !ta.value.trim()) ta.value = t; } });
}

/* ---------- Bức tường lớp: GV xem theo hoạt động, ẩn / duyệt ---------- */
QL.loadWall = async () => {
  const d = db(); if (!d) { IN.WALL = []; IN.WCFG = {an: {}, ok: {}, duyet: false}; return; }
  try { const s = await d.collection('wall').get(); IN.WALL = s.docs.map(x => ({sid: x.id, ...clone(x.data())})); } catch (e) { IN.WALL = []; IN.err = e?.code || 'err'; }
  try { const c = await d.doc('cfg/wall').get(); IN.WCFG = Object.assign({an: {}, ok: {}, duyet: false}, c.exists ? clone(c.data()) : {}); } catch (e) { IN.WCFG = {an: {}, ok: {}, duyet: false}; }
};
QL.wallShown = (sid, k, cfg = IN.WCFG) => { const key = sid + '|' + k; if (!cfg) return true; if (cfg.an?.[key]) return false; return !cfg.duyet || !!cfg.ok?.[key]; };
const saveWcfg = async () => { try { await db().doc('cfg/wall').set(IN.WCFG); } catch (e) { KH.toast('⚠ ' + (e?.code || '')); } };
function wallEntries(u, keys) {
  const kk = keys ? new Set(keys) : null; const rows = [];
  for (const d of (IN.WALL || []).filter(x => x.sid === me() || QL.inCls(x))) for (const [k, v] of Object.entries(d.items || {})) {
    if (!v?.text) continue; if (kk ? !kk.has(k) : !(v.u === u.id || (!v.u && QL.unitOfK(k)?.id === u.id))) continue;
    rows.push({sid: d.sid, k, name: d.name || '—', text: v.text, t: v.t, me: d.sid === me()});
  }
  return rows.sort((a, b) => (+pgOf(a.k) - +pgOf(b.k)) || (a.t || 0) - (b.t || 0));
}
function wallPaneHTML(u, rows, gv) {
  const acts = QL.acts(u); const byK = {}; rows.forEach(r => (byK[r.k] = byK[r.k] || []).push(r));
  const actOfK = k => acts.find(a => a.items.includes(k) || a.k === k);
  return Object.entries(byK).map(([k, L]) => { const a = actOfK(k);
    return `<h4 class="sh">${a ? esc(snip(a.title, 60)) + ' · ' : ''}${KH.t('pg')} ${pgOf(k)}</h4><blockquote class="src">${esc(snip(QL.blockText(u, k) || a?.text || '', 240))}</blockquote>` + L.map(r => { const key = r.sid + '|' + r.k, hid = IN.WCFG?.an?.[key], pend = IN.WCFG?.duyet && !IN.WCFG?.ok?.[key];
      return `<div class="ql-q${hid ? ' hid' : ''}${gv && pend && !hid ? ' pend' : ''}"><small><b>${esc(r.name)}</b>${r.me ? ' (' + esc(KH.t('you')) + ')' : ''} · ${fDT(r.t)}${gv && hid ? ' · 🙈 ' + tx('đang ẩn', 'yashirin') : gv && pend ? ' · ⏳ ' + tx('chờ duyệt', 'kutmoqda') : ''}</small><div style="white-space:pre-wrap">${esc(r.text)}</div>${gv ? `<div class="ql-tools">${IN.WCFG?.duyet && !hid ? `<button class="ib${pend ? '' : ' on'}" data-ql="wok" data-key="${esc(key)}">${pend ? '✓ ' + tx('Duyệt', 'Tasdiqlash') : '✓ ' + tx('Đã duyệt', 'Tasdiqlangan')}</button>` : ''}<button class="ib" data-ql="whide" data-key="${esc(key)}">${hid ? '👁 ' + tx('Hiện lại', 'Koʻrsatish') : '🙈 ' + tx('Ẩn khỏi tường', 'Yashirish')}</button><button class="ib${inSlide('sw', 'wall:' + key) ? ' on' : ''}" data-ql="wslide" data-key="${esc(key)}">＋ ${tx('Đưa vào slide (ẩn tên)', 'Slaydga')}</button></div>` : ''}</div>`; }).join(''); }).join('');
}
async function wallPane(el) {
  const u = unitNow(); await QL.loadWall(); if (!el.isConnected) return;
  const rows = wallEntries(u);
  el.innerHTML = head(u, '👥 ' + tx('Bức tường lớp', 'Sinf devori')) + `<p class="hint">${tx('Những câu trả lời học sinh bấm “👥 Chia sẻ với lớp”. Bạn có thể ẩn bài không phù hợp, hoặc bật chế độ duyệt trước khi các bạn trong lớp nhìn thấy.', 'Oʻquvchilar ulashgan javoblar.')}</p>
    <div class="ql-tools"><button class="ib" data-ql="reload">↻ ${tx('Tải lại', 'Yangilash')}</button><label class="hint"><input type="checkbox" data-ql="wduyet"${IN.WCFG?.duyet ? ' checked' : ''}> ${tx('Duyệt trước khi hiện cho lớp', 'Avval tasdiqlash')}</label><span class="hint">${rows.length} ${tx('bài chia sẻ', 'ta')}</span></div>` + errHTML() + (wallPaneHTML(u, rows, true) || `<div class="empty">${tx('Chưa có bài chia sẻ nào cho bài này.', 'Hali yoʻq.')}</div>`);
}
/* Bức tường lớp cho HS (và GV) — mở từ hoạt động: KH.QL.openWall(u, keys?) ; khoá đến khi em tự chia sẻ một câu trả lời */
QL.openWall = async (u = KH.R?.u, keys = null, title = '') => {
  if (!u) return; const AW = QL.AW(); const mine = isT() || Object.entries(AW).some(([k, v]) => v?.sh && v?.text && (keys ? keys.includes(k) : v.u === u.id));
  const body = KH.dialog(`👥 ${tx('Bức tường lớp', 'Sinf devori')} · ${title || KH.uTitle(u)}`, `<div id="qlWall" class="hint">${mine ? esc(KH.t('wait')) : tx('Em hãy trả lời ít nhất một câu hỏi trong bài và bấm “👥 Chia sẻ với lớp”, rồi quay lại đây để xem các bạn nghĩ gì.', 'Avval javob berib ulashing.')}</div>`);
  if (!mine) return; if (!db()) { body.querySelector('#qlWall').textContent = tx('Cần kết nối cơ sở dữ liệu lớp.', 'Baza kerak.'); return; }
  await QL.loadWall(); const rows = wallEntries(u, keys).filter(r => r.me || isT() || QL.wallShown(r.sid, r.k));
  const box = body.querySelector('#qlWall'); if (box) box.outerHTML = wallPaneHTML(u, rows, false) || `<p class="empty">${tx('Chưa có bạn nào chia sẻ.', 'Hali hech kim ulashmagan.')}</p>`;
};

/* ---------- Bảng nhóm: GV xem mọi nhóm của lớp + Bảng điều phối nhóm (cfg/gx_*) ---------- */
QL.grpDoc = (uid, k, g, c = QL.clsNow()) => `grp/${uid}_${String(k).replace(':', '-')}_${g}${c ? '@' + c : ''}`;
QL.gxDoc = (uid, k, c = QL.clsNow()) => `cfg/gx_${uid}_${String(k).replace(':', '-')}${c ? '@' + c : ''}`;
const DEF_CRIT = () => [tx('Lập luận có căn cứ', 'Fikrning asoslangani'), tx('Dẫn chứng chính xác từ văn bản', 'Dalillarning aniqligi'), tx('Chất lượng trình bày', 'Taqdimot sifati'), tx('Nội dung', 'Mazmuni'), tx('Tham gia của các thành viên', 'Jamoaviy ishtirok')];
const ROLE_PRE = () => [tx('Phe ủng hộ', 'Tarafdorlar'), tx('Phe phản biện', 'Raqiblar'), tx('Ban giám khảo', 'Hakamlar'), tx('Thư ký – tổng hợp', 'Kotib'), tx('Trình bày sản phẩm', 'Taqdimotchi')];
const GX = QL.GX = {};
QL.loadGx = async (uid, k, c) => { const id = QL.gxDoc(uid, k, c); const def = {n: 4, roles: {}, fb: {}, crit: DEF_CRIT()}; const d = db(); if (!d) return GX[id] = GX[id] || def; try { const s = await d.doc(id).get(); GX[id] = s.exists ? Object.assign(def, clone(s.data())) : (GX[id] || def); } catch (e) { GX[id] = GX[id] || def; } return GX[id]; };
let GRSEL = null;
async function grpPane(el) {
  const u = unitNow(); const d = db();
  let docs = []; if (d) { try { const s = await d.collection('grp').get(); docs = s.docs.map(x => ({id: x.id, ...clone(x.data())})).filter(x => x.id.startsWith(u.id + '_')); } catch (e) {} }
  if (!el.isConnected) return;
  const acts = QL.acts(u).filter(a => a.ty === 'group' || a.ty === 'grp' || a.ty === 'proj');
  for (const x of docs) { const m = x.id.slice(u.id.length + 1).match(/^(\d+)-(\d+)_\d+/); if (m) { const k = m[1] + ':' + m[2]; if (!acts.some(a => a.k === k)) acts.push({k, items: [k], ty: 'group', title: QL.blockText(u, k) || k, text: QL.blockText(u, k), n: +m[1]}); } }
  if (!acts.some(a => a.k === GRSEL)) GRSEL = acts[0]?.k || null;
  let h = head(u, '🧩 ' + tx('Bảng nhóm · Bảng điều phối nhóm', 'Guruh taxtalari')) + `<p class="hint">${tx('Chọn một hoạt động nhóm: chia số nhóm, giao vai/phe, tiêu chí đánh giá; xem bảng chung của từng nhóm theo thời gian thực và nhận xét từng nhóm. Học sinh thấy vai, tiêu chí và nhận xét ngay trong hoạt động.', 'Faoliyatni tanlang.')}</p>`;
  h += acts.length ? `<div class="ql-acts">${acts.map(a => `<button class="ib" data-ql="grsel" data-k="${esc(a.k)}" aria-pressed="${a.k === GRSEL}">👥 ${esc(snip(a.title, 40))} · ${KH.t('pg')} ${a.n || pgOf(a.k)}</button>`).join('')}</div><div id="qlGr"></div>` : `<div class="empty">${tx('Bài này chưa có hoạt động nhóm nào (hoặc chưa nhóm nào viết bảng).', 'Guruh faoliyati yoʻq.')}</div>`;
  el.innerHTML = h; if (GRSEL) grBoard(u, acts.find(a => a.k === GRSEL), docs);
}
async function grBoard(u, a, docs) {
  const main = $('#qlGr'); if (!main || !a) return; unsub(); const c = QL.clsNow(); const gx = await QL.loadGx(u.id, a.k, c);
  const extra = docs.map(x => x.id.match(new RegExp(`^${u.id.replace(/[-\\^$*+?.()|[\]{}]/g, '\\$&')}_${String(a.k).replace(':', '-')}_(\\d+)${c ? '@' + c.replace(/[-\\^$*+?.()|[\]{}]/g, '\\$&') : ''}$`))).filter(Boolean).map(m => +m[1]);
  const groups = [...new Set([...Array.from({length: +gx.n || 4}, (_, i) => i + 1), ...extra])].sort((x, y) => x - y);
  let h = `<h3 style="font:600 17px var(--serif);margin:10px 0 4px">📋 ${tx('Bảng điều phối nhóm', 'Guruhlarni boshqarish')}</h3><blockquote class="src">${esc(snip(a.text || a.title, 700))}</blockquote>
    <div class="row"><label class="hint">${tx('Số nhóm', 'Guruhlar soni')} <select id="gxN" style="width:auto">${[2, 3, 4, 5, 6, 7, 8].map(n => `<option${+gx.n === n ? ' selected' : ''}>${n}</option>`).join('')}</select></label><button class="btn" data-ql="gxsave">💾 ${tx('Lưu điều phối', 'Saqlash')}</button>${c ? '' : `<span class="hint">⚠ ${tx('Chưa chọn lớp: bảng nhóm dùng chung cho mọi lớp.', 'Sinf tanlanmagan.')}</span>`}</div>
    <label class="hint">${tx('Tiêu chí đánh giá (mỗi dòng một tiêu chí)', 'Baholash mezonlari')}</label><textarea id="gxCrit" rows="4">${esc((gx.crit || []).join('\n'))}</textarea>
    <datalist id="gxRoles">${ROLE_PRE().map(r => `<option value="${esc(r)}">`).join('')}</datalist><div class="ql-grid">`;
  for (const g of groups) h += `<div class="ql-grc"><header><b>${tx('Nhóm', 'Guruh')} ${g}</b><input type="text" list="gxRoles" data-gxr="${g}" value="${esc(gx.roles?.[g] || '')}" placeholder="${tx('Vai / nhiệm vụ / phe', 'Rol')}" style="flex:1;min-width:120px"></header><small class="hint">${tx('Bảng chung của nhóm', 'Guruh taxtasi')}</small><div class="ql-board" data-grb="${g}"><span class="hint">${tx('Bảng nhóm còn trống.', 'Boʻsh.')}</span></div><div data-grl="${g}"></div><label class="hint">💬 ${tx('Nhận xét của thầy cô', 'Oʻqituvchi fikri')}</label><textarea data-gxf="${g}" rows="2" style="min-height:50px">${esc(gx.fb?.[g] || '')}</textarea><button class="ib" data-ql="gxai" data-g="${g}">✦ ${tx('AI gợi ý nhận xét theo tiêu chí', 'AI fikr taklifi')}</button><div data-gxo="${g}"></div></div>`;
  main.innerHTML = h + '</div>';
  for (const g of groups) {
    const id = QL.grpDoc(u.id, a.k, g, c);
    const paint = v => { const b = main.querySelector(`[data-grb="${g}"]`), l = main.querySelector(`[data-grl="${g}"]`); if (!b) return; b.innerHTML = v?.text ? `${esc(v.text)}<br><small class="hint">${esc(v.by || '')}${v.t ? ' · ' + fDT(v.t) : ''}</small>` : `<span class="hint">${tx('Bảng nhóm còn trống.', 'Boʻsh.')}</span>`; l.innerHTML = v?.link && safeUrl(v.link) ? `🔗 <a href="${esc(v.link)}" target="_blank" rel="noopener">${tx('Sản phẩm của nhóm', 'Guruh mahsuloti')}</a>` : ''; };
    const d = db(); if (!d) { paint({text: KH.ls.get('g:' + id) || ''}); continue; }
    try { SUBS[id] = d.doc(id).onSnapshot(s => paint(s.exists ? s.data() : null), () => {}); } catch (e) {}
  }
  main.dataset.k = a.k;
}
function gxCollect() {
  const u = unitNow(), m = $('#qlGr'), k = m?.dataset.k; if (!k) return null; const id = QL.gxDoc(u.id, k); const gx = GX[id] || {roles: {}, fb: {}};
  gx.n = +m.querySelector('#gxN').value; gx.crit = m.querySelector('#gxCrit').value.split('\n').map(s => s.trim()).filter(Boolean); gx.roles = {}; gx.fb = {};
  m.querySelectorAll('[data-gxr]').forEach(i => { if (i.value.trim()) gx.roles[i.dataset.gxr] = i.value.trim(); });
  m.querySelectorAll('[data-gxf]').forEach(t => { if (t.value.trim()) gx.fb[t.dataset.gxf] = t.value.trim(); });
  GX[id] = gx; return {id, gx, k};
}
function gxAI(g) {
  const u = unitNow(), m = $('#qlGr'); const r = gxCollect(); if (!r) return; const board = m.querySelector(`[data-grb="${g}"]`)?.innerText || ''; const out = m.querySelector(`[data-gxo="${g}"]`);
  const o = document.createElement('div'); o.className = 'msg ai'; o.dataset.l = 'AI'; out.replaceChildren(o);
  if (board.length < 25) { o.textContent = tx('Bảng của nhóm chưa có đủ nội dung để nhận xét.', 'Yetarli mazmun yoʻq.'); return; }
  KH.ai?.ask(`You assist a literature TEACHER (not the students). Draft short feedback for group ${g} on the textbook activity below, organised by the teacher's criteria: for each criterion, one sentence (what is solid, quoting the group's words; what to improve). Then one question that pushes the group back to the source text. No numeric grades, do not rewrite their work. Reply in ${KH.lang === 'uz' ? 'Uzbek (Latin script)' : 'Vietnamese'}, under 170 words.\n\nACTIVITY (page ${pgOf(r.k)}): ${QL.blockText(u, r.k)}\nGROUP ROLE: ${r.gx.roles[g] || '—'}\nCRITERIA: ${r.gx.crit.join('; ')}\n\nGROUP BOARD:\n"""${board.slice(0, 5000)}"""`, o).then(t => { const ta = m.querySelector(`[data-gxf="${g}"]`); if (t && ta && !ta.value.trim()) ta.value = t; });
}

/* ---------- sự kiện (dùng chung trong #main, #dlg, #pane) ---------- */
let CUR = null; // {el, k}
const rerender = () => { if (CUR?.el?.isConnected) QL.tab(CUR.el, CUR.k); };
const _tab = QL.tab; QL.tab = (el, k) => { CUR = {el, k}; return _tab(el, k); };
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-ql]'); if (!b || b.tagName === 'INPUT') return; const a = b.dataset.ql;
  if (a === 'mgr') { e.preventDefault(); QL.classesDialog(); return; }
  if (a === 'assign') { e.preventDefault(); QL.assignDialog(); return; }
  if (a === 'goassign') { e.preventDefault(); KH.go('unit', {id: b.dataset.u}); return; }
  if (!isT()) return;
  if (a === 'reload') { IN.Q = null; IN.SUB = null; rerender(); return; }
  if (a === 'group') { aiGroupQs(); return; }
  if (a === 'reply') { replyDialog(b.dataset.ref); return; }
  if (a === 'tosq') { const r = (IN.Q || []).find(x => qref(x) === b.dataset.ref); if (r) { await QL.toSlide('sq', {ref: b.dataset.ref, text: r.q, quote: r.quote || ''}); rerender(); } return; }
  if (a === 'tosqtext') { await QL.toSlide('sq', {ref: 'ai' + gen(), text: b.dataset.text, quote: ''}); return; }
  if (a === 'anondel') { if (!await QL.hoi(tx('Xoá câu hỏi ẩn danh này khỏi hộp câu hỏi?', 'Oʻchirilsinmi?'), {ok: tx('Xoá', 'Oʻchirish')})) return; try { await db().doc(`anon/${b.dataset.ref}`).delete(); IN.Q = IN.Q.filter(x => qref(x) !== b.dataset.ref); } catch (x) { KH.toast('⚠ ' + (x?.code || '')); } rerender(); return; }
  if (a === 'faqdel') { try { await db().doc(`faq/${b.dataset.id}`).delete(); delete IN.FAQ[b.dataset.id]; } catch (x) { KH.toast('⚠'); } rerender(); return; }
  if (a === 'tosw') { const ref = b.dataset.ref; const [sid, uu, m] = ref.split('/'); const s = (IN.SUB || []).find(x => x.id === sid); let it = null;
    if (uu === 'old') it = (s?.items || []).find(x => x.id === m); else it = s?.units?.[uu]?.items?.[+m];
    if (!it && !inSlide('sw', ref)) return; await QL.toSlide('sw', {ref, title: it?.title || '', q: it?.q || '', text: it?.text || '', name: b.dataset.mode === 'name' ? (s?.name || '') : ''}); rerender(); return; }
  if (a === 'fb') { const sid = b.dataset.sid; const ta = $(`[data-qlfb="${CSS.escape(sid)}"]`); const v = ta?.value.trim(); if (!v || !db()) return; const u = unitNow();
    try { const s = await db().doc(`ans/${sid}`).get(); const items = Object.assign({}, s.exists ? clone(s.data().items || {}) : {}, {['sub:' + u.id]: {a: v, t: Date.now()}}); await db().doc(`ans/${sid}`).set({items}); IN.ANS[sid] = items; KH.toast('✓ ' + tx('Đã gửi nhận xét', 'Yuborildi')); } catch (x) { KH.toast('⚠ ' + (x?.code || '')); } return; }
  if (a === 'fbai') { subAI(b.dataset.sid); return; }
  if (a === 'subai') { subAI(null); return; }
  if (a === 'whide' || a === 'wok') { const key = b.dataset.key; const W = IN.WCFG; const f = a === 'whide' ? 'an' : 'ok'; W[f] = W[f] || {}; if (W[f][key]) delete W[f][key]; else W[f][key] = Date.now(); await saveWcfg(); rerender(); return; }
  if (a === 'wslide') { const [sid, k] = b.dataset.key.split('|'); const d = (IN.WALL || []).find(x => x.sid === sid); const v = d?.items?.[k]; if (v) await QL.toSlide('sw', {ref: 'wall:' + b.dataset.key, title: tx('Bức tường lớp', 'Sinf devori'), q: QL.blockText(unitNow(), k).slice(0, 300), text: v.text, name: ''}); rerender(); return; }
  if (a === 'grsel') { GRSEL = b.dataset.k; rerender(); return; }
  if (a === 'gxsave') { const r = gxCollect(); if (!r) return; if (!db()) { KH.toast(tx('Cần đăng nhập để lưu cho lớp.', 'Kirish kerak.')); return; } try { await db().doc(r.id).set(r.gx); KH.toast('✓ ' + (QL.clsNow() ? QL.clsName(QL.clsNow()) : tx('mọi lớp', 'barcha'))); } catch (x) { KH.toast('⚠ ' + (x?.code || '')); } return; }
  if (a === 'gxai') { gxAI(b.dataset.g); return; }
});
document.addEventListener('change', async e => {
  if (e.target.dataset?.ql === 'wduyet' && isT()) { IN.WCFG.duyet = e.target.checked; await saveWcfg(); rerender(); }
  if (e.target.id === 'gxN' && isT()) { gxCollect(); const u = unitNow(); const k = $('#qlGr')?.dataset.k; if (k) grBoard(u, QL.acts(u).find(a => a.k === k) || {k, title: k, text: QL.blockText(u, k)}, []); }
});

/* ================= Móc tạm vào màn Lớp học số (khi lop-hoc.js CHƯA tự móc: KH.CL.ql !== true) =================
   Yêu cầu móc chính thức: khung/_yeu-cau/k-vh11-b.md. Khi k-vh11-b đặt KH.CL.ql = true, phần này tự tắt. */
const QTABS = {qa: 1, sub: 1, wall: 1, grp: 1};
let QTAB = null;
function renderMine(k) {
  const old = $('#cbody'); if (!old) return; const nb = old.cloneNode(false); old.replaceWith(nb);   // lời gọi async cũ của lop-hoc.js ghi vào nút đã tách, không đè
  QTAB = k; $$('[data-ct],[data-qlt]').forEach(x => x.setAttribute('aria-pressed', (x.dataset.ct || x.dataset.qlt) === k)); QL.tab(nb, k);
}
function inject() {
  const CL = KH.CL; if (!CL || CL.ql || KH.view.k !== 'cls' || !isT()) return;
  const tabs = $('#main .cls .ctabs'); if (!tabs || tabs.dataset.qlx) return; tabs.dataset.qlx = 1;
  syncCL();
  const cc = $('#cc'), cn = $('#cnew'); if (cn) cn.hidden = true;
  const bar = document.createElement('span'); bar.className = 'ql-tools'; bar.style.margin = '0';
  bar.innerHTML = `<button class="ib" data-ql="mgr">⚙ ${tx('Quản lý lớp', 'Guruhlar')}</button>${CL.cls ? `<button class="ib" data-ql="assign">📌 ${tx('Giao bài này cho lớp', 'Shu darsni berish')}</button>` : ''}`;
  (cn || cc)?.after(bar);
  const pres = tabs.querySelector('[data-present]');
  const add = (k, l) => { const b = document.createElement('button'); b.className = 'ib'; b.dataset.qlt = k; b.textContent = l; b.setAttribute('aria-pressed', 'false'); tabs.insertBefore(b, pres); };
  add('wall', '👥 ' + tx('Bức tường lớp', 'Sinf devori')); add('grp', '🧩 ' + tx('Bảng nhóm', 'Guruhlar'));
  if (QTABS[CL.tab] || QTAB) { const k = QTABS[CL.tab] ? CL.tab : QTAB; CL.tab = 'plan'; KH.ls.set('cltab', 'plan'); renderMine(k); }
}
document.addEventListener('click', e => {
  const CL = KH.CL; if (!CL || CL.ql || KH.view.k !== 'cls') return;
  const t = e.target.closest('[data-ct],[data-qlt]'); if (!t) return;
  const k = t.dataset.qlt || t.dataset.ct;
  if (QTABS[k]) { e.stopPropagation(); e.preventDefault(); CL.tab = 'plan'; renderMine(k); }
  else { QTAB = null; $$('[data-qlt]').forEach(x => x.setAttribute('aria-pressed', 'false')); }
}, true);
new MutationObserver(() => inject()).observe($('#main'), {childList: true, subtree: true});
KH.on('view', v => { if (v.k !== 'cls') { unsub(); } });
KH.on('roster', () => { syncCL(); });
})();
