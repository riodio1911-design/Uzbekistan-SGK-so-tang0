// Parity lần 2 (dd2): thử nhanh vài mục P2 đã báo làm (M5 V07, M5 B02, B5 G11, B5 A02, A5 G12). node lan2-p2.js <outdir>
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const DIST = path.resolve(__dirname, '..', '..', 'tang0', 'dau-doc', 'dist'); const OUT = path.resolve(process.argv[2] || 'out'); fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MOCK = `window.claude={use:async(n)=>n==='user'?{canEdit:async()=>!!window.__TEACH,id:async()=>'u1',name:async()=>'GV'}:n==='sample'?Object.assign(async()=>({text:'x'}),{json:async()=>({})}):null};`;
const R = {}; let port = 8960;
async function open(book, w, teach, hash, fn) {
  const p0 = port++; const srv = spawn('python3', ['-m', 'http.server', String(p0)], { cwd: path.join(DIST, book), stdio: 'ignore' }); await sleep(700);
  const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: w, height: w > 500 ? 800 : 844 } });
  await ctx.addInitScript(MOCK + (teach ? 'window.__TEACH=true;' : '')); const p = await ctx.newPage();
  const u = `http://localhost:${p0}/index.html`; await p.goto(u); await p.evaluate(() => localStorage.clear()); await p.goto(u + hash); await sleep(1600);
  try { return await fn(p); } finally { await br.close(); srv.kill(); }
}
(async () => {
  for (const w of [390, 1280]) {
    R['M5-V07-' + w] = await open('matematika5', w, true, '#p5', async (p) => {
      const n = await p.evaluate(() => T0.book.pages.find((x) => (x.pins || []).some((q) => q.kind === 'video')).n);
      await p.evaluate((n) => { location.hash = '#p' + n; }, n); await sleep(800);
      await p.$eval('.pm-pin.video', (b) => b.click()); await sleep(1500);
      return await p.evaluate(() => ({ flag: !!(T0.features.features || {}).teacher_media_replace, replaceBtn: /Thay video|Almashtirish|Заменить/i.test(document.querySelector('.t0-modal').innerText) }));
    });
    R['M5-B02-' + w] = await open('matematika5', w, false, '#p5', async (p) => {
      return await p.evaluate(async () => {
        const ex = T0.book.exercises.find((e) => (e.items || []).length > 1 && (e.kind === 'ex.short_answer' || e.kind === 'short_answer'));
        if (!ex) return 'không có short_answer';
        const box = document.createElement('div'); document.body.append(box); const c = T0.renderEx(box, ex.id);
        const inp = box.querySelector('input'); inp.value = '1'; inp.dispatchEvent(new Event('input', { bubbles: true }));
        box.querySelector('.t0-ex-foot button').click(); await new Promise((r) => setTimeout(r, 300));
        const ins = [...box.querySelectorAll('input')]; return { id: ex.id, n: ins.length, emptyBad: ins.slice(1).filter((i) => /bad/.test(i.className + ' ' + (i.parentElement.className || ''))).length };
      });
    });
    R['B5-G11-A02-' + w] = await open('biologiya5', w, false, '#p6', async (p) => p.evaluate(() => ({ title: document.title, top: document.querySelector('#t0-title').innerText.replace(/\s+/g, ' '), listen: !!document.querySelector('.pm-bar [data-act=listen]') })));
    R['A5-G12-' + w] = await open('adabiyot5', w, false, '#p6', async (p) => { const b = await p.$('.pm-bar [data-act=drawer]'); if (b) { await b.click(); await sleep(500); } return p.evaluate(() => { const t = document.body.innerText; return { label: /giọng máy|chưa duyệt|machine|машин/i.test(t) }; }); });
  }
  fs.writeFileSync(path.join(OUT, 'lan2-p2.json'), JSON.stringify(R, null, 1)); console.log(JSON.stringify(R));
})();
