/* LIVE — two-screen classroom over the `room` capability (shared by Adabiyot 11 and Falsafa).
   Three roles, three named rooms:
   - presenter (projector window): joins `c-<code>` (students) and `k-<key>` (teacher console)
   - console (teacher's phone / laptop window): joins `k-<key>`; the key is never shown on the projector
   - student (phone): joins `c-<code>`; answers the current checkpoint through its own presence
   Everything travels as presence (absolute state, handed to late joiners); commands from the console are a short
   numbered queue in the console's presence, so nothing depends on event-topic permissions. */
(function () {
  const L = {lang: () => 'vi', aiAsk: null, title: '', bookUrl: ''};
  const tx = (vi, uz) => (L.lang() === 'uz' ? uz : vi);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const ABC = 'abcdefghjkmnpqrstuvwxyz23456789';
  const rid = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => ABC[b % ABC.length]).join('');
  const BAD = new RegExp('[' + [[0, 8], [11, 31], [127, 159], [173, 173], [0x200b, 0x200f], [0x2028, 0x202e], [0x2060, 0x206f], [0xfeff, 0xfeff]].map(([a, b]) => String.fromCharCode(a) + '-' + String.fromCharCode(b)).join('') + ']', 'g');
  const cut = (s, n) => { s = String(s ?? '').replace(BAD, '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  let roomNs;
  const R = async () => { if (roomNs === undefined) { try { roomNs = window.claude && await window.claude.use('room'); } catch (e) { roomNs = null; } } return roomNs || null; };
  const join = async name => { const r = await R(); if (!r) return null; try { return await r.join(name); } catch (e) { return null; } };

  // ---------------- presenter side ----------------
  async function host(opt) {
    let code = rid(5); while (!/\d/.test(code) || !/[a-z]/.test(code)) code = rid(5); const key = rid(16); // mã lớp luôn có cả chữ và số: dễ đọc, không trùng một từ
    const [cr, kr] = await Promise.all([join('c-' + code), join('k-' + key)]);
    if (!cr || !kr) { cr?.leave(); kr?.leave(); return null; }
    const seen = {}; let q = null, onAns = () => {}, last = '', lastS = null; const loc = new Set(); let win = null;
    const count = () => {
      const peers = cr.peers().filter(p => !p.sameTab), n = (q?.opts || []).length, cnt = Array(n).fill(0);
      if (q) for (const p of peers) { const a = p.presence || {}; if (a.qa === q.id && Number.isInteger(a.ai) && a.ai >= 0 && a.ai < n) cnt[a.ai]++; }
      return {cnt, tot: cnt.reduce((x, y) => x + y, 0), here: peers.length};
    };
    cr.onPeers(() => { const c = count(); const s = JSON.stringify(c); if (s !== last) { last = s; onAns(c); } });
    kr.onPeers(ch => {
      for (const p of ch.peers) {
        if (p.sameTab) continue; const pr = p.presence || {};
        if (pr.role !== 'ctl' || !Array.isArray(pr.cmd)) continue;
        for (const c of pr.cmd) { if (!c || !(c.n > (seen[p.peer] || 0))) continue; seen[p.peer] = c.n; try { opt.onCmd(String(c.a || ''), c.v); } catch (e) {} }
      }
      opt.onConsole?.(!!(win && !win.closed) || ch.peers.some(p => !p.sameTab && (p.presence || {}).role === 'ctl'));
    });
    const H = {
      code, key,
      consoleUrl: () => `${L.bookUrl}#ctl/${key}`,
      joinUrl: () => `${L.bookUrl}#live/${code}`,
      state(s) {
        // presence is capped at 4 KiB of JSON: shed the least useful parts first, never the whole state
        const sz = o => new TextEncoder().encode(JSON.stringify({role: 'pres', s: o})).length;
        if (sz(s) > 3900) s = {...s, no: cut(s.no, 160), nx: cut(s.nx, 60)};
        if (sz(s) > 3900) s = {...s, route: (s.route || []).slice(-2)};
        if (sz(s) > 3900 && s.mp) s = {...s, mp: {...s.mp, g: s.mp.g.map(x => cut(x, 12))}};
        if (sz(s) > 3900) s = {...s, mp: null, seen: ''};
        lastS = s; loc.forEach(f => { try { f(s); } catch (e) {} });
        kr.presence({role: 'pres', s}).catch(() => {});
      },
      // teacher console in a second window of this browser: drawn from here, no page load (claude.ai refuses to load inside the viewer's popup)
      openWindow() {
        // a full-screen page lives in its own space (macOS) or covers the popup: leave full screen, then bring the console forward
        const front = w => { try { w.focus(); } catch (e) {} if (document.fullscreenElement) { try { const q = document.exitFullscreen(); q && q.catch && q.catch(() => {}); } catch (e) {} [150, 500, 1000].forEach(t => setTimeout(() => { try { w.closed || w.focus(); } catch (e) {} }, t)); } };
        if (win && !win.closed) { front(win); return true; }
        let w = null, D = null; try { w = window.open('', 'lvctl' + key, 'popup=yes,width=1100,height=820'); D = w && w.document; } catch (e) { D = null; }
        if (!D) { try { w && w.close(); } catch (e) {} return false; }
        D.open(); D.write('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title></title><style>html,body{margin:0;background:#0f1b2d}</style></head><body></body></html>'); D.close();
        D.title = tx('Màn giáo viên', 'Oʻqituvchi ekrani') + (L.title ? ' · ' + L.title : '');
        win = w; let sub = null;
        const chan = {
          send: (a, v) => { try { opt.onCmd(String(a || ''), v); } catch (e) {} },
          sub: fn => { sub = s => fn(s, true); loc.add(sub); fn(lastS, true); },
          leave: () => { if (sub) loc.delete(sub); sub = null; win = null; opt.onConsole?.(false); }
        };
        consoleUI(sheet(D), chan, () => { try { w.close(); } catch (e) {} });
        opt.onConsole?.(true);
        const t = setInterval(() => { if (w.closed) { clearInterval(t); chan.leave(); win = null; } }, 800);
        front(w);
        return true;
      },
      ask(nq) { q = nq ? {id: String(nq.id), text: cut(nq.text, 300), opts: nq.opts.map(o => cut(o, 90)).slice(0, 4)} : null; cr.presence({role: 'pres', q, t: cut(L.title, 80)}).catch(() => {}); last = ''; onAns(count()); },
      onAnswers(fn) { onAns = fn; fn(count()); },
      counts: count,
      stop() { cr.leave(); kr.leave(); try { win && !win.closed && win.close(); } catch (e) {} }
    };
    cr.presence({role: 'pres', q: null, t: cut(L.title, 80)}).catch(() => {});
    return H;
  }

  // ---------------- shared overlay ----------------
  function sheet(D = document) {
    if (!D.getElementById('lvcss')) {
      const st = D.createElement('style'); st.id = 'lvcss';
      st.textContent = `.lv{position:fixed;inset:0;z-index:200;background:#0f1b2d;color:#f3f1ea;font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;display:flex;flex-direction:column;overflow:auto}
.lv *{box-sizing:border-box}.lv button{font:inherit;cursor:pointer}.lv-top{display:flex;align-items:center;gap:10px;padding:12px 16px;background:#16263f;position:sticky;top:0}
.lv-top b{font-size:15px}.lv-top .sp{flex:1}.lv-x{border:0;background:#24395b;color:#fff;border-radius:999px;padding:6px 12px}
.lv-dot{width:9px;height:9px;border-radius:50%;background:#e4572e;display:inline-block}.lv-dot.on{background:#3cc47c}
.lv-body{padding:16px;display:grid;grid-template-columns:minmax(0,1fr);gap:14px;max-width:980px;width:100%;margin:0 auto}
.lv-card{background:#16263f;border-radius:14px;padding:14px 16px}.lv-card h3{margin:0 0 6px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#9fb3cf}
.lv-now{font-size:20px;font-weight:700}.lv-mut{color:#9fb3cf;font-size:13px}.lv-notes{white-space:pre-wrap}
.lv-nav{display:grid;grid-template-columns:1fr 1fr;gap:10px}.lv-nav button{border:0;border-radius:14px;padding:18px;font-size:20px;font-weight:700;background:#24395b;color:#fff}.lv-nav button.go{background:#1f8a70}
.lv-row{display:flex;flex-wrap:wrap;gap:8px}.lv-btn{border:1px solid #33507c;background:#1b2f4d;color:#fff;border-radius:10px;padding:9px 12px}.lv-btn.on{background:#e3b341;border-color:#e3b341;color:#1a1a1a}
.lv-bars{display:grid;gap:6px;margin:8px 0}.lv-bar{display:grid;grid-template-columns:minmax(0,1fr) 46px;gap:8px;align-items:center}
.lv-bar i{display:block;height:24px;border-radius:6px;background:#24395b;position:relative;overflow:hidden}.lv-bar i s{position:absolute;inset:0 auto 0 0;background:#4f8fdb;text-decoration:none}
.lv-bar i s.ok{background:#3cc47c}.lv-bar i em{position:relative;padding:0 8px;font-style:normal;font-size:13px;line-height:24px;white-space:nowrap}
.lv-br{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.lv-br button{border:2px solid #33507c;background:#1b2f4d;color:#fff;border-radius:12px;padding:12px 6px;font-weight:700}
.lv-br button.sug{border-color:#e3b341}.lv-br button.pick{background:#e3b341;color:#1a1a1a;border-color:#e3b341}.lv-br small{display:block;font-weight:400;font-size:11.5px;opacity:.8}
.lv-tm{font:700 30px/1 ui-monospace,Menlo,monospace}.lv-tm.neg{color:#ff8a6b}.lv-ai{white-space:pre-wrap;margin-top:8px}
.lv-st{max-width:560px;margin:0 auto;padding:18px;width:100%}.lv-q{font-size:20px;font-weight:700;margin:10px 0 16px}
.lv-opt{display:block;width:100%;text-align:left;border:2px solid #33507c;background:#16263f;color:#fff;border-radius:14px;padding:16px;margin:0 0 10px;font-size:17px}
.lv-opt.me{border-color:#e3b341;background:#3a3216}.lv-in{width:100%;padding:12px;border-radius:12px;border:1px solid #33507c;background:#0b1424;color:#fff;font-size:20px;letter-spacing:.2em;text-transform:lowercase}
@media(min-width:860px){.lv-body{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)}.lv-body .wide{grid-column:1/-1}}
.mt{display:flex;flex-wrap:wrap;min-width:0;max-width:100%;gap:14px 0;margin-top:6px}.mt-g{flex:1 1 auto;min-width:118px;max-width:100%;display:flex;flex-direction:column;gap:6px}
.mt-gh{font-size:12px;font-weight:700;color:var(--c);padding:0 8px 0 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mt-gh small{font-weight:400;color:#9fb3cf}
.mt-g.now .mt-gh{color:#fff}.mt-g.now .mt-gh::before{content:'▶ ';color:var(--c)}
.mt-ln{display:flex;align-items:center;position:relative;min-height:34px;padding-right:6px;overflow-x:auto;scrollbar-width:thin}.mt-ln::before{content:'';position:absolute;left:0;right:0;top:50%;height:6px;margin-top:-3px;background:var(--c);opacity:.35}
.mt-ln.done::before{opacity:1}.mt-g:first-child .mt-ln::before{left:12px}
.mt-s{all:unset;position:relative;z-index:1;width:22px;height:22px;border-radius:50%;background:#0f1b2d;border:4px solid var(--c);margin:0 5px 0 0;cursor:pointer;box-sizing:border-box;flex:none;display:grid;place-items:center;font-size:10px;font-weight:700;color:#fff}
.mt-s:focus-visible{outline:2px solid #fff;outline-offset:2px}.mt-s.seen{background:var(--c)}.mt-s.cp{width:26px;height:26px;border-radius:7px;font-size:12px}
.mt-s.cur{width:30px;height:30px;border-color:#fff;background:var(--c);box-shadow:0 0 0 4px rgba(255,255,255,.18),0 0 0 9px rgba(227,179,65,.25);animation:mtp 1.6s ease-in-out infinite}
@keyframes mtp{50%{box-shadow:0 0 0 4px rgba(255,255,255,.18),0 0 0 13px rgba(227,179,65,.05)}}
.mt-br{display:flex;align-items:center;gap:6px;margin-left:14px;font-size:11.5px;color:#9fb3cf;border-left:3px dashed var(--b);padding-left:8px;min-height:26px}
.mt-br .mt-s{width:16px;height:16px;border-width:3px;border-color:var(--b);margin:0}.mt-br .mt-s.seen{background:var(--b)}.mt-br .mt-s.cur{width:24px;height:24px}
.mt-br.off{opacity:.38}.mt-br.on{color:#fff;border-left-style:solid}
.mt-key{display:flex;flex-wrap:wrap;gap:12px;margin-top:10px;font-size:12px;color:#9fb3cf}.mt-key .mk{all:unset;display:inline-block;box-sizing:border-box;width:13px;height:13px;border-radius:50%;border:3px solid #9fb3cf;vertical-align:-2px;margin-right:4px}.mt-key .mk.f{background:#9fb3cf}.mt-key .mk.q{border-radius:3px}
@media(prefers-reduced-motion:reduce){.mt-s.cur{animation:none}}`;
      D.head.appendChild(st);
    }
    let el = D.getElementById('lvbox'); if (!el) { el = D.createElement('div'); el.id = 'lvbox'; el.className = 'lv'; D.body.appendChild(el); }
    el.hidden = false; return el;
  }
  const closeBox = () => { const el = document.getElementById('lvbox'); if (el) { el.hidden = true; el.innerHTML = ''; } };

  // ---------------- lesson map (metro) on the teacher console ----------------
  // S.mp = {v: variant name, g: [group label], s: [[group, title, branch '', 're', 'go', 'ex', checkpoint id or '', isCheckpoint]]}
  // S.at = deck index on screen, S.seen = deck indices already shown, S.rt = {cp: chosen branch}
  const MTC = ['#4f8fdb', '#3cc47c', '#e3b341', '#e4572e', '#b07ae6', '#2bb3c0', '#e07ab8', '#9fb3cf'], BRC = {re: '#ff9f43', go: '#9fb3cf', ex: '#b07ae6'};
  function metroHTML(S) {
    const P = S.mp; if (!P || typeof P.s !== 'string' || !P.s) return '';
    const C = Array.isArray(P.c) ? P.c : [], BR = {r: 're', g: 'go', e: 'ex'};
    const M = {v: P.v, g: Array.isArray(P.g) ? P.g : [], s: P.s.split(',').map(tk => { const m = /^([0-9a-z]+?)(?:([qrge])(\d+))?$/.exec(tk) || []; const g = parseInt(m[1] || '0', 36) || 0, ty = m[2], k = +m[3];
      return ty === 'q' ? [g, '', '', C[k] || '', 1] : ty ? [g, '', BR[ty], C[k] || '', 0] : [g, '', '', '', 0]; })};
    const sv = String(S.seen || ''), seen = new Set([...sv].map((c, i) => c === '1' ? i : -1).filter(i => i >= 0)), rt = S.rt || {}, at = S.at, curG = (M.s[at] || [])[0];
    const BN = {re: '🔁 ' + tx('Củng cố', 'Mustahkamlash'), go: '➡ ' + tx('Tiếp tục', 'Davom'), ex: '🚀 ' + tx('Mở rộng', 'Kengaytirish')};
    const stop = (i, cls, lab) => { const r = M.s[i], nm = `${tx('Slide', 'Slayd')} ${i + 1} · ${M.g[r[0]] || ''}${r[4] ? ' · ' + tx('điểm kiểm tra', 'nazorat') : ''}${i === at ? ' · ' + tx('đang chiếu', 'hozir') : ''}`; return `<button class="mt-s${cls}${seen.has(i) ? ' seen' : ''}${i === at ? ' cur' : ''}" data-c="goto" data-v="${i}" title="${esc(nm)}" aria-label="${esc(nm)}">${lab || ''}</button>`; };
    let n = 0; const groups = [];
    M.s.forEach((r, i) => { const g = +r[0] || 0; let G = groups.find(x => x.g === g); if (!G) { G = {g, main: [], br: {}}; groups.push(G); } if (r[2]) { const k = r[3] + '|' + r[2]; (G.br[k] = G.br[k] || {cp: r[3], p: r[2], ix: []}).ix.push(i); } else G.main.push(i); });
    const body = groups.map(G => {
      const c = MTC[G.g % MTC.length], done = G.main.length && G.main.every(i => seen.has(i) || i === at);
      const main = G.main.map(i => { n++; return stop(i, M.s[i][4] ? ' cp' : '', M.s[i][4] ? '?' : ''); }).join('');
      const brs = Object.values(G.br).map(b => { const ch = rt[b.cp], on = ch === b.p; return `<div class="mt-br ${on ? 'on' : ch ? 'off' : ''}" style="--b:${BRC[b.p] || '#9fb3cf'}">${b.ix.map(i => stop(i, '')).join('')}<span>${BN[b.p] || b.p}${on ? ' ✓' : ''}</span></div>`; }).join('');
      return `<div class="mt-g${G.g === curG ? ' now' : ''}" style="--c:${c}"><div class="mt-gh">${esc(M.g[G.g] || '')} <small>${G.main.length}</small></div><div class="mt-ln${done ? ' done' : ''}">${main}</div>${brs}</div>`;
    }).join('');
    const cur = M.s[at]; if (cur) cur[1] = S.t || '';
    return `<div class="lv-card wide"><h3>🚇 ${tx('Bản đồ bài học', 'Dars xaritasi')}${M.v ? ' · ' + esc(M.v) : ''} · ${seen.size}/${M.s.length} ${tx('slide đã chiếu', 'slayd koʻrsatildi')}</h3><div class="mt">${body}</div>
      <div class="mt-key"><span><b class="mk f"></b>${tx('đã chiếu', 'koʻrsatilgan')}</span><span><b class="mk"></b>${tx('chưa chiếu', 'hali yoʻq')}</span><span><b class="mk q"></b>${tx('điểm kiểm tra – rẽ nhánh', 'nazorat – tarmoq')}</span><span>${tx('Chạm một ga để chuyển màn chiếu tới slide đó', 'Bekatni bosing – ekran oʻsha slaydga oʻtadi')}</span></div>${cur ? `<p class="lv-mut" style="margin:8px 0 0">📍 ${esc(M.g[cur[0]] || '')} · ${esc(cur[1] || '')}</p>` : ''}</div>`;
  }

  // ---------------- teacher console ----------------
  async function openConsole(key) {
    const el = sheet(); let kr = null;
    el.innerHTML = `<div class="lv-top"><span class="lv-dot"></span><b>📱 ${tx('Màn giáo viên', 'Oʻqituvchi ekrani')}</b><span class="sp"></span><button class="lv-x" data-lx>✕</button></div><div class="lv-body"><div class="lv-card wide lv-mut">${tx('Đang kết nối với màn chiếu…', 'Ulanmoqda…')}</div></div>`;
    el.querySelector('[data-lx]').onclick = () => { kr?.leave(); closeBox(); };
    kr = await join('k-' + key);
    if (!kr) { el.querySelector('.lv-body').innerHTML = `<div class="lv-card wide">${tx('Không kết nối được. Trang này cần được mở trên claude.ai bằng tài khoản có quyền xem sách.', 'Ulanib boʻlmadi.')}</div>`; return; }
    let n = 0, Q = [];
    const chan = {
      send: (a, v) => { Q = [...Q, {n: ++n, a, v}].slice(-8); kr.presence({role: 'ctl', cmd: Q}).catch(() => {}); },
      sub: fn => kr.onPeers(ch => { const p = ch.peers.find(x => !x.sameTab && (x.presence || {}).role === 'pres'); fn(p ? p.presence.s : null, !!p); }),
      leave: () => kr.leave()
    };
    kr.presence({role: 'ctl', cmd: []}).catch(() => {});
    consoleUI(el, chan, closeBox);
  }
  function consoleUI(el, chan, onClose) {
    let tick = null;
    el.innerHTML = `<div class="lv-top"><span class="lv-dot"></span><b>📱 ${tx('Màn giáo viên', 'Oʻqituvchi ekrani')}</b><span class="sp"></span><button class="lv-x" data-lx>✕</button></div><div class="lv-body"><div class="lv-card wide lv-mut">${tx('Đang kết nối với màn chiếu…', 'Ulanmoqda…')}</div></div>`;
    el.querySelector('[data-lx]').onclick = () => { chan.leave(); clearInterval(tick); onClose(); };
    let S = null, conn = false, aiTxt = '', aiFor = '';
    const send = chan.send;
    const tm = () => { const t = S?.tm; if (!t) return ''; const left = t.run ? t.left - Math.round((Date.now() - t.at) / 1000) : t.left; const a = Math.abs(left); return `<span class="lv-tm${left < 0 ? ' neg' : ''}">${left < 0 ? '−' : ''}${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}</span>`; };
    const draw = () => {
      el.querySelector('.lv-dot').classList.toggle('on', conn);
      const body = el.querySelector('.lv-body');
      if (!S) { body.innerHTML = `<div class="lv-card wide lv-mut">${tx('Chưa thấy màn chiếu. Hãy để cửa sổ trình chiếu mở.', 'Taqdimot oynasi ochiq boʻlsin.')}</div>`; return; }
      const cp = S.cp, tot = cp ? cp.tot : 0;
      body.innerHTML = `<div class="lv-card wide"><h3>${tx('Đang chiếu', 'Hozir')} · ${S.i}/${S.n}${S.stage ? ' · ' + esc(S.stage) : ''}${S.blk ? ' · ◼ ' + tx('đang tắt màn', 'qora ekran') : ''}</h3><div class="lv-now">${esc(S.t)}</div><div class="lv-mut">${tx('Tiếp theo', 'Keyingi')}: ${esc(S.nx || '—')}</div></div>
      <div class="lv-nav wide"><button data-c="prev">‹ ${tx('Lùi', 'Orqaga')}</button><button class="go" data-c="next">${tx('Tiếp', 'Oldinga')} ›</button></div>
      ${metroHTML(S)}
      ${cp ? `<div class="lv-card wide"><h3>🧭 ${tx('Điểm kiểm tra', 'Nazorat nuqtasi')} · ${tot} ${tx('em đã trả lời', 'javob')} / ${S.here || 0} ${tx('đang kết nối', 'ulangan')}</h3><div>${esc(cp.q)}</div>
        <div class="lv-bars">${cp.opts.map((o, k) => `<div class="lv-bar"><i><s class="${cp.ok === k ? 'ok' : ''}" style="width:${tot ? Math.round(cp.cnt[k] / tot * 100) : 0}%"></s><em>${cp.ok === k ? '✓ ' : ''}${esc(o)}</em></i><b>${cp.cnt[k] || 0}</b></div>`).join('')}</div>
        <p class="lv-mut">${esc(cp.why || '')}</p>
        <div class="lv-br">${[['re', '🔁 ' + tx('Củng cố', 'Mustahkamlash'), cp.lab?.re], ['go', '➡ ' + tx('Tiếp tục', 'Davom'), cp.lab?.go], ['ex', '🚀 ' + tx('Mở rộng', 'Kengaytirish'), cp.lab?.ex]].map(([k, l, d]) => `<button data-c="br" data-v="${k}" class="${cp.sug === k ? 'sug' : ''}${cp.pick === k ? ' pick' : ''}">${l}${cp.sug === k ? ' ★' : ''}<small>${esc(d || '')}</small></button>`).join('')}</div>
        <div class="lv-row" style="margin-top:10px"><button class="lv-btn${cp.show ? ' on' : ''}" data-c="show">📊 ${tx('Hiện kết quả lên màn chiếu', 'Natijani koʻrsatish')}</button>${L.aiAsk ? `<button class="lv-btn" data-ai>✦ ${tx('AI gợi ý', 'AI maslahat')}</button>` : ''}</div>${aiFor === cp.id && aiTxt ? `<div class="lv-ai">${esc(aiTxt)}</div>` : ''}</div>` : ''}
      <div class="lv-card"><h3>📝 ${tx('Ghi chú', 'Izoh')}</h3><div class="lv-notes">${esc(S.no || tx('(không có ghi chú)', '—'))}</div></div>
      <div class="lv-card"><h3>⏱ ${tx('Thời gian', 'Vaqt')}</h3><div class="lv-row" style="align-items:center">${tm() || '<span class="lv-mut">—</span>'}<button class="lv-btn" data-c="timer">${S.tm?.run ? '⏸' : '▶'}</button><button class="lv-btn${S.blk ? ' on' : ''}" data-c="blk">◼ ${tx('Tắt màn', 'Qora')}</button><button class="lv-btn" data-c="join">👥 ${tx('Mã lớp', 'Sinf kodi')}</button></div>
        <p class="lv-mut">${tx('Mã cho học sinh', 'Oʻquvchilar kodi')}: <b style="font-size:18px;letter-spacing:.15em">${esc(S.code || '')}</b></p></div>
      ${(S.route || []).length ? `<div class="lv-card wide"><h3>🧭 ${tx('Lộ trình đã chọn', 'Tanlangan yoʻl')}</h3>${S.route.map(r => `<div class="lv-mut">${esc(r)}</div>`).join('')}</div>` : ''}`;
    };
    el.addEventListener('click', async e => {
      const b = e.target.closest('[data-c],[data-ai]'); if (!b) return;
      if (b.dataset.ai != null && S?.cp && L.aiAsk) { aiFor = S.cp.id; aiTxt = '…'; draw(); try { aiTxt = await L.aiAsk(S.cp, S); } catch (er) { aiTxt = '⚠ ' + (er?.message || ''); } draw(); return; }
      send(b.dataset.c, b.dataset.v ?? null);
    });
    tick = setInterval(() => { const t = el.querySelector('.lv-tm'); if (t && S?.tm?.run) t.outerHTML = tm(); }, 1000);
    chan.sub((s, c) => { s = s || null; conn = c; if (JSON.stringify(s) !== JSON.stringify(S)) { S = s; draw(); } else el.querySelector('.lv-dot').classList.toggle('on', conn); });
    draw();
  }

  // ---------------- student ----------------
  async function openStudent(code) {
    const el = sheet();
    const shell = inner => { el.innerHTML = `<div class="lv-top"><span class="lv-dot"></span><b>👥 ${tx('Lớp học trực tiếp', 'Jonli dars')}</b><span class="sp"></span><button class="lv-x" data-lx>✕</button></div><div class="lv-st">${inner}</div>`; el.querySelector('[data-lx]').onclick = () => { rr?.leave(); closeBox(); }; };
    let rr = null;
    if (!code) {
      shell(`<p>${tx('Nhập mã lớp trên màn chiếu', 'Ekrandagi sinf kodini kiriting')}</p><input class="lv-in" maxlength="19" autocomplete="off" autocapitalize="off" spellcheck="false"><p style="margin-top:12px"><button class="lv-btn" data-lgo>${tx('Vào lớp', 'Kirish')}</button></p>`);
      const inp = el.querySelector('.lv-in'); inp.focus();
      const go = () => { const v = inp.value.trim().toLowerCase().replace(/[\s-]/g, ''); if (/^[a-z0-9]{5}$/.test(v)) openStudent(v); else if (/^[a-z0-9]{16}$/.test(v)) openConsole(v); };
      el.querySelector('[data-lgo]').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
      return;
    }
    shell(`<p class="lv-mut">${tx('Đang vào lớp', 'Ulanmoqda')} <b>${esc(code)}</b>…</p>`);
    rr = await join('c-' + code);
    if (!rr) { shell(`<p>${tx('Không vào được lớp. Hãy mở sách trên claude.ai bằng tài khoản thầy/cô đã chia sẻ.', 'Ulanib boʻlmadi.')}</p>`); return; }
    let Qn = null, mine = {}, title = '';
    rr.presence({role: 'stu'}).catch(() => {});
    const draw = () => {
      const conn = !!rr.peers().find(p => !p.sameTab && (p.presence || {}).role === 'pres');
      if (!Qn) shell(`<p class="lv-mut">${esc(title)}</p><p class="lv-q">${conn ? tx('Đã vào lớp ✓ Chờ thầy/cô mở câu hỏi…', 'Siz sinfdasiz ✓ Savolni kuting…') : tx('Chưa thấy màn chiếu của thầy/cô…', 'Taqdimot topilmadi…')}</p>`);
      else { shell(`<p class="lv-mut">${esc(title)}</p><div class="lv-q">${esc(Qn.text)}</div>${Qn.opts.map((o, k) => `<button class="lv-opt${mine[Qn.id] === k ? ' me' : ''}" data-k="${k}">${esc(o)}</button>`).join('')}<p class="lv-mut">${mine[Qn.id] != null ? tx('Đã gửi ✓ Có thể đổi lựa chọn đến khi thầy/cô chuyển slide.', 'Yuborildi ✓') : tx('Chọn một đáp án. Câu trả lời không ghi tên.', 'Bitta javobni tanlang. Ism yozilmaydi.')}</p>`);
        el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { mine[Qn.id] = +b.dataset.k; rr.presence({role: 'stu', qa: Qn.id, ai: +b.dataset.k}).catch(() => {}); draw(); }); }
      el.querySelector('.lv-dot').classList.toggle('on', conn);
    };
    rr.onPeers(ch => { const p = ch.peers.find(x => !x.sameTab && (x.presence || {}).role === 'pres'); const q = p?.presence?.q; title = String(p?.presence?.t || ''); const ok = q && typeof q.id === 'string' && Array.isArray(q.opts) ? {id: q.id, text: String(q.text || ''), opts: q.opts.map(String).slice(0, 4)} : null; if (JSON.stringify(ok) !== JSON.stringify(Qn) || !el.querySelector('.lv-q')) { Qn = ok; draw(); } });
    draw();
  }

  // ---------------- routing ----------------
  function route(h) {
    h = h ?? (location.hash || '');
    let m = h.match(/^#ctl\/([a-z0-9]{16})$/); if (m) { openConsole(m[1]); return true; }
    m = h.match(/^#live(?:\/([a-z0-9]{5}))?$/); if (m) { openStudent(m[1] || ''); return true; }
    return false;
  }
  // suggestion from answers: `ok` = index of the right answer, or null for a self-check where option k scores k
  function suggest(cnt, ok, lab) {
    const tot = cnt.reduce((a, b) => a + b, 0); if (!tot) return {sug: 'go', why: tx('Chưa có câu trả lời nào.', 'Javob yoʻq.')};
    if (ok != null) {
      const p = cnt[ok] / tot;
      return p < .6 ? {sug: 're', why: tx(`Chỉ ${Math.round(p * 100)}% chọn đúng → nên củng cố.`, `${Math.round(p * 100)}% toʻgʻri → mustahkamlash.`)}
        : p >= .85 ? {sug: 'ex', why: tx(`${Math.round(p * 100)}% chọn đúng → có thể mở rộng.`, `${Math.round(p * 100)}% toʻgʻri → kengaytirish.`)}
          : {sug: 'go', why: tx(`${Math.round(p * 100)}% chọn đúng → tiếp tục theo giáo án.`, `${Math.round(p * 100)}% toʻgʻri → davom.`)};
    }
    const mx = cnt.length - 1, mean = cnt.reduce((a, c, k) => a + c * k, 0) / tot / (mx || 1), low = cnt[0] / tot;
    return low >= .4 || mean < .4 ? {sug: 're', why: tx(`${Math.round(low * 100)}% tự thấy chưa nắm → nên củng cố.`, `${Math.round(low * 100)}% tushunmadi → mustahkamlash.`)}
      : mean >= .75 ? {sug: 'ex', why: tx('Phần lớn lớp tự tin → có thể mở rộng.', 'Koʻpchilik ishonchli → kengaytirish.')}
        : {sug: 'go', why: tx('Lớp nắm ở mức vừa → tiếp tục theo giáo án.', 'Oʻrtacha → davom.')};
  }
  // Presence is capped at 4 KiB, so the map travels packed: one short token per slide, no titles.
  // rows: [{g: group index, cp: checkpoint id of a checkpoint slide, br: 're'|'go'|'ex', of: checkpoint id the branch hangs on}]
  function packMap(v, labels, rows) {
    const cps = []; const ci = id => { let k = cps.indexOf(id); if (k < 0) { cps.push(id); k = cps.length - 1; } return k; };
    const s = rows.map(r => (+r.g || 0).toString(36) + (r.br ? ({re: 'r', go: 'g', ex: 'e'}[r.br] || 'g') + ci(r.of) : r.cp ? 'q' + ci(r.cp) : '')).join(',');
    return {v: cut(v, 40), g: labels.map(x => cut(x, 26)), c: cps.map(x => cut(x, 12)), s};
  }
  const seenStr = (set, n) => { let o = ''; for (let i = 0; i < n; i++) o += set.has(i) ? '1' : '0'; return o; };
  window.LIVE = {cfg: L, host, packMap, seenStr, openConsole, openStudent, route, suggest, rid, cut, available: async () => !!(await R())};
  // the page may rewrite its own hash while it loads, so read the one it was opened with
  const h0 = location.hash; setTimeout(() => route(h0), 0);
  addEventListener('hashchange', () => route());
})();
