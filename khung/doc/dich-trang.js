/* KHUNG · Lớp I: BẢN DỊCH THAM KHẢO CẢ TRANG KHI CUỘN (tiếng Việt).
   Nút "🌐 Dịch trang sách" (#bTr) trong thanh đọc. Khi bật: trang nào vào màn hình thì hiện bản dịch dưới từng khối —
   ưu tiên bản dịch sẵn (vi.json); khối còn thiếu thì AI dịch theo cả trang, lưu bộ nhớ đệm trên máy và DÙNG CHUNG cả lớp (db cache/tr_<sách>_<trang>).
   Luôn gắn nhãn "không phải bản dịch chính thức". Hàng đợi một trang một lúc, không gọi lại trang đã có. */
(() => {
'use strict';
const KH = window.KH, {$, $$, esc} = KH.u, R = KH.R;
const tx = (a, b) => KH.tx(a, b);
R.TR = KH.ls.get('trOn') || false;
const MEM = {};   // trang -> {j: bản dịch}
const lsKey = n => 'tr:' + n, dbKey = n => `cache/tr_${KH.cfg.book}_${n}`;
const need = p => p.b.map((b, j) => [b, j]).filter(([b, j]) => KH.B.readable(b).trim().length > 1 && !['img', 'skip'].includes(b.t) && !KH.B.vi[p.n + ':' + j]);
KH.trBtn = () => KH.lang === 'vi' ? `<button class="ib" id="bTr" aria-pressed="${!!R.TR}" title="${esc(tx('Bản dịch tham khảo cả trang (AI + bản dịch sẵn), không phải bản dịch chính thức', ''))}">🌐 ${tx('Dịch trang sách', '')}</button>${R.TR ? `<span class="tag-ai">${esc(KH.t('trAI'))}</span>` : ''}` : '';

async function getPage(n) {
  if (MEM[n]) return MEM[n];
  const loc = KH.ls.get(lsKey(n)); if (loc) return MEM[n] = loc;
  const {db} = KH.cap;
  if (db) { try { const s = await db.doc(dbKey(n)).get(); if (s.exists && s.data().items) { MEM[n] = s.data().items; KH.ls.set(lsKey(n), MEM[n]); return MEM[n]; } } catch (e) {} }
  return null;
}
async function aiPage(p) {
  const sm = KH.cap.sample; if (!sm) return null; const L = need(p); if (!L.length) return {};
  const src = L.map(([b, j]) => `[${j}] ${KH.B.readable(b)}`).join('\n\n');
  const prompt = `Translate these numbered passages from one page of a literature textbook (original language: ${KH.cfg.lang_src || 'uz'}) into natural Vietnamese for students. Keep proper names; keep verse as verse (same line breaks). Return ONLY a JSON object mapping each number to its translation, e.g. {"3": "…"}.\n\n${src}`;
  let out = null;
  try { out = sm.json ? await sm.json(prompt, {modelTier: 'quick'}) : null; } catch (e) {}
  if (!out || typeof out !== 'object' || Array.isArray(out) || !Object.keys(out).length) {
    try { const r = await sm(prompt.replace('Return ONLY a JSON object mapping each number to its translation, e.g. {"3": "…"}.', 'Answer with each passage as "[number] translation", separated by blank lines.'), {modelTier: 'quick'}); out = {}; for (const m of String(r.text || '').matchAll(/\[(\d+)\]\s*([\s\S]*?)(?=\n\s*\[\d+\]|$)/g)) out[m[1]] = m[2].trim(); } catch (e) { return null; }
  }
  const items = {}; for (const [b, j] of L) if (out[j] || out[String(j)]) items[j] = String(out[j] || out[String(j)]).slice(0, 4000);
  if (!Object.keys(items).length) return null;
  MEM[p.n] = items; KH.ls.set(lsKey(p.n), items);
  const {db} = KH.cap; if (db) db.doc(dbKey(p.n)).set({items, t: Date.now(), lang: 'vi'}).catch(() => {});
  return items;
}
function paint(n) {
  const sec = document.getElementById('pg' + n); if (!sec || !R.TR || KH.lang !== 'vi') return;
  const p = R.u?.pages.find(x => x.n === n); if (!p) return; const items = MEM[n] || {};
  if (R.view === 'scan') {
    const rows = p.b.map((b, j) => { const v = KH.B.vi[n + ':' + j] || items[j]; return v ? `<p>${esc(v)}</p>` : ''; }).join('');
    let box = sec.querySelector('.trpg'); if (!box) { box = document.createElement('div'); box.className = 'trpg'; sec.appendChild(box); }
    box.innerHTML = rows ? `<div class="tag-ai">${esc(KH.t('trAI'))}</div>${rows}` : `<p class="hint">${esc(KH.t('wait'))}</p>`;
    return;
  }
  for (const [b, j] of need(p)) {
    const v = items[j]; if (!v) continue; const el = sec.querySelector(`.pbody:not(.sr) .blk[data-k="${n}:${j}"]`); if (!el || el.nextElementSibling?.classList.contains('trai')) continue;
    el.insertAdjacentHTML('afterend', `<span class="tr trai" data-l="${esc(KH.t('trAI'))}">${esc(v)}</span>`);
  }
}
/* hàng đợi: một trang một lúc, theo thứ tự vào màn hình */
const Q = [], BUSY = {busy: false};
async function pump() {
  if (BUSY.busy) return; BUSY.busy = true;
  try { while (Q.length) { const n = Q.shift(); const p = R.u?.pages.find(x => x.n === n); if (!p || !R.TR) continue; if (!(await getPage(n))) await aiPage(p); paint(n); } }
  finally { BUSY.busy = false; }
}
let IO = null;
function observe() {
  IO?.disconnect(); if (!R.TR || KH.lang !== 'vi' || KH.view.k !== 'unit') return;
  IO = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const n = +e.target.dataset.n; if (!Q.includes(n)) Q.push(n); } pump(); }, {rootMargin: '200px 0px'});
  $$('#main section.page').forEach(s => IO.observe(s));
}
function setOn(on) {
  R.TR = on; KH.ls.set('trOn', on); if (on && !R.LAY.vi) { R.LAY.vi = true; KH.ls.set('lay', R.LAY); }
  KH.reRender(); KH.toast(on ? tx('Bản dịch tham khảo đang bật (AI + bản dịch sẵn) — không phải bản dịch chính thức.', '') : tx('Đã tắt bản dịch trang.', ''));
}
KH.on('unit', () => { const b = $('#bTr'); if (b) b.setAttribute('aria-pressed', !!R.TR); observe(); });
KH.on('lang', observe);
document.addEventListener('click', e => { if (e.target.closest('#bTr')) setOn(!R.TR); });
})();
