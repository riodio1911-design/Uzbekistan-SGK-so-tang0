/* Đo PARITY Văn học 11 ↔ bản mẫu Adabiyot 11 (lặp lại được).
   node khung/_thu/parity/chay.js [--vh khung/dist/vanhoc11] [--mau mau/adabiyot11] [--anh khung/_thu/parity/_anh] [--dung-lai-mau] [--chi-tinh]
     --dung-lai-mau : dùng lại _anh/mau.json nếu có (bản mẫu không đổi) — nhanh hơn một nửa
     --chi-tinh     : không mở trình duyệt, chỉ chấm lại từ _anh/mau.json + _anh/vh.json
   In bảng tổng kết Ngang / Hơn / Kém / Thiếu và P0/P1/P2, ghi danh-muc.csv (cùng thư mục) và _anh/ket-qua.json.
   Mã thoát 0 = ĐẠT (0 P0, 0 P1, không mục Thiếu ngoài mục loại trừ), 1 = CHƯA ĐẠT.

   Cách chấm mỗi tính năng: danh sách "phép thử" p[] (đều là hàm của bản ghi thu thập R + số liệu dữ liệu D + chuỗi trong mã B):
     S(màn, re)  chữ/nút hiển thị trên một màn đã bấm tới (bằng chứng mạnh)
     V(f)        giá trị hành vi đo được (đánh dấu tạo ra, câu hỏi tới GV, mã lớp trực tiếp, phím tắt…)
     D(f)        số liệu dữ liệu của cuốn (giáo án mẫu, lời hay ý đẹp, QR…)
     M(re)       chuỗi giao diện có trong bản dựng (bằng chứng yếu — chỉ dùng khi phải bấm sâu nhiều bước)
   Điểm = số phép thử đạt / tổng. Mẫu m, Văn học v:  m=0 & v>0 → Hơn · v≥m → Ngang · v=0 → Thiếu · còn lại → Kém.
   Mục có `loi` là lỗi chặn của bản Văn học (P0) — phép thử của nó phải đạt thì mới tính.
   Mục `tay` (chấm tay, ghi lý do) dùng khi không đo tự động được; lần đo sau người nâng cấp phải sửa `tay` kèm bằng chứng. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const has = k => process.argv.includes(k);
const VH = path.resolve(arg('--vh') || path.join(ROOT, 'khung/dist/vanhoc11'));
const MAU = path.resolve(arg('--mau') || path.join(ROOT, 'mau/adabiyot11'));
const ANH = path.resolve(arg('--anh') || path.join(__dirname, '_anh'));
fs.mkdirSync(ANH, {recursive: true});

/* ================= số liệu dữ liệu (không cần trình duyệt) ================= */
const rd = f => { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return ''; } };
const rj = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } };
function soLieuMau(dir) {
  const ctx = {window: {}}; ctx.window.window = ctx.window; vm.createContext(ctx);
  for (const f of ['lessons.js', 'lessons2.js', 'actvi.js', 'langx.js', 'helpdata.js']) { try { vm.runInContext(rd(path.join(dir, f)).replace(/^window\./gm, 'window.'), ctx); } catch (e) {} }
  const W = ctx.window, app = rd(path.join(dir, 'app.js'));
  const L = W.LESSONS || {}; const types = new Set(); let slides = 0; const th = new Set(), tr = new Set();
  for (const u of Object.values(L)) { if (u.look) { th.add(u.look.th); tr.add(u.look.tr); } for (const s of u.st || []) for (const x of s.sl || []) { slides++; types.add(x.t); } }
  const geo = rj(path.join(dir, 'geo.json')) || {}; const gl = Object.values(geo).map(g => (g.L || []).length).filter(Boolean);
  const qr = (app.match(/const QRMEDIA = (\{.*?\});/) || [])[1]; let nQR = 0; try { nQR = Object.keys(JSON.parse(qr)).length; } catch (e) {}
  return {lessonsUnits: Object.keys(L).length, slides, slideTypes: [...types], themes: (app.match(/th: \[\[.*?\]\],\n/s) || [''])[0].split("['").length - 1,
    actvi: Object.keys(W.ACTVI || {}).length, langx: Object.values(W.LANGX || {}).reduce((a, x) => a + x.length, 0), langxUnits: Object.keys(W.LANGX || {}).length,
    help: ((W.HELPDATA || {}).arts || []).length, qrMedia: nQR, geoLinesPerPage: gl.length ? Math.round(gl.reduce((a, b) => a + b, 0) / gl.length) : 0, geoKind: 'line',
    timeline: (() => { const a = app.indexOf('const TL ='), b = app.indexOf('function tlX'); const t = a > 0 && b > a ? app.slice(a, b) : ''; return (t.match(/\[(1\d{3}|20\d\d),/g) || []).length + (t.match(/y: \[/g) || []).length; })(), theory: (() => { const a = app.indexOf('const TH_DEF ='), b = app.indexOf('const TH_USE'); return a > 0 && b > a ? (app.slice(a, b).match(/\['/g) || []).length : 0; })(),
    worldDefaults: (app.match(/\/_blob\//g) || []).length};
}
function soLieuVH(dir) {
  const L = rj(path.join(dir, 'lessons.json')) || {}; const types = new Set(); let slides = 0;
  for (const u of Object.values(L)) for (const s of u.st || []) for (const x of s.sl || []) { slides++; types.add(x.t); }
  const geo = rj(path.join(dir, 'geo.json')) || {}; const gl = Object.values(geo).map(g => (g.L || []).length).filter(Boolean);
  const html = rd(path.join(dir, 'index.html'));
  const lx = rj(path.join(dir, 'langx.json')) || {}; const vi = rj(path.join(dir, 'vi.json')) || {}; const av = rj(path.join(dir, 'actvi.json')) || {};
  const qr = rj(path.join(dir, 'qr.json')) || {}; const tl = rj(path.join(dir, 'timeline.json')) || []; const th = rj(path.join(dir, 'theory.json')) || rj(path.join(dir, 'ly-luan.json')) || [];
  const sh = rj(path.join(dir, 'shelf.json')) || rj(path.join(dir, 'gia-sach.json')) || [];
  const book = rj(path.join(dir, 'book.json')) || {};
  return {lessonsUnits: Object.keys(L).length, slides, slideTypes: [...types], actvi: Object.keys(av).length + Object.keys(vi).filter(k => /\|/.test(k)).length, vi: Object.keys(vi).length,
    langx: Object.values(lx).reduce((a, x) => a + (Array.isArray(x) ? x.length : 0), 0), langxUnits: Object.keys(lx).length,
    qrMedia: Object.keys(qr).length || (book.qr || []).filter(q => q && (q.media || q.href)).length, geoLinesPerPage: gl.length ? Math.round(gl.reduce((a, b) => a + b, 0) / gl.length) : 0,
    timeline: Array.isArray(tl) ? tl.length : (tl.rows || []).reduce((a, r) => a + (r.y || []).filter(Boolean).length + (r.ev || []).length, 0) + (tl.era || []).length, /* 22/12: VH11 chốt dạng {rows, era}; đếm như mẫu: năm sinh/mất + sự kiện + thời đại */
    guides: (() => { const h = rj(path.join(dir, 'helpdata.json')) || {}; return h.guides || {}; })(), theory: Array.isArray(th) ? th.length : Object.keys(th).length, shelf: Array.isArray(sh) ? sh.length : Object.keys(sh).length,
    glossary: (rj(path.join(dir, 'glossary.json')) || []).length, doiChieu: Object.keys(rj(path.join(dir, 'doi-chieu.json')) || {}).length, htmlKB: Math.round(html.length / 1024)};
}
const bundle = {mau: ['app.js', 'live.js', 'help.js', 'helpdata.js', 'index.html'].map(f => rd(path.join(MAU, f))).join('\n'), vh: rd(path.join(VH, 'index.html'))};

/* ================= danh mục tính năng ================= */
const J = o => o && typeof o === 'object' && 'text' in o ? o.text + '\n' + o.btn.join(' | ') + '\n' + JSON.stringify(o.opts || []) : o && typeof o === 'object' ? Object.values(o).map(J).join('\n') : '';
const ci = re => new RegExp(re.source, re.flags.includes('i') ? re.flags : re.flags + 'i');   // chữ in hoa do CSS → không phân biệt hoa/thường
const S = (k, re) => ({k: 'S', d: `${k} ~ ${re}`, f: (R) => ci(re).test(J(k.split('.').reduce((o, x) => o && o[x], R.s)))});
const V = (d, f) => ({k: 'V', d, f: (R) => { try { return !!f(R.v); } catch (e) { return false; } }});
const D = (d, f) => ({k: 'D', d, f: (R, Dd) => { try { return !!f(Dd); } catch (e) { return false; } }});
const M = re => ({k: 'M', d: `mã ~ ${re}`, f: (R, Dd, B) => re.test(B)});
const ALL = 'home|help|unit|pop|askDlg|tabs|actDlg|actDlg2|pathDlg|langDlg|apx|homeGV|pathGV|cls|clsTabs|clsMgr|pres|pres2|live|liveStudent';
const SA = re => ({k: 'S', d: `bất kỳ màn ~ ${re}`, f: (R) => ALL.split('|').some(k => ci(re).test(J(R.s[k])))});

const F = [
/* ---------------- NỀN ---------------- */
{ma: 'A-N-01', nhom: 'Nền', ten: 'Mở sách có tiến độ tải', mo: 'Tải book.json theo luồng, hiện KB đã tải; lỗi → thông báo', nm: 'app.js boot() L86–95', dl: 'book.json', p: [V('mở được bài', v => v.openUnit), V('khối chữ/ảnh trang hiện', v => v.blocks > 0 || v.scanImgs > 0)]},
{ma: 'A-N-02', nhom: 'Nền', ten: 'Song ngữ giao diện VI/UZ', mo: 'Toàn bộ chuỗi giao diện hai thứ tiếng, nhớ lựa chọn', nm: 'app.js T{vi,uz} L9–42, applyLang L154', dl: '—', p: [V('html lang=uz khi chọn UZ', v => v.uz_lang_d === 'uz'), S('uz_unit_d', /Asl sahifa|Daftar|Kundalik|Qidir/)]},
{ma: 'A-N-03', nhom: 'Nền', ten: 'Giao diện tự động / sáng / tối', mo: 'Nút xoay vòng chế độ, theo máy khi tự động', nm: 'applyMode L164–170', dl: '—', p: [V('nền tối được ở máy tính', v => v.dark_lum_d < 0.35), V('nền tối được ở điện thoại', v => v.dark_lum_m < 0.35)]},
{ma: 'A-N-04', nhom: 'Nền', ten: 'Chế độ Daylight (tương phản cao, chữ to, đọc ngoài trời)', mo: 'Chế độ "day": đen-trắng tương phản cao, cỡ chữ 17,5px', nm: 'index.html :root[data-mode=day]; th_day', dl: '—', chu: 'K', muc: 'P2', p: [M(/Daylight|tương phản cao/i)]},
{ma: 'A-N-05', nhom: 'Nền', ten: 'Điều hướng bằng địa chỉ #bài/trang', mo: 'Liên kết sâu tới bài và trang; nút quay lại trình duyệt', nm: 'boot L98, hashchange L238', dl: '—', p: [V('hash có mã bài', v => /^#\w/.test(v.unitHash))]},
{ma: 'A-N-06', nhom: 'Nền', ten: 'Lưu máy + tài khoản, gộp không mất', mo: 'localStorage + db data/users/<uid>/<tên>, gộp theo id khi mở ở máy khác', nm: 'persist/loadDoc L75–82, mergeNb/mergeJr L124', dl: 'db data/users/*', p: [V('đánh dấu ghi vào db/máy', v => v.nbSaved > 10)]},
{ma: 'A-N-07', nhom: 'Nền', ten: 'Trang chủ: bìa, số liệu, đọc tiếp, mục lục theo phần, thẻ tính năng', mo: 'Bìa sách, số phần/tác phẩm/trang/lời hay, nút Đọc tiếp, các phần, thẻ Phụ lục / Lớp trực tiếp / Lớp học số', nm: 'renderHome L271–297', dl: 'img/cover.webp', chu: 'C', muc: 'P2', p: [V('ảnh bìa', v => v.homeCover > 0), S('home', /Đọc tiếp|Bắt đầu đọc/), S('home', /Phụ lục/), S('home', /lớp trực tiếp|Lớp trực tiếp/i)]},
{ma: 'A-N-08', nhom: 'Nền', ten: 'Mục lục bên: theo phần, ✓ đã đọc, tên tác phẩm', mo: 'Rail mục lục; tên bài = tác giả · “tác phẩm”; dấu ✓; huy hiệu 🎬 khi bài có tư liệu dẫn nhập', nm: 'toc() L225–235, wbadge L223', dl: 'tên tác phẩm của bài (works)', chu: 'C', muc: 'P2', p: [S('home', /Trang chủ/), S('home', /“[^”]+”/)]},
{ma: 'A-N-09', nhom: 'Nền', ten: 'Bố cục điện thoại không tràn ngang', mo: '390 px: mục lục và bảng bên thành ngăn kéo, không cuộn ngang', nm: 'CSS .app, .mob', dl: '—', p: [V('không tràn ngang (HS)', v => v.m_home_ovx_hs <= 2 && v.m_unit_ovx_hs <= 2), V('không tràn ngang (GV)', v => v.m_home_ovx_gv <= 2 && v.m_unit_ovx_gv <= 2), V('mở được bài trên điện thoại', v => v.m_open_hs && v.m_open_gv)]},
{ma: 'A-N-10', nhom: 'Nền', ten: 'Bảng bên mở được trên điện thoại', mo: 'Nút ✦ mở bảng Cảm thụ/Sổ tay… dạng ngăn kéo', nm: '#bSide L379', dl: '—', p: [V('tab bảng bên ở 390px', v => v.m_side_hs >= 3)]},
{ma: 'A-N-11', nhom: 'Nền', ten: 'Hộp xác nhận/nhập trong trang (không dùng confirm/prompt của trình duyệt)', mo: 'Khung xem claude.ai chặn confirm()/prompt(): mẫu dùng uiConfirm', nm: 'uiConfirm L3065', dl: '—', loi: true, chu: 'K', muc: 'P0', p: [V('không gọi hộp thoại trình duyệt', v => !(v.native || []).length)]},
{ma: 'A-N-12', nhom: 'Nền', ten: 'Cập nhật trực tiếp cấu hình của GV', mo: 'GV đổi con đường/tư liệu ở máy khác → trang HS tự cập nhật (onSnapshot)', nm: 'cfgWatch L140–152', dl: 'db cfg/<bài>[@lớp]', chu: 'K', muc: 'P2', p: [M(/onSnapshot\([^)]*\)[\s\S]{0,80}cfg|cfg\/[^`]*`\)\.onSnapshot|on\(`cfg\//)]},
{ma: 'A-N-13', nhom: 'Nền', ten: 'Quyền GV = canEdit; HS không thấy Lớp học số', mo: 'Nút Lớp học số chỉ hiện với người sửa được', nm: 'boot L109,116', dl: '—', p: [V('HS không thấy nút Lớp học số ở đầu trang', v => !v.hsHeaderCls), S('homeGV', /Lớp học số/)]},
{ma: 'A-N-14', nhom: 'Nền', ten: 'Chạy không lỗi console', mo: 'Không có lỗi JS khi đi qua mọi màn (bỏ qua tài nguyên mạng bị chặn)', nm: '—', dl: '—', chu: 'K', muc: 'P1', p: [V('0 lỗi trang', v => true)], err: true, chu: 'K', muc: 'P1'},
{ma: 'A-N-15', nhom: 'Nền', ten: 'Liên kết bản sách ↔ bản lớp học (BOOK_URL, mã QR mở sách)', mo: 'Slide/console dẫn HS tới đúng URL sách số; QR quét mở đúng trang', nm: 'BOOK_URL L2079, drawQr L2484', dl: 'URL bản sách đã publish', chu: 'K', muc: 'P2', p: [M(/QR sách số|Quét để mở Giáo trình số/)]},

/* ---------------- LỚP I · GIÁO TRÌNH SỐ ---------------- */
{ma: 'A-L1-01', nhom: 'Lớp I', ten: 'Trang gốc (ảnh trang) có lớp phủ tương tác', mo: 'Ảnh trang sách + lớp phủ: đánh dấu, ghim chú thích, ghim nghe, chip ✦, chip hoạt động, nút QR', nm: 'paintScan L468–492', dl: 'pages/*.webp, geo.json', p: [V('ảnh trang', v => v.scanImgs > 0), V('ghim nghe trên trang', v => Object.keys(v.ovItems).some(k => /au/.test(k))), V('chip ✦ trên trang', v => Object.keys(v.ovItems).some(k => /chip/.test(k) && !/achip/.test(k))), V('ghim chú thích trên trang', v => Object.keys(v.ovItems).some(k => /fn/.test(k))), V('chip hoạt động trên trang', v => Object.keys(v.ovItems).some(k => /achip|act/.test(k)))], chu: 'K', muc: 'P1'},
{ma: 'A-L1-02', nhom: 'Lớp I', ten: 'Chọn chữ trực tiếp trên ảnh trang (chạm câu / kéo / dòng thơ)', mo: 'Chạm chọn cả câu, kéo chọn đoạn, chạm dòng thơ chọn cả dòng', nm: 'locate/pointer L549–585', dl: 'geo.json theo dòng', p: [V('chọn được (văn bản hoặc trang)', v => !!v.selMode), M(/pointerdown/)]},
{ma: 'A-L1-03', nhom: 'Lớp I', ten: 'Toạ độ theo DÒNG cho tô trên ảnh trang', mo: 'geo.L = [khối,x0,y0,x1,y1,ký tự đầu,cuối] từng dòng → tô khớp chữ', nm: 'rectsFor L456', dl: 'geo.json (dòng)', chu: 'V1', muc: 'P2', p: [D('geo.json ≥ 30 dòng/trang (theo dòng, không theo khối)', d => d.geoLinesPerPage >= 30)]},
{ma: 'A-L1-04', nhom: 'Lớp I', ten: 'Đánh dấu 3 màu + ghi chú', mo: 'Thanh công cụ khi chọn: 3 màu, Ghi chú (chọn màu + lời), lưu sổ tay', nm: 'showPop L529, addMark L599, noteDialog L604', dl: '—', p: [V('tạo được đánh dấu', v => v.markAdded > 0), S('pop', /Ghi chú/)]},
{ma: 'A-L1-05', nhom: 'Lớp I', ten: 'Hỏi giáo viên từ đoạn chọn', mo: 'Gửi câu hỏi kèm trích đoạn (ẩn danh hoặc kèm tên) → hộp câu hỏi GV', nm: 'askTeacher L609, sendAnon/sendNamed L1358–1395', dl: 'db qa/<uid>, anon/<id>', p: [V('mở hộp hỏi', v => v.askDlg), V('ghi vào db qa/', v => (v.dbAfterAsk || []).some(k => /^qa\/|^anon\//.test(k))), V('GV thấy câu hỏi', v => v.qaSeen)]},
{ma: 'A-L1-06', nhom: 'Lớp I', ten: 'Trích dẫn có nguồn (chép «…» (Adabiyot 11, tr.))', mo: 'Nút 📋 Trích dẫn chép câu kèm tên sách, trang', nm: 'pop cite L593', dl: '—', chu: 'K', muc: 'P2', p: [S('pop', /Trích dẫn|Iqtibos/)]},
{ma: 'A-L1-07', nhom: 'Lớp I', ten: 'Nghe đọc (đoạn chọn, khối, ghim 🔊)', mo: 'tts.speak; nút 🔊 cạnh khối dài/thơ và trên trang gốc', nm: 'say L735, pin.au', dl: '—', p: [V('nút nghe', v => v.audioBtns > 5 || Object.keys(v.ovItems).some(k => /au/.test(k))), S('pop', /🔊/)]},
{ma: 'A-L1-08', nhom: 'Lớp I', ten: 'Giải nghĩa AI (mức 2, không cảm nhận thay)', mo: 'Dialog giải nghĩa từ khó/điển cố/bối cảnh, có nhãn vai AI', nm: 'explain L741', dl: '—', p: [S('pop', /Giải nghĩa/)]},
{ma: 'A-L1-09', nhom: 'Lớp I', ten: 'Dịch AI đoạn chọn (thơ dịch thành thơ), có nhãn', mo: 'Nút 🌐 Dịch trong thanh chọn (VI)', nm: 'translateOne L745', dl: '—', p: [S('pop', /Dịch/)]},
{ma: 'A-L1-10', nhom: 'Lớp I', ten: 'Bản dịch tham khảo cả trang khi cuộn (nút "Dịch trang sách", bộ nhớ đệm chung)', mo: 'Bật → mỗi trang đang xem được dịch (AI, cache db cache/<id> dùng chung cả lớp), nhãn "không phải bản dịch chính thức"', nm: 'toggleTr/queueJob/runJobs L1002–1049', dl: 'db cache/*; hoặc vi.json dịch sẵn', chu: 'K', muc: 'P1', p: [V('bật dịch trang', v => v.trBtn), V('có bản dịch hiện (AI hoặc vi.json)', v => v.trAI > 0 || v.trEls > 0)]},
{ma: 'A-L1-11', nhom: 'Lớp I', ten: 'Lớp bật/tắt (đánh dấu, chú thích, từ khoá/thuật ngữ, âm thanh, AI)', mo: 'Thanh "Lớp" trên bài', nm: 'layersHTML L267, applyLayers L350', dl: '—', p: [S('unit', /Đánh dấu/), S('unit', /Từ khoá|Thuật ngữ/), S('unit', /Âm thanh|Nghe/), S('unit', /✦ (AI|Trải nghiệm)/)]},
{ma: 'A-L1-12', nhom: 'Lớp I', ten: 'Chú thích cuối trang bấm được (số mũ → bong bóng)', mo: 'Bấm số mũ (văn bản) hoặc ghim (trang gốc) hiện chú thích', nm: 'showFn L385', dl: 'p.fn / notes', p: [V('có số mũ', v => v.supFn > 0), V('bấm hiện chú thích (văn bản hoặc ghim trang)', v => v.fnPop > 0 || Object.keys(v.ovItems).some(k => /fn/.test(k)))]},
{ma: 'A-L1-13', nhom: 'Lớp I', ten: 'Từ khoá được giải nghĩa theo trang', mo: 'Mẫu: AI chọn từ khoá mỗi trang (cache chung). VH11: thuật ngữ từ chú thích sách (199) — xem V-01', nm: 'queueJob("gl") L1004, paintGlossText L444', dl: 'glossary.json hoặc AI', p: [S('unit', /Từ khoá|Thuật ngữ/)]},
{ma: 'A-L1-14', nhom: 'Lớp I', ten: 'Nhãn mục của sách dịch sang tiếng Việt (giữ nguyên văn)', mo: 'MUTOLAADAN OLDIN → "Trước khi đọc · …", (Hikoya) → (Truyện ngắn)…', nm: 'LABVI/PVI L241–249', dl: 'gói: nhanMuc', p: [S('unit', /Trước khi đọc|Cùng thảo luận|Trong giờ học|Nhiệm vụ/)]},
{ma: 'A-L1-15', nhom: 'Lớp I', ten: 'Câu hỏi/nhiệm vụ của sách dịch sẵn sang tiếng Việt (583 mục), nguyên văn gập lại', mo: 'ACTVI: bản dịch VI của từng khối hoạt động; hiện VI + "Nguyên văn tiếng Uzbek"', nm: 'actvi.js, ACTN L1119', dl: 'actvi.json (583) → vi.json', chu: 'C', muc: 'P1', p: [D('≥ 500 khối hoạt động dịch sẵn', d => d.actvi >= 500 || d.vi >= 500), SA(/Nguyên văn tiếng Uzbek/)]},
{ma: 'A-L1-16', nhom: 'Lớp I', ten: 'Sổ tay theo bài (3 màu, câu hỏi đã gửi, bài làm của em)', mo: 'Tab Sổ tay: cột theo màu, câu hỏi gửi GV + trả lời, bài làm hoạt động', nm: 'side() nb L645–657', dl: '—', p: [S('tabs', /Sổ tay/), S('tabs', /Câu hỏi đã gửi|Câu hỏi của em/), S('tabs', /Bài làm của em/)], chu: 'K', muc: 'P1'},
{ma: 'A-L1-17', nhom: 'Lớp I', ten: 'Nhờ AI giải nghĩa các chỗ 🔴 (Thắc mắc)', mo: 'Nút trong Sổ tay: AI giải thích gộp mọi chỗ tô đỏ', nm: 'askRed L751', dl: '—', chu: 'K', muc: 'P2', p: [S('tabs', /Nhờ AI giải nghĩa/)]},
{ma: 'A-L1-18', nhom: 'Lớp I', ten: 'Tải sổ tay .md', mo: 'downloads.save sổ tay + câu hỏi + bài làm + nhật ký', nm: 'exportMd L697', dl: '—', p: [M(/\.md`|\.md'|Tải sổ tay/)]},
{ma: 'A-L1-19', nhom: 'Lớp I', ten: 'Nhật ký theo bài', mo: 'Tab Nhật ký: những gì viết ở con đường cảm thụ', nm: 'side() jr L658', dl: '—', p: [S('tabs', /Nhật ký/)]},
{ma: 'A-L1-20', nhom: 'Lớp I', ten: 'Đọc xong / tiến độ ✓ / bài trước–sau', mo: 'Nút "Tôi đã đọc xong", ✓ ở mục lục, nút bài tiếp', nm: 'endbar L332–336', dl: '—', p: [S('unit', /đã đọc xong|Tôi đã đọc xong/i), S('unit', /›|→/)]},
{ma: 'A-L1-21', nhom: 'Lớp I', ten: 'Tìm kiếm toàn sách có tô từ khoá', mo: 'Ô tìm, kết quả theo bài/trang, bấm tới chỗ', nm: 'buildIndex/search L2600–2616', dl: '—', p: [V('có kết quả', v => v.searchHits > 0)]},
{ma: 'A-L1-22', nhom: 'Lớp I', ten: 'Chip thời đại của bài → trục lịch sử', mo: '"🕰 1483–1530 · xem trên trục lịch sử" ở đầu bài', nm: 'eraOf, erachip L312', dl: 'TL (mốc có trang)', chu: 'K', muc: 'P2', p: [S('unit', /trục lịch sử/)]},
{ma: 'A-L1-23', nhom: 'Lớp I', ten: 'QR của NXB thành liên kết thật (video/audio/PDF đúng mục)', mo: 'Thẻ QR trong văn bản + nút trên mã QR ở ảnh trang; 21 mã → video cloudflarestream/audio/PDF; PDF nhiều tập hỏi chọn tập', nm: 'QRMEDIA/QRS/openQR/qrCard L2566–2598', dl: 'qr.json {số: [V|A|P, [url…]]} + vị trí QR (V1 có bbox)', chu: 'C', muc: 'P1', p: [D('≥ 20 mã có đích', d => d.qrMedia >= 20), M(/cloudflarestream|qr\.rtmuzedu[\s\S]{0,40}(video|audio)|Mã QR số/)]},
{ma: 'A-L1-24', nhom: 'Lớp I', ten: 'Hoạt động của sách nhận diện thành 9 loại, gắn nhãn tại chỗ', mo: 'Trước khi đọc, Thảo luận, Suy ngẫm, Nhiệm vụ, Sáng tạo, Nhóm, Kiến thức, Nghe–xem, Đọc thêm', nm: 'RUB/computeActs L1051–1117', dl: 'label.kind của V1', chu: 'K', muc: 'P1', p: [S('unit', /💭|🔮/), S('unit', /💬 Thảo luận|✎ Nhiệm vụ/), V('mở được hoạt động', v => v.actOpen), S('actDlg', /Em trả lời/)]},
{ma: 'A-L1-25', nhom: 'Lớp I', ten: 'Ô trả lời tại chỗ cho từng câu hỏi hoạt động (lưu, sửa, 🎤)', mo: 'Mỗi mục câu hỏi có ô "✎ Em trả lời", lưu aw (máy + db), sửa lại, đọc chính tả', nm: 'ansBox/ansInner/saveAns L1125–1225', dl: 'db data/users/<uid>/aw', chu: 'K', muc: 'P1', p: [V('lưu được câu trả lời', v => v.ansSaved), S('actDlg2', /Sửa/)]},
{ma: 'A-L1-26', nhom: 'Lớp I', ten: 'Danh sách "Hoạt động trong bài" ở bảng bên (tiến độ x/y)', mo: 'Tab ✎ Hoạt động: mọi hoạt động của bài, trang, số đã làm', nm: 'side() path L631–633', dl: '—', chu: 'K', muc: 'P1', p: [S('tabs', /Hoạt động/), S('tabs', /Trang \d+ · \d+\/\d+/)]},
{ma: 'A-L1-27', nhom: 'Lớp I', ten: 'Chia sẻ câu trả lời với lớp + Bức tường lớp', mo: 'Chia sẻ → wall/<uid>; xem bài các bạn cùng lớp (khoá đến khi tự trả lời)', nm: 'openWall/setShare L1187–1221', dl: 'db wall/<uid>', chu: 'K', muc: 'P1', p: [S('actDlg2', /Chia sẻ với lớp/), SA(/Bức tường lớp/)]},
{ma: 'A-L1-28', nhom: 'Lớp I', ten: 'AI phản hồi / AI hỏi thêm trên câu trả lời hoạt động', mo: '✦ Nhận phản hồi, ✦ AI hỏi thêm (không viết hộ)', nm: 'aiAnswer L1175, actAI L1251', dl: '—', chu: 'K', muc: 'P1', p: [S('actDlg2', /Nhận phản hồi|AI hỏi thêm/)]},
{ma: 'A-L1-29', nhom: 'Lớp I', ten: 'Trước và sau khi đọc (so sánh câu trả lời "Trước khi đọc" ở cuối bài)', mo: 'Cuối bài hiện lại câu trả lời trước khi đọc + ô "sau khi đọc em nghĩ khác thế nào"', nm: 'beforeAfterHTML L1167', dl: '—', chu: 'K', muc: 'P1', p: [M(/Trước và sau khi đọc|beforeAfter/)]},
{ma: 'A-L1-30', nhom: 'Lớp I', ten: 'Bảng nhóm chung trong hoạt động nhóm (+ link sản phẩm, AI phản biện / trợ lý nhóm)', mo: 'Chọn số nhóm → cùng sửa một bảng (grp/…); link sản phẩm; ✦ Người phản biện, ✦ Trợ lý nhóm', nm: 'hydrateGrp/grpWrite/grpLinkWrite L1228–1250', dl: 'db cfg/grp_*', chu: 'K', muc: 'P1', p: [M(/Bảng chung của nhóm|Người phản biện/)]},
{ma: 'A-L1-31', nhom: 'Lớp I', ten: 'Hoạt động sáng tạo: gợi ý ý tưởng AI, tải bài sáng tác, nhãn tách nguyên tác', mo: '✦ Gợi ý ý tưởng, ⬇ Tải về, "Sáng tác của em, tách biệt với nguyên tác"', nm: 'S2.ideas/dl/mineTag', dl: '—', chu: 'K', muc: 'P2', p: [M(/Gợi ý ý tưởng/), M(/tách biệt với nguyên tác/)]},
{ma: 'A-L1-32', nhom: 'Lớp I', ten: 'Mục Kiến thức: tự kiểm tra (AI trắc nghiệm) + tìm ví dụ trong bài', mo: '🧠 Tự kiểm tra, 🔎 Tìm ví dụ trong bài', nm: 'S2.quiz/examples, actAI', dl: '—', chu: 'K', muc: 'P2', p: [M(/Tự kiểm tra/), M(/Tìm ví dụ trong bài/)]},
{ma: 'A-L1-33', nhom: 'Lớp I', ten: 'Mục Nghe–xem / Đọc thêm: tìm bản ghi, thời gian đọc, "đã đọc phần này"', mo: '🔍 Tìm bản ghi trên YouTube (cảnh báo nguồn ngoài), ~phút đọc, đánh dấu đã đọc', nm: 'S2.find/readTime/readDone, readMinutes L1154', dl: '—', chu: 'K', muc: 'P2', p: [M(/Tìm bản ghi/), M(/phút đọc/)]},
{ma: 'A-L1-34', nhom: 'Lớp I', ten: 'Lớp của em gắn với danh sách lớp của GV (bài đang học, hạn nộp)', mo: 'HS chọn lớp từ roster; thấy bài GV giao, hạn nộp; cấu hình theo lớp áp vào', nm: 'clsBarHTML L1306, saveMyCls L1320', dl: 'db roster/<id>, data/users/<uid>/mycls', chu: 'K', muc: 'P1', p: [S('tabs', /Lớp của em/), M(/hạn nộp/), M(/đang học/)]},
{ma: 'A-L1-35', nhom: 'Lớp I', ten: 'Câu hỏi ẩn danh thật + trả lời chung cho cả lớp (FAQ), rút lại', mo: 'Ẩn danh ghi anon/<id> (không lộ uid); GV trả lời chung → faq/ hiện cho cả lớp; HS rút lại câu hỏi', nm: 'sendAnon L1358, loadFaq L1322', dl: 'db anon/*, faq/*', chu: 'K', muc: 'P1', p: [M(/anon\//), M(/faq/), M(/Rút lại/)]},
{ma: 'A-L1-36', nhom: 'Lớp I', ten: 'Nộp bài & báo cáo học tập (chọn bài làm đã có, lời nhắn, nhận xét GV)', mo: 'Chọn các câu trả lời hoạt động để nộp; báo cáo: đã đọc, x/y hoạt động, số dấu màu, con đường; lời nhắn; xem nhận xét', nm: 'sendHTML L1335, unitReport L1324', dl: 'db sub/<uid>', chu: 'K', muc: 'P1', p: [S('tabs', /Nộp/), S('tabs', /Hoạt động \d+\/\d+|báo cáo/i), S('tabs', /Lời nhắn/)]},
{ma: 'A-L1-37', nhom: 'Lớp I', ten: 'Không mất bài nộp khi đổi máy/xoá trình duyệt', mo: 'Nạp sub/<uid> trước khi ghi; bài nộp ở máy khác vẫn còn', nm: 'loadMySub L1323', dl: 'db sub/<uid>', loi: true, chu: 'K', muc: 'P0', mauTay: {s: 1, ly: 'mẫu nạp sub/<uid> (loadMySub) trước khi ghi; nộp trong mẫu cần bài làm nên không thử tự động'}, p: [V('nộp được bài mới qua giao diện', v => v.subTried && v.subWritten), V('bài cũ (máy khác) còn trong db', v => v.subKeep === true)]},
{ma: 'A-L1-38', nhom: 'Lớp I', ten: 'Phụ lục · Trục lịch sử văn học (thang năm, dân gian, tác giả, sự kiện có trang, văn học thế giới)', mo: 'Đồ thị theo năm, đoạn rút gọn, chip thời kỳ; mọi mốc kèm trang', nm: 'TL/tlHTML L2733–2825', dl: 'timeline.json đủ (tác giả: sinh–mất, tác phẩm, sự kiện, thế giới, trang)', chu: 'C', muc: 'P1', p: [S('apx', /Trục lịch sử|Trục thời gian/), S('apx', /Văn học thế giới/), S('apx', /Cuộc đời tác giả/), D('≥ 40 mốc', d => d.timeline >= 40)]},
{ma: 'A-L1-39', nhom: 'Lớp I', ten: 'Phụ lục · So sánh hai tác phẩm hai thời kỳ (AI gợi 4 câu hỏi)', mo: 'Chọn Tác phẩm 1/2 → AI gợi 4 câu hỏi so sánh', nm: 'tlCompare L2827', dl: '—', chu: 'K', muc: 'P2', p: [S('apx', /Tác phẩm 1/)]},
{ma: 'A-L1-40', nhom: 'Lớp I', ten: 'Phụ lục · Sổ tay lý luận văn học (sách định nghĩa / sách dùng chưa định nghĩa, chỗ xuất hiện)', mo: 'Khái niệm lý luận lấy nguyên văn từ sách (có trang), các bài dùng khái niệm, tìm ví dụ ở bài khác, AI giải thích có nhãn', nm: 'TH_DEF/TH_USE/thHTML/thAI L2760–2869', dl: 'theory.json [{ten, dinh_nghia:{trang, khoi}, dung_o:[bài]}]', chu: 'C', muc: 'P1', p: [S('apx', /Sổ tay lý luận/), S('apx', /Sách định nghĩa/), S('apx', /Tìm ví dụ ở các bài khác/)]},
{ma: 'A-L1-41', nhom: 'Lớp I', ten: 'Phụ lục · Thẻ ghi nhớ lý luận (lật thẻ, Đã nhớ/Chưa nhớ)', mo: 'Ôn bằng thẻ ghi nhớ khái niệm', nm: 'fcHTML L2852', dl: 'theory.json', chu: 'K', muc: 'P2', p: [S('apx', /Ôn bằng thẻ ghi nhớ/)]},
{ma: 'A-L1-42', nhom: 'Lớp I', ten: 'Phụ lục · Giá sách mở rộng cả năm (lọc, đánh dấu đã đọc/xem, phiếu đọc 4 câu, QR NXB)', mo: 'Mục Tavsiya/Mustaqil oʻqish của mọi bài; Tất cả/Chưa làm/Đã xong; phiếu đọc lưu tài khoản; link GV đã kiểm tra', nm: 'shItems/shHTML/shNoteDlg L2870–2929', dl: 'shelf.json (tên, bài, loại, trang, QR) — trích từ nhãn Tavsiya/Mutolaa', chu: 'C', muc: 'P1', p: [S('apx', /Giá sách mở rộng/), S('apx', /Phiếu đọc/), S('apx', /Chưa làm/)]},
{ma: 'A-L1-43', nhom: 'Lớp I', ten: 'Phụ lục · Dự án & nhóm (HS: nhóm em, vai, tiêu chí, nhận xét)', mo: 'Danh sách hoạt động nhóm/dự án trong sách; HS xem vai nhóm, tiêu chí, nhận xét của GV', nm: 'grHTML/hydrateGr L2930–2969', dl: 'db cfg/gx_*', chu: 'K', muc: 'P1', p: [S('apx', /Dự án/), S('apx', /Hoạt động nhóm & dự án|nhóm em/)]},

/* ---------------- LỚP II · LỚP HỌC SỐ ---------------- */
{ma: 'A-L2-01', nhom: 'Lớp II', ten: 'Vào Lớp học số (GV), chọn bài, chọn lớp / giáo án chung', mo: 'Thanh lớp: chọn lớp, chọn bài', nm: 'openCls/renderCls L1743–1786', dl: '—', p: [V('mở được', v => v.cls), S('cls', /Giáo án chung/)]},
{ma: 'A-L2-02', nhom: 'Lớp II', ten: 'Quản lý lớp (thêm lớp: tên, cơ bản/nâng cao, ghi chú; xoá)', mo: '⚙ Quản lý lớp: hộp thoại trong trang', nm: 'classesDialog L1825', dl: 'db roster/<id>', chu: 'K', muc: 'P1', p: [V('mở được quản lý lớp không dùng prompt()', v => v.clsMgr && !(v.native || []).some(x => /prompt/.test(x))), S('clsMgr', /Thêm lớp/), S('clsMgr', /Ghi chú về lớp|ghi chú/)]},
{ma: 'A-L2-03', nhom: 'Lớp II', ten: 'Giao bài cho lớp (đang học, hạn nộp, lời dặn) → HS thấy', mo: '📌 Giao bài này cho lớp', nm: 'assignDialog L1818', dl: 'db roster/<id>.cur/due/msg', chu: 'K', muc: 'P1', p: [M(/Giao bài này cho lớp|Giao bài cho lớp/)]},
{ma: 'A-L2-04', nhom: 'Lớp II', ten: 'Giáo án 6 giai đoạn ASLEM: phương pháp, phút, lời dặn GV, bật/tắt AI từng bước', mo: 'Mỗi giai đoạn: chip phương pháp + thẻ P0x, phút, 💬 lời dặn, ✦ AI', nm: 'STG/MX L1397–1447, renderCls', dl: 'gói: giaiDoan, phuongPhap', p: [S('cls', /Câu hỏi đời sống mở đầu/), S('cls', /phút/), S('cls', /AI/)]},
{ma: 'A-L2-05', nhom: 'Lớp II', ten: 'Thước bao phủ: 7 nhóm PP chương trình + 7 mô-đun ASLEM P01–P07', mo: 'covHTML: mô-đun và nhóm phương pháp đã dùng', nm: 'covHTML L1504', dl: '—', p: [S('cls', /P0\d/), SA(/7 phương pháp của chương trình|Nhóm phương pháp/)]},
{ma: 'A-L2-06', nhom: 'Lớp II', ten: 'Nhiều phương án mỗi bài: mới / nhân bản / xoá / ✨ AI soạn phương án', mo: 'Tab phương án A, B…; AI soạn phương án theo lớp', nm: 'aiVariant L1851, vtabs L1763', dl: 'db cfg/<uid>[@lớp].vs', chu: 'K', muc: 'P1', p: [S('cls', /Phương án mới/), S('cls', /Nhân bản/), S('cls', /AI soạn phương án/)]},
{ma: 'A-L2-07', nhom: 'Lớp II', ten: 'Tick nội dung của sách đưa vào slide theo từng bước', mo: '☑ các đoạn/ câu hỏi của sách hợp với bước đó', nm: 'candidates L1695, picks', dl: '—', chu: 'K', muc: 'P1', p: [S('cls', /Tick để đưa/)]},
{ma: 'A-L2-08', nhom: 'Lớp II', ten: 'Giáo án mẫu viết tay cho từng bài (20 bài, 372 slide)', mo: 'LESSONS: tên, ý tưởng, giao diện, 6 giai đoạn, slide viết sẵn bám văn bản', nm: 'lessons.js, lessons2.js; lsnOf/lsnStage L2148–2156', dl: 'lessons.json theo mã bài VH11 (ánh xạ u01..u20 → c..-l..)', chu: 'C', muc: 'P1', p: [D('≥ 20 bài có giáo án mẫu', d => d.lessonsUnits >= 20), D('≥ 350 slide', d => d.slides >= 350), S('cls', /Giáo án mẫu/)]},
{ma: 'A-L2-09', nhom: 'Lớp II', ten: 'Kết xuất 20 kiểu slide có tương tác (hook, quote, two, voices, cp, sim, mission, imm, chat, sq, sw, table, cards, flow, gal, media, video…)', mo: 'lsnRender + lsAct: giọng đọc (voices), cảnh nhập vai (imm), mô phỏng (sim), nhiệm vụ (mission)…', nm: 'lsnRender L2157, lsAct L2124', dl: 'lessons.json', chu: 'K', muc: 'P1', p: [D('≥ 18 kiểu slide trong dữ liệu', d => d.slideTypes.length >= 18), M(/voices|mission/)]},
{ma: 'A-L2-10', nhom: 'Lớp II', ten: 'Dàn slide sinh tự động phong phú theo phương pháp (≈40 mẫu)', mo: 'Socrates, bể cá, tranh luận, bảng so sánh, phiếu ra về 3-2-1, trắc nghiệm nhanh, bản đồ thế giới tác phẩm…', nm: 'buildSlides L1920–2022', dl: '—', chu: 'K', muc: 'P1', p: [V('≥ 25 slide cho bài mẫu', v => v.slides >= 25), M(/Phòng đối thoại Socrates|Bể cá/), M(/Phiếu ra về/)]},
{ma: 'A-L2-11', nhom: 'Lớp II', ten: 'Câu hỏi HS → slide "Từ các em"', mo: '＋ Đưa vào slide từ hộp câu hỏi', nm: 'v.sq, sqs L1776', dl: '—', chu: 'K', muc: 'P1', p: [S('clsTabs', /Đưa vào slide/), M(/Từ các em/)]},
{ma: 'A-L2-12', nhom: 'Lớp II', ten: 'Bài làm HS → slide (ẩn tên/kèm tên)', mo: '＋ Đưa vào slide (ẩn tên / kèm tên) từ Bài nộp', nm: 'v.sw L1778', dl: '—', chu: 'K', muc: 'P1', p: [M(/Đưa vào slide \(ẩn tên\)/)]},
{ma: 'A-L2-13', nhom: 'Lớp II', ten: 'Tư liệu dẫn nhập của GV (đoạn dẫn, tranh, video, liên kết; tải ảnh lên) → slide + con đường 1', mo: '🎬 Tư liệu dẫn nhập; ảnh tải lên bằng assets; YouTube/video; tự vào slide bước Khởi động', nm: 'worldDialog L848–904, uploadImg L2373', dl: 'db cfg/<bài>.world; năng lực assets; tài sản /_blob của mẫu', chu: 'K', muc: 'P1', p: [S('cls', /Tư liệu dẫn nhập/), M(/claude\.use\('assets'\)|use\('assets'\)/)]},
{ma: 'A-L2-14', nhom: 'Lớp II', ten: 'Biên tập dàn slide (sắp xếp, sửa, thêm ý, thêm slide ảnh/liên kết, ẩn/hiện, xoá, về mặc định)', mo: 'Deck editor', nm: 'deckHTML/slideDialog/ovDialog L2285–2372', dl: 'db cfg … .sx', chu: 'K', muc: 'P1', p: [S('clsTabs', /Kéo thả/), S('clsTabs', /Thêm slide|Slide mới/), M(/Hiện lại khi chiếu|Ẩn\/hiện khi trình chiếu/)]},
{ma: 'A-L2-15', nhom: 'Lớp II', ten: 'Nhập slide từ PDF / ảnh (PowerPoint xuất PDF)', mo: 'importDialog dùng pdf.js, mỗi trang thành slide ảnh', nm: 'importDialog L2398, pdfPages L2386', dl: 'assets', chu: 'K', muc: 'P2', p: [S('clsTabs', /Nhập slide/)]},
{ma: 'A-L2-16', nhom: 'Lớp II', ten: 'Giao diện trình chiếu: chủ đề, chuyển cảnh, hiệu ứng chữ, bố cục, phông, hiệu ứng nền, ảnh nền', mo: 'Mẫu 13 chủ đề (+6 riêng của giáo án mẫu) / 9 chuyển cảnh / 5 hiệu ứng chữ / 4 bố cục / 8 phông / 9 hiệu ứng nền', nm: 'LOOK/THX/lookOf L1608–1625', dl: '—', chu: 'K', muc: 'P2', p: [SA(/Hiệu ứng chữ/), SA(/Bố cục slide/), SA(/Phông chữ/), SA(/Hiệu ứng nền/), M(/Mở màn|Vòng sáng/), M(/Neon số|Sân khấu/)]},
{ma: 'A-L2-17', nhom: 'Lớp II', ten: 'Media trong slide: video/audio QR NXB + tranh của bài tự vào slide liên quan', mo: 'mediaOf/mediaStrip/mediaPass', nm: 'L2024–2078', dl: 'qr.json, ảnh bài', chu: 'K', muc: 'P2', p: [M(/Kho video|mediaPass|Mã QR số/)]},
{ma: 'A-L2-18', nhom: 'Lớp II', ten: 'Trình chiếu + phím tắt (←/→, B màn đen, F, Esc, L, T, N, D, Q)', mo: 'Phím tắt đủ như mẫu', nm: 'keydown L2551–2564', dl: '—', chu: 'K', muc: 'P2', p: [V('← →', v => v.keys.ArrowRight && v.keys.ArrowLeft), V('B', v => v.keys.b), V('T', v => v.keys.t), V('N', v => v.keys.n), V('D', v => v.keys.d), V('Q', v => v.keys.q)]},
{ma: 'A-L2-19', nhom: 'Lớp II', ten: 'Ghi chú GV trên màn chiếu + ghi nhanh trong giờ', mo: '📝 Ghi chú (N): lời dặn của bước, ghi nhanh lưu vào giáo án', nm: 'drawNotes L2478', dl: '—', chu: 'K', muc: 'P2', p: [S('pres', /Ghi chú/)]},
{ma: 'A-L2-20', nhom: 'Lớp II', ten: 'Bảng vẽ: bút, dạ quang, tẩy, xoá hết, bảng trắng', mo: '✏ Bảng vẽ (D)', nm: 'inkInit/inkDraw/inkTools L2489–2508', dl: '—', chu: 'K', muc: 'P2', p: [S('pres', /Bảng vẽ/), M(/Bút dạ quang/)]},
{ma: 'A-L2-21', nhom: 'Lớp II', ten: 'Đồng hồ đếm giờ theo phút của bước', mo: '⏱ (T)', nm: 'drawTimer/toggleTimer L2509', dl: '—', chu: 'K', muc: 'P2', p: [S('pres', /⏱/)]},
{ma: 'A-L2-22', nhom: 'Lớp II', ten: 'QR sách số trên slide (HS mở đúng trang trên máy mình)', mo: '🔗 QR sách số (Q)', nm: 'drawQr L2484', dl: 'URL bản sách', chu: 'K', muc: 'P2', p: [S('pres', /QR sách số/)]},
{ma: 'A-L2-23', nhom: 'Lớp II', ten: 'AI trong slide (giải thích, câu hỏi đào sâu, bài mẫu để phân tích, phản biện, bản đồ, bảng so sánh có kiểm trích dẫn)', mo: 'presAI/presAI2: mỗi kiểu một nhiệm vụ, trích dẫn AI không có trong văn bản thì ẩn', nm: 'presAI L2514, presAI2 L1556', dl: '—', chu: 'K', muc: 'P2', p: [M(/AI giải thích|AI đặt 2 câu hỏi/), M(/không có trong văn bản – đã ẩn|AI viết bài mẫu/)]},
{ma: 'A-L2-24', nhom: 'Lớp II', ten: 'Điểm kiểm tra + rẽ nhánh Củng cố / Tiếp tục / Mở rộng', mo: 'Slide checkpoint, thanh đếm, gợi ý nhánh', nm: 'cpAdd/cpPaint/choose L2087–2217', dl: 'gói: checkpoint', p: [SA(/Củng cố/), SA(/Mở rộng/)]},
{ma: 'A-L2-25', nhom: 'Lớp II', ten: 'Lớp trực tiếp: hiện mã lớp + QR, HS vào bằng mã, đếm người', mo: 'L bật; mã 5 ký tự + QR trên màn chiếu; HS 👥 nhập mã', nm: 'live.js host/openStudent; liveToggle L2247', dl: 'năng lực room', loi: true, chu: 'K', muc: 'P0', p: [V('hiện mã lớp trên màn chiếu', v => !!v.liveCode), S('liveStudent', /Lớp học trực tiếp|trực tiếp/i)]},
{ma: 'A-L2-26', nhom: 'Lớp II', ten: 'Màn giáo viên (cửa sổ mới / điện thoại GV qua mã điều khiển), bản đồ tàu điện', mo: '🪟 Mở trong cửa sổ mới, 📱 QR cho điện thoại GV, mã điều khiển', nm: 'live.js openWindow/openConsole', dl: 'room', chu: 'K', muc: 'P2', p: [S('live', /Màn giáo viên/), S('live', /Mở trong cửa sổ mới/), S('live', /điện thoại của thầy\/cô|mã điều khiển/)]},
{ma: 'A-L2-27', nhom: 'Lớp II', ten: 'Nhật ký lộ trình sau tiết (các nhánh đã đi, số trả lời)', mo: 'routeLogHTML', nm: 'L2279', dl: 'db cfg … .log', chu: 'K', muc: 'P2', p: [M(/Nhật ký lộ trình/)]},
{ma: 'A-L2-28', nhom: 'Lớp II', ten: 'Nội dung lớp học hiển thị tiếng Việt (dịch slide/tiêu đề, bộ nhớ đệm)', mo: 'Chế độ VI: câu hỏi/đoạn của sách trên slide hiện bản dịch, nguyên văn kèm', nm: 'trS/trStrings/TRB/trFillCls L1647–1694', dl: 'vi.json + cache', chu: 'K', muc: 'P1', p: [M(/Đang dịch nội dung (bài|slide) sang tiếng Việt/)]},
{ma: 'A-L2-29', nhom: 'Lớp II', ten: 'Hộp câu hỏi: lọc lớp, trả lời riêng/ chung, AI gom nhóm, đưa vào slide', mo: 'Tab Câu hỏi của Lớp học số', nm: 'loadInbox/renderClPane/replyDialog/aiGroupQs L1788–1850', dl: 'db qa/*, anon/*, ans/*, faq/*', chu: 'K', muc: 'P1', p: [V('GV thấy câu hỏi HS', v => v.qaSeen), S('clsTabs', /Trả lời/), S('clsTabs', /Đưa vào slide/), M(/AI gom nhóm/)]},
{ma: 'A-L2-30', nhom: 'Lớp II', ten: 'Bài nộp: xem, nhận xét gửi HS, AI gợi ý ý chính, đưa vào slide', mo: 'Tab Bài nộp', nm: 'renderClPane sub', dl: 'db sub/*, ans/*', chu: 'K', muc: 'P2', p: [S('clsTabs', /Bài nộp/), M(/Nhận xét gửi học sinh|AI gợi ý ý chính/)]},

/* ---------------- LỚP III · TRẢI NGHIỆM AI ---------------- */
{ma: 'A-L3-01', nhom: 'Lớp III', ten: '7 con đường cảm thụ tự chọn theo nội dung, neo chip ✦ đúng đoạn', mo: 'plan(): chọn con đường hợp bài, chip ✦ trong trang', nm: 'PATHS L47, plan L174', dl: 'gói conDuong/chonDuong', p: [V('chip ✦', v => v.chips > 0 || Object.keys(v.ovItems).some(k => /chip/.test(k))), S('tabs', /Bước vào thế giới/)]},
{ma: 'A-L3-02', nhom: 'Lớp III', ten: 'GV bật/tắt, bỏ, thêm con đường; cấu hình theo lớp', mo: 'Công tắc "hiện cho HS", ✕ Bỏ, ＋ Thêm; thanh "Cấu hình bài này cho [lớp]"', nm: 'side() L639–643, saveCfg L687', dl: 'db cfg/<bài>[@lớp]', chu: 'K', muc: 'P2', p: [S('pathGV', /＋/), S('pathGV', /Bỏ con đường/), M(/Cấu hình bài này cho/)]},
{ma: 'A-L3-03', nhom: 'Lớp III', ten: '✨ AI chọn con đường cảm thụ cho bài (GV)', mo: 'AI đọc cả bài, chọn và neo con đường, thay lựa chọn hiện tại', nm: 'aiPlan L757', dl: '—', chu: 'K', muc: 'P2', p: [S('pathGV', /AI chọn con đường/)]},
{ma: 'A-L3-04', nhom: 'Lớp III', ten: 'Con đường 1 · Bước vào thế giới (AI dựng bối cảnh + tư liệu GV, chế độ không AI)', mo: 'Dialog: tư liệu dẫn nhập của GV (ảnh/video), AI không kể trước cốt truyện', nm: 'openPath L905, worldHTML L830', dl: 'cfg.world', chu: 'K', muc: 'P2', p: [V('mở được con đường', v => v.pathOpen), M(/Tư liệu dẫn nhập/)]},
{ma: 'A-L3-05', nhom: 'Lớp III', ten: 'Con đường 2 · Nhân vật (AI nhập vai, có nhãn mô phỏng)', mo: 'Chọn nhân vật, trò chuyện trong phạm vi văn bản', nm: 'openChar L934', dl: '—', p: [M(/Chọn nhân vật/)]},
{ma: 'A-L3-06', nhom: 'Lớp III', ten: 'Con đường 3 · Không khí (nghe đoạn gốc + AI chỉ âm thanh, ánh sáng, nhịp)', mo: 'Nghe đoạn gốc rồi trò chuyện', nm: 'openPath atmo', dl: '—', p: [M(/Nghe đoạn gốc|Nghe hai cách đọc/)]},
{ma: 'A-L3-07', nhom: 'Lớp III', ten: 'Con đường 4 · Thưởng thức ngôn ngữ với thẻ "Lời hay, ý đẹp" (114 mục, 17 bài)', mo: 'Thẻ câu trích + biện pháp + cái hay + câu hỏi gợi (mở sau khi HS nghĩ); chọn câu/khổ để khám phá', nm: 'openLangP L954, langPicks/lxCard L1518–1540', dl: 'langx.json {bài: [{q, pg, d[vi,uz], w[vi,uz], a[vi,uz]}]}', chu: 'C', muc: 'P1', p: [D('≥ 100 mục lời hay', d => d.langx >= 100), S('langDlg', /Câu\/khổ thơ để khám phá|Khám phá/), M(/lời hay, ý đẹp|Lời hay, ý đẹp/)]},
{ma: 'A-L3-08', nhom: 'Lớp III', ten: 'Con đường 5 · Tưởng tượng vượt văn bản (nhãn tưởng tượng)', mo: '"Trang bị mất", AI gợi ý, tách bạch', nm: 'openPath beyond', dl: '—', p: [M(/Tưởng tượng — không có trong nguyên tác|Tưởng tượng – không có/)]},
{ma: 'A-L3-09', nhom: 'Lớp III', ten: 'Con đường 6 · Suy ngẫm và chia sẻ', mo: 'AI như bạn đọc, chỉ hỏi thêm', nm: 'openPath reflect', dl: '—', p: [SA(/Suy ngẫm và chia sẻ/)]},
{ma: 'A-L3-10', nhom: 'Lớp III', ten: 'Con đường 7 · Kết nối bản thân', mo: 'AI giúp HS tự tìm mối nối', nm: 'openPath personal', dl: '—', p: [SA(/Kết nối bản thân/)]},
{ma: 'A-L3-11', nhom: 'Lớp III', ten: 'Viết và nhận phản hồi theo tiêu chí (không viết hộ)', mo: 'Chọn câu hỏi của sách, viết, AI nhận xét theo tiêu chí', nm: 'openWrite L979', dl: '—', p: [M(/Viết và nhận phản hồi/)]},
{ma: 'A-L3-12', nhom: 'Lớp III', ten: 'Đọc chính tả 🎤 vào ô viết', mo: 'dictation start/stop/onFinal', nm: 'micBtn/#dB click L780–790', dl: 'năng lực dictation', p: [S('pathDlg', /🎤/)]},
{ma: 'A-L3-13', nhom: 'Lớp III', ten: 'Ba nguyên tắc chèn vào mọi lời gọi AI + nhãn AI', mo: 'GUARD: nguyên tác là trung tâm, cảm nhận của HS, sáng tạo tách bạch', nm: 'GUARD L710', dl: '—', p: [M(/Non-negotiable principles|nguyenTac|Feelings belong to the student/)]},
{ma: 'A-L3-14', nhom: 'Lớp III', ten: 'Lưu vào nhật ký + đánh dấu con đường đã làm', mo: 'Lưu, ✓ trên thẻ con đường', nm: 'saveJr/markDone L792–793', dl: '—', p: [S('pathDlg', /Lưu vào nhật ký/)]},
{ma: 'A-L3-15', nhom: 'Lớp III', ten: 'AI hoạt động trong con đường (gọi sample, stream)', mo: 'Có lời gọi AI khi mở/gửi', nm: 'ask L729', dl: 'năng lực sample', p: [V('có gọi AI', v => v.pathAI > 0)]},

/* ---------------- TRỢ GIÚP ---------------- */
{ma: 'A-H-01', nhom: 'Trợ giúp', ten: 'Nút ❓ trợ giúp theo vai, hướng dẫn từng bước có tô chỗ bấm, hỏi AI', mo: 'help.js dùng chung', nm: 'help.js; HELP.init L2567', dl: 'helpdata', p: [V('có nút ❓', v => v.helpBtn > 0), S('help', /Chỉ cho tôi/)]},
{ma: 'A-H-02', nhom: 'Trợ giúp', ten: 'Đủ bài trợ giúp cho mọi tính năng (mẫu 33: 13 HS, 16 GV, 4 sự cố)', mo: 'Mỗi tính năng mới phải có bài hướng dẫn', nm: 'helpdata.js', dl: 'helpdata.js của gói', chu: 'C', muc: 'P1', p: [V('≥ 30 bài', v => v.helpArts >= 30), V('≥ 13 bài HS', v => (v.helpRoles || {}).hs >= 13), V('≥ 15 bài GV', v => (v.helpRoles || {}).gv >= 15)]},
{ma: 'A-H-03', nhom: 'Trợ giúp', ten: 'Liên kết tài liệu hướng dẫn HS / GV (artifact riêng)', mo: 'guides: {hs, gv}', nm: 'HELP.init guides L2572', dl: 'URL tài liệu hướng dẫn', chu: 'C', muc: 'P2', p: [{k: 'M|D', d: 'guides.hs https (mã viết tay ở mẫu, hoặc helpdata.json nạp lúc chạy ở VH11)', f: (R, Dd, B) => /guides:\s*\{\s*hs:\s*'https/.test(B) || /^https:/.test((Dd.guides || {}).hs || '')}]},

/* ---------------- GV trong Giáo trình số ---------------- */
{ma: 'A-G-01', nhom: 'GV', ten: 'GV thấy tab Gửi GV như HS + lối tắt mở Lớp học số', mo: '"Bạn đang là giáo viên… Mở Lớp học số"', nm: 'sendHTML L1335', dl: '—', chu: 'K', muc: 'P2', p: [M(/Bạn đang là <b>giáo viên<\/b>|Bạn đang là giáo viên/)]},
{ma: 'A-G-02', nhom: 'GV', ten: 'Giá sách: GV thêm tư liệu, gắn link đã kiểm tra, ghi chú theo lớp', mo: 'shAddDlg/shLinkDlg/shNoteDlg, cfg/shelf[@lớp]', nm: 'L2871–2929', dl: 'db cfg/shelf', chu: 'K', muc: 'P2', p: [M(/Thêm tư liệu đọc \/ xem thêm|Link đã kiểm tra/)]},
{ma: 'A-G-03', nhom: 'GV', ten: 'Dự án & nhóm: GV điều phối (số nhóm, vai, tiêu chí, nhận xét, AI gợi ý nhận xét)', mo: 'Bảng điều phối nhóm (giáo viên)', nm: 'grHTML/gxAI/saveGx L2932–2983', dl: 'db cfg/gx_*', chu: 'K', muc: 'P1', p: [M(/Bảng điều phối nhóm|Lưu điều phối/)]},
{ma: 'A-G-04', nhom: 'GV', ten: 'GV xem tất cả bảng nhóm của lớp trong hoạt động', mo: 'Ở hoạt động nhóm, GV xem mọi nhóm', nm: 'hydrateGrp L1231', dl: 'db cfg/grp_*', chu: 'K', muc: 'P2', p: [M(/Bảng điều phối nhóm|grpNote|Bảng chung của nhóm/)]},

/* ---------------- VĂN HỌC 11 HƠN (phải giữ) ---------------- */
{ma: 'V-01', nhom: 'Lớp I', ten: '[VH11] Thuật ngữ gạch chân lấy từ chú thích của sách (nguồn là sách, không phải AI)', mo: 'glossary.json 199 mục; lớp "Thuật ngữ"', nm: '—', dl: 'glossary.json', giu: true, p: [D('≥ 150 thuật ngữ từ sách', d => d.glossary >= 150), S('unit', /Thuật ngữ/)]},
{ma: 'V-02', nhom: 'Lớp I', ten: '[VH11] Thẻ ôn có lịch lặp lại 1→3→7→16→35 ngày', mo: 'Tab Thẻ ôn: mỗi chỗ tô màu thành thẻ, mặt sau là ghi chú', nm: '—', dl: '—', giu: true, p: [S('tabs', /Thẻ ôn/), M(/\[1, 3, 7, 16, 35\]/)]},
{ma: 'V-03', nhom: 'Lớp I', ten: '[VH11] Đối chiếu nguồn chữ ↔ ảnh trang (Kiểm định)', mo: 'Phụ lục: số trang đã soát, trang lệch', nm: '—', dl: 'doi-chieu.json', giu: true, p: [S('apx', /Đối chiếu nguồn/), D('có dữ liệu đối chiếu', d => d.doiChieu > 0)]},
{ma: 'V-04', nhom: 'Lớp III', ten: '[VH11] Cổng "đã đọc đoạn gốc" trước khi trò chuyện với nhân vật AI', mo: 'Nguyên tắc 1 kiểm được', nm: '—', dl: '—', giu: true, p: [M(/Em đã đọc đoạn gốc/)]},
{ma: 'V-05', nhom: 'Lớp I', ten: '[VH11] Văn bản đọc lại song song trang gốc (chuyển từng trang)', mo: 'Mẫu bản hiện hành chỉ hiện Trang gốc; VH11 có cả Văn bản (chọn chữ, đọc trên điện thoại dễ hơn)', nm: '—', dl: 'book.json', giu: true, p: [V('chế độ văn bản hiện chữ', v => v.blocks > 20)]},
{ma: 'V-06', nhom: 'Lớp I', ten: '[VH11] Mở con đường ✦ Trải nghiệm ngay từ đoạn chọn', mo: 'Nút ✦ Trải nghiệm trong thanh chọn chữ', nm: '—', dl: '—', giu: true, p: [S('pop', /✦ Trải nghiệm/)]},
{ma: 'V-07', nhom: 'Nền', ten: '[VH11] Khung chung: cuốn mới chỉ cần dữ liệu + gói (không viết mã riêng)', mo: 'Một trang gộp ~200 KB; dữ liệu tách JSON', nm: '—', dl: '—', giu: true, tay: {mau: 0, vh: 1, ly: 'kiến trúc khung/ + goi/ (README)'}},
{ma: 'V-08', nhom: 'Lớp I', ten: '[VH11] Gửi một mục nhật ký cho GV', mo: 'Nút 📤 cạnh mục nhật ký', nm: '—', dl: '—', giu: true, p: [M(/data-sendjr/)]}
];

/* ================= chấm ================= */
function cham(R, Dd, B, f, app) {
  if (f.tay) return null;
  if (app === 'mau' && f.mauTay) return {s: f.mauTay.s, ok: f.p.map(() => true), tay: f.mauTay.ly};
  const ok = f.p.map(x => { try { return !!x.f(R, Dd, B); } catch (e) { return false; } });
  if (f.err) { const e = (R.errs || []).filter(x => !/HỘP THOẠI/.test(x)); return {s: e.length ? 0 : 1, ok: [!e.length], n: e.length}; }
  return {s: ok.filter(Boolean).length / ok.length, ok};
}
function danhGia(f, m, v) {
  if (f.tay) { m = f.tay.mau; v = f.tay.vh; }
  else { m = m.s; v = v.s; }
  if (f.loi) return v >= 0.999 ? 'Ngang' : 'Kém';
  if (m === 0 && v > 0) return 'Hơn';
  if (m === 0 && v === 0) return f.giu ? 'Mất' : 'Ngang';
  if (v >= m - 1e-9) return f.giu ? 'Hơn' : 'Ngang';
  if (v === 0) return 'Thiếu';
  return 'Kém';
}
const LOAI_TRU = [];   // mục người dùng loại trừ (giọng đọc tiếng Uzbek) không nằm trong danh mục nên không cần liệt kê ở đây

async function main() {
  let Rm, Rv;
  const fm = path.join(ANH, 'mau.json'), fv = path.join(ANH, 'vh.json');
  const {thuThap} = require('./thu-thap.js');
  if (has('--chi-tinh')) { Rm = rj(fm); Rv = rj(fv); }
  else {
    Rm = (has('--dung-lai-mau') && rj(fm)) || null;
    const jobs = [thuThap('vh', VH, {anh: ANH})]; if (!Rm) jobs.push(thuThap('mau', MAU, {anh: ANH}));
    const out = await Promise.all(jobs); Rv = out[0]; if (!Rm) Rm = out[1];
    fs.writeFileSync(fv, JSON.stringify(Rv, null, 1)); fs.writeFileSync(fm, JSON.stringify(Rm, null, 1));
  }
  const Dm = soLieuMau(MAU), Dv = soLieuVH(VH);
  const rows = [], tong = {Ngang: 0, 'Hơn': 0, 'Kém': 0, 'Thiếu': 0, 'Mất': 0}, muc = {P0: 0, P1: 0, P2: 0};
  for (const f of F) {
    const m = cham(Rm, Dm, bundle.mau, f, 'mau'), v = cham(Rv, Dv, bundle.vh, f, 'vh');
    const tt = danhGia(f, m, v); tong[tt]++;
    const gap = tt === 'Kém' || tt === 'Thiếu' || tt === 'Mất';
    const P = gap ? (f.muc || 'P2') : ''; if (P) muc[P]++;
    const ct = x => x ? x.ok.map((o, i) => (o ? '✓' : '✗') + (f.p[i] ? f.p[i].d : '')).join('; ') : '';
    rows.push({ma: f.ma, nhom: f.nhom, ten: f.ten, mo: f.mo, nm: f.nm, dl: f.dl, tt, muc: P, chu: gap ? (f.chu || 'K') : '',
      diem: f.tay ? `tay: mẫu ${f.tay.mau} · VH ${f.tay.vh} (${f.tay.ly})` : `mẫu ${Math.round(m.s * 100)}% · VH ${Math.round(v.s * 100)}%`, bc: f.tay ? '' : 'VH: ' + ct(v) + ' | mẫu: ' + ct(m)});
  }
  // CSV
  const q = s => '"' + String(s ?? '').replace(/"/g, '""') + '"';
  const csv = ['ma,nhom,ten,mo_ta,noi_trong_ma_mau,du_lieu_can,trang_thai,muc,chu,diem,bang_chung'].concat(rows.map(r => [r.ma, r.nhom, r.ten, r.mo, r.nm, r.dl, r.tt, r.muc, r.chu, r.diem, r.bc].map(q).join(','))).join('\n');
  fs.writeFileSync(path.join(__dirname, 'danh-muc.csv'), '\ufeff' + csv + '\n');
  fs.writeFileSync(path.join(ANH, 'ket-qua.json'), JSON.stringify({ngay: new Date().toISOString(), tong, muc, soLieu: {mau: Dm, vh: Dv}, rows, loi: {mau: Rm.errs, vh: Rv.errs}, thieuBlob: Rm.missBlob}, null, 1));
  // in
  const pad = (s, n) => (String(s) + ' '.repeat(n)).slice(0, n);
  for (const nh of ['Nền', 'Lớp I', 'Lớp II', 'Lớp III', 'Trợ giúp', 'GV']) {
    console.log(`\n== ${nh}`);
    for (const r of rows.filter(r => r.nhom === nh)) console.log(`${pad(r.ma, 8)} ${pad(r.tt, 6)} ${pad(r.muc, 3)} ${pad(r.chu, 3)} ${pad(r.ten, 70)} ${r.diem}`);
  }
  const chan = rows.filter(r => r.muc === 'P0' || r.muc === 'P1' || ((r.tt === 'Thiếu' || r.tt === 'Mất') && !LOAI_TRU.includes(r.ma)));
  const dat = !chan.length;
  console.log(`\nTỔNG ${rows.length} mục · Ngang ${tong.Ngang} · Hơn ${tong['Hơn']} · Kém ${tong['Kém']} · Thiếu ${tong['Thiếu']}${tong['Mất'] ? ' · MẤT (VH11 từng hơn, nay mất) ' + tong['Mất'] : ''}`);
  console.log(`Mức: P0 ${muc.P0} · P1 ${muc.P1} · P2 ${muc.P2}`);
  console.log(`Lỗi trang — mẫu: ${Rm.errs.length}, VH11: ${Rv.errs.length}${Rv.errs.length ? '\n  ' + Rv.errs.slice(0, 6).join('\n  ') : ''}`);
  console.log(`Tài sản /_blob của mẫu không có cục bộ (không tính lỗi): ${Rm.missBlob}`);
  console.log(dat ? '\nKẾT LUẬN: ĐẠT (0 P0, 0 P1, không mục Thiếu ngoài loại trừ)' : `\nKẾT LUẬN: CHƯA ĐẠT — còn ${chan.length} mục chặn: ${chan.map(r => r.ma).join(', ')}`);
  process.exitCode = dat ? 0 : 1;
}
main().catch(e => { console.error(e); process.exitCode = 2; });
