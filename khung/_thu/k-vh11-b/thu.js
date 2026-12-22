/* Phép thử của k-vh11-b (Lớp II: soạn giảng, 20 kiểu slide, trình chiếu, lớp trực tiếp).
   node khung/_thu/k-vh11-b/thu.js [khung/dist/vanhoc11] [--anh <thư mục ảnh>]
   Dùng mock.js của parity (db localStorage, room BroadcastChannel). In bảng ✓/✗; mã thoát 1 nếu có ✗. */
const {chromium} = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const MOCK = require('../parity/mock.js');
const DIR = path.resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.join(__dirname, '../../dist/vanhoc11'));
const ai = process.argv.indexOf('--anh'); const ANH = ai > 0 ? process.argv[ai + 1] : path.join(__dirname, '_anh'); fs.mkdirSync(ANH, {recursive: true});
const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg'};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const R = []; const ok = (name, v, info = '') => { R.push([name, !!v, info]); console.log(`${v ? '✓' : '✗'} ${name}${info ? ' — ' + info : ''}`); };

function serve(dir) { return new Promise(res => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const p = path.join(dir, u === '/' ? 'index.html' : u); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': MIME[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); }); s.listen(0, '127.0.0.1', () => res({s, base: `http://127.0.0.1:${s.address().port}/`})); }); }

(async () => {
  const {s, base} = await serve(DIR); const br = await chromium.launch(); const errs = [];
  const ctxOf = async (w, h) => { const c = await br.newContext({viewport: {width: w, height: h}}); await c.route(/fonts\.g|cdnjs|cloudflarestream|ytimg|youtube/, r => r.abort()); await c.addInitScript(`(${MOCK.toString()})();`); return c; };
  const page = async (ctx, role, uid, tag) => { const pg = await ctx.newPage(); await pg.addInitScript(`window.__ROLE=${JSON.stringify(role)};window.__UID=${JSON.stringify(uid || '')};`);
    pg.on('pageerror', e => errs.push(`[${tag}] ${e.message.split('\n')[0]}`)); pg.on('dialog', d => { errs.push(`[${tag}] hộp thoại trình duyệt: ${d.type()}`); d.dismiss().catch(() => {}); });
    pg.on('console', m => { if (m.type() === 'error' && !/Failed to load|net::|ERR_/.test(m.text())) errs.push(`[${tag}] ${m.text().slice(0, 160)}`); });
    await pg.goto(base); await sleep(2200); return pg; };
  const txt = (pg, sel) => pg.evaluate(s => [...document.querySelectorAll(s)].map(e => e.innerText).join('\n'), sel).catch(() => '');
  const click = async (pg, sel, w = 500) => { const e = await pg.$(sel); if (!e) return false; await e.click({timeout: 3000}).catch(async () => { await e.evaluate(x => x.click()); }); await sleep(w); return true; };
  const clickText = async (pg, re, scope = 'body', w = 600) => { const h = await pg.evaluateHandle(([src, f, sc]) => { const re = new RegExp(src, f); return [...document.querySelectorAll(sc + ' button,' + sc + ' [role=tab],' + sc + ' a')].filter(e => e.getBoundingClientRect().width && re.test(e.innerText || e.title || '')).sort((a, b) => a.innerText.length - b.innerText.length)[0] || null; }, [re.source, re.flags, scope]); const e = h.asElement(); if (!e) return false; await e.click({timeout: 3000}).catch(() => e.evaluate(x => x.click())); await sleep(w); return true; };

  for (const [w, h, tag] of [[1280, 800, 'd'], [390, 844, 'm']]) {
    const ctx = await ctxOf(w, h);
    const gv = await page(ctx, 'gv', '', tag + '-gv');
    /* ---- vào Lớp học số ---- */
    await gv.evaluate(() => KH.go('cls', {id: 'c03-l02'})); await sleep(1800);
    const cls = await txt(gv, '#main');
    ok(`${tag} · Lớp học số mở`, /Lớp học số/.test(cls));
    if (tag === 'd') {
      ok('A-L2-06 phương án: mới / nhân bản / AI soạn', /Phương án mới/.test(cls) && /Nhân bản/.test(cls) && /AI soạn phương án/.test(cls));
      ok('A-L2-07 tick nội dung sách', /Tick để đưa/.test(cls));
      ok('A-L2-08 giáo án mẫu ⭐ là phương án đầu', /Giáo án mẫu/.test(cls));
      ok('A-L2-13 tư liệu dẫn nhập', /Tư liệu dẫn nhập/.test(cls));
      const kinds = await gv.evaluate(() => { const S = KH.LP?.slides?.() || []; return [...new Set(S.map(x => x.t || x.kind))]; });
      const nS = await gv.evaluate(() => (KH.LP?.slides?.() || []).length);
      ok('A-L2-09/10 dàn slide giáo án mẫu ≥ 25 slide', nS >= 25, nS + ' slide; kiểu ' + kinds.join(','));
      const types = await gv.evaluate(() => { const L = KH.B.lessons || {}; const T = new Set(); Object.values(L).forEach(u => u.st.forEach(s => s.sl.forEach(x => T.add(x.t)))); return [...T]; });
      ok('dữ liệu lessons.json có mặt (dựng thử)', types.length >= 18, types.length + ' kiểu');
      /* chế độ dàn slide */
      await clickText(gv, /Dàn slide/, '#main', 900);
      const dk = await txt(gv, '#main');
      ok('A-L2-14 biên tập dàn slide (Kéo thả, Slide mới, ẩn/hiện)', /Kéo thả/.test(dk) && /Slide mới/.test(dk) && /Ẩn\/hiện khi trình chiếu|👁/.test(dk + (await gv.content())));
      ok('A-L2-15 nhập slide PDF/ảnh', /Nhập slide/.test(dk));
      const n0 = await gv.evaluate(() => document.querySelectorAll('.deck .dk').length);
      if (await click(gv, '[data-dk="new"]', 600)) { await gv.fill('#sdT', 'SLIDE_THU_K_B'); await gv.fill('#sdP', 'ý một\ný hai'); await click(gv, '#sdOk', 900); }
      const n1 = await gv.evaluate(() => document.querySelectorAll('.deck .dk').length);
      ok('thêm slide tự làm', n1 === n0 + 1 && /SLIDE_THU_K_B/.test(await txt(gv, '#main')), `${n0}→${n1}`);
      await gv.evaluate(() => { const li = [...document.querySelectorAll('.deck .dk')].find(x => /SLIDE_THU_K_B/.test(x.innerText)); li?.querySelector('[data-dk="up"]')?.click(); }); await sleep(600);
      const moved = await gv.evaluate(() => { const L = [...document.querySelectorAll('.deck .dk')]; return L.findIndex(x => /SLIDE_THU_K_B/.test(x.innerText)); });
      ok('sắp xếp ↑', moved >= 0);
      /* giao diện */
      await clickText(gv, /Giao diện/, '#main', 700);
      const lk = await txt(gv, '#main');
      ok('A-L2-16 giao diện (chủ đề, chuyển cảnh, hiệu ứng chữ, bố cục, phông, nền)', /Hiệu ứng chữ/.test(lk) && /Bố cục slide/.test(lk) && /Phông chữ/.test(lk) && /Hiệu ứng nền/.test(lk) && /Mở màn/.test(lk) && /Neon số/.test(lk));
      const nTh = await gv.evaluate(() => document.querySelectorAll('.lksw').length); ok('≥ 21 chủ đề', nTh >= 21, nTh + '');
      await clickText(gv, /Các bước giáo án/, '#main', 700);
    }
    /* ---- trình chiếu ---- */
    await gv.evaluate(() => document.querySelector('[data-cl="present"],[data-present]')?.click()); await sleep(1500);
    ok(`${tag} · trình chiếu mở`, await gv.evaluate(() => !document.querySelector('#pres').hidden));
    await gv.screenshot({path: path.join(ANH, `${tag}-pres.png`)});
    if (tag === 'd') {
      const sig = () => gv.evaluate(() => { const p = document.querySelector('#pres'); return p.className + '|' + (document.querySelector('#psN')?.textContent || '') + '|' + [...p.querySelectorAll('*')].filter(e => !e.closest('[hidden]') && e.getBoundingClientRect().width).length + '|' + (document.querySelector('#psT')?.textContent || ''); });
      const keys = {};
      for (const k of ['ArrowRight', 'ArrowLeft', 'b', 'b', 't', 't', 'n', 'n', 'd', 'd', 'q', 'q']) { const a = await sig(); await gv.keyboard.press(k); await sleep(450); const b = await sig(); keys[k] = (keys[k] || 0) + (a !== b ? 1 : 0); }
      ok('A-L2-18 phím ← → B T N D Q', Object.values(keys).every(x => x > 0), JSON.stringify(keys));
      const pr = await txt(gv, '#pres');
      ok('A-L2-19/20/21/22 thanh trình chiếu: Ghi chú, Bảng vẽ, ⏱, QR sách số', /Ghi chú/.test(pr) && /Bảng vẽ/.test(pr) && /⏱/.test(await gv.evaluate(() => document.querySelector('#pres').innerText + document.querySelector('#pres').innerHTML)) && /QR sách số/.test(pr));
      /* đi hết các slide: không lỗi, đếm kiểu */
      const seen = new Set(); const n = await gv.evaluate(() => KH.LP.PR().S.length);
      for (let i = 0; i < n + 5; i++) { const k = await gv.evaluate(() => { const s = KH.LP.PR()?.S[KH.LP.PR().i]; return s ? (s.t || s.kind) : ''; }); seen.add(k); await gv.keyboard.press('ArrowRight'); await sleep(120); }
      ok('đi qua mọi slide không lỗi trang', errs.filter(e => /\[d-gv\]/.test(e)).length === 0, [...seen].join(','));
      /* tương tác: voices, imm, sim, mission */
      const inter = await gv.evaluate(async () => { const P = KH.LP.PR(); const out = {}; for (const [k, cls] of [['sim', '.ls-op'], ['mission', '.ls-task'], ['imm', '.ls-hs'], ['voices', '.ls-voice']]) { const j = P.S.findIndex(s => s.t === k); if (j < 0) { out[k] = 'không có'; continue; } KH.LP.show(j); await new Promise(r => setTimeout(r, 300)); const b = document.querySelector('#psStage .ps-slide.in ' + cls); if (!b) { out[k] = 'thiếu nút'; continue; } b.click(); await new Promise(r => setTimeout(r, 150)); out[k] = k === 'sim' ? !!document.querySelector('#psStage .ps-slide.in .ls-rc:not([hidden])') : k === 'mission' ? /\d+\/\d+/.test(document.querySelector('#psStage .ps-slide.in .ls-pts').textContent) && document.querySelector('#psStage .ps-slide.in .ls-task.done') != null : k === 'imm' ? !!document.querySelector('#psStage .ps-slide.in .ls-hsc:not([hidden])') : document.querySelector('#psStage .ps-slide.in .ls-voice.on') != null; } return out; });
      ok('slide tương tác sim / mission / imm / voices', Object.values(inter).every(x => x === true || x === 'không có'), JSON.stringify(inter));
      await gv.evaluate(() => KH.LP.show(0)); await sleep(300);
    }
    /* ---- lớp trực tiếp ---- */
    await gv.keyboard.press('l'); await sleep(2200);
    const live = await txt(gv, '#pres');
    const code = (live.match(/(?:^|\s)((?=[a-z]*\d)[a-hjkmnp-z2-9]{5})(?:\s|$)/m) || [])[1] || '';
    ok(`${tag} · A-L2-25 mã lớp hiện trên màn chiếu`, !!code && await gv.evaluate(() => { const b = document.querySelector('#psLive'); return !!b && !b.hidden && b.getBoundingClientRect().width > 0; }), code);
    await gv.screenshot({path: path.join(ANH, `${tag}-live.png`)});
    if (tag === 'd') {
      ok('A-L2-26 màn giáo viên: cửa sổ mới + mã điều khiển', /Mở trong cửa sổ mới/.test(live) && /mã điều khiển|điện thoại của thầy\/cô/.test(live));
      // chuyển slide xong hộp mã vẫn còn
      await gv.keyboard.press('ArrowRight'); await sleep(500); await gv.keyboard.press('ArrowRight'); await sleep(500);
      ok('hộp mã còn sau khi chuyển slide', await gv.evaluate(() => { const b = document.querySelector('#psLive'); return !!b && !b.hidden; }));
    }
    if (code) {
      const hs = await page(ctx, 'hs', 'u_hs9', tag + '-hs');
      await hs.evaluate(c => window.LIVE && LIVE.openStudent(c), code); await sleep(2500);
      const st = await txt(hs, 'body'); ok(`${tag} · HS vào lớp bằng mã`, /trực tiếp/i.test(st));
      await hs.screenshot({path: path.join(ANH, `${tag}-hs.png`)});
      await sleep(800);
      const here = await gv.evaluate(() => (document.querySelector('#psLive')?.innerText.match(/(\d+)\s*em/) || [])[1] || '');
      ok(`${tag} · GV đếm được HS`, +here >= 1, here);
      if (tag === 'd') {
        // checkpoint: HS trả lời → GV thấy số
        const j = await gv.evaluate(() => KH.LP.PR().S.findIndex(s => s.cp)); if (j >= 0) { await gv.evaluate(j => KH.LP.show(j), j); await sleep(1500);
          await sleep(1500); const b = await hs.$('button[data-k]'); if (b) { await b.click().catch(() => {}); await sleep(1800); }
          const tot = await gv.evaluate(() => KH.LP.PR().cnt[KH.LP.PR().S[KH.LP.PR().i].cp]?.tot || 0); ok('checkpoint: GV nhận câu trả lời HS', tot >= 1, 'tot=' + tot + (b ? '' : ' (không thấy nút HS)'));
          await gv.evaluate(() => document.querySelector('[data-pr="br"][data-v="ex"]')?.click()); await sleep(600);
        }
      }
      await hs.close();
    }
    // thoát → nhật ký lộ trình
    await gv.evaluate(() => { const x = document.querySelector('[data-pr="exit"]'); x && x.click(); }); await sleep(800);
    if (tag === 'd') { await clickText(gv, /Dàn slide/, '#main', 900); ok('A-L2-27 nhật ký lộ trình sau tiết', /Nhật ký lộ trình/.test(await txt(gv, '#main'))); }
    ok(`${tag} · không tràn ngang`, await gv.evaluate(() => document.documentElement.scrollWidth - innerWidth <= 2));
    await gv.screenshot({path: path.join(ANH, `${tag}-cls.png`), fullPage: false});
    await ctx.close();
  }
  ok('không lỗi JS / hộp thoại trình duyệt', errs.length === 0, errs.slice(0, 6).join(' | '));
  await br.close(); s.close();
  const bad = R.filter(x => !x[1]).length; console.log(`\n${R.length - bad}/${R.length} đạt`); process.exit(bad ? 1 : 0);
})();
