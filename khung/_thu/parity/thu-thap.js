/* Thu thập "màn hình" của một sản phẩm sách số bằng Playwright, cách làm không phụ thuộc mã nguồn:
   bấm theo CHỮ hiển thị (Phụ lục, Lớp học số, Trình chiếu, tên tab…), ghi lại chữ/nút/số phần tử của từng màn,
   và chạy vài luồng hành vi (đánh dấu, tìm kiếm, hỏi GV → GV thấy, lớp trực tiếp hai trang, phím tắt trình chiếu).
   Dùng bởi chay.js. Kết quả: một đối tượng R (xem cuối tệp). */
const {chromium} = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const MOCK = require('./mock.js');
const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.svg': 'image/svg+xml'};

function serve(dir) {
  return new Promise(res => {
    const miss = [];
    const s = http.createServer((q, r) => {
      const u = decodeURIComponent(q.url.split('?')[0].split('#')[0]);
      const p = path.join(dir, u === '/' ? '/index.html' : u);
      if (!p.startsWith(path.resolve(dir))) { r.writeHead(403); r.end(); return; }
      fs.readFile(p, (e, d) => {
        if (e) { miss.push(u); r.writeHead(404); r.end(); return; }
        r.writeHead(200, {'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'content-length': d.length}); r.end(d);
      });
    });
    s.listen(0, '127.0.0.1', () => res({srv: s, base: `http://127.0.0.1:${s.address().port}/`, miss}));
  });
}
const CLS = '#cls:not([hidden]), #main .cls';
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- tiện ích trong trang ---------- */
const VIS = `(el => { if (!el || !el.isConnected) return false; const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity !== 0; })`;
async function texts(pg, sel = 'body') {
  return pg.evaluate(([sel, VIS]) => {
    const vis = eval(VIS); const root = [...document.querySelectorAll(sel)].filter(vis);
    const text = root.map(r => r.innerText).join('\n');
    const btn = root.flatMap(r => [...r.querySelectorAll('button,a,[role=button],[role=tab],select,input,textarea,summary,label')]).filter(vis)
      .map(e => [(e.innerText || e.value || e.placeholder || '').trim(), e.title || e.getAttribute('aria-label') || ''].filter(Boolean).join(' ⟂ ').replace(/\s+/g, ' ').slice(0, 80)).filter(Boolean);
    const opts = root.flatMap(r => [...r.querySelectorAll('select')]).filter(vis).map(s => [...s.options].map(o => o.text.trim()));
    return {text, btn, opts};
  }, [sel, VIS]);
}
/* bấm phần tử nhìn thấy đầu tiên có chữ khớp re (trong phạm vi scope) */
async function clickText(pg, re, scope = 'body', o = {}) {
  const h = await pg.evaluateHandle(([src, flags, scope, VIS, kinds, nth]) => {
    const re = new RegExp(src, flags), vis = eval(VIS);
    const els = [...document.querySelectorAll(scope)].flatMap(s => [...s.querySelectorAll(kinds)]).filter(vis)
      .filter(e => re.test(((e.innerText || '') + ' ' + (e.title || '') + ' ' + (e.getAttribute('aria-label') || '')).replace(/\s+/g, ' ').trim()));
    els.sort((a, b) => (a.innerText || '').length - (b.innerText || '').length);
    return els[nth || 0] || null;
  }, [re.source, re.flags, scope, VIS, o.kinds || 'button,a,[role=button],[role=tab],summary,label,.card,.gi,.hm-f', o.nth || 0]);
  const el = h.asElement(); if (!el) return false;
  try { await el.scrollIntoViewIfNeeded({timeout: 1500}); } catch (e) {}
  try { await el.click({timeout: 3000}); } catch (e) { try { await el.evaluate(x => x.click()); } catch (e2) { return false; } }
  await sleep(o.w ?? 900); return true;
}
async function count(pg, sel) { return pg.evaluate(([s, VIS]) => { const vis = eval(VIS); return [...document.querySelectorAll(s)].filter(vis).length; }, [sel, VIS]).catch(() => 0); }
async function anyCount(pg, sel) { return pg.evaluate(s => document.querySelectorAll(s).length, sel).catch(() => 0); }
async function closeDlg(pg) { await pg.keyboard.press('Escape').catch(() => {}); await sleep(200); await pg.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); }).catch(() => {}); await sleep(150); }
async function selectInMain(pg) {
  return pg.evaluate(() => {
    const cand = [...document.querySelectorAll('#main p, #main .blk')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.height && !e.closest('.sr,[aria-hidden=true]') && (e.innerText || '').length > 120; });
    const el = cand[2] || cand[0]; if (!el) return false;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t = null; while (w.nextNode()) { if (w.currentNode.nodeValue.trim().length > 40) { t = w.currentNode; break; } }
    if (!t) return false; el.scrollIntoView({block: 'center'});
    const r = document.createRange(); r.setStart(t, 0); r.setEnd(t, Math.min(30, t.nodeValue.length)); getSelection().removeAllRanges(); getSelection().addRange(r);
    const rc = r.getBoundingClientRect(); t.parentElement.dispatchEvent(new MouseEvent('mouseup', {bubbles: true, clientX: rc.left + 5, clientY: rc.top + 5}));
    return true;
  });
}
async function selectOnScan(pg) {
  const ovs = await pg.$$('#main .ov');
  for (const ov of ovs.slice(0, 6)) {
    if (!(await ov.isVisible().catch(() => false))) continue;
    await ov.scrollIntoViewIfNeeded({timeout: 1500}).catch(() => {}); await sleep(250);
    const b = await ov.boundingBox(); if (!b) continue;
    for (const fy of [0.35, 0.5, 0.62, 0.25, 0.75]) {
      await pg.mouse.click(b.x + b.width * 0.42, b.y + b.height * fy); await sleep(450);
      if (await count(pg, '#pop button')) return true;
    }
  }
  return false;
}
/* chọn một câu: ở văn bản nếu có, không thì chạm lên ảnh trang */
async function chon(pg) {
  await pg.evaluate(() => getSelection().removeAllRanges()).catch(() => {});
  if (await count(pg, '#main p.blk, #main .pbody:not(.sr) .blk') > 5) { await selectInMain(pg); await sleep(500); if (await count(pg, '#pop button')) return 'text'; }
  return (await selectOnScan(pg)) ? 'scan' : '';
}
async function bg(pg) { return pg.evaluate(() => { const c = getComputedStyle(document.body).backgroundColor; const m = c.match(/[\d.]+/g) || [255, 255, 255]; const [r, g, b] = m.map(Number); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; }); }
async function overflowX(pg) { return pg.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth); }

