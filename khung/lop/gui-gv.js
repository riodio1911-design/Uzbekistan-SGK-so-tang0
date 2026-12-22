/* KHUNG · Lớp I: tab "📤 Gửi GV" của học sinh (thay phần Gửi GV đơn giản trong doc/so-tay.js khi được nạp sau nó).
   - Lớp của em: chọn từ danh sách lớp của GV (roster/<id>), thấy bài đang học, hạn nộp, lời dặn.
   - Câu hỏi ẨN DANH THẬT: anon/<id> (không kèm uid, chỉ lưu id trên máy em để rút lại); câu kèm tên: qa/<uid>.
   - Hỏi–đáp chung (faq/<id>) GV công bố cho cả lớp; rút lại câu ẩn danh chưa được trả lời.
   - Nộp bài & báo cáo học tập: sub/<uid>.units[<bài>] = {at, ut, note, items[], rep} — đọc lại bản trên db rồi gộp trước khi ghi
     (không mất bài nộp từ máy khác; giữ nguyên cả trường "items" của khung cũ).
   - Giáo viên mở tab này: thấy những gì HS thấy + lối tắt mở Lớp học số. */
(() => {
'use strict';
const KH = window.KH, {$, $$, esc, snip} = KH.u, R = KH.R, QL = KH.QL;
const tx = (a, b) => KH.tx(a, b);
const gen = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const db = () => KH.cap.db, me = () => KH.cap.uid, isT = () => !!KH.cap.isT;
const clone = x => JSON.parse(JSON.stringify(x ?? null));
const fDT = t => t ? new Date(t).toLocaleString(KH.lang === 'vi' ? 'vi-VN' : 'uz-UZ') : '';
const myName = () => KH.cap.me?.name || KH.ls.get('name') || '';
const noDb = () => tx('Chưa kết nối cơ sở dữ liệu lớp (cần mở trên claude.ai và đăng nhập).', 'Maʼlumotlar bazasi ulanmagan.');
let ANONQ = KH.ls.get('anon') || [];       // chỉ trên máy em: [{id, u, q, quote, t}]
let FAQ = {}, MYSUB = null, faqAt = 0;

async function loadFaq(force) { const d = db(); if (!d || (!force && Date.now() - faqAt < 15000)) return; faqAt = Date.now(); try { const s = await d.collection('faq').get(); FAQ = Object.fromEntries(s.docs.map(x => [x.id, x.data()])); } catch (e) {} }
async function loadMySub() { const d = db(), u = me(); if (!d || !u) return MYSUB; try { const s = await d.doc(`sub/${u}`).get(); MYSUB = s.exists ? clone(s.data()) : {}; } catch (e) { MYSUB = MYSUB || null; } return MYSUB; }
KH.on('db', async () => { await Promise.all([loadFaq(true), loadMySub()]); if (TABK() === 'in') KH.side(); });
KH.on('mycls', () => KH.side()); KH.on('roster', () => { if (TABK() === 'in') KH.side(); });
const TABK = () => $('#stabs [aria-selected="true"]')?.dataset.tab;

/* ---------- gửi câu hỏi ---------- */
QL.sendAnon = async (q, quote, k, u = R.u) => {
  const d = db(); if (!d) { KH.toast(noDb()); return null; }
  const id = gen() + gen(); const c = QL.MYCLS;
  try { await d.doc(`anon/${id}`).set({q: String(q).slice(0, 800), quote: String(quote || '').slice(0, 300), k: k || '', u: u.id, ut: KH.uTitle(u), cls: c.id || '', cn: c.name || '', t: Date.now()}); }
  catch (e) { KH.toast(noDb() + (e?.code ? ` (${e.code})` : '')); return null; }
  ANONQ.push({id, u: u.id, k: k || '', q, quote: quote || '', t: Date.now()}); KH.ls.set('anon', ANONQ); KH.toast(tx('📮 Đã gửi ẩn danh', '📮 Anonim yuborildi')); return id;
};
QL.sendNamed = async (q, quote, k, u = R.u) => {
  const item = {id: gen(), u: u.id, ut: KH.uTitle(u), k: k || '', quote: String(quote || '').slice(0, 400), q: String(q).slice(0, 1000), name: myName(), cls: QL.MYCLS.id || '', t: Date.now()};
  R.MYQ.push(item); KH.persist('myq', R.MYQ); KH.repaint?.(); KH.emit('side');
  const d = db(), uid = me(); if (!d || !uid) { KH.toast(tx('Đã lưu trên máy; sẽ gửi khi có kết nối.', 'Saqlandi')); return null; }
  try {
    const s = await d.doc(`qa/${uid}`).get(); const cur = s.exists ? clone(s.data()) : {};
    const items = KH.mergeById(R.MYQ.filter(x => !x.anon), cur.items || []).slice(-200);
    await d.doc(`qa/${uid}`).set({...cur, name: myName(), cls: QL.MYCLS.id || '', cn: QL.MYCLS.name || '', items, t: Date.now()});
    KH.toast(tx('✉ Đã gửi cho giáo viên', '✉ Yuborildi')); return item.id;
  } catch (e) { KH.toast(noDb() + (e?.code ? ` (${e.code})` : '')); return null; }
};
/* thay hộp "Hỏi giáo viên" từ đoạn chọn: ẩn danh thật đi anon/, kèm tên đi qa/ */
KH.askTeacher = S => {
  const body = KH.dialog('❓ ' + KH.t('ask'), `<blockquote class="src">${esc(S.text)}</blockquote><textarea id="aq" placeholder="${esc(tx('Em chưa hiểu điều gì ở đoạn này?', 'Nimani tushunmadingiz?'))}"></textarea>
    <div class="row"><label><input type="checkbox" id="aan" checked> 🙈 ${esc(tx('Gửi ẩn danh', 'Anonim'))}</label></div>
    <p class="hint">${esc(tx('Ẩn danh: giáo viên chỉ thấy câu hỏi và lớp, không thấy tên em; câu trả lời được công bố chung cho cả lớp. Bỏ chọn để gửi kèm tên — giáo viên trả lời riêng em.', 'Anonim: oʻqituvchi ismingizni koʻrmaydi.'))}</p>
    <div class="row"><button class="btn" id="aok">${esc(KH.t('send'))}</button><span class="hint" id="ast"></span></div>`);
  body.querySelector('#aok').onclick = async () => {
    const q = body.querySelector('#aq').value.trim(); if (!q) { body.querySelector('#aq').focus(); return; }
    const anon = body.querySelector('#aan').checked;
    const id = anon ? await QL.sendAnon(q, S.text, S.k) : await QL.sendNamed(q, S.text, S.k);
    body.querySelector('#ast').textContent = id ? '✓' : ''; KH.emit('side'); if (id) setTimeout(() => $('#dlg').close(), 600);
  };
};

/* ---------- nộp bài ---------- */
async function writeSub(u, mut) {
  const d = db(), uid = me(); if (!d || !uid) { KH.toast(noDb()); return false; }
  await loadMySub(); if (MYSUB === null) { KH.toast(noDb()); return false; }     // không đọc được bản trên db → không ghi đè
  const next = clone(MYSUB || {}); next.name = myName(); next.cls = QL.MYCLS.id || ''; next.cn = QL.MYCLS.name || ''; next.units = next.units || {};
  const cur = next.units[u.id] || {items: []}; mut(cur); cur.at = Date.now(); cur.ut = KH.uTitle(u); cur.rep = QL.report(u); next.units[u.id] = cur; next.t = Date.now();
  try { await d.doc(`sub/${uid}`).set(next); MYSUB = next; return true; } catch (e) { KH.toast(noDb() + (e?.code ? ` (${e.code})` : '')); return false; }
}
/* các mô-đun khác (nhật ký, bài viết) gửi một bài lẻ: thêm vào bài nộp của bài đó, không thay */
KH.submit = async (title, text, uid) => {
  const u = KH.B.unitById[uid] || R.u; if (!u || !String(text).trim()) return;
  const ok = await writeSub(u, cur => { cur.items = (cur.items || []).concat({k: 'x:' + gen(), title: String(title).slice(0, 200), q: '', text: String(text).slice(0, 8000)}); });
  if (ok) KH.toast(tx('📤 Đã nộp cho giáo viên', '📤 Topshirildi')); KH.emit('side');
};
const actTitle = (u, k) => { const a = QL.acts(u).find(x => x.k === k || x.items.includes(k)); return a?.title || ''; };

/* ---------- tab ---------- */
function clsField() {
  const c = QL.MYCLS, L = QL.ROSTER.filter(r => !r.old || true);
  const f = L.length ? `<select data-g="cls" style="max-width:220px"><option value="">${tx('— chọn lớp —', '— tanlang —')}</option>${L.map(r => `<option value="${esc(r.id)}"${r.id === c.id ? ' selected' : ''}>${esc(r.name)}</option>`).join('')}</select>`
    : `<input type="text" data-g="clsin" maxlength="40" value="${esc(c.name)}" placeholder="11A1" style="max-width:140px"> <span class="hint">${tx('(giáo viên chưa tạo danh sách lớp, hãy ghi đúng tên lớp)', '(nomini yozing)')}</span>`;
  return `<div class="row"><label><b>🏫 ${tx('Lớp của em', 'Guruhingiz')}</b></label>${f}</div>${!c.id && !c.name ? `<p class="hint">⚠ ${tx('Hãy chọn lớp để thấy đúng bài, hạn nộp và câu trả lời thầy cô dành cho lớp em.', 'Guruhni tanlang.')}</p>` : ''}`;
}
function show(pane) {
  const u = R.u; loadFaq().then(() => { if (TABK() === 'in' && pane.dataset.faqv !== String(faqAt)) { pane.dataset.faqv = faqAt; show(pane); } });
  let h = '';
  if (isT()) h += `<div class="note">🏫 ${tx('Bạn đang là <b>giáo viên</b>. Câu hỏi và bài nộp của học sinh được tập hợp trong <b>Lớp học số</b> (hộp câu hỏi, bài nộp, bức tường lớp, bảng nhóm). Tab này là những gì học sinh nhìn thấy.', 'Siz oʻqituvchisiz. Savollar va ishlar Raqamli sinfda.')}<div class="row"><button class="btn" data-g="opencls">🎓 ${tx('Mở Lớp học số', 'Raqamli sinf')}</button></div></div>`;
  h += `<p class="hint">${tx('Sổ tay là riêng tư. Giáo viên chỉ thấy những gì em chủ động gửi: thắc mắc và bài làm của bài này.', 'Daftar shaxsiy. Oʻqituvchi faqat yuborganingizni koʻradi.')}</p>${clsField()}${QL.assignHTML(u)}`;
  if (!db()) h += `<p class="hint">⚠ ${esc(noDb())} ${tx('Mọi thứ vẫn lưu trên máy này.', '')}</p>`;
  if (!u) { pane.innerHTML = h + `<div class="empty">${tx('Mở một bài để gửi câu hỏi và nộp bài.', 'Darsni oching.')}</div>`; return; }
  /* thắc mắc */
  const reds = (KH.unitMarks ? KH.unitMarks(u) : []).filter(m => m.c === 'r');
  h += `<h4 class="sh">❓ ${tx('Thắc mắc của em', 'Savollaringiz')}</h4>`;
  if (reds.length) h += `<p class="hint">${tx('Các chỗ em đánh dấu 🔴 trong bài:', '🔴 belgilaringiz:')}</p>` + reds.map(m => `<div class="note r"><q>${esc(snip(m.text, 120))}</q>${m.note ? esc(m.note) : ''}<div class="row">${m.sent ? `<span class="hint">${String(m.sent).startsWith('anon') ? tx('📮 Đã gửi ẩn danh', '📮 Anonim yuborildi') : tx('✉ Đã gửi kèm tên', '✉ Yuborildi')}</span>` : `<button class="ib" data-g="red-anon" data-id="${m.id}">📮 ${tx('Gửi ẩn danh', 'Anonim')}</button><button class="ib" data-g="red-named" data-id="${m.id}">✉ ${tx('Gửi kèm tên', 'Ism bilan')}</button>`}</div></div>`).join('');
  h += `<label class="hint">${tx('Câu hỏi khác', 'Boshqa savol')}</label><textarea data-g="qfree" style="min-height:60px" placeholder="${tx('Em muốn hỏi thầy cô điều gì về bài này?', 'Savolingiz…')}"></textarea><div class="row"><label><input type="checkbox" data-g="qanon" checked> 🙈 ${tx('Gửi ẩn danh', 'Anonim')}</label><button class="btn" data-g="qsend">${tx('Gửi câu hỏi', 'Yuborish')}</button></div><p class="hint">${tx('Ẩn danh: giáo viên chỉ thấy câu hỏi và lớp, không thấy tên em. Câu trả lời (nếu có) được công bố chung cho cả lớp, ngay bên dưới.', 'Anonim: oʻqituvchi ismingizni koʻrmaydi.')}</p>`;
  const myAnon = ANONQ.filter(x => x.u === u.id), myNamed = (R.MYQ || []).filter(q => q.u === u.id && !q.anon);
  if (myAnon.length || myNamed.length) h += myAnon.map(x => { const f = FAQ[x.id]; return `<div class="note"><small>📮 ${tx('Ẩn danh', 'Anonim')} · ${fDT(x.t)}</small>${x.quote ? `<q>${esc(snip(x.quote, 100))}</q>` : ''}<div>${esc(x.q)}</div>${f?.a ? `<div class="msg ai" data-l="${tx('Giáo viên · trả lời chung', 'Oʻqituvchi · umumiy javob')}">${esc(f.a)}</div>` : `<div class="row"><small class="hint">${tx('chờ trả lời', 'javob kutilmoqda')}</small><button class="ib" data-g="anon-del" data-id="${esc(x.id)}">↩ ${tx('Rút lại', 'Qaytarish')}</button></div>`}</div>`; }).join('')
    + myNamed.map(q => { const a = R.ANS?.[q.id]; return `<div class="note"><small>✉ ${tx('Kèm tên', 'Ism bilan')} · ${fDT(q.t)}</small>${q.quote ? `<q>${esc(snip(q.quote, 100))}</q>` : ''}<div>${esc(q.q)}</div>${a ? `<div class="msg ai" data-l="${tx('Giáo viên', 'Oʻqituvchi')}">${esc(a.a)}</div>` : `<small class="hint">${tx('chờ trả lời', 'javob kutilmoqda')}</small>`}</div>`; }).join('');
  const faqU = Object.entries(FAQ).filter(([id, f]) => f.u === u.id && f.a && !myAnon.some(x => x.id === id) && (!f.cls || !QL.MYCLS.id || f.cls === QL.MYCLS.id));
  if (faqU.length) h += `<h4 class="sh">💬 ${tx('Giáo viên đã trả lời cho cả lớp', 'Oʻqituvchi javoblari')}</h4>` + faqU.map(([, f]) => `<div class="note">${f.quote ? `<q>${esc(snip(f.quote, 100))}</q>` : ''}<div>${esc(f.q)}</div><div class="msg ai" data-l="${tx('Giáo viên', 'Oʻqituvchi')}">${esc(f.a)}</div></div>`).join('');
  /* nộp bài + báo cáo */
  const AW = QL.AW(); const items = Object.entries(AW).filter(([, v]) => v && v.u === u.id && v.text);
  const jr = (R.JR || []).filter(j => j.u === u.id);
  const sub = MYSUB?.units?.[u.id]; const legacy = (MYSUB?.items || []).filter(x => x.u === u.id); const fb = R.ANS?.['sub:' + u.id]; const rep = QL.report(u);
  h += `<h4 class="sh">📝 ${tx('Nộp bài và báo cáo học tập', 'Ish va hisobot')}</h4><div class="ql-rep">📊 ${tx('Báo cáo', 'Hisobot')}: ${QL.repLine(rep)}</div>`;
  h += items.length ? `<p class="hint">${tx('Chọn những bài làm em muốn nộp:', 'Topshiriladigan ishlar:')}</p>` + items.map(([k, v]) => `<label class="ql-subi"><input type="checkbox" data-subk="${esc(k)}" checked><span><b>${esc(snip(k.startsWith('after:') ? tx('Sau khi đọc', 'Oʻqigandan keyin') : (actTitle(u, k) || QL.blockText(u, k) || k), 70))}</b><br>${esc(snip(v.text, 140))}</span></label>`).join('') : `<p class="hint">${tx('Em chưa có câu trả lời hoạt động nào trong bài này. Hãy trả lời ngay trong trang sách, hoặc gửi bài làm khác ở dưới.', 'Hali javob yoʻq.')}</p>`;
  if (jr.length) h += `<p class="hint">📓 ${tx('Kèm mục nhật ký (không bắt buộc):', 'Kundalikdan:')}</p>` + jr.slice(-6).map(j => `<label class="ql-subi"><input type="checkbox" data-subj="${esc(j.id)}"><span>${esc(snip(j.text, 140))}</span></label>`).join('');
  h += `<details${items.length ? '' : ' open'}><summary class="hint">✍ ${tx('Bài làm khác', 'Boshqa ish')}</summary><input type="text" data-g="xt" placeholder="${tx('Tiêu đề bài làm', 'Sarlavha')}"><textarea data-g="xx" style="margin-top:6px;min-height:70px"></textarea></details>`;
  h += `<label class="hint">${tx('Lời nhắn cho giáo viên (không bắt buộc)', 'Izoh')}</label><textarea data-g="note" style="min-height:50px">${esc(sub?.note || '')}</textarea>`;
  if (sub || legacy.length) h += `<p class="hint">✓ ${tx('Đã nộp', 'Topshirildi')} ${fDT(sub?.at || Math.max(...legacy.map(x => x.t || 0)))} · ${(sub?.items?.length || 0) + legacy.length} ${tx('bài', 'ish')}${sub ? '' : ''}</p>`;
  if (fb) h += `<div class="msg ai" data-l="${tx('Giáo viên · nhận xét bài nộp', 'Oʻqituvchi fikri')}">${esc(fb.a)}</div>`;
  h += `<div class="row"><button class="btn" data-g="submit">${sub ? tx('📤 Nộp lại cho giáo viên', '📤 Qayta topshirish') : tx('📤 Nộp cho giáo viên', '📤 Topshirish')}</button></div>`;
  pane.innerHTML = h;
}
const tIn = KH.tabs.find(t => t.k === 'in'); if (tIn) tIn.show = show; else KH.addTab('in', 't_in', show);

/* ---------- sự kiện ---------- */
$('#pane').addEventListener('click', async e => {
  const b = e.target.closest('[data-g]'); if (!b || /^(SELECT|TEXTAREA|INPUT)$/.test(b.tagName)) return; const a = b.dataset.g, u = R.u;
  if (a === 'opencls') { KH.go('cls', {id: u?.id}); return; }
  if (a === 'red-anon' || a === 'red-named') { const m = KH.unitMarks(u).find(x => x.id === b.dataset.id); if (!m) return; const q = m.note || tx('(Em chưa hiểu chỗ này)', '(Tushunmadim)'); const id = a === 'red-anon' ? await QL.sendAnon(q, m.text, m.k) : await QL.sendNamed(q, m.text, m.k); if (id) { m.sent = (a === 'red-anon' ? 'anon:' : 'qa:') + id; KH.persist('nb', R.NB); KH.side(); } return; }
  if (a === 'qsend') { const ta = $('#pane [data-g="qfree"]'); const q = ta.value.trim(); if (!q) { ta.focus(); return; } const an = $('#pane [data-g="qanon"]').checked; const id = an ? await QL.sendAnon(q, '', '') : await QL.sendNamed(q, '', ''); if (id) KH.side(); return; }
  if (a === 'anon-del') { const id = b.dataset.id; if (!await QL.hoi(tx('Rút lại câu hỏi ẩn danh này?', 'Savol qaytarib olinsinmi?'), {ok: tx('Rút lại', 'Qaytarish')})) return; try { await db()?.doc(`anon/${id}`).delete(); } catch (x) {} ANONQ = ANONQ.filter(x => x.id !== id); KH.ls.set('anon', ANONQ); KH.side(); return; }
  if (a === 'submit') {
    if (!u) return; const AW = QL.AW();
    const its = $$('#pane [data-subk]').filter(x => x.checked).map(x => x.dataset.subk).filter(k => AW[k]?.text).map(k => ({k, title: k.startsWith('after:') ? tx('Sau khi đọc', 'Oʻqigandan keyin') : actTitle(u, k), q: k.startsWith('after:') ? '' : QL.blockText(u, k).slice(0, 400), text: AW[k].text}));
    $$('#pane [data-subj]').filter(x => x.checked).forEach(x => { const j = (R.JR || []).find(y => y.id === x.dataset.subj); if (j) its.push({k: 'jr:' + j.id, title: tx('Nhật ký', 'Kundalik'), q: '', text: j.text}); });
    const xt = $('#pane [data-g="xt"]')?.value.trim(), xx = $('#pane [data-g="xx"]')?.value.trim(); if (xx) its.push({k: 'x:' + gen(), title: xt || tx('Bài làm', 'Ish'), q: '', text: xx.slice(0, 8000)});
    const note = $('#pane [data-g="note"]')?.value.trim().slice(0, 1000) || '';
    if (!its.length && !note) { KH.toast(tx('Chọn hoặc viết ít nhất một bài làm để nộp.', 'Ish tanlang.')); return; }
    if (!QL.MYCLS.id && !QL.MYCLS.name) KH.toast(tx('Em chưa chọn lớp — bài vẫn được nộp, nhưng hãy chọn lớp để thầy cô dễ tìm.', 'Guruhni tanlang.'));
    const keep = new Set(its.map(x => x.k));
    const ok = await writeSub(u, cur => { cur.note = note; cur.items = [...(cur.items || []).filter(x => !keep.has(x.k)), ...its]; });   // giữ mọi bài đã nộp trước, chỉ thay bài trùng khoá
    if (ok) { KH.toast(tx('📤 Đã nộp cho giáo viên', '📤 Topshirildi')); KH.side(); }
  }
});
$('#pane').addEventListener('change', e => {
  const a = e.target.dataset?.g;
  if (a === 'cls') { const r = QL.ROSTER.find(x => x.id === e.target.value); QL.saveMyCls({id: r?.id || '', name: r?.name || ''}); }
  if (a === 'clsin') QL.saveMyCls({id: '', name: e.target.value.trim()});
});
})();
