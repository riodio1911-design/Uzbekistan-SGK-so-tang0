#!/usr/bin/env python3
"""build.py – dựng một cuốn sách nhân văn từ KHUNG dùng chung + gói phương pháp + dữ liệu cuốn.

  python3 -I khung/build.py --book vanhoc11            dữ liệu V1 ở vanhoc11/ (schema khung-sach-nhan-van/0.1) -> khung/dist/vanhoc11/
  python3 -I khung/build.py --thu                      dữ liệu giả nhỏ khung/_thu/mau-nho.json -> khung/dist/thu/
Tuỳ chọn: --goi van-hoc (mặc định) · --ban sach|lop (bản sách / bản lớp học) · --out <thư mục> · --url-sach <url artifact> · --no-media (không chép ảnh trang)

Kết quả: index.html (một trang: CSS + toàn bộ JS gộp), book.json + geo.json (định dạng chạy của khung, xem khung/YEU-CAU-V1.md),
các JSON tuỳ chọn, pages/*.webp, img/**, và files.json = {page, files:{đường dẫn đăng: đường dẫn nguồn}} cho tham số `files` của Artifact publish.
Thứ tự nạp JS cố định ở SCRIPTS. KHÔNG publish.
"""
import argparse, json, os, re, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
SCRIPTS = ['loi/core.js', 'loi/nap.js', 'goi/{goi}/hang-so.js', 'goi/{goi}/goi.js', 'goi/{goi}/helpdata.js',
           'doc/doc.js', 'doc/danh-dau.js', 'doc/so-tay.js', 'doc/tim-kiem.js', 'ai/ai.js',
           'lop/live.js', 'lop/lop-hoc.js', 'loi/help.js', 'loi/khoi-dong.js']
QRJS = '<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>'
SUP = str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹', '0123456789')


def esc(s):
    return str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def js_safe(o):
    return json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')


# ---------------------------------------------------------------- chuyển schema V1 -> định dạng chạy
def html_of(x, page_key):
    t = esc(x.get('text', ''))
    for b in sorted(set(x.get('bold') or []), key=len, reverse=True):
        eb = esc(b)
        if eb and eb in t:
            t = t.replace(eb, '<b>' + eb + '</b>', 1)
    t = re.sub(r'([⁰¹²³⁴⁵⁶⁷⁸⁹]+)', lambda m: '<sup data-fn="%s:%s">%s</sup>' % (page_key, m.group(1).translate(SUP), m.group(1).translate(SUP)), t)
    if x.get('italic'):
        t = '<i>' + t + '</i>'
    return t


def conv_block(x, tables, wt_ids):
    ty, n = x['type'], x['page']
    if ty == 'poem':
        return {'t': 'v', 'lines': [html_of({'text': l, 'bold': x.get('bold')}, n) for l in x.get('lines') or x.get('text', '').split('\n')]}
    if ty == 'label':
        return {'t': 'lab', 'html': html_of(x, n), 'kind': x.get('kind')}
    if ty == 'heading':
        return {'t': 'wt' if x['id'] in wt_ids else ('h1' if x.get('level') in ('section', 'theme') else 'h2'), 'html': html_of(x, n)}
    if ty == 'list_item':
        return {'t': 'p', 'html': esc(x.get('marker', '')) + ' ' + html_of(x, n)}
    if ty == 'note':
        return {'t': 'fn', 'html': '<sup>%s</sup> %s' % (esc(x.get('n', '')), esc(x.get('text', ''))), 'n': x.get('n')}
    if ty == 'table':
        t = tables.get(x.get('table'))
        return {'t': 'tbl', 'rows': t['rows'] if t else []}
    if ty == 'separator':
        return {'t': 'p', 'html': esc(x.get('text', '* * *')), 'c': 1}
    if ty in ('subtitle', 'caption'):
        return {'t': 'p', 'html': html_of(x, n), 'c': 1 if ty == 'subtitle' else 0, 'cap': ty == 'caption'}
    b = {'t': 'p', 'html': html_of(x, n)}
    if x.get('indent'):
        b['ind'] = True
    return b


def plain(b):
    strip = lambda h: re.sub(r'<[^>]+>', '', re.sub(r'<sup[^>]*>[^<]*</sup>', '', h)).replace('&lt;', '<').replace('&gt;', '>').replace('&amp;', '&')
    if b['t'] == 'v':
        return ''.join(strip(l) for l in b['lines'])
    if b['t'] in ('img', 'skip', 'tbl'):
        return ''
    return strip(b.get('html', ''))


