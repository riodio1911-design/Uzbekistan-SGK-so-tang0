#!/usr/bin/env node
/* trich-js.js – đọc các file dữ liệu JS của bản mẫu (window.X = …) trong một vm cô lập và ghi ra JSON thô.
   node vanhoc11/_cong-cu/chuyen-mau/trich-js.js <thư-mục-mẫu> <thư-mục-ra>
   Ra: <ra>/_tho/{lessons,actvi,langx,helpdata,mediax,app-const,ke-sach}.json  (KHÔNG commit: thư mục ra phải nằm dưới vanhoc11/_tu-mau/)
   Kịch bản không nhúng nội dung nào của mẫu. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const [src, out] = process.argv.slice(2);
if (!src || !out) { console.error('cách dùng: trich-js.js <mau> <ra>'); process.exit(2); }
if (!path.resolve(out).includes(path.join('vanhoc11', '_tu-mau'))) { console.error('thư mục ra phải nằm dưới vanhoc11/_tu-mau/'); process.exit(2); }
const dir = path.join(out, '_tho'); fs.mkdirSync(dir, {recursive: true});
const ctx = {window: {}, console}; ctx.window.window = ctx.window; vm.createContext(ctx);
const run = f => { const p = path.join(src, f); if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, {filename: f, timeout: 5000}); };
['lessons.js', 'lessons2.js', 'actvi.js', 'langx.js', 'helpdata.js'].forEach(run);
const W = ctx.window, put = (n, o) => { fs.writeFileSync(path.join(dir, n), JSON.stringify(o)); return o; };
put('lessons.json', W.LESSONS || {});
put('actvi.json', W.ACTVI || {});
put('langx.json', W.LANGX || {});
// helpdata: mảng bài; giữ dạng dữ liệu (bỏ hàm nếu có)
put('helpdata.json', JSON.parse(JSON.stringify(W.HELPDATA || null)));
// MEDIAX (ảnh minh hoạ img/x) là hằng trong app.js: lấy đúng literal JSON của nó
const app = fs.existsSync(path.join(src, 'app.js')) ? fs.readFileSync(path.join(src, 'app.js'), 'utf8') : '';
const m = app.match(/const MEDIAX = (\{.*?\});\s*$/m);
put('mediax.json', m ? JSON.parse(m[1]) : {});

// ---- C4–C7: hằng số dữ liệu trong app.js mẫu (QR, trục lịch sử, lý luận, giá sách, tên bài, trợ giúp) ----
// Lấy literal của `const TÊN = …;` bằng cách thử biên dịch các đoạn kết thúc ở ";" (không cần trình phân tích JS).
function lit(name) {
  const re = new RegExp('^const ' + name + ' = ', 'm'), m = re.exec(app); if (!m) return undefined;
  const a = m.index + m[0].length; let i = a;
  while ((i = app.indexOf(';', i + 1)) > 0) {   // thử từng dấu ';' (literal có thể kèm chú thích cuối dòng)
    const src = app.slice(a, i);
    try { new vm.Script('(' + src + ')'); } catch (e) { continue; }
    return vm.runInContext('(' + src + ')', vm.createContext({}), {timeout: 2000});
  }
}
function fnSrc(head) {
  const a = app.indexOf(head); if (a < 0) return null; let i = a;
  while ((i = app.indexOf('\n}\n', i + 1)) > 0) { const s = app.slice(a, i + 2); try { new vm.Script(s); return s; } catch (e) {} }
  return null;
}
const C = {};
for (const n of ['QR_URL', 'QRMEDIA', 'QRCAP', 'QRS', 'TL', 'TL_EV', 'TL_SEG', 'TH_DEF', 'TH_USE', 'VI_TERM', 'VI_DEF', 'VI_UT', 'VI_SEC', 'VI_SH', 'VI_ACTT'])
  C[n] = lit(n) ?? null;
// TH_USE: giữ chuỗi regex (literal là chuỗi)
// guides của HELP.init (đường dẫn hướng dẫn hs/gv của mẫu)
const g = app.match(/guides:\s*(\{[^}]*\})/); C.HELP_GUIDES = g ? vm.runInContext('(' + g[1] + ')', vm.createContext({})) : null;
put('app-const.json', C);
// Giá sách: chạy computeActs của mẫu (RUB, bTxt, strip) trên book.json mẫu; mục media/read + mã QR gần (như shQR của mẫu, dùng geo.json)
const bookP = path.join(src, 'book.json'), geoP = path.join(src, 'geo.json');
if (fs.existsSync(bookP)) {
  const BOOK = JSON.parse(fs.readFileSync(bookP, 'utf8')), GEO = fs.existsSync(geoP) ? JSON.parse(fs.readFileSync(geoP, 'utf8')) : {};
  const code = [/^const strip = .*$/m.exec(app)?.[0], 'const RUB = ' + app.slice(app.indexOf('const RUB = ') + 12, app.indexOf('];', app.indexOf('const RUB = ')) + 2),
    /^const bTxt = .*$/m.exec(app)?.[0], fnSrc('function computeActs(u) {'), 'this.computeActs = computeActs;'].join('\n');
  const c2 = vm.createContext({}); vm.runInContext(code, c2, {timeout: 5000});
  const QRS = C.QRS || [], QRM = C.QRMEDIA || {};
  const qrAnchors = n => QRS.filter(x => x[0] === n).map(([, x, y, num]) => { let best = null, bd = 1e9; for (const l of GEO[n]?.L || []) { const cy = (l[2] + l[4]) / 2; const d = Math.abs(cy - y) + (x > l[3] ? (x - l[3]) * .2 : 0); if (d < bd) { bd = d; best = l[0]; } } return {x, y, j: best, num}; });
  const shKind = s => /film|tomosha|spektakl|treyler|video/i.test(s) ? 'watch' : /tingla|ijro|qoʻshiq|qo‘shiq|munojot/i.test(s) ? 'listen' : 'read';
  function shQR(key, kind) {
    const [pg, j] = key.split('|')[1].split(':').map(Number), want = {watch: 'V', listen: 'A', read: 'P'}[kind];
    for (const n of [pg, pg + 1, pg - 1]) {
      const near = qrAnchors(n).filter(a => n !== pg || Math.abs(a.j - j) <= 3); if (!near.length) continue;
      const fit = near.filter(a => (QRM[a.num] || [])[0] === want); if (fit.length) return fit.map(a => a.num);
      return [near.sort((a, c) => Math.abs(a.j - j) - Math.abs(c.j - j))[0].num];
    }
    return [];
  }
  const shelf = [];
  for (const u of BOOK.units) for (const a of c2.computeActs(u)) if (a.ty === 'media' || a.ty === 'read') {
    const key = `${u.id}|${a.k}`, kind = a.ty === 'read' ? 'read' : shKind(a.text);
    shelf.push({key, u: u.id, n: a.n, k: a.k, blocks: a.blocks, title: a.title, text: a.text, kind, qr: shQR(key, kind)});
  }
  const anchors = {}; for (const [n] of QRS) anchors[n] = qrAnchors(n);
  put('ke-sach.json', {shelf, qr_anchor: anchors});
  console.log('app-const', Object.entries(C).map(([k, v]) => k + ':' + (v == null ? 0 : Array.isArray(v) ? v.length : typeof v === 'object' ? Object.keys(v).length : 1)).join(' '), '· giá sách', shelf.length);
}
console.log('LESSONS', Object.keys(W.LESSONS || {}).length, '· ACTVI', Object.keys(W.ACTVI || {}).length,
  '· LANGX', Object.keys(W.LANGX || {}).length, '· HELPDATA', typeof W.HELPDATA, '· MEDIAX', m ? Object.keys(JSON.parse(m[1])).length : 0);
