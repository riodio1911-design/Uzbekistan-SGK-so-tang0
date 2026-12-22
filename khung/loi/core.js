/* KHUNG · lõi: tiện ích, chuỗi, trạng thái, lưu trữ, năng lực (capabilities), giao diện, điều hướng.
   Không chứa chuỗi riêng của môn học hay của cuốn sách: những thứ đó đến từ window.GOI (gói phương pháp) và dữ liệu cuốn. */
(() => {
'use strict';
const KH = window.KH = window.KH || {};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const strip = h => String(h || '').replace(/<sup>[^<]*<\/sup>/g, '').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const snip = (s, n = 60) => { s = String(s || ''); return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s; };
const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[ʻʼ‘’`'ʹ]/g, '');
const pad3 = n => String(n).padStart(3, '0');
KH.u = {$, $$, esc, strip, uid, snip, fold, pad3};

KH.cfg = Object.assign({book: 'sach', title: {vi: 'Sách', uz: 'Kitob'}, ban: 'sach', files: {book: 'book.json', geo: 'geo.json'}, opt: ['vi.json', 'glossary.json', 'timeline.json', 'characters.json', 'lessons.json', 'doi-chieu.json'], urls: {}}, window.KH_CFG || {});

/* ---------- chuỗi giao diện (chung) ---------- */
const T = {vi: {}, uz: {}};
KH.addStrings = o => { for (const l of ['vi', 'uz']) Object.assign(T[l], o[l] || {}); };
KH.addStrings({
  vi: {home: 'Trang chủ', book: 'Giáo trình số', cls: 'Lớp học số', apx: 'Phụ lục', search: 'Tìm trong sách…', pg: 'Trang', v_text: 'Văn bản', v_scan: 'Trang gốc',
    l_mk: 'Đánh dấu', l_kw: 'Thuật ngữ', l_au: '🔊 Nghe', l_ai: '✦ Trải nghiệm', l_vi: 'Bản dịch', listen: 'Nghe', explain: 'Giải nghĩa', note: 'Ghi chú', ask: 'Hỏi giáo viên', trans: 'Dịch', copy: 'Chép',
    t_path: '✦ Trải nghiệm', t_nb: 'Sổ tay', t_jr: 'Nhật ký', t_fc: 'Thẻ ôn', t_in: '📤 Gửi GV', go: 'Đến chỗ này', del: 'Xoá', notePh: 'Ghi chú của em…',
    emptyNb: 'Chưa có gì. Bôi đen (hoặc chạm) một câu trong bài để đánh dấu.', emptyJr: 'Nhật ký trống. Những gì em viết ở phần Trải nghiệm sẽ lưu ở đây.',
    exportNb: 'Tải sổ tay (.md)', saved: 'Đã lưu', noai: 'AI chưa sẵn sàng trong chế độ xem này. Em vẫn có thể viết và lưu.', tts_na: 'Trình xem này chưa hỗ trợ đọc to.',
    th_auto: 'Giao diện: theo máy', th_day: 'Giao diện: sáng', th_night: 'Giao diện: tối', th_sun: 'Giao diện: Daylight (tương phản cao, chữ to — đọc ngoài trời)', results: 'kết quả', noRes: 'Không tìm thấy', loadErr: 'Không mở được dữ liệu sách.',
    endBtn: 'Tôi đã đọc xong bài này', endDone: 'Đã đọc xong ✓', send: 'Gửi', close: 'Đóng', you: 'Em', trTag: 'Bản dịch tham khảo', trAI: 'Bản dịch tham khảo · do AI dịch, không phải bản dịch chính thức', wait: 'Đang xử lý…'},
  uz: {home: 'Bosh sahifa', book: 'Raqamli darslik', cls: 'Raqamli sinf', apx: 'Ilovalar', search: 'Kitobdan qidirish…', pg: 'Bet', v_text: 'Matn', v_scan: 'Asl sahifa',
    l_mk: 'Belgilar', l_kw: 'Atamalar', l_au: '🔊 Tinglash', l_ai: '✦ Tajriba', l_vi: 'Tarjima', listen: 'Tinglash', explain: 'Izoh', note: 'Izoh yozish', ask: 'Oʻqituvchidan soʻrash', trans: 'Tarjima', copy: 'Nusxa',
    t_path: '✦ Tajriba', t_nb: 'Daftar', t_jr: 'Kundalik', t_fc: 'Kartochka', t_in: '📤 Oʻqituvchiga', go: 'Shu joyga', del: 'Oʻchirish', notePh: 'Izohingiz…',
    emptyNb: 'Hozircha boʻsh. Belgilash uchun matndan jumlani tanlang.', emptyJr: 'Kundalik boʻsh.', exportNb: 'Daftarni yuklab olish (.md)', saved: 'Saqlandi',
    noai: 'Bu rejimda AI hali tayyor emas. Yozib saqlashingiz mumkin.', tts_na: 'Ovozli oʻqish mavjud emas.', th_auto: 'Mavzu: avtomatik', th_day: 'Mavzu: yorugʻ', th_night: 'Mavzu: qorongʻi', th_sun: 'Mavzu: Daylight (yuqori kontrast)',
    results: 'natija', noRes: 'Topilmadi', loadErr: 'Kitob maʼlumotlari ochilmadi.', endBtn: 'Bu darsni oʻqib boʻldim', endDone: 'Oʻqildi ✓', send: 'Yuborish', close: 'Yopish', you: 'Siz',
    trTag: 'Tarjima (maʼlumot uchun)', trAI: 'AI tarjimasi (rasmiy emas)', wait: 'Kuting…'}
});
const ls = {get(k, d = null) { try { const v = localStorage.getItem(KH.cfg.book + ':' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(KH.cfg.book + ':' + k, JSON.stringify(v)); } catch (e) {} }};
KH.ls = ls;
KH.lang = ls.get('lang') || 'vi';
KH.t = k => T[KH.lang]?.[k] ?? T.vi[k] ?? k;
KH.tx = (vi, uz) => KH.lang === 'uz' ? (uz ?? vi) : vi;
KH.L2 = v => Array.isArray(v) ? KH.tx(v[0], v[1]) : (v && typeof v === 'object') ? (v[KH.lang] ?? v.vi ?? v.uz ?? '') : (v ?? '');

/* ---------- sự kiện ---------- */
const H = {};
KH.on = (ev, fn) => { (H[ev] = H[ev] || []).push(fn); };
KH.emit = (ev, d) => { for (const fn of H[ev] || []) { try { fn(d); } catch (e) { console.error('[KH]', ev, e); } } };

/* ---------- lưu: trình duyệt + db data/users/<uid>/<tên> ---------- */
KH.cap = {sample: null, tts: null, dict: null, dl: null, db: null, uid: null, me: null, isT: false};
const timers = {};
KH.persist = (name, val) => {
  ls.set(name, val); clearTimeout(timers[name]);
  timers[name] = setTimeout(() => { const {db, uid} = KH.cap; if (db && uid) db.doc(`data/users/${uid}/${name}`).set({data: val, t: Date.now()}).catch(() => {}); }, 700);
};
KH.loadDoc = async (name, def) => {
  const {db, uid} = KH.cap;
  if (db && uid) { try { const s = await db.doc(`data/users/${uid}/${name}`).get(); if (s.exists) return s.data().data ?? def; } catch (e) {} }
  return ls.get(name) ?? def;
};
/* hợp nhất hai bản (máy này + tài khoản) theo id, không mất dữ liệu bên nào */
KH.mergeById = (a, b) => { const o = [...(b || [])]; for (const x of a || []) if (!o.some(y => y.id === x.id)) o.push(x); return o; };
KH.mergeMap = (a, b) => { const o = JSON.parse(JSON.stringify(b || {})); for (const k in a || {}) o[k] = Array.isArray(a[k]) ? KH.mergeById(a[k], o[k]) : (o[k] ?? a[k]); return o; };

/* ---------- giao diện chung ---------- */
KH.toast = msg => { const el = $('#toast'); el.textContent = msg; el.style.display = 'block'; clearTimeout(KH.toast.h); KH.toast.h = setTimeout(() => el.style.display = 'none', 2600); };
KH.dialog = (title, html) => { $('#dT').textContent = title; $('#dB').innerHTML = html; const d = $('#dlg'); if (!d.open) d.showModal(); return $('#dB'); };
$('#dX').onclick = () => $('#dlg').close();
/* hộp xác nhận / nhập trong trang — khung xem claude.ai chặn confirm()/prompt()/alert() của trình duyệt.
   KH.confirm(msg) → true|false · KH.prompt(msg, mặcĐịnh) → chuỗi|null · KH.alert(msg) → undefined */
KH.uiBox = (msg, o = {}) => new Promise(res => {
  const d = document.createElement('div'); d.className = 'uic';
  d.innerHTML = `<div role="dialog" aria-modal="true" class="uicb"><p></p>${o.input ? `<input type="text" class="uici">` : ''}<div class="row" style="justify-content:flex-end;margin:0">${o.ok1 ? '' : `<button class="btn ghost" data-v="0"></button>`}<button class="btn" data-v="1">OK</button></div></div>`;
  d.querySelector('p').textContent = msg; const c = d.querySelector('[data-v="0"]'); if (c) c.textContent = KH.tx('Huỷ', 'Bekor qilish');
  const inp = d.querySelector('input'); if (inp) inp.value = o.def ?? '';
  const done = ok => { d.remove(); document.removeEventListener('keydown', k, true); res(o.input ? (ok ? inp.value : null) : ok); };
  const k = e => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); done(e.key === 'Enter'); } else e.stopImmediatePropagation(); };
  d.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-v]'); if (b) done(b.dataset.v === '1'); else if (e.target === d) done(false); });
  document.addEventListener('keydown', k, true);
  const host = document.fullscreenElement || ($('#dlg').open ? $('#dlg') : document.body); host.appendChild(d); (inp || d.querySelector('[data-v="1"]')).focus();
});
KH.confirm = msg => KH.uiBox(msg);
KH.prompt = (msg, def = '') => KH.uiBox(msg, {input: true, def});
KH.alert = msg => KH.uiBox(msg, {ok1: true}).then(() => {});
KH.download = async (filename, data) => {
  if (KH.cap.dl) { try { await KH.cap.dl.save({filename, data}); return; } catch (e) {} }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], {type: 'text/plain'})); a.download = filename; a.click(); } catch (e) { KH.toast('⚠'); }
};
KH.say = async (text, o = {}) => {
  const {tts} = KH.cap;
  if (tts) { try { tts.stop?.(); await tts.speak(String(text).slice(0, 2000), o); return; } catch (e) { if (e?.code !== 'not_granted') return; } }
  if (window.speechSynthesis) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = KH.cfg.lang_src === 'uz' ? 'uz-UZ' : 'vi-VN'; u.rate = o.rate || 1; speechSynthesis.speak(u); return; }
  KH.toast(KH.t('tts_na'));
};

let MODE = ls.get('mode') || 'auto';
function applyMode() {
  const r = document.documentElement; if (MODE === 'auto') delete r.dataset.mode; else r.dataset.mode = MODE;
  const b = $('#bTheme'); b.textContent = MODE === 'day' ? '☀' : MODE === 'night' ? '☾' : MODE === 'sun' ? '◐' : 'A'; b.title = KH.t('th_' + MODE);
}
function cycleMode() { MODE = MODE === 'auto' ? 'day' : MODE === 'day' ? 'night' : MODE === 'night' ? 'sun' : 'auto'; ls.set('mode', MODE); applyMode(); KH.toast(KH.t('th_' + MODE)); }
$('#bTheme').onclick = cycleMode;
function applyLang() {
  document.documentElement.lang = KH.lang;
  $('#bLang').textContent = KH.lang.toUpperCase(); $('#q').placeholder = KH.t('search');
  $('#brand').innerHTML = `${esc(KH.L2(KH.cfg.title))}<small>${esc(KH.L2(KH.cfg.sub || ''))}</small>`;
  document.title = KH.L2(KH.cfg.title);
  navRender(); applyMode();
}
function setLang(l) { KH.lang = l; ls.set('lang', l); applyLang(); KH.emit('lang', l); KH.render(); }
$('#bLang').onclick = () => setLang(KH.lang === 'vi' ? 'uz' : 'vi');
$('#more').onclick = () => {
  const box = $('#moreBox'); box.hidden = !box.hidden; if (box.hidden) return;
  box.innerHTML = `<input type="search" id="q2" placeholder="${esc(KH.t('search'))}"><button class="ib" data-m="lang">🌐 ${KH.lang === 'vi' ? 'Oʻzbekcha' : 'Tiếng Việt'}</button><button class="ib" data-m="mode">${KH.t('th_' + MODE)}</button>`;
};
$('#moreBox').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'q2') { e.preventDefault(); $('#moreBox').hidden = true; KH.search?.(e.target.value); } });
$('#moreBox').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; $('#moreBox').hidden = true; if (b.dataset.m === 'lang') setLang(KH.lang === 'vi' ? 'uz' : 'vi'); else cycleMode(); };
$('#bMenu').onclick = () => $('#rail').classList.toggle('open');
$('#bSide').onclick = () => $('#side').classList.toggle('open');

/* ---------- điều hướng: các "màn" do mô-đun đăng ký ---------- */
KH.views = {};        // tên → {nav?:[vi,uz], icon, show(arg), gv?: true}
KH.view = {k: 'home', arg: null};
KH.addView = (k, v) => { KH.views[k] = v; };
function navRender() {
  const nav = $('#nav'); if (!nav) return;
  nav.innerHTML = Object.entries(KH.views).filter(([, v]) => v.nav && (!v.gv || KH.cap.isT || KH.cfg.ban === 'lop'))
    .map(([k, v]) => `<button data-v="${k}" aria-current="${KH.view.k === k || (k === 'book' && KH.view.k === 'unit')}"><span>${v.icon || ''}</span> <span class="lbl">${esc(KH.L2(v.nav))}</span></button>`).join('');
}
$('#nav').onclick = e => { const b = e.target.closest('[data-v]'); if (b) KH.go(b.dataset.v); };
$('#brand').onclick = () => KH.go('home');
KH.go = (k, arg) => {
  const v = KH.views[k]; if (!v) return;
  KH.view = {k, arg}; $('#rail').classList.remove('open');
  document.body.dataset.screen = k;
  v.show(arg); navRender(); KH.emit('view', KH.view);
};
KH.render = () => KH.go(KH.view.k, KH.view.arg);
KH.navRender = navRender;

/* ---------- khởi động ---------- */
KH.boot = async () => {
  applyLang();
  $('#bootT').textContent = KH.L2(KH.cfg.title);
  try { await KH.nap((got, tot) => { $('#prog').textContent = Math.round(got / 1024) + ' KB' + (tot ? ' / ' + Math.round(tot / 1024) + ' KB' : ''); }); }
  catch (e) { console.error(e); $('#prog').textContent = KH.t('loadErr'); return; }
  KH.emit('book', KH.B);
  $('#boot').remove();
  applyLang();
  const h = location.hash.slice(1);
  if (!KH.route(h)) KH.go('home');
  addEventListener('hashchange', () => KH.route(location.hash.slice(1)));
  capsInit();
};
/* hash: u03 | u03/15 (trang) | cls | apx ; #live/… và #ctl/… do LIVE tự xử lý */
KH.route = h => {
  if (!h || /^(live|ctl)\//.test(h)) return false;
  const m = h.match(/^([\w-]+?)(?:\/(\d+))?$/);
  if (m && KH.B?.unitById[m[1]]) { KH.go('unit', {id: m[1], page: m[2] ? +m[2] : null}); return true; }
  if (KH.views[h]) { KH.go(h); return true; }
  return false;
};
async function capsInit() {
  const c = window.claude; if (!(c && c.use)) { KH.emit('caps', KH.cap); return; }
  const use = n => c.use(n).catch(() => null);
  [KH.cap.sample, KH.cap.tts, KH.cap.dict, KH.cap.dl] = await Promise.all([use('sample'), use('tts'), use('dictation'), use('downloads')]);
  KH.emit('caps', KH.cap);
  const [d, u] = await Promise.all([use('db'), use('user')]);
  if (!d || !u) return;
  const id = await u.id().catch(() => null); if (!id) return;
  KH.cap.db = d; KH.cap.uid = id; KH.cap.me = await u.me().catch(() => null); KH.cap.isT = await u.canEdit().catch(() => false);
  KH.emit('db', KH.cap); navRender();
}
})();
