/* KHUNG · Lớp II: trình chiếu và đồ nghề trình chiếu.
   Giao diện (LOOK: 21 chủ đề, 9 chuyển cảnh, 5 hiệu ứng chữ, bố cục, phông, hiệu ứng nền, ảnh nền), phím ← → B F Esc L T N D Q,
   ghi chú người trình bày + ghi nhanh, bảng vẽ (bút, dạ quang, tẩy, bảng trắng), đồng hồ theo phút của bước, QR sách số,
   slide tương tác (giọng đọc, cảnh nhập vai, mô phỏng, nhiệm vụ), AI trong slide (có kiểm trích dẫn), lớp trực tiếp qua lop/live.js
   (mã + QR luôn ở #psLive — không nằm trong khung slide nên không bị vẽ đè), Màn giáo viên (cửa sổ mới / mã điều khiển, bản đồ tàu điện),
   nhật ký lộ trình sau tiết. Soạn giảng (lop-hoc.js) gọi KH.LP.present(i) và cung cấp KH.LP.ctx(). */
(() => {
'use strict';
const KH = window.KH, {$, $$, esc, snip} = KH.u, LP = KH.LP = KH.LP || {};
const tx = (a, b) => KH.tx(a, b), T2 = a => KH.L2(a), t = k => KH.t(k);

LP.LOOK = {
  th: [['samarkand', ['Samarqand', 'Samarqand']], ['mirage', ['Ảo ảnh sa mạc', 'Sahro sarobi']], ['diary', ['Sổ hồi ký', 'Xotira daftari']], ['court', ['Phiên toà nhung đỏ', 'Sud zali']], ['moon', ['Đêm trăng', 'Oydin tun']], ['steppe', ['Thảo nguyên – đường ray', 'Dasht va temiryoʻl']], ['folk', ['Hoa văn dân gian', 'Xalq naqshi']], ['garden', ['Vườn xuân', 'Bahor bogʻi']], ['neon', ['Neon số', 'Raqamli neon']], ['ink', ['Mực tàu', 'Tush siyoh']], ['stage', ['Sân khấu – đèn rọi', 'Sahna – projektor']], ['sunset', ['Hoàng hôn', 'Shafaq']], ['riddle', ['Câu đố đen – trắng', 'Jumboq']], ['metro', ['Ga tàu điện ngầm', 'Metro bekati']], ['paper', ['Giấy trắng', 'Oq qogʻoz']], ['chalk', ['Bảng phấn', 'Doska']], ['turq', ['Ngọc lam', 'Feruza']], ['silk', ['Lụa', 'Ipak']], ['night', ['Đêm sao', 'Yulduzli tun']], ['modern', ['Hiện đại', 'Zamonaviy']], ['contrast', ['Tương phản cao', 'Yuqori kontrast']]],
  tr: [['fade', ['Mờ dần', 'Soʻnish']], ['slide', ['Trượt', 'Siljish']], ['zoom', ['Phóng to', 'Kattalashish']], ['flip', ['Lật trang', 'Varaq']], ['wipe', ['Quét', 'Supurish']], ['blur', ['Ảo ảnh', 'Sarob']], ['curtain', ['Mở màn', 'Parda']], ['iris', ['Vòng sáng', 'Nur doirasi']], ['none', ['Không', 'Yoʻq']]],
  an: [['rise', ['Hiện lần lượt', 'Navbat bilan']], ['pop', ['Bật lên', 'Sakrash']], ['type', ['Mở dần từng dòng', 'Satrma-satr']], ['ink', ['Nét mực', 'Siyoh']], ['none', ['Không', 'Yoʻq']]],
  ly: [['auto', ['Theo chủ đề', 'Mavzu boʻyicha']], ['center', ['Căn giữa', 'Markazda']], ['left', ['Lề trái – kiểu tạp chí', 'Chapda – jurnal']], ['frame', ['Khung kính trên ảnh nền', 'Fon ustida oyna']]],
  fo: [['auto', ['Theo chủ đề', 'Mavzu boʻyicha']], ['classic', ['Cổ điển · Lora', 'Klassik']], ['elegant', ['Thanh lịch · Cormorant', 'Nafis']], ['memoir', ['Hồi ký · EB Garamond', 'Memuar']], ['drama', ['Kịch tính · Playfair', 'Drama']], ['night', ['Thơ · Spectral', 'Sheʼriy']], ['modern', ['Hiện đại · Exo 2', 'Zamonaviy']], ['hand', ['Viết tay', 'Qoʻlyozma']]],
  fx: [['auto', ['Theo chủ đề', 'Mavzu boʻyicha']], ['none', ['Không', 'Yoʻq']], ['sand', ['Cát bay', 'Qum']], ['snow', ['Tuyết rơi', 'Qor']], ['embers', ['Bụi vàng', 'Oltin chang']], ['stars', ['Sao lấp lánh', 'Yulduzlar']], ['birds', ['Cánh chim', 'Qushlar']], ['petals', ['Cánh hoa', 'Gulbarglar']], ['rain', ['Mưa rơi', 'Yomgʻir']]],
  bg: [['auto', ['Theo chủ đề', 'Mavzu boʻyicha']], ['on', ['Ảnh của bài', 'Dars rasmlari']], ['none', ['Không ảnh', 'Rasmsiz']]]
};
/* chủ đề mang sẵn phông, hiệu ứng nền, bố cục và ảnh nền; từng thứ có thể đổi riêng ở ngăn 🎨 */
const THX = {mirage: {fx: 'sand', ly: 'frame', bg: 1}, diary: {fx: 'snow', ly: 'left', bg: 1}, court: {fx: 'embers', ly: 'center', bg: 1}, moon: {fx: 'stars', ly: 'frame', bg: 1}, steppe: {fx: 'birds', ly: 'left', bg: 1}, folk: {fx: 'snow', ly: 'center', bg: 1}, garden: {fx: 'petals', ly: 'frame', bg: 1}, neon: {fx: 'stars', ly: 'left', bg: 1}, ink: {fx: 'none', ly: 'left', bg: 1}, stage: {fx: 'snow', ly: 'left', bg: 1}, sunset: {fx: 'embers', ly: 'left', bg: 1}, riddle: {fx: 'birds', ly: 'frame', bg: 1}, metro: {fx: 'none', ly: 'left', bg: 1}};
LP.THX = THX;
LP.lookOf = (v, u) => {
  const T = v.tpl && LP.lsnOf(u)?.look;
  const L = {th: 'samarkand', tr: 'fade', an: 'rise', ly: 'auto', fo: 'auto', fx: 'auto', bg: 'auto', ...(T && !v.look?.mod ? T : v.look || {})};
  const X = THX[L.th] || {};
  const imgs = T && Array.isArray(T.bg) && T.bg.length ? T.bg.map(LP.asset) : (KH.B.mediax?.[u.id] || []).map(x => LP.asset(x.src));
  return {...L, ly: L.ly === 'auto' ? X.ly || 'center' : L.ly, fx: L.fx === 'auto' ? X.fx || 'none' : L.fx, bgs: L.bg === 'none' || (L.bg === 'auto' && !X.bg && !(T && T.bg?.length)) ? [] : imgs.filter(Boolean), raw: L};
};

let PR = null;
LP.PR = () => PR;
const bookUrl = () => KH.cfg.urls?.sach || location.href.split('#')[0];
const vis = s => !s.br || (PR && PR.route[s.br.cp] === s.br.p);
const visPos = () => { const V = PR.S.map((s, i) => [s, i]).filter(([s]) => vis(s)); return {n: V.length, k: V.findIndex(([, i]) => i === PR.i) + 1, next: V.find(([, i]) => i > PR.i)?.[0]}; };
const slideTitle = s => { const m = s.html.match(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/); return snip(m ? LP.plainOf(m[1]) : LP.plainOf(s.html), 90); };
function qrInto(el, text, size) { if (!el) return false; el.innerHTML = ''; try { if (window.QRCode) { new window.QRCode(el, {text, width: size, height: size, colorDark: '#000000', colorLight: '#ffffff'}); return true; } } catch (e) {} el.innerHTML = `<div style="font-size:12px;word-break:break-all;max-width:${size}px;color:#111">${esc(text)}</div>`; return false; }
LP.qrInto = qrInto;

LP.present = async (start = 0) => {
  const C = LP.ctx?.(); if (!C) return;
  if (LP.trNeed?.()) { KH.toast('🌐 ' + tx('Đang dịch nội dung slide sang tiếng Việt…', '')); await LP.trFill((a, b) => KH.toast(LP.trMsg(a, b, 'slide'))); }
  const {v, u} = LP.ctx(); const S = LP.ctx().slides(); if (!S.length) return;
  const L = LP.lookOf(v, u); KH.lopFonts?.();
  const el = $('#pres'); el.hidden = false; el.className = `pres pres-th-${L.th}`; el.tabIndex = -1;
  Object.assign(el.dataset, {tr: L.tr, an: L.an, ly: L.ly, fo: L.fo, fx: L.fx}); el.classList.toggle('hasbg', L.bgs.length > 0); el.classList.toggle('rich', !!THX[L.th] || L.fo !== 'auto');
  PR = {S, i: 0, v, u, lk: L, timer: null, left: 0, run: false, route: {}, log: {}, cnt: {}, show: {}, H: null, ctl: false, sid: window.LIVE ? LIVE.rid(4) : 'x', seen: new Set(), mp: null};
  PR.ink = {}; PR.tool = {on: false, c: '#e4572e', w: 4, mode: 'pen', wb: false};
  el.innerHTML = `<div class="ps-bgi" id="psBgi" aria-hidden="true"></div><div class="ps-fx" aria-hidden="true">${Array.from({length: 26}, (_, k) => `<i style="--x:${(k * 37) % 100}%;--y:${(k * 53) % 100}%;--t:${7 + (k * 7) % 11}s;--dl:-${(k * 13) % 19}s;--z:${(.5 + ((k * 29) % 10) / 10).toFixed(1)}"></i>`).join('')}</div><div class="ps-stage" id="psStage"></div><div class="ps-wb" id="psWb" hidden></div><canvas class="ps-ink" id="psInk"></canvas>
  <div class="ps-inktools" id="psTools" hidden>${['#e4572e', '#ffd166', '#2a6fdb', '#2e9b4a', '#ffffff', '#111111'].map(c => `<button data-ink="c" data-v="${c}" style="--c:${c}" aria-label="${c}"></button>`).join('')}<span class="sep"></span><button data-ink="mode" data-v="pen" title="${tx('Bút', 'Qalam')}">✏</button><button data-ink="mode" data-v="hl" title="${tx('Bút dạ quang', 'Marker')}">🖍</button><button data-ink="mode" data-v="er" title="${tx('Tẩy', 'Oʻchirgich')}">⌫</button><button data-ink="clear" title="${tx('Xoá hết', 'Tozalash')}">🗑</button><span class="sep"></span><button data-ink="wb" title="${tx('Bảng trắng', 'Oq doska')}">⬜ ${tx('Bảng trắng', 'Doska')}</button></div>
  <aside class="ps-notes" id="psNotes" hidden></aside><div class="ps-qr" id="psQr" hidden></div><div class="ps-live" id="psLive" hidden></div>
  <div class="ps-bar"><button data-pr="prev" aria-label="‹">‹</button><span id="psN"></span><button data-pr="next" aria-label="›">›</button><span class="ps-br" id="psBr"></span><span class="sp"></span><button data-pr="live" title="L">📡 <span>${tx('Lớp trực tiếp', 'Jonli dars')}</span></button>
  <button data-pr="notes" title="N">📝 <span>${tx('Ghi chú', 'Izoh')}</span></button><button data-pr="ink" title="D">✏ <span>${tx('Bảng vẽ', 'Chizish')}</span></button><button data-pr="qr" title="Q">🔗 <span>${tx('QR sách số', 'QR')}</span></button>
  <span id="psT" class="ps-timer" title="T"></span><button data-pr="timer" title="T">⏱</button><button data-pr="black" title="B">◼</button><button data-pr="fs" title="F">⛶</button><button data-pr="exit" title="Esc">✕</button></div><div class="ps-prog"><i id="psP"></i></div>`;
  inkInit();
  try { document.documentElement.requestFullscreen?.().catch(() => {}); } catch (e) {}
  show(Math.max(0, Math.min(S.length - 1, start || 0))); el.focus?.();
};
function show(i, dir = 1) {
  if (!PR) return; PR.i = Math.max(0, Math.min(PR.S.length - 1, i)); const s = PR.S[PR.i]; PR.seen.add(PR.i);
  const st = $('#psStage'); const d = document.createElement('div'); d.className = `ps-slide pk-${s.kind} in`; d.style.setProperty('--dir', dir); d.innerHTML = s.html;
  [...d.children].forEach((c, m) => c.style.setProperty('--d', m));
  if (PR.lk.bgs.length) { const url = PR.lk.bgs[(s.stage == null ? 0 : s.stage + 1) % PR.lk.bgs.length], g = $('#psBgi'); if (g.dataset.u !== url) { g.dataset.u = url; g.style.backgroundImage = `url("${url}")`; g.classList.remove('kb'); void g.offsetWidth; g.classList.add('kb'); } }
  if (PR.lk.an === 'type') d.querySelectorAll('.ps-q,.ps-text,.ps-quote').forEach(x => x.classList.add('typed'));
  st.querySelectorAll('video').forEach(x => x.pause());
  [...st.children].forEach(old => { if (old.classList.contains('out')) { old.remove(); return; } old.classList.remove('in'); old.classList.add('out'); setTimeout(() => old.remove(), 650); });
  st.appendChild(d); fit(d); d.querySelector('video')?.play().catch(() => {});
  progress();
  if (s.kind === 'stage' && s.min) { PR.left = s.min * 60; PR.run = false; clearInterval(PR.timer); drawTimer(); }
  inkDraw(); if (!$('#psNotes').hidden) drawNotes(); if (!$('#psQr').hidden) drawQr(); liveOnSlide();
}
LP.show = show;
/* slide hơi cao (≤ ~24 %): thu nhỏ thay vì để cuộn */
function fit(d) { if (d.classList.contains('pk-imm')) return; const kids = [...d.children].filter(c => !c.classList.contains('ls-tags')); let z = 1; for (let k = 0; k < 6 && d.scrollHeight > d.clientHeight + 2; k++) { z -= .04; kids.forEach(c => { c.style.zoom = z; }); } }
function step(d) { if (!PR) return; let j = PR.i + d; while (j >= 0 && j < PR.S.length && !vis(PR.S[j])) j += d; if (j >= 0 && j < PR.S.length) show(j, d); }
LP.step = step;
function progress() { const p = visPos(); $('#psN').textContent = `${p.k} / ${p.n}`; $('#psP').style.width = (p.k / p.n * 100) + '%'; }

/* ---------- 🧭 điểm kiểm tra + rẽ nhánh ---------- */
function cpState(cp) {
  const s = PR.S.find(x => x.cp === cp); if (!s) return null; const Q = s.q, c = PR.cnt[cp] || {cnt: Q.opts.map(() => 0), tot: 0};
  const sg = window.LIVE ? LIVE.suggest(c.cnt, Q.ok, Q.lab) : {sug: 'go', why: ''};
  return {id: cp, q: Q.text, opts: Q.opts, cnt: c.cnt, tot: c.tot, ok: Q.ok, sug: sg.sug, why: sg.why, pick: PR.route[cp] || null, show: !!PR.show[cp], lab: Q.lab};
}
function cpPaint() {
  const el = $('#psStage .ps-slide.in'), s = PR.S[PR.i]; if (!el) return;
  if (s.cp) { const st = cpState(s.cp), mx = Math.max(1, st.tot);
    el.querySelectorAll('.ps-cpopts li').forEach(li => { const k = +li.dataset.k; li.querySelector('.cpb i').style.width = st.show ? Math.round((st.cnt[k] || 0) / mx * 100) + '%' : '0'; li.querySelector('.cpn').textContent = st.show ? (st.cnt[k] || 0) : ''; });
    const j = el.querySelector('.ps-join'); if (j) j.innerHTML = PR.H ? `<div class="qrc"></div><div><b>👥 ${tx('Trả lời trên điện thoại', 'Telefonda javob bering')}</b><span>${tx('Mở Giáo trình số → nút 👥 → mã', 'Darslik → 👥 → kod')} <b class="jc">${PR.H.code}</b></span><small>${st.tot} ${tx('em đã trả lời', 'javob')}</small></div>` : `<small>${tx('Bật “📡 Lớp trực tiếp” để học sinh trả lời bằng điện thoại, hoặc giơ tay 1 · 2 · 3.', '“📡 Jonli dars”ni yoqing yoki qoʻl koʻtaring 1 · 2 · 3.')}</small>`;
    if (PR.H && j) qrInto(j.querySelector('.qrc'), PR.H.joinUrl(), 110); }
  const cp = s.cp || s.br?.cp, b = $('#psBr'); if (!b) return;
  if (!cp) { b.innerHTML = ''; return; } const st = cpState(cp); if (!st) { b.innerHTML = ''; return; }
  b.innerHTML = [['re', '🔁', tx('Củng cố', 'Mustahkam')], ['go', '➡', tx('Tiếp tục', 'Davom')], ['ex', '🚀', tx('Mở rộng', 'Kengaytir')]].map(([k, ic, l]) => `<button data-pr="br" data-v="${k}" class="${st.sug === k ? 'sug' : ''}${st.pick === k ? ' on' : ''}" title="${esc(st.lab[k] || '')}">${ic} <span>${l}</span></button>`).join('') + `<button data-pr="show" class="${st.show ? 'on' : ''}" title="${tx('Hiện kết quả', 'Natija')}">📊</button>`;
}
function choose(k) {
  const s = PR.S[PR.i], cp = s.cp || s.br?.cp; if (!cp || !['re', 'go', 'ex'].includes(k)) return;
  PR.route[cp] = k; const st = cpState(cp); PR.log[cp] = {cp, q: st.q, cnt: st.cnt, tot: st.tot, sug: st.sug, pick: k, at: Date.now()};
  if (s.br && s.br.p !== k) show(PR.S.findIndex(x => x.cp === cp), -1); else { cpPaint(); progress(); liveSync(); }
}
LP.choose = choose;

/* ---------- 📡 lớp trực tiếp ---------- */
function presMap() {
  if (PR.mp) return PR.mp; const g = [], key = [], s = []; let began = false;
  PR.S.forEach(x => { let k, lab;
    if (x.stage != null) { began = true; const st = PR.v.st[x.stage], ST = st && LP.stOf(st.k); k = 's' + x.stage; lab = ST ? `${ST.ic} ${LP.stN(ST)}` : tx('Bước', 'Bosqich') + ' ' + (x.stage + 1); }
    else { k = began ? 'end' : 'start'; lab = began ? tx('🏁 Kết thúc', '🏁 Yakun') : tx('🚉 Mở đầu', '🚉 Kirish'); }
    let gi = key.lastIndexOf(k); if (gi < 0 || gi !== key.length - 1) { key.push(k); g.push(lab); gi = key.length - 1; }
    s.push({g: gi, cp: x.cp, br: x.br?.p, of: x.br?.cp}); });
  return PR.mp = LIVE.packMap(PR.v.name || '', g, s);
}
function liveSync() {
  if (!PR?.H) return; const s = PR.S[PR.i], p = visPos(), st = s.stage != null ? PR.v.st[s.stage] : null, ST = st && LP.stOf(st.k), cp = s.cp || s.br?.cp;
  const names = {re: tx('Củng cố', 'Mustahkamlash'), go: tx('Tiếp tục', 'Davom'), ex: tx('Mở rộng', 'Kengaytirish')};
  const o = {i: p.k, n: p.n, t: slideTitle(s), nx: p.next ? slideTitle(p.next) : '', stage: ST ? `${ST.ic} ${LP.stN(ST)}` : '', no: LIVE.cut(st?.note || '', 500), tm: {left: PR.left, run: PR.run, at: Date.now()}, blk: $('#pres').classList.contains('blk'), code: PR.H.code, here: PR.cnt._here || 0,
    cp: cp && cpState(cp) ? (({id, q, opts, cnt, tot, ok, sug, why, pick, show, lab}) => ({id, q: LIVE.cut(q, 200), opts: opts.map(x => LIVE.cut(x, 60)), cnt, tot, ok, sug, why, pick, show, lab}))(cpState(cp)) : null,
    route: Object.values(PR.log).map(r => `${r.cp === 'c1' ? '①' : '②'} ${names[r.pick]}${r.pick === r.sug ? '' : ' (' + tx('gợi ý', 'tavsiya') + ': ' + names[r.sug] + ')'} · ${r.tot} ${tx('câu trả lời', 'javob')}`)};
  o.mp = presMap(); o.at = PR.i; o.seen = LIVE.seenStr(PR.seen, PR.S.length); o.rt = {...PR.route};
  PR.H.state(o);
}
async function liveToggle() {
  if (!PR) return; const box = $('#psLive');
  if (!window.LIVE) { KH.toast(tx('Chưa có mô-đun lớp trực tiếp.', 'Jonli dars yoʻq.')); return; }
  if (!PR.H) {
    box.hidden = false; box.innerHTML = `<p>${tx('Đang mở lớp trực tiếp…', 'Ochilmoqda…')}</p>`;
    LIVE.cfg.lang = () => KH.lang; LIVE.cfg.bookUrl = bookUrl(); LIVE.cfg.title = KH.L2(KH.cfg.title) + ' · ' + (KH.uTitle ? KH.uTitle(PR.u) : PR.u.title);
    LIVE.cfg.aiAsk = KH.cap.sample ? (p => KH.cap.sample(`${p}\nUnit: "${PR.u.title}". Reply in ${LP.LANGNAME()}, at most 3 short sentences.`, {modelTier: 'quick'}).then(r => r.text)) : null;
    const H = await LIVE.host({onCmd: liveCmd, onConsole: on => { if (PR) { PR.ctl = on; livePanel(); } }});
    if (!PR) { H?.stop(); return; }
    if (!H) { box.innerHTML = `<p>${tx('Không mở được lớp trực tiếp ở đây. Hãy trình chiếu trong trang sách trên claude.ai.', 'Jonli dars ochilmadi.')}</p><button class="ps-btn sm" data-pr="livex">✕</button>`; return; }
    PR.H = H;
    H.onAnswers(c => { if (!PR) return; const s = PR.S[PR.i]; PR.cnt._here = c.here; const cp = s?.cp || s?.br?.cp; if (cp) PR.cnt[cp] = c; cpPaint(); liveSync(); livePanel(true); });
    $$('[data-pr="live"]').forEach(b => b.classList.add('on')); liveOnSlide(); livePanel(); return;
  }
  box.hidden = !box.hidden; if (!box.hidden) livePanel();
}
LP.liveToggle = liveToggle;
function livePanel(onlyCount) {
  const box = $('#psLive'); if (!PR?.H || !box || box.hidden) return;
  if (onlyCount) { const n = box.querySelector('.here'); if (n) { n.textContent = PR.cnt._here || 0; return; } }
  box.innerHTML = `<button class="lvx" data-pr="livex" aria-label="${tx('Thu gọn', 'Yigʻish')}">✕</button><div class="lvc"><b>👥 ${tx('Học sinh', 'Oʻquvchilar')}</b><div class="qrs"></div><span>${tx('Mở Giáo trình số → 👥 → nhập mã', 'Darslik → 👥 → kod')}</span><b class="jc">${PR.H.code}</b><small><span class="here">${PR.cnt._here || 0}</span> ${tx('em đang kết nối', 'ulangan')}</small></div>
  <div class="lvc"><b>📱 ${tx('Màn giáo viên', 'Oʻqituvchi ekrani')}</b>${PR.ctl ? `<p class="ok">✓ ${tx('Đã kết nối', 'Ulandi')}</p>` : `<button class="ps-btn sm" data-pr="ctlwin">🪟 ${tx('Mở trong cửa sổ mới', 'Yangi oynada')}</button><button class="ps-btn sm ghost" data-pr="ctlqr">📱 ${tx('Mã QR cho điện thoại của thầy/cô', 'Telefon uchun QR')}</button><div class="qrk" hidden></div><small>${tx('Chỉ thầy/cô quét mã này. Mã tự ẩn khi đã kết nối.', 'Faqat oʻqituvchi skanerlaydi.')}</small><small>${tx('Hoặc trên điện thoại: 👥 → gõ mã điều khiển', 'Yoki telefonda: 👥 → boshqaruv kodi')} <b class="kc">${(PR.H.key.match(/.{4}/g) || [PR.H.key]).join('-')}</b></small>`}</div>`;
  qrInto(box.querySelector('.qrs'), PR.H.joinUrl(), 150);
}
function liveOnSlide() {
  if (!PR) return; const s = PR.S[PR.i];
  if (PR.H) { if (s.cp) PR.H.ask({id: PR.sid + s.cp, text: s.q.text, opts: s.q.opts}); else if (!s.br) PR.H.ask(null); }
  cpPaint(); liveSync();
}
function liveCmd(a, v) {
  if (!PR) return;
  if (a === 'next') step(1); else if (a === 'prev') step(-1);
  else if (a === 'goto') { const j = Math.floor(+v); if (!(j >= 0 && j < PR.S.length) || j === PR.i) return; const tt = PR.S[j];
    if (tt.br && !vis(tt)) { PR.route[tt.br.cp] = tt.br.p; const st = cpState(tt.br.cp); if (st) PR.log[tt.br.cp] = {cp: tt.br.cp, q: st.q, cnt: st.cnt, tot: st.tot, sug: st.sug, pick: tt.br.p, at: Date.now()}; }
    show(j, j > PR.i ? 1 : -1); }
  else if (a === 'blk') { $('#pres').classList.toggle('blk'); liveSync(); }
  else if (a === 'timer') toggleTimer();
  else if (a === 'br') choose(v);
  else if (a === 'show') { const s = PR.S[PR.i], cp = s.cp || s.br?.cp; if (cp) { PR.show[cp] = !PR.show[cp]; cpPaint(); liveSync(); } }
  else if (a === 'join') { const box = $('#psLive'); box.hidden = !box.hidden; livePanel(); }
}
/* nhật ký lộ trình: các nhánh đã đi trong những lần dạy phương án này */
LP.routeLogHTML = v => {
  const L = (v.log || []).slice().reverse(); if (!L.length) return '';
  const names = {re: '🔁 ' + tx('Củng cố', 'Mustahkamlash'), go: '➡ ' + tx('Tiếp tục', 'Davom'), ex: '🚀 ' + tx('Mở rộng', 'Kengaytirish')};
  return `<details class="rtlog"><summary>🧭 ${tx('Nhật ký lộ trình', 'Yoʻl kundaligi')} · ${L.length} ${tx('buổi', 'dars')}</summary>${L.map(r => `<div class="rtl"><b>${new Date(r.at).toLocaleString(KH.lang === 'vi' ? 'vi-VN' : 'uz-UZ', {dateStyle: 'short', timeStyle: 'short'})}</b>${(r.picks || []).map(x => `<span>${x.cp === 'c1' ? '①' : '②'} ${names[x.pick]}${x.pick !== x.sug ? ` <small>(${tx('gợi ý', 'tavsiya')}: ${names[x.sug] || '—'})</small>` : ''} · ${x.tot} ${tx('trả lời', 'javob')}${x.tot ? ' [' + (x.cnt || []).join(' · ') + ']' : ''}</span>`).join('')}</div>`).join('')}</details>`;
};

/* ---------- 📝 ghi chú · 🔗 QR · ✏ bảng vẽ · ⏱ đồng hồ ---------- */
function drawNotes() {
  const s = PR.S[PR.i], st = s.stage != null ? PR.v.st[s.stage] : null, ST = st && LP.stOf(st.k), nx = visPos().next, g = st ? LP.mx(st.k, st.m).gv : '';
  $('#psNotes').innerHTML = `<b>📝 ${tx('Ghi chú của giáo viên', 'Oʻqituvchi izohi')}</b><small>${tx('Chỉ nên bật khi màn hình trình chiếu là màn hình phụ.', 'Faqat ikkinchi ekranda yoqing.')}</small>${ST ? `<div class="pn-st">${ST.ic} ${esc(LP.stN(ST))} · ${esc(LP.msN(ST, st.m))} · ${st.min} ${tx('phút', 'daq.')}</div>${g ? `<p class="pn-gv">📋 ${esc(g)}${st.ai === false ? ' · ✦ AI: ' + tx('tắt', 'oʻchiq') : ''}</p>` : ''}${st.note ? `<p>${esc(st.note)}</p>` : `<p class="pn-mut">${tx('Chưa có ghi chú cho bước này (thêm trong giáo án).', 'Izoh yoʻq.')}</p>`}` : `<p class="pn-mut">${tx('Slide mở đầu / kết thúc.', 'Kirish / yakun.')}</p>`}${s.kind === 'sq' ? `<p class="pn-mut">${tx('Câu hỏi học sinh gửi trước tiết học. Hỏi lại cả lớp trước khi trả lời.', '')}</p>` : ''}${s.kind === 'path' ? `<p class="pn-mut">${tx('Bật 🔗 QR để học sinh mở đúng trang và đi con đường cảm thụ trên máy của mình.', '')}</p>` : ''}<textarea id="pnEdit" placeholder="${tx('Ghi nhanh trong giờ (lưu vào ghi chú của bước)…', 'Izoh…')}"></textarea>${nx ? `<div class="pn-next">${tx('Tiếp theo', 'Keyingi')}: ${esc(slideTitle(nx))}</div>` : ''}`;
  const ta = $('#pnEdit'); ta.onkeydown = e => e.stopPropagation(); ta.onchange = () => { if (!st || !ta.value.trim()) return; st.note = (st.note ? st.note + '\n' : '') + ta.value.trim(); LP.ctx()?.save(); drawNotes(); };
}
function drawQr() {
  const s = PR.S[PR.i], u = PR.u, pg = s.pg || u.p[0], url = `${bookUrl()}#${u.id}/${pg}`, box = $('#psQr');
  box.innerHTML = `<div class="qrc"></div><div><b>${tx('Quét để mở Giáo trình số', 'Darslikni ochish')}</b><span>${esc(KH.uTitle ? KH.uTitle(u) : u.title)} · ${t('pg')} ${pg}</span><small>${esc(url)}</small><small>${tx('Bấm vào mã để phóng to', 'Kattalashtirish')}</small></div>`;
  qrInto(box.querySelector('.qrc'), url, box.classList.contains('big') ? 360 : 132);
}
function inkInit() {
  const cv = $('#psInk'); const fitC = () => { if (!PR) return; const r = $('#psStage').getBoundingClientRect(); cv.width = r.width * devicePixelRatio; cv.height = r.height * devicePixelRatio; cv.style.width = r.width + 'px'; cv.style.height = r.height + 'px'; inkDraw(); };
  fitC(); PR.fit = fitC; addEventListener('resize', fitC);
  let cur = null; const P2 = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  const key = () => PR.tool.wb ? 'wb' : PR.i;
  const erase = ([x, y]) => { const L = PR.ink[key()] || []; PR.ink[key()] = L.filter(s => !s.pts.some(([a, b]) => Math.hypot((a - x) * cv.width, (b - y) * cv.height) < 18 * devicePixelRatio)); inkDraw(); };
  cv.onpointerdown = e => { if (!PR.tool.on) return; cv.setPointerCapture(e.pointerId); const T = PR.tool; if (T.mode === 'er') { cur = {er: true}; erase(P2(e)); return; } cur = {c: T.c, w: T.mode === 'hl' ? 22 : T.w, a: T.mode === 'hl' ? .35 : 1, pts: [P2(e)]}; (PR.ink[key()] = PR.ink[key()] || []).push(cur); };
  cv.onpointermove = e => { if (!cur) return; if (cur.er) { erase(P2(e)); return; } cur.pts.push(P2(e)); inkDraw(); };
  cv.onpointerup = cv.onpointercancel = () => { cur = null; };
}
function inkDraw() {
  const cv = $('#psInk'); if (!cv || !PR) return; const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
  for (const s of PR.ink[PR.tool.wb ? 'wb' : PR.i] || []) { g.globalAlpha = s.a; g.strokeStyle = s.c; g.lineWidth = s.w * devicePixelRatio; g.lineCap = g.lineJoin = 'round'; g.beginPath(); s.pts.forEach(([x, y], m) => m ? g.lineTo(x * cv.width, y * cv.height) : g.moveTo(x * cv.width, y * cv.height)); g.stroke(); }
  g.globalAlpha = 1;
}
function inkTools() {
  const T = PR.tool; $('#pres').classList.toggle('inking', T.on); $('#psTools').hidden = !T.on; $('#psWb').hidden = !T.wb;
  $$('#psTools [data-ink]').forEach(b => b.classList.toggle('on', (b.dataset.ink === 'c' && b.dataset.v === T.c && T.mode !== 'er') || (b.dataset.ink === 'mode' && b.dataset.v === T.mode) || (b.dataset.ink === 'wb' && T.wb)));
  $$('[data-pr="ink"]').forEach(b => b.classList.toggle('on', T.on)); inkDraw();
}
function drawTimer() { const el = $('#psT'); if (!el || !PR) return; const m = Math.floor(Math.abs(PR.left) / 60), sec = Math.abs(PR.left) % 60; el.textContent = PR.left || PR.run ? `${PR.left < 0 ? '−' : ''}${m}:${String(sec).padStart(2, '0')}` : ''; el.classList.toggle('neg', PR.left < 0); $$('[data-pr="timer"]').forEach(b => b.classList.toggle('on', PR.run)); }
function toggleTimer() { if (!PR) return; PR.run = !PR.run; clearInterval(PR.timer); if (PR.run) PR.timer = setInterval(() => { PR.left--; drawTimer(); }, 1000); drawTimer(); liveSync(); }
function exitPres() {
  if (!PR) return; clearInterval(PR.timer);
  const picks = Object.values(PR.log); if (picks.length) { const v = PR.v; v.log = [...(v.log || []), {at: Date.now(), picks}].slice(-30); LP.ctx()?.save(); }
  try { PR.H?.stop(); } catch (e) {} removeEventListener('resize', PR.fit); PR = null;
  const el = $('#pres'); el.hidden = true; el.innerHTML = '<div id="psv"></div><div id="psbar"></div>'; el.className = '';
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  LP.onExit?.();
}
LP.exit = exitPres;

/* ---------- slide tương tác của giáo án mẫu ---------- */
async function lsVoice(text, o) {
  const {tts} = KH.cap;
  if (tts) { try { tts.stop?.(); await tts.speak(String(text).slice(0, 2000), {voice: o.vo || undefined, rate: +o.r || 1}); } catch (e) { if (e?.code === 'not_granted') KH.toast(t('tts_na')); } return; }
  if (window.speechSynthesis) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = +o.r || 1; u.pitch = +o.pi || 1; speechSynthesis.speak(u); return; }
  KH.toast(t('tts_na'));
}
const fullText = (u, n = 12000) => KH.B.unitText(u, n);
async function lsAI(b) {
  const box = b.closest('.ls-ai'), out = box.querySelector('.ls-aio'), inp = box.querySelector('input,textarea'), sample = KH.cap.sample; if (!sample) { out.textContent = t('noai'); return; }
  out.innerHTML = '<div class="ps-ai-text">…</div>'; const o = out.firstChild;
  try { const r = await sample(`${LP.GUARD()}\n\n${box.dataset.q}${inp && inp.value.trim() ? `\n\nSTUDENT INPUT: ${inp.value.trim()}` : ''}\n\nAnswer in ${LP.LANGNAME()}, at most 120 words, plain text. Whatever is not in the original text must be clearly presented as a creative hypothesis, never attributed to the author. Do not tell the student what to feel.\n\nUNIT TEXT:\n${fullText(PR.u, 10000)}`, {onText: ({text}) => { o.textContent = text; }, cache: false}); o.textContent = r.text;
    out.insertAdjacentHTML('beforeend', `<p class="ps-src">🎨 ${tx('Giả định sáng tạo do AI – hãy đối chiếu với nguyên tác', 'AI ijodiy taxmini – asl matn bilan solishtiring')}</p>`); }
  catch (e) { o.textContent = e?.code === 'rate_limited' ? '⏳' : '⚠'; }
}
function lsAct(b) {
  const sl = b.closest('.ps-slide'), a = b.dataset.ls;
  if (a === 'vo') { sl.querySelectorAll('.ls-voice').forEach(x => x.classList.toggle('on', x === b)); lsVoice(PR.S[PR.i].vo || '', b.dataset); return; }
  if (a === 'hs') { sl.querySelectorAll('.ls-hs').forEach(x => x.classList.toggle('on', x === b)); b.classList.add('seen'); sl.querySelectorAll('.ls-hsc').forEach(c => { c.hidden = c.dataset.i !== b.dataset.i; }); const h = sl.querySelector('.ls-hint'); if (h) h.hidden = true; const n = sl.querySelectorAll('.ls-hs.seen').length, m = sl.querySelectorAll('.ls-hs').length, c = sl.querySelector('.ls-hscount'); if (c) c.textContent = `${n}/${m}`; return; }
  if (a === 'simt') { sl.querySelectorAll('[data-ls=simt]').forEach(x => x.classList.toggle('on', x === b)); sl.querySelectorAll('.ls-sc').forEach(c => { c.hidden = c.dataset.ci !== b.dataset.ci; }); return; }
  if (a === 'sim') { const sc = b.closest('.ls-sc'); sc.querySelectorAll('.ls-op').forEach(x => x.classList.toggle('on', x === b)); sc.querySelectorAll('.ls-rc').forEach(c => { c.hidden = c.dataset.oi !== b.dataset.oi; }); const bk = sc.querySelector('.ls-book'); if (bk) bk.hidden = false; return; }
  if (a === 'ms') { b.classList.toggle('done'); const box = b.closest('.ls-ms'), T = [...box.querySelectorAll('.ls-task')], tot = T.reduce((s, x) => s + +x.dataset.pt, 0), got = T.filter(x => x.classList.contains('done')).reduce((s, x) => s + +x.dataset.pt, 0);
    box.querySelector('.ls-msbar i').style.width = Math.round(got / tot * 100) + '%'; box.querySelector('.ls-pts').textContent = `${got}/${tot}`; const w = got === tot; box.classList.toggle('win', w); box.querySelector('.ls-rw').hidden = !w; return; }
  if (a === 'ai') lsAI(b);
}

/* ---------- ✦ AI trong slide ---------- */
const AI2 = {life: 1, context: 1, gloss: 1, char: 1, map: 1, socratic: 1, compare: 1, creative: 1, lang: 1, path: 1};
async function presAI2(kind, box) {
  const u = PR.u, out = box.querySelector('.ps-out') || box, sample = KH.cap.sample;
  if (!sample) { out.textContent = t('noai'); return; }
  const full = fullText(u, 12000), q = box.dataset.q || '', L = LP.LANGNAME(), G0 = LP.GUARD(), normQ = LP.normQ;
  const inpEl = box.querySelector('.ps-inp'), inp = inpEl?.value.trim() || '', who = box.querySelector('.ps-who')?.value || '';
  if ((kind === 'char' || kind === 'socratic') && !inp) { inpEl?.focus(); return; }
  if (kind === 'lang') {
    out.textContent = '…';
    try { const src = q || full, tr = KH.lang === 'uz' ? '' : `, "t": literal translation into ${L}`;
      const r = await sample.json(`${G0}\n\nA literature teacher wants to pause on the most beautiful, striking or unusual words of this passage and analyse their craft with grade-11 students. From the PASSAGE pick 4–6 words or short phrases (2–8 words): vivid imagery, metaphor, simile, epithet, personification, hyperbole, repetition, sound play, unusual combinations, archaic or poetic words. Copy each EXACTLY as written in the PASSAGE. Return JSON {"items":[{"q": exact phrase${tr}, "d": device name in ${L}, "w": what makes it beautiful, 2 sentences in ${L}, "a": one question in ${L} the teacher can ask}]}. Never invent or rewrite words.\n\nPASSAGE:\n${src}`);
      const N = normQ(src + '\n' + full), it = (Array.isArray(r?.items) ? r.items : []).filter(x => x && x.q && N.includes(normQ(x.q))).slice(0, 6);
      if (!it.length) { out.textContent = tx('AI chưa tìm thêm được chữ trích đúng nguyên văn – các gợi ý ở trên vẫn dùng được; có thể bấm thử lại.', 'Aniq iqtibos topilmadi – qayta urinib koʻring.'); return; }
      out.innerHTML = `<div class="ps-lx">${it.map(x => `<button class="lx"><b>«${esc(String(x.q))}»</b>${x.t ? `<small>${esc(String(x.t))}</small>` : ''}<span class="lx-a" hidden><i>${esc(String(x.d || ''))}</i>${esc(String(x.w || ''))}${x.a ? `<em>❓ ${esc(String(x.a))}</em>` : ''}</span></button>`).join('')}</div><p class="ps-src">${tx('Nhấn vào từng chữ để mở phần phân tích. Hỏi HS trước, mở sau.', 'Tahlilni ochish uchun soʻzni bosing.')}</p>`;
    } catch (e) { out.textContent = '⚠ ' + (e?.code || ''); }
    return;
  }
  if (kind === 'compare') {
    out.textContent = '…';
    try { const C = LP.cmpOf(u), cq = LP.cqOf(u, PR.v), tr = KH.lang === 'uz' ? '' : `, "t": translation of q into ${L}`;
      const r = await sample.json(`${G0}\n\nComparative analysis for a grade-11 literature lesson. Central question: "${cq}". Compare A = "${C.a}" and B = "${C.b}" in the UNIT TEXT along these axes, in this order: ${C.rows.map((x, i) => `${i + 1}) ${x}`).join('; ')}. For each axis give for A and for B: "p": one short point in ${L} (max 18 words); "q": a short quotation (max 12 words) copied EXACTLY from the UNIT TEXT that supports the point, or "" if none${tr}; "pg": the page number from the nearest page marker before the quotation. Then "c": one sentence in ${L}: the core difference and why. Return JSON {"rows":[{"a":{"p","q","pg"},"b":{...}}], "c":"..."}. Never invent quotations.\n\nUNIT TEXT:\n${full}`);
      const N = normQ(full), T = box.closest('.ps-slide')?.querySelector('.ps-tbl'), rows = Array.isArray(r?.rows) ? r.rows : [];
      const cell = x => { if (!x) return ''; const ok = x.q && N.includes(normQ(x.q)); return `<div class="aif">${esc(String(x.p || ''))}${ok ? `<br><i>«${esc(String(x.q))}»</i>${x.t ? ` <small>${esc(String(x.t))}</small>` : ''}${x.pg ? ` <small>(${t('pg')} ${esc(String(x.pg))})</small>` : ''}` : x.q ? ` <small>⚠ ${tx('câu trích AI đưa ra không có trong văn bản – đã ẩn', 'iqtibos matnda topilmadi – yashirildi')}</small>` : ''}</div>`; };
      T?.querySelectorAll('tr[data-r]').forEach(tr2 => { const x = rows[+tr2.dataset.r] || {}; const td = tr2.querySelectorAll('td'); td[1].innerHTML = cell(x.a); td[2].innerHTML = cell(x.b); });
      out.innerHTML = `${r?.c ? `<p class="ps-q sm">✍ ${esc(String(r.c))}</p>` : ''}<button class="ps-btn sm" data-aitog="1">👁 ${tx('Ẩn / hiện gợi ý của AI', 'AI takliflarini yashirish / koʻrsatish')}</button><p class="ps-src">${tx('Gợi ý để GV đối chiếu với bảng của HS – dẫn chứng đã được kiểm tra có trong văn bản.', 'Iqtiboslar matnda tekshirildi.')}</p>`;
      out.onclick = e => { if (!e.target.closest('[data-aitog]')) return; T?.classList.toggle('aihide'); out.querySelector('.ps-q')?.classList.toggle('aihide'); };
    } catch (e) { out.textContent = '⚠ ' + (e?.code || ''); }
    return;
  }
  if (kind === 'map') {
    out.textContent = '…';
    try { const r = await sample.json(`${G0}\n\nBuild a "literary world map" of this unit for grade-11 students, in ${L}. Return JSON {"place":[{"t":"...","s":"text"}],"time":[...],"people":[...],"ev":[...]} with 2–4 short items in each list. "s" is "text" if stated in the unit text, "context" if established background, "assume" if an imaginative reconstruction. "ev" items are short exact phrases from the unit text, with the page if visible. Never invent quotations.\n\nUNIT TEXT:\n${full}`);
      const M = box.parentElement.querySelector('.ps-map'), ic = {text: '📖', context: '📜', assume: '🎨'};
      ['place', 'time', 'people', 'ev'].forEach(k => { const ul = M?.querySelector(`[data-k="${k}"] ul`); if (ul) ul.innerHTML = (Array.isArray(r?.[k]) ? r[k] : []).slice(0, 4).map(x => `<li>${ic[x?.s] || '🎨'} ${esc(String(x?.t || ''))}</li>`).join(''); });
      out.textContent = ''; } catch (e) { out.textContent = '⚠'; }
    return;
  }
  const P = {
    life: `Write ONE open, thought-provoking life question in ${L} (one sentence) that leads 16–17-year-old students toward this unit's theme, without naming the author or the characters. Output only the question.`,
    context: `You are the teacher giving a short (at most 5 minutes) literary lecture in ${L}: introduce the author, the historical and cultural context, and the work, in 5–6 short sentences. Start each sentence with 📖 if it is stated in the unit text, 📜 if it is well-established background, or 🎨 if it is an imaginative reconstruction. Do not invent quotations, dates or facts you are unsure of.`,
    gloss: `From the PASSAGE below, pick 5–7 old, rare or difficult words or phrases. One per line: the word exactly as written — its meaning in this context (short, in ${L}). Do not rewrite or modernize the passage.\n\nPASSAGE:\n${q}`,
    char: `Speak in the role of "${who}" from this work, answering the student's question below in ${L}: first person, 3–4 sentences, based only on the unit text. Then a line starting "📖" naming which part of the text (page if visible) supports the answer, and a line starting "🎨" saying what in your answer is a creative assumption beyond the text. Never invent quotations. End with one short question back to the student.\n\nSTUDENT'S QUESTION:\n${inp}`,
    socratic: `You are a Socratic tutor in a grade-11 literature class. Central question: ${q || '(see the unit)'}\nA student's or group's opinion is below. Do NOT give your own interpretation or any answer. In ${L}: if the opinion cites no detail from the text, first say so gently in one sentence. Then ask exactly 3 short numbered questions: 1) which detail in the text supports it, 2) an opposing reading, posed as a question, 3) how they would answer a classmate who disagrees.\n\nOPINION:\n${inp}`,
    path: kind !== 'path' ? '' : (() => { const [n, ln] = q.split('|||'); const p = LP.P(+n); return `You are demonstrating, on the classroom screen, the textbook pathway "${LP.pt(p, 0)}" (${LP.pt(p, 1)}). Your role: ${LP.pt(p, 2)}. Work on this line from the original: "${ln || ''}". In ${L}, 4–6 short sentences; quote exact words from the text only; mark anything beyond the text as an assumption. End with one question for the class.`; })(),
    creative: `A student chose this creative product: ${q}. In ${L}, give: a 4-step plan (bullets); 3 questions that help ground it in specific details of the text; and a one-line reminder to mark clearly which parts are their own invention. Do NOT write the product or any part of it.`
  };
  out.innerHTML = '<div class="ps-ai-text"></div>'; const o = out.firstChild;
  try { const r = await sample(`${G0}\n\n${P[kind]}\n\nUNIT TEXT:\n${full}`, {onText: ({text}) => { o.textContent = text; }, cache: kind !== 'char' && kind !== 'socratic'}); o.textContent = r.text; } catch (e) { o.textContent = '⚠'; }
}
async function presAI(kind, box) {
  const u = PR.u, sample = KH.cap.sample; if (!sample) { box.textContent = t('noai'); return; }
  const full = fullText(u, 12000), L = LP.LANGNAME(), G0 = LP.GUARD();
  const TXK = {
    simple: `Some students did not follow the passage below. Explain it in plain, simple ${L} for them in 4 short sentences: who is speaking or acting, what happens, the main feeling, and one key image. Stay with what the text says; no interpretation.\n\nPASSAGE:\n${box.dataset.q || ''}`,
    deep: `The class understood this unit well. Ask TWO open, demanding interpretive questions about it for strong grade-11 students, one line each, numbered. No answers.`,
    model: `Write a short MODEL answer (80–110 words) to the discussion question below, as a strong student would, quoting one phrase from the text with its page if visible. Start with a line saying it is a model for analysis, not for copying. Then end with: "${tx('Đoạn này mạnh ở đâu? Còn thiếu gì?', 'Bu javob qayerda kuchli? Nima yetishmaydi?')}"\n\nQUESTION:\n${box.dataset.q || ''}`,
    counter: `Offer ONE contrasting but defensible interpretation of the central question below, in 3–4 sentences, grounded in the text. End with a question inviting the class to defend or refute it.\n\nQUESTION:\n${box.dataset.q || ''}`,
    world: `Paint the historical, cultural and physical world of this work for the whole class in 4–5 vivid sentences, without revealing the plot or interpreting. End with one question to the class.`
  };
  if (TXK[kind]) { box.innerHTML = '<div class="ps-ai-text"></div>'; const o = box.firstChild; try { const r = await sample(`${G0}\n\n${TXK[kind]}\n\nUNIT TEXT:\n${full}`, {onText: ({text}) => { o.textContent = text; }}); o.textContent = r.text; } catch (e) { o.textContent = '⚠'; } return; }
  if (kind === 'quiz') { box.innerHTML = '<p class="ps-sub">…</p>'; try { const qs = await sample.json(`Write 4 multiple-choice questions in ${L} checking comprehension of facts in this literature unit (plot facts, author, genre, terms) — not opinions or feelings. Return JSON [{"q":"...","o":["...","...","..."],"a":index}].\n\n${full}`, {modelTier: 'quick'}); box.innerHTML = (Array.isArray(qs) ? qs : []).slice(0, 4).map((q, i) => `<div class="ps-mcq" data-a="${+q.a}"><b>${i + 1}. ${esc(q.q)}</b><div>${(q.o || []).map((o, m) => `<button class="ps-opt" data-m="${m}">${'ABCD'[m]}. ${esc(o)}</button>`).join('')}</div></div>`).join('') + '<p class="ps-src">AI</p>'; } catch (e) { box.textContent = '⚠'; } }
}

