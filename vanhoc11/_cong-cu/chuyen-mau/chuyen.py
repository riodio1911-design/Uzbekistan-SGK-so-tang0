#!/usr/bin/env python3
"""chuyen.py – chuyển nội dung tác giả của bản mẫu Adabiyot 11 sang id của Văn học 11 (khung).

  node   vanhoc11/_cong-cu/chuyen-mau/trich-js.js mau/adabiyot11 vanhoc11/_tu-mau      # bước 1: JS mẫu -> _tu-mau/_tho/*.json
  python3 -I vanhoc11/_cong-cu/chuyen-mau/chuyen.py --mau mau/adabiyot11 --vh vanhoc11 --khung khung   # bước 2

Đọc: mau/<book.json>, _tu-mau/_tho/{lessons,actvi,langx,helpdata,mediax}.json, _tu-mau/_tho/artifact-assets.tsv
     (danh sách tài sản artifact mẫu: id<TAB>loại<TAB>byte, lấy bằng list_assets), vanhoc11/book.json, khoa-id.json,
     khung/goi/van-hoc/helpdata.js (để biết bài trợ giúp khung đã có).
Ghi (CHỈ dưới vanhoc11/_tu-mau/, đã gitignore — KHÔNG commit):
  lessons.json  {id bài vanhoc11: giáo án mẫu}  — giữ mọi trường; `from` (mẫu "trang:chỉ số") -> id khối vanhoc11, bản gốc ở `from_mau`;
                thêm `_mau` (id bài mẫu) và `_phu` (bài vanhoc11 khác cùng phủ trang).
  vi.json       {id khối vanhoc11: bản dịch tiếng Việt}  (từ ACTVI; build.py đổi id khối -> "trang:j")
  langx.json    {id bài vanhoc11: [{q, pg, d, w, a, k: id khối vanhoc11 | null}]}
  helpdata-them.json  {arts:[bài trợ giúp mẫu mà khung chưa có], start}
  mediax.json   {id bài vanhoc11: [{src, cap, cr}]}   (ảnh minh hoạ img/x của mẫu; tệp chép sang _tu-mau/img/x/)
  tai-san.json  [{id, url_mau, loai, byte, dung_o:[…], ke_hoach}]
  anh-xa-mau.json   ánh xạ bài / trang / khối + tỉ lệ khớp
  so-lieu.json  số liệu cho báo cáo (không có văn bản)
  (C4–C6, cần _tho/app-const.json và _tho/ke-sach.json do trich-js.js ghi)
  qr.json       {"số in": {kind, urls, page, bbox, k, k_mau, id_v1, nhan, ten:[vi,uz]}}
  timeline.json {rows:[{u, a, y, folk, world, survey, pg, ev:[[năm, trang, uz, vi, năm2?]]}], era:[[năm, vi, uz, trang, bài]], seg, ticks}
  theory.json   [{id, ten:[vi,uz], loai: dinh_nghia|dung, dn:{pg, k:[id khối]}|null, vi, rx, dung:[bài], so_lan}]
  shelf.json    [{id, u, kind, ten:[vi,uz], mo_ta:[vi,uz], tac_gia, pg, k, kb:[…], qr:[số], key_mau}]
  ten-bai.json  {bai:{id bài: {ten:[vi,uz], tac_pham:[{uz,vi}], tac_gia, _mau}}, chuong:{id chương: [vi,uz]}, bia}
  img/cover.webp  bìa của mẫu
  helpdata.json {arts:[≥33 bài, bộ chọn đã đổi sang DOM khung], start, guides, nguon, cho:[bài chờ tính năng khung]}
                (C7; `cho` lấy từ _tu-mau/kiem-tro-giup.json do kiem-tro-giup.js ghi khi chạy trên bản dựng khung)
Kịch bản không nhúng nội dung nào của mẫu.
"""
import argparse, collections, difflib, json, os, re, shutil, subprocess, sys, unicodedata

AP = re.compile(r"[ʻʼ‘’`'´ʹ]")
SUPD = re.compile(r'[⁰¹²³⁴⁵⁶⁷⁸⁹]')
TAG = re.compile(r'<[^>]+>')
SUPT = re.compile(r'<sup[^>]*>[^<]*</sup>')
IMGM = re.compile(r'^img/(i\d{3}_\d+\.webp)$')   # ảnh giáo án của mẫu -> _tu-mau/img/mau/ (build chép cả cây _tu-mau/img/** vào dist/img/**)
BLOB = re.compile(r'/_blob/([0-9a-f]{32})|^([0-9a-f]{32})$')


def norm(s):
    s = unicodedata.normalize('NFKC', SUPD.sub('', TAG.sub('', SUPT.sub('', s or '')))).replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>')
    s = SUPD.sub('', AP.sub("'", s)).lower()
    return re.sub(r"[^\w']+", '', s).replace('_', '')


def mau_text(b):
    if b['t'] == 'v':
        return '\n'.join(TAG.sub('', SUPT.sub('', l)) for l in b.get('lines', []))
    if b['t'] == 'tbl':
        return ' '.join(' '.join(str(c or '') for c in r) for r in b.get('rows', []))
    if b['t'] == 'img':
        return ''
    return TAG.sub('', SUPT.sub('', b['html'])) if b.get('html') else b.get('text', '')


def vh_text(x, tables):
    if x['type'] == 'table':
        t = tables.get(x.get('table'))
        return ' '.join(' '.join(str(c or '') for c in r) for r in (t['rows'] if t else []))
    if x['type'] == 'poem':
        return '\n'.join(x.get('lines') or [x.get('text', '')])
    return (x.get('marker', '') + ' ' if x['type'] == 'list_item' else '') + x.get('text', '')


