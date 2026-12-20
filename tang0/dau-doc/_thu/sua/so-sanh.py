# So do.json của hai lần chạy: python3 -I so-sanh.py _goc _moi kimyo8 fizika8
import json, sys
a, b = sys.argv[1], sys.argv[2]
bad = 0
def walk(x, y, k):
    global bad
    if isinstance(x, dict):
        for kk in set(x) | set(y if isinstance(y, dict) else {}):
            walk(x.get(kk), (y or {}).get(kk) if isinstance(y, dict) else None, k + '.' + kk)
    elif isinstance(x, (int, float)) and not isinstance(x, bool):
        if not isinstance(y, (int, float)) or y < x:
            if not k.endswith('.ov') and not k.endswith('overflow'):
                print('  GIẢM', k, x, '->', y); bad += 1
            elif (y or 0) > x: print('  TRÀN', k, x, '->', y); bad += 1
        elif y != x: print('  tăng', k, x, '->', y)
    elif isinstance(x, list):
        if k.endswith('errs'):
            if len(y or []) > len(x): print('  LỖI MỚI', k, y); bad += 1
        elif x != y: print('  khác', k, x, '->', y)
    elif x != y:
        print('  khác', k, repr(x)[:120], '->', repr(y)[:120])
for book in sys.argv[3:]:
    print('==', book)
    walk(json.load(open(f'{a}/{book}/do.json')), json.load(open(f'{b}/{book}/do.json')), book)
print('TỤT:', bad)
