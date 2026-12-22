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

/* ---------- kế hoạch con đường cho từng bài: gói tự chọn + giáo viên bật/tắt/bỏ/thêm, theo lớp ----------
   db như bản mẫu: cfg/<bài>@<lớp> (riêng lớp) rồi cfg/<bài> (mọi lớp) = {hooks:{n:{page,j,why}}, add:[n|{n,k}], del:[n], off:[n], world, by, t} */
const CFG = {}, CFGSRC = {}; const clsNow = () => KH.QL?.clsNow?.() || KH.hd?.clsNow?.() || ''; const cfgKey = u => 'cfg:' + u.id + (clsNow() ? '@' + clsNow() : '');
async function loadCfg(u) {
  if (CFG[u.id] !== undefined) return; CFG[u.id] = KH.ls.get(cfgKey(u)) || null;
  const {db} = KH.cap; if (!db) return; const c = clsNow();
  try {
    let s = c ? await db.doc(`cfg/${u.id}@${c}`).get() : null; CFGSRC[u.id] = s?.exists ? 'cls' : 'all';
    const planF = d => d && ['hooks', 'add', 'del', 'off'].some(f => f in d);
    let d = s?.exists ? s.data() : null;
    if (!d || !planF(d)) { const g = await db.doc(`cfg/${u.id}`).get(); const gd = g.exists ? g.data() : null; d = d ? {...(gd || {}), ...d} : gd; }   // tài liệu lớp chỉ có world (do Lớp học số ghi) → lấy kế hoạch chung
    CFG[u.id] = d; KH.ls.set(cfgKey(u), CFG[u.id]);
  } catch (e) {}
}
async function saveCfg(u, c) {
  CFG[u.id] = c; KH.ls.set(cfgKey(u), c); const {db} = KH.cap; const cl = clsNow();
  if (db && KH.cap.isT) { try { await db.doc(cl ? `cfg/${u.id}@${cl}` : `cfg/${u.id}`).set(c); CFGSRC[u.id] = cl ? 'cls' : 'all'; KH.toast('✓ ' + KH.tx('Đã lưu', 'Saqlandi') + ' · ' + (cl ? (KH.QL.clsName(cl) || cl) : KH.tx('mọi lớp', 'barcha'))); } catch (e) { KH.toast('⚠ ' + (e?.code || '')); } }
  KH.reRender(); KH.emit('side');
}
const resetCfg = () => { for (const k in CFG) delete CFG[k]; if (R.u) loadCfg(R.u).then(() => { KH.reRender(); KH.emit('side'); }); };
KH.on('mycls', resetCfg); KH.on('tcls', resetCfg);
/* A-N-12: GV sửa ở máy khác → doc.js phát KH.on('cfg', {u, id, data}); bản @lớp thắng bản chung */
KH.on('cfg', ({u, id, data}) => {
  const c = clsNow(), mineCls = c && id === `${u}@${c}`;
  if (id.includes('@') && !mineCls) return;
  if (!mineCls && CFGSRC[u] === 'cls') return;
  if (mineCls && (!data || !['hooks', 'add', 'del', 'off'].some(f => f in data))) { delete CFG[u]; const uu = KH.B.unitById[u]; if (uu) loadCfg(uu).then(() => { KH.reRender(); KH.emit('side'); }); return; }
  CFG[u] = data; CFGSRC[u] = mineCls ? 'cls' : 'all'; const uu = KH.B.unitById[u]; if (uu) KH.ls.set(cfgKey(uu), data);
  if (R.u?.id === u) { KH.reRender(); KH.emit('side'); }
});
AI.cfgOf = u => CFG[u.id] || null; AI.loadCfg = loadCfg;
/* lưu tư liệu dẫn nhập mà không làm mất kế hoạch con đường đang áp dụng (dùng cho Lớp học số) */
AI.saveWorld = async (u, world) => { await loadCfg(u); const cf = JSON.parse(JSON.stringify(CFG[u.id] || {})); if (world) cf.world = world; else delete cf.world; await saveCfg(u, cf); };
const PLANS = {};
const hk = h => h && h.page != null ? h.page + ':' + (h.j || 0) : null;
AI.plan = u => {
  if (!u) return [];
  if (!PLANS[u.id]) PLANS[u.id] = (G().chonDuong?.(u) || []);
  const c = CFG[u.id] || {}; let out = PLANS[u.id].map(o => ({...o}));
  for (const a0 of c.add || []) { const a = typeof a0 === 'number' ? {n: a0} : {...a0}; const h = c.hooks?.[a.n]; a.k = a.k || hk(h) || out.find(o => o.n === a.n)?.k || PLANS[u.id][0]?.k || u.pages[0].n + ':0'; if (h?.why) a.why = h.why; const i = out.findIndex(o => o.n === a.n); if (i >= 0) { if (h) out[i] = {...out[i], ...a}; } else out.push(a); }
  for (const o of out) { const h = c.hooks?.[o.n]; if (h && hk(h)) { o.k = hk(h); if (h.why) o.why = h.why; } }
  out = out.filter(o => !(c.del || []).includes(o.n) && KH.B.blockAt(u, o.k) != null);
  for (const o of out) o.on = !(c.off || []).includes(o.n);
  return out.sort((a, b) => { const [an, aj] = a.k.split(':').map(Number), [bn, bj] = b.k.split(':').map(Number); return an - bn || aj - bj || a.n - b.n; });
};
const P = n => (G().conDuong || []).find(p => p.n === n);
KH.anchors = u => AI.plan(u).map(o => ({...o, label: `${o.n} · ${KH.L2(P(o.n)?.ten)}`, title: KH.L2(P(o.n)?.why)}));
let LASTC = null;
KH.on('unit', async u => { if (LASTC !== null && LASTC !== clsNow()) for (const x in CFG) delete CFG[x]; LASTC = clsNow(); const had = CFG[u.id] !== undefined; await loadCfg(u); if (!had && CFG[u.id]) KH.reRender(); });
KH.on('db', () => { for (const k in CFG) delete CFG[k]; if (R.u) loadCfg(R.u).then(() => KH.reRender()); });

