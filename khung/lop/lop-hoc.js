/* KHUNG · Lớp II: Lớp học số — soạn giảng.
   Nhiều phương án cho mỗi bài (mới / nhân bản / xoá / ✨ AI soạn), giáo án mẫu viết tay ⭐ (lessons.json) là phương án đầu,
   6 giai đoạn ASLEM (một phương pháp mỗi bước, phút, ✦ AI, lời dặn GV), tick nội dung của sách đưa vào slide,
   câu hỏi / bài làm của học sinh → slide "Từ các em", tư liệu dẫn nhập (đoạn dẫn, tranh, video, liên kết; tải ảnh qua assets),
   dàn slide biên tập được (sửa, thêm ý, thêm / nhập slide PDF-ảnh-dàn ý, sắp xếp kéo thả, ẩn/hiện, về mặc định), giao diện trình chiếu.
   Dữ liệu dùng đúng đường của bản mẫu: data/users/<uid>/pl_<lớp|all>_<bài> {cur, vs[]}, cfg/<bài>[@lớp].world.
   Hộp câu hỏi, bài nộp, bức tường, bảng nhóm, quản lý lớp, giao bài: lop/quan-ly.js (KH.QL). Trình chiếu: lop/trinh-chieu.js. */
(() => {
'use strict';
const KH = window.KH, {$, $$, esc, snip} = KH.u, LP = KH.LP = KH.LP || {};
const tx = (a, b) => KH.tx(a, b), T2 = a => KH.L2(a), QL = () => KH.QL || {};
const CL = KH.CL = Object.assign(KH.CL || {}, {u: null, tab: KH.ls.get('cltab') || 'plan', cls: KH.ls.get('tcls') || '', roster: KH.CL?.roster || [], v: null, d: null, ql: true});
const TABS = () => [['plan', '📋 ' + tx('Các bước giáo án', 'Bosqichlar')], ['deck', '🎞 ' + tx('Dàn slide', 'Slaydlar')], ['qa', '❓ ' + tx('Hộp câu hỏi', 'Savollar')], ['sub', '📝 ' + tx('Bài nộp', 'Ishlar')], ['wall', '👥 ' + tx('Bức tường lớp', 'Sinf devori')], ['grp', '🧩 ' + tx('Bảng nhóm', 'Guruhlar')], ['look', '🎨 ' + tx('Giao diện', 'Koʻrinish')]];
const curClass = () => (QL().list || []).find(c => c.id === CL.cls) || (CL.roster || []).find(c => c.id === CL.cls) || null;
LP.curClass = curClass;

/* ---------- phương án: data/users/<uid>/pl_<lớp|all>_<bài> ---------- */
const planKey = () => `pl_${CL.cls || 'all'}_${CL.u.id}`;
const PLANS = {}, timers = {};
async function planLoad() {
  const key = planKey(); if (PLANS[key]) return (CL.d = PLANS[key]);
  const {db, uid} = KH.cap; let d = null;
  if (db && uid) { try { const s = await db.doc(`data/users/${uid}/${key}`).get(); if (s.exists) d = JSON.parse(JSON.stringify(s.data())); } catch (e) {} }
  if (!d) d = KH.ls.get(key);
  if (!d || !d.vs?.length) { const v = LP.defaultVariant(CL.u, tx('Phương án A', 'A variant')); d = {cur: v.id, vs: [v]}; }
  const lv = LP.lsnVariant(CL.u);
  if (lv && !d.vs.some(x => x.id === lv.id) && !d.tplGone) { d.vs.unshift(lv); if (!d.tplSeen) d.cur = lv.id; d.tplSeen = 1; }
  d.vs.forEach(v => { v.sq = v.sq || []; v.sw = v.sw || []; v.look = v.look || {th: 'samarkand', tr: 'fade', an: 'rise'}; v.st.forEach(s => { if (!Array.isArray(s.pick)) s.pick = []; }); });
  return (CL.d = PLANS[key] = d);
}
function planSave(now) {
  const key = planKey(), d = PLANS[key]; if (!d) return; KH.ls.set(key, d);
  clearTimeout(timers[key]); const go = () => { const {db, uid} = KH.cap; if (db && uid) db.doc(`data/users/${uid}/${key}`).set(JSON.parse(JSON.stringify(d))).catch(() => {}); const s = $('#clSaved'); if (s) { s.textContent = '✓ ' + tx('Đã lưu', 'Saqlandi'); setTimeout(() => { s.textContent = ''; }, 1500); } };
  if (now) go(); else timers[key] = setTimeout(go, 600);
}
const curVar = () => { const d = CL.d; return d?.vs.find(v => v.id === d.cur) || d?.vs[0]; };
CL.savePlan = async () => { planSave(true); draw(); };
const slidesOf = v => LP.buildSlides(v, {u: CL.u, cls: curClass()});
const deckList = v => LP.arrange(v, slidesOf(v), CL.u, true);
LP.ctx = () => { const v = curVar(); if (!v || !CL.u) return null; return {v, u: CL.u, cls: curClass(), slides: () => LP.arrange(v, slidesOf(v), CL.u), save: () => planSave()}; };
LP.slides = () => { const v = curVar(); return v ? LP.arrange(v, slidesOf(v), CL.u) : []; };
LP.onExit = () => { if (KH.view.k === 'cls') draw(); };

/* ---------- tư liệu dẫn nhập: cfg/<bài>[@lớp] {world} ---------- */
async function worldLoad(id, force) {
  if (!force && id in LP.W) return; const {db} = KH.cap; if (!db) return;
  try { let w;
    if (CL.cls) { const s = await db.doc(`cfg/${id}@${CL.cls}`).get(); if (s.exists && s.data().world) w = s.data().world; }
    if (!w) { const s = await db.doc(`cfg/${id}`).get(); if (s.exists && s.data().world) w = s.data().world; }
    if (w) LP.W[id] = JSON.parse(JSON.stringify(w)); else if (force) delete LP.W[id];
  } catch (e) {}
}
async function worldSave(id, w) {
  const {db} = KH.cap; const path = `cfg/${id}${CL.cls ? '@' + CL.cls : ''}`;
  LP.W[id] = w || null;
  if (!db) { KH.toast(tx('Đã lưu trên máy này', 'Qurilmada saqlandi')); return; }
  try { if (KH.ai?.saveWorld && KH.B.unitById?.[id]) await KH.ai.saveWorld(KH.B.unitById[id], w || null); else await db.doc(path).set({world: w || null}, {merge: true}); KH.toast('✓ ' + tx('Đã lưu tư liệu', 'Saqlandi') + (CL.cls ? ' · ' + (QL().clsName?.(CL.cls) || CL.cls) : '')); } catch (e) { KH.toast('⚠ ' + (e?.code || '')); }
}
let ASSETS;
async function uploadImg(blob) {
  if (ASSETS === undefined) ASSETS = window.claude?.use ? await window.claude.use('assets').catch(() => null) : null;
  if (ASSETS) { try { const r = await ASSETS.upload(blob); if (r?.url) return r.url; } catch (e) {} }
  return null;
}
async function shrink(file, max = 1920) {
  const url = URL.createObjectURL(file); try {
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
    const k = Math.min(1, max / Math.max(im.width, im.height)); const cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
    cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); return await new Promise(ok => cv.toBlob(ok, 'image/jpeg', .88));
  } finally { URL.revokeObjectURL(url); }
}
LP.uploadImg = uploadImg; LP.shrink = shrink;
const WM_T = () => ({img: tx('🖼 Tranh / ảnh', '🖼 Rasm'), video: tx('▶ Video', '▶ Video'), link: tx('🔗 Liên kết / tư liệu', '🔗 Havola')});
async function worldDialog() {
  const u = CL.u, id = u.id; await worldLoad(id, true);
  const w0 = LP.W[id] || (KH.B.world?.[id] ? JSON.parse(JSON.stringify(KH.B.world[id])) : null);
  const L = x => Array.isArray(x) ? T2(x) : (x || '');
  const w = {text: L(w0?.text), ask: L(w0?.ask), ai: w0?.ai !== false, items: (w0?.items || []).map(x => ({t: x.t || 'img', url: LP.asset(x.url || x.src), cap: L(x.cap)}))};
  const body = KH.dialog('🎬 ' + tx('Tư liệu dẫn nhập · Bước vào thế giới tác phẩm', 'Kirish materiallari · Asar olamiga kirish'), `
    <p class="hint">${tx('Dẫn học sinh vào thời kỳ, bối cảnh, không gian của tác phẩm trước khi đọc: đoạn dẫn chuyện, hoàn cảnh lịch sử, tranh ảnh, bản đồ, video… Không kể trước cốt truyện. Học sinh thấy các tư liệu này ở con đường cảm thụ số 1; chúng tự vào slide ở bước Khởi động.', 'Oʻqishdan oldin davr va muhitni koʻrsating. Syujetni oldindan aytmang.')}</p>
    <p class="hint">${tx('Bài', 'Dars')}: <b>${esc(KH.uTitle(u))}</b> · ${tx('Lưu cho', 'Saqlanadi')}: <b>${CL.cls ? esc(QL().clsName?.(CL.cls) || CL.cls) : tx('mọi lớp', 'barcha sinflar')}</b></p>
    <label class="lbl" for="wT">${tx('Đoạn dẫn chuyện / bối cảnh lịch sử', 'Kirish matni / tarixiy muhit')}</label><textarea id="wT" style="min-height:130px">${esc(w.text)}</textarea>
    <div class="arow"><button class="abtn" id="wDraft">✨ ${tx('AI viết nháp đoạn dẫn', 'AI qoralama')}</button></div>
    <label class="lbl">${tx('Tranh, ảnh, video, liên kết', 'Rasm, video, havolalar')}</label><div id="wList" class="wlist"></div>
    <div class="wadd"><select id="wTy">${Object.entries(WM_T()).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select><input type="file" id="wF" accept="image/*"><input class="t" id="wU" placeholder="https://…" style="flex:2;min-width:160px"><input class="t" id="wC" placeholder="${tx('Chú thích & nguồn', 'Izoh va manba')}" style="flex:3;min-width:160px"><button class="btn" id="wAdd">＋ ${tx('Thêm', 'Qoʻshish')}</button></div>
    <p class="hint">${tx('Ảnh: tải tệp lên hoặc dán địa chỉ https://. Video: tệp MP4 (≤ 20 MB) hoặc link YouTube. Ghi rõ nguồn.', 'Manbani koʻrsating.')}</p>
    <div class="arow"><button class="abtn" id="wSug">✨ ${tx('AI gợi ý tư liệu nên tìm', 'AI material taklifi')}</button></div><div id="wSugOut"></div>
    <label class="lbl" for="wA">${tx('Câu hỏi khơi gợi (không bắt buộc)', 'Savol (ixtiyoriy)')}</label><input class="t" id="wA" maxlength="300" style="width:100%" value="${esc(w.ask)}">
    <label class="hint" style="display:block;margin:10px 0"><input type="checkbox" id="wAi" ${w.ai ? 'checked' : ''}> ${tx('Sau tư liệu của thầy cô, vẫn để AI trò chuyện dựng thêm bối cảnh với học sinh', 'AI ham muhitni chizsin')}</label>
    <div class="arow"><button class="btn" id="wOk">${tx('Lưu tư liệu', 'Saqlash')}</button>${LP.worldCount(w0) ? `<button class="abtn" id="wDel">${tx('Xoá hết', 'Hammasini oʻchirish')}</button>` : ''}<span id="wMsg" class="hint"></span></div>`);
  const $b = s => body.querySelector(s), msg = $b('#wMsg');
  const paint = () => { $b('#wList').innerHTML = w.items.map((x, i) => `<div class="wli"><span class="wlt">${WM_T()[x.t] || ''}</span>${x.t === 'img' ? `<img src="${esc(LP.safeUrl(x.url))}" alt="">` : ''}<span class="wlc">${esc(x.cap || x.url)}</span><button class="abtn" data-wm="up" data-i="${i}" ${i ? '' : 'disabled'}>↑</button><button class="abtn" data-wm="del" data-i="${i}">✕</button></div>`).join('') || `<p class="hint">${tx('Chưa có tư liệu nào.', 'Hozircha yoʻq.')}</p>`; };
  paint();
  $b('#wList').onclick = e => { const b = e.target.closest('[data-wm]'); if (!b) return; const i = +b.dataset.i; if (b.dataset.wm === 'del') w.items.splice(i, 1); else if (i) [w.items[i - 1], w.items[i]] = [w.items[i], w.items[i - 1]]; paint(); };
  $b('#wTy').onchange = () => { const v = $b('#wTy').value; $b('#wF').hidden = v === 'link'; $b('#wF').accept = v === 'video' ? 'video/mp4,video/webm' : 'image/*'; };
  $b('#wAdd').onclick = async () => {
    const t0 = $b('#wTy').value, f = $b('#wF').files[0], cap = $b('#wC').value.trim(); let url = $b('#wU').value.trim();
    if (t0 === 'video' && f) { if (f.size > 20 * 1048576) { msg.textContent = tx('⚠ Video tối đa 20 MB.', '⚠ 20 MB'); return; } msg.textContent = tx('Đang tải video lên…', 'Yuklanmoqda…'); url = await uploadImg(f); if (!url) { msg.textContent = tx('⚠ Không tải được lên (cần quyền chỉnh sửa trên claude.ai).', '⚠ Xato'); return; } }
    if (t0 === 'img' && f) { msg.textContent = tx('Đang tải ảnh lên…', 'Yuklanmoqda…'); url = await uploadImg(await shrink(f).catch(() => f) || f); if (!url) { msg.textContent = tx('⚠ Không tải được ảnh lên (cần quyền chỉnh sửa trên claude.ai).', '⚠ Xato'); return; } }
    if (!url) { msg.textContent = tx('Chọn tệp hoặc dán địa chỉ.', 'Fayl yoki manzil kerak'); return; }
    if (!LP.safeUrl(url)) { msg.textContent = tx('Địa chỉ phải bắt đầu bằng https://', 'https:// kerak'); return; }
    w.items.push({t: t0, url, cap: cap.slice(0, 300)}); $b('#wU').value = ''; $b('#wC').value = ''; $b('#wF').value = ''; msg.textContent = ''; paint();
  };
  const full = () => KH.B.unitText(u, 11000);
  $b('#wDraft').onclick = async () => { if (!KH.cap.sample) { KH.toast(KH.t('noai')); return; } const ta = $b('#wT'); if (ta.value.trim() && !await KH.confirm(tx('Thay đoạn đang có bằng bản nháp của AI?', 'Almashtirilsinmi?'))) return;
    await KH.ai.ask(`${LP.GUARD()}\n\nHelp a literature teacher write the lead-in for PATHWAY 1 "Enter the World" of this unit. Write ONE narrative passage of 6–9 sentences in ${LP.LANGNAME()}, like the opening of a documentary: the era, the place, everyday life, sounds and objects, what people feared or hoped for. Use only well-established facts. Do NOT reveal the plot or the ending, and do not interpret the work. Plain text only.\n\nUNIT TEXT:\n${full()}`, {set textContent(x) { ta.value = x; }}); };
  $b('#wSug').onclick = async () => { const out = $b('#wSugOut'); if (!KH.cap.sample?.json) { out.textContent = KH.t('noai'); return; } out.innerHTML = `<p class="hint">…</p>`;
    try { const L2 = await KH.cap.sample.json(`A literature teacher prepares the pre-reading lead-in ("Enter the World") for this textbook unit. Suggest up to 6 REAL, findable materials (famous paintings or miniatures, historical photographs, maps, architecture, documentary clips, traditional music). Never invent titles. Return JSON: [{"type":"img"|"video"|"music"|"map","what":"what to look for, in ${LP.LANGNAME()}","why":"why, max 18 words","q":"search keywords"}].\n\nUNIT TEXT:\n${full()}`);
      const ic = {img: '🖼', video: '▶', music: '🎵', map: '🗺'};
      out.innerHTML = Array.isArray(L2) && L2.length ? `<div class="wsug">${L2.slice(0, 6).map(s => { const q = encodeURIComponent(s.q || s.what || ''); return `<div class="wsi"><b>${ic[s.type] || '•'} ${esc(s.what || '')}</b><span class="hint">${esc(s.why || '')}</span><span class="wsl"><code>${esc(s.q || '')}</code> <a href="https://commons.wikimedia.org/w/index.php?search=${q}" target="_blank" rel="noopener">Wikimedia Commons</a> · <a href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">YouTube</a></span></div>`; }).join('')}</div>` : '<p class="hint">—</p>';
    } catch (e) { out.innerHTML = `<p class="hint">⚠ ${esc(e?.code || '')}</p>`; } };
  const store = async world => { await worldSave(id, world); $('#dlg').close(); draw(); };
  $b('#wDel') && ($b('#wDel').onclick = async () => { if (await KH.confirm(tx('Xoá toàn bộ tư liệu dẫn nhập của bài này?', 'Oʻchirilsinmi?'))) store(null); });
  $b('#wOk').onclick = () => { w.text = $b('#wT').value.trim().slice(0, 4000); w.ask = $b('#wA').value.trim(); w.ai = $b('#wAi').checked; store(!w.text && !w.ask && !w.items.length && w.ai ? null : w); };
}

/* ---------- vào màn ---------- */
KH.addView('cls', {nav: ['II · Lớp học số', 'II · Raqamli sinf'], icon: '🎓', gv: true, async show(arg) {
  CL.u = KH.B.unitById[arg?.id] || CL.u || KH.R?.u || KH.B.units[0];
  if (location.hash !== '#cls') history.replaceState(null, '', '#cls');
  $('#main').innerHTML = `<div class="cls"><div class="empty">${esc(KH.t('wait'))}</div></div>`;
  await Promise.all([KH.napLuoi ? KH.napLuoi('lessons.json') : null, QL().clsLoad?.(), QL().loadRoster?.()].map(p => Promise.resolve(p).catch(() => {})));
  CL.roster = (QL().list?.length ? QL().list : QL().ROSTER || CL.roster || []).map(c => ({id: c.id, name: c.name}));
  await Promise.all([planLoad(), worldLoad(CL.u.id)]); draw();
}});
function draw() {
  if (KH.view.k !== 'cls' || !CL.u || !CL.d) return;
  const u = CL.u, d = CL.d, v = curVar(); if (!v) return; CL.v = v; const c = curClass();
  const total = v.st.reduce((s, x) => s + (+x.min || 0), 0), target = c?.len || 45;
  const ass = c && c.cur === u.id;
  const h = `<div class="cls"><div class="clbar"><b class="cllogo">🎓 <span>${esc(KH.t('cls'))}</span></b>
    <select id="cu" aria-label="${tx('Bài', 'Dars')}">${KH.B.units.map(x => `<option value="${x.id}"${x === u ? ' selected' : ''}>${esc(KH.uTitle(x))} · ${x.p[0]}–${x.p[1]}${LP.lsnOf(x) ? ' ⭐' : ''}</option>`).join('')}</select>
    <select id="cc" aria-label="${tx('Lớp', 'Guruh')}"><option value="">${esc(tx('Giáo án chung (mọi lớp)', 'Umumiy reja'))}</option>${(CL.roster || []).map(r => `<option value="${esc(r.id)}"${r.id === CL.cls ? ' selected' : ''}>${esc(r.name || r.id)}</option>`).join('')}</select>
    ${KH.cap.isT || !KH.cap.db ? `<button class="abtn" id="cnew" data-cl="classes">⚙ ${tx('Quản lý lớp', 'Guruhlar')} · ＋ ${tx('Lớp mới', 'Yangi sinf')}</button>` : ''}
    ${c ? `<button class="abtn${ass ? ' on' : ''}" data-cl="assign">📌 ${ass ? tx('Đã giao cho lớp', 'Topshirildi') : tx('Giao bài này cho lớp', 'Guruhga berish')}</button>` : ''}
    <span class="sp"></span><span id="clSaved" class="hint"></span><button class="btn" data-present>▶ ${tx('Trình chiếu', 'Namoyish')}</button></div>
    <div class="clplan"><div class="vtabs">${d.vs.map(x => `<button class="vtab" data-cl="var" data-id="${esc(x.id)}" aria-pressed="${x.id === v.id}">${esc(x.name)}</button>`).join('')}<button class="abtn" data-vnew>＋ ${tx('Phương án mới', 'Yangi')}</button><button class="abtn" data-vdup>⧉ ${tx('Nhân bản', 'Nusxa')}</button><button class="abtn" data-vai>✨ ${tx('AI soạn phương án', 'AI variant')}</button></div>
    <div class="vhead"><input class="t vname" data-cl="vname" value="${esc(v.name)}" aria-label="${tx('Tên phương án', 'Variant nomi')}"><span class="hint">${tx('Tổng', 'Jami')} <b class="${total > target ? 'over' : ''}">${total}</b>/${target} ${tx('phút', 'daqiqa')}${c ? ` · ${esc(c.name)}${c.level === 'adv' ? ' · ' + tx('nâng cao', 'chuqur') : ''}` : ''}</span>${d.vs.length > 1 ? `<button class="abtn" data-vdel>🗑 ${tx('Xoá phương án', 'Oʻchirish')}</button>` : ''}</div>
    ${v.tpl && LP.lsnOf(u) ? `<div class="sqs">⭐ <b>${esc(T2(LP.lsnOf(u).name))}</b><br><span class="hint">${esc(T2(LP.lsnOf(u).idea || ''))}</span><br><span class="hint">${tx('Giáo án mẫu viết sẵn cho bài này: slide riêng từng bước, giao diện riêng. Đổi phương pháp ở một bước thì bước đó trở về slide sinh tự động.', 'Namunaviy dars: har bosqich uchun oʻz slaydlari.')}</span></div>` : ''}
    <div id="vaiOut" class="hint"></div>${covHTML(v)}
    <div class="ctabs" role="tablist">${TABS().map(([k, l]) => `<button class="ib" data-ct="${k}" role="tab" aria-pressed="${CL.tab === k}">${esc(l)}</button>`).join('')}</div>
    <div id="cbody"></div></div></div>`;
  const keep = document.scrollingElement?.scrollTop || 0;
  $('#main').innerHTML = h; body(); if (document.scrollingElement) document.scrollingElement.scrollTop = keep; KH.emit('side');
  if (LP.trNeed()) { const o = $('#vaiOut'); LP.trFill((a, b) => { if (o) o.textContent = LP.trMsg(a, b); }).then(ok => { if (ok) draw(); }); }
}
function covHTML(v) {
  const g = LP.G(), on = v.st.filter(s => +s.min > 0), pp = new Set(on.flatMap(s => LP.mx(s.k, s.m).pp)), pm = new Set(on.flatMap(s => LP.mx(s.k, s.m).pm));
  return `<div class="meter"><div class="cov"><span class="covl">📚 ${tx('7 phương pháp của chương trình · Nhóm phương pháp', 'Dasturdagi 7 usul')} · ${pp.size}/${(g.nhomPP || []).length}</span>${(g.nhomPP || []).map((n, i) => `<span class="cvc${pp.has(i + 1) ? ' on' : ''}">${i + 1}. ${esc(T2(n))}</span>`).join('')}</div>
    <div class="cov"><span class="covl">✦ ASLEM P01–P07 · ${pm.size}/7</span>${Object.entries(g.moDun || {}).map(([k, n]) => `<span class="cvc${pm.has(k) ? ' on' : ''}">${k} ${esc(T2(n))}</span>`).join('')}</div></div>`;
}
function body() {
  const el = $('#cbody'); if (!el) return; const k = CL.tab;
  if (k === 'plan') planUI(el); else if (k === 'deck') deckUI(el); else if (k === 'look') lookUI(el);
  else if (QL().tab) QL().tab(el, k);
  else el.innerHTML = `<p class="hint">${tx('Chưa có mô-đun quản lý lớp.', 'Modul yoʻq.')}</p>`;
}

/* ---------- 📋 các bước giáo án ---------- */
const slT = sl => { const m = sl.html.match(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/) || sl.html.match(/class="ps-kicker"[^>]*>([\s\S]*?)<\/div>/) || sl.html.match(/class="ps-q[^"]*"[^>]*>([\s\S]*?)<\/p>/); return m ? snip(LP.plainOf(m[1]), 60) : sl.kind; };
function planUI(el) {
  const u = CL.u, v = curVar(), L = LP.lsnOf(u), SLP = deckList(v);
  let h = `<p class="hint">${tx('Mỗi lớp có thể có nhiều phương án cho cùng một bài. Chọn cách dạy ở từng bước; nội dung lấy thẳng từ sách và từ câu hỏi của học sinh. Bỏ tick ✦ AI ở một bước để dạy bước đó không cần AI/Internet.', 'Har bosqich uchun usul tanlang.')}</p>`;
  v.st.forEach((s, i) => {
    const S = LP.stOf(s.k), cand = LP.candidates(u, s.k), LSA = v.tpl && L ? L.st.find(y => y.k === s.k && y.sl) : null, LSon = LSA && LSA.m === s.m, PK = LSon ? (s.xpick || []) : s.pick, g = LP.mx(s.k, s.m);
    const Ls = SLP.filter(x => x.stage === i && !x.br), nB = SLP.filter(x => x.stage === i && x.br).length;
    h += `<div class="stage stg"><div class="sthead"><span class="stn">${i + 1}</span><b>${S.ic} ${esc(LP.stN(S))} <small class="aslem">${esc(S.en || '')}</small></b><label class="hint"><input type="number" min="0" max="90" class="t mins" data-min="${i}" value="${+s.min || 0}" aria-label="${tx('phút', 'daqiqa')}"> ${tx('phút', 'daq.')}</label><label class="hint"><input type="checkbox" data-ai="${i}" ${s.ai === false ? '' : 'checked'}> ✦ AI</label></div>
      <div class="mchips arow">${Object.keys(S.ms || {}).map(m => { const x = LP.mx(s.k, m); return `<button class="mchip abtn${s.m === m ? ' on' : ''}" data-m="${s.k}.${m}" data-i="${i}">${LSA && LSA.m === m ? '⭐ ' : ''}${esc(LP.msN(S, m))}${x.pp.length || x.pm.length ? ` <small class="ppt">${x.pp.join('·')}${x.pm.length ? ' | ' + x.pm.join(' ') : ''}</small>` : ''}</button>`; }).join('')}</div>${g.gv ? `<p class="hint gvh">📋 ${esc(g.gv)}</p>` : ''}
      ${cand.length ? `<p class="hint pkh">☑ ${tx('Tick để đưa nội dung này của sách vào slide.', 'Belgilanganlari slaydga kiradi.')}</p><div class="picks">${cand.map(x => `<label><input type="checkbox" data-pick="${i}"${LSon ? ' data-x="1"' : ''} data-k="${esc(x.key)}" ${PK.includes(x.key) ? 'checked' : ''}><span>${esc(snip(x.text.replace(/\n/g, ' / '), 150))}</span></label>`).join('')}</div>` : `<p class="hint">${tx('Sách không có nội dung riêng cho bước này ở bài này.', '—')}</p>`}
      ${s.k === 'disc' ? `<div class="sqs"><b>❓ ${tx('Câu hỏi của học sinh đưa vào slide', 'Oʻquvchilar savollari')} (${v.sq.length})</b>${v.sq.map((q, m) => `<div class="sqi"><span>${esc(q.text)}</span><button class="abtn" data-cl="sqdel" data-m="${m}">✕</button></div>`).join('') || `<p class="hint">${tx('Chọn ở tab ❓ Hộp câu hỏi: “＋ Đưa vào slide”.', '')}</p>`}${+s.min > 0 ? '' : `<p class="hint warn">⚠ ${tx('Bước này đang 0 phút: câu hỏi sẽ được chiếu ở phần “Từ các em” cuối bài.', '')}</p>`}</div>` : ''}
      ${s.k === 'warm' ? `<div class="sqs wcls"><b>🎬 ${tx('Tư liệu dẫn nhập (Bước vào thế giới tác phẩm)', 'Kirish materiallari')} · ${LP.worldCount(LP.worldOf(u.id))}</b><span class="hint">${LP.worldCount(LP.worldOf(u.id)) ? tx('Đoạn dẫn chuyện, tranh ảnh, video… sẽ tự vào slide ở bước này và con đường cảm thụ 1.', 'Slaydga qoʻshiladi.') : tx('Thêm đoạn dẫn chuyện, lời giải thích hoàn cảnh lịch sử, tranh ảnh, video… cho bước này.', '')}</span><button class="abtn" data-world>🎬 ${LP.worldCount(LP.worldOf(u.id)) ? tx('Sửa tư liệu', 'Tahrir') : '＋ ' + tx('Thêm tư liệu', 'Qoʻshish')}</button></div>` : ''}
      ${s.k === 'create' ? `<div class="sqs"><b>📥 ${tx('Bài làm của học sinh đưa vào slide', 'Oʻquvchilar ishlari')} (${v.sw.length})</b>${v.sw.map((q, m) => `<div class="sqi"><span>${q.name ? esc(q.name) + ': ' : ''}${esc(snip(q.text, 80))}</span><button class="abtn" data-cl="swdel" data-m="${m}">✕</button></div>`).join('') || `<p class="hint">${tx('Chọn ở tab 📝 Bài nộp: “＋ Đưa vào slide (ẩn tên / kèm tên)”.', '')}</p>`}</div>` : ''}
      ${Ls.length ? `<div class="slprev"><span class="hint">🎞 ${tx('Sẽ chiếu', 'Slaydlar')} (${Ls.filter(x => !x.hidden).length}${nB ? ' + ' + nB + ' ' + tx('slide rẽ nhánh', 'tarmoq') : ''}):</span> ${Ls.map(x => `<span class="slc dk${x.hidden ? ' off' : ''}${x.custom ? ' cu' : ''}${x.edited ? ' ed' : ''}" draggable="true" data-id="${esc(x.id)}"><button class="slct" data-dk="play" title="${tx('Xem slide này', 'Koʻrish')}">${x.custom ? '✎ ' : ''}${esc(slT(x))}</button><span class="slca"><button data-dk="up" title="${tx('Chuyển lên trước', 'Oldinga')}">‹</button><button data-dk="down" title="${tx('Chuyển ra sau', 'Orqaga')}">›</button><button data-dk="${x.custom ? 'edit' : 'ov'}" title="${tx('Sửa nội dung', 'Tahrir')}">✎</button><button data-dk="new" title="${tx('Thêm slide ngay sau', 'Keyin qoʻshish')}">＋</button>${x.custom ? `<button data-dk="del" title="${tx('Xoá', 'Oʻchirish')}">🗑</button>` : `<button data-dk="hide" title="${x.hidden ? tx('Hiện lại khi chiếu', 'Koʻrsatish') : tx('Bỏ khỏi bài chiếu', 'Yashirish')}">${x.hidden ? '↺' : '✕'}</button>`}</span></span>`).join('<span class="slar">›</span>')} <button class="abtn" data-dk="new" data-after="${esc(Ls.at(-1)?.id || '')}">＋ ${tx('Slide', 'Slayd')}</button> <button class="abtn" data-cl="playst" data-i="${i}">▶ ${tx('Chiếu từ bước này', 'Shu yerdan')}</button></div>` : ''}
      <textarea class="stnote" data-note="${i}" placeholder="${tx('Ghi chú cho giáo viên (không hiện trên slide)…', 'Izoh…')}">${esc(s.note || '')}</textarea></div>`;
  });
  h += `<div class="arow"><button class="btn" data-save>💾 ${tx('Lưu giáo án', 'Saqlash')}</button><button class="btn ghost" data-present>▶ ${tx('Lưu và trình chiếu', 'Saqlash va namoyish')}</button></div>`;
  el.innerHTML = h;
}

/* ---------- 🎞 dàn slide ---------- */
const KIND_IC = {title: '🏷', goals: '🎯', stage: '▸', q: '💬', read: '📖', path: '✦', ai: '✨', sq: '❓', sw: '📥', end: '🏁', custom: '✎', ext: '🖼', world: '🎬', check: '🧭', imm: '🥽', map: '🗺', lang: '✦', cmp: '⚖', soc: '🏛', make: '🎨', role: '🎭', chat: '🎭', lect: '🎓'};
function deckUI(el) {
  const v = curVar(), L = deckList(v);
  el.innerHTML = (LP.routeLogHTML(v) || `<details class="rtlog"><summary>🧭 ${tx('Nhật ký lộ trình', 'Yoʻl kundaligi')} · 0</summary><p class="hint">${tx('Sau mỗi tiết có điểm kiểm tra, các nhánh đã đi (🔁/➡/🚀) và số câu trả lời được ghi ở đây.', '')}</p></details>`) +
    `<div class="deckbar"><button class="btn" data-dk="new" data-after="${esc(L.at(-2)?.id || '')}">＋ ${tx('Slide mới', 'Yangi slayd')}</button><button class="btn ghost" data-dk="import">⬆ ${tx('Nhập slide bên ngoài (PDF, ảnh, dàn ý)', 'Import')}</button><span class="sp"></span>${v.sx?.order?.length ? `<button class="abtn" data-dk="reset">↺ ${tx('Thứ tự mặc định', 'Asl tartib')}</button>` : ''}<span class="hint">${L.length} slide</span></div>
    <p class="hint">${tx('Kéo thả hoặc dùng ↑ ↓ để sắp xếp. ✎ sửa nội dung / thêm ý; “＋ Sau” chèn slide mới ngay sau; 👁 ẩn/hiện khi trình chiếu. Slide tạo từ giáo án tự cập nhật khi thầy/cô đổi các bước.', 'Tartib, tahrir, yashirish.')}</p>
    <ol class="deck" id="deck">${L.map((s, i) => { const img = s.html.match(/<img[^>]+src="([^"]+)"/); return `<li class="dk${s.hidden ? ' off' : ''}${s.custom ? ' cu' : ''}${s.br ? ' br' : ''}" draggable="true" data-id="${esc(s.id)}"><span class="dkn">${i + 1}</span><span class="dkic">${KIND_IC[s.kind] || '•'}</span>${img ? `<img src="${img[1]}" alt="">` : ''}<span class="dkt">${s.br ? (s.br.p === 're' ? '🔁 ' : '🚀 ') : ''}${esc(snip(LP.plainOf(s.html), 110)) || '—'}${s.extra ? ` <small class="hint">+${s.extra} ${tx('ý', 'band')}</small>` : ''}</span><span class="dka"><button class="abtn" data-dk="up" title="↑">↑</button><button class="abtn" data-dk="down" title="↓">↓</button>${s.custom ? `<button class="abtn" data-dk="edit">✎ ${tx('Sửa', 'Tahrir')}</button><button class="abtn" data-dk="del">🗑</button>` : `<button class="abtn" data-dk="ov">✎ ${tx('Sửa', 'Tahrir')}</button>`}<button class="abtn" data-dk="new">＋ ${tx('Sau', 'Keyin')}</button><button class="abtn" data-dk="hide" title="${tx('Ẩn/hiện khi trình chiếu', 'Yashirish')}">${s.hidden ? '🙈' : '👁'}</button><button class="abtn" data-dk="play" title="${tx('Trình chiếu từ slide này', 'Shu yerdan')}">▶</button></span></li>`; }).join('')}</ol>`;
}
function sx(v) { v.sx = v.sx || {}; v.sx.add = v.sx.add || []; v.sx.pts = v.sx.pts || {}; v.sx.hide = v.sx.hide || []; v.sx.ov = v.sx.ov || {}; return v.sx; }
function deckSave(v, L) { if (L) sx(v).order = L.map(s => s.id); planSave(); draw(); }
function deckMove(v, id, to) { const L = deckList(v); const i = L.findIndex(s => s.id === id); if (i < 0) return; to = Math.max(0, Math.min(L.length - 1, to)); const [s] = L.splice(i, 1); L.splice(to, 0, s); deckSave(v, L); }
function ovDialog(v, s) {
  const X = sx(v), cur = X.ov[s.id], P = LP.slParts(s.html), o = cur || P, rich = !cur && LP.RICH.test(s.html);
  const b = KH.dialog(tx('Sửa nội dung slide', 'Slayd mazmunini tahrirlash'), `${rich ? `<p class="hint warn">⚠ ${tx('Slide này có phần tương tác/hình ảnh/AI. Nếu lưu bản sửa, slide sẽ thành slide chữ. Muốn giữ phần tương tác, hãy dùng “Thêm ý” bên dưới.', 'Interaktiv qism yoʻqoladi.')}</p>` : ''}
    <label class="lbl">${tx('Dòng nhỏ phía trên', 'Kichik sarlavha')}</label><input class="t" id="ovK" style="width:100%" maxlength="120" value="${esc(o.kick || '')}">
    <label class="lbl">${tx('Tiêu đề / câu hỏi', 'Sarlavha / savol')}</label><input class="t" id="ovT" style="width:100%" maxlength="300" value="${esc(o.title || '')}">
    <label class="lbl">${tx('Nội dung (dòng bắt đầu bằng “-” thành gạch đầu dòng)', 'Mazmun')}</label><textarea id="ovB" style="min-height:160px">${esc(o.body || '')}</textarea>
    <label class="lbl">${tx('Thêm ý cuối slide – giữ nguyên slide gốc (mỗi dòng một ý)', 'Qoʻshimcha bandlar')}</label><textarea id="ovP" style="min-height:70px">${esc((X.pts[s.id] || []).join('\n'))}</textarea>
    <div class="arow"><button class="btn" id="ovOk">${tx('Lưu bản sửa', 'Saqlash')}</button><button class="abtn" id="ovPt">${tx('Chỉ lưu phần “Thêm ý”', 'Faqat bandlar')}</button>${cur || X.pts[s.id] ? `<button class="abtn" id="ovRs">↺ ${tx('Về nội dung gốc', 'Aslga qaytarish')}</button>` : ''}</div>`);
  const pts = () => { const p = b.querySelector('#ovP').value.split('\n').map(x => x.trim()).filter(Boolean); if (p.length) X.pts[s.id] = p; else delete X.pts[s.id]; };
  b.querySelector('#ovOk').onclick = () => { X.ov[s.id] = {kick: b.querySelector('#ovK').value.trim(), title: b.querySelector('#ovT').value.trim(), body: b.querySelector('#ovB').value}; pts(); $('#dlg').close(); deckSave(v); };
  b.querySelector('#ovPt').onclick = () => { pts(); $('#dlg').close(); deckSave(v); };
  const rs = b.querySelector('#ovRs'); if (rs) rs.onclick = () => { delete X.ov[s.id]; delete X.pts[s.id]; $('#dlg').close(); deckSave(v); };
}
function slideDialog(v, c, after) {
  const isNew = !c; c = c || {id: 'cs' + KH.u.uid(), after, title: '', pts: [], img: '', link: '', linkT: ''};
  const b = KH.dialog(isNew ? tx('Thêm slide', 'Slayd qoʻshish') : tx('Sửa slide', 'Tahrir'), `<label class="lbl">${tx('Tiêu đề', 'Sarlavha')}</label><input class="t" id="sdT" style="width:100%" maxlength="160" value="${esc(c.title)}">
    <label class="lbl">${tx('Các ý (mỗi dòng một ý)', 'Bandlar')}</label><textarea id="sdP" style="min-height:110px">${esc((c.pts || []).join('\n'))}</textarea>
    <label class="lbl">${tx('Hình ảnh (không bắt buộc)', 'Rasm')}</label><div class="arow"><input type="file" id="sdF" accept="image/*"><input class="t" id="sdI" placeholder="https://…" value="${esc(c.img && !c.img.startsWith('/_blob/') ? c.img : '')}" style="flex:1"></div>${c.img ? `<label class="hint"><input type="checkbox" id="sdIx"> ${tx('Bỏ ảnh hiện tại', 'Rasmni olib tashlash')}</label>` : ''}
    <label class="hint"><input type="checkbox" id="sdFull" ${c.full ? 'checked' : ''}> ${tx('Ảnh chiếm toàn slide (dùng cho slide nhập từ PowerPoint/PDF)', 'Toʻliq ekran')}</label>
    <label class="lbl">${tx('Liên kết (không bắt buộc, ví dụ video YouTube)', 'Havola')}</label><div class="arow"><input class="t" id="sdL" placeholder="https://…" value="${esc(c.link || '')}" style="flex:2"><input class="t" id="sdLT" placeholder="${tx('Chữ trên nút', 'Matn')}" value="${esc(c.linkT || '')}" style="flex:1"></div>
    <div class="arow"><button class="btn" id="sdOk">${isNew ? '＋ ' + tx('Thêm', 'Qoʻshish') : tx('Lưu', 'Saqlash')}</button><span id="sdMsg" class="hint"></span></div>`);
  b.querySelector('#sdOk').onclick = async () => {
    const msg = b.querySelector('#sdMsg');
    c.title = b.querySelector('#sdT').value.trim(); c.pts = b.querySelector('#sdP').value.split('\n').map(x => x.trim()).filter(Boolean);
    const url = b.querySelector('#sdI').value.trim(); if (url) { if (!LP.safeUrl(url)) { msg.textContent = tx('Địa chỉ ảnh phải bắt đầu bằng https://', 'https:// kerak'); return; } c.img = url; }
    if (b.querySelector('#sdIx')?.checked) c.img = '';
    const f = b.querySelector('#sdF').files[0]; if (f) { msg.textContent = tx('Đang tải ảnh lên…', 'Yuklanmoqda…'); const u2 = await uploadImg(await shrink(f).catch(() => f) || f); if (!u2) { msg.textContent = tx('⚠ Không tải được ảnh lên.', '⚠ Xato'); return; } c.img = u2; }
    const ln = b.querySelector('#sdL').value.trim(); if (ln && !LP.safeUrl(ln)) { msg.textContent = tx('Liên kết phải bắt đầu bằng https://', 'https:// kerak'); return; }
    c.link = ln; c.linkT = b.querySelector('#sdLT').value.trim(); c.full = b.querySelector('#sdFull').checked;
    if (!c.title && !c.pts.length && !c.img && !c.link) { msg.textContent = tx('Slide còn trống.', 'Boʻsh'); return; }
    const X = sx(v); if (isNew) X.add.push(c); $('#dlg').close(); planSave(); draw(); KH.toast('✓');
  };
}
function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
async function pdfPages(file, onp) {
  const base = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  if (!window.pdfjsLib) await loadScript(base + 'pdf.min.js'); window.pdfjsLib.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.js';
  const pdf = await window.pdfjsLib.getDocument({data: await file.arrayBuffer()}).promise; const out = [];
  for (let n = 1; n <= Math.min(pdf.numPages, 60); n++) { onp?.(n, pdf.numPages); const pg = await pdf.getPage(n); const vp0 = pg.getViewport({scale: 1}); const vp = pg.getViewport({scale: Math.min(2.5, 1920 / vp0.width)}); const cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height; await pg.render({canvasContext: cv.getContext('2d'), viewport: vp}).promise; out.push(await new Promise(ok => cv.toBlob(ok, 'image/jpeg', .86))); }
  return out;
}
function importDialog(v) {
  const L = deckList(v);
  const b = KH.dialog(tx('Nhập slide bên ngoài', 'Slaydlarni import qilish'), `<p class="hint">${tx('Từ PowerPoint, Google Slides, Canva…: xuất bài trình chiếu ra <b>PDF</b> hoặc <b>ảnh</b> (PNG/JPG), rồi chọn tệp ở đây. Mỗi trang PDF / mỗi ảnh thành một slide. Cũng có thể dán dàn ý văn bản.', 'PDF yoki rasm.')}</p>
    <label class="lbl">${tx('Chèn sau slide', 'Qaysi slayddan keyin')}</label><select id="imAfter">${L.map((s, i) => `<option value="${esc(s.id)}" ${i === L.length - 2 ? 'selected' : ''}>${i + 1}. ${esc(snip(LP.plainOf(s.html), 60))}</option>`).join('')}</select>
    <label class="lbl">📄 ${tx('Tệp PDF hoặc ảnh', 'PDF yoki rasm')}</label><input type="file" id="imF" accept="application/pdf,image/*" multiple>
    <label class="lbl">📝 ${tx('Hoặc dàn ý văn bản: dòng đầu mỗi khối là tiêu đề, các dòng sau là ý; các slide cách nhau bởi một dòng trống', 'Yoki matn')}</label><textarea id="imT" style="min-height:110px"></textarea>
    <div class="arow"><button class="btn" id="imOk">⬆ ${tx('Nhập', 'Import')}</button><span id="imMsg" class="hint"></span></div>`);
  b.querySelector('#imOk').onclick = async () => {
    const msg = b.querySelector('#imMsg'), X = sx(v); let after = b.querySelector('#imAfter').value; const add = [];
    const push = c => { c.id = 'cs' + KH.u.uid(); c.after = after; after = c.id; add.push(c); };
    try { for (const f of b.querySelector('#imF').files) {
      const blobs = f.type === 'application/pdf' ? await pdfPages(f, (n, N) => { msg.textContent = `${f.name}: ${n}/${N}…`; }) : [await shrink(f)];
      for (let k = 0; k < blobs.length; k++) { msg.textContent = `${tx('Đang tải lên', 'Yuklanmoqda')} ${f.name} ${k + 1}/${blobs.length}…`; const u2 = await uploadImg(blobs[k]); if (!u2) throw new Error(tx('không tải được ảnh lên (cần quyền chỉnh sửa sách số)', 'yuklab boʻlmadi')); push({title: f.name.replace(/\.[^.]+$/, '') + (blobs.length > 1 ? ` · ${k + 1}` : ''), pts: [], img: u2, full: true}); } } }
    catch (e) { msg.textContent = '⚠ ' + (e?.message || e?.code || ''); if (!add.length && !b.querySelector('#imT').value.trim()) return; }
    b.querySelector('#imT').value.split(/\n\s*\n/).map(x => x.split('\n').map(y => y.trim()).filter(Boolean)).filter(x => x.length).forEach(x => push({title: x[0], pts: x.slice(1), img: '', link: ''}));
    if (!add.length) { msg.textContent = msg.textContent || tx('Chưa chọn tệp hay dàn ý nào.', 'Hech narsa tanlanmadi'); return; }
    X.add.push(...add); $('#dlg').close(); planSave(); draw(); KH.toast(`✓ ${add.length} slide`);
  };
}

/* ---------- 🎨 giao diện trình chiếu ---------- */
function lookUI(el) {
  const v = curVar(), u = CL.u, L = LP.lookOf(v, u).raw, LOOK = LP.LOOK, row = f => LOOK[f].map(([k, n]) => `<button class="abtn${L[f] === k ? ' on' : ''}" data-look="${f}" data-v="${k}">${esc(T2(n))}</button>`).join('');
  el.innerHTML = `<p class="hint">${tx('Giao diện và hiệu ứng riêng cho phương án này. Mỗi chủ đề có sẵn phông chữ, hiệu ứng nền, bố cục và ảnh nền riêng – đổi từng thứ bên dưới.', 'Bu variant uchun koʻrinish.')}</p>${v.tpl ? `<p class="hint">⭐ ${v.look?.mod ? tx('Thầy/cô đã đổi giao diện của bài mẫu.', 'Koʻrinish oʻzgartirildi.') + ` <button class="abtn" data-look="reset" data-v="1">↺ ${tx('Về giao diện gốc', 'Asl koʻrinish')}</button>` : tx('Đang dùng giao diện riêng được thiết kế cho bài mẫu này.', 'Namunaviy darsning oʻz koʻrinishi.')}</p>` : ''}
    <label class="lbl">${tx('Chủ đề', 'Mavzu')} (${LOOK.th.length})</label><div class="lkgrid">${LOOK.th.map(([k, n]) => `<button class="lksw pres-th-${k}" data-look="th" data-v="${k}" aria-pressed="${L.th === k}"><i></i><span>${esc(T2(n))}</span></button>`).join('')}</div>
    <label class="lbl">${tx('Bố cục slide', 'Joylashuv')}</label><div class="arow">${row('ly')}</div><label class="lbl">${tx('Phông chữ', 'Shrift')}</label><div class="arow">${row('fo')}</div>
    <label class="lbl">${tx('Hiệu ứng nền', 'Fon effekti')}</label><div class="arow">${row('fx')}</div><label class="lbl">${tx('Ảnh nền (tranh minh hoạ của bài)', 'Fon rasmi')}</label><div class="arow">${row('bg')}</div>
    <label class="lbl">${tx('Chuyển slide', 'Oʻtish')}</label><div class="arow">${row('tr')}</div><label class="lbl">${tx('Hiệu ứng chữ', 'Effekt')}</label><div class="arow">${row('an')}</div>
    <p><button class="btn" data-present>▶ ${tx('Xem thử trình chiếu', 'Koʻrish')}</button></p>`;
}

/* ---------- ✨ AI soạn phương án ---------- */
async function aiVariant() {
  const out = $('#vaiOut'), sample = KH.cap.sample; if (!sample?.json) { out.textContent = KH.t('noai'); return; }
  const u = CL.u, c = curClass(), STG = LP.STG(); out.textContent = '✨ ' + tx('AI đang soạn phương án…', 'AI variant tayyorlamoqda…');
  const cand = Object.fromEntries(STG.map(s => [s.k, LP.candidates(u, s.k)]));
  try {
    const r = await sample.json(`You are planning a ${c?.len || 45}-minute literature lesson (grade 11) for class "${c?.name || 'general'}" (level: ${c?.level === 'adv' ? 'advanced' : 'standard'}; teacher's note: ${c?.note || '—'}). The lesson follows the 6-stage ASLEM cycle: pre-reading, first encounter with the original text, immersion, interpretation, creation, reflection; students do about 70% of the work. For each stage choose ONE method key and the candidate indices to use, and minutes. The original work is central; AI never feels for the students. Methods: ${STG.map(s => `${s.k}: ${Object.keys(s.ms).join('|')}`).join('; ')}.
Candidates per stage (index: text):
${STG.map(s => `[${s.k}]\n` + cand[s.k].map((x, i) => `${i}: ${x.text.replace(/\n/g, ' ').slice(0, 140)}`).join('\n')).join('\n')}
Return JSON: {"name": "short name in ${LP.LANGNAME()} describing the approach", "st": [{"k": "warm", "m": "...", "min": n, "pick": [indices], "note": "one-line teacher tip in ${LP.LANGNAME()}"} ... 6 items]}`, {modelTier: 'complex'});
    if (!r || !Array.isArray(r.st)) throw new Error(tx('AI trả về sai định dạng – thử lại', 'format'));
    const v = LP.defaultVariant(u, String(r.name || 'AI').slice(0, 40));
    v.st = STG.map(S => { const x = r.st.find(y => y.k === S.k) || {}, base = v.st.find(y => y.k === S.k) || {m: Object.keys(S.ms)[0], min: 5}; return {k: S.k, m: S.ms[x.m] ? x.m : base.m, min: Math.max(0, Math.min(60, +x.min || base.min)), pick: (x.pick || []).map(i => cand[S.k][+i]?.key).filter(Boolean), note: String(x.note || '').slice(0, 200)}; });
    CL.d.vs.push(v); CL.d.cur = v.id; planSave(); draw();
  } catch (e) { out.textContent = '⚠ ' + (e?.code || e?.message || ''); }
}

/* ---------- sự kiện ---------- */
const inCls = e => KH.view.k === 'cls' && e.target.closest?.('#main .cls');
document.addEventListener('click', async e => {
  if (!inCls(e)) return; const v = curVar(), d = CL.d; if (!v) return;
  const t = e.target.closest('[data-ct]'); if (t) { CL.tab = t.dataset.ct; KH.ls.set('cltab', CL.tab); $$('#main [data-ct]').forEach(b => b.setAttribute('aria-pressed', b === t)); body(); return; }
  if (e.target.closest('[data-present]')) { planSave(true); LP.present(0); return; }
  if (e.target.closest('[data-save]')) { planSave(true); KH.toast('✓ ' + tx('Đã lưu giáo án', 'Saqlandi') + (CL.cls ? ' · ' + (curClass()?.name || CL.cls) : '')); return; }
  if (e.target.closest('[data-vnew]')) { const nv = LP.defaultVariant(CL.u, tx('Phương án ', 'Variant ') + 'ABCDEFGH'[d.vs.length % 8]); d.vs.push(nv); d.cur = nv.id; planSave(); draw(); return; }
  if (e.target.closest('[data-vdup]')) { const nv = JSON.parse(JSON.stringify(v)); nv.id = KH.u.uid(); nv.name = v.name + ' (2)'; d.vs.push(nv); d.cur = nv.id; planSave(); draw(); return; }
  if (e.target.closest('[data-vdel]')) { if (!await KH.confirm(tx('Xoá phương án này?', 'Oʻchirish?'))) return; if (v.id === LP.TPL_ID(CL.u)) d.tplGone = 1; d.vs = d.vs.filter(x => x.id !== v.id); d.cur = d.vs[0].id; planSave(); draw(); return; }
  if (e.target.closest('[data-vai]')) { aiVariant(); return; }
  if (e.target.closest('[data-world]')) { worldDialog(); return; }
  const m = e.target.closest('[data-m][data-i]'); if (m) { const i = +m.dataset.i; v.st[i].m = m.dataset.m.split('.')[1]; planSave(); draw(); return; }
  const lk = e.target.closest('[data-look]'); if (lk) { const f = lk.dataset.look, T = v.tpl && LP.lsnOf(CL.u)?.look;
    if (f === 'reset') v.look = {th: 'samarkand', tr: 'fade', an: 'rise'}; else { if (T && !v.look.mod) { const {bg, ...rest} = T; Object.assign(v.look, rest); } v.look[f] = lk.dataset.v; v.look.mod = 1; }
    planSave(); body(); return; }
  const b = e.target.closest('[data-cl]'); if (b && b.tagName !== 'SELECT' && b.tagName !== 'INPUT') { const a = b.dataset.cl;
    if (a === 'var') { d.cur = b.dataset.id; planSave(); draw(); }
    else if (a === 'classes') { if (QL().classesDialog) await QL().classesDialog(); else { const n = await KH.prompt(tx('Tên lớp (vd. 11A):', 'Sinf nomi:')); if (n) CL.roster.push({id: n.trim().replace(/[^\w.-]/g, '_'), name: n.trim()}); } if (QL().list?.length || QL().ROSTER?.length) CL.roster = (QL().list?.length ? QL().list : QL().ROSTER).map(c => ({id: c.id, name: c.name})); draw(); }
    else if (a === 'assign') { await QL().assignDialog?.(CL.u); draw(); }
    else if (a === 'sqdel') { v.sq.splice(+b.dataset.m, 1); planSave(); draw(); }
    else if (a === 'swdel') { v.sw.splice(+b.dataset.m, 1); planSave(); draw(); }
    else if (a === 'playst') { const L = LP.arrange(v, slidesOf(v), CL.u); const j = L.findIndex(x => x.stage === +b.dataset.i); planSave(true); LP.present(Math.max(0, j)); }
    return; }
  const k = e.target.closest('[data-dk]'); if (k) {
    const a = k.dataset.dk, li = k.closest('.dk'), id = li?.dataset.id;
    if (a === 'new') return slideDialog(v, null, id || k.dataset.after || '');
    if (a === 'import') return importDialog(v);
    if (a === 'reset') { if (await KH.confirm(tx('Trở về thứ tự mặc định? Slide tự thêm vẫn được giữ.', 'Asl tartib?'))) { delete sx(v).order; deckSave(v); } return; }
    if (!id) return; const L = deckList(v), i = L.findIndex(s => s.id === id), s = L[i]; if (!s) return;
    if (a === 'up') deckMove(v, id, i - 1); else if (a === 'down') deckMove(v, id, i + 1);
    else if (a === 'hide') { const X = sx(v); X.hide = X.hide.includes(id) ? X.hide.filter(x => x !== id) : [...X.hide, id]; deckSave(v); }
    else if (a === 'edit') slideDialog(v, s.custom); else if (a === 'ov') ovDialog(v, s);
    else if (a === 'del') { if (!await KH.confirm(tx('Xoá slide này?', 'Oʻchirilsinmi?'))) return; const X = sx(v); X.add.forEach(c => { if (c.after === id) c.after = s.custom.after; }); X.add = X.add.filter(c => c.id !== id); deckSave(v); }
    else if (a === 'play') { planSave(true); LP.present(Math.max(0, L.filter(x => !x.hidden).findIndex(x => x.id === id))); }
  }
});
document.addEventListener('change', async e => {
  if (!inCls(e)) return; const v = curVar(); const tg = e.target;
  if (tg.id === 'cu') { CL.u = KH.B.unitById[tg.value]; await Promise.all([planLoad(), worldLoad(CL.u.id)]); draw(); return; }
  if (tg.id === 'cc') { CL.cls = tg.value; KH.ls.set('tcls', CL.cls); for (const k in LP.W) delete LP.W[k]; await Promise.all([planLoad(), worldLoad(CL.u.id)]); draw(); return; }
  if (tg.dataset.pick != null) { const s = v.st[+tg.dataset.pick], kk = tg.dataset.k, f = tg.dataset.x ? 'xpick' : 'pick', o = s[f] || []; s[f] = tg.checked ? [...new Set([...o, kk])] : o.filter(x => x !== kk); planSave(); draw(); return; }
  if (tg.dataset.ai != null) { v.st[+tg.dataset.ai].ai = tg.checked; planSave(); draw(); return; }
  if (tg.dataset.min != null) { v.st[+tg.dataset.min].min = Math.max(0, +tg.value || 0); planSave(); draw(); }
});
document.addEventListener('input', e => {
  if (!inCls(e)) return; const v = curVar(); const tg = e.target;
  if (tg.dataset.note != null) { v.st[+tg.dataset.note].note = tg.value; planSave(); }
  else if (tg.dataset.cl === 'vname') { v.name = tg.value; planSave(); const tb = $('.vtab[aria-pressed="true"]'); if (tb) tb.textContent = v.name; }
});
let DKDRAG = null;
document.addEventListener('dragstart', e => { const li = e.target.closest?.('#main .dk'); if (!li) return; DKDRAG = li.dataset.id; li.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', DKDRAG); } catch (x) {} });
document.addEventListener('dragover', e => { const li = e.target.closest?.('#main .dk'); if (!li || !DKDRAG) return; e.preventDefault(); $$('.dk.over').forEach(x => x.classList.remove('over')); li.classList.add('over'); });
document.addEventListener('dragend', () => { DKDRAG = null; $$('.dk.drag,.dk.over').forEach(x => x.classList.remove('drag', 'over')); });
document.addEventListener('drop', e => { const li = e.target.closest?.('#main .dk'); if (!li || !DKDRAG) return; e.preventDefault(); const v = curVar(), L = deckList(v), to = L.findIndex(s => s.id === li.dataset.id), id = DKDRAG; DKDRAG = null; deckMove(v, id, to); });
KH.on('db', () => { for (const k in PLANS) delete PLANS[k]; if (KH.view.k === 'cls' && !LP.PR?.()) KH.render(); });
KH.on('lang', () => { if (KH.view.k === 'cls') draw(); });
KH.on('luoi', k => { if (k === 'lessons' && KH.view.k === 'cls' && CL.u && !LP.PR?.()) { for (const x in PLANS) delete PLANS[x]; planLoad().then(draw); } });
KH.on('roster', R => { if (KH.view.k !== 'cls') return; const L = (QL().list?.length ? QL().list : R || []).map(c => ({id: c.id, name: c.name})); if (JSON.stringify(L) !== JSON.stringify(CL.roster)) { CL.roster = L; if (!LP.PR?.()) draw(); } });
/* học sinh: nút 👥 vào lớp trực tiếp */
const bl = $('#bLive'); if (bl) bl.onclick = () => { if (window.LIVE) { LIVE.cfg.lang = () => KH.lang; LIVE.openStudent(''); } };
})();
