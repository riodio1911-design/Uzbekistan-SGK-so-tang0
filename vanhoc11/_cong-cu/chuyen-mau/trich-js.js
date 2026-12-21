#!/usr/bin/env node
/* trich-js.js – đọc các file dữ liệu JS của bản mẫu (window.X = …) trong một vm cô lập và ghi ra JSON thô.
   node vanhoc11/_cong-cu/chuyen-mau/trich-js.js <thư-mục-mẫu> <thư-mục-ra>
   Ra: <ra>/_tho/{lessons,actvi,langx,helpdata,mediax}.json  (KHÔNG commit: thư mục ra phải nằm dưới vanhoc11/_tu-mau/)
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
console.log('LESSONS', Object.keys(W.LESSONS || {}).length, '· ACTVI', Object.keys(W.ACTVI || {}).length,
  '· LANGX', Object.keys(W.LANGX || {}).length, '· HELPDATA', typeof W.HELPDATA, '· MEDIAX', m ? Object.keys(JSON.parse(m[1])).length : 0);
