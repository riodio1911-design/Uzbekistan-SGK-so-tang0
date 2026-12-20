"""Đọc lại chữ từ PDF giáo trình (InDesign) theo dòng/cột, khử chữ in chồng.

Dùng chung cho mọi sách văn học/nhân văn: không có gì viết cứng theo sách.
Chạy bằng `python3 -I` (PDF là dữ liệu không tin cậy).
"""
import re
import unicodedata

SUP = str.maketrans("0123456789*", "⁰¹²³⁴⁵⁶⁷⁸⁹*")
WHITE = 16777215


def _chars(page):
    """Tất cả ký tự của trang (rawdict), đã khử bản in chồng (cùng ký tự, lệch ≤ ~0,75pt)."""
    raw = page.get_text("rawdict")
    out, seen = [], {}
    for b in raw["blocks"]:
        if b.get("type") != 0:
            continue
        for l in b["lines"]:
            if abs(l["dir"][1]) > 0.2:  # chữ xoay dọc: bỏ
                continue
            for s in l["spans"]:
                font, size, color, flags = s["font"], s["size"], s["color"], s["flags"]
                for ch in s["chars"]:
                    c = ch["c"]
                    ox, oy = ch["origin"]
                    k = (c, round(ox * 2), round(oy * 2))
                    dup = False
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            if (c, k[1] + dx, k[2] + dy) in seen:
                                dup = True
                    if dup:
                        continue
                    seen[k] = 1
                    x0, y0, x1, y1 = ch["bbox"]
                    out.append(dict(c=c, x0=x0, x1=x1, ox=ox, oy=oy, size=size,
                                    font=font, color=color,
                                    bold="Bold" in font or "Black" in font or bool(flags & 16),
                                    italic="Italic" in font or bool(flags & 2)))
    return out


def _mklines(chars, gap_min=14, gap_k=1.6):
    spaces = [c for c in chars if not c["c"].strip()]
    chars = [c for c in chars if c["c"].strip()]
    big = [c for c in chars if c["size"] >= 8]
    small = [c for c in chars if c["size"] < 8]
    big.sort(key=lambda c: (round(c["oy"], 1), c["ox"]))
    rows = []  # cụm theo đường chân chữ
    for c in big:
        placed = False
        for r in rows[-6:]:
            if abs(r["oy"] - c["oy"]) <= max(1.6, 0.18 * c["size"]):
                r["cs"].append(c)
                placed = True
                break
        if not placed:
            rows.append({"oy": c["oy"], "cs": [c]})
    # chữ nhỏ (chỉ số trên) gắn vào dòng chứa nó
    for c in small:
        best = None
        for r in rows:
            sz = max(x["size"] for x in r["cs"])
            if r["oy"] - 0.75 * sz <= c["oy"] <= r["oy"] + 1.5:
                xs = [x["x0"] for x in r["cs"]] + [x["x1"] for x in r["cs"]]
                if min(xs) - 20 <= c["ox"] <= max(xs) + 20:
                    d = abs(r["oy"] - c["oy"])
                    if best is None or d < best[0]:
                        best = (d, r)
        if best:
            rx0 = min(x["x0"] for x in best[1]["cs"])
            c["sup"] = c["oy"] < best[1]["oy"] - 1.0 or c["x1"] <= rx0 + 0.5
            best[1]["cs"].append(c)
        else:
            rows.append({"oy": c["oy"], "cs": [c]})
    # dấu cách: gắn vào dòng có đường chân gần nhất (dấu cách có thể nằm lệch chân chữ vài pt)
    spans = []
    for r in rows:
        xs = [x["x0"] for x in r["cs"]] + [x["x1"] for x in r["cs"]]
        spans.append((min(xs), max(xs)))
    for c in spaces:
        best = None
        for r, (a0, a1) in zip(rows, spans):
            d = abs(r["oy"] - c["oy"])
            if d <= 4.5 and a0 - 3 <= c["x0"] <= a1 + 3 and (best is None or d < best[0]):
                best = (d, r)
        if best:
            best[1]["cs"].append(c)
    lines = []
    for r in rows:
        # glyph không bề rộng (phần sau của chữ ghép fi/fl) đứng ngay sau glyph trước
        cs = sorted(r["cs"], key=lambda c: c["ox"] - (0.3 if c["x1"] - c["x0"] < 0.1 else 0))
        seg = [cs[0]]
        segs = [seg]
        for c in cs[1:]:
            prev = seg[-1]
            sz = max(prev["size"], c["size"])
            gap = c["x0"] - prev["x1"]
            ratio = max(prev["size"], c["size"]) / max(0.1, min(prev["size"], c["size"]))
            split = gap > max(gap_min, gap_k * sz) and not (prev["c"] == "." and c["c"] in ". ")
            if not split and gap > 3 and ratio > 1.15 and not (c.get("sup") or prev.get("sup")):
                split = True
            if not split and (prev["color"] == WHITE) != (c["color"] == WHITE) and prev["c"].strip() and c["c"].strip() and gap > 3:
                split = True
            if split:
                seg = [c]
                segs.append(seg)
            else:
                seg.append(c)
        for seg in segs:
            ln = _line(seg)
            if ln and ln["text"].strip():
                lines.append(ln)
    lines.sort(key=lambda l: (l["y0"], l["x0"]))
    return lines


