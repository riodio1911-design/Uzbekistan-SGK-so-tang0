/* KHUNG · Lớp I: bảng bên — Sổ tay (theo bài), Nhật ký, Thẻ ôn có lịch, Gửi giáo viên (câu hỏi qa/{self}, bài nộp sub/{self}, trả lời ans/{self}). */
(() => {
'use strict';
const KH = window.KH, {$, $$, esc, uid, snip} = KH.u, R = KH.R;
R.JR = KH.ls.get('jr') || []; R.FC = KH.ls.get('fc') || {}; R.ANS = {}; R.SUB = KH.ls.get('sub') || [];
KH.on('db', async () => {
  const [jr, fc] = await Promise.all([KH.loadDoc('jr', null), KH.loadDoc('fc', null)]);
  if (jr) { R.JR = KH.mergeById(R.JR, jr).sort((a, b) => a.t - b.t); KH.persist('jr', R.JR); }
  if (fc) { R.FC = Object.assign({}, fc, R.FC); KH.persist('fc', R.FC); }
  const {db, uid: me} = KH.cap;
  try { const s = await db.doc(`qa/${me}`).get(); if (s.exists) { R.MYQ = KH.mergeById(R.MYQ, s.data().items || []); KH.persist('myq', R.MYQ); } } catch (e) {}
  await loadMySub();
  try { db.doc(`ans/${me}`).onSnapshot(s => { R.ANS = s.exists ? (s.data().items || {}) : {}; if (TAB === 'in' || TAB === 'nb') side(); }, () => {}); } catch (e) {}
  side();
});
KH.saveJr = (p, text, extra = {}) => { if (!String(text).trim()) return; R.JR.push(Object.assign({id: uid(), u: R.u?.id, p, text: String(text).trim(), t: Date.now()}, extra)); KH.persist('jr', R.JR); KH.toast(KH.t('saved')); KH.emit('side'); };

/* ---------- các tab (mô-đun khác thêm tab bằng KH.addTab) ---------- */
KH.tabs = [];
KH.addTab = (k, label, show, first) => { const t = {k, label, show}; first ? KH.tabs.unshift(t) : KH.tabs.push(t); };
let TAB = KH.ls.get('tab') || null;
KH.openTab = k => { TAB = k; KH.ls.set('tab', k); side(); if (innerWidth <= 1180) $('#side').classList.add('open'); };
function side() {
  if (!KH.B) return;
  if (!KH.tabs.some(t => t.k === TAB)) TAB = KH.tabs[0]?.k;
  $('#stabs').innerHTML = KH.tabs.map(t => `<button role="tab" data-tab="${t.k}" aria-selected="${t.k === TAB}">${esc(typeof t.label === 'function' ? t.label() : KH.t(t.label))}</button>`).join('');
  const t = KH.tabs.find(x => x.k === TAB); if (t) t.show($('#pane'));
}
KH.side = side; KH.on('side', side); KH.on('lang', side);
$('#stabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { TAB = b.dataset.tab; KH.ls.set('tab', TAB); side(); } };

const unitOf = id => KH.B.unitById[id];
const where = k => `${KH.t('pg')} ${String(k).split(':')[0]}`;
/* ---------- Sổ tay ---------- */
KH.addTab('nb', 't_nb', pane => {
  const u = R.u; if (!u) { pane.innerHTML = `<div class="empty">${esc(KH.tx('Mở một bài để xem sổ tay của bài.', 'Darsni oching.'))}</div>`; return; }
  const ms = KH.unitMarks(u), qs = R.MYQ.filter(q => q.u === u.id);
  let h = `<div class="hint">${esc(KH.uTitle(u))}</div>`;
  if (!ms.length && !qs.length) h += `<div class="empty">${esc(KH.t('emptyNb'))}</div>`;
  for (const c of ['y', 'g', 'r']) {
    const L = ms.filter(m => m.c === c); if (!L.length) continue;
    h += `<h4 class="sh">${esc(KH.colorName(c))} · ${L.length}</h4>` + L.map(m => `<div class="note ${c}"><q>${esc(m.text)}</q><small>${where(m.k)} · <a href="#" data-go="${m.k}">${esc(KH.t('go'))}</a> · <a href="#" data-delm="${m.id}">${esc(KH.t('del'))}</a></small><textarea data-note="${m.id}" placeholder="${esc(KH.t('notePh'))}">${esc(m.note || '')}</textarea></div>`).join('');
  }
  if (qs.length) h += `<h4 class="sh">❓ ${esc(KH.tx('Câu hỏi của em', 'Savollaringiz'))} · ${qs.length}</h4>` + qs.map(q => { const a = R.ANS[q.id]; return `<div class="note"><q>${esc(q.quote)}</q>${esc(q.q)}<small style="display:block">${where(q.k)} · ${q.anon ? '🙈 ' + esc(KH.tx('ẩn danh', 'anonim')) : esc(q.name || '')}</small>${a ? `<div class="msg ai" data-l="${esc(KH.tx('Giáo viên', 'Oʻqituvchi'))}">${esc(a.a)}</div>` : ''}</div>`; }).join('');
  const myA = KH.hd ? KH.hd.myAnswers(u) : [];
  h += `<h4 class="sh">✎ ${esc(KH.tx('Bài làm của em', 'Javoblaringiz'))} · ${myA.length}</h4>` + (myA.map(a => `<div class="note"><q>${esc(snip(a.q, 90))}</q><div style="white-space:pre-wrap">${esc(snip(a.text, 300))}</div><small>${a.k.includes(':') && !a.k.startsWith('after') ? `${where(a.k)} · <a href="#" data-go="${a.k}">${esc(KH.t('go'))}</a>` : ''}${a.sh ? ' · 👥' : ''}</small></div>`).join('') || `<p class="hint">${esc(KH.tx('Trả lời các hoạt động của sách ngay trong trang (✎ Em trả lời).', 'Topshiriqlarga sahifada javob yozing.'))}</p>`);
  const reds = ms.filter(m => m.c === 'r');
  h += `<div class="row"><button class="btn ghost" data-red ${reds.length ? '' : 'disabled'}>✦ ${esc(KH.tx('Nhờ AI giải nghĩa các chỗ 🔴', 'AI 🔴 joylarni izohlasin'))}${reds.length ? ' · ' + reds.length : ''}</button></div><div id="redOut"></div>`;
  h += `<div class="row"><button class="btn ghost" data-exp>${esc(KH.t('exportNb'))}</button></div>`;
  pane.innerHTML = h;
});
/* ---------- Nhật ký ---------- */
KH.addTab('jr', 't_jr', pane => {
  const L = R.JR.filter(j => !R.u || j.u === R.u.id).slice().reverse();
  const pn = p => { const P = (window.GOI?.conDuong || []).find(x => x.n === p); return P ? KH.L2(P.ten) : p === 'w' ? KH.tx('Bài viết', 'Insho') : ''; };
  pane.innerHTML = L.length ? L.map(j => `<div class="note"><small>${esc(pn(j.p))} · ${new Date(j.t).toLocaleString(KH.lang === 'vi' ? 'vi-VN' : 'uz-UZ')}</small><div style="white-space:pre-wrap">${esc(j.text)}</div><small><a href="#" data-sendjr="${j.id}">📤 ${esc(KH.tx('Nộp cho giáo viên', 'Oʻqituvchiga topshirish'))}</a></small></div>`).join('') : `<div class="empty">${esc(KH.t('emptyJr'))}</div>`;
});
/* ---------- Thẻ ôn: mỗi chỗ tô màu "g" thành một thẻ; lịch 1 → 3 → 7 → 16 → 35 ngày ---------- */
const IV = [1, 3, 7, 16, 35], DAY = 864e5;
const allCards = () => Object.entries(R.NB).flatMap(([u, L]) => L.filter(m => m.c === 'g').map(m => ({...m, u})));
const due = () => allCards().filter(c => (R.FC[c.id]?.due || 0) <= Date.now());
let FCI = 0, FLIP = false;
KH.addTab('fc', () => `${KH.t('t_fc')}${due().length ? ' · ' + due().length : ''}`, pane => {
  const all = allCards(), D = due();
  if (!all.length) { pane.innerHTML = `<div class="empty">${esc(KH.tx('Tô màu', 'Belgilang'))} <b style="background:var(--g)">${esc(KH.colorName('g'))}</b> ${esc(KH.tx('một từ hoặc câu: nó sẽ thành thẻ ôn. Ghi chú của em là mặt sau.', '— kartochka boʻladi.'))}</div>`; return; }
  if (!D.length) { const nx = Math.min(...all.map(c => R.FC[c.id]?.due || 0)); pane.innerHTML = `<div class="empty">✓ ${esc(KH.tx('Hôm nay đã ôn xong.', 'Bugun takrorlandi.'))}<br>${all.length} ${esc(KH.tx('thẻ', 'kartochka'))} · ${esc(KH.tx('lần ôn tới', 'keyingi'))}: ${new Date(nx).toLocaleDateString()}</div>`; return; }
  const c = D[FCI % D.length]; const lv = R.FC[c.id]?.lv || 0;
  pane.innerHTML = `<p class="hint">${D.length} ${esc(KH.tx('thẻ cần ôn', 'kartochka'))} · ${esc(KH.tx('mức', 'daraja'))} ${lv}/${IV.length}</p>
    <div class="fc" data-flipc>${FLIP ? `<div><div>${esc(c.note || KH.tx('(Chưa có ghi chú – bấm “Đến chỗ này” để đọc lại và thêm ghi chú.)', '(Izoh yoʻq)'))}</div><small class="hint">${esc(KH.uTitle(unitOf(c.u)) || '')} · ${where(c.k)}</small></div>` : esc(c.text)}</div>
    <div class="row" style="justify-content:center">${FLIP ? `<button class="btn" data-fc="1">✓ ${esc(KH.tx('Đã nhớ', 'Esladim'))}</button><button class="btn ghost" data-fc="0">✗ ${esc(KH.tx('Chưa nhớ', 'Eslay olmadim'))}</button>` : `<button class="btn ghost" data-flipc>${esc(KH.tx('Lật thẻ', 'Aylantirish'))}</button>`}<a href="#" data-go2="${c.u}|${c.k}">${esc(KH.t('go'))}</a></div>`;
});
/* ---------- Gửi giáo viên ---------- (dự phòng: lop/gui-gv.js nạp sau và THAY askTeacher, submit, tab 📤 lúc chạy — ẩn danh thật ghi anon/<id>; sửa ở gui-gv.js) */
KH.askTeacher = S => {
  const body = KH.dialog('❓ ' + KH.t('ask'), `<blockquote class="src">${esc(S.text)}</blockquote><textarea id="aq" placeholder="${esc(KH.tx('Em chưa hiểu điều gì ở đoạn này?', 'Nimani tushunmadingiz?'))}"></textarea>
    <div class="row"><label><input type="checkbox" id="aan" checked> 🙈 ${esc(KH.tx('Gửi ẩn danh', 'Anonim'))}</label><input type="text" id="anm" placeholder="${esc(KH.tx('Tên (nếu không ẩn danh)', 'Ism'))}" value="${esc(KH.ls.get('name') || KH.cap.me?.name || '')}" style="max-width:220px"></div>
    <div class="row"><button class="btn" id="aok">${esc(KH.t('send'))}</button><span class="hint" id="ast"></span></div>`);
  body.querySelector('#aok').onclick = async () => {
    const q = body.querySelector('#aq').value.trim(); if (!q) return; const anon = body.querySelector('#aan').checked, name = body.querySelector('#anm').value.trim(); if (name) KH.ls.set('name', name);
    R.MYQ.push({id: uid(), u: R.u.id, k: S.k, quote: S.text.slice(0, 400), q: q.slice(0, 1000), anon, name: anon ? '' : name, cls: KH.ls.get('cls') || '', t: Date.now()});
    KH.persist('myq', R.MYQ); const ok = await pushQ(); body.querySelector('#ast').textContent = ok ? '✓' : KH.tx('Đã lưu trên máy; sẽ gửi khi có kết nối/quyền.', 'Saqlandi');
    KH.repaint(); KH.emit('side'); if (ok) setTimeout(() => $('#dlg').close(), 700);
  };
};
async function pushQ() { const {db, uid: me} = KH.cap; if (!db) return false; try { await db.doc(`qa/${me}`).set({items: R.MYQ.slice(-200), t: Date.now()}); return true; } catch (e) { return false; } }
/* bài nộp: luôn đọc sub/<uid> (có thể có bài nộp từ máy khác) và GỘP theo id trước khi ghi — không bao giờ ghi đè mất bài cũ.
   Giữ nguyên các trường khác của tài liệu (vd. units/báo cáo do mô-đun khác ghi). */
let SUBDOC = null;
async function loadMySub() {
  const {db, uid: me} = KH.cap; if (!db || !me) return null;
  try { const s = await db.doc(`sub/${me}`).get(); SUBDOC = s.exists ? (s.data() || {}) : {}; R.SUB = KH.mergeById(R.SUB, SUBDOC.items || []).sort((a, b) => (a.t || 0) - (b.t || 0)); KH.ls.set('sub', R.SUB); return SUBDOC; } catch (e) { return null; }
}
KH.loadMySub = loadMySub;
async function pushSub() {
  const {db, uid: me} = KH.cap; if (!db) return false;
  const cur = await loadMySub(); if (cur === null) return false;
  try { await db.doc(`sub/${me}`).set(Object.assign({}, cur, {items: R.SUB.slice(-100), name: KH.ls.get('name') || cur.name || '', cls: KH.ls.get('cls') || cur.cls || '', t: Date.now()})); return true; } catch (e) { return false; }
}
KH.pushSub = pushSub;
KH.submit = async (title, text, u) => { R.SUB.push({id: uid(), u: u || R.u?.id, title: String(title).slice(0, 200), text: String(text).slice(0, 8000), t: Date.now()}); KH.ls.set('sub', R.SUB); const ok = await pushSub(); KH.toast(ok ? '📤 ✓' : KH.tx('Đã lưu, chưa gửi được (cần đăng nhập/quyền).', 'Saqlandi')); KH.emit('side'); };
KH.addTab('in', 't_in', pane => {
  const ok = !!KH.cap.db;
  let h = `<p class="hint">${esc(KH.tx('Sổ tay là riêng tư. Giáo viên chỉ thấy những gì em chủ động gửi.', 'Daftar shaxsiy. Oʻqituvchi faqat yuborganingizni koʻradi.'))}</p>
    <div class="row"><input type="text" id="mcls" placeholder="${esc(KH.tx('Lớp của em (vd. 11A)', 'Sinfingiz'))}" value="${esc(KH.ls.get('cls') || '')}" style="max-width:140px"><input type="text" id="mnm" placeholder="${esc(KH.tx('Tên', 'Ism'))}" value="${esc(KH.ls.get('name') || '')}" style="max-width:180px"></div>`;
  if (!ok) h += `<p class="hint">⚠ ${esc(KH.tx('Chưa kết nối cơ sở dữ liệu lớp (cần mở trên claude.ai và đăng nhập). Mọi thứ vẫn lưu trên máy này.', 'Maʼlumotlar bazasi ulanmagan.'))}</p>`;
  h += `<h4 class="sh">❓ ${esc(KH.tx('Câu hỏi đã gửi', 'Yuborilgan savollar'))} · ${R.MYQ.length}</h4>` + (R.MYQ.slice().reverse().slice(0, 30).map(q => `<div class="note"><q>${esc(snip(q.quote, 90))}</q>${esc(q.q)}${R.ANS[q.id] ? `<div class="msg ai" data-l="${esc(KH.tx('Giáo viên', 'Oʻqituvchi'))}">${esc(R.ANS[q.id].a)}</div>` : `<small style="display:block">${esc(KH.tx('chờ trả lời', 'javob kutilmoqda'))}</small>`}</div>`).join('') || `<p class="hint">${esc(KH.tx('Bôi đen một đoạn → ❓ Hỏi giáo viên.', 'Matnni tanlang → ❓'))}</p>`);
  h += `<h4 class="sh">📝 ${esc(KH.tx('Bài nộp', 'Topshirilgan ishlar'))} · ${R.SUB.length}</h4>` + R.SUB.slice().reverse().map(s => { const a = R.ANS[s.id]; return `<div class="note"><b>${esc(s.title)}</b><div style="white-space:pre-wrap">${esc(snip(s.text, 220))}</div>${a ? `<div class="msg ai" data-l="${esc(KH.tx('Nhận xét', 'Izoh'))}">${esc(a.a)}</div>` : ''}</div>`; }).join('');
  h += `<h4 class="sh">✍ ${esc(KH.tx('Nộp bài mới', 'Yangi ish'))}</h4><input type="text" id="stt" placeholder="${esc(KH.tx('Tiêu đề', 'Sarlavha'))}"><textarea id="stx" style="margin-top:6px"></textarea><div class="row"><button class="btn" data-sub>${esc(KH.t('send'))}</button></div>`;
  pane.innerHTML = h;
});

/* ---------- sự kiện trong bảng bên ---------- */
$('#pane').addEventListener('click', async e => {
  const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); KH.gotoBlock(g.dataset.go); return; }
  const g2 = e.target.closest('[data-go2]'); if (g2) { e.preventDefault(); const [u, k] = g2.dataset.go2.split('|'); KH.go('unit', {id: u, k}); return; }
  const d = e.target.closest('[data-delm]'); if (d) { e.preventDefault(); const id = R.u.id; R.NB[id] = (R.NB[id] || []).filter(m => m.id !== d.dataset.delm); KH.persist('nb', R.NB); KH.repaint(); side(); return; }
  if (e.target.closest('[data-exp]')) { exportMd(); return; }
  if (e.target.closest('[data-red]')) { askRed(); return; }
  if (e.target.closest('[data-flipc]')) { FLIP = !FLIP; side(); return; }
  const f = e.target.closest('[data-fc]'); if (f) { const D = due(); const c = D[FCI % D.length]; const s = R.FC[c.id] || {lv: 0}; s.lv = f.dataset.fc === '1' ? Math.min(IV.length, s.lv + 1) : 0; s.due = f.dataset.fc === '1' ? Date.now() + IV[s.lv - 1] * DAY : Date.now() + 6e4; R.FC[c.id] = s; KH.persist('fc', R.FC); FLIP = false; if (f.dataset.fc === '0') FCI++; side(); return; }
  const sj = e.target.closest('[data-sendjr]'); if (sj) { e.preventDefault(); const j = R.JR.find(x => x.id === sj.dataset.sendjr); if (j) KH.submit(KH.tx('Nhật ký', 'Kundalik') + ' · ' + (KH.uTitle(unitOf(j.u)) || ''), j.text, j.u); return; }
  if (e.target.closest('[data-sub]')) { const t = $('#stt').value.trim(), x = $('#stx').value.trim(); if (!x) return; await KH.submit(t || KH.tx('Bài làm', 'Ish'), x); }
});
$('#pane').addEventListener('input', e => {
  const id = e.target.dataset.note; if (id) { const m = KH.unitMarks().find(x => x.id === id); if (m) { m.note = e.target.value; KH.persist('nb', R.NB); } return; }
  if (e.target.id === 'mcls') KH.ls.set('cls', e.target.value.trim()); if (e.target.id === 'mnm') KH.ls.set('name', e.target.value.trim());
});
function exportMd() {
  const u = R.u; let md = `# ${KH.L2(KH.cfg.title)} · ${KH.uTitle(u)}\n\n`;
  for (const c of ['y', 'g', 'r']) { const L = KH.unitMarks(u).filter(m => m.c === c); if (!L.length) continue; md += `## ${KH.colorName(c)}\n\n`; for (const m of L) md += `> ${m.text}\n\n(${where(m.k)})${m.note ? ' — ' + m.note : ''}\n\n`; }
  const J = R.JR.filter(j => j.u === u.id); if (J.length) { md += `## ${KH.t('t_jr')}\n\n`; for (const j of J) md += `- ${new Date(j.t).toLocaleDateString()}: ${j.text.replace(/\n/g, ' ')}\n`; }
  const A = KH.hd ? KH.hd.myAnswers(u) : []; if (A.length) { md += `\n## ${KH.tx('Bài làm của em', 'Javoblaringiz')}\n\n`; for (const a of A) md += `### ${String(a.q).replace(/\n/g, ' ')}\n\n${a.text}\n\n`; }
  KH.download(`${KH.cfg.book}-${u.id}.md`, md);
}
/* A-L1-17: AI giải nghĩa gộp mọi chỗ tô "Thắc mắc" (đỏ) của bài — mức giải nghĩa, không cảm nhận thay */
async function askRed() {
  const reds = KH.unitMarks().filter(m => m.c === 'r'); const out = $('#redOut'); if (!reds.length || !out) return;
  out.innerHTML = `<div class="role">${esc(KH.tx('Vai của AI: giải nghĩa (chỉ hỗ trợ)', 'AI roli: izoh'))}</div><div class="msg ai" data-l="AI"></div>`;
  const G = window.GOI || {}; const list = reds.map((m, i) => `${i + 1}. «${m.text}» (${where(m.k)})${m.note ? ' — student note: ' + m.note : ''}`).join('\n');
  await KH.ai?.ask(`${G.nguyenTac ? G.nguyenTac() : ''}\n\nLEVEL-2 TASK (explanation only): the student marked these passages as puzzling. For each, in 1–3 short lines, explain difficult words, archaic forms, allusions or context so they can reread it on their own. Number your answers like the list. Do not interpret feelings or give a model reading; end with one question that sends the student back to the text.\n\nPUZZLING PASSAGES:\n${list}\n\nUNIT TEXT:\n${KH.B.unitText(R.u, 7000)}`, out.querySelector('.msg'));
}
KH.on('book', side); KH.on('marks', () => side());
})();
