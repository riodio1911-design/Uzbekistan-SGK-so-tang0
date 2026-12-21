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
Kịch bản không nhúng nội dung nào của mẫu.
"""
import argparse, collections, difflib, json, os, re, shutil, subprocess, sys, unicodedata

AP = re.compile(r"[ʻʼ‘’`'´ʹ]")
SUPD = re.compile(r'[⁰¹²³⁴⁵⁶⁷⁸⁹]')
TAG = re.compile(r'<[^>]+>')
SUPT = re.compile(r'<sup[^>]*>[^<]*</sup>')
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
            m = BLOB.search(o)
            if m:
                use['blob'].append((m.group(1) or m.group(2), '/'.join(path)))
        return o
    lessons, slide_t, slide_f, uses = {}, collections.Counter(), collections.defaultdict(set), {'from': [], 'blob': []}
    blob_dung = collections.defaultdict(list)
    for uid, L in sorted(LES.items()):
        vid = U[uid]['vh']
        use = {'from': [], 'blob': []}
        L2 = walk(L, uid, use, [vid])
        L2['_mau'] = uid; L2['_phu'] = U[uid]['phu']
        lessons[vid] = L2
        uses['from'] += use['from']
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

    # ---------- ghi ----------
    def put(name, obj):
        json.dump(obj, open(os.path.join(OUT, name), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    put('lessons.json', lessons); put('vi.json', vi); put('langx.json', lx); put('mediax.json', mx)
    put('helpdata-them.json', hd); put('tai-san.json', ts)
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
          'mediax_bai': len(mx), 'help_mau': len(HD['arts']), 'help_khung': len(co), 'help_them': [x['id'] for x in them]}
    put('so-lieu.json', sl)
    print(json.dumps({k: v for k, v in sl.items() if k not in ('loai_slide', 'bai')}, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
