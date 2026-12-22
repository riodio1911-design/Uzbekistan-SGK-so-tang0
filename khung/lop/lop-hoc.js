/* KHUNG · Lớp II: Lớp học số — giáo án theo giai đoạn (từ gói), dàn slide, trình chiếu (chủ đề + chuyển cảnh),
   lớp trực tiếp qua lop/live.js (mã + QR, checkpoint, rẽ nhánh, Màn giáo viên), hộp câu hỏi và bài nộp của học sinh. */
(() => {
'use strict';
const KH = window.KH, {$, $$, esc, snip, uid} = KH.u, G = () => window.GOI || {};
const CL = KH.CL = {u: null, tab: KH.ls.get('cltab') || 'plan', cls: KH.ls.get('tcls') || '', roster: [], v: null};
const THEMES = [['giay', ['Giấy cũ', 'Eski qogʻoz']], ['dem', ['Đêm trăng', 'Oydin tun']], ['samarkand', ['Samarqand', 'Samarqand']], ['muc', ['Mực tàu', 'Tush']]];
const TRANS = [['fade', ['Mờ dần', 'Soʻnish']], ['slide', ['Trượt', 'Siljish']], ['zoom', ['Phóng to', 'Kattalashish']], ['none', ['Không', 'Yoʻq']]];

/* ---------- giáo án: mặc định theo gói, lưu cfg/plan-<bài>[@lớp] ---------- */
const key = () => `plan-${CL.u.id}${CL.cls ? '@' + CL.cls : ''}`;
function defPlan() { const g = G(); return {st: (g.giaiDoan || []).map(s => ({k: s.k, min: g.PHUT?.[s.k] || 5, pick: [Object.keys(s.ms)[0]], ai: true})), look: {th: 'giay', tr: 'fade'}, tpl: false}; }
async function loadPlan() {
  CL.v = KH.ls.get(key()) || null; const {db} = KH.cap;
  if (db) { try { let s = await db.doc(`cfg/${key()}`).get(); if (!s.exists && CL.cls) s = await db.doc(`cfg/plan-${CL.u.id}`).get(); if (s.exists) CL.v = s.data(); } catch (e) {} }
  if (!CL.v) CL.v = defPlan();
}
async function savePlan() {
  KH.ls.set(key(), CL.v); const {db} = KH.cap;
  if (db && KH.cap.isT) { try { await db.doc(`cfg/${key()}`).set(CL.v); KH.toast('✓ ' + KH.tx('Đã lưu giáo án', 'Saqlandi') + (CL.cls ? ' · ' + CL.cls : '')); return; } catch (e) { KH.toast('⚠ ' + (e?.code || '')); return; } }
  KH.toast(KH.tx('Đã lưu trên máy này', 'Qurilmada saqlandi'));
}
async function loadRoster() { const {db} = KH.cap; if (!db) return; try { const s = await db.doc('roster/list').get(); CL.roster = s.exists ? (s.data().items || []) : []; } catch (e) {} }

KH.addView('cls', {nav: ['II · Lớp học số', 'II · Raqamli sinf'], icon: '🎓', gv: true, async show(arg) {
  CL.u = KH.B.unitById[arg?.id] || CL.u || KH.R.u || KH.B.units[0];
  if (location.hash !== '#cls') history.replaceState(null, '', '#cls');
  $('#main').innerHTML = `<div class="cls"><div class="empty">${esc(KH.t('wait'))}</div></div>`;
  await Promise.all([loadRoster(), loadPlan()]); draw();
}});
function draw() {
  const u = CL.u, g = G();
  let h = `<div class="cls"><h1 style="font:600 24px var(--serif);margin:4px 0">🎓 ${esc(KH.t('cls'))}</h1>
    <div class="row"><select id="cu" style="max-width:420px">${KH.B.units.map(x => `<option value="${x.id}"${x === u ? ' selected' : ''}>${esc(KH.uTitle(x))} · ${x.p[0]}–${x.p[1]}</option>`).join('')}</select>
    <select id="cc" style="max-width:200px"><option value="">${esc(KH.tx('Giáo án chung (mọi lớp)', 'Umumiy reja'))}</option>${CL.roster.map(r => `<option${r.id === CL.cls ? ' selected' : ''} value="${esc(r.id)}">${esc(r.name || r.id)}</option>`).join('')}</select>${KH.cap.isT ? `<button class="ib" id="cnew">＋ ${esc(KH.tx('Lớp mới', 'Yangi sinf'))}</button>` : ''}</div>
    <div class="ctabs">${[['plan', '🗺 ' + KH.tx('I · Giáo án', 'I · Reja')], ['deck', '🖼 ' + KH.tx('II · Dàn slide', 'II · Slaydlar')], ['qa', '❓ ' + KH.tx('Hộp câu hỏi', 'Savollar')], ['sub', '📝 ' + KH.tx('Bài nộp', 'Ishlar')]].map(([k, l]) => `<button class="ib" data-ct="${k}" aria-pressed="${CL.tab === k}">${esc(l)}</button>`).join('')}<button class="btn" data-present>▶ ${esc(KH.tx('Trình chiếu', 'Namoyish'))}</button></div><div id="cbody"></div></div>`;
  $('#main').innerHTML = h; body(); KH.emit('side');
}
function body() { const el = $('#cbody'); if (!el) return; ({plan: planUI, deck: deckUI, qa: qaUI, sub: subUI}[CL.tab] || planUI)(el); }

/* ---------- I · Giáo án ---------- */
function planUI(el) {
  const g = G(), v = CL.v, L = KH.B.lessons[CL.u.id];
  const all = {p: new Set(), pp: new Set()};
  let h = L ? `<div class="note"><b>⭐ ${esc(KH.L2(L.name) || KH.tx('Giáo án mẫu', 'Namunaviy dars'))}</b> ${L.idea ? '<br>' + esc(KH.L2(L.idea)) : ''}<div class="row"><label><input type="checkbox" id="ctpl"${v.tpl ? ' checked' : ''}> ${esc(KH.tx('Dùng giáo án mẫu này khi trình chiếu', 'Namunaviy darsdan foydalanish'))}</label></div></div>` : '';
  h += `<p class="hint">${esc(KH.tx('Mỗi giai đoạn chọn một hoặc vài phương pháp (chip). Thời lượng tính bằng phút; 0 = bỏ giai đoạn.', 'Har bosqich uchun usul tanlang.'))}</p>`;
  for (const s of g.giaiDoan || []) {
    const st = v.st.find(x => x.k === s.k) || {k: s.k, min: 0, pick: [], ai: true};
    st.pick.forEach(m => { const x = g.phuongPhap(s.k, m); x.pm.forEach(p => all.p.add(p)); x.pp.forEach(p => all.pp.add(p)); });
    const notes = st.pick.map(m => g.phuongPhap(s.k, m).gv).filter(Boolean);
    h += `<div class="stg"><h3>${s.ic} ${esc(KH.L2(s.ten))} <small>${esc(KH.L2(s.hanhTrinh || ''))}</small><input type="number" min="0" max="45" value="${st.min}" data-min="${s.k}" aria-label="phút"></h3>
      <div class="mchips">${Object.entries(s.ms).map(([m, nm]) => `<button class="mchip${st.pick.includes(m) ? ' on' : ''}" data-m="${s.k}.${m}">${esc(KH.L2(nm))}</button>`).join('')}</div>
      <div class="tags">${[...new Set(st.pick.flatMap(m => g.phuongPhap(s.k, m).pm))].map(p => `<span class="p">${p} · ${esc(KH.L2(g.moDun[p]))}</span>`).join('')}</div>
      ${notes.length ? `<p class="hint">💬 ${notes.map(esc).join('<br>💬 ')}</p>` : ''}<label class="hint"><input type="checkbox" data-ai="${s.k}"${st.ai !== false ? ' checked' : ''}> ✦ ${esc(KH.tx('dùng AI trong giai đoạn này', 'AI ishlatish'))}</label></div>`;
  }
  const tot = v.st.reduce((a, s) => a + (+s.min || 0), 0);
  h += `<div class="meter"><div>ASLEM P01–P07 · ${[...all.p].length}/7<br>${Object.keys(g.moDun || {}).map(p => `<i class="${all.p.has(p) ? 'on' : ''}" title="${esc(KH.L2(g.moDun[p]))}">${p.slice(1)}</i>`).join('')}</div>
    <div>${esc(KH.tx('Nhóm phương pháp', 'Usullar'))} · ${[...all.pp].length}/${(g.nhomPP || []).length}<br>${(g.nhomPP || []).map((p, i) => `<i class="${all.pp.has(i + 1) ? 'on' : ''}" title="${esc(KH.L2(p))}">${i + 1}</i>`).join('')}</div><div><b style="font-size:18px">${tot}′</b> ${esc(KH.tx('tổng thời lượng', 'jami'))}</div></div>
    <div class="row"><button class="btn" data-save>💾 ${esc(KH.tx('Lưu giáo án', 'Saqlash'))}</button><button class="btn ghost" data-present>▶ ${esc(KH.tx('Lưu và trình chiếu', 'Saqlash va namoyish'))}</button></div>`;
  el.innerHTML = h;
}
/* ---------- dàn slide ---------- */
function deckUI(el) {
  const S = buildSlides();
  el.innerHTML = `<div class="row"><label>🎨 <select id="cth" style="width:auto">${THEMES.map(([k, n]) => `<option value="${k}"${CL.v.look?.th === k ? ' selected' : ''}>${esc(KH.L2(n))}</option>`).join('')}</select></label>
    <label>↔ <select id="ctr" style="width:auto">${TRANS.map(([k, n]) => `<option value="${k}"${CL.v.look?.tr === k ? ' selected' : ''}>${esc(KH.L2(n))}</option>`).join('')}</select></label><span class="hint">${S.length} slide</span></div>
    <div class="thumbs">${S.map((s, i) => `<div class="thumb${s.cp ? ' cp' : ''}${s.br ? ' br' : ''}" data-si="${i}"><b>${i + 1} · ${esc(s.lab || '')}${s.br ? ' · ' + (s.br.p === 're' ? '🔁' : '🚀') : ''}</b>${esc(snip(s.txt || '', 120))}</div>`).join('')}</div>`;
}
function buildSlides() {
  const g = G(), u = CL.u, v = CL.v, S = []; const plan = KH.ai?.plan(u) || [];
  const bl = KH.B.blocks(u); const at = n => { const o = plan.find(x => x.n === n); const b = o && KH.B.blockAt(u, o.k); return b ? KH.B.readable(b) : ''; };
  const labNext = re => { const i = bl.findIndex(x => x.b.t === 'lab' && re.test(x.tx)); if (i < 0) return []; const out = []; for (let j = i + 1; j < bl.length && out.length < 4; j++) { if (bl[j].b.t === 'lab' || bl[j].b.t === 'h1' || bl[j].b.t === 'h2') break; if (bl[j].tx) out.push(bl[j].tx); } return out; };
  const add = (lab, html, x = {}) => S.push({lab, html, txt: x.txt || html.replace(/<[^>]+>/g, ' '), ...x});
  add(KH.tx('Mở đầu', 'Kirish'), `<div class="k">${esc(KH.secT(u.sec))}</div><h1>${esc(KH.uTitle(u))}</h1><p class="sm">${CL.cls ? esc(CL.cls) + ' · ' : ''}${new Date().toLocaleDateString(KH.lang === 'vi' ? 'vi-VN' : 'uz-UZ')}</p>`);
  if (v.tpl && KH.B.lessons[u.id]) { lessonSlides(KH.B.lessons[u.id], add); return S; }
  const goals = bl.slice(0, 40).filter(x => /^[●•]/.test(x.tx)).map(x => x.tx.replace(/^[●•]\s*/, ''));
  if (goals.length) add(KH.tx('Mục tiêu', 'Maqsad'), `<h2>${esc(KH.tx('Mục tiêu bài học', 'Dars maqsadi'))}</h2><ul>${goals.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`);
  for (const st of v.st.filter(s => +s.min > 0)) {
    const s = (g.giaiDoan || []).find(x => x.k === st.k); if (!s) continue;
    add(KH.L2(s.ten), `<div class="k">${s.ic} ${esc(KH.L2(s.hanhTrinh || ''))} · ${st.min}′</div><h1>${esc(KH.L2(s.ten))}</h1><p class="sm">${st.pick.map(m => esc(KH.L2(s.ms[m]))).join(' · ')}</p>`, {stage: st.k, note: st.pick.map(m => g.phuongPhap(st.k, m).gv).join('\n')});
    for (const m of st.pick) {
      const nm = KH.L2(s.ms[m]), ai = st.ai !== false && /✦|AI/.test(nm);
      let body = '';
      if (st.k === 'warm') { const pre = labNext(/MUTOLAADAN|Trước khi đọc/i); body = pre.length ? `<ul>${pre.map(x => `<li>${esc(snip(x, 220))}</li>`).join('')}</ul>` : `<p class="qt">${esc(snip(at(1), 260))}</p>`; }
      else if (st.k === 'read') body = `<p class="qt">${esc(snip(at(3) || at(4), 600))}</p>`;
      else if (st.k === 'feel') body = `<ul>${plan.filter(o => o.on).map(o => `<li>✦ ${o.n}. ${esc(KH.L2(g.conDuong.find(p => p.n === o.n)?.ten))} · ${KH.t('pg')} ${o.k.split(':')[0]}</li>`).join('')}</ul>`;
      else if (st.k === 'disc') { const q = labNext(/MUHOKAMA|thảo luận|Savol/i); body = q.length ? `<ol>${q.map(x => `<li>${esc(snip(x, 200))}</li>`).join('')}</ol>` : `<p>${esc(KH.tx('Chi tiết nào trong văn bản cho thấy điều đó?', 'Matnning qaysi tafsiloti buni koʻrsatadi?'))}</p>`; }
      else if (st.k === 'create') { const t = labNext(/Ijodiy|sáng tạo|LABORATORIYA/i); body = t.length ? `<p>${esc(snip(t.join(' '), 400))}</p>` : ''; }
      else if (st.k === 'reflect') body = `<p>${esc(KH.tx('Điều em nhận ra hôm nay là…', 'Bugun men … ni angladim'))}</p>`;
      if (ai) body += `<div><button class="psb" data-pai="${st.k}">✦ ${esc(KH.tx('Hỏi AI cho cả lớp', 'AI dan soʻrash'))}</button><div class="aiout" hidden></div></div>`;
      add(nm, `<div class="k">${s.ic} ${esc(KH.L2(s.ten))}</div><h2>${esc(nm.replace(/^✦\s*/, ''))}</h2>${body}`, {stage: st.k, note: g.phuongPhap(st.k, m).gv});
    }
    for (const [cp, c] of Object.entries(g.checkpoint || {})) if (c.sau === st.k) {
      add('🧭 ' + cp, `<div class="k">🧭 ${esc(KH.tx('Điểm kiểm tra', 'Nazorat nuqtasi'))}</div><h2>${esc(KH.L2(c.q))}</h2><ol class="opts">${c.opts.map((o, i) => `<li data-o="${i}"><span>${esc(KH.L2(o))}</span><span class="bar"><i style="width:0"></i></span><b>0</b></li>`).join('')}</ol><div class="sm" data-sug></div>`, {cp, q: KH.L2(c.q), opts: c.opts.map(KH.L2), ok: c.ok});
      add('🔁', `<div class="k">🔁 ${esc(KH.tx('Củng cố', 'Mustahkamlash'))}</div><h2>${esc(KH.L2(c.re))}</h2><p class="qt">${esc(snip(at(3) || at(6), 500))}</p><button class="psb" data-pai="re">✦ ${esc(KH.tx('AI giải thích bằng lời giản dị', 'AI izoh'))}</button><div class="aiout" hidden></div>`, {br: {cp, p: 're'}});
      add('🚀', `<div class="k">🚀 ${esc(KH.tx('Mở rộng', 'Kengaytirish'))}</div><h2>${esc(KH.L2(c.ex))}</h2><button class="psb" data-pai="ex">✦ ${esc(KH.tx('AI đặt 2 câu hỏi đào sâu', 'AI savollari'))}</button><div class="aiout" hidden></div>`, {br: {cp, p: 'ex'}});
    }
  }
  add(KH.tx('Kết', 'Yakun'), `<h1>${esc(KH.tx('Cảm ơn các em', 'Rahmat'))}</h1><p class="sm">${esc(KH.tx('Nộp phiếu ra về qua tab 📤 trong Giáo trình số.', '📤 orqali yuboring.'))}</p>`);
  return S;
}
/* giáo án mẫu viết sẵn (lessons.json của cuốn): kết xuất chung cho mọi kiểu slide */
function lessonSlides(L, add) {
  for (const st of L.st || []) {
    add(KH.L2(st.t), `<div class="k">${st.min ? st.min + '′' : ''}</div><h1>${esc(KH.L2(st.t))}</h1>`, {stage: st.k, note: KH.L2(st.note)});
    for (const s of st.sl || []) {
      let h = s.k ? `<div class="k">${esc(KH.L2(s.k))}</div>` : '';
      if (s.h || s.ti) h += `<h2>${esc(KH.L2(s.h || s.ti))}</h2>`;
      if (s.q) h += `<h2>${esc(KH.L2(s.q))}</h2>`;
      for (const f of ['x', 'tx', 'text', 'body']) if (s[f]) h += `<p${s.t === 'quote' ? ' class="qt"' : ''}>${esc(KH.L2(s[f]))}</p>`;
      if (Array.isArray(s.li || s.items)) h += `<ul>${(s.li || s.items).map(x => `<li>${esc(KH.L2(x))}</li>`).join('')}</ul>`;
      if (Array.isArray(s.chips)) h += `<p class="sm">${s.chips.map(c => esc(KH.L2(c))).join(' · ')}</p>`;
      if (s.t === 'img' && s.src) h += `<img src="${esc(s.src)}" alt="" style="max-height:50vh;max-width:100%">`;
      if (s.src && s.t !== 'img' && typeof s.src !== 'string') h += `<p class="sm">${esc(KH.L2(s.src))}</p>`;
      add(s.t || '', h);
    }
  }
}
/* ---------- hộp câu hỏi & bài nộp (giáo viên đọc collection qa / sub, trả lời vào ans/<hs>) ---------- */
async function readAll(col) { const {db} = KH.cap; if (!db) return null; try { const s = await db.collection(col).get(); return s.docs.map(d => ({id: d.id, ...d.data()})); } catch (e) { return null; } }
async function answer(sid, itemId, a) {
  const {db} = KH.cap; try { const ref = db.doc(`ans/${sid}`); const s = await ref.get(); const items = s.exists ? (s.data().items || {}) : {}; items[itemId] = {a, t: Date.now()}; await ref.set({items}); KH.toast('✓'); } catch (e) { KH.toast('⚠ ' + (e?.code || '')); }
}
async function qaUI(el) {
  el.innerHTML = `<p class="hint">${esc(KH.t('wait'))}</p>`; const docs = await readAll('qa');
  if (!docs) { el.innerHTML = `<p class="hint">⚠ ${esc(KH.tx('Cần mở trên claude.ai với quyền chỉnh sửa để đọc hộp câu hỏi.', 'Tahrirlash huquqi kerak.'))}</p>`; return; }
  const items = docs.flatMap(d => (d.items || []).map(q => ({...q, sid: d.id}))).filter(q => q.u === CL.u.id && (!CL.cls || q.cls === CL.cls)).sort((a, b) => b.t - a.t);
  el.innerHTML = items.length ? items.map(q => `<div class="note"><q>${esc(snip(q.quote, 200))}</q><b>${esc(q.q)}</b><small style="display:block">${q.anon ? '🙈' : esc(q.name || '')} · ${q.cls ? esc(q.cls) + ' · ' : ''}${KH.t('pg')} ${String(q.k).split(':')[0]}</small><div class="row"><input type="text" data-ans="${q.sid}|${q.id}" placeholder="${esc(KH.tx('Trả lời…', 'Javob…'))}"><button class="ib" data-ansgo="${q.sid}|${q.id}">${esc(KH.t('send'))}</button></div></div>`).join('') : `<div class="empty">${esc(KH.tx('Chưa có câu hỏi cho bài này.', 'Savol yoʻq.'))}</div>`;
}
async function subUI(el) {
  el.innerHTML = `<p class="hint">${esc(KH.t('wait'))}</p>`; const docs = await readAll('sub');
  if (!docs) { el.innerHTML = `<p class="hint">⚠ ${esc(KH.tx('Cần quyền chỉnh sửa để đọc bài nộp.', 'Huquq kerak.'))}</p>`; return; }
  const items = docs.flatMap(d => (d.items || []).map(s => ({...s, sid: d.id, name: d.name, cls: d.cls}))).filter(s => s.u === CL.u.id && (!CL.cls || s.cls === CL.cls)).sort((a, b) => b.t - a.t);
  el.innerHTML = items.length ? items.map(s => `<div class="note"><b>${esc(s.title)}</b> <small>${esc(s.name || '')} ${s.cls ? '· ' + esc(s.cls) : ''}</small><div style="white-space:pre-wrap">${esc(s.text)}</div><div class="row"><input type="text" data-ans="${s.sid}|${s.id}" placeholder="${esc(KH.tx('Nhận xét…', 'Izoh…'))}"><button class="ib" data-ansgo="${s.sid}|${s.id}">${esc(KH.t('send'))}</button></div></div>`).join('') : `<div class="empty">${esc(KH.tx('Chưa có bài nộp cho bài này.', 'Ish yoʻq.'))}</div>`;
}

/* ---------- sự kiện màn Lớp học ---------- */
$('#main').addEventListener('click', async e => {
  if (KH.view.k !== 'cls') return; const v = CL.v;
  const t = e.target.closest('[data-ct]'); if (t) { CL.tab = t.dataset.ct; KH.ls.set('cltab', CL.tab); $$('[data-ct]').forEach(b => b.setAttribute('aria-pressed', b === t)); body(); return; }
  const m = e.target.closest('[data-m]'); if (m) { const [k, mm] = m.dataset.m.split('.'); let st = v.st.find(x => x.k === k); if (!st) v.st.push(st = {k, min: 5, pick: [], ai: true}); st.pick = st.pick.includes(mm) ? st.pick.filter(x => x !== mm) : [...st.pick, mm]; body(); return; }
  if (e.target.closest('[data-save]')) { await savePlan(); return; }
  if (e.target.closest('[data-present]')) { if (KH.cap.isT) await savePlan(); present(); return; }
  const th = e.target.closest('[data-si]'); if (th) { present(+th.dataset.si); return; }
  if (e.target.id === 'cnew') { const n = await KH.prompt(KH.tx('Tên lớp (vd. 11A):', 'Sinf nomi:')); if (!n) return; CL.roster.push({id: n.trim().replace(/[^\w.-]/g, '_'), name: n.trim()}); try { await KH.cap.db.doc('roster/list').set({items: CL.roster}); } catch (x) {} CL.cls = CL.roster.at(-1).id; KH.ls.set('tcls', CL.cls); await loadPlan(); draw(); return; }
  const ag = e.target.closest('[data-ansgo]'); if (ag) { const inp = document.querySelector(`[data-ans="${CSS.escape(ag.dataset.ansgo)}"]`); const a = inp?.value.trim(); if (!a) return; const [sid, id] = ag.dataset.ansgo.split('|'); await answer(sid, id, a); inp.value = ''; }
});
$('#main').addEventListener('change', async e => {
  if (KH.view.k !== 'cls') return; const v = CL.v;
  if (e.target.id === 'cu') { CL.u = KH.B.unitById[e.target.value]; await loadPlan(); draw(); return; }
  if (e.target.id === 'cc') { CL.cls = e.target.value; KH.ls.set('tcls', CL.cls); await loadPlan(); draw(); return; }
  if (e.target.id === 'ctpl') { v.tpl = e.target.checked; return; }
  if (e.target.id === 'cth') { v.look = {...v.look, th: e.target.value}; return; }
  if (e.target.id === 'ctr') { v.look = {...v.look, tr: e.target.value}; return; }
  const mn = e.target.dataset.min; if (mn) { const st = v.st.find(x => x.k === mn); if (st) st.min = +e.target.value || 0; body(); return; }
  const ai = e.target.dataset.ai; if (ai) { const st = v.st.find(x => x.k === ai); if (st) st.ai = e.target.checked; }
});

/* ================= trình chiếu + lớp trực tiếp ================= */
let PR = null;
const vis = s => !s.br || PR.route[s.br.cp] === s.br.p;
function present(i0 = 0) {
  const S = buildSlides(); PR = {S, i: Math.min(i0, S.length - 1), route: {}, seen: new Set(), H: null, cnt: {}, look: CL.v.look || {th: 'giay', tr: 'fade'}};
  const p = $('#pres'); p.hidden = false; p.classList.remove('blk');
  $('#psbar').innerHTML = `<button data-pk="prev">←</button><span id="psn"></span><button data-pk="next">→</button><span class="sp"></span>
    <select id="psth">${THEMES.map(([k, n]) => `<option value="${k}"${PR.look.th === k ? ' selected' : ''}>${esc(KH.L2(n))}</option>`).join('')}</select>
    <button data-pk="live">📡 ${esc(KH.tx('Lớp trực tiếp (L)', 'Jonli (L)'))}</button><button data-pk="ctl" hidden>📱 ${esc(KH.tx('Màn giáo viên', 'Oʻqituvchi ekrani'))}</button><button data-pk="fs">⛶</button><button data-pk="x">✕</button>`;
  document.documentElement.requestFullscreen?.().catch(() => {});
  show(PR.i, 1);
}
function show(i, dir) {
  if (!PR) return; PR.i = i; PR.seen.add(i); const s = PR.S[i];
  $('#psv').innerHTML = `<div class="ps th-${PR.look.th} tr-${PR.look.tr === 'none' ? 'x' : PR.look.tr}">${s.html}</div>`;
  const shown = PR.S.filter(vis); $('#psn').textContent = ` ${shown.indexOf(s) + 1} / ${shown.length} `;
  if (PR.H) { PR.H.ask(s.cp ? {id: s.cp, text: s.q, opts: s.opts} : null); sync(); }
  cpPaint();
}
function step(d) { if (!PR) return; let j = PR.i; do { j += d; } while (j >= 0 && j < PR.S.length && !vis(PR.S[j])); if (j >= 0 && j < PR.S.length) show(j, d); }
function cpPaint() {
  const s = PR?.S[PR.i]; if (!s?.cp) return; const c = PR.cnt[s.cp] || {cnt: s.opts.map(() => 0), tot: 0};
  $$('#psv .opts li').forEach((li, k) => { const n = c.cnt[k] || 0; li.querySelector('b').textContent = n; li.querySelector('.bar i').style.width = (c.tot ? n / c.tot * 100 : 0) + '%'; });
  const sg = window.LIVE?.suggest ? LIVE.suggest(c.cnt, null, null) : null; const el = $('#psv [data-sug]');
  if (el) el.innerHTML = `${sg ? esc(sg.why) + '<br>' : ''}<button class="psb" data-br="re">🔁 ${esc(KH.tx('Củng cố', 'Mustahkamlash'))}</button><button class="psb" data-br="go">➡ ${esc(KH.tx('Tiếp tục', 'Davom'))}</button><button class="psb" data-br="ex">🚀 ${esc(KH.tx('Mở rộng', 'Kengaytirish'))}</button>`;
}
function choose(p) { const s = PR.S[PR.i], cp = s.cp || s.br?.cp; if (!cp) return; PR.route[cp] = p; sync(); step(1); }
function sync() {
  if (!PR?.H) return; const s = PR.S[PR.i], nx = PR.S.slice(PR.i + 1).find(vis);
  const rows = PR.S.map(x => ({g: 0, cp: x.cp, br: x.br?.p, of: x.br?.cp}));
  const st = {i: PR.i, n: PR.S.length, t: s.lab, nx: nx?.lab || '', stage: s.stage || '', no: LIVE.cut(s.note || '', 500), tm: {left: 0, run: false, at: Date.now()}, blk: $('#pres').classList.contains('blk'),
    cp: s.cp ? {id: s.cp, q: LIVE.cut(s.q, 200), opts: s.opts.map(x => LIVE.cut(x, 60)), ...(PR.cnt[s.cp] || {cnt: s.opts.map(() => 0), tot: 0}), ok: null, sug: '', why: '', pick: PR.route[s.cp] || null, show: false} : null};
  st.mp = LIVE.packMap(KH.uTitle(CL.u), [KH.uTitle(CL.u)], rows); st.at = PR.i; st.seen = LIVE.seenStr(PR.seen, PR.S.length); st.rt = {...PR.route};
  PR.H.state(st);
}
async function liveOn() {
  if (!window.LIVE) return; if (PR.H) { const b = $('#psLive'); if (b) b.hidden = !b.hidden; return; }
  LIVE.cfg.lang = () => KH.lang; LIVE.cfg.bookUrl = KH.cfg.urls.sach || location.href.split('#')[0]; LIVE.cfg.title = KH.L2(KH.cfg.title); LIVE.cfg.aiAsk = p => KH.cap.sample ? KH.cap.sample(p).then(r => r.text) : null;
  PR.H = await LIVE.host({onCmd: (a, v) => { if (a === 'next') step(1); else if (a === 'prev') step(-1); else if (a === 'goto') { const j = Math.floor(+v); if (j >= 0 && j < PR.S.length) show(j, 1); } else if (a === 'br') choose(v); else if (a === 'blk') { $('#pres').classList.toggle('blk'); sync(); } }, onConsole: on => { const b = $('[data-pk="ctl"]'); if (b) b.hidden = false; }});
  if (!PR.H) { KH.toast(KH.tx('Lớp trực tiếp cần mở trên claude.ai (năng lực room).', 'Jonli dars uchun claude.ai kerak.')); return; }
  PR.H.onAnswers(c => { const s = PR.S[PR.i]; if (s?.cp) { PR.cnt[s.cp] = c; cpPaint(); sync(); } const n = $('#psLive .here'); if (n) n.textContent = c.here; });
  const box = document.createElement('div'); box.id = 'psLive'; box.innerHTML = `<div>${esc(KH.tx('Mã lớp', 'Sinf kodi'))}</div><div class="code">${PR.H.code}</div><div class="qr" id="psqr"></div><div>👥 <span class="here">0</span></div>`; $('#pres').append(box);
  try { new QRCode($('#psqr'), {text: PR.H.joinUrl(), width: 120, height: 120}); } catch (e) {}
  $('[data-pk="ctl"]').hidden = false; show(PR.i, 0);
}
function closePres() { if (!PR) return; try { PR.H?.stop(); } catch (e) {} $('#psLive')?.remove(); PR = null; $('#pres').hidden = true; if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); }
$('#psbar').addEventListener('click', e => { const b = e.target.closest('[data-pk]'); if (!b) return; const k = b.dataset.pk; if (k === 'prev') step(-1); else if (k === 'next') step(1); else if (k === 'x') closePres(); else if (k === 'live') liveOn(); else if (k === 'ctl') { if (!PR.H?.openWindow()) KH.toast(PR.H?.consoleUrl() || ''); } else if (k === 'fs') document.fullscreenElement ? document.exitFullscreen() : $('#pres').requestFullscreen?.(); });
$('#psbar').addEventListener('change', e => { if (e.target.id === 'psth' && PR) { PR.look.th = e.target.value; show(PR.i, 0); } });
$('#psv').addEventListener('click', async e => {
  const br = e.target.closest('[data-br]'); if (br) { choose(br.dataset.br); return; }
  const a = e.target.closest('[data-pai]'); if (a) { const out = a.parentElement.querySelector('.aiout') || a.nextElementSibling; out.hidden = false; const s = PR.S[PR.i];
    const task = {warm: 'Paint the world of the work in 4 sentences without spoiling the plot; end with one question to the class.', read: 'Explain difficult words of the focus passage in simple terms.', feel: 'Suggest one role-play prompt for two groups, grounded in the text.', disc: 'Ask the class two Socratic questions that send them back to specific lines. Do not answer them.', create: 'Give three creative task ideas rooted in details of the text; label them as creative.', reflect: 'Ask one reflective exit question.', re: 'Explain the focus passage in plain words for students who are lost. No interpretation of feelings.', ex: 'Ask two deeper challenge questions, each pointing to a line of the text.'}[a.dataset.pai] || '';
    await KH.ai.ask(`${G().nguyenTac?.() || ''}\n\nCLASSROOM SLIDE TASK: ${task}\nSlide: ${s.txt}\n\nUNIT TEXT:\n${KH.B.unitText(CL.u, 9000)}`, out); }
});
document.addEventListener('keydown', e => {
  if (!PR || $('#pres').hidden || e.target.closest('input,textarea,select')) return;
  if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); step(1); } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') step(-1);
  else if (e.key === 'Escape') { if (!document.fullscreenElement) closePres(); } else if (e.key === 'l' || e.key === 'L') liveOn(); else if (e.key === 'b' || e.key === 'B') { $('#pres').classList.toggle('blk'); sync(); }
});
KH.on('db', () => { if (KH.view.k === 'cls') KH.render(); });
/* học sinh: nút 👥 vào lớp trực tiếp */
$('#bLive').onclick = () => { if (window.LIVE) { LIVE.cfg.lang = () => KH.lang; LIVE.openStudent(''); } };
})();