/* ---------- phiên làm việc ---------- */
async function phien(app, o) {
  const {base, browser, role, w, h, lang, dark, anh, tag} = o;
  const ctx = await browser.newContext({viewport: {width: w, height: h}, colorScheme: dark ? 'dark' : 'light'});
  await ctx.route(/fonts\.googleapis|fonts\.gstatic|cdnjs\.cloudflare|cloudflarestream|youtube|ytimg/, r => r.abort());
  await ctx.addInitScript(`(${MOCK.toString()})();`);
  const errs = [];
  const mk = async (r, uid) => {
    const pg = await ctx.newPage(); await pg.addInitScript(`window.__ROLE=${JSON.stringify(r)};window.__UID=${JSON.stringify(uid || '')};`);
    pg.on('pageerror', e => errs.push(`[${tag}/${r}] ${e.message.split('\n')[0]}`));
    pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|net::/.test(m.text())) errs.push(`[${tag}/${r}] ${m.text().slice(0, 200)}`); });
    pg.on('dialog', d => { errs.push(`[${tag}/${r}] HỘP THOẠI TRÌNH DUYỆT (${d.type()}): ${d.message().slice(0, 80)} — bị chặn trong khung xem claude.ai`); (o.native = o.native || []).push(d.type() + ': ' + d.message().slice(0, 60)); d.dismiss().catch(() => {}); });
    await pg.goto(base); await sleep(2500);
    await pg.evaluate(l => { for (const k of Object.keys(localStorage)) if (/:lang$/.test(k)) localStorage.setItem(k, k.startsWith('adab11') ? l : JSON.stringify(l)); }, lang).catch(() => {});
    await pg.evaluate(l => { try { localStorage.setItem('adab11:lang', l); } catch (e) {} }, lang);
    const book = await pg.evaluate(() => (window.KH && KH.cfg && KH.cfg.book) || 'adab11');
    await pg.evaluate(([b, l]) => { try { localStorage.setItem(b + ':lang', b === 'adab11' ? l : JSON.stringify(l)); } catch (e) {} }, [book, lang]);
    await pg.reload(); await sleep(2800);
    return pg;
  };
  return {ctx, mk, errs, shot: async (pg, name) => { if (anh) await pg.screenshot({path: path.join(anh, `${app}-${tag}-${name}.png`)}).catch(() => {}); }};
}

