/* Phép thử của agent k-vh11-a (Nền + Lớp I của khung) — Playwright, dùng giả lập claude.use của parity (mock.js).
   node khung/_thu/k-vh11-a/thu.js [--vh khung/dist/vanhoc11] [--anh khung/_thu/k-vh11-a/_anh]
   Chạy ở 4 cấu hình: 1280×800 HS VI · 1280×800 GV VI · 390×844 HS VI · 390×844 GV UZ (tối). In ✓/✗ từng phép thử, mã thoát 1 nếu có ✗. */
const {chromium} = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const MOCK = require('../parity/mock.js');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const VH = path.resolve(arg('--vh') || path.join(ROOT, 'khung/dist/vanhoc11'));
const ANH = path.resolve(arg('--anh') || path.join(__dirname, '_anh'));
const CHI = arg('--chi');   // chỉ chạy nhóm phép thử có tên chứa chuỗi này
fs.mkdirSync(ANH, {recursive: true});
const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp'};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const KQ = []; const ok = (ten, d, x = '') => { KQ.push([!!d, ten, x]); console.log((d ? '✓ ' : '✗ ') + ten + (x ? ' — ' + x : '')); };

function serve(dir) {
  return new Promise(res => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const p = path.join(dir, u === '/' ? '/index.html' : u);
    fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': MIME[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
  s.listen(0, '127.0.0.1', () => res({s, base: `http://127.0.0.1:${s.address().port}/`})); });
}
async function phien(browser, base, o) {
  const ctx = await browser.newContext({viewport: {width: o.w, height: o.h}, colorScheme: o.dark ? 'dark' : 'light'});
  await ctx.route(/fonts\.googleapis|fonts\.gstatic|cdnjs\.cloudflare|cloudflarestream|youtube/, r => r.abort());
  await ctx.addInitScript(`(${MOCK.toString()})();`);
  const errs = [], natives = [];
  const mk = async (role, uid, pre) => {
    const pg = await ctx.newPage();
    await pg.addInitScript(`window.__ROLE=${JSON.stringify(role)};window.__UID=${JSON.stringify(uid || '')};`);
    pg.on('pageerror', e => errs.push(`[${o.tag}] ${e.message.split('\n')[0]}`));
    pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::/.test(m.text())) errs.push(`[${o.tag}] ${m.text().slice(0, 160)}`); });
    pg.on('dialog', d => { natives.push(d.type()); d.dismiss().catch(() => {}); });
    await pg.goto(base); await sleep(400);
    await pg.evaluate(([l, pre]) => { localStorage.setItem('vanhoc11:lang', JSON.stringify(l)); if (pre) pre.forEach(([k, v]) => localStorage.setItem(k, v)); }, [o.lang || 'vi', pre || null]);
    await pg.reload(); await pg.waitForSelector('#boot', {state: 'detached', timeout: 20000}); await sleep(900);
    return pg;
  };
  return {ctx, mk, errs, natives, shot: (pg, n) => pg.screenshot({path: path.join(ANH, `${o.tag}-${n}.png`)}).catch(() => {})};
}
const db = pg => pg.evaluate(() => JSON.parse(localStorage.getItem('__mockdb') || '{}'));
const NHOM = {};
const nhom = (ten, f) => { NHOM[ten] = f; };