/* ---------- tab "✦ Trải nghiệm" ---------- */
const worldOf = u => { const w = CFG[u.id]?.world; if (w) return w; const d = KH.B.world?.[u.id]; return d ? {text: KH.L2(d.text), ask: KH.L2(d.ask), ai: d.ai !== false, items: (d.items || []).map(x => ({...x, cap: KH.L2(x.cap)})), mac: 1} : null; };
const worldCount = w => w ? (w.text ? 1 : 0) + (w.items || []).length + (w.ask ? 1 : 0) : 0;
AI.worldOf = worldOf;
function clsCfgBar(u) {
  const QL = KH.QL; if (!QL) return ''; const L = (QL.list && QL.list.length ? QL.list : QL.ROSTER); const c = clsNow();
  if (!L.length) return `<p class="hint">🏫 ${esc(KH.tx('Chưa có danh sách lớp. Tạo lớp trong ⚙ Quản lý lớp để cấu hình riêng cho từng lớp.', 'Guruhlar yoʻq.'))} <a href="#" data-ql="mgr">⚙ ${esc(KH.tx('Quản lý lớp', 'Guruhlar'))}</a></p>`;
  return `<div class="note"><label>🎯 ${esc(KH.tx('Cấu hình bài này cho', 'Sozlama:'))} <select data-tcls style="width:auto"><option value="">${esc(KH.tx('Mọi lớp (mặc định)', 'Barcha guruhlar'))}</option>${L.map(r => `<option value="${esc(r.id)}"${r.id === c ? ' selected' : ''}>${esc(r.name)}</option>`).join('')}</select></label><br><small class="hint">${c ? (CFGSRC[u.id] === 'cls' ? esc(KH.tx('Lớp này đang dùng cấu hình riêng.', 'Alohida sozlama.')) + ` <a href="#" data-cfgreset>↺ ${esc(KH.tx('Dùng lại cấu hình chung', 'Umumiyga qaytish'))}</a>` : esc(KH.tx('Lớp này đang dùng cấu hình chung. Thay đổi bên dưới sẽ tạo cấu hình riêng cho lớp.', 'Umumiy sozlama.'))) : esc(KH.tx('Áp dụng cho các lớp chưa có cấu hình riêng.', 'Alohida sozlamasi yoʻq guruhlar uchun.'))}</small></div>`;
}
KH.addTab('path', 't_path', pane => {
  const u = R.u; const g = G(); if (!u || !g.conDuong) { pane.innerHTML = `<div class="empty">${esc(KH.tx('Mở một bài để xem các con đường trải nghiệm.', 'Darsni oching.'))}</div>`; return; }
  const T = KH.cap.isT, plan = AI.plan(u).filter(o => o.on || T), done = R.PROG[u.id]?.p || {}, W = worldOf(u);
  let h = (T ? clsCfgBar(u) : '') + `<p class="principle">${KH.L2(g.nguyenTacHS || '')}</p><p class="hint">${esc(KH.tx(`Bài này có ${plan.filter(o => o.on).length} con đường, đặt ngay ở đoạn văn phù hợp (chip ✦ trong trang).`, `${plan.length} ta yoʻl.`))}</p>`;
  for (const o of plan) { const p = P(o.n); h += `<div class="card${done[o.n] ? ' done' : ''}${o.on ? '' : ' off'}" role="button" tabindex="0" data-path="${o.n}" data-k="${o.k}"><span class="n">${o.n}</span><b>${esc(KH.L2(p.ten))}</b><span>${esc(KH.L2(p.mo))}</span><em>${KH.t('pg')} ${o.k.split(':')[0]} · ${esc(o.why || KH.L2(p.why))} · ${esc(p.ma)}</em>${p.k === 'world' && W && !T ? `<em>🎬 ${esc(KH.tx('Có tư liệu dẫn nhập của thầy cô', 'Oʻqituvchi materiallari bor'))}</em>` : ''}${T ? `<span class="row" style="margin:4px 0 0"><label class="hint" data-sw="${o.n}"><input type="checkbox" ${o.on ? 'checked' : ''}> ${esc(KH.tx('hiện cho HS', 'koʻrsatish'))}</label>${p.k === 'world' ? `<button class="ib" data-world>🎬 ${esc(KH.tx('Tư liệu dẫn nhập', 'Materiallar'))}${worldCount(W) ? ' · ' + worldCount(W) : ''}</button>` : ''}<button class="ib" data-delp="${o.n}">✕ ${esc(KH.tx('Bỏ con đường', 'Olib tashlash'))}</button></span>` : ''}</div>`; }
  if (T) {
    const miss = g.conDuong.filter(p => !plan.some(o => o.n === p.n)); if (miss.length) h += `<p class="hint">${esc(KH.tx('Thêm con đường (neo vào đoạn đang xem):', 'Qoʻshish:'))}</p>` + miss.map(p => `<button class="ib" data-addp="${p.n}">＋ ${p.n}. ${esc(KH.L2(p.ten))}</button> `).join('');
    h += `<div class="note" style="margin-top:10px"><button class="btn ghost" data-aiplan>✨ ${esc(KH.tx('AI chọn con đường cảm thụ cho bài', 'AI yoʻllarni tanlaydi'))}</button><p class="hint">${esc(KH.tx('AI đọc cả bài, chỉ chọn những con đường thật sự hợp với nội dung và neo đúng đoạn; thay lựa chọn hiện tại (lưu cho lớp đang chọn). Thầy cô vẫn bật/tắt, bỏ, thêm được.', 'AI butun darsni oʻqib, mos yoʻllarni tanlaydi.'))}</p><div id="planOut" class="hint"></div></div>`;
  }
  h += `<h4 class="sh">✍ ${esc(KH.tx('Viết và nhận phản hồi', 'Yozish va fikr olish'))}</h4><p class="hint">${esc(KH.tx('AI nhận xét theo tiêu chí (luận điểm, dẫn chứng, cấu trúc, diễn đạt), không viết thay em.', 'AI mezonlar boʻyicha fikr beradi, siz uchun yozmaydi.'))}</p><button class="btn ghost" data-write>${esc(KH.tx('Mở bài viết', 'Yozishni ochish'))}</button>`;
  pane.innerHTML = h;
}, true);
const cfgCopy = () => JSON.parse(JSON.stringify(CFG[R.u.id] || {}));
$('#pane').addEventListener('click', async e => {
  const sw = e.target.closest('[data-sw]'); if (sw) { e.stopPropagation(); if (e.target.tagName !== 'INPUT') return; const n = +sw.dataset.sw, c = cfgCopy(); const off = new Set(c.off || []); e.target.checked ? off.delete(n) : off.add(n); c.off = [...off]; await saveCfg(R.u, c); return; }
  const ad = e.target.closest('[data-addp]'); if (ad) { const n = +ad.dataset.addp, c = cfgCopy(); const k = curBlockK(); c.add = [...(c.add || []).filter(a => (a.n ?? a) !== n), {n, k}]; if (c.hooks) delete c.hooks[n]; c.del = (c.del || []).filter(x => x !== n); await saveCfg(R.u, c); return; }
  const dp = e.target.closest('[data-delp]'); if (dp) { e.stopPropagation(); const n = +dp.dataset.delp, c = cfgCopy(); c.del = [...new Set([...(c.del || []), n])]; c.add = (c.add || []).filter(a => (a.n ?? a) !== n); await saveCfg(R.u, c); return; }
  if (e.target.closest('[data-world]')) { e.stopPropagation(); AI.worldDialog(R.u); return; }
  if (e.target.closest('[data-aiplan]')) { aiPlan(R.u); return; }
  if (e.target.closest('[data-cfgreset]')) { e.preventDefault(); const c = clsNow(); if (!c || !await (KH.QL?.hoi || (m => Promise.resolve(true)))(KH.tx('Xoá cấu hình riêng của lớp này và dùng lại cấu hình chung?', 'Umumiyga qaytilsinmi?'))) return; try { await KH.cap.db.doc(`cfg/${R.u.id}@${c}`).delete(); } catch (x) {} resetCfg(); return; }
  if (e.target.closest('[data-write]')) { AI.write(); return; }
  const c = e.target.closest('.card[data-path]'); if (c && !e.target.closest('button,label,input,select')) AI.openPath(+c.dataset.path, c.dataset.k);
});
$('#pane').addEventListener('change', e => { if (e.target.matches('[data-tcls]')) { const v = e.target.value; KH.ls.set('tcls', v); if (KH.CL) KH.CL.cls = v; KH.emit('tcls', v); } });
/* ✨ AI chọn con đường (như aiPlan của mẫu): trả lời JSON, neo bằng câu trích chính xác */
async function aiPlan(u) {
  const out = $('#planOut'); const S = KH.cap.sample; if (!S) { if (out) out.textContent = KH.t('noai'); return; }
  if (out) out.textContent = KH.tx('AI đang đọc cả bài…', 'AI oʻqimoqda…');
  const full = u.pages.map(p => `--- page ${p.n} ---\n${KH.B.pageText(p)}`).join('\n').slice(0, 30000);
  try {
    const res = await S.json(`You help a literature teacher plan GenAI reading experiences for one textbook unit. The seven pathways are: 1 Enter the World (pre-reading context), 2 Feel the Character (role-play dialogue), 3 Experience the Atmosphere (sensory layer of a passage), 4 Appreciate Language (craft of a line), 5 Imagine Beyond the Text (creative "lost page"), 6 Reflect and Share, 7 Make It Personal. Not every unit needs all seven: choose only those that genuinely fit THIS content (e.g. no character dialogue for a lyric poem without characters; no atmosphere for a purely theoretical overview). For each chosen pathway pick the exact passage where it belongs. Return a JSON array: [{"n": number, "page": number, "quote": "an exact substring of 6-12 words copied from that page", "why": "max 12 words in ${langName()}, addressed to the student, saying what to do here"}].\n\n${full}`, {modelTier: 'complex'});
    if (!Array.isArray(res)) throw new Error('format');
    const hooks = {}, chosen = new Set();
    for (const r of res) {
      const n = +r.n; if (!(n >= 1 && n <= 7)) continue; const p = u.pages.find(x => x.n === +r.page) || u.pages[0]; const q = KH.u.fold(String(r.quote || '').slice(0, 30));
      let j = p.b.findIndex(b => q && KH.u.fold(KH.B.readable(b)).includes(q)); if (j < 0) j = p.b.findIndex(b => b.t === 'p' || b.t === 'v'); if (j < 0) continue;
      hooks[n] = {page: p.n, j, why: String(r.why || '').slice(0, 120)}; chosen.add(n);
    }
    if (!chosen.size) throw new Error('empty');
    const del = (G().conDuong || []).map(p => p.n).filter(n => !chosen.has(n)); const old = CFG[u.id] || {};
    await saveCfg(u, {hooks, off: [], del, add: [...chosen], world: old.world, by: 'ai', t: Date.now()});
    const o2 = $('#planOut'); if (o2) o2.textContent = '✓ ' + KH.tx(`AI đã chọn ${chosen.size} con đường: `, `${chosen.size} ta yoʻl: `) + [...chosen].sort().map(n => `${n}. ${KH.L2(P(n)?.ten)}`).join(' · ');
  } catch (e) { const o2 = $('#planOut'); if (o2) o2.textContent = '⚠ ' + KH.tx('AI chưa chọn được, thầy cô chọn tay ở trên.', 'AI tanlay olmadi.') + (e?.code ? ' (' + e.code + ')' : ''); }
}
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
  const W = p.k === 'world' ? worldOf(u) : null;
  const body = KH.dialog(`✦ ${n}. ${KH.L2(p.ten)}`, head + worldHTML(W) + `<div id="pw"></div>`); const box = body.querySelector('#pw');
  if (W) { const wctx = `THE TEACHER HAS ALREADY SHOWN THE STUDENT this lead-in (build on it; do not repeat or contradict it; do not reveal the plot):\n${W.text || ''}\n${(W.items || []).map(x => '- ' + (x.cap || x.t)).join('\n')}${W.ask ? '\nTeacher question: ' + W.ask : ''}`; return chatUI(box, {...p, task: p.task + '\n\n' + wctx, noAi: W.ai === false}, u, k, passage); }
  if (p.k === 'lang') return langUI(box, p, u, k, passage);
  ({chat: chatUI, nhanvat: charUI, nghe2: listenUI, viet: writeUI}[p.kieu] || chatUI)(box, p, u, k, passage);
};
function chatUI(box, p, u, k, passage, sys) {
  const hist = []; box.innerHTML = `<div id="cv"></div><textarea id="ci" placeholder="${esc(KH.tx('Em viết ở đây… (em viết trước, AI hỏi sau)', 'Shu yerga yozing…'))}"></textarea>
    <div class="row"><button class="btn" id="cs">${esc(KH.t('send'))}</button>${micBtn()}<button class="btn ghost" id="cj">${esc(KH.tx('Lưu vào nhật ký', 'Kundalikka saqlash'))}</button></div>`;
  const cv = box.querySelector('#cv'), ci = box.querySelector('#ci');
  const prompt = () => `${guard()}\n\n${sys || p.task}\n\n${ctxOf(u, k)}\n\nCONVERSATION SO FAR:\n${hist.map(m => (m.r === 'me' ? 'STUDENT: ' : 'AI: ') + m.t).join('\n')}\n\nReply in ${langName()}.`;
  const turn = async () => { if (p.noAi) return; const el = document.createElement('div'); el.className = 'msg ai'; el.dataset.l = 'AI · ' + KH.L2(p.vai); cv.append(el); const t = await AI.ask(prompt(), el); if (t) hist.push({r: 'ai', t}); };
  box.querySelector('#cs').onclick = async () => { const v = ci.value.trim(); if (!v) return; hist.push({r: 'me', t: v}); cv.insertAdjacentHTML('beforeend', `<div class="msg me" data-l="${esc(KH.t('you'))}">${esc(v)}</div>`); ci.value = ''; await turn(); };
  box.querySelector('#cj').onclick = () => { const mine = hist.filter(m => m.r === 'me').map(m => m.t).join('\n\n') || ci.value.trim(); if (mine) { KH.saveJr(p.n, mine); markDone(p.n); } };
  wireMic(box);
  if (p.noAi) cv.insertAdjacentHTML('beforeend', `<div class="msg ai" data-l="${esc(KH.tx('Thầy cô', 'Oʻqituvchi'))}">${esc(KH.tx('Đọc và xem các tư liệu ở trên. Em hình dung thế giới ấy ra sao? Em chờ đợi điều gì khi đọc tác phẩm? Viết vài dòng rồi bấm lưu vào nhật ký.', 'Yuqoridagi materiallarni koʻring. Bu olamni qanday tasavvur qilasiz? Yozing va saqlang.'))}</div>`);
  else if (p.n === 1 || p.k === 'atmo' || p.k === 'lang') turn();   // các vai "dựng khung cảnh", "người dẫn" mở lời trước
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
/* ---------- Con đường 1 · tư liệu dẫn nhập của giáo viên (cfg/<bài>[@lớp].world như mẫu; mặc định world.json của cuốn nếu có) ---------- */
const safeUrl = x => /^https:\/\//i.test(String(x || '').trim()) || /^\/_blob\//.test(String(x || '')) ? String(x).trim() : '';
const ytId = x => (String(x).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1] || '';
const isVid = x => x.t === 'video' && /\.(mp4|webm)(\?|$)|^\/_blob\//i.test(x.url || '');
const WM_T = () => ({img: KH.tx('🖼 Tranh / ảnh', '🖼 Rasm'), video: KH.tx('▶ Video', '▶ Video'), link: KH.tx('🔗 Liên kết', '🔗 Havola')});
function wmItem(x) {
  const url = safeUrl(x.url); if (!url) return ''; const cap = x.cap ? `<figcaption>${esc(x.cap)}</figcaption>` : '';
  if (x.t === 'img') return `<figure class="blk"><img src="${esc(url)}" alt="${esc(x.cap || '')}" loading="lazy">${cap}</figure>`;
  if (isVid(x)) return `<figure class="blk"><video src="${esc(url)}" controls playsinline preload="metadata" style="max-width:100%"></video>${cap}</figure>`;
  const y = x.t === 'video' ? ytId(url) : '';
  return `<figure class="blk"><a href="${esc(url)}" target="_blank" rel="noopener">${y ? `<img src="https://i.ytimg.com/vi/${y}/hqdefault.jpg" alt="" style="max-width:100%">` : ''}<span>${x.t === 'video' ? '▶ ' + KH.tx('Xem video', 'Videoni koʻrish') : '🔗 ' + KH.tx('Mở tư liệu', 'Ochish')}</span></a>${cap}</figure>`;
}
function worldHTML(w) {
  if (!w || !worldCount(w)) return '';
  return `<section class="note"><b>🎬 ${esc(KH.tx('Thầy cô dẫn em vào thế giới tác phẩm', 'Oʻqituvchi sizni asar olamiga olib kiradi'))}</b>${w.text ? `<div style="white-space:pre-wrap;font-family:var(--serif)">${esc(w.text)}</div>` : ''}${(w.items || []).map(wmItem).join('')}${w.ask ? `<p>💭 ${esc(w.ask)}</p>` : ''}</section>`;
}
AI.worldHTML = worldHTML;
let ASSETS;
async function upload(blob) { if (ASSETS === undefined) ASSETS = await (window.claude?.use?.('assets') || Promise.resolve(null)).catch(() => null); if (ASSETS) { try { const r = await ASSETS.upload(blob); if (r?.url) return r.url; } catch (e) {} } return null; }
async function shrink(file, max = 1920) {
  const url = URL.createObjectURL(file); try { const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
    const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise(ok => c.toBlob(ok, 'image/webp', 0.85)); } finally { URL.revokeObjectURL(url); }
}
AI.worldDialog = async u => {
  if (!KH.cap.isT || !u) return; await loadCfg(u); const T = KH.tx;
  const w = JSON.parse(JSON.stringify(worldOf(u) || {text: '', ask: '', ai: true, items: []})); w.items = w.items || []; if (w.ai === undefined) w.ai = true; delete w.mac;
  const c = clsNow();
  const body = KH.dialog('🎬 ' + T('Tư liệu dẫn nhập · Bước vào thế giới tác phẩm', 'Kirish materiallari · Asar olamiga kirish'), `
    <p class="hint">${esc(T('Dẫn học sinh vào thời kỳ, bối cảnh, không gian của tác phẩm trước khi đọc: đoạn dẫn chuyện, hoàn cảnh lịch sử, tranh ảnh, bản đồ, video, âm nhạc… Không kể trước cốt truyện. Học sinh thấy tư liệu ở con đường cảm thụ số 1.', 'Oʻqishdan oldin davr va muhitni koʻrsating. Syujetni oldindan aytmang.'))}</p>
    <p class="hint">${esc(T('Bài', 'Dars'))}: <b>${esc(KH.uTitle(u))}</b> · ${esc(T('Lưu cho', 'Saqlanadi'))}: <b>${c ? esc(KH.QL?.clsName(c) || c) : esc(T('mọi lớp', 'barcha sinflar'))}</b></p>
    <label class="hint" for="wT">${esc(T('Đoạn dẫn chuyện / bối cảnh lịch sử', 'Kirish matni'))}</label><textarea id="wT" style="min-height:130px">${esc(w.text || '')}</textarea>
    <div class="row"><button class="btn ghost" id="wDraft">✨ ${esc(T('AI viết nháp đoạn dẫn', 'AI qoralama'))}</button><span class="hint">${esc(T('Thầy cô sửa lại trước khi lưu.', ''))}</span></div>
    <label class="hint">${esc(T('Tranh, ảnh, video, liên kết', 'Rasm, video, havolalar'))}</label><div id="wList"></div>
    <div class="row"><select id="wTy" style="width:auto">${Object.entries(WM_T()).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select><input type="file" id="wF" accept="image/*" style="max-width:200px"><input type="text" id="wU" placeholder="https://…" style="flex:2;min-width:160px"><input type="text" id="wC" placeholder="${esc(T('Chú thích & nguồn', 'Izoh va manba'))}" style="flex:3;min-width:160px"><button class="btn" id="wAdd">＋ ${esc(T('Thêm', 'Qoʻshish'))}</button></div>
    <p class="hint">${esc(T('Ảnh: tải tệp lên hoặc dán địa chỉ https://. Video: tệp MP4 (≤ 20 MB) hoặc link YouTube. Ghi rõ nguồn, chỉ dùng tư liệu được phép.', 'Manbani koʻrsating.'))}</p>
    <div class="row"><button class="btn ghost" id="wSug">✨ ${esc(T('AI gợi ý tư liệu nên tìm', 'AI material taklifi'))}</button><span class="hint">${esc(T('AI chỉ gợi ý nên tìm gì và từ khoá, không tự tạo ảnh “giả lịch sử”.', ''))}</span></div><div id="wSugOut"></div>
    <label class="hint" for="wA">${esc(T('Câu hỏi khơi gợi (không bắt buộc)', 'Savol (ixtiyoriy)'))}</label><input type="text" id="wA" maxlength="300" value="${esc(w.ask || '')}">
    <label class="hint" style="display:block;margin:8px 0"><input type="checkbox" id="wAi"${w.ai !== false ? ' checked' : ''}> ${esc(T('Sau tư liệu của thầy cô, vẫn để AI trò chuyện dựng thêm bối cảnh (bỏ chọn = chế độ không AI)', 'AI ham muhitni chizsin'))}</label>
    <div class="row"><button class="btn" id="wOk">${esc(T('Lưu tư liệu', 'Saqlash'))}</button>${CFG[u.id]?.world ? `<button class="btn ghost" id="wDel">${esc(T('Xoá hết', 'Oʻchirish'))}</button>` : ''}<span id="wMsg" class="hint"></span></div>`);
  const $b = q => body.querySelector(q), msg = $b('#wMsg');
  const paint = () => { $b('#wList').innerHTML = w.items.map((x, i) => `<div class="row" style="margin:4px 0"><span class="hint">${esc(WM_T()[x.t] || '')}</span>${x.t === 'img' && safeUrl(x.url) ? `<img src="${esc(safeUrl(x.url))}" alt="" style="height:40px;border-radius:4px">` : ''}<span style="flex:1">${esc(x.cap || x.url)}</span><button class="ib" data-wm="up" data-i="${i}"${i ? '' : ' disabled'}>↑</button><button class="ib" data-wm="del" data-i="${i}">✕</button></div>`).join('') || `<p class="hint">${esc(T('Chưa có tư liệu nào.', 'Hozircha yoʻq.'))}</p>`; };
  paint();
  $b('#wList').onclick = e => { const b = e.target.closest('[data-wm]'); if (!b) return; const i = +b.dataset.i; if (b.dataset.wm === 'del') w.items.splice(i, 1); else if (i) [w.items[i - 1], w.items[i]] = [w.items[i], w.items[i - 1]]; paint(); };
  $b('#wTy').onchange = () => { const v = $b('#wTy').value; $b('#wF').hidden = v === 'link'; $b('#wF').accept = v === 'video' ? 'video/mp4,video/webm' : 'image/*'; };
  $b('#wAdd').onclick = async () => {
    const t0 = $b('#wTy').value, f = $b('#wF').files[0], cap = $b('#wC').value.trim(); let url = $b('#wU').value.trim();
    if (f && t0 !== 'link') { if (t0 === 'video' && f.size > 20 * 1048576) { msg.textContent = T('⚠ Video tối đa 20 MB.', '⚠ 20 MB'); return; } msg.textContent = T('Đang tải lên…', 'Yuklanmoqda…'); url = await upload(t0 === 'img' ? (await shrink(f).catch(() => f) || f) : f); if (!url) { msg.textContent = T('⚠ Không tải được tệp lên (cần mở trên claude.ai).', '⚠ Xato'); return; } }
    if (!url) { msg.textContent = T('Chọn tệp hoặc dán địa chỉ.', 'Fayl yoki manzil kerak'); return; }
    if (!safeUrl(url)) { msg.textContent = T('Địa chỉ phải bắt đầu bằng https://', 'https:// kerak'); return; }
    w.items.push({t: t0, url, cap: cap.slice(0, 300)}); $b('#wU').value = ''; $b('#wC').value = ''; $b('#wF').value = ''; msg.textContent = ''; paint();
  };
  const full = () => KH.B.unitText(u, 11000);
  $b('#wDraft').onclick = async () => { const ta = $b('#wT'); if (ta.value.trim() && !await (KH.QL?.hoi || (() => Promise.resolve(true)))(T('Thay đoạn đang có bằng bản nháp của AI?', 'Almashtirilsinmi?'))) return;
    const el = document.createElement('div'); const r = await AI.ask(`${guard()}\n\nHelp a literature teacher write the lead-in for PATHWAY 1 "Enter the World" of this unit. Write ONE narrative passage of 6–9 sentences in ${langName()}, like the opening of a documentary: the era, the place, everyday life, the sounds and objects, what people of that time feared or hoped for, and a short note on the author's situation if relevant. Use only well-established historical facts; if unsure, stay general. Do NOT reveal the plot, the characters' fate or the ending, and do not interpret the work. Plain text only.\n\nUNIT TEXT:\n${full()}`, el); if (r) ta.value = r; else msg.textContent = el.textContent; };
  $b('#wSug').onclick = async () => { const S = KH.cap.sample, out = $b('#wSugOut'); if (!S) { out.textContent = KH.t('noai'); return; } out.innerHTML = `<p class="hint">${esc(KH.t('wait'))}</p>`;
    try { const L = await S.json(`A literature teacher prepares the pre-reading lead-in ("Enter the World") for this grade-11 textbook unit. Suggest up to 6 REAL, findable materials that help students feel the era, setting and atmosphere: famous paintings or miniatures, historical photographs, maps, architecture, documentary clips, traditional music. Prefer well-known works and public archives; never invent titles. Return a JSON array: [{"type": "img"|"video"|"music"|"map", "what": "what to look for, in ${langName()}", "why": "why it helps, max 18 words, in ${langName()}", "q": "search keywords"}].\n\nUNIT TEXT:\n${full()}`, {modelTier: 'default'});
      const ic = {img: '🖼', video: '▶', music: '🎵', map: '🗺'};
      out.innerHTML = Array.isArray(L) && L.length ? L.slice(0, 6).map(x => { const q = encodeURIComponent(x.q || x.what || ''); return `<div class="note"><b>${ic[x.type] || '•'} ${esc(x.what || '')}</b><br><span class="hint">${esc(x.why || '')}</span><br><code>${esc(x.q || '')}</code> <a href="https://commons.wikimedia.org/w/index.php?search=${q}" target="_blank" rel="noopener">Wikimedia Commons</a> · <a href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">YouTube</a></div>`; }).join('') : '<p class="hint">—</p>';
    } catch (e) { out.innerHTML = `<p class="hint">⚠ ${esc(e?.code || '')}</p>`; } };
  const store = async world => { const cf = JSON.parse(JSON.stringify(CFG[u.id] || {})); if (world) cf.world = world; else delete cf.world; await saveCfg(u, cf); $('#dlg').close(); };
  if ($b('#wDel')) $b('#wDel').onclick = async () => { if (await (KH.QL?.hoi || (() => Promise.resolve(true)))(T('Xoá toàn bộ tư liệu dẫn nhập của bài này?', 'Oʻchirilsinmi?'))) store(null); };
  $b('#wOk').onclick = () => { w.text = $b('#wT').value.trim().slice(0, 4000); w.ask = $b('#wA').value.trim(); w.ai = $b('#wAi').checked; store(w.text || w.ask || w.items.length || !w.ai ? w : null); };
};

/* ---------- Con đường 4 · Thưởng thức ngôn ngữ: thẻ "Lời hay, ý đẹp" (langx.json của cuốn) + khám phá câu/khổ thơ ---------- */
let LX;
async function langx() { if (LX !== undefined) return LX; if (KH.langxOf) { LX = new Proxy({}, {get: (_, id) => KH.langxOf({id})}); return LX; } LX = KH.B.langx || null; if (!LX) { try { const r = await fetch('langx.json'); LX = r.ok ? await r.json() : {}; } catch (e) { LX = {}; } } return LX || {}; }
AI.langx = langx;
async function langUI(box, p, u, k, passage) {
  const T = KH.tx; const pg = +String(k || '').split(':')[0] || 0;
  const ys = (KH.unitMarks ? KH.unitMarks(u) : []).filter(m => m.c === 'y');
  box.innerHTML = `<div id="lxw"></div>${ys.length ? `<p class="hint">🟡 ${esc(T('Hoặc chọn một câu em đã đánh dấu:', 'Yoki belgilagan satringiz:'))}</p><div class="row" id="lys">${ys.slice(0, 8).map((m, i) => `<button class="ib" data-y="${i}">🟡 ${esc(snip(m.text, 60))}</button>`).join('')}</div>` : ''}
    <label class="hint" for="lline">${esc(T('Câu/khổ thơ để khám phá', 'Kashf etiladigan satr'))}</label><textarea id="lline" style="min-height:60px">${esc(passage ? passage.split('\n').slice(0, 4).join('\n').slice(0, 300) : '')}</textarea>
    <div class="row"><button class="btn" id="lgo">${esc(T('Khám phá', 'Kashf etish'))}</button></div><div id="lcv"></div>
    <textarea id="lme" data-mict placeholder="${esc(T('Chữ này gợi cho em hình ảnh, âm thanh, cảm xúc gì?', 'Bu soʻz sizda qanday manzara uygʻotadi?'))}"></textarea>
    <div class="row"><button class="btn ghost" id="lsend">${esc(KH.t('send'))}</button>${micBtn()}<button class="btn ghost" id="lsave">${esc(T('Lưu vào nhật ký', 'Kundalikka saqlash'))}</button></div>`;
  wireMic(box);
  const L = ((await langx())[u.id] || []).map((x, i) => ({...x, i})).sort((a, b) => (Math.abs(a.pg - pg) - Math.abs(b.pg - pg)) || a.i - b.i);
  const lw = box.querySelector('#lxw');
  if (L.length) lw.innerHTML = `<h4 class="sh">✨ ${esc(T('Lời hay, ý đẹp', 'Goʻzal soʻzlar'))} · ${L.length}</h4><p class="hint">${esc(T('Đọc câu trích, tự nghĩ trước: hay ở đâu? Rồi chạm để mở câu hỏi gợi và lời bình.', 'Avval oʻzingiz oʻylang, keyin bosing.'))}</p>` + L.slice(0, 8).map((x, i) => `<div class="note y" data-lx="${i}" style="cursor:pointer"><small>${esc(KH.L2(x.d))} · ${KH.t('pg')} ${x.pg}</small><q>«${esc(x.q)}»</q><div data-lxa hidden><p>❓ ${esc(KH.L2(x.a))}</p><textarea data-lxme placeholder="${esc(T('Em thấy hay ở chỗ…', 'Menimcha…'))}" style="min-height:44px"></textarea><button class="ib" data-lxw>💡 ${esc(T('Xem lời bình', 'Izohni koʻrish'))}</button><p data-lxwt hidden><i>${esc(KH.L2(x.w))}</i></p></div></div>`).join('');
  lw.onclick = e => {
    const n = e.target.closest('[data-lx]'); if (!n) return; const x = L[+n.dataset.lx];
    if (e.target.closest('[data-lxw]')) { const me = n.querySelector('[data-lxme]'); if (!me.value.trim()) { me.focus(); me.placeholder = T('Em viết cảm nhận của mình trước đã nhé…', 'Avval oʻz fikringizni yozing…'); return; } n.querySelector('[data-lxwt]').hidden = false; KH.saveJr(4, `«${x.q}»\n${me.value.trim()}`); markDone(4); return; }
    if (e.target.closest('textarea')) return; const a = n.querySelector('[data-lxa]'); a.hidden = !a.hidden; box.querySelector('#lline').value = x.q;
  };
  box.querySelector('#lys')?.addEventListener('click', e => { const b = e.target.closest('[data-y]'); if (b) box.querySelector('#lline').value = ys[+b.dataset.y].text; });
  const cv = box.querySelector('#lcv'); let conv = [], line = '', started = false;
  const add = (w, t) => { const d = document.createElement('div'); d.className = 'msg ' + w; d.dataset.l = w === 'ai' ? 'AI · ' + KH.L2(p.vai) : KH.t('you'); d.textContent = t; cv.append(d); return d; };
  const intro = () => `${guard()}\n\nPATHWAY 4 "Appreciate Language" — savouring the beautiful, striking or unusual words of the work. ${line ? `The student chose this line from the original:\n"${line}"\nFind in it the 1–3 words or short phrases most worth pausing on.` : 'Find in the source text 4 words or short phrases most worth pausing on.'} For each: (a) quote it EXACTLY as written in the original${KH.lang === 'uz' ? '' : `, with a literal translation into ${langName()}`}; (b) name the literary device or word choice; (c) in 2 sentences, what image, sound or feeling it creates and why the choice is surprising or apt; (d) one short question that helps the student feel it for themselves. Never invent words not in the text, never rewrite the author's words. Later turns: respond to the student's own impression with one question that deepens it, never with your own verdict.\n\n${ctxOf(u, k, 6000)}\n\nCONVERSATION SO FAR:\n${conv.map(m => (m.r === 'me' ? 'STUDENT: ' : 'AI: ') + m.t).join('\n')}`;
  const turn = async () => { const el = add('ai', ''); const t = await AI.ask(intro(), el); if (t) conv.push({r: 'ai', t}); };
  box.querySelector('#lgo').onclick = () => { line = box.querySelector('#lline').value.trim(); started = true; conv = []; cv.innerHTML = ''; turn(); };
  box.querySelector('#lsend').onclick = () => { const ta = box.querySelector('#lme'); const v = ta.value.trim(); if (!v) return; add('me', v); conv.push({r: 'me', t: v}); ta.value = ''; if (started) turn(); };
  box.querySelector('#lsave').onclick = () => { const mine = conv.filter(m => m.r === 'me').map(m => m.t).join('\n') || box.querySelector('#lme').value.trim(); if (mine) { KH.saveJr(4, `«${line || box.querySelector('#lline').value.trim()}»\n${mine}`); markDone(4); } };
}
AI.write = () => {
  const u = R.u; const qs = KH.B.blocks(u).filter(x => x.b.t === 'q' || (x.b.t === 'p' && /^\s*\d+[.)]\s/.test(x.tx) && x.tx.length < 300)).slice(0, 30);
  const body = KH.dialog('✍ ' + KH.tx('Viết và nhận phản hồi', 'Yozish'), `${qs.length ? `<select id="wq"><option value="">${esc(KH.tx('— Chọn câu hỏi của sách (tuỳ chọn) —', '— Savol —'))}</option>${qs.map(x => `<option>${esc(snip(x.tx, 140))}</option>`).join('')}</select>` : ''}<div id="pw"></div>`);
  writeUI(body.querySelector('#pw'), {n: 'w', task: 'Help the student write about the work.', cauHoi: []}, u, null, '');
};

/* ---------- đọc chính tả ---------- */
const micBtn = () => KH.cap.dict ? `<button class="ib" data-mic>🎤</button>` : '';
function wireMic(box) {
  const m = box.querySelector('[data-mic]'); if (!m) return; const ta = box.querySelector('[data-mict]') || box.querySelector('textarea'); const d = KH.cap.dict;
  m.onclick = () => {
    if (m.dataset.on) { d.stop().catch(() => {}); return; }
    d.start().catch(() => {}); m.dataset.on = 1; m.textContent = '● ' + KH.tx('Đang nghe', 'Tinglanmoqda');
    const offF = d.onFinal(({text}) => { ta.value += (ta.value && !/\s$/.test(ta.value) ? ' ' : '') + text; });
    const offS = d.onState(({state}) => { if (state === 'idle') { delete m.dataset.on; m.textContent = '🎤'; try { offF?.(); offS?.(); } catch (x) {} } });
  };
}
})();
