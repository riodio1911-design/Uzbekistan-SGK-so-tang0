#!/usr/bin/env python3
"""dong-goi.py – đóng gói bản phát hành một cuốn vào URL cũ (dd2, Parity lần 2). KHÔNG publish.

  python3 -I doi-dang/_cong-cu/dong-goi.py <cuon> "<title cũ>" [--caps-extra downloads]

Đọc tang0/dau-doc/dist/<cuon>/index.html + files.json (build.py), ghi phat-hanh/<cuon>/:
  index.html        T0.assetBase = '' (file nằm ở gốc artifact như bản cũ), <title> = tên cũ
  capabilities.json như Kimyo 8 (doi-dang/_phat-hanh/capabilities-kimyo8.json) [+ cap thêm]
  files.json        {published_path: nguồn}. File đã có ở artifact cũ KHÔNG cần gửi lại (publish cập nhật giữ file
                    không nhắc tới) – chỉ liệt kê để đối chiếu ở 'giu_nguyen'. File mới (audio_ru/*) lấy từ media/<cuon>/.
  luot.json         các lượt publish: mỗi lượt ≤ 58 MB file cục bộ và ≤ 250 file.
  kiem-tra.json     đối chiếu: mỗi đường dẫn tham chiếu có trong mã cũ (_cu/index.html) hay trong file mới.
"""
import json, os, re, sys, hashlib

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LIM = 58 * 1000 * 1000
MAXF = 250


def main():
    cuon, title = sys.argv[1], sys.argv[2]
    extra = sys.argv[sys.argv.index('--caps-extra') + 1].split(',') if '--caps-extra' in sys.argv else []
    dist = os.path.join(ROOT, 'tang0', 'dau-doc', 'dist', cuon)
    out = os.path.join(ROOT, 'phat-hanh', cuon)
    os.makedirs(out, exist_ok=True)
    html = open(os.path.join(dist, 'index.html'), encoding='utf-8').read()
    n_ab = html.count("T0.assetBase = 'mau/{book}/';")
    assert n_ab == 1, ('assetBase', n_ab)
    html = html.replace("T0.assetBase = 'mau/{book}/';", "T0.assetBase = '';", 1)
    html, n_t = re.subn(r'<title>.*?</title>', '<title>' + title + '</title>', html, count=1)
    assert n_t == 1
    open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(html)

    fj = json.load(open(os.path.join(dist, 'files.json'), encoding='utf-8'))
    bid, old = fj['book'], fj['old_artifact']
    pre = 'mau/' + bid + '/'
    old_html_p = os.path.join(ROOT, 'doi-dang', cuon, '_cu', 'index.html')
    old_html = open(old_html_p, encoding='utf-8').read() if os.path.exists(old_html_p) else ''
    keep, new, chk = [], {}, {'co_trong_ma_cu': 0, 'khong_thay_trong_ma_cu': []}
    for k, v in sorted(fj['files'].items()):
        p = k[len(pre):] if k.startswith(pre) else k
        loc = os.path.join(ROOT, 'media', cuon, p)
        if p.startswith('audio_ru/') and os.path.exists(loc):
            new[p] = os.path.relpath(loc, ROOT)
            continue
        keep.append(p)
        # mã cũ thường ghép tên file (pages/p' + n + '.jpg'): đối chiếu theo tên thư mục + phần mở rộng
        if p in old_html or os.path.basename(p) in old_html or (os.path.dirname(p) + '/') in old_html:
            chk['co_trong_ma_cu'] += 1
        else:
            chk['khong_thay_trong_ma_cu'].append(p)
    caps = json.load(open(os.path.join(ROOT, 'doi-dang', '_phat-hanh', 'capabilities-kimyo8.json'), encoding='utf-8'))
    for c in extra:
        caps[c] = {}
    json.dump(caps, open(os.path.join(out, 'capabilities.json'), 'w'), ensure_ascii=False, indent=1)

    # lượt: index.html + file mới, gói theo ≤ 58 MB, ≤ 250 file
    size = lambda rp: os.path.getsize(os.path.join(ROOT, rp))
    idx_b = len(html.encode('utf-8'))
    luot, cur, cur_b = [], {}, idx_b
    for p, src in sorted(new.items(), key=lambda x: (len(x[0]), x[0])):
        b = size(src)
        if cur_b + b > LIM or len(cur) + 1 >= MAXF:
            luot.append({'files': cur, 'bytes': cur_b}); cur, cur_b = {}, 0
        cur[p] = src; cur_b += b
    luot.append({'files': cur, 'bytes': cur_b})
    luot[0]['page'] = 'phat-hanh/%s/index.html' % cuon
    plan = {'cuon': cuon, 'url': old, 'title': title, 'capabilities': 'phat-hanh/%s/capabilities.json' % cuon,
            'ghi_chu': 'Publish cập nhật vào url cũ: file không nhắc tới được GIỮ, nên %d file cũ (ảnh trang, audio uz/vi/ru cũ) '
                       'không cần gửi lại. Lượt 1 gửi trang + capabilities; lượt sau chỉ thêm files (cùng url, cùng file_path trang).'
                       % len(keep),
            'luot': [{'so': i + 1, 'bytes': l['bytes'], 'mb': round(l['bytes'] / 1e6, 1), 'so_file': len(l['files']) + (1 if i == 0 else 0),
                      'files': l['files']} for i, l in enumerate(luot)],
            'tong_mb_moi': round((idx_b + sum(size(s) for s in new.values())) / 1e6, 1)}
    json.dump(plan, open(os.path.join(out, 'luot.json'), 'w'), ensure_ascii=False, indent=1)
    json.dump({'page': 'index.html', 'book': bid, 'old_artifact': old, 'moi': new, 'giu_nguyen': keep},
              open(os.path.join(out, 'files.json'), 'w'), ensure_ascii=False, indent=1)
    json.dump(chk, open(os.path.join(out, 'kiem-tra.json'), 'w'), ensure_ascii=False, indent=1)
    print(cuon, 'title=%r' % title, 'index %.1f MB' % (idx_b / 1e6), 'mới %d file' % len(new), 'giữ %d' % len(keep),
          'lượt', [(l['mb'], l['so_file']) for l in plan['luot']], 'không thấy trong mã cũ:', len(chk['khong_thay_trong_ma_cu']),
          chk['khong_thay_trong_ma_cu'][:5], 'sha', hashlib.sha256(html.encode()).hexdigest()[:12])


if __name__ == '__main__':
    main()