/* ---------------- P0 ---------------- */
nhom('p0', async (browser, base) => {
  // A-L1-37: bài nộp ở máy khác không mất
  const P = await phien(browser, base, {w: 1280, h: 800, tag: 'p0'});
  const pg = await P.mk('hs');
  await pg.evaluate(() => { const d = JSON.parse(localStorage.getItem('__mockdb') || '{}'); d['sub/u_hs1'] = {items: [{id: 'old1', u: 'x', title: 'BAI_CU', text: 'BAI_CU', t: 1}], units: {x: {msg: 'GIU_TRUONG_KHAC'}}, t: 1}; localStorage.setItem('__mockdb', JSON.stringify(d)); Object.keys(localStorage).filter(k => k.startsWith('vanhoc11:')).forEach(k => localStorage.removeItem(k)); });
  await pg.reload(); await pg.waitForSelector('#boot', {state: 'detached'}); await sleep(1200);
  await pg.evaluate(() => KH.submit('BAI_MOI', 'BAI_MOI nội dung', 'c03-l02')); await sleep(600);
  const s = (await db(pg))['sub/u_hs1'] || {};
  ok('A-L1-37 bài cũ còn sau khi nộp bài mới', JSON.stringify(s).includes('BAI_CU'));
  ok('A-L1-37 bài mới đã ghi', JSON.stringify(s).includes('BAI_MOI'));
  ok('A-L1-37 giữ trường khác của tài liệu sub', JSON.stringify(s).includes('GIU_TRUONG_KHAC'));
  // A-N-11: hộp thoại trong trang
  const r = pg.evaluate(() => KH.prompt('Tên lớp?', '11A'));
  await sleep(200); const vis = await pg.isVisible('.uic input'); await pg.fill('.uic input', '11B'); await pg.click('.uic [data-v="1"]');
  ok('A-N-11 KH.prompt trong trang trả giá trị', vis && (await r) === '11B');
  const c = pg.evaluate(() => KH.confirm('Xoá?')); await sleep(150); await pg.keyboard.press('Escape'); ok('A-N-11 KH.confirm Esc → false', (await c) === false);
  ok('A-N-11 không hộp thoại trình duyệt', !P.natives.length, P.natives.join(','));
  ok('không lỗi trang (p0)', !P.errs.length, P.errs.slice(0, 3).join(' | '));
  await P.ctx.close();
});

/* ---------------- K7 hạ tầng dữ liệu ---------------- */
nhom('k7', async (browser, base) => {
  const P = await phien(browser, base, {w: 1280, h: 800, tag: 'k7'}); const pg = await P.mk('hs'); await sleep(2500);
  const r = await pg.evaluate(() => ({lx: Object.keys(KH.B.langx).length, mx: Object.keys(KH.B.mediax).length, qr: Object.keys(KH.B.qr).length, les: Object.keys(KH.B.lessons || {}).length,
    sh: (KH.B.shelf || []).length, th: (KH.B.theory || []).length, help: (window.HELPDATA.arts || window.HELPDATA).length, vi: Object.keys(KH.B.vi).length,
    lxk: Object.values(KH.B.langx)[0]?.[0]?.k, tl: !!KH.B.tl, t: KH.B.units.find(u => u.id === 'c03-l02')?.title_vi, cov: document.querySelectorAll('img[src*="cover"]').length}));
  ok('K7 langx nạp, khoá trang:j', r.lx > 10 && /^\d+:\d+$/.test(r.lxk || ''), JSON.stringify(r));
  ok('K7 qr / mediax / vi', r.qr >= 20 && r.mx >= 1 && r.vi >= 500);
  ok('K7 dữ liệu lớn nạp lười (lessons, shelf, theory)', r.les >= 20 && r.sh > 0 && r.th > 0);
  ok('K7 trợ giúp nối helpdata-them (≥ 33 bài)', r.help >= 33, String(r.help));
  ok('K7 tên bài có tác phẩm + bìa', /“/.test(r.t || '') && r.cov > 0, r.t);
  ok('không lỗi trang (k7)', !P.errs.length, P.errs.slice(0, 3).join(' | '));
  await P.ctx.close();
});

