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

(async () => {
  const {s, base} = await serve(VH); const browser = await chromium.launch();
  try { for (const [ten, f] of Object.entries(NHOM)) { if (CHI && !ten.includes(CHI)) continue; console.log(`\n== ${ten}`); try { await f(browser, base); } catch (e) { ok(ten + ' chạy hết', false, e.message.split('\n')[0]); } } }
  finally { await browser.close(); s.close(); }
  const bad = KQ.filter(x => !x[0]).length; console.log(`\n${KQ.length - bad}/${KQ.length} đạt`); process.exit(bad ? 1 : 0);
})();
