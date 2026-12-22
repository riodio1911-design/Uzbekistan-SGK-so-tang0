/* Phép thử của k-vh11-c: Gửi GV & Quản lý lớp (K2) + Lớp III (cấu hình con đường theo lớp, AI chọn con đường, tư liệu dẫn nhập, con đường 4, cổng nhân vật).
   node khung/_thu/k-vh11-c/thu.js [khung/dist/vanhoc11] [--anh <thư mục>]
   Dùng mock.js của parity + LỚP KIỂM QUYỀN đơn giản (giống luật CAPABILITIES): HS chỉ ghi qa/sub/wall/<mình>, data/users/<mình>/*, grp/*, tạo/xoá anon của mình;
   HS không đọc được bộ sưu tập qa/sub/ans/anon. GV = canEdit ghi được mọi thứ trừ data/users/<người khác>. Chạy 1280×800 và 390×844. Mã thoát 1 nếu có ✗. */
const {chromium} = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const MOCK = require('../parity/mock.js');
const DIR = path.resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.join(__dirname, '../../dist/vanhoc11'));
const ai = process.argv.indexOf('--anh'); const ANH = ai > 0 ? process.argv[ai + 1] : path.join(__dirname, '_anh'); fs.mkdirSync(ANH, {recursive: true});
const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg'};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const R = []; const ok = (name, v, info = '') => { R.push([name, !!v]); console.log(`${v ? '✓' : '✗'} ${name}${info ? ' — ' + info : ''}`); };
function serve(dir) { return new Promise(res => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const p = path.join(dir, u === '/' ? 'index.html' : u); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': MIME[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); }); s.listen(0, '127.0.0.1', () => res({s, base: `http://127.0.0.1:${s.address().port}/`})); }); }

/* lớp kiểm quyền: bọc db của mock */
function QUYEN() {
  const orig = window.claude.use; const P = window.__PERM = [];
  window.claude.use = async n => {
    const c = await orig(n); if (n !== 'db' || !c) return c;
    const role = () => window.__ROLE || 'hs', me = () => role() === 'gv' ? 'u_gv' : (window.__UID || 'u_hs1');
    const OWN = '__mockown';
    const own = () => { try { return JSON.parse(localStorage.getItem(OWN) || '{}'); } catch (e) { return {}; } };
    const deny = (op, p) => { P.push(op + ' ' + p); const e = new Error('permission_denied ' + p); e.code = 'permission_denied'; throw e; };
    const canW = (p, op) => {
      const [c0, id, , who] = p.split('/');
      if (c0 === 'data') return p.split('/')[2] === me();
      if (role() === 'gv') return true;
      if (['qa', 'sub', 'wall'].includes(c0)) return id === me();
      if (c0 === 'grp') return true;
      if (c0 === 'anon') { const o = own()[p]; return op === 'set' ? (!o || o === me()) : o === me(); }
      return false;
    };
    const canRcol = c0 => role() === 'gv' || !['qa', 'sub', 'ans', 'anon'].includes(c0);
    const canRdoc = p => { const [c0, id] = p.split('/'); if (c0 === 'data') return p.split('/')[2] === me(); if (role() === 'gv') return true; if (['qa', 'sub', 'ans'].includes(c0)) return id === me(); if (c0 === 'anon') return false; return true; };
    const wrapDoc = (d, p) => ({...d,
      get: async () => canRdoc(p) ? d.get() : deny('read', p),
      set: async (x, o) => { if (!canW(p, 'set')) deny('set', p); const ow = own(); if (p.startsWith('anon/') && !ow[p]) { ow[p] = me(); localStorage.setItem(OWN, JSON.stringify(ow)); } return d.set(x, o); },
      update: async x => canW(p, 'set') ? d.update(x) : deny('update', p),
      delete: async () => canW(p, 'del') ? d.delete() : deny('delete', p),
      onSnapshot: (f, e) => canRdoc(p) ? d.onSnapshot(f, e) : (e && e({code: 'permission_denied'}), () => {})});
    return {doc: p => wrapDoc(c.doc(p), p), collection: col => { const cc = c.collection(col); return {...cc, get: async () => canRcol(col) ? cc.get() : deny('list', col), doc: id => wrapDoc(cc.doc(id), col + '/' + id)}; }};
  };
}

(async () => {
  const {s, base} = await serve(DIR); const br = await chromium.launch(); const errs = [];
  for (const [w, h, tag] of [[1280, 800, 'd'], [390, 844, 'm']]) {
    console.log(`\n=== ${w}×${h} ===`);
    const ctx = await br.newContext({viewport: {width: w, height: h}});
    await ctx.route(/fonts\.g|cdnjs|cloudflarestream|ytimg|youtube/, r => r.abort());
    await ctx.addInitScript(`(${MOCK.toString()})();(${QUYEN.toString()})();`);
    const page = async (role, uid, t) => { const pg = await ctx.newPage(); await pg.addInitScript(`window.__ROLE=${JSON.stringify(role)};window.__UID=${JSON.stringify(uid || '')};`);
      pg.on('pageerror', e => errs.push(`[${tag}-${t}] ${e.message.split('\n')[0]}`)); pg.on('dialog', d => { errs.push(`[${tag}-${t}] hộp thoại trình duyệt: ${d.type()}`); d.dismiss().catch(() => {}); });
      pg.on('console', m => { if (m.type() === 'error' && !/Failed to load|net::|ERR_/.test(m.text())) errs.push(`[${tag}-${t}] ${m.text().slice(0, 160)}`); });
      await pg.goto(base); await sleep(2600); return pg; };
    const DB = pg => pg.evaluate(() => JSON.parse(localStorage.getItem('__mockdb') || '{}'));
    const txt = (pg, sel) => pg.evaluate(s => [...document.querySelectorAll(s)].map(e => e.innerText).join('\n'), sel).catch(() => '');
    const clickT = async (pg, re, scope = 'body', wt = 700) => { const ok = await pg.evaluate(([src, f, sc]) => { const re = new RegExp(src, f); const L = [...document.querySelectorAll(sc)].flatMap(x => [...x.querySelectorAll('button,a,label,[role=button]')]).filter(e => e.getClientRects().length && re.test(e.innerText || e.title || '')); L.sort((a, b) => a.innerText.length - b.innerText.length); if (!L[0]) return false; L[0].scrollIntoView({block: 'center'}); L[0].click(); return true; }, [re.source, re.flags, scope]); await sleep(wt); return ok; };
    const ovx = pg => pg.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    const U = 'c03-l02';

    /* 1. GV: Quản lý lớp + Giao bài */
    const gv = await page('gv', '', 'gv');
    await gv.evaluate(() => KH.go('cls', {id: 'c03-l02'})); await sleep(2000);
    ok('GV: nút ⚙ Quản lý lớp', await clickT(gv, /Quản lý lớp/, '#main'));
    await gv.fill('#clNew', '11A1'); await clickT(gv, /Thêm lớp/, 'dialog[open]', 1200);
    let db = await DB(gv); const rid = Object.keys(db).find(k => k.startsWith('roster/') && db[k].name === '11A1');
    ok('roster/<id> công khai được tạo (không dùng prompt)', !!rid, rid);
    ok('Quản lý lớp có trình độ / thời lượng / ghi chú', /Cơ bản|Nâng cao/.test(await txt(gv, 'dialog[open]')) && !!(await gv.$('dialog[open] input[data-ce="note"]')));
    await gv.fill('dialog[open] input[data-ce="note"]', 'Lớp chăm, ít phát biểu'); await sleep(1300);
    db = await DB(gv); ok('ghi chú lớp chỉ ở data/users/<gv>/cls (riêng tư)', JSON.stringify(db['data/users/u_gv/cls'] || {}).includes('ít phát biểu') && !JSON.stringify(db[rid]).includes('ít phát biểu'));
    await gv.evaluate(() => document.querySelector('#dlg').close()); await sleep(900);
    const cid = rid.split('/')[1];
    await gv.selectOption('#cc', cid).catch(() => {}); await sleep(1800);
    ok('GV: nút Giao bài cho lớp', await clickT(gv, /Giao bài/, '#main', 900));
    await gv.fill('#asDue', '2027-01-15').catch(() => {}); await gv.fill('#asMsg', 'Đọc trang 20–30'); await clickT(gv, /^📌 Giao bài$/, 'dialog[open]', 1500);
    db = await DB(gv); ok('roster ghi bài đang học + hạn + lời dặn', db[rid]?.cur === U && db[rid]?.due && db[rid]?.msg === 'Đọc trang 20–30');

    /* 2. HS: chọn lớp, thấy bài được giao, hỏi ẩn danh / kèm tên, nộp bài */
    const hs = await page('hs', 'u_hs1', 'hs');
    await hs.evaluate(u => KH.go('unit', {id: u}), U); await sleep(1500);
    await hs.evaluate(() => { KH.openTab('in'); }); await sleep(900);
    ok('HS: tab Gửi GV có "Lớp của em"', /Lớp của em/.test(await txt(hs, '#pane')));
    await hs.selectOption('#pane select[data-g="cls"]', cid).catch(() => {}); await sleep(1200);
    let p = await txt(hs, '#pane');
    ok('HS thấy lớp đang học + hạn nộp + lời dặn', /đang học/.test(p) && /hạn nộp/.test(p) && /Đọc trang 20–30/.test(p));
    db = await DB(hs); ok('mycls lưu data/users/<hs>/mycls', db['data/users/u_hs1/mycls']?.id === cid);
    await hs.fill('#pane textarea[data-g="qfree"]', 'CAU_AN_DANH_1'); await clickT(hs, /Gửi câu hỏi/, '#pane', 1200);
    db = await DB(hs); const an = Object.entries(db).find(([k, v]) => k.startsWith('anon/') && v.q === 'CAU_AN_DANH_1');
    ok('câu ẩn danh ghi anon/<id>, không có uid/tên', !!an && !JSON.stringify(an).includes('u_hs1') && !JSON.stringify(an).includes('Học sinh Thử'), an?.[0]);
    ok('qa/<hs> không chứa câu ẩn danh', !JSON.stringify(db['qa/u_hs1'] || {}).includes('CAU_AN_DANH_1'));
    await hs.fill('#pane textarea[data-g="qfree"]', 'CAU_AN_DANH_2'); await clickT(hs, /Gửi câu hỏi/, '#pane', 1000);
    await hs.fill('#pane textarea[data-g="qfree"]', 'CAU_KEM_TEN'); await hs.uncheck('#pane input[data-g="qanon"]'); await clickT(hs, /Gửi câu hỏi/, '#pane', 1200);
    db = await DB(hs); ok('câu kèm tên ghi qa/<hs> {name, cls, items}', (db['qa/u_hs1']?.items || []).some(x => x.q === 'CAU_KEM_TEN') && db['qa/u_hs1']?.cls === cid);
    // hỏi từ đoạn chọn (hộp thoại)
    await hs.evaluate(() => KH.askTeacher({text: 'Đoạn trích thử', k: '25:3'})); await sleep(500);
    await hs.fill('#aq', 'CAU_TU_DOAN'); await hs.click('#aok'); await sleep(1300);
    db = await DB(hs); ok('Hỏi giáo viên từ đoạn chọn: ẩn danh thật', Object.entries(db).some(([k, v]) => k.startsWith('anon/') && v.q === 'CAU_TU_DOAN' && v.quote === 'Đoạn trích thử'));
    await hs.evaluate(() => document.querySelector('#dlg').open && document.querySelector('#dlg').close()); await hs.evaluate(() => KH.openTab('in')); await sleep(600);
    // bài nộp cũ từ máy khác phải còn
    await hs.evaluate(() => { const d = JSON.parse(localStorage.getItem('__mockdb')); d['sub/u_hs1'] = {items: [{id: 'old1', u: 'x', title: 'BAI_CU', text: 'BAI_CU', t: 1}], units: {'c01-l01': {at: 1, items: [{k: 'x:1', title: 'CU2', text: 'CU2'}]}}}; localStorage.setItem('__mockdb', JSON.stringify(d)); });
    ok('Báo cáo học tập: Hoạt động x/y + 🟡🟢🔴 + con đường', /Hoạt động \d+\/\d+/.test(await txt(hs, '#pane')) && /con đường/.test(await txt(hs, '#pane')));
    ok('có ô Lời nhắn cho giáo viên', /Lời nhắn/.test(await txt(hs, '#pane')));
    await hs.evaluate(() => { const d = document.querySelector('#pane details'); if (d) d.open = true; }); await sleep(200);
    await hs.fill('#pane input[data-g="xt"]', 'BAI_MOI'); await hs.fill('#pane textarea[data-g="xx"]', 'Nội dung BAI_MOI'); await hs.fill('#pane textarea[data-g="note"]', 'LOI_NHAN');
    await clickT(hs, /Nộp cho giáo viên/, '#pane', 1500);
    db = await DB(hs); const sb = db['sub/u_hs1'] || {};
    ok('sub/<hs>.units[bài] có bài, lời nhắn, báo cáo', sb.units?.[U]?.items?.some(x => x.title === 'BAI_MOI') && sb.units[U].note === 'LOI_NHAN' && sb.units[U].rep?.acts);
    ok('không mất bài nộp cũ (items + bài khác)', JSON.stringify(sb).includes('BAI_CU') && JSON.stringify(sb).includes('CU2'));
    ok('HS không đọc được hộp câu hỏi của lớp (quyền)', await hs.evaluate(() => KH.cap.db.collection('qa').get().then(() => false, () => true)));
    ok('HS không ghi được roster (quyền)', await hs.evaluate(() => KH.cap.db.doc('roster/x').set({name: 'x'}).then(() => false, () => true)));
    if (tag === 'm') ok('390: tab Gửi GV không tràn ngang', (await ovx(hs)) <= 1);
    await hs.screenshot({path: path.join(ANH, tag + '-hs-gui.png')});

    /* 3. GV: hộp câu hỏi, trả lời chung/riêng, ghim FAQ, AI gom nhóm, đưa vào slide; bài nộp + nhận xét */
    await gv.reload(); await sleep(2600); await gv.evaluate(() => KH.go('cls', {id: 'c03-l02'})); await sleep(2000);
    await clickT(gv, /Hộp câu hỏi/, '#main', 1500);
    let q = await txt(gv, '#cbody');
    ok('GV thấy câu ẩn danh + kèm tên của lớp', /CAU_AN_DANH_1/.test(q) && /CAU_KEM_TEN/.test(q) && /Ẩn danh/.test(q));
    ok('có ✦ AI gom nhóm câu hỏi + Đưa vào slide', /AI gom nhóm/.test(q) && /Đưa vào slide/.test(q));
    await gv.evaluate(() => { const r = [...document.querySelectorAll('#cbody .ql-q')].find(x => /CAU_AN_DANH_1/.test(x.innerText)); r.querySelector('[data-ql="reply"]').click(); }); await sleep(600);
    await gv.fill('#rta', 'TRA_LOI_CHUNG'); await gv.click('#rOk'); await sleep(1300);
    db = await DB(gv); ok('trả lời câu ẩn danh → faq/<id> (chung cả lớp)', db['faq/' + an[0].split('/')[1]]?.a === 'TRA_LOI_CHUNG');
    await gv.evaluate(() => { const r = [...document.querySelectorAll('#cbody .ql-q')].find(x => /CAU_KEM_TEN/.test(x.innerText)); r.querySelector('[data-ql="reply"]').click(); }); await sleep(600);
    await gv.fill('#rta', 'TRA_LOI_RIENG'); await gv.check('#rPin'); await gv.click('#rOk'); await sleep(1500);
    db = await DB(gv); ok('trả lời riêng → ans/<hs>; ghim → faq/q_*', JSON.stringify(db['ans/u_hs1'] || {}).includes('TRA_LOI_RIENG') && Object.keys(db).some(k => k.startsWith('faq/q_u_hs1_')));
    await gv.evaluate(() => { const r = [...document.querySelectorAll('#cbody .ql-q')].find(x => /CAU_AN_DANH_2/.test(x.innerText)); r.querySelector('[data-ql="tosq"]').click(); }); await sleep(1200);
    ok('Đưa câu hỏi vào slide → CL.v.sq', await gv.evaluate(() => (KH.CL.v.sq || []).some(x => x.text === 'CAU_AN_DANH_2')));
    await clickT(gv, /Bài nộp/, '#main', 1500); await gv.evaluate(() => document.querySelectorAll('#cbody details').forEach(d => d.open = true)); await sleep(300);
    q = await txt(gv, '#cbody'); ok('GV thấy bài nộp + báo cáo + lời nhắn', /BAI_MOI/.test(q) && /Hoạt động \d+\/\d+/.test(q) && /LOI_NHAN/.test(q));
    ok('có Nhận xét gửi học sinh + AI gợi ý ý chính', /Nhận xét gửi học sinh/.test(q) && /AI gợi ý ý chính/.test(q));
    await gv.fill('[data-qlfb="u_hs1"]', 'NHAN_XET_BAI'); await gv.click('[data-ql="fb"][data-sid="u_hs1"]'); await sleep(1200);
    db = await DB(gv); ok('nhận xét → ans/<hs>.items["sub:<bài>"]', db['ans/u_hs1']?.items?.['sub:' + U]?.a === 'NHAN_XET_BAI');
    await gv.click('[data-ql="tosw"][data-mode="anon"]').catch(() => {}); await sleep(1000);
    ok('Đưa bài làm vào slide (ẩn tên) → CL.v.sw', await gv.evaluate(() => (KH.CL.v.sw || []).some(x => !x.name)));
    await gv.screenshot({path: path.join(ANH, tag + '-gv-bainop.png')});

    /* 4. HS thấy trả lời; rút lại câu chưa trả lời */
    await hs.reload(); await sleep(2600); await hs.evaluate(u => KH.go('unit', {id: u}), U); await sleep(1200); await hs.evaluate(() => KH.openTab('in')); await sleep(1500);
    p = await txt(hs, '#pane');
    ok('HS thấy trả lời chung, trả lời riêng, nhận xét bài nộp', /TRA_LOI_CHUNG/.test(p) && /TRA_LOI_RIENG/.test(p) && /NHAN_XET_BAI/.test(p));
    ok('nút Rút lại cho câu chưa trả lời', /Rút lại/.test(p));
    await clickT(hs, /Rút lại/, '#pane', 600); await clickT(hs, /^Rút lại$/, 'dialog.ql-hoi', 1200);
    db = await DB(hs); ok('Rút lại → xoá anon/<id> (HS xoá được câu của mình)', !Object.values(db).some(v => v && v.q === 'CAU_AN_DANH_2'));

    /* 5. Bức tường lớp: GV ẩn / duyệt; HS không thấy bài bị ẩn */
    await hs.evaluate(([U]) => { const d = JSON.parse(localStorage.getItem('__mockdb')); d['wall/u_hs2'] = {name: 'Bạn B', cls: d['data/users/u_hs1/mycls'].id, items: {'25:3': {text: 'TUONG_B', t: 2, u: U}}}; d['wall/u_hs3'] = {name: 'Bạn C', cls: d['data/users/u_hs1/mycls'].id, items: {'25:3': {text: 'TUONG_C', t: 3, u: U}}}; localStorage.setItem('__mockdb', JSON.stringify(d)); }, [U]);
    await hs.evaluate(U => { KH.R.AW['25:3'] = {text: 'cua em', sh: true, u: U, t: 1}; }, U);
    await clickT(gv, /Bức tường lớp/, '#main', 1500);
    ok('GV: Bức tường lớp theo hoạt động', /TUONG_B/.test(await txt(gv, '#cbody')) && /TUONG_C/.test(await txt(gv, '#cbody')));
    await gv.evaluate(() => { const r = [...document.querySelectorAll('#cbody .ql-q')].find(x => /TUONG_C/.test(x.innerText)); r.querySelector('[data-ql="whide"]').click(); }); await sleep(1200);
    db = await DB(gv); ok('ẩn → cfg/wall.an', Object.keys(db['cfg/wall']?.an || {}).includes('u_hs3|25:3'));
    await hs.evaluate(U => KH.QL.openWall(KH.B.unitById[U]), U); await sleep(1500); const wt = await txt(hs, 'dialog[open]');
    ok('HS: tường hiện bài bạn B, không hiện bài đã ẩn', /TUONG_B/.test(wt) && !/TUONG_C/.test(wt));
    await hs.evaluate(() => document.querySelector('#dlg').close());

    /* 6. Bảng nhóm + điều phối */
    await gv.evaluate(([U, c]) => { const d = JSON.parse(localStorage.getItem('__mockdb')); d[`grp/${U}_25-3_2@${c}`] = {text: 'BANG_NHOM_2', by: 'B', t: 5}; localStorage.setItem('__mockdb', JSON.stringify(d)); }, [U, cid]);
    await clickT(gv, /Bảng nhóm/, '#main', 1800); await sleep(800);
    q = await txt(gv, '#cbody'); ok('GV: Bảng điều phối nhóm + bảng chung của nhóm (thời gian thực)', /Bảng điều phối nhóm/.test(q) && /BANG_NHOM_2/.test(q));
    await gv.fill('[data-gxr="1"]', 'Phe ủng hộ').catch(() => {}); await gv.fill('[data-gxf="2"]', 'NX_NHOM_2').catch(() => {}); await clickT(gv, /Lưu điều phối/, '#cbody', 1200);
    db = await DB(gv); const gx = db[`cfg/gx_${U}_25-3@${cid}`]; ok('Lưu điều phối → cfg/gx_<bài>_<k>@<lớp>', gx?.roles?.['1'] === 'Phe ủng hộ' && gx?.fb?.['2'] === 'NX_NHOM_2');
    if (tag === 'm') ok('390: Lớp học số (bảng nhóm) không tràn ngang', (await ovx(gv)) <= 1);
    await gv.screenshot({path: path.join(ANH, tag + '-gv-nhom.png')});

    /* 7. Lớp III: cấu hình con đường theo lớp, Bỏ, AI chọn, tư liệu dẫn nhập, con đường 4, cổng nhân vật */
    await gv.evaluate(u => { KH.go('unit', {id: u}); }, U); await sleep(1500); await gv.evaluate(() => KH.openTab('path')); await sleep(900);
    p = await txt(gv, '#pane');
    ok('GV: "Cấu hình bài này cho [lớp]" + ✕ Bỏ con đường + ✨ AI chọn con đường', /Cấu hình bài này cho/.test(p) && /Bỏ con đường/.test(p) && /AI chọn con đường/.test(p));
    const n0 = await gv.evaluate(() => document.querySelectorAll('#pane .card[data-path]').length);
    await gv.evaluate(() => [...document.querySelectorAll('#pane [data-delp]')].at(-1).click()); await sleep(1500);
    db = await DB(gv); ok('Bỏ con đường lưu cfg/<bài>@<lớp> (riêng lớp)', (db[`cfg/${U}@${cid}`]?.del || []).length === 1 && !db[`cfg/${U}`], JSON.stringify(db[`cfg/${U}@${cid}`]));
    ok('thẻ con đường giảm', (await gv.evaluate(() => document.querySelectorAll('#pane .card[data-path]').length)) === n0 - 1);
    await gv.evaluate(() => { window.claude.use('sample').then(S => { S.json = async () => [{n: 1, page: 25, quote: 'x', why: 'Đọc kỹ'}, {n: 3, page: 26, quote: 'y', why: 'Nghe'}, {n: 4, page: 26, quote: 'z', why: 'Ngắm chữ'}]; }); KH.cap.sample.json = async () => [{n: 1, page: 25, quote: 'x', why: 'Đọc kỹ'}, {n: 3, page: 26, quote: 'y', why: 'Nghe'}, {n: 4, page: 26, quote: 'z', why: 'Ngắm chữ'}]; });
    await clickT(gv, /AI chọn con đường/, '#pane', 1800);
    db = await DB(gv); const cf = db[`cfg/${U}@${cid}`] || {};
    ok('✨ AI chọn con đường → hooks + del (by: ai)', cf.by === 'ai' && Object.keys(cf.hooks || {}).length === 3 && cf.del.length === 4);
    { const L = await gv.evaluate(() => [...document.querySelectorAll('#pane .card[data-path]')].map(c => +c.dataset.path).sort().join(',')); ok('tab chỉ còn 3 con đường AI chọn', L === '1,3,4', L); }
    await clickT(gv, /Tư liệu dẫn nhập/, '#pane', 900);
    await gv.fill('#wT', 'DAN_NHAP_THU'); await gv.selectOption('#wTy', 'link'); await gv.fill('#wU', 'https://example.org/tu-lieu'); await gv.fill('#wC', 'Nguồn thử'); await gv.click('#wAdd'); await sleep(300);
    await gv.uncheck('#wAi'); await gv.click('#wOk'); await sleep(1500);
    db = await DB(gv); ok('tư liệu dẫn nhập → cfg/<bài>@<lớp>.world (không AI)', db[`cfg/${U}@${cid}`]?.world?.text === 'DAN_NHAP_THU' && db[`cfg/${U}@${cid}`].world.ai === false && db[`cfg/${U}@${cid}`].world.items.length === 1);
    // HS của lớp này thấy cấu hình riêng của lớp
    await hs.reload(); await sleep(2800); await hs.evaluate(u => KH.go('unit', {id: u}), U); await sleep(1600); await hs.evaluate(() => KH.openTab('path')); await sleep(900);
    ok('HS lớp ấy thấy đúng cấu hình lớp (3 con đường) + nhãn tư liệu', (await hs.evaluate(() => [...document.querySelectorAll('#pane .card[data-path]')].map(c => +c.dataset.path).sort().join(','))) === '1,3,4' && /tư liệu dẫn nhập/i.test(await txt(hs, '#pane')));
    const ai0 = await hs.evaluate(() => window.__AI);
    await hs.evaluate(() => document.querySelector('#pane .card[data-path="1"]').click()); await sleep(1300);
    const d1 = await txt(hs, 'dialog[open]');
    ok('Con đường 1: HS thấy tư liệu của thầy cô; chế độ không AI không gọi AI', /DAN_NHAP_THU/.test(d1) && /Thầy cô dẫn em/.test(d1) && (await hs.evaluate(() => window.__AI)) === ai0);
    await hs.evaluate(() => document.querySelector('#dlg').close());
    await hs.evaluate(() => document.querySelector('#pane .card[data-path="4"]').click()); await sleep(1500);
    const d4 = await txt(hs, 'dialog[open]');
    ok('Con đường 4: thẻ "Lời hay, ý đẹp" + Câu/khổ thơ để khám phá + Khám phá', /Lời hay, ý đẹp/i.test(d4) && /Câu\/khổ thơ để khám phá/.test(d4) && /Khám phá/.test(d4));
    await hs.evaluate(() => document.querySelector('#dlg [data-lx]')?.click()); await sleep(300); await hs.evaluate(() => document.querySelector('#dlg [data-lxw]')?.click()); await sleep(300);
    ok('lời bình chỉ mở sau khi HS tự viết cảm nhận', await hs.evaluate(() => document.querySelector('#dlg [data-lxwt]')?.hidden === true));
    await hs.evaluate(() => document.querySelector('#dlg').close());
    // cổng "Em đã đọc đoạn gốc" (V-04) — mở con đường 2 trực tiếp
    await hs.evaluate(u => KH.ai.openPath(2, KH.ai.plan(KH.B.unitById[u])[0]?.k), U); await sleep(800);
    ok('V-04 giữ: cổng "Em đã đọc đoạn gốc" khoá nhân vật', /Em đã đọc đoạn gốc/.test(await txt(hs, 'dialog[open]')) && await hs.evaluate(() => [...document.querySelectorAll('#dlg [data-nv], #dlg #nvgo')].every(b => b.disabled)));
    await hs.evaluate(() => document.querySelector('#dlg').close());
    // GV mở tab Gửi GV
    await gv.evaluate(() => KH.openTab('in')); await sleep(800);
    ok('GV ở tab Gửi GV: "Bạn đang là giáo viên" + Mở Lớp học số', /Bạn đang là giáo viên/.test(await txt(gv, '#pane')) && /Mở Lớp học số/.test(await txt(gv, '#pane')));
    if (tag === 'm') ok('390: tab Trải nghiệm GV không tràn ngang', (await ovx(gv)) <= 1);
    await gv.screenshot({path: path.join(ANH, tag + '-gv-path.png')});
    const perm = await hs.evaluate(() => window.__PERM); ok('HS không gặp lỗi quyền trong luồng thường', !perm.length, perm.join(' | '));
    await ctx.close();
  }
  ok('không lỗi trang / không hộp thoại trình duyệt', !errs.length, errs.slice(0, 6).join(' | '));
  await br.close(); s.close();
  const bad = R.filter(x => !x[1]).length; console.log(`\n${R.length - bad}/${R.length} đạt`); process.exit(bad ? 1 : 0);
})();