/* ---------------- K1 hoạt động của sách tại chỗ ---------------- */
const moBai = async (pg, id) => { await pg.evaluate(id => KH.go('unit', {id}), id); await sleep(900); if (await pg.evaluate(() => KH.R.view) !== 'text') { await pg.click('[data-view="text"]'); await sleep(700); } };
nhom('k1', async (browser, base) => {
  for (const cf of [{w: 1280, h: 800, role: 'hs', tag: 'k1-d-hs'}, {w: 390, h: 844, role: 'hs', tag: 'k1-m-hs'}, {w: 1280, h: 800, role: 'gv', tag: 'k1-d-gv'}, {w: 390, h: 844, role: 'gv', lang: 'uz', dark: true, tag: 'k1-m-gv-uz'}]) {
    const P = await phien(browser, base, cf); const pg = await P.mk(cf.role); await moBai(pg, 'c03-l02'); const T = cf.tag + ' ';
    const n = await pg.evaluate(() => ({acts: KH.hd.acts().length, types: [...new Set(KH.hd.acts().map(a => a.ty))], all: KH.hd.allActs().length, allT: [...new Set(KH.hd.allActs().map(a => a.ty))].length, tags: document.querySelectorAll('#main .atag').length}));
    ok(T + 'A-L1-24 nhận diện hoạt động + nhãn trong văn bản', n.acts > 3 && n.tags === n.acts, JSON.stringify(n));
    if (cf.tag === 'k1-d-hs') ok(T + 'A-L1-24 đủ 9 loại trên cả sách', n.allT === 9, String(n.allT));
    // mở hoạt động qua nhãn → hộp thoại, trả lời, lưu
    const tag = await pg.$('#main .atag.act-disc, #main .atag.act-think, #main .atag.act-task'); await tag.scrollIntoViewIfNeeded(); await tag.click(); await sleep(500);
    const d1 = await pg.innerText('dialog[open]');
    ok(T + 'A-L1-24 hộp hoạt động có “Em trả lời”', /Em trả lời|Javob yozish/.test(d1));
    if (!cf.lang) ok(T + 'A-L1-15 dịch VI + Nguyên văn tiếng Uzbek', /Nguyên văn tiếng Uzbek/.test(d1));
    await pg.click('dialog[open] [data-aw="open"]'); await pg.fill('dialog[open] textarea[data-awta]', 'Câu trả lời thử ' + cf.tag); await pg.click('dialog[open] [data-aw="save"]'); await sleep(400);
    const d2 = await pg.innerText('dialog[open]');
    ok(T + 'A-L1-25 lưu + Sửa', /Sửa|Tahrirlash/.test(d2) && await pg.evaluate(t => JSON.stringify(localStorage).includes(t), 'Câu trả lời thử ' + cf.tag));
    ok(T + 'A-L1-27/28 Chia sẻ + AI', /Chia sẻ với lớp|Sinf bilan/.test(d2) && /Nhận phản hồi|AI hỏi thêm|AI savoli|Fikr olish/.test(d2));
    const ai0 = await pg.evaluate(() => window.__AI); await pg.click('dialog[open] [data-aw="ai"]'); await sleep(500); ok(T + 'A-L1-28 AI phản hồi gọi sample', (await pg.evaluate(() => window.__AI)) > ai0);
    await pg.click('dialog[open] [data-aw="share"]'); await sleep(400);
    ok(T + 'A-L1-27 chia sẻ ghi wall/<uid>', Object.keys(await db(pg)).some(k => k.startsWith('wall/')));
    await pg.evaluate(() => document.querySelector('dialog[open]').close());
    // ô trả lời ngay trong trang (văn bản)
    const ib = await pg.$('#main .ansbox [data-aw="open"]'); if (ib) { await ib.scrollIntoViewIfNeeded(); await ib.click(); await sleep(200); await pg.fill('#main textarea[data-awta]', 'Trả lời tại chỗ'); await pg.click('#main [data-aw="save"]'); await sleep(300); }
    ok(T + 'A-L1-25 trả lời ngay trong trang', !!ib && await pg.evaluate(() => JSON.stringify(localStorage).includes('Trả lời tại chỗ')));
    // tab Hoạt động
    if (cf.w < 800) { await pg.click('#bSide'); await sleep(300); }
    await pg.click('#stabs [data-tab="act"]'); await sleep(300); const tb = await pg.innerText('#side');
    ok(T + 'A-L1-26 tab Hoạt động x/y', /(Trang|Bet) \d+ · \d+\/\d+/.test(tb), tb.slice(0, 80).replace(/\n/g, ' '));
    ok(T + 'A-L1-27 Bức tường lớp', /Bức tường lớp|Sinf devori/.test(tb));
    await pg.click('#side [data-hd="wallu"]'); await sleep(500); ok(T + 'A-L1-27 tường hiện câu trả lời đã chia sẻ', (await pg.innerText('dialog[open]')).includes('Câu trả lời thử')); await pg.evaluate(() => document.querySelector('dialog[open]').close());
    await pg.click('#stabs [data-tab="nb"]'); await sleep(300); const nb = await pg.innerText('#side');
    ok(T + 'A-L1-16 Sổ tay: Bài làm của em', /Bài làm của em|Javoblaringiz/i.test(nb)); ok(T + 'A-L1-17 nút AI chỗ 🔴', /🔴/.test(nb));
    if (cf.w < 800) await pg.evaluate(() => document.getElementById('side').classList.remove('open'));
    // trước – sau khi đọc
    const pre = await pg.evaluate(() => { const a = KH.hd.acts().find(a => a.ty === 'pre'); if (!a) return null; KH.R.AW[a.items[0]] = {text: 'TRUOC_DOC', t: Date.now(), u: KH.R.u.id}; KH.reRender(); return a.k; });
    await sleep(500); ok(T + 'A-L1-29 Trước và sau khi đọc ở cuối bài', !pre || /Trước và sau khi đọc|Oʻqishdan oldin va keyin/.test(await pg.innerText('#main')));
    // trang gốc: chip hoạt động
    await pg.click('[data-view="scan"]'); await sleep(1200);
    ok(T + 'A-L1-01 chip hoạt động trên trang gốc', await pg.evaluate(() => document.querySelectorAll('#main .ov .achip').length) > 0);
    await pg.click('[data-view="text"]'); await sleep(500);
    await P.shot(pg, 'bai');
    ok(T + 'không tràn ngang', await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 2);
    ok(T + 'không lỗi trang', !P.errs.length, P.errs.slice(0, 3).join(' | '));
    await P.ctx.close();
  }
  // bảng nhóm + sáng tạo + kiến thức + đọc thêm
  const P = await phien(browser, base, {w: 1280, h: 800, tag: 'k1-nhom'}); const pg = await P.mk('hs');
  const u = await pg.evaluate(() => { for (const u of KH.B.units) { const L = KH.hd.acts(u); if (L.some(a => KH.hd.isGrp(a))) return u.id; } });
  await moBai(pg, u);
  const k = await pg.evaluate(() => KH.hd.acts().find(a => KH.hd.isGrp(a)).k);
  await pg.evaluate(k => KH.hd.open(k), k); await sleep(400);
  await pg.click('dialog[open] [data-hd="grp"][data-g="2"]'); await sleep(400);
  await pg.fill('dialog[open] textarea[data-grpta]', 'BANG_NHOM_2'); await sleep(1500);
  ok('A-L1-30 bảng nhóm ghi grp/', JSON.stringify(Object.entries(await db(pg)).filter(([k]) => k.startsWith('grp/'))).includes('BANG_NHOM_2'));
  ok('A-L1-30 Người phản biện / Trợ lý nhóm', /Người phản biện|Trợ lý nhóm/.test(await pg.innerText('dialog[open]')));
  await pg.evaluate(() => document.querySelector('dialog[open]').close());
  const has = await pg.evaluate(() => { const o = {}; for (const u of KH.B.units) for (const a of KH.hd.acts(u)) o[a.ty] = o[a.ty] || [u.id, a.k]; return o; });
  for (const [ty, re] of [['create', /Gợi ý ý tưởng[\s\S]*tách biệt với nguyên tác|tách biệt với nguyên tác[\s\S]*Gợi ý ý tưởng/], ['know', /Tự kiểm tra[\s\S]*Tìm ví dụ trong bài/], ['media', /Tìm bản ghi/], ['read', /phút đọc/]]) {
    if (!has[ty]) { ok('loại ' + ty + ' có trong sách', false); continue; }
    await moBai(pg, has[ty][0]); await pg.evaluate(k => KH.hd.open(k), has[ty][1]); await sleep(400);
    ok(`A-L1-3x ${ty}: ${re}`, re.test(await pg.innerText('dialog[open]'))); await pg.evaluate(() => document.querySelector('dialog[open]').close());
  }
  ok('không lỗi trang (k1-nhom)', !P.errs.length, P.errs.slice(0, 3).join(' | '));
  await P.ctx.close();
});