def _line(cs):
    txt = []
    prev = None
    for i, c in enumerate(cs):
        ch = c["c"]
        if ch == " " and i + 1 < len(cs) and cs[i + 1]["x0"] - c["x0"] < 1.0:
            continue  # dấu cách không bề rộng (dư từ lần dàn trang trước) → bỏ
        if ch.strip() and c["x1"] - c["x0"] < 0.05 and not (prev is not None and prev["c"] in "fF"):
            continue  # glyph không bề rộng mồ côi (mảnh in chồng), trừ phần sau chữ ghép fi/fl
        if ch == " " and prev is not None and c["x0"] < prev["x1"] - 1.0:
            continue  # dấu cách nằm đè lên glyph trước (chữ ghép fi/fl) → bỏ
        if c.get("sup") and c["color"] == WHITE:
            continue
        if c.get("sup") and ch.strip():
            ch = ch.translate(SUP)
        if prev is not None and ch != " " and prev["c"] != " ":
            gap = c["x0"] - prev["x1"]
            if gap > 0.22 * max(c["size"], prev["size"]):
                txt.append(" ")
        txt.append(ch)
        prev = c
    text = re.sub(r" {2,}", " ", "".join(txt)).strip()
    text = re.sub(r"\.{4,}", " … ", text)
    text = re.sub(r"( … )+", " … ", text)
    text = re.sub(r" {2,}", " ", text).strip()
    runs, cur = [], []
    for c in cs:
        if c["bold"] and not c.get("sup"):
            cur.append(c["c"])
        else:
            if len("".join(cur).strip()) >= 3:
                runs.append("".join(cur).strip())
            cur = []
    if len("".join(cur).strip()) >= 3:
        runs.append("".join(cur).strip())
    body = [c for c in cs if c["c"].strip() and not c.get("sup")] or [c for c in cs if c["c"].strip()]
    if not body:
        return None
    n = len(body)
    size = sorted(c["size"] for c in body)[n // 2]
    return dict(
        text=text, bold_runs=runs,
        x0=min(c["x0"] for c in cs), x1=max(c["x1"] for c in cs),
        y0=min(c["oy"] - c["size"] * 0.8 for c in body), y1=max(c["oy"] + c["size"] * 0.2 for c in body),
        oy=sorted(c["oy"] for c in body)[n // 2],
        size=round(size, 1),
        bold=sum(c["bold"] for c in body) / n > 0.6,
        italic=sum(c["italic"] for c in body) / n > 0.6,
        white=sum(c["color"] == WHITE for c in body) / n > 0.6,
        font=max(set(c["font"] for c in body), key=lambda f: sum(c["font"] == f for c in body)),
        color=max(set(c["color"] for c in body), key=lambda f: sum(c["color"] == f for c in body)),
    )


def _bands(lines):
    bands = []
    for l in lines:
        if bands and l["y0"] < bands[-1]["y1"] - 1.0:
            b = bands[-1]
            b["ls"].append(l)
            b["y1"] = max(b["y1"], l["y1"])
        else:
            bands.append({"ls": [l], "y0": l["y0"], "y1": l["y1"]})
    return bands


def _occupied(ls):
    iv = sorted((l["x0"], l["x1"]) for l in ls)
    out = []
    for a, b in iv:
        if out and a <= out[-1][1] + 2:
            out[-1][1] = max(out[-1][1], b)
        else:
            out.append([a, b])
    return out


def _internal_gaps(ls):
    occ = _occupied(ls)
    return [(occ[i][1], occ[i + 1][0]) for i in range(len(occ) - 1) if occ[i + 1][0] - occ[i][1] >= 10]


def _crosses(ls, g):
    a, b = g
    return any(l["x0"] < b - 1 and l["x1"] > a + 1 for l in ls)


def _shrink(g, ls):
    """Phần còn trống của khe g sau khi trừ các dòng của dải ls."""
    pieces = [list(g)]
    for a, b in _occupied(ls):
        nxt = []
        for x, y in pieces:
            if b <= x or a >= y:
                nxt.append([x, y])
                continue
            if a > x:
                nxt.append([x, a])
            if b < y:
                nxt.append([b, y])
        pieces = nxt
    return [tuple(p) for p in pieces if p[1] - p[0] >= 10]


def order_lines(lines):
    """Thứ tự đọc: phát hiện vùng nhiều cột (cột trái đọc hết rồi tới cột phải)."""
    bands = _bands(lines)
    out = []
    i = 0
    while i < len(bands):
        gaps = _internal_gaps(bands[i]["ls"])
        if not gaps:
            out.extend(sorted(bands[i]["ls"], key=lambda l: l["x0"]))
            i += 1
            continue
        region = list(bands[i]["ls"])
        j = i + 1
        while j < len(bands):
            ng = []
            for g in gaps:
                ng += _shrink(g, bands[j]["ls"])
            if not ng:
                break
            gaps = ng
            region += bands[j]["ls"]
            j += 1
        g = max(gaps, key=lambda g: g[1] - g[0])
        mid = (g[0] + g[1]) / 2
        left = [l for l in region if l["x1"] <= mid]
        right = [l for l in region if l["x1"] > mid]
        out.extend(order_lines(sorted(left, key=lambda l: (l["y0"], l["x0"]))) if _internal_gaps(left) else sorted(left, key=lambda l: l["y0"]))
        out.extend(order_lines(sorted(right, key=lambda l: (l["y0"], l["x0"]))) if len(right) > 1 else right)
        i = j
    return out


def page_lines(page):
    return order_lines(_mklines(_chars(page)))


def norm(s):
    s = unicodedata.normalize("NFKC", s)
    s = s.replace("ʻ", "‘").replace("ʼ", "’").replace("`", "‘").replace("'", "’")
    return s


def rotated_lines(page):
    """Chữ xoay dọc (vd. tiêu đề cột bảng); khử bản in chồng bằng cách giữ dòng dài nhất mỗi vị trí."""
    out = []
    for b in page.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            if abs(l["dir"][1]) <= 0.2:
                continue
            t = "".join(s["text"] for s in l["spans"]).strip()
            if not t:
                continue
            x0, y0, x1, y1 = l["bbox"]
            same = next((o for o in out if abs(o["x0"] - x0) < 2 and not (y1 < o["y0"] or y0 > o["y1"])), None)
            if same:
                if len(t) > len(same["text"]):
                    same.update(text=t, y0=y0, y1=y1)
                continue
            out.append(dict(text=t, x0=x0, y0=y0, x1=x1, y1=y1, dir=list(l["dir"])))
    # hai dòng xoay liền nhau cùng ô (vd. "Yusufbek" + "hoji") giữ riêng; ô bảng sẽ ghép
    return out
