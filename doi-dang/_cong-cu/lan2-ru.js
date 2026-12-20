// Parity lần 2 (dd2): thử giọng Nga mới gắn vào book.json + vài mục bổ sung, ở thiết lập mặc định rồi đổi sang ru.
//   node lan2-ru.js <outdir>   (cần tang0/dau-doc/dist/<cuốn> đã dựng; mp3 Nga thật chép từ media/<cuốn>/audio_ru)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const DIST = path.join(ROOT, 'tang0', 'dau-doc', 'dist');
const OUT = path.resolve(process.argv[2] || 'out'); fs.mkdirSync(OUT, { recursive: true });
const BOOKS = (process.argv[3] || 'matematika5,tabiiy5,informatika5,biologiya5,adabiyot5').split(',');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MOCK = `(() => { const t='[AI giả lập]'; const f=async(i,o)=>{ try{o&&o.onText&&o.onText({text:t});}catch(e){} return {text:t}; }; f.json=async()=>({});
  window.claude={ use: async (n) => n==='sample'?f : n==='user'?{canEdit:async()=>!!window.__TEACH,id:async()=>'u1',name:async()=>'Thu'} : null };
  const A=window.Audio; window.__AU=[]; window.Audio=function(...x){ const a=new A(...x); window.__AU.push(a); return a; }; window.Audio.prototype=A.prototype; })();`;
const R = {};
(async () => {
  let port = 8900;
  for (const book of BOOKS) {
    const bid = JSON.parse(fs.readFileSync(path.join(DIST, book, 'files.json'), 'utf8')).book;
    // chép mp3 Nga thật vào chỗ T0.asset sẽ tìm (bản xem trước: mau/<bid>/)
    const src = path.join(ROOT, 'media', book, 'audio_ru');
    const dst = path.join(DIST, book, 'mau', bid, 'audio_ru'); fs.mkdirSync(dst, { recursive: true });
    for (const f of fs.readdirSync(src)) if (!fs.existsSync(path.join(dst, f))) fs.copyFileSync(path.join(src, f), path.join(dst, f));
    const p0 = port++;
    const srv = spawn('python3', ['-m', 'http.server', String(p0)], { cwd: path.join(DIST, book), stdio: 'ignore' });
    await sleep(700);
    const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
    for (const [w, h] of [[390, 844], [1280, 800]]) {
      const ctx = await br.newContext({ viewport: { width: w, height: h } });
      await ctx.addInitScript(MOCK);
      const p = await ctx.newPage();
      const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load|404|ERR_/.test(m.text())) errs.push(m.text().slice(0, 160)); });
      const url = `http://localhost:${p0}/index.html`;
      await p.goto(url); await p.evaluate(() => localStorage.clear()); await p.goto(url + '#p5'); await sleep(1500);
      const r = (R[book + '-' + w] = {});
      r.def = await p.evaluate(() => ({ lang: T0.lang, dual: T0.dual, opts: [...document.querySelectorAll('#t0-lang option')].map((o) => o.value) }));
      // RU: clip đầu có file audio_ru -> phát bằng file (không phải giọng trình duyệt), tua đúng start
      r.ru = await p.evaluate(async () => {
        T0.setLang('ru');
        const C = T0.book.media.clips; const ids = Object.keys(C).filter((k) => C[k].ru && /audio_ru\//.test(C[k].ru.file));
        const id = ids.find((k) => C[k].ru.start > 5) || ids[0];
        const n0 = window.__AU.length;
        T0.media.play(id, { lang: 'ru' });
        await new Promise((res) => setTimeout(res, 2500));
        const a = window.__AU.slice(n0).pop() || window.__AU[window.__AU.length - 1];
        const badge = document.querySelector('.t0-badge-voice.on');
        const out = { clips: ids.length, total: Object.keys(C).length, id, start: C[id].ru.start, src: a ? a.src.replace(/^.*\/mau\//, 'mau/') : null, t: a ? +a.currentTime.toFixed(2) : null, paused: a ? a.paused : null, browserVoice: !!(badge && badge.offsetParent) };
        T0.media.stop();
        return out;
      });
      // ngăn dịch ở ru: có chữ Kirin
      await p.evaluate(() => { location.hash = '#p6'; }); await sleep(800);
      const dr = await p.$('.pm-bar [data-act=drawer]');
      if (dr) { await dr.click(); await sleep(600); }
      r.drawerRu = await p.evaluate(() => { const s = document.querySelector('.pm-side'); if (!s || s.hidden) return null; const t = s.innerText; return { cyr: (t.match(/[А-Яа-яЁё]/g) || []).length, txt: t.replace(/\s+/g, ' ').slice(0, 160) }; });
      await p.screenshot({ path: path.join(OUT, `${book}-ngan-ru-${w}.png`) });
      if (dr) { await dr.click().catch(() => {}); await sleep(300); }
      // video ở ru: phụ đề Nga, nguồn file audio_ru
      await p.evaluate(() => T0.ui.closeAll());
      const vp = await p.evaluate(() => { const pg = T0.book.pages.find((x) => (x.pins || []).some((q) => q.kind === 'video')); return pg ? pg.n : null; });
      if (vp != null) {
        await p.evaluate((n) => { location.hash = '#p' + n; }, vp); await sleep(800);
        const n0 = await p.evaluate(() => window.__AU.length);
        const pin = await p.$('.pm-pin.video:not(.missing)');
        if (pin) { await pin.evaluate((b) => b.click()); await sleep(2500); }
        r.videoRu = await p.evaluate((n0) => { const m = document.querySelector('.t0-modal'); if (!m) return null; const t = m.innerText; const a = window.__AU.slice(n0).map((x) => x.src.replace(/^.*\/mau\//, 'mau/')); return { title: m.querySelector('h2').textContent.slice(0, 70), cyr: (t.match(/[А-Яа-яЁё]/g) || []).length, audio: a.slice(0, 3), ov: m.scrollWidth - m.clientWidth }; }, n0);
        await p.screenshot({ path: path.join(OUT, `${book}-video-ru-${w}.png`) });
        await p.evaluate(() => T0.ui.closeAll());
      }
      // Robo ở ru
      const rb = await p.$('.rb-btn'); if (rb) { await rb.click().catch(() => {}); await sleep(600); }
      r.roboRu = await p.evaluate(() => { const s = document.querySelector('.rb-panel:not([hidden])'); return s ? (s.innerText.match(/[А-Яа-яЁё]/g) || []).length : null; });
      await p.screenshot({ path: path.join(OUT, `${book}-robo-ru-${w}.png`) });
      r.overflow = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      r.errs = errs;
      await ctx.close();
    }
    await br.close(); srv.kill();
  }
  fs.writeFileSync(path.join(OUT, 'lan2-ru.json'), JSON.stringify(R, null, 1));
  console.log(JSON.stringify(R, null, 1));
})().catch((e) => { console.error(e); process.exit(1); });