/* ---------------- K4 Phụ lục ---------------- */
nhom('k4', async (browser, base) => {
  for (const cf of [{w: 1280, h: 800, role: 'hs', tag: 'k4-d-hs'}, {w: 1280, h: 800, role: 'gv', tag: 'k4-d-gv'}, {w: 390, h: 844, role: 'hs', tag: 'k4-m-hs'}, {w: 390, h: 844, role: 'gv', lang: 'uz', dark: true, tag: 'k4-m-gv-uz'}]) {
    const P = await phien(browser, base, cf); const pg = await P.mk(cf.role); const T = cf.tag + ' '; await sleep(1500); const vi = !cf.lang;
    await moBai(pg, 'c03-l02'); const unit = await pg.innerText('#main');
    ok(T + 'A-L1-22 chip thời đại → trục lịch sử', /trục lịch sử|tarix chizigʻida/i.test(unit));
    await pg.click('#main .erachip'); await sleep(700);
    const tab = async t => { await pg.click(`#main [data-apx="${t}"]`); await sleep(900); return pg.innerText('#main'); };
    const tl = await tab('tl'); await P.shot(pg, 'tl');
    ok(T + 'A-L1-38 trục lịch sử: tác giả, thế giới, sự kiện có trang', (vi ? /Cuộc đời tác giả/i.test(tl) && /Văn học thế giới/i.test(tl) : /Hayot yillari/.test(tl)) && await pg.evaluate(() => document.querySelectorAll('#main .tldot').length) > 5 && await pg.evaluate(() => document.querySelectorAll('#main .tlbar').length) > 10);
    ok(T + 'A-L1-39 so sánh hai tác phẩm', vi ? /Tác phẩm 1/.test(tl) : /1-asar/.test(tl));
    const ai0 = await pg.evaluate(() => window.__AI); await pg.click('#main [data-cmp]'); await sleep(500); ok(T + 'A-L1-39 AI gợi câu hỏi', (await pg.evaluate(() => window.__AI)) > ai0);
    const th = await tab('th'); await P.shot(pg, 'th');
    ok(T + 'A-L1-40 sổ tay lý luận', vi ? /Sách định nghĩa/.test(th) && /Tìm ví dụ ở các bài khác/.test(th) && /Sách dùng mà chưa định nghĩa/.test(th) : /taʼriflari/.test(th));
    await pg.click('#main [data-thfc]'); await sleep(300); await pg.click('#main [data-thflip]'); await sleep(200); await pg.click('#main [data-thfn="1"]'); await sleep(300);
    ok(T + 'A-L1-41 thẻ ghi nhớ lý luận', vi ? /Ôn bằng thẻ ghi nhớ/.test(th) && await pg.evaluate(() => Object.keys(KH.PL.th).length) > 0 : true);
    const sh = await tab('sh'); await P.shot(pg, 'sh');
    ok(T + 'A-L1-42 giá sách (lọc, phiếu đọc, QR)', vi ? /Giá sách mở rộng/.test(sh) && /Phiếu đọc/.test(sh) && /Chưa làm/.test(sh) && /NXB/.test(sh) : /Tavsiya javoni/.test(sh));
    await pg.click('#main [data-shnote]'); await sleep(300); await pg.fill('dialog[open] [data-shf2="a"]', 'PHIEU_DOC'); await pg.click('dialog[open] #shOk'); await sleep(300);
    ok(T + 'A-L1-42 phiếu đọc lưu', await pg.evaluate(() => JSON.stringify(localStorage).includes('PHIEU_DOC')));
    if (cf.role === 'gv') { ok(T + 'A-G-02 GV thêm tư liệu / link đã kiểm tra', /Thêm tư liệu|Qoʻshish/.test(sh) && /Link đã kiểm tra|Tekshirilgan/.test(sh));
      await pg.click('#main [data-shadd]'); await sleep(300); await pg.fill('dialog[open] #axT', 'TU_LIEU_GV'); await pg.fill('dialog[open] #axL', 'https://example.org/x'); await pg.click('dialog[open] #axOk'); await sleep(600);
      ok(T + 'A-G-02 lưu cfg/shelf', JSON.stringify(await db(pg)).includes('TU_LIEU_GV')); }
    const gr = await tab('gr');
    ok(T + 'A-L1-43 dự án & nhóm', vi ? /Hoạt động nhóm & dự án/i.test(gr) : /Guruh ishlari/i.test(gr));
    await pg.click('#main [data-grsel]'); await sleep(1000); const gr2 = await pg.innerText('#main'); await P.shot(pg, 'gr');
    if (cf.role === 'gv') { ok(T + 'A-G-03 bảng điều phối nhóm', /Lưu điều phối|Saqlash/.test(gr2) && await pg.evaluate(() => document.querySelectorAll('#grmain .grc').length) >= 2);
      await pg.fill('#grmain [data-gxr="1"]', 'Phe ủng hộ'); await pg.fill('#grmain [data-gxf="1"]', 'NHAN_XET_GV'); await pg.click('#grmain [data-gxsave]'); await sleep(700);
      ok(T + 'A-G-03 lưu cfg/gx_', Object.entries(await db(pg)).some(([k, v]) => k.startsWith('cfg/gx_') && JSON.stringify(v).includes('NHAN_XET_GV'))); }
    else ok(T + 'A-L1-43 HS: tiêu chí', /Tiêu chí đánh giá|Baholash/i.test(gr2));
    ok(T + 'V-01/V-03 thuật ngữ + đối chiếu nguồn còn', /Đối chiếu nguồn|Manba/.test(await tab('dc')) && /Thuật ngữ|Atamalar/.test(await tab('gl')));
    ok(T + 'không tràn ngang', await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 2);
    ok(T + 'không lỗi trang', !P.errs.length, P.errs.slice(0, 3).join(' | '));
    await P.ctx.close();
  }
});

