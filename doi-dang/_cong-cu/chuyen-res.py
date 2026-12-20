#!/usr/bin/env python3
"""chuyen-res.py – chuyển kết quả lớp dạng cũ res/<set>_<uid> (phẳng, bản cũ Matematika 5) sang dạng mới
'<uid>/s/<set>' của modules/classroom.js (result_key lồng). Chạy SAU khi bản mới đã phát hành vào URL cũ. Không ghi gì:
chỉ sinh các lô ghi cho ArtifactData action "batch" (≤ 50 mục mỗi lô).

  1) ArtifactData list  url=<url cũ> collection=res  out_dir=<D>       (lặp next_cursor đến hết)
  2) python3 -I doi-dang/_cong-cu/chuyen-res.py <D>/res <ra>
  3) mỗi <ra>/lo-<k>.json: ArtifactData batch url=<url cũ> writes=<nội dung file>

Mỗi tài liệu cũ {set, uid, ok, tot, opd, op, ts} ->
  res/<uid>/s/<set>  = {set, uid, ok, tot, opd, op, mark:null, answers:{}, lang:null, ts, migrated:'res/<set>_<uid>'}
  res/<uid>          = {uid, sets:{<set>:{ok, tot, opd, op, mark:null, ts}}, ts}   (gộp mọi bộ của một học sinh)
Tài liệu đã ở dạng mới (có 'sets', hoặc đường dẫn lồng) được bỏ qua. Tài liệu cũ được GIỮ (không xóa) để đối chiếu.
Nếu res/<uid> đã có (học sinh đã làm trên bản mới trước khi chạy), các mục ghi 'update' và chỉ thêm bộ chưa có –
đọc lại res/<uid> trước, truyền if_version theo version đọc được.
"""
import json, os, re, sys

SEG_OK = re.compile(r'^[A-Za-z0-9_\-.~:@+]{1,200}$')


def seg(x):
    v = str(x)
    return v if SEG_OK.match(v) and v not in ('.', '..') else re.sub(r'[^A-Za-z0-9_\-.~:@+]', lambda m: '~%x' % ord(m.group(0)), v)


def main():
    src, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    writes, summ = [], {}
    for f in sorted(os.listdir(src)):
        if not f.endswith('.json'):
            continue
        d = json.load(open(os.path.join(src, f), encoding='utf-8'))
        d = d.get('data', d)
        if 'sets' in d or not d.get('set') or not d.get('uid'):
            continue
        s, u = d['set'], d['uid']
        body = {k: d.get(k) for k in ('set', 'uid', 'ok', 'tot', 'opd', 'op', 'ts')}
        body.update({'mark': None, 'answers': {}, 'lang': None, 'migrated': 'res/' + f[:-5]})
        writes.append({'op': 'set', 'collection': 'res/%s/s' % seg(u), 'doc_id': seg(s), 'data': body})
        sm = summ.setdefault(u, {'uid': u, 'sets': {}, 'ts': 0})
        sm['sets'][s] = {k: d.get(k) for k in ('ok', 'tot', 'opd', 'op', 'ts')}
        sm['sets'][s]['mark'] = None
        sm['ts'] = max(sm['ts'], d.get('ts') or 0)
    for u, sm in summ.items():
        writes.append({'op': 'update', 'collection': 'res', 'doc_id': seg(u), 'data': sm})
    for i in range(0, len(writes), 50):
        json.dump(writes[i:i + 50], open(os.path.join(out, 'lo-%d.json' % (i // 50 + 1)), 'w'), ensure_ascii=False, indent=1)
    print('tài liệu cũ:', len(writes) - len(summ), 'học sinh:', len(summ), 'lô:', (len(writes) + 49) // 50)


if __name__ == '__main__':
    main()