/* ---------- sự kiện ---------- */
document.addEventListener('click', e => {
  const z = document.getElementById('psZoom'); if (z && e.target.closest('#psZoom')) { z.remove(); return; }
  if (!PR) return;
  const im = e.target.closest('#psStage .ps-gal img, #psStage .ls-gal img'); if (im) { const d = document.createElement('div'); d.id = 'psZoom'; d.innerHTML = `<img src="${esc(im.getAttribute('src'))}" alt=""><p>${esc(im.alt)}</p>`; (document.fullscreenElement || document.body).appendChild(d); return; }
  const ls = e.target.closest('#psStage [data-ls]'); if (ls) { lsAct(ls); return; }
  const lx = e.target.closest('.ps-lx .lx'); if (lx) { const a = lx.querySelector('.lx-a'); if (a) { a.hidden = !a.hidden; lx.classList.toggle('open', !a.hidden); } return; }
  const b = e.target.closest('#pres [data-pr], #pres [data-pai], #pres [data-psay], #pres .ps-opt, #pres [data-ink], #psQr'); if (!b) return;
  const a = b.dataset.pr;
  if (a === 'live') { liveToggle(); return; }
  if (a === 'livex') { $('#psLive').hidden = true; return; }
  if (a === 'br') { choose(b.dataset.v); return; }
  if (a === 'show') { liveCmd('show'); return; }
  if (a === 'ctlwin') { if (!PR.H?.openWindow()) KH.toast(tx('Trình duyệt chặn cửa sổ mới – hãy cho phép cửa sổ bật lên, hoặc dùng mã QR trên điện thoại.', 'Brauzer yangi oynani blokladi – QR koddan foydalaning.')); return; }
  if (a === 'ctlqr') { const k = $('#psLive .qrk'); k.hidden = !k.hidden; if (!k.hidden) qrInto(k, PR.H.consoleUrl(), 170); return; }
  if (b.classList.contains('ps-opt')) { const q = b.closest('.ps-mcq'); q.querySelectorAll('.ps-opt').forEach(x => x.classList.toggle('ok', +x.dataset.m === +q.dataset.a)); if (+b.dataset.m !== +q.dataset.a) b.classList.add('no'); return; }
  if (b.dataset.ink) { const T = PR.tool, k = b.dataset.ink; if (k === 'c') { T.c = b.dataset.v; if (T.mode === 'er') T.mode = 'pen'; } else if (k === 'mode') T.mode = b.dataset.v; else if (k === 'clear') PR.ink[T.wb ? 'wb' : PR.i] = []; else if (k === 'wb') T.wb = !T.wb; inkTools(); return; }
  if (b.id === 'psQr' || b.closest('#psQr')) { $('#psQr').classList.toggle('big'); drawQr(); return; }
  if (b.dataset.pai) { const box = b.closest('.ps-ai') || b.parentElement; (AI2[b.dataset.pai] ? presAI2 : presAI)(b.dataset.pai, AI2[b.dataset.pai] ? box : (box.querySelector('.ps-out') || box)); return; }
  if (b.dataset.psay) { KH.say(PR.S[PR.i].say || ''); return; }
  if (a === 'prev') step(-1); else if (a === 'next') step(1);
  else if (a === 'notes') { const n = $('#psNotes'); n.hidden = !n.hidden; b.classList.toggle('on', !n.hidden); if (!n.hidden) drawNotes(); }
  else if (a === 'ink') { PR.tool.on = !PR.tool.on; if (!PR.tool.on) PR.tool.wb = false; inkTools(); }
  else if (a === 'qr') { const q = $('#psQr'); q.hidden = !q.hidden; b.classList.toggle('on', !q.hidden); if (!q.hidden) drawQr(); }
  else if (a === 'timer') toggleTimer(); else if (a === 'black') { $('#pres').classList.toggle('blk'); liveSync(); }
  else if (a === 'fs') { document.fullscreenElement ? document.exitFullscreen().catch(() => {}) : $('#pres').requestFullscreen?.().catch(() => {}); }
  else if (a === 'exit') exitPres();
});
document.addEventListener('keydown', e => {
  if (!PR || $('#pres').hidden || e.target.matches?.('input,textarea,select') || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (k === 'ArrowRight' || k === ' ' || k === 'PageDown') { e.preventDefault(); step(1); }
  else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); step(-1); }
  else if (k === 'Escape') { if ($('#psZoom')) $('#psZoom').remove(); else if (!document.fullscreenElement) exitPres(); }
  else if (k === 'f' || k === 'F') { document.fullscreenElement ? document.exitFullscreen().catch(() => {}) : $('#pres').requestFullscreen?.().catch(() => {}); }
  else if (k === 'b' || k === 'B') { $('#pres').classList.toggle('blk'); liveSync(); }
  else if (k === 'l' || k === 'L') liveToggle();
  else if (k === 't' || k === 'T') toggleTimer();
  else if (k === 'n' || k === 'N') $('#pres [data-pr="notes"]')?.click();
  else if (k === 'd' || k === 'D') $('#pres [data-pr="ink"]')?.click();
  else if (k === 'q' || k === 'Q') $('#pres [data-pr="qr"]')?.click();
});
})();