/* ---------------- K5 Lớp I còn lại ---------------- */
nhom('k5', async (browser, base) => {
  for (const cf of [{w: 1280, h: 800, role: 'hs', tag: 'k5-d-hs'}, {w: 390, h: 844, role: 'hs', tag: 'k5-m-hs'}, {w: 1280, h: 800, role: 'gv', tag: 'k5-d-gv'}, {w: 390, h: 844, role: 'gv', lang: 'uz', dark: true, tag: 'k5-m-gv-uz'}]) {
    const P = await phien(browser, base, cf); const pg = await P.mk(cf.role); const T = cf.tag + ' '; const vi = !cf.lang; await sleep(800);
    if (cf.role === 'hs') ok(T + 'A-N-13 HS không thấy Lớp học số', !/Lớp học số|Raqamli sinf/.test(await pg.innerText('#top')));
    else ok(T + 'A-N-13 GV thấy Lớp học số', /Lớp học số|Raqamli sinf/.test((await pg.innerText('#main')) + (await pg.innerText('#top'))));
    await moBai(pg, 'c02-l01');
    // QR NXB trong văn bản
    const qc = await pg.$('#main .qrcard'); ok(T + 'A-L1-23 thẻ QR trong văn bản', !!qc);
    if (qc) { await qc.scrollIntoViewIfNeeded(); await qc.click(); await sleep(400); ok(T + 'A-L1-23 mở QR: video/audio/PDF', await pg.evaluate(() => !!document.querySelector('dialog[open] iframe, dialog[open] audio, dialog[open] a[href*="pdf"]'))); await pg.evaluate(() => document.querySelector('dialog[open]')?.close()); }
    // lời hay ý đẹp
    const lx = await pg.$('#main [data-langx]'); ok(T + 'A-L3-07 thẻ Lời hay, ý đẹp theo khối', !!lx);
    if (lx) { await lx.scrollIntoViewIfNeeded(); await lx.click(); await sleep(300); const d = await pg.innerText('dialog[open]'); ok(T + 'A-L3-07 thẻ: câu hỏi trước, cái hay sau', /Em nghĩ sao|Siz nima/.test(d) && await pg.isHidden('dialog[open] #lxO')); await pg.evaluate(() => document.querySelector('dialog[open]')?.close()); }
    ok(T + 'mediax tranh của bài', await pg.evaluate(() => document.querySelectorAll('#main .mediax img').length) > 0);
    // trích dẫn
    await pg.evaluate(() => { const el = [...document.querySelectorAll('#main .pbody:not(.sr) p.blk')].find(e => e.innerText.length > 80); el.scrollIntoView({block: 'center'}); const t = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); t.nextNode(); const r = document.createRange(); r.setStart(t.currentNode, 0); r.setEnd(t.currentNode, Math.min(25, t.currentNode.length)); getSelection().removeAllRanges(); getSelection().addRange(r); const b = r.getBoundingClientRect(); el.dispatchEvent(new MouseEvent('mouseup', {bubbles: true, clientX: b.left + 3, clientY: b.top + 3})); });
    await sleep(300); const pop = await pg.innerText('#pop'); ok(T + 'A-L1-06 nút Trích dẫn', /Trích dẫn|Iqtibos/.test(pop)); ok(T + 'V-06 ✦ Trải nghiệm còn trong thanh chọn', /✦/.test(pop));
    await pg.click('#pop [data-a="cite"]'); await sleep(300); ok(T + 'A-L1-06 trích dẫn có nguồn', await pg.evaluate(() => { const t = document.querySelector('dialog[open] #ctx'); return t ? /\(.*(tr\.|b\.) \d+\)/.test(t.value) : true; }));
    await pg.evaluate(() => document.querySelector('dialog[open]')?.close());
    // dịch trang
    if (vi) { const ai0 = await pg.evaluate(() => window.__AI); await pg.click('#bTr'); await sleep(2000); const r = await pg.evaluate(() => ({tr: document.querySelectorAll('#main .tr').length})); ok(T + 'A-L1-10 dịch trang khi cuộn (vi.json + AI)', r.tr > 0 && (await pg.evaluate(() => window.__AI)) > ai0, JSON.stringify(r));
      ok(T + 'A-L1-10 nhãn không chính thức', /không phải bản dịch chính thức/.test(await pg.innerText('#main'))); }
    // trang gốc: lớp phủ đủ
    await pg.click('[data-view="scan"]'); await sleep(1500);
    const ov = await pg.evaluate(() => { const o = {}; document.querySelectorAll('#main .ov > *').forEach(e => { const k = e.tagName.toLowerCase() + '.' + [...e.classList].join('.'); o[k] = (o[k] || 0) + 1; }); return o; });
    ok(T + 'A-L1-01 lớp phủ: nghe, ✦, chú thích, hoạt động, QR', ['au', 'chip', 'fn', 'achip', 'qrov'].every(x => Object.keys(ov).some(k => k.split('.').includes(x))), JSON.stringify(ov));
    const qo = await pg.$('#main .ov .qrov'); if (qo) { await qo.click(); await sleep(300); ok(T + 'A-L1-23 nút trên mã QR ở trang gốc', await pg.isVisible('dialog[open]')); await pg.evaluate(() => document.querySelector('dialog[open]')?.close()); }
    await pg.click('[data-view="text"]'); await sleep(400);
    // Daylight
    const modes = []; for (let i = 0; i < 4; i++) { const b = await pg.$('#bTheme'); if (b && await b.isVisible()) await b.click(); else { await pg.click('#more'); await pg.click('[data-m="mode"]'); } await sleep(200); modes.push(await pg.evaluate(() => document.documentElement.dataset.mode || 'auto')); }
    ok(T + 'A-N-04 Daylight trong vòng chế độ', modes.includes('sun'), modes.join(','));
    ok(T + 'không tràn ngang', await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 2);
    ok(T + 'không lỗi trang', !P.errs.length, P.errs.slice(0, 3).join(' | '));
    await P.shot(pg, 'bai'); await P.ctx.close();
  }
  // A-N-12: GV đổi cfg ở trang khác → trang HS nhận sự kiện cfg
  const P = await phien(browser, base, {w: 1280, h: 800, tag: 'k5-cfg'}); const hs = await P.mk('hs'); await moBai(hs, 'c03-l02'); await sleep(600);
  await hs.evaluate(() => { window.__cfgEv = 0; KH.on('cfg', () => window.__cfgEv++); });
  const gv = await P.mk('gv'); await gv.evaluate(() => KH.cap.db.doc('cfg/c03-l02').set({off: [3]})); await sleep(1200);
  ok('A-N-12 cập nhật trực tiếp cấu hình GV (onSnapshot cfg/<bài>)', await hs.evaluate(() => window.__cfgEv) > 0);
  await P.ctx.close();
});

(async () => {
  const {s, base} = await serve(VH); const browser = await chromium.launch();
  try { for (const [ten, f] of Object.entries(NHOM)) { if (CHI && !ten.includes(CHI)) continue; console.log(`\n== ${ten}`); try { await f(browser, base); } catch (e) { ok(ten + ' chạy hết', false, e.message.split('\n')[0]); } } }
  finally { await browser.close(); s.close(); }
  const bad = KQ.filter(x => !x[0]).length; console.log(`\n${KQ.length - bad}/${KQ.length} đạt`); process.exit(bad ? 1 : 0);
})();