class Trang:
    """chuỗi chuẩn hoá của một trang vanhoc11 + vị trí từng khối, để tìm khối mẫu (có thể trùm nhiều khối)."""
    def __init__(self, ids, txt):
        self.ids, self.s, self.off = ids, '', []
        for i in ids:
            a = len(self.s); self.s += txt[i]; self.off.append((a, len(self.s)))

    def cover(self, a, b):
        return [self.ids[i] for i, (x, y) in enumerate(self.off) if x < b and y > a and y > x]

    def find(self, m):
        """-> (danh sách id khối, cách khớp, điểm)"""
        if not m or not self.s:
            return [], 'rong', 0.0
        i = self.s.find(m)
        if i >= 0:
            c = self.cover(i, i + len(m)); return c, 'trung' if len(c) == 1 else 'trung_nhieu', 1.0
        # khớp đầu/cuối (≥ 24 ký tự) -> khoảng
        k = min(40, max(24, len(m) // 4))
        if len(m) >= 2 * k:
            a, b = self.s.find(m[:k]), self.s.find(m[-k:])
            if a >= 0 and b >= a:
                c = self.cover(a, b + k)
                r = difflib.SequenceMatcher(None, m, self.s[a:b + k], autojunk=False).ratio()
                if r >= 0.85:
                    return c, 'dau_cuoi', round(r, 3)
        # khối vanhoc11 nằm trọn trong mẫu (mẫu gộp nhiều khối)
        best, bi = 0.0, None
        for j, (x, y) in enumerate(self.off):
            t = self.s[x:y]
            if not t:
                continue
            if len(t) >= 12 and t in m:
                r = len(t) / len(m)
            else:
                sm = difflib.SequenceMatcher(None, m, t, autojunk=False)
                if sm.real_quick_ratio() < best:
                    continue
                r = sm.ratio()
            if r > best:
                best, bi = r, j
        if bi is not None and best >= 0.6:
            return [self.ids[bi]], 'mo', round(best, 3)
        return [], 'khong', round(best, 3)


# ---------- C7: bộ chọn giao diện mẫu -> giao diện khung (chỉ là tên phần tử giao diện, không có nội dung) ----------
# Bộ chọn khung chưa có (tính năng K đang làm) ghi theo quy ước đã gửi k-vh11-a qua khung/_yeu-cau/k-vh11-a.md
SEL = {
    '.top .brand': '#brand', '.hm-act [data-hu]': '[data-cont]', '.hm-secs': '.grid', '.hm-ft': '.layers3',
    '#bRail': '#bMenu', '#bMore': '#more', '#bSide': '#bSide', '#q': '#q', '#toc': '#toc', '#lang': '#bLang', '#bTheme': '#bTheme',
    '#bTr': '#bTr', '.pbody': '.pbody', '.layers': '.lay', '.qrov': '[data-qr]',
    '#tNb': '#stabs [data-tab="nb"]', '#tJr': '#stabs [data-tab="jr"]', '#tPath': '#stabs [data-tab="path"]', '#tIn': '#stabs [data-tab="in"]',
    '#pane': '#pane', '#bLive': '#bLive', '#bWb': '#nav [data-v="apx"]', '#bCls': '#nav [data-v="cls"]',
    '[data-cl="unit"]': '#cu', '[data-cl="classes"]': '#cnew', '[data-cl="mode"]': '.ctabs',
    '[data-cl="mode"][data-m="plan"]': '[data-ct="plan"]', '[data-cl="mode"][data-m="deck"]': '[data-ct="deck"]',
    '.stage': '.stg', '[data-cl="vnew"]': '[data-vnew]', '[data-cl="world"]': '[data-world]', '[data-cl="present"]': '[data-present]',
    '.rtlog': '.rtlog', '[data-cl="tab"][data-t="q"]': '[data-ct="qa"]', '[data-cl="tab"][data-t="sub"]': '[data-ct="sub"]',
    '[data-cl="tab"][data-t="look"]': '[data-ct="look"]',
}
GO = {'wb': 'apx'}
# đổi tên nút trong lời hướng dẫn cho khớp khung (nhãn giao diện)
CHU = [('logo **11 · Adabiyot**', '**tên sách**'), ('**11 · Adabiyot**', '**tên sách**'), ('**VI ▾**', '**⋯**'), ('VI ▾', '⋯'),
       ('**🏫 Lớp học số**', '**II · Lớp học số**'), ('🏫 Lớp học số', 'II · Lớp học số'), ('tab **✎ Hoạt động**', 'tab **✦ Trải nghiệm**'),
       ('**📋 Các bước giáo án**', '**🗺 I · Giáo án**'), ('**🎞 Dàn slide**', '**🖼 II · Dàn slide**'), ('tab **❓ Câu hỏi**', 'tab **❓ Hộp câu hỏi**')]
# bộ chọn chỉ có ở màn đọc bài (mẫu đặt ở hàng cài đặt chung): thêm go 'unit'
GO_SEL = {'#bTr': 'unit'}
# bài chỉ có lời (không bộ chọn): phép thử tính năng khung tương ứng [bộ chọn, {go, pre}]
CAN = {
    'hs-lx': [['[data-langx]', {'go': 'unit'}]], 'gv-live': [['[data-pr="live"]', {'go': 'cls', 'pre': '[data-present]'}]],
    'gv-branch': [['[data-pr="br"]', {'go': 'cls', 'pre': '[data-present]'}]], 'gv-console': [['[data-pr="ctlwin"]', {'go': 'cls', 'pre': '[data-present]'}]],
    'fx-popup': [['[data-pr="ctlwin"]', {'go': 'cls', 'pre': '[data-present]'}]], 'gv-lx': [['[data-m="read.lang"]', {'go': 'cls'}]],
    'gv-present': [['[data-pr="notes"]', {'go': 'cls', 'pre': '[data-present]'}], ['[data-pr="timer"]', {'go': 'cls', 'pre': '[data-present]'}],
                   ['[data-pr="black"]', {'go': 'cls', 'pre': '[data-present]'}]],
    'hs-wb': [['[data-apx="tl"]', {'go': 'apx'}], ['[data-apx="th"]', {'go': 'apx'}], ['[data-apx="sh"]', {'go': 'apx'}]],
    'gv-wb': [['[data-apx="sh"]', {'go': 'apx'}], ['[data-apx="gr"]', {'go': 'apx'}]],
    'fx-qr': [['[data-qr]', {'go': 'unit', 'pre': '[data-view="scan"]'}]], 'hs-qr': [['[data-qr]', {'go': 'unit', 'pre': '[data-view="scan"]'}]],
}


def help_map(step):
    st = list(step)
    for a_, b_ in CHU:
        st[0] = st[0].replace(a_, b_)
    if len(st) > 2 and st[2]:
        st[2] = SEL.get(st[2], st[2])
        if st[2] in GO_SEL:
            st += [{}] * (4 - len(st)); st[3] = dict(st[3] or {}, go=GO_SEL[st[2]])
    if len(st) > 3 and st[3]:
        o = dict(st[3])
        if 'pre' in o:
            o['pre'] = [SEL.get(x, x) for x in ([o['pre']] if isinstance(o['pre'], str) else o['pre'])]
            o['pre'] = o['pre'][0] if len(o['pre']) == 1 else o['pre']
        if 'go' in o:
            o['go'] = GO.get(o['go'], o['go'])
        st[3] = o
    return st


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--mau', default='mau/adabiyot11')
    ap.add_argument('--vh', default='vanhoc11')
    ap.add_argument('--khung', default='khung')
    a = ap.parse_args()
    OUT = os.path.join(a.vh, '_tu-mau'); THO = os.path.join(OUT, '_tho')
    if not os.path.isdir(THO):
        sys.exit('chưa có _tu-mau/_tho — chạy trich-js.js trước')
    J = lambda p: json.load(open(p, encoding='utf-8'))
    M = J(os.path.join(a.mau, 'book.json'))
    V = J(os.path.join(a.vh, 'book.json'))
    LES, ACT, LX, HD, MX = (J(os.path.join(THO, f + '.json')) for f in ('lessons', 'actvi', 'langx', 'helpdata', 'mediax'))
    lock = J(os.path.join(a.vh, '_cong-cu', 'khoa-id.json'))
    locked = {i for i, _ in lock['blocks']}
    tables = {t['id']: t for t in V.get('tables', [])}
    vb = {x['id']: x for x in V['blocks']}
    vtxt = {i: norm(vh_text(x, tables)) for i, x in vb.items()}
    vpages = {p['n']: Trang(p['blocks'], vtxt) for p in V['pages']}
    vles = [(le['id'], le['page_start'], le['page_end'], le['kind'], ch['id']) for ch in V['structure'] for le in ch['lessons']]
    blk_les = {b: le['id'] for ch in V['structure'] for le in ch['lessons'] for se in le['sections'] for b in se['blocks']}

    # ---------- 1. bài: uNN -> bài vanhoc11 (chồng trang nhiều nhất; hoà -> bài đầu) ----------
    def rng(u):
        p = u['p'] if isinstance(u['p'], list) else json.loads(u['p'])
        return int(p[0]), int(p[1])
    U = {}
    for u in M['units']:
        a0, a1 = rng(u)
        ov = []
        for lid, b0, b1, kind, ch in vles:
            o = min(a1, b1) - max(a0, b0) + 1
            if o > 0:
                ov.append((o, -b0, lid, kind))
        ov.sort(reverse=True)
        chinh = ov[0][2] if ov else None
        U[u['id']] = {'vh': chinh, 'phu': [x[2] for x in ov[1:]], 'trang_mau': [a0, a1],
                      'trang_vh': next([b0, b1] for lid, b0, b1, *_ in vles if lid == chinh) if chinh else None,
                      'chong': ov[0][0] if ov else 0, 'cung_tac_gia': None}
    # kiểm tên: họ tác giả của bài mẫu có trong tiêu đề bài vanhoc11?
    vtitle = {le['id']: norm(le['title']) for ch in V['structure'] for le in ch['lessons']}
    for u in M['units']:
        head = norm(re.split(r'[·“"]', u['title'])[0])[:12]
        U[u['id']]['cung_tac_gia'] = bool(head and U[u['id']]['vh'] and (head[:8] in vtitle[U[u['id']]['vh']] or vtitle[U[u['id']]['vh']][:8] in head))
    vh_khong_mau = [lid for lid, *_ in vles if lid not in {x['vh'] for x in U.values()}]

    # ---------- 2. trang: mẫu n -> vanhoc11 n (kiểm bằng tỉ lệ khối khớp trên trang) ----------
    mpages = collections.defaultdict(list)   # n -> [(u, j, block)]
    for u in M['units']:
        for p in u['pages']:
            for j, b in enumerate(p['b']):
                mpages[p['n']].append((u['id'], j, b))

    # ---------- 3. khối: (uNN, n, j) -> id khối vanhoc11 ----------
    KHOI, cach = {}, collections.Counter()
    for n, items in sorted(mpages.items()):
        tp = vpages.get(n)
        for uid, j, b in items:
            m = norm(mau_text(b))
            if not m:
                KHOI[f'{uid}|{n}:{j}'] = {'ids': [], 'cach': 'anh' if b['t'] == 'img' else 'rong'}
                cach['anh' if b['t'] == 'img' else 'rong'] += 1
                continue
            ids, how, sc = tp.find(m) if tp else ([], 'khong_trang', 0)
            if how in ('khong', 'mo') and b['t'] in ('v', 'p'):   # bố cục khác (thơ song song hai cột): khớp từng dòng
                dl = [norm(l) for l in mau_text(b).split('\n')] if b['t'] == 'v' else [norm(x) for x in re.split(r'(?<=[.!?…])\s+', mau_text(b))]
                dl = [x for x in dl if len(x) >= 8]
                got = []
                for l in dl:
                    i = tp.s.find(l) if tp else -1
                    if i >= 0:
                        got += [c for c in tp.cover(i, i + len(l)) if c not in got]
                hit = sum(1 for l in dl if tp and tp.s.find(l) >= 0)
                if dl and hit / len(dl) >= 0.6 and (how == 'khong' or hit / len(dl) > sc):
                    ids, how, sc = got, 'theo_dong', round(hit / len(dl), 3)
            if how == 'khong' and n - 1 in vpages:   # khối vắt trang
                for nn in (n - 1, n + 1):
                    if nn in vpages:
                        i2, h2, s2 = vpages[nn].find(m)
                        if i2 and h2 != 'mo':
                            ids, how, sc = i2, 'trang_ke', s2; break
            KHOI[f'{uid}|{n}:{j}'] = {'ids': ids, 'cach': how, 'diem': sc, 'loai': b['t']}
            cach[how] += 1
    co_chu = [k for k, v in KHOI.items() if v['cach'] not in ('anh', 'rong')]
    khop = [k for k in co_chu if KHOI[k]['ids']]
    trang_ok = {}
    for n, items in mpages.items():
        ks = [f'{u}|{n}:{j}' for u, j, _ in items if KHOI[f'{u}|{n}:{j}']['cach'] not in ('anh', 'rong')]
        trang_ok[n] = round(sum(1 for k in ks if KHOI[k]['ids']) / len(ks), 3) if ks else None
    id_ngoai_khoa = sorted({i for v in KHOI.values() for i in v['ids']} - locked)

    def k2id(uid, key):
        v = KHOI.get(f'{uid}|{key}')
        return v['ids'][0] if v and v['ids'] else None

    # ---------- 4. vi.json từ ACTVI ----------
    vi, act_stat, act_mat = {}, collections.Counter(), []
    for key, txt in ACT.items():
        uid, pk = key.split('|')
        v = KHOI.get(key)
        if not v or not v['ids']:
            act_stat['khong_khop'] += 1; act_mat.append(key); continue
        bid = v['ids'][0]
        if bid in vi:
            vi[bid] += '\n' + txt; act_stat['gop_vao_khoi_da_co'] += 1
        else:
            vi[bid] = txt
        act_stat['trung' if len(v['ids']) == 1 else 'trum_nhieu_khoi'] += 1

    # ---------- 5. langx.json ----------
    lx, lx_stat = {}, collections.Counter()
    for uid, arr in LX.items():
        vid = U[uid]['vh']
        out = []
        for x in arr:
            q = norm(x.get('q', '')); k = None
            for nn in (x.get('pg'), (x.get('pg') or 0) - 1, (x.get('pg') or 0) + 1):
                tp = vpages.get(nn)
                if tp and q:
                    i = tp.s.find(q)
                    if i >= 0:
                        k = tp.cover(i, i + len(q))[0]; break
            if not k and q and vpages.get(x.get('pg')):
                ids, how, sc = vpages[x['pg']].find(q)
                k = ids[0] if ids and how != 'mo' else None
            lx_stat['co_khoi' if k else 'khong_khoi'] += 1
            out.append(dict(x, k=k, u=blk_les.get(k, vid)))
        lx.setdefault(vid, []).extend(out)

    # ---------- 6. lessons.json ----------
    def walk(o, uid, use, path):
        if isinstance(o, dict):
            r = {}
            for kk, vv in o.items():
                if kk == 'from' and isinstance(vv, str) and re.fullmatch(r'\d+:\d+', vv):
                    r['from'] = k2id(uid, vv); r['from_mau'] = vv
                    use['from'].append(bool(r['from']))
                else:
                    r[kk] = walk(vv, uid, use, path + [kk])
            return r
        if isinstance(o, list):
            return [walk(x, uid, use, path) for x in o]
        if isinstance(o, str):
            mi = IMGM.match(o)
            if mi:
                use['img'].append(mi.group(1))
                return 'img/mau/' + mi.group(1)
            m = BLOB.search(o)
            if m:
                use['blob'].append((m.group(1) or m.group(2), '/'.join(path)))
        return o
    lessons, slide_t, slide_f, uses = {}, collections.Counter(), collections.defaultdict(set), {'from': [], 'blob': [], 'img': []}
    blob_dung = collections.defaultdict(list)
    for uid, L in sorted(LES.items()):
        vid = U[uid]['vh']
        use = {'from': [], 'blob': [], 'img': []}
        L2 = walk(L, uid, use, [vid])
        L2['_mau'] = uid; L2['_phu'] = U[uid]['phu']
        lessons[vid] = L2
        uses['from'] += use['from']; uses['img'] += use['img']
        for bid, where in use['blob']:
            blob_dung[bid].append(where)
        for st in L.get('st', []):
            for s in st.get('sl', []):
                slide_t[s.get('t')] += 1; slide_f[s.get('t')].update(s.keys())

    # loại slide khung đã vẽ: lessonSlides() trong khung/lop/lop-hoc.js đọc k,h,ti,q,x,tx,text,body,li,items,chips,src(img)
    KHUNG_DOC = {'t', 'k', 'h', 'ti', 'q', 'x', 'tx', 'text', 'body', 'li', 'items', 'chips', 'src'}
    KHUNG_RIENG = {'quote', 'img'}   # có nhánh riêng (class qt / thẻ img)
    loai = {}
    for t, c in slide_t.items():
        thieu = sorted(slide_f[t] - KHUNG_DOC)
        loai[t] = {'so': c, 'truong': sorted(slide_f[t]), 'khung_bo_qua': thieu,
                   'khung_ve': 'rieng' if t in KHUNG_RIENG else ('chung_mat_cau_truc' if (slide_f[t] & KHUNG_DOC) - {'t'} else 'khong')}

    # ---------- 7. mediax ----------
    mx = {}
    for uid, arr in MX.items():
        mx.setdefault(U[uid]['vh'], []).extend(arr)

    # ---------- 8. tài sản ----------
    art = {}
    p = os.path.join(THO, 'artifact-assets.tsv')
    if os.path.exists(p):
        for line in open(p, encoding='utf-8'):
            if line.strip():
                i, ty, sz = line.rstrip('\n').split('\t'); art[i] = (ty, int(sz))
    ts = []
    for i in sorted(set(art) | set(blob_dung)):
        ty, sz = art.get(i, (None, None))
        where = sorted(set(blob_dung.get(i, [])))
        ts.append({'id': i, 'url_mau': '/_blob/' + i, 'loai': ty, 'byte': sz, 'dung_o': where,
                   'trong_artifact_mau': i in art,
                   'ke_hoach': 'copy_asset' if where and i in art else ('thieu_trong_artifact_mau' if where else 'khong_dung_trong_giao_an')})
    # ảnh giáo án img/iNNN_k.webp của mẫu: chép sang _tu-mau/img/mau/ (đường trong lessons.json đã đổi thành img/mau/…)
    img_mau, img_thieu = sorted(set(uses['img'])), []
    os.makedirs(os.path.join(OUT, 'img', 'mau'), exist_ok=True)
    vfig = collections.Counter(f['page'] for f in V.get('figures', []))
    for f in img_mau:
        sp = os.path.join(a.mau, 'img', f)
        if not os.path.exists(sp):
            img_thieu.append(f); continue
        shutil.copy2(sp, os.path.join(OUT, 'img', 'mau', f))
        ts.append({'id': 'img/mau/' + f, 'url_mau': 'img/' + f, 'loai': 'image/webp', 'byte': os.path.getsize(sp), 'dung_o': ['lessons'],
                   'trong_artifact_mau': None, 'ke_hoach': 'chep_tep: _tu-mau/img/mau -> dist/img/mau (files)', 'hinh_v1_cung_trang': vfig.get(int(f[1:4]), 0)})
    imgx = os.path.join(a.mau, 'img', 'x')
    os.makedirs(os.path.join(OUT, 'img', 'x'), exist_ok=True)
    for f in sorted(os.listdir(imgx)) if os.path.isdir(imgx) else []:
        uid = f.split('_')[0]
        shutil.copy2(os.path.join(imgx, f), os.path.join(OUT, 'img', 'x', f))   # build chỉ đọc _tu-mau/, không đọc mau/
        ts.append({'id': 'img/x/' + f, 'url_mau': 'img/x/' + f, 'loai': 'image/webp', 'byte': os.path.getsize(os.path.join(imgx, f)),
                   'dung_o': [f'mediax/{U.get(uid, {}).get("vh")}'], 'trong_artifact_mau': None, 'ke_hoach': 'chep_tep: _tu-mau/img/x -> dist/img/x (files)'})

    # ---------- 9. helpdata-them ----------
    kh = subprocess.run(['node', '-e', "const vm=require('vm'),fs=require('fs');const c={window:{}};c.window.window=c.window;vm.createContext(c);"
                         "vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),c);const H=c.window.HELPDATA;process.stdout.write(JSON.stringify((H.arts||H).map(a=>a.id)))",
                         os.path.join(a.khung, 'goi', 'van-hoc', 'helpdata.js')], capture_output=True, text=True, check=True)
    co = set(json.loads(kh.stdout))
    them = [x for x in HD['arts'] if x['id'] not in co]
    hd = {'arts': them, 'start_mau': HD.get('start'), 'khung_da_co': sorted(co)}


    # ---------- 10. C4–C6: QR, trục lịch sử, lý luận, giá sách, tên bài, bìa ----------
    AC = J(os.path.join(THO, 'app-const.json')) if os.path.exists(os.path.join(THO, 'app-const.json')) else {}
    KS = J(os.path.join(THO, 'ke-sach.json')) if os.path.exists(os.path.join(THO, 'ke-sach.json')) else {'shelf': [], 'qr_anchor': {}}
    uof = {}   # trang mẫu -> id bài mẫu
    for u in M['units']:
        for pg in u['pages']:
            uof.setdefault(pg['n'], u['id'])
    les_title = {le['id']: le for ch in V['structure'] for le in ch['lessons']}
    def les_of_page(n):
        for lid, b0, b1, *_ in vles:
            if b0 <= n <= b1:
                return lid
    def mk(n, j):
        v = KHOI.get(f'{uof.get(n)}|{n}:{j}')
        return v['ids'] if v else []
    # C4 qr.json: ghép QRS mẫu với qr V1 theo trang, thứ tự từ trên xuống
    qr, qr_st = {}, collections.Counter()
    v1q = collections.defaultdict(list)
    for q in V.get('qr', []):
        v1q[q['page']].append(q)
    mq = collections.defaultdict(list)
    for n, x, y, num in AC.get('QRS') or []:
        mq[n].append((y, x, num))
    anc = {str(a['num']): a for arr in KS.get('qr_anchor', {}).values() for a in arr}
    for n in sorted(set(mq) | set(v1q)):
        A = sorted(mq.get(n, [])); B = sorted(v1q.get(n, []), key=lambda q: q['bbox'][1])
        qr_st['trang_cung_so' if len(A) == len(B) else 'trang_lech_so'] += 1
        for i, (y, x, num) in enumerate(A):
            q = B[i] if i < len(B) else None
            med = (AC.get('QRMEDIA') or {}).get(str(num)) or ['V', [AC.get('QR_URL')]]
            a_ = anc.get(str(num))
            kmau = mk(n, a_['j']) if a_ and a_.get('j') is not None else []
            k = q['near_block'] if q else (kmau[0] if kmau else None)
            ss = 'k_trung' if q and k in kmau else ('k_ke' if q and kmau and k and abs(int(k[-2:]) - int(kmau[0][-2:])) <= 2 and k[:4] == kmau[0][:4] else 'k_khac')
            qr_st[ss] += 1
            qr[str(num)] = {'kind': med[0], 'urls': med[1], 'page': n, 'bbox': q['bbox'] if q else None, 'k': k, 'k_mau': kmau[0] if kmau else None,
                            'id_v1': q['id'] if q else None, 'nhan': q.get('near_label') if q else None,
                            'ten': (AC.get('QRCAP') or {}).get(str(num)), 'u': blk_les.get(k) or les_of_page(n)}
    qr_st['v1'] = len(V.get('qr', [])); qr_st['mau'] = len(AC.get('QRS') or []); qr_st['ghep'] = sum(1 for v in qr.values() if v['id_v1'])
    qr_st['co_media'] = sum(1 for k in qr if k in (AC.get('QRMEDIA') or {}))
    # C5 timeline.json
    rows, moc = [], collections.Counter()
    v1tl = {t['lesson']: t for t in V.get('timeline', [])}
    for uid, d in sorted((AC.get('TL') or {}).items()):
        vid = U[uid]['vh']
        r = {'u': vid, 'a': d.get('a'), 'y': d.get('y'), 'folk': bool(d.get('folk')), 'world': bool(d.get('world')), 'survey': bool(d.get('survey')),
             'pg': les_title[vid]['page_start'], 'ev': d.get('ev', []), '_mau': uid}
        rows.append(r)
        if d.get('y'):
            moc['nam_sinh_mat'] += len(d['y'])
            t = v1tl.get(vid)
            moc['khop_v1' if t and [t['born']] + ([t['died']] if t['died'] else []) == d['y'] else 'lech_v1'] += 1
        moc['su_kien'] += len(d.get('ev', []))
    era = [[y, vi_, uz_, pg, les_of_page(pg)] for y, pg, uz_, vi_ in AC.get('TL_EV') or []]
    moc['thoi_dai'] = len(era)
    timeline = {'rows': rows, 'era': era, 'seg': AC.get('TL_SEG'), 'ticks': [1450, 1500, 1850, 1900, 1950, 2000]}
    # C5 theory.json
    VT = AC.get('VI_TERM') or {}
    vh_les_txt = collections.defaultdict(list)
    for bid, x in vb.items():
        lid = blk_les.get(bid)
        if lid:
            vh_les_txt[lid].append((bid, vh_text(x, tables)))
    mau_txt = [mau_text(b) for u in M['units'] for pg in u['pages'] for b in pg['b']]
    def occ(rx_src):
        rx = re.compile(r"(^|[^a-zʻ‘’ʼ])" + rx_src, re.I)
        hit = [(lid, bid) for lid, arr in vh_les_txt.items() for bid, t in arr if rx.search(t)]
        return hit, sum(1 for t in mau_txt if rx.search(t))
    theory, th_st = [], collections.Counter()
    def slug(t):
        t = unicodedata.normalize('NFKD', AP.sub('', t.split('·')[0])).encode('ascii', 'ignore').decode().lower()
        return re.sub(r'[^a-z0-9]+', '-', t).strip('-')
    for name, pg, js in AC.get('TH_DEF') or []:
        ids = []
        for j in js:
            ids += [i for i in mk(pg, j) if i not in ids]
        th_st['dn_neo_du' if len(ids) >= 1 and all(mk(pg, j) for j in js) else 'dn_thieu'] += 1
        rx = re.escape(norm(name.split('·')[0])[:6]) if False else re.escape(name.split('·')[0].strip().lower())
        hit, nm = occ(rx)
        theory.append({'id': slug(name), 'ten': [VT.get(name), name], 'loai': 'dinh_nghia', 'dn': {'pg': pg, 'k': ids, 'u': blk_les.get(ids[0]) if ids else les_of_page(pg)},
                       'vi': (AC.get('VI_DEF') or {}).get(name), 'rx': rx, 'dung': sorted({l for l, _ in hit}), 'so_lan': len(hit), 'so_lan_mau': nm})
    for name, rx in AC.get('TH_USE') or []:
        hit, nm = occ(rx)
        th_st['dung_co_mat' if hit else 'dung_khong_thay'] += 1
        theory.append({'id': slug(name), 'ten': [VT.get(name), name], 'loai': 'dung', 'dn': None, 'rx': rx,
                       'dung': sorted({l for l, _ in hit}), 'so_lan': len(hit), 'so_lan_mau': nm, 'k': [b for _, b in hit[:14]]})
    th_st['so_lan_vh'] = sum(t['so_lan'] for t in theory); th_st['so_lan_mau'] = sum(t['so_lan_mau'] for t in theory)
    # C5 shelf.json
    VSH = AC.get('VI_SH') or {}
    shelf, sh_st = [], collections.Counter()
    for x in KS.get('shelf', []):
        n, j = map(int, x['k'].split(':'))
        kk = mk(n, j); kb = [i for k2 in x['blocks'] for i in mk(*map(int, k2.split(':')))]
        k = kk[0] if kk else (kb[0] if kb else None)
        vid = blk_les.get(k) or U[x['u']]['vh']
        titles = ' '.join(re.findall(r'[“"]([^”"]{3,60})[”"]', x['text']))
        uz_t = (x['kind'] != 'read' and titles) or (x['text'][:80].rsplit(' ', 1)[0] + '…' if len(x['text']) > 80 else x['text'])
        vs = VSH.get(x['key'])
        sh_st['co_khoi' if k else 'khong_khoi'] += 1; sh_st['co_vi' if vs else 'khong_vi'] += 1; sh_st['co_qr' if x['qr'] else 'khong_qr'] += 1
        shelf.append({'id': f'sh-{vid}-p{n:03d}-{j}', 'u': vid, 'kind': x['kind'], 'ten': [vs[0] if vs else None, uz_t], 'mo_ta': [vs[1] if vs else None, x['text']],
                      'nhan': x['title'], 'tac_gia': les_title[vid].get('author'), 'pg': n, 'k': k, 'kb': kb, 'qr': x['qr'], 'key_mau': x['key']})
    # C6 ten-bai.json + bìa
    VUT, VSEC = AC.get('VI_UT') or {}, AC.get('VI_SEC') or {}
    VACT = AC.get('VI_ACTT') or {}
    works_by = collections.defaultdict(list)
    for w in V.get('works', []):
        works_by[w['lesson']].append(w)
    mau_of = {x['vh']: u for u, x in U.items()}
    tb, tb_st = {}, collections.Counter()
    def vi_paren(s):
        return dict(re.findall(r'“([^”]+)”\s*\(([^)]+)\)', s or ''))
    for lid, le in les_title.items():
        uid = mau_of.get(lid); mt = next((u['title'] for u in M['units'] if u['id'] == uid), None)
        vp = vi_paren(VUT.get(uid))
        tp = []
        for w in works_by.get(lid, []):
            for nm in (w.get('names') or [w['title']]):
                key = next((k for k in vp if norm(k) == norm(nm)), None)
                tp.append({'uz': nm, 'vi': vp.get(key) if key else None, 'w': w['id']})
        if uid:
            ten = [VUT.get(uid), mt]; tb_st['tu_mau'] += 1
        else:
            base = le['title']
            vi_ = next((v for k, v in VACT.items() if norm(k) and norm(k) in norm(base)), None)
            vi_ = vi_[:1] + vi_[1:].lower() if vi_ and vi_.isupper() else vi_
            dn = [t['ten'][0] for t in theory if t['dn'] and t['dn']['u'] == lid and t['ten'][0]]
            if le['kind'] == 'theory' and dn:   # nhãn ghép từ VI_TERM của các khái niệm sách định nghĩa trong bài
                vi_ = 'Kiến thức lý luận · ' + ', '.join(dn)
            uz_ = base if not tp else f"{base} · " + ', '.join(f'“{t["uz"]}”' for t in tp)
            ten = [vi_, uz_]; tb_st['tu_v1'] += 1
        tb_st['tac_pham'] += len(tp); tb_st['tac_pham_co_vi'] += sum(1 for t in tp if t['vi'])
        tb[lid] = {'ten': ten, 'tac_pham': tp, 'tac_gia': {'name': le['author']} if le.get('author') else None, '_mau': uid}
    chuong = {}
    for ch, (sid, _) in zip(V['structure'], M.get('sections', [])):
        chuong[ch['id']] = [VSEC.get(sid), _ if ch['title'].startswith('(') else ch['title']]
    bia = None
    cv = os.path.join(a.mau, 'img', 'cover.webp')
    if os.path.exists(cv):
        os.makedirs(os.path.join(OUT, 'img'), exist_ok=True)
        shutil.copy2(cv, os.path.join(OUT, 'img', 'cover.webp')); bia = {'src': 'img/cover.webp', 'byte': os.path.getsize(cv)}

    # ---------- 11. C7 helpdata.json: đủ bài mẫu (bộ chọn khung) + bài riêng của khung ----------
    kh_full = subprocess.run(['node', '-e', "const vm=require('vm'),fs=require('fs');const c={window:{}};c.window.window=c.window;vm.createContext(c);"
                              "vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),c);process.stdout.write(JSON.stringify(c.window.HELPDATA))",
                              os.path.join(a.khung, 'goi', 'van-hoc', 'helpdata.js')], capture_output=True, text=True, check=True)
    KHD = json.loads(kh_full.stdout)
    kart = {x['id']: x for x in KHD['arts']}
    arts, nguon = [], {}
    for x in HD['arts']:
        m = dict(x); m['s'] = [help_map(st) for st in x['s']]
        if x['id'] in kart:   # khung đã có: giữ lời của khung (đúng giao diện), thêm bước mẫu có bộ chọn khung chưa nhắc tới
            k_ = dict(kart[x['id']]); have = {st[2] for st in k_['s'] if len(st) > 2 and st[2]}
            k_['s'] = list(k_['s']) + [st for st in m['s'] if len(st) > 2 and st[2] and st[2] not in have]
            for f in ('kw', 'rel', 'min', 'at'):
                if f in m and f not in k_:
                    k_[f] = m[f]
            m = k_; nguon[x['id']] = 'khung+mau'
        else:
            nguon[x['id']] = 'mau'
        if x['id'] in CAN:
            m['can'] = CAN[x['id']]
        arts.append(m)
    for x in KHD['arts']:
        if x['id'] not in nguon:
            arts.append(x); nguon[x['id']] = 'khung'
    kiem_p = os.path.join(OUT, 'kiem-tro-giup.json')
    KIEM = J(kiem_p) if os.path.exists(kiem_p) else None
    cho = []
    if KIEM:
        for x in arts:
            r = KIEM.get('bai', {}).get(x['id'])
            if r and r.get('thieu'):
                x['cho'] = True
                cho.append({'id': x['id'], 'thieu': r['thieu']})
    start = {r: list(dict.fromkeys((HD.get('start') or {}).get(r, []) + (KHD.get('start') or {}).get(r, []))) for r in ('hs', 'gv')}
    helpdata = {'arts': arts, 'start': start, 'guides': AC.get('HELP_GUIDES'),
                'guides_nguon': 'mau: hướng dẫn HS/GV của Adabiyot 11 — thay bằng hướng dẫn Văn học 11 khi có',
                'nguon': nguon, 'cho': cho, 'kiem': {'co': bool(KIEM), 't': KIEM.get('t') if KIEM else None}}
    hd_st = {'bai': len(arts), 'tu_mau': sum(1 for v in nguon.values() if v == 'mau'), 'gop': sum(1 for v in nguon.values() if v == 'khung+mau'),
             'chi_khung': sum(1 for v in nguon.values() if v == 'khung'), 'hs': sum(1 for x in arts if x['role'] == 'hs'),
             'gv': sum(1 for x in arts if x['role'] == 'gv'), 'all': sum(1 for x in arts if x['role'] == 'all'),
             'buoc': sum(len(x['s']) for x in arts), 'buoc_co_bo_chon': sum(1 for x in arts for st in x['s'] if len(st) > 2 and st[2]),
             'da_kiem': bool(KIEM), 'cho': [c['id'] for c in cho], 'guides': sorted((AC.get('HELP_GUIDES') or {}).keys())}

    # ---------- ghi ----------
    def put(name, obj):
        json.dump(obj, open(os.path.join(OUT, name), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    put('lessons.json', lessons); put('vi.json', vi); put('langx.json', lx); put('mediax.json', mx)
    # helpdata-them.json (khung đang nối vào HELPDATA những bài chưa có): bài mẫu với bộ chọn đã đổi sang khung + guides
    hd.update({'arts': [x for x in helpdata['arts'] if helpdata['nguon'][x['id']] == 'mau'], 'guides': helpdata['guides'], 'start': helpdata['start']})
    put('helpdata-them.json', hd); put('tai-san.json', ts)
    put('qr.json', qr); put('timeline.json', timeline); put('theory.json', theory); put('shelf.json', shelf)
    put('ten-bai.json', {'bai': tb, 'chuong': chuong, 'bia': bia}); put('helpdata.json', helpdata)
    put('anh-xa-mau.json', {'bai': U, 'vh_khong_co_giao_an_mau': vh_khong_mau, 'trang': {str(n): {'vh': n, 'ti_le_khoi_khop': r} for n, r in sorted(trang_ok.items())},
                            'khoi': KHOI, 'khoa_id': lock['locked'], 'id_ngoai_khoa': id_ngoai_khoa})
    nslide = sum(slide_t.values())
    sl = {'giao_an': len(lessons), 'giai_doan': sum(len(L['st']) for L in LES.values()), 'slide': nslide, 'loai_slide': loai,
          'actvi': len(ACT), 'actvi_cach': dict(act_stat), 'vi_json_khoa': len(vi), 'actvi_khong_khop': len(act_mat),
          'langx_bai': len(LX), 'langx_muc': sum(len(v) for v in LX.values()), 'langx_cach': dict(lx_stat),
          'khoi_mau_co_chu': len(co_chu), 'khoi_khop': len(khop), 'ti_le_khoi': round(len(khop) / max(1, len(co_chu)), 4), 'cach_khop': dict(cach),
          'trang_mau': len(mpages), 'trang_100': sum(1 for r in trang_ok.values() if r == 1), 'trang_duoi_90': sorted(n for n, r in trang_ok.items() if r is not None and r < 0.9),
          'from': {'tong': len(uses['from']), 'khop': sum(uses['from'])}, 'id_ngoai_khoa': len(id_ngoai_khoa),
          'bai': {u: {k: v for k, v in x.items()} for u, x in U.items()}, 'vh_khong_co_giao_an_mau': vh_khong_mau,
          'tai_san': {'blob_artifact': len(art), 'blob_dung_trong_giao_an': len(blob_dung), 'blob_dung_ma_thieu': sorted(set(blob_dung) - set(art)),
                      'blob_khong_dung': len(set(art) - set(blob_dung)), 'byte_can_chep': sum(art[i][1] for i in blob_dung if i in art),
                      'img_x': sum(1 for t in ts if t['id'].startswith('img/x/'))},
          'qr': dict(qr_st), 'timeline': {'hang': len(rows), **moc, 'moc': moc['nam_sinh_mat'] + moc['su_kien'] + moc['thoi_dai']},
          'theory': {'muc': len(theory), **th_st}, 'shelf': {'muc': len(shelf), **sh_st, 'loai': dict(collections.Counter(x['kind'] for x in shelf))},
          'helpdata': hd_st, 'ten_bai': {'bai': len(tb), **tb_st, 'chuong': len(chuong)}, 'bia': bool(bia), 'world': 0,
          'anh_giao_an': {'tep': len(img_mau), 'luot': len(uses['img']), 'thieu': img_thieu,
                          'trang_co_hinh_v1': sum(1 for f in img_mau if vfig.get(int(f[1:4])))},
          'mediax_bai': len(mx), 'help_mau': len(HD['arts']), 'help_khung': len(co), 'help_them': [x['id'] for x in them]}
    put('so-lieu.json', sl)
    print(json.dumps({k: v for k, v in sl.items() if k not in ('loai_slide', 'bai')}, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