def geo_lines(x, b, W, H, j):
    """toạ độ dòng (phần nghìn) — V1 chỉ có bbox khối: thơ chia theo số dòng thật, văn xuôi ước số dòng theo cỡ chữ."""
    if 'bbox' not in x:
        return []
    x0, y0, x1, y1 = x['bbox']
    txt = plain(b)
    if not txt:
        return []
    if b['t'] == 'v':
        segs = [len(re.sub(r'<[^>]+>', '', re.sub(r'<sup[^>]*>[^<]*</sup>', '', l))) for l in b['lines']]
    else:
        n = max(1, round((y1 - y0) / max(6.0, (x.get('size') or 10.5) * 1.22)))
        per = len(txt) / n
        segs = [round(per * (i + 1)) - round(per * i) for i in range(n)]
    out, s, n = [], 0, len(segs)
    lh = (y1 - y0) / n
    for i, L in enumerate(segs):
        ya, yb = y0 + lh * i, y0 + lh * (i + 1)
        out.append([j, round(x0 / W * 1000), round(ya / H * 1000), round(x1 / W * 1000), round(yb / H * 1000), s, s + L])
        s += L
    return out


def convert_v1(src):
    V = json.load(open(os.path.join(src, 'book.json'), encoding='utf-8'))
    blocks = {x['id']: x for x in V['blocks']}
    tables = {t['id']: t for t in V.get('tables', [])}
    figs = {f['id']: f for f in V.get('figures', [])}
    pages = {p['n']: p for p in V['pages']}
    works = {w['section']: w for w in V.get('works', [])}
    # nhan đề tác phẩm: khối heading/subtitle đầu tiên của section kind=work
    wt_ids = set()
    for ch in V['structure']:
        for le in ch['lessons']:
            for se in le['sections']:
                if se.get('kind') == 'work':
                    h = next((b for b in se['blocks'] if blocks.get(b, {}).get('type') == 'heading'), None)
                    if h:
                        wt_ids.add(h)
    # mỗi trang: khối theo thứ tự đọc của V1, chèn hình theo toạ độ y -> chỉ số j ổn định
    page_items = {}
    for n, p in pages.items():
        items = [('b', bid) for bid in p['blocks']]
        for fid in p.get('figures', []):
            f = figs.get(fid)
            if not f:
                continue
            fy = f['bbox'][1]
            k = next((i for i, (_, bid) in enumerate(items) if _ == 'b' and blocks[bid].get('bbox', [0, 1e9])[1] > fy), len(items))
            items.insert(k, ('f', fid))
        page_items[n] = items
    sections, units, geo = [], [], {}
    owner = {}
    for ch in V['structure']:
        sections.append([ch['id'], ch['title']])
        for le in ch['lessons']:
            ids = [b for se in le['sections'] for b in se['blocks']]
            for b in ids:
                owner.setdefault(b, le['id'])
            units.append({'id': le['id'], 'sec': ch['id'], 'title': le['title'], 'kind': le.get('kind'), '_ids': set(ids),
                          'p': [le.get('page_start') or ch.get('page_start'), le.get('page_end') or ch.get('page_end')]})
    for le in [l for ch in V['structure'] for l in ch['lessons']]:
        for se in le['sections']:
            w = works.get(se['id'])
            if w:
                u = next(u for u in units if u['id'] == le['id'])
                u.setdefault('author', w.get('author'))
                u['kind'] = 'tho' if (w.get('counts', {}).get('poem_lines', 0) > 3 * max(1, w.get('counts', {}).get('paragraph', 0))) else 'truyen'
    for u in units:
        pg = []
        for n in range(u['p'][0], u['p'][1] + 1):
            p = pages.get(n)
            if not p:
                continue
            W, H = p['size']
            bl, L = [], []
            for j, (kind, ref) in enumerate(page_items[n]):
                if kind == 'f':
                    f = figs[ref]
                    fb = (owner.get(page_items[n][j + 1][1]) if j + 1 < len(page_items[n]) else None) or (owner.get(page_items[n][j - 1][1]) if j else None)
                    bl.append({'t': 'img', 'src': f['src'], 'cap': ''} if fb in (None, u['id']) else {'t': 'skip'})
                    continue
                x = blocks[ref]
                if ref not in u['_ids']:
                    bl.append({'t': 'skip'})
                    continue
                b = conv_block(x, tables, wt_ids)
                bl.append(b)
                L += geo_lines(x, b, W, H, j)
            if any(b['t'] != 'skip' for b in bl):
                pg.append({'n': n, 'b': bl})
                g = geo.setdefault(str(n), {'L': []})
                have = {l[0] for l in g['L']}
                g['L'] += [l for l in L if l[0] not in have]
        u['pages'] = pg
        del u['_ids']
    units = [u for u in units if u['pages']]
    book = {'book_id': V['book_id'], 'title': {'uz': 'Adabiyot 11', 'vi': 'Văn học 11'} if V['book_id'] == 'vanhoc11' else V.get('title'),
            'lang_src': V.get('lang', 'uz'), 'sections': sections, 'pages': V.get('source', {}).get('pages') or len(pages), 'units': units,
            'notes': {f"{x['page']}:{x.get('n')}": x['text'] for x in V.get('notes', [])}}
    gl = [{'term': g['term'], 'uz': g.get('definition', ''), 'p': g.get('page')} for g in V.get('glossary', [])]
    tl = [{'y': t.get('years', ''), 't': {'vi': t.get('author', ''), 'uz': t.get('author', '')}, 'u': t.get('lesson')} for t in V.get('timeline', [])]
    extra = {'glossary.json': gl, 'timeline.json': tl}
    for f in ('vi.json', 'characters.json', 'lessons.json', 'doi-chieu.json'):
        p = os.path.join(src, f)
        if os.path.exists(p):
            extra[f] = json.load(open(p, encoding='utf-8'))
    if 'vi.json' in extra:  # khoá theo id khối V1 -> "trang:chỉ số"
        key = {ref: f'{n}:{j}' for n, items in page_items.items() for j, (_, ref) in enumerate(items)}
        extra['vi.json'] = {key.get(k, k): v for k, v in extra['vi.json'].items()}
    return book, geo, extra


