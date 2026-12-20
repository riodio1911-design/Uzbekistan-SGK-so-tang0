/* thử tiếng Uzbek + nền tối + con đường nhân vật (dữ liệu nhỏ) */
const {chromium} = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const dir = process.argv[2] || 'khung/dist/thu', out = process.argv[3] || 'khung/_thu/anh/thu';
const srv = http.createServer((q, r) => { const p = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200); r.end(d); }); });
(async () => { await new Promise(r => srv.listen(0, r)); const b = await chromium.launch();
  const ctx = await b.newContext({viewport: {width: 390, height: 844}, colorScheme: 'dark'});
  await ctx.addInitScript(() => { const sample = async (p, o = {}) => { const t = 'Men – bola (AI taqlidi). Siz nimani soʻramoqchisiz?'; o.onText && o.onText({text: t}); return {text: t}; }; window.claude = {use: async n => n === 'sample' ? sample : null}; });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/#u01`); await pg.waitForSelector('.pbody');
  await pg.click('#more'); await pg.click('[data-m="lang"]'); await pg.waitForTimeout(300); await pg.screenshot({path: out + '/uz-dark-unit.png'});
  await pg.click('.chip[data-path="2"]'); await pg.waitForSelector('dialog[open]'); await pg.check('#rd'); await pg.click('[data-nv="0"]');
  await pg.fill('#ci', 'Nega bahorni kutasan?'); await pg.click('#cs'); await pg.waitForTimeout(300); await pg.screenshot({path: out + '/uz-dark-nhanvat.png'});
  console.log('lỗi:', errs); await b.close(); srv.close(); })();