async function openUnit(pg, re) {
  if (await clickText(pg, re, '#toc,#rail,nav', {kinds: 'a,button', w: 2200})) return true;
  return clickText(pg, re, 'body', {kinds: 'a,button', w: 2200});
}
async function toText(pg) { // chuyển sang chế độ văn bản nếu đang ở trang gốc
  const nText = await count(pg, '#main p.blk, #main .pbody:not(.sr) .blk');
  if (nText < 5) { await clickText(pg, /^(Văn bản|Matn|xem văn bản|matn)$/i, '#main', {w: 1200}); }
}
async function toScan(pg) { await clickText(pg, /^(Trang gốc|Asl sahifa|xem trang gốc|asl sahifa)$/i, '#main', {w: 1800}); }

/* ===== Thu thập đầy đủ cho một sản phẩm ===== */
async function thuThap(app, dir, opt = {}) {
  const {srv, base, miss} = await serve(dir);
  const browser = await chromium.launch();
  const R = {app, s: {}, v: {}, errs: [], native: []};
  const anh = opt.anh; if (anh) fs.mkdirSync(anh, {recursive: true});
  const UNIT = opt.unit || /Bobur/;
  try {
    /* ---- 1. Học sinh · 1280 · VI · sáng ---- */
    {
      const o = {base, browser, role: 'hs', w: 1280, h: 800, lang: 'vi', dark: false, anh, tag: 'd-hs-vi'};
      const P = await phien(app, o); const pg = await P.mk('hs');
      R.s.home = await texts(pg); await P.shot(pg, 'home');
      R.v.hsHeaderCls = /Lớp học số|Raqamli sinf/.test((await texts(pg, 'header,#top,.top')).btn.join(' '));
      R.v.homeCover = await count(pg, 'img[src*="cover"]');
      R.v.helpBtn = await count(pg, '#hlpBtn');
      if (R.v.helpBtn) { await pg.click('#hlpBtn').catch(() => {}); await sleep(700); R.s.help = await texts(pg, '#hlp'); await P.shot(pg, 'help'); await pg.keyboard.press('Escape'); await sleep(300); await pg.evaluate(() => { const h = document.querySelector('#hlp'); if (h && h.classList) h.classList.remove('on'); }); }
      R.v.helpArts = await pg.evaluate(() => (window.HELPDATA && (window.HELPDATA.arts || window.HELPDATA).length) || 0);
      R.v.helpRoles = await pg.evaluate(() => { const a = window.HELPDATA && (window.HELPDATA.arts || window.HELPDATA); if (!Array.isArray(a)) return {}; const o = {}; a.forEach(x => o[x.role] = (o[x.role] || 0) + 1); return o; });
      // bài đọc
      R.v.openUnit = await openUnit(pg, UNIT);
      await toText(pg);
      R.s.unit = await texts(pg, '#main'); await P.shot(pg, 'unit');
      R.v.unitHash = await pg.evaluate(() => location.hash);
      R.v.blocks = await count(pg, '#main p, #main .blk');
      R.v.textareasInMain = await count(pg, '#main textarea');
      R.v.qrLinks = await anyCount(pg, '#main a[href*="cloudflarestream"], #main a[href*="rtmuzedu"], #main [data-qr]');
      R.v.supFn = await anyCount(pg, '#main sup');
      R.v.audioBtns = await count(pg, '#main button[data-a="say"], #main .au, #main [data-say], #main .pin.au');
      R.v.chips = await count(pg, '#main .aichip, #main .chip');
      // chú thích: bấm số mũ đầu tiên
      R.v.fnPop = 0;
      const sup = await pg.$('#main .pbody:not(.sr) sup, #main p sup');
      if (sup) { try { await sup.scrollIntoViewIfNeeded({timeout: 2000}); await sup.click({timeout: 2000}); await sleep(500); R.v.fnPop = (await count(pg, '#fnpop')) + (await count(pg, 'dialog[open]')); await closeDlg(pg); } catch (e) {} }
      // chọn chữ → thanh công cụ
      R.v.defaultView = (await count(pg, '#main p.blk, #main .pbody:not(.sr) .blk')) > 5 ? 'text' : 'scan';
      R.v.selMode = await chon(pg);
      R.s.pop = await texts(pg, '#pop'); await P.shot(pg, 'pop');
      // đánh dấu màu đầu tiên
      const m0 = await anyCount(pg, '#main mark, #main .ov i.r');
      const cbtn = await pg.$('#pop [data-c]'); if (cbtn) { await cbtn.click().catch(() => {}); await sleep(600); }
      R.v.markAdded = (await anyCount(pg, '#main mark, #main .ov i.r')) - m0;
      R.v.nbSaved = await pg.evaluate(() => Object.keys(localStorage).filter(k => /:nb$/.test(k)).map(k => localStorage.getItem(k).length).reduce((a, b) => a + b, 0));
      // trích dẫn
      await chon(pg);
      R.v.cite = await clickText(pg, /Trích dẫn|Iqtibos/i, '#pop', {w: 400});
      await pg.evaluate(() => getSelection().removeAllRanges());
      // hỏi giáo viên từ đoạn chọn
      await chon(pg);
      R.v.askDlg = await clickText(pg, /Hỏi giáo viên|Oʻqituvchi/i, '#pop', {w: 700});
      if (R.v.askDlg) {
        R.s.askDlg = await texts(pg, 'dialog[open]');
        const ta = await pg.$('dialog[open] textarea'); if (ta) await ta.fill('Câu hỏi thử của học sinh về đoạn này?');
        const anon = await pg.$('dialog[open] input[type=checkbox]'); if (anon && await anon.isChecked()) await anon.uncheck().catch(() => {});
        const nm = await pg.$('dialog[open] input[type=text]'); if (nm) await nm.fill('Học sinh Thử').catch(() => {});
        await clickText(pg, /^(Gửi|Yuborish|Gửi kèm tên|Gửi cho giáo viên)/i, 'dialog[open]', {w: 900});
        await closeDlg(pg);
      }
      R.v.dbAfterAsk = await pg.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('__mockdb') || '{}')));
      // trang gốc + lớp phủ
      await toScan(pg); await sleep(800);
      R.v.scanImgs = await count(pg, '#main img[src*="pages/"]');
      R.v.ovItems = await pg.evaluate(() => { const o = {}; document.querySelectorAll('#main .ov > *').forEach(e => { const k = e.tagName.toLowerCase() + '.' + [...e.classList].join('.'); o[k] = (o[k] || 0) + 1; }); return o; });
      R.v.ovQR = await anyCount(pg, '#main .ov a[href], #main .ov .qrov');
      await P.shot(pg, 'scan');
      await toText(pg); await sleep(600);
      // dịch trang (VI)
      const ai0 = await pg.evaluate(() => window.__AI);
      R.v.trBtn = await clickText(pg, /Dịch trang|Bản dịch$/i, 'body', {w: 1500, kinds: 'button,label'});
      R.v.trAI = (await pg.evaluate(() => window.__AI)) - ai0; R.v.trEls = await anyCount(pg, '#main .tr');
      if (R.v.trBtn) await clickText(pg, /Dịch trang|Bản dịch$/i, 'body', {w: 400, kinds: 'button,label'});
      // bảng bên: mọi tab
      R.s.tabs = {}; R.v.tabNames = [];
      const tabNames = await pg.evaluate(() => [...document.querySelectorAll('#side [role=tab]')].map(b => b.innerText.trim()));
      R.v.tabNames = tabNames;
      for (const [i, nm] of tabNames.entries()) {
        await pg.evaluate(i => document.querySelectorAll('#side [role=tab]')[i].click(), i); await sleep(900);
        R.s.tabs[nm] = await texts(pg, '#side'); await P.shot(pg, 'tab' + i);
      }
      // ô trả lời hoạt động tại chỗ
      R.v.ansSaved = false; R.s.actDlg = {text: '', btn: []};
      // hoạt động của sách: chip trên trang gốc hoặc nhãn trong văn bản
      const actOk = (await clickText(pg, /Thảo luận|Nhiệm vụ|Suy ngẫm|Trước khi đọc|Hoạt động/i, '#main', {w: 1200, kinds: '.achip,.atag,[data-act],[data-goact]'}))
        || (await clickText(pg, /Thảo luận|Nhiệm vụ|Trước khi đọc/i, '#side', {w: 1200, kinds: '.ali,a,button'}));
      R.v.actOpen = actOk;
      if (actOk) {
        R.s.actDlg = await texts(pg, 'dialog[open]'); await P.shot(pg, 'act');
        await clickText(pg, /Em trả lời|Javob yozish/i, 'dialog[open]', {w: 700});
        const t3 = await pg.$('dialog[open] textarea');
        if (t3) { await t3.fill('Câu trả lời thử cho hoạt động của sách.'); await sleep(200); await clickText(pg, /^(✓ )?(Lưu|Saqlash)$/i, 'dialog[open]', {w: 1000}); R.v.ansSaved = await pg.evaluate(() => JSON.stringify(localStorage).includes('Câu trả lời thử cho hoạt động')); R.s.actDlg2 = await texts(pg, 'dialog[open]'); }
        await closeDlg(pg);
      }
      const openAns = await clickText(pg, /Em trả lời|Javob yozish/i, '#main', {w: 600});
      const taH = await pg.evaluateHandle(VIS0 => { const vis = eval(VIS0); return [...document.querySelectorAll('#main textarea')].find(vis) || null; }, VIS); const ta = taH.asElement();
      if (ta) { await ta.scrollIntoViewIfNeeded({timeout: 2000}).catch(() => {}); await ta.fill('Câu trả lời thử cho hoạt động của sách.'); await sleep(200); await clickText(pg, /^(Lưu|Saqlash)$/i, '#main', {w: 1000}); R.v.ansSaved = await pg.evaluate(() => JSON.stringify(localStorage).includes('Câu trả lời thử cho hoạt động')); }
      R.v.ansOpen = openAns;
      if (ta) { R.s.ansAfter = await texts(pg, '#main .ansbox, #main [data-q]'); }
      // con đường cảm thụ: mở thẻ đầu tiên
      await pg.evaluate(() => { const t = [...document.querySelectorAll('#side [role=tab]')][0]; t && t.click(); }); await sleep(600);
      const ai1 = await pg.evaluate(() => window.__AI);
      const card = await pg.$('#pane .card[data-p], #pane .card[data-path]');
      R.v.pathOpen = false; R.s.pathDlg = {text: '', btn: []};
      if (card) { await card.click().catch(() => {}); await sleep(1500); R.s.pathDlg = await texts(pg, 'dialog[open]'); R.v.pathOpen = !!R.s.pathDlg.text; await P.shot(pg, 'path'); const t2 = await pg.$('dialog[open] textarea'); if (t2) { await t2.fill('Em nghĩ về khung cảnh này.'); await clickText(pg, /^(Gửi|Yuborish)$/i, 'dialog[open]', {w: 900}); } await closeDlg(pg); }
      R.v.pathAI = (await pg.evaluate(() => window.__AI)) - ai1;
      // con đường 4 (ngôn ngữ) qua chip/thẻ có số 4
      R.s.langDlg = {text: '', btn: []};
      const c4 = await pg.$('#pane .card[data-p="4"], #pane .card[data-path="4"]');
      if (c4) { await c4.click().catch(() => {}); await sleep(1300); R.s.langDlg = await texts(pg, 'dialog[open]'); await closeDlg(pg); }
      // tìm kiếm
      const q = await pg.$('#q'); R.v.searchHits = 0;
      if (q && await q.isVisible()) { await q.fill('Boburnoma'); await q.press('Enter'); await sleep(1200); R.v.searchHits = (await count(pg, '#sres a')) + (await count(pg, 'dialog[open] [data-hit]')); await P.shot(pg, 'search'); await closeDlg(pg); await q.fill(''); await q.press('Enter').catch(() => {}); }
      // phụ lục
      R.v.apx = await clickText(pg, /Phụ lục|Ilova/i, 'header,#top,.top', {w: 1500});
      R.s.apx = {}; if (R.v.apx) {
        R.s.apx._ = await texts(pg, 'body'); await P.shot(pg, 'apx');
        for (const re of [/Trục lịch sử|Trục thời gian/, /Sổ tay lý luận/, /Giá sách/, /Dự án/]) {
          if (await clickText(pg, re, '#wb,.wbov,#main', {w: 1200})) { R.s.apx[re.source] = await texts(pg, '#wb,.wbov,#main'); await P.shot(pg, 'apx-' + re.source.slice(0, 6).replace(/\W/g, '')); }
        }
        R.v.apxSvg = await count(pg, '#wb svg, #main svg');
        await pg.keyboard.press('Escape'); await sleep(400);
      }
      // gửi GV: chọn lớp?
      R.v.native = o.native || [];
      R.errs.push(...P.errs); await P.ctx.close();
    }
    /* ---- 1b. Không mất dữ liệu: bài nộp ở máy khác (đã có trong db) phải còn sau khi nộp bài mới ở máy này ---- */
    {
      const o = {base, browser, role: 'hs', w: 1280, h: 800, lang: 'vi', dark: false, anh, tag: 'd-hs-sub'};
      const P = await phien(app, o); const pg = await P.mk('hs');
      await pg.evaluate(() => { const keep = localStorage.getItem('__mockdb'); localStorage.clear(); const db = JSON.parse(keep || '{}');
        db['sub/u_hs1'] = {items: [{id: 'old1', u: 'x', title: 'BAI_CU_MAY_KHAC', text: 'BAI_CU_MAY_KHAC', t: 1}], units: {x: {msg: 'BAI_CU_MAY_KHAC', items: [], t: 1}}, name: 'A', cls: '11A', t: 1};
        localStorage.setItem('__mockdb', JSON.stringify(db)); });
      await pg.reload(); await sleep(2800); await openUnit(pg, UNIT);
      const tabs = await pg.evaluate(() => [...document.querySelectorAll('#side [role=tab]')].map(b => b.innerText));
      const i = tabs.findIndex(t => /Gửi|📤/.test(t)); R.v.subTried = false;
      if (i >= 0) {
        await pg.evaluate(i => document.querySelectorAll('#side [role=tab]')[i].click(), i); await sleep(900);
        const inp = await pg.$('#pane input[placeholder*="Tiêu đề"], #pane input[placeholder*="Sarlavha"]'); if (inp) await inp.fill('BAI_MOI');
        const tas = await pg.$$('#pane textarea'); for (const t of tas) if (await t.isVisible()) await t.fill('BAI_MOI noi dung');
        R.v.subTried = await pg.evaluate(() => { const b = [...document.querySelectorAll('#pane button')].filter(x => x.getBoundingClientRect().width && /Nộp|Gửi|Topshir|Yuborish/i.test(x.innerText)); const x = b.at(-1); if (!x) return false; x.click(); return true; });
        await sleep(1200);
      }
      R.v.subKeep = await pg.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('__mockdb') || '{}')['sub/u_hs1'] || {}).includes('BAI_CU_MAY_KHAC'));
      R.v.subWritten = await pg.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('__mockdb') || '{}')['sub/u_hs1'] || {}).includes('BAI_MOI') || JSON.stringify(JSON.parse(localStorage.getItem('__mockdb') || '{}')['sub/u_hs1'] || {}).length > 400);
      R.errs.push(...P.errs); await P.ctx.close();
    }
    /* ---- 2. Giáo viên · 1280 · VI ---- */
    {
      const o = {base, browser, role: 'gv', w: 1280, h: 800, lang: 'vi', dark: false, anh, tag: 'd-gv-vi'};
      const P = await phien(app, o);
      // HS gửi câu hỏi trước (cùng ngữ cảnh = cùng "db")
      const hs = await P.mk('hs', 'u_hs2'); await openUnit(hs, UNIT); await toText(hs);
      await chon(hs);
      if (await clickText(hs, /Hỏi giáo viên|Oʻqituvchi/i, '#pop', {w: 700})) { const ta = await hs.$('dialog[open] textarea'); if (ta) await ta.fill('CAUHOI_THU_GV_THAY'); const an = await hs.$('dialog[open] input[type=checkbox]'); if (an && await an.isChecked()) await an.uncheck().catch(() => {}); await clickText(hs, /^(Gửi|Yuborish|Gửi kèm tên)/i, 'dialog[open]', {w: 900}); await closeDlg(hs); }
      await hs.close();
      const pg = await P.mk('gv');
      R.s.homeGV = await texts(pg); await P.shot(pg, 'home');
      await openUnit(pg, UNIT); await toText(pg);
      const tab0 = await pg.evaluate(() => { const t = document.querySelectorAll('#side [role=tab]')[0]; t && t.click(); return t ? t.innerText : ''; }); await sleep(800);
      R.s.pathGV = await texts(pg, '#side'); await P.shot(pg, 'pathgv');
      // vào lớp học số
      R.v.cls = await clickText(pg, /Lớp học số|Raqamli sinf/i, 'header,#top,.top,nav', {w: 2500});
      R.s.cls = await texts(pg, CLS); await P.shot(pg, 'cls');
      R.s.clsTabs = {};
      for (const re of [/Các bước giáo án|Giáo án$|I · Giáo án/, /Dàn slide/, /Câu hỏi$|Hộp câu hỏi/, /Bài nộp/, /Giao diện/]) {
        if (await clickText(pg, re, CLS, {w: 1200})) { R.s.clsTabs[re.source] = await texts(pg, CLS); await P.shot(pg, 'cls-' + re.source.slice(0, 8).replace(/\W/g, '')); }
      }
      R.v.qaSeen = /CAUHOI_THU_GV_THAY/.test(JSON.stringify(R.s.clsTabs));
      // quản lý lớp
      R.v.clsMgr = await clickText(pg, /Quản lý lớp|Lớp mới|\+ Lớp/i, CLS, {w: 1000});
      R.s.clsMgr = await texts(pg, 'dialog[open]');
      await closeDlg(pg);
      // về bước giáo án, trình chiếu
      await clickText(pg, /Các bước giáo án|I · Giáo án/, CLS, {w: 800});
      const presOk = await clickText(pg, /^▶?\s*(Trình chiếu|Lưu và trình chiếu)/i, CLS, {w: 1800});
      R.v.pres = presOk; R.s.pres = await texts(pg, '#pres'); await P.shot(pg, 'pres');
      R.v.slides = await pg.evaluate(() => { const t = document.querySelector('#pres')?.innerText || ''; const m = [...t.matchAll(/(\d+)\s*\/\s*(\d+)/g)].map(x => +x[2]); return m.length ? Math.max(...m) : 0; });
      // phím tắt
      R.v.keys = {};
      const sig = () => pg.evaluate(() => { const p = document.querySelector('#pres'); return p ? (p.className + '|' + p.innerHTML.length + '|' + [...p.querySelectorAll('*')].filter(e => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width).length + '|' + (document.fullscreenElement ? 'fs' : '')) : ''; });
      for (const k of ['ArrowRight', 'ArrowLeft', 'b', 'b', 't', 't', 'n', 'n', 'd', 'd', 'q', 'q']) { const a = await sig(); await pg.keyboard.press(k); await sleep(500); const b = await sig(); R.v.keys[k] = (R.v.keys[k] || 0) + (a !== b ? 1 : 0); }
      for (let i = 0; i < 6; i++) { await pg.keyboard.press('ArrowRight'); await sleep(250); }
      R.s.pres2 = await texts(pg, '#pres'); await P.shot(pg, 'pres2');
      // lớp trực tiếp: L
      await pg.keyboard.press('l'); await sleep(2200);
      R.s.live = await texts(pg, '#pres'); await P.shot(pg, 'live');
      const code = await pg.evaluate(() => { const t = document.querySelector('#pres')?.innerText || ''; const m = t.match(/(?:^|\s)((?=[a-z]*\d)[a-hjkmnp-z2-9]{5})(?:\s|$)/m); return m ? m[1] : ''; });
      R.v.liveCode = code;
      if (code) {
        const st = await P.mk('hs', 'u_hs3');
        await st.evaluate(c => window.LIVE && LIVE.openStudent(c), code); await sleep(2500);
        R.s.liveStudent = await texts(st, 'body'); await P.shot(st, 'live-hs');
        R.v.livePeers = await pg.evaluate(() => (document.querySelector('#pres')?.innerText.match(/👥\s*(\d+)|(\d+)\s*em/) || []).filter(Boolean)[1] || '');
        await st.close();
      }
      await pg.keyboard.press('Escape'); await sleep(400); await pg.keyboard.press('Escape'); await sleep(400);
      await pg.evaluate(() => { const x = document.querySelector('[data-pk="x"],[data-pr="x"]'); x && x.click(); });
      R.v.native = [...new Set([...(R.v.native || []), ...(o.native || [])])];
      R.errs.push(...P.errs); await P.ctx.close();
    }
    /* ---- 3. Điện thoại 390 · HS · VI ---- và GV */
    for (const role of ['hs', 'gv']) {
      const o = {base, browser, role, w: 390, h: 844, lang: 'vi', dark: false, anh, tag: 'm-' + role};
      const P = await phien(app, o); const pg = await P.mk(role);
      R.v['m_home_ovx_' + role] = await overflowX(pg); await P.shot(pg, 'home');
      // mở mục lục rồi bài
      await clickText(pg, /☰|Mục lục/, 'header,#top,.top', {w: 700, kinds: 'button'});
      R.v['m_open_' + role] = await openUnit(pg, UNIT); await toText(pg);
      R.v['m_unit_ovx_' + role] = await overflowX(pg); R.v['m_blocks_' + role] = await count(pg, '#main p, #main .blk'); await P.shot(pg, 'unit');
      await chon(pg); R.v['m_pop_' + role] = await count(pg, '#pop button'); await P.shot(pg, 'pop'); await pg.mouse.click(5, 300); await sleep(300);
      const sb = await pg.$('#bSide'); if (sb && await sb.isVisible()) { await sb.click(); await sleep(700); R.v['m_side_' + role] = await count(pg, '#side [role=tab]'); await P.shot(pg, 'side'); }
      R.errs.push(...P.errs); await P.ctx.close();
    }
    /* ---- 4. UZ + tối ---- */
    for (const [w, h, t] of [[1280, 800, 'd'], [390, 844, 'm']]) {
      const o = {base, browser, role: 'gv', w, h, lang: 'uz', dark: true, anh, tag: t + '-uz-toi'};
      const P = await phien(app, o); const pg = await P.mk('gv');
      R.v['uz_lang_' + t] = await pg.evaluate(() => document.documentElement.lang);
      await clickText(pg, /☰/, 'header,#top,.top', {w: 600, kinds: 'button'});
      await openUnit(pg, UNIT); await toText(pg);
      R.s['uz_unit_' + t] = await texts(pg, 'body'); await P.shot(pg, 'unit');
      // chế độ tối: bấm nút giao diện tới khi nền tối
      let lum = await bg(pg); let n = 0;
      while (lum > 0.4 && n < 3) { const b = await pg.$('#bTheme'); if (!b || !(await b.isVisible())) { await clickText(pg, /▾|⋯/, 'header,#top,.top', {w: 400, kinds: 'button'}); } await pg.click('#bTheme').catch(() => {}); await sleep(500); lum = await bg(pg); n++; }
      R.v['dark_lum_' + t] = Math.round(lum * 100) / 100; await P.shot(pg, 'toi');
      R.errs.push(...P.errs); await P.ctx.close();
    }
  } finally { await browser.close(); srv.close(); }
  R.miss = [...new Set(miss)].filter(u => !/favicon/.test(u)).slice(0, 40);
  R.missBlob = R.miss.filter(u => u.startsWith('/_blob/')).length;
  return R;
}
module.exports = {thuThap};
if (require.main === module) {
  const [app, dir, out] = process.argv.slice(2);
  thuThap(app, dir, {anh: out}).then(R => { fs.writeFileSync(path.join(out, app + '.json'), JSON.stringify(R, null, 1)); console.log('xong', app, R.errs.length, 'lỗi'); });
}
