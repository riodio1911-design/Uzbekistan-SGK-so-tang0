/* KHUNG · Lớp III: gọi AI (claude.use("sample")), giải nghĩa, dịch, các con đường trải nghiệm neo vào đoạn văn, nhân vật AI.
   Mọi nội dung phương pháp (tên con đường, vai AI, lời nhắc, nguyên tắc) lấy từ window.GOI. */
(() => {
'use strict';
const KH = window.KH, {$, $$, esc, snip} = KH.u, R = KH.R, G = () => window.GOI || {};
const AI = KH.ai = {};
const langName = () => KH.lang === 'uz' ? 'Uzbek (Latin script)' : 'Vietnamese';
const errText = e => e?.code === 'rate_limited' ? KH.tx('⏳ AI đang bận, thử lại sau ít phút.', '⏳ AI band.') : e?.code === 'not_granted' ? KH.t('noai') : '⚠ ' + (e?.message || 'AI');
/* stream vào el; trả về chữ hoặc null */
AI.ask = async (prompt, el, opts = {}) => {
  const s = KH.cap.sample; if (!s) { if (el) el.textContent = KH.t('noai'); return null; }
  if (el) el.textContent = '…';
  try { const r = await s(prompt, {onText: ({text}) => { if (el) el.textContent = text; }, ...opts}); if (el) el.textContent = r.text; return r.text; }
  catch (e) { if (el) el.textContent = errText(e); return null; }
};
const guard = () => G().nguyenTac ? G().nguyenTac() : `Reply in ${langName()}. Rely only on the supplied text.`;
const ctxOf = (u, k, max = 9000) => { const b = k && KH.B.blockAt(u, k); const near = b ? `FOCUS PASSAGE (page ${k.split(':')[0]}):\n${KH.B.readable(b)}\n\n` : ''; return near + `UNIT "${u.title}" (pages ${u.p[0]}–${u.p[1]}):\n` + KH.B.unitText(u, max); };

AI.explain = async text => {
  const body = KH.dialog('💡 ' + KH.t('explain'), `<div class="role">${esc(KH.tx('Vai của AI: giải nghĩa (chỉ hỗ trợ) – từ khó, điển cố, bối cảnh', 'AI roli: izoh – qiyin soʻz, ishora, kontekst'))}</div><blockquote class="src">${esc(text)}</blockquote><div class="msg ai" data-l="AI" id="xo"></div>`);
  await AI.ask(`${guard()}\n\nLEVEL-2 TASK (explanation only): Explain the difficult words, archaic or dialect forms, allusions and historical context in the passage so the student can read it on their own. Do not interpret its emotional meaning. Short bullet lines.\n\nPASSAGE:\n${text}\n\n${ctxOf(R.u, null, 4000)}`, body.querySelector('#xo'));
};
AI.translate = async text => {
  const body = KH.dialog('🌐 ' + KH.t('trans'), `<blockquote class="src">${esc(text)}</blockquote><div class="tag-ai">${esc(KH.t('trAI'))}</div><div class="msg ai" id="to"></div>`);
  await AI.ask(`Translate this textbook passage (original language: ${KH.cfg.lang_src || 'uz'}) into natural Vietnamese. Keep proper names. If it is verse, keep the lines. Output only the translation.\n\n${text}`, body.querySelector('#to'));
};

/* ---------- kế hoạch con đường cho từng bài: gói tự chọn + giáo viên bật/tắt (cfg/<bài> trong db) ---------- */
const CFG = {}; const cfgKey = u => 'cfg:' + u.id;
async function loadCfg(u) {
  if (CFG[u.id] !== undefined) return; CFG[u.id] = KH.ls.get(cfgKey(u)) || null;
  const {db} = KH.cap; if (!db) return;
  try { const s = await db.doc(`cfg/${u.id}`).get(); if (s.exists) { CFG[u.id] = s.data(); KH.ls.set(cfgKey(u), CFG[u.id]); } } catch (e) {}
}
async function saveCfg(u, c) {
  CFG[u.id] = c; KH.ls.set(cfgKey(u), c); const {db} = KH.cap;
  if (db && KH.cap.isT) { try { await db.doc(`cfg/${u.id}`).set(c); KH.toast('✓ ' + KH.tx('Đã lưu cho cả lớp', 'Saqlandi')); } catch (e) { KH.toast('⚠ ' + (e?.code || '')); } }
  KH.reRender();
}
const PLANS = {};
AI.plan = u => {
  if (!u) return [];
  if (!PLANS[u.id]) PLANS[u.id] = (G().chonDuong?.(u) || []);
  const c = CFG[u.id] || {}; let out = PLANS[u.id].map(o => ({...o}));
  for (const a of c.add || []) if (!out.some(o => o.n === a.n)) out.push({...a});
  out = out.filter(o => !(c.del || []).includes(o.n));
  for (const o of out) o.on = !(c.off || []).includes(o.n);
  return out.sort((a, b) => { const [an, aj] = a.k.split(':').map(Number), [bn, bj] = b.k.split(':').map(Number); return an - bn || aj - bj || a.n - b.n; });
};
const P = n => (G().conDuong || []).find(p => p.n === n);
KH.anchors = u => AI.plan(u).map(o => ({...o, label: `${o.n} · ${KH.L2(P(o.n)?.ten)}`, title: KH.L2(P(o.n)?.why)}));
KH.on('unit', async u => { const had = CFG[u.id] !== undefined; await loadCfg(u); if (!had && CFG[u.id]) KH.reRender(); });
KH.on('db', () => { for (const k in CFG) delete CFG[k]; if (R.u) loadCfg(R.u).then(() => KH.reRender()); });

/* ---------- tab "✦ Trải nghiệm" ---------- */
KH.addTab('path', 't_path', pane => {
  const u = R.u; const g = G(); if (!u || !g.conDuong) { pane.innerHTML = `<div class="empty">${esc(KH.tx('Mở một bài để xem các con đường trải nghiệm.', 'Darsni oching.'))}</div>`; return; }
  const plan = AI.plan(u).filter(o => o.on || KH.cap.isT), done = R.PROG[u.id]?.p || {};
  let h = `<p class="principle">${KH.L2(g.nguyenTacHS || '')}</p><p class="hint">${esc(KH.tx(`Bài này có ${plan.filter(o => o.on).length} con đường, đặt ngay ở đoạn văn phù hợp (chip ✦ trong trang).`, `${plan.length} ta yoʻl.`))}</p>`;
  for (const o of plan) { const p = P(o.n); h += `<div class="card${done[o.n] ? ' done' : ''}${o.on ? '' : ' off'}" role="button" tabindex="0" data-path="${o.n}" data-k="${o.k}"><span class="n">${o.n}</span><b>${esc(KH.L2(p.ten))}</b><span>${esc(KH.L2(p.mo))}</span><em>${KH.t('pg')} ${o.k.split(':')[0]} · ${esc(KH.L2(p.why))} · ${esc(p.ma)}</em>${KH.cap.isT ? `<label class="hint" data-sw="${o.n}"><input type="checkbox" ${o.on ? 'checked' : ''}> ${esc(KH.tx('hiện cho HS', 'koʻrsatish'))}</label>` : ''}</div>`; }
  if (KH.cap.isT) { const miss = g.conDuong.filter(p => !plan.some(o => o.n === p.n)); if (miss.length) h += `<p class="hint">${esc(KH.tx('Thêm con đường (neo vào đoạn đang xem):', 'Qoʻshish:'))}</p>` + miss.map(p => `<button class="ib" data-addp="${p.n}">＋ ${p.n}. ${esc(KH.L2(p.ten))}</button> `).join(''); }
  h += `<h4 class="sh">✍ ${esc(KH.tx('Viết và nhận phản hồi', 'Yozish va fikr olish'))}</h4><p class="hint">${esc(KH.tx('AI nhận xét theo tiêu chí (luận điểm, dẫn chứng, cấu trúc, diễn đạt), không viết thay em.', 'AI mezonlar boʻyicha fikr beradi, siz uchun yozmaydi.'))}</p><button class="btn ghost" data-write>${esc(KH.tx('Mở bài viết', 'Yozishni ochish'))}</button>`;
  pane.innerHTML = h;
}, true);
$('#pane').addEventListener('click', async e => {
  const sw = e.target.closest('[data-sw]'); if (sw) { e.stopPropagation(); if (e.target.tagName !== 'INPUT') return; const n = +sw.dataset.sw, c = JSON.parse(JSON.stringify(CFG[R.u.id] || {})); const off = new Set(c.off || []); e.target.checked ? off.delete(n) : off.add(n); c.off = [...off]; await saveCfg(R.u, c); return; }
  const ad = e.target.closest('[data-addp]'); if (ad) { const n = +ad.dataset.addp, c = JSON.parse(JSON.stringify(CFG[R.u.id] || {})); const k = curBlockK(); c.add = [...(c.add || []).filter(a => a.n !== n), {n, k}]; c.del = (c.del || []).filter(x => x !== n); await saveCfg(R.u, c); return; }
  if (e.target.closest('[data-write]')) { AI.write(); return; }
  const c = e.target.closest('.card[data-path]'); if (c) AI.openPath(+c.dataset.path, c.dataset.k);
});
$('#pane').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.card[data-path]')) { e.preventDefault(); e.target.click(); } });
$('#main').addEventListener('click', e => { const c = e.target.closest('.chip[data-path]'); if (c) { e.stopPropagation(); AI.openPath(+c.dataset.path, c.dataset.k); } });
function curBlockK() { const els = $$('#main .pbody:not(.sr) .blk[data-k], #main .page'); for (const el of els) if (el.getBoundingClientRect().top > 60) return el.dataset.k || (el.dataset.n + ':0'); return R.u.pages[0].n + ':0'; }
AI.pickPath = S => {
  const body = KH.dialog('✦ ' + KH.tx('Chọn con đường cho đoạn này', 'Yoʻlni tanlang'), `<blockquote class="src">${esc(snip(S.text, 300))}</blockquote>` + (G().conDuong || []).map(p => `<div class="card" data-pp="${p.n}"><span class="n">${p.n}</span><b>${esc(KH.L2(p.ten))}</b><span>${esc(KH.L2(p.mo))}</span></div>`).join(''));
  body.onclick = e => { const c = e.target.closest('[data-pp]'); if (c) AI.openPath(+c.dataset.pp, S.k, S.text); };
};

/* ---------- mở một con đường ---------- */
function markDone(n) { const id = R.u.id; R.PROG[id] = R.PROG[id] || {}; R.PROG[id].p = Object.assign(R.PROG[id].p || {}, {[n]: Date.now()}); KH.persist('prog', R.PROG); KH.emit('side'); }
AI.openPath = (n, k, quote) => {
  const p = P(n), u = R.u; if (!p || !u) return;
  const b = k && KH.B.blockAt(u, k); const passage = quote || (b ? KH.B.readable(b) : '');
  const head = `<div class="role">${esc(p.ma)} · ${esc(KH.tx('Vai của AI', 'AI roli'))}: ${esc(KH.L2(p.vai))}</div><p class="principle">${KH.L2(G().nguyenTacHS || '')}</p>` + (passage ? `<blockquote class="src">${esc(snip(passage, 900))}</blockquote>` : '') +
    `<ul class="hint">${(p.cauHoi || []).map(q => `<li>${esc(KH.L2(q))}</li>`).join('')}</ul>`;
  const body = KH.dialog(`✦ ${n}. ${KH.L2(p.ten)}`, head + `<div id="pw"></div>`); const box = body.querySelector('#pw');
  ({chat: chatUI, nhanvat: charUI, nghe2: listenUI, viet: writeUI}[p.kieu] || chatUI)(box, p, u, k, passage);
};
function chatUI(box, p, u, k, passage, sys) {
  const hist = []; box.innerHTML = `<div id="cv"></div><textarea id="ci" placeholder="${esc(KH.tx('Em viết ở đây… (em viết trước, AI hỏi sau)', 'Shu yerga yozing…'))}"></textarea>
    <div class="row"><button class="btn" id="cs">${esc(KH.t('send'))}</button>${micBtn()}<button class="btn ghost" id="cj">${esc(KH.tx('Lưu vào nhật ký', 'Kundalikka saqlash'))}</button></div>`;
  const cv = box.querySelector('#cv'), ci = box.querySelector('#ci');
  const prompt = () => `${guard()}\n\n${sys || p.task}\n\n${ctxOf(u, k)}\n\nCONVERSATION SO FAR:\n${hist.map(m => (m.r === 'me' ? 'STUDENT: ' : 'AI: ') + m.t).join('\n')}\n\nReply in ${langName()}.`;
  const turn = async () => { const el = document.createElement('div'); el.className = 'msg ai'; el.dataset.l = 'AI · ' + KH.L2(p.vai); cv.append(el); const t = await AI.ask(prompt(), el); if (t) hist.push({r: 'ai', t}); };
  box.querySelector('#cs').onclick = async () => { const v = ci.value.trim(); if (!v) return; hist.push({r: 'me', t: v}); cv.insertAdjacentHTML('beforeend', `<div class="msg me" data-l="${esc(KH.t('you'))}">${esc(v)}</div>`); ci.value = ''; await turn(); };
  box.querySelector('#cj').onclick = () => { const mine = hist.filter(m => m.r === 'me').map(m => m.t).join('\n\n') || ci.value.trim(); if (mine) { KH.saveJr(p.n, mine); markDone(p.n); } };
  wireMic(box);
  if (p.n === 1 || p.k === 'atmo' || p.k === 'lang') turn();   // các vai "dựng khung cảnh", "người dẫn" mở lời trước
}
function charUI(box, p, u, k, passage) {
  const list = (KH.B.characters[u.id] || []);
  const start = nv => {
    box.innerHTML = `<div class="tag-ai">🎭 ${esc(KH.tx('Lời thoại mô phỏng do AI sáng tạo, không phải trích nguyên tác', 'AI yaratgan taqlid nutq, asl matndan iqtibos emas'))}</div>`; const inner = document.createElement('div'); box.append(inner);
    chatUI(inner, {...p, vai: nv.n}, u, k, passage, (G().nhanVatPrompt ? G().nhanVatPrompt(nv, u, '') : p.task).replace(/\n\nTEXT:\n$/, ''));
  };
  const gate = `<label class="row"><input type="checkbox" id="rd"> ${esc(KH.tx('Em đã đọc đoạn gốc (nhân vật chỉ mở sau khi đọc)', 'Asl parchani oʻqidim'))}</label>`;
  box.innerHTML = gate + `<p class="hint">${esc(KH.tx('Chọn nhân vật em muốn trò chuyện:', 'Qahramonni tanlang:'))}</p><div class="row" id="nvs">${list.map((c, i) => `<button class="ib" data-nv="${i}" disabled>${esc(KH.L2(c.n))}</button>`).join('')}<input type="text" id="nvx" placeholder="${esc(KH.tx('…hoặc gõ tên nhân vật', '…yoki ism'))}" style="max-width:200px" disabled><button class="ib" id="nvgo" disabled>→</button></div>`;
  box.querySelector('#rd').onchange = e => box.querySelectorAll('#nvs [disabled], #nvs input').forEach(x => x.disabled = !e.target.checked);
  box.onclick = e => { const b = e.target.closest('[data-nv]'); if (b && !b.disabled) start(list[+b.dataset.nv]); if (e.target.id === 'nvgo') { const v = box.querySelector('#nvx').value.trim(); if (v) start({n: v}); } };
}
function listenUI(box, p, u, k, passage) {
  box.innerHTML = `<p class="hint">${esc(KH.tx('Nghe hai cách đọc diễn cảm khác nhau. Không có cách nào là “đúng”.', 'Ikki xil ifodali oʻqishni tinglang.'))}</p>
    <div class="row"><button class="btn ghost" data-r="0.8">🔊 ${esc(KH.tx('Cách đọc A · chậm, lắng', 'A · sekin'))}</button><button class="btn ghost" data-r="1.15">🔊 ${esc(KH.tx('Cách đọc B · nhanh, dồn nén', 'B · tez'))}</button></div>
    <div id="lw"></div>`;
  box.querySelectorAll('[data-r]').forEach(b => b.onclick = () => KH.say(passage, {rate: +b.dataset.r}));
  chatUI(box.querySelector('#lw'), p, u, k, passage);
}
function writeUI(box, p, u, k, passage) {
  const opts = p.n === 'w' ? [['Đoạn cảm nhận', 'Taassurot'], ['Phân tích tâm lý nhân vật', 'Qahramon ruhiyati'], ['So sánh hai nhân vật / tác phẩm', 'Qiyoslash'], ['Phân tích ngôn ngữ nghệ thuật', 'Badiiy til tahlili']] : p.n === 7 ? [['Thư gửi nhân vật', 'Qahramonga maktub'], ['Vài dòng về chi tiết em nhớ nhất', 'Eng esda qolgan tafsilot'], ['Kể về một người khiến em liên tưởng', 'Sizga kimnidir eslatdi'], ['Đoạn em yêu thích và lý do', 'Sevimli parcha va sababi']] : [['Trang bị mất: cảnh trước/sau', 'Yoʻqolgan sahifa'], ['Kể từ góc nhìn nhân vật khác', 'Boshqa nigoh'], ['Viết tiếp một kết thúc khác', 'Boshqa yakun']];
  box.innerHTML = `<div class="row">${opts.map((o, i) => `<label><input type="radio" name="wo" value="${i}" ${i ? '' : 'checked'}> ${esc(KH.L2(o))}</label>`).join(' ')}</div>
    ${p.n === 5 ? `<div class="tag-ai">✎ ${esc(KH.L2(G().nhanSangTao || ''))}</div>` : ''}<textarea id="wt" style="min-height:160px" placeholder="${esc(KH.tx('Bài của em…', 'Ishingiz…'))}"></textarea>
    <div class="row"><button class="btn ghost" id="wi">💡 ${esc(KH.tx('Gợi ý khởi đầu', 'Gʻoyalar'))}</button><button class="btn ghost" id="wf">✦ ${esc(KH.tx('Nhận phản hồi', 'Fikr olish'))}</button>${micBtn()}<button class="btn" id="ws">${esc(KH.tx('Lưu vào nhật ký', 'Saqlash'))}</button><button class="btn ghost" id="wsub">📤</button></div><div class="msg ai" id="wo" hidden></div>`;
  const out = box.querySelector('#wo'), ta = box.querySelector('#wt'); const kind = () => KH.L2(opts[+box.querySelector('[name=wo]:checked').value]) + (document.querySelector('#wq')?.value ? ' — ' + document.querySelector('#wq').value : '');
  box.querySelector('#wi').onclick = () => { out.hidden = false; AI.ask(`${guard()}\n\n${p.task}\n\nThe student chose: ${kind()}. Give 3 short starting ideas rooted in concrete details of the text. Never write the piece.\n\n${ctxOf(u, k)}`, out); };
  box.querySelector('#wf').onclick = () => { if (!ta.value.trim()) { ta.focus(); return; } out.hidden = false; AI.ask(`${guard()}\n\n${G().vietPhanHoi?.() || ''}\nThe student's piece (${kind()}):\n"""${ta.value.trim()}"""\n\n${ctxOf(u, k, 6000)}`, out); };
  box.querySelector('#ws').onclick = () => { if (ta.value.trim()) { KH.saveJr(p.n, `[${kind()}]\n${ta.value.trim()}`); markDone(p.n); } };
  box.querySelector('#wsub').onclick = () => { if (ta.value.trim()) KH.submit(kind() + ' · ' + KH.uTitle(u), ta.value.trim()); };
  wireMic(box);
}
AI.write = () => {
  const u = R.u; const qs = KH.B.blocks(u).filter(x => x.b.t === 'q' || (x.b.t === 'p' && /^\s*\d+[.)]\s/.test(x.tx) && x.tx.length < 300)).slice(0, 30);
  const body = KH.dialog('✍ ' + KH.tx('Viết và nhận phản hồi', 'Yozish'), `${qs.length ? `<select id="wq"><option value="">${esc(KH.tx('— Chọn câu hỏi của sách (tuỳ chọn) —', '— Savol —'))}</option>${qs.map(x => `<option>${esc(snip(x.tx, 140))}</option>`).join('')}</select>` : ''}<div id="pw"></div>`);
  writeUI(body.querySelector('#pw'), {n: 'w', task: 'Help the student write about the work.', cauHoi: []}, u, null, '');
};

/* ---------- đọc chính tả ---------- */
const micBtn = () => KH.cap.dict ? `<button class="ib" data-mic>🎤</button>` : '';
function wireMic(box) {
  const m = box.querySelector('[data-mic]'); if (!m) return; const ta = box.querySelector('textarea'); const d = KH.cap.dict;
  m.onclick = () => {
    if (m.dataset.on) { d.stop().catch(() => {}); return; }
    d.start().catch(() => {}); m.dataset.on = 1; m.textContent = '● ' + KH.tx('Đang nghe', 'Tinglanmoqda');
    const offF = d.onFinal(({text}) => { ta.value += (ta.value && !/\s$/.test(ta.value) ? ' ' : '') + text; });
    const offS = d.onState(({state}) => { if (state === 'idle') { delete m.dataset.on; m.textContent = '🎤'; try { offF?.(); offS?.(); } catch (x) {} } });
  };
}
})();