# ---------------------------------------------------------------- gộp trang
def build_page(goi, cfg):
    shell = open(os.path.join(HERE, 'khung.html'), encoding='utf-8').read()
    js = []
    for s in SCRIPTS:
        p = os.path.join(HERE, s.format(goi=goi))
        code = open(p, encoding='utf-8').read().replace('</script', '<\\/script')
        js.append(f'<script>/* ==== {s.format(goi=goi)} ==== */\n{code}\n</script>')
    title = cfg['title']['vi'] if isinstance(cfg.get('title'), dict) else str(cfg.get('title', ''))
    return (shell.replace('<!--KH:TITLE-->', esc(title)).replace('<!--KH:CFG-->', js_safe(cfg))
            .replace('<!--KH:SCRIPTS-->', QRJS + '\n' + '\n'.join(js)))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--book')
    ap.add_argument('--thu', action='store_true')
    ap.add_argument('--goi', default='van-hoc')
    ap.add_argument('--ban', default='sach', choices=['sach', 'lop'])
    ap.add_argument('--out')
    ap.add_argument('--url-sach', default='')
    ap.add_argument('--no-media', action='store_true')
    a = ap.parse_args()
    if a.thu:
        bid, out = 'thu', a.out or os.path.join(HERE, 'dist', 'thu')
        book = json.load(open(os.path.join(HERE, '_thu', 'mau-nho.json'), encoding='utf-8'))
        geo = book.pop('geo', {})
        extra = {k: book.pop(k) for k in ('glossary.json', 'timeline.json', 'characters.json') if k in book}
        src = os.path.join(HERE, '_thu')
    elif a.book:
        bid, src = a.book, os.path.join(REPO, a.book)
        out = a.out or os.path.join(HERE, 'dist', bid)
        book, geo, extra = convert_v1(src)
    else:
        ap.error('cần --book <id> hoặc --thu')
    if os.path.isdir(out):
        shutil.rmtree(out)
    os.makedirs(out)
    cfg = {'book': book.get('book_id', bid), 'title': book.get('title') or bid, 'ban': a.ban, 'lang_src': book.get('lang_src', 'uz'),
           'sub': {'vi': 'Giáo trình số · Lớp học số · Trải nghiệm AI', 'uz': 'Raqamli darslik · Raqamli sinf · AI tajribasi'},
           'urls': {'sach': a.url_sach}, 'files': {'book': 'book.json', 'geo': 'geo.json'},
           'opt': [k for k in ('vi.json', 'glossary.json', 'timeline.json', 'characters.json', 'lessons.json', 'doi-chieu.json') if k in extra]}
    files = {}

    def put(name, obj):
        p = os.path.join(out, name)
        json.dump(obj, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        files[name] = os.path.relpath(p, REPO)
    put('book.json', book)
    put('geo.json', geo)
    for k, v in extra.items():
        put(k, v)
    page = build_page(a.goi, cfg)
    open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(page)
    nmed = 0
    if not a.no_media:
        for sub in ('pages', 'img'):
            d = os.path.join(src, sub)
            if not os.path.isdir(d):
                continue
            for root, _, fs in os.walk(d):
                for f in fs:
                    if not f.endswith(('.webp', '.jpg', '.png')):
                        continue
                    s = os.path.join(root, f)
                    rel = os.path.relpath(s, src).replace(os.sep, '/')
                    dst = os.path.join(out, rel)
                    os.makedirs(os.path.dirname(dst), exist_ok=True)
                    try:
                        os.link(s, dst)
                    except OSError:
                        shutil.copy2(s, dst)
                    files[rel] = os.path.relpath(s, REPO)
                    nmed += 1
    json.dump({'page': os.path.relpath(os.path.join(out, 'index.html'), REPO), 'files': files}, open(os.path.join(out, 'files.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    nb = sum(len(p['b']) for u in book['units'] for p in u['pages'])
    print(f'{bid}: {len(book["units"])} bài, {nb} khối, geo {len(geo)} trang, {nmed} ảnh · index.html {len(page.encode()) // 1024} KB · book.json {os.path.getsize(os.path.join(out, "book.json")) // 1024} KB -> {os.path.relpath(out, REPO)}')


if __name__ == '__main__':
    main()
