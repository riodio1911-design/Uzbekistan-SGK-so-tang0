"""Lớp I – số hoá giáo trình văn học/nhân văn từ PDF → book.json (+ hình cắt, ảnh trang).

Cách chạy (PDF là dữ liệu không tin cậy → -I):
  python3 -I vanhoc11/_cong-cu/trich.py --pdf <giao-trinh.pdf> --out vanhoc11 --book-id vanhoc11 \
      --title "Adabiyot 11-sinf" [--no-images]

Không chép dữ liệu từ bản mẫu nào: mọi thứ đọc từ PDF.
"""
import argparse
import io
import json
import os
import re
import sys
import unicodedata
import warnings

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
warnings.filterwarnings("ignore")

import pymupdf as fitz  # noqa: E402
from PIL import Image  # noqa: E402

import pdfdoc  # noqa: E402

try:
    from pyzbar import pyzbar
except Exception:  # pragma: no cover
    pyzbar = None

SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹"
SUP2D = str.maketrans(SUPS, "0123456789")

# Nhãn hoạt động thường gặp trong SGK văn học Uzbek → mã chung (chỉ để gắn "kind"; nhãn lạ vẫn giữ nguyên chữ)
LABEL_KINDS = [
    (r"^dars davomida", "muc_tieu"),
    (r"^o.ylab ko.ring", "suy_ngam"),
    (r"^topshiriq", "nhiem_vu"),
    (r"^keling,? muhokama", "thao_luan"),
    (r"^mutolaadan oldin", "truoc_khi_doc"),
    (r"^mutolaadan keyin", "sau_khi_doc"),
    (r"^mustaqil o.qish", "doc_doc_lap"),
    (r"^mutolaa$", "doc_them"),
    (r"^ijodiy ish", "sang_tao"),
    (r"^tavsiya", "goi_y"),
    (r"^bilib oling", "kien_thuc"),
    (r"^nazariy ma.lumot", "ly_thuyet"),
    (r"^adabiy laboratoriya", "phong_thi_nghiem_van"),
    (r"^adabiy munozara", "tranh_luan"),
    (r"^eslang", "nhac_lai"),
    (r"^eslatma", "luu_y"),
    (r"^guruh(da|larda) ishlash", "nhom"),
    (r"^tadqiq qiling", "nghien_cuu"),
    (r"^bu .? qiziq", "thu_vi"),
    (r"^munosabat bildiring", "bay_to"),
    (r"^savol", "cau_hoi"),
]

GENRES = [
    (r"romani", "roman"), (r"qissa", "qissa"), (r"hikoya", "hikoya"), (r"drama", "drama"),
    (r"doston", "doston"), (r"masnaviy", "masnaviy"), (r"gazal", "g‘azal"), (r"qasida", "qasida"),
    (r"sonet", "sonet"), (r"sher", "she’r"), (r"terma", "terma"), (r"asar", "asar"),
]


def norm_key(s):
    s = unicodedata.normalize("NFKC", s).lower()
    s = re.sub(r"[‘’ʻʼ`'´]", "", s)
    return re.sub(r"[^\w]+", " ", s).strip()


def label_kind(text):
    k = norm_key(text)
    for pat, code in LABEL_KINDS:
        if re.search(pat.replace(".", "").replace("o ylab", "oylab"), k) or re.search(pat, k):
            return code
    return "khac"


# ---------------------------------------------------------------- hình, QR, bảng
def merge_rects(rects, pad=2):
    rects = [fitz.Rect(r) for r in rects]
    changed = True
    while changed:
        changed = False
        out = []
        for r in rects:
            for o in out:
                if (o + (-pad, -pad, pad, pad)).intersects(r):
                    o |= r
                    changed = True
                    break
            else:
                out.append(fitz.Rect(r))
        rects = out
    return rects


def page_figures(page):
    W, H = page.rect.width, page.rect.height
    rs = []
    for info in page.get_image_info():
        r = fitz.Rect(info["bbox"]) & page.rect
        if r.width < 12 or r.height < 12:
            continue
        rs.append(r)
    out = []
    for r in merge_rects(rs):
        if r.width < 40 or r.height < 40:
            continue
        if r.width * r.height > 0.92 * W * H:  # nền cả trang
            continue
        out.append(r)
    out.sort(key=lambda r: (r.y0, r.x0))
    return out


def page_qr(page):
    if pyzbar is None:
        return []
    dpi = 200
    pix = page.get_pixmap(dpi=dpi)
    im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    k = 72 / dpi
    out = []
    for q in pyzbar.decode(im):
        r = q.rect
        out.append(dict(type=q.type, url=q.data.decode("utf-8", "replace"),
                        bbox=[round(r.left * k, 1), round(r.top * k, 1),
                              round((r.left + r.width) * k, 1), round((r.top + r.height) * k, 1)]))
    out.sort(key=lambda q: (q["bbox"][1], q["bbox"][0]))
    return out


def _cluster(vals, tol=3):
    vals = sorted(vals)
    out = []
    for v in vals:
        if out and v - out[-1][-1] <= tol:
            out[-1].append(v)
        else:
            out.append([v])
    return [sum(g) / len(g) for g in out]


def page_tables(page, chars):
    """Bảng: lấy khung từ find_tables, nhưng tự dựng lưới hàng × cột từ mép ô (ô gộp → None)
    rồi gán ký tự đã khử in chồng vào ô theo tâm; chữ xoay dọc (tiêu đề cột) gắn vào ô chứa nó."""
    out = []
    rot = pdfdoc.rotated_lines(page)
    try:
        tf = page.find_tables()
    except Exception:
        return out
    for tb in tf.tables:
        if tb.row_count < 2 or tb.col_count < 2:
            continue
        xs = [c[0] for row in tb.rows for c in row.cells if c] + [c[2] for row in tb.rows for c in row.cells if c]
        cols = _cluster(xs)
        ys = [row.bbox[1] for row in tb.rows] + [tb.rows[-1].bbox[3]]
        rows_e = _cluster(ys)
        if len(cols) < 3 or len(rows_e) < 3:
            continue
        nr, nc = len(rows_e) - 1, len(cols) - 1
        tx0, ty0, tx1, ty1 = tb.bbox
        rowchars = [[] for _ in range(nr)]
        for c in chars:
            cx, cy = (c["x0"] + c["x1"]) / 2, c["oy"] - c["size"] * 0.3
            if not (tx0 - 1 <= cx <= tx1 + 1 and ty0 - 1 <= cy <= ty1 + 1):
                continue
            ri = max(0, min(nr - 1, sum(1 for y in rows_e[1:-1] if cy >= y)))
            rowchars[ri].append(c)
        rows = []
        for ri in range(nr):
            cell_ls = [[] for _ in range(nc)]
            # dòng trong hàng (tách theo khe ngang) → cột chứa mép trái của dòng (ô gộp nằm ở cột đầu)
            for l in pdfdoc._mklines(rowchars[ri], gap_min=5, gap_k=0.45):
                ci = max(0, min(nc - 1, sum(1 for x in cols[1:-1] if l["x0"] + 2 >= x)))
                cell_ls[ci].append(l)
            cells = []
            for ci in range(nc):
                ls = sorted(cell_ls[ci], key=lambda l: (l["y0"], l["x0"]))
                tx = [l["text"] for l in ls]
                short = [l for l in ls[:-1] if l["x1"] < cols[ci + 1] - 30]
                txt = "\n".join(tx) if len(ls) >= 2 and len(short) >= 0.6 * (len(ls) - 1) else join_lines(tx)
                rt = [r["text"] for r in sorted(rot, key=lambda r: r["x0"])
                      if cols[ci] <= (r["x0"] + r["x1"]) / 2 <= cols[ci + 1] and rows_e[ri] <= (r["y0"] + r["y1"]) / 2 <= rows_e[ri + 1]]
                if rt:
                    txt = " ".join(([txt] if txt else []) + rt)
                cells.append(txt or None)
            rows.append(cells)
        # hàng tiếp nối (cột đầu trống, chữ bắt đầu thường) → nhập vào hàng trên
        merged = []
        for r in rows:
            if merged and not r[0] and merged[-1][0] and any(r) and all((not c) or re.match(r"^[a-zʻ‘’…,.;:)\-]", c) for c in r):
                merged[-1] = [join_lines([a or "", b or ""]) or None for a, b in zip(merged[-1], r)]
            else:
                merged.append(r)
        rows = merged
        # bỏ cột/hàng trống hoàn toàn
        keep = [ci for ci in range(nc) if any(r[ci] for r in rows)]
        rows = [[r[ci] for ci in keep] for r in rows]
        rows = [r for r in rows if any(r)]
        if sum(1 for r in rows for c in r if c) < 2 or len(keep) < 2:
            continue
        out.append(dict(bbox=list(tb.bbox), rows=rows))
    return out


# ---------------------------------------------------------------- dòng → khối
def line_offsets(texts, poem=False):
    """Vị trí [s,e) của từng dòng trong chữ thuần của khối (bỏ chữ số mũ; thơ: các dòng nối liền,
    không ký tự xuống dòng; văn xuôi: theo đúng cách join_lines nối/bỏ gạch nối)."""
    out, offs = "", []
    for t in texts:
        t = re.sub("[" + SUPS + "]", "", t.strip())
        if not t:
            offs.append((len(out), len(out)))
            continue
        if poem or not out:
            s0 = len(out)
        elif re.search(r"\w-$", out) and re.match(r"^[a-zʻ‘’o‘g‘]", t) and not re.search(r"\s-$", out):
            out = out[:-1]
            if offs:
                offs[-1] = (offs[-1][0], len(out))
            s0 = len(out)
        else:
            out += " "
            s0 = len(out)
        out += t
        offs.append((s0, len(out)))
    return offs


def line_boxes(ls, texts, poem=False):
    return [[round(l["x0"], 1), round(l["y0"], 1), round(l["x1"], 1), round(l["y1"], 1), a, b]
            for l, (a, b) in zip(ls, line_offsets(texts, poem))]


def join_lines(texts):
    out = ""
    for t in texts:
        t = t.strip()
        if not t:
            continue
        if not out:
            out = t
        elif re.search(r"\w-$", out) and re.match(r"^[a-zʻ‘’o‘g‘]", t) and not re.search(r"\s-$", out):
            out = out[:-1] + t
        else:
            out += " " + t
    return out


def line_kind(l, H):
    t = l["text"].strip()
    if l["y0"] > H - 80 and re.fullmatch(r"\d{1,3}", t):
        return "page_no"
    if l["white"] and re.fullmatch(r"[\d\s]+", t):
        return "badge"
    if re.fullmatch(r"(\*\s*){3}", t):
        return "separator"
    if l["white"] and l["size"] >= 13.5 and t.upper() == t:
        return "heading"
    if l["white"] and l["size"] <= 10.0 and t.upper() != t:
        return "small_italic"
    if l["white"] and (l["bold"] or "Montserrat" in l["font"]):
        return "label"
    if l["bold"] and re.match(r"(?i)^dars davomida", t):
        return "label"
    if l["size"] >= 13.5:
        return "heading"
    if l["size"] <= 10.0 and re.match(r"^[" + SUPS + r"*]", t):
        return "note"
    if l["size"] <= 10.0 and l["italic"]:
        return "small_italic"
    return "body"


def build_blocks(lines, H, figs):
    blocks = []
    cur = None
    prev = None

    def close():
        nonlocal cur
        if cur:
            blocks.append(cur)
        cur = None

    for l in lines:
        k = line_kind(l, H)
        if k in ("page_no", "badge"):
            continue
        if k == "small_italic":
            near = any(l["x1"] >= f.x0 - 30 and l["x0"] <= f.x1 + 30 and f.y0 - 30 <= l["y0"] <= f.y1 + 30 for f in figs)
            k = "caption" if near else "body"
        t = l["text"]
        new = cur is None or cur["k"] != k
        if not new:
            p = cur["ls"][-1]
            gap = l["y0"] - p["y1"]
            if l["y0"] < p["y0"] - 4 or abs(l["x0"] - p["x0"]) > 120 and l["y0"] < p["y1"] + 2:
                new = True  # sang cột/vùng khác
            elif k in ("label", "separator"):
                new = gap > 4 or l["size"] != p["size"]
            elif k == "heading":
                new = gap > 8 or abs(l["size"] - p["size"]) > 0.6
            elif k == "note":
                new = True  # mỗi chú thích bắt đầu bằng chỉ số
            else:
                if gap > 0.5 * l["size"] or abs(l["size"] - p["size"]) > 0.8:
                    new = True
                elif re.match(r"^(\d{1,2}[.)]|[●•▪■]|[a-d]\))\s", t):
                    new = True
                elif l["x0"] > p["x0"] + 8:
                    # thụt dòng đầu đoạn – trừ dòng tiếp của mục danh sách
                    if cur.get("list") and abs(l["x0"] - cur["cont_x"]) < 6:
                        new = False
                    elif cur.get("list") and l["x0"] > cur["ls"][0]["x0"] + 8 and len(cur["ls"]) == 1:
                        new = False
                    else:
                        new = True
        elif cur is not None and k == "body" and cur["k"] == "note":
            # dòng tiếp của chú thích (chữ nhỏ, không có chỉ số)
            p = cur["ls"][-1]
            if l["size"] <= 10.0 and 0 <= l["y0"] - p["y1"] < 5 and abs(l["x0"] - cur["ls"][0]["x0"]) < 30:
                cur["ls"].append(l)
                prev = l
                continue
        if new:
            close()
            cur = {"k": k, "ls": [l]}
            m = re.match(r"^(\d{1,2}[.)]|[●•▪■]|[a-d]\))\s", t)
            if k == "body" and m:
                cur["list"] = True
                cur["cont_x"] = l["x0"] + 20
            if cur.get("list"):
                pass
        else:
            cur["ls"].append(l)
            if cur.get("list") and len(cur["ls"]) == 2:
                cur["cont_x"] = l["x0"]
        prev = l
    close()
    return blocks


def classify(blocks, W):
    """Gắn loại khối: heading/label/paragraph/poem/list_item/note/caption/separator."""
    bodies = [b for b in blocks if b["k"] == "body"]
    out = []
    for b in blocks:
        ls = b["ls"]
        x0 = min(l["x0"] for l in ls)
        x1 = max(l["x1"] for l in ls)
        y0 = min(l["y0"] for l in ls)
        y1 = max(l["y1"] for l in ls)
        texts = [l["text"] for l in ls]
        o = dict(bbox=[round(x0, 1), round(y0, 1), round(x1, 1), round(y1, 1)], size=ls[0]["size"], font=ls[0]["font"])
        if ls[0]["italic"] and all(l["italic"] for l in ls):
            o["italic"] = True
        k = b["k"]
        if k == "body":
            # lề phải của cột chứa khối
            col = [l for bb in bodies for l in bb["ls"] if abs(l["x0"] - x0) < 45 or (l["x0"] <= x0 + 25 and l["x1"] >= x1 - 5)]
            right = max([l["x1"] for l in col] + [x1])
            short = [l for l in ls[:-1] if l["x1"] < right - 28]
            if b.get("list"):
                o["type"] = "list_item"
                m = re.match(r"^(\d{1,2}[.)]|[●•▪■]|[a-d]\))\s*(.*)$", texts[0])
                o["marker"] = m.group(1)
                o["text"] = join_lines([m.group(2)] + texts[1:])
                o["line_boxes"] = line_boxes(ls, [m.group(2)] + texts[1:])
            elif (len(ls) >= 2 and len(short) >= max(1, 0.6 * (len(ls) - 1)) and right - x0 > 60
                  and sum(abs(l["x0"] - x0) < 4 for l in ls) >= 0.7 * len(ls)):
                o["type"] = "poem"
                o["lines"] = texts
                o["text"] = "\n".join(texts)
                o["line_boxes"] = line_boxes(ls, texts, poem=True)
            else:
                o["type"] = "paragraph"
                o["text"] = join_lines(texts)
                o["line_boxes"] = line_boxes(ls, texts)
                if ls[0]["x0"] > x0 + 8:
                    o["indent"] = True
            if ls[0]["size"] <= 10.5:
                o["small"] = True
            runs = [r for l in ls for r in l.get("bold_runs", [])]
            if runs:
                o["bold"] = runs
        elif k == "heading":
            o["type"] = "heading"
            o["text"] = " ".join(texts)
        elif k == "label":
            o["type"] = "label"
            o["text"] = " ".join(texts)
            o["kind"] = label_kind(o["text"])
        elif k == "note":
            o["type"] = "note"
            t = join_lines(texts)
            m = re.match(r"^([" + SUPS + r"]+|\*+)\s*(.*)$", t, re.S)
            o["n"] = m.group(1).translate(SUP2D)
            o["text"] = m.group(2).strip()
        elif k == "caption":
            o["type"] = "caption"
            o["text"] = join_lines(texts)
        elif k == "separator":
            o["type"] = "separator"
            o["text"] = "* * *"
        out.append(o)
    # tiêu đề phụ dạng "(Romandan parcha)" ngay sau tiêu đề
    for i, o in enumerate(out):
        if o.get("type") == "paragraph" and re.fullmatch(r"\(.{2,40}\)", o["text"]) and i and out[i - 1]["type"] == "heading":
            o["type"] = "subtitle"
    return out


# ---------------------------------------------------------------- mục lục → cấu trúc
def parse_toc(lines):
    entries, theme, buf = [], None, []
    for l in lines:
        t = l["text"].strip()
        if re.match(r"(?i)^(mundarija|oglavlenie|contents|mazmuni)$", t):
            continue
        if l["white"] and l["bold"] and t.upper() == t and not re.search(r"\d+$", t):
            theme = t
            entries.append(dict(kind="theme", title=t, page=None))
            buf = []
            continue
        m = re.match(r"^(.*?)\s*…\s*\.?\s*(\d{1,3})$", t)
        if m:
            title = " ".join(buf + [m.group(1)]).strip()
            buf = []
            entries.append(dict(kind="entry", title=title, page=int(m.group(2)), theme=theme))
        else:
            buf.append(t)
    # trang bắt đầu của chủ đề = trang của mục đầu tiên
    for i, e in enumerate(entries):
        if e["kind"] == "theme":
            nxt = next((x for x in entries[i + 1:] if x["kind"] == "entry"), None)
            e["page"] = nxt["page"] if nxt else None
    return entries


def genre_of(title):
    t = norm_key(title)
    rest = re.sub(r"^.*”", "", title)
    rk = norm_key(rest) or t
    for pat, g in GENRES:
        if re.search(pat, rk):
            return g
    return None


# ---------------------------------------------------------------- chính
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pdf", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--book-id", required=True)
    ap.add_argument("--title", default=None)
    ap.add_argument("--lang", default="uz")
    ap.add_argument("--no-images", action="store_true")
    ap.add_argument("--write-lock", default=None, help="ghi khoá id khối (giá trị = nhãn phát hành, vd. 2026-12-20)")
    ap.add_argument("--page-width", type=int, default=1200)
    ap.add_argument("--quality", type=int, default=70)
    a = ap.parse_args()

    doc = fitz.open(a.pdf)
    os.makedirs(os.path.join(a.out, "pages"), exist_ok=True)
    os.makedirs(os.path.join(a.out, "img"), exist_ok=True)

    pages, blocks, figures, qrs, tables, notes = [], [], [], [], [], []
    toc_lines = None
    for pi, page in enumerate(doc):
        pn = pi + 1
        W, H = page.rect.width, page.rect.height
        chars = pdfdoc._chars(page)
        lines = pdfdoc.order_lines(pdfdoc._mklines(chars))
        if toc_lines is None and any(re.match(r"(?i)^(mundarija|oglavlenie|contents)$", l["text"].strip()) for l in lines):
            toc_lines = lines
        figs = page_figures(page)
        qr = page_qr(page)
        qrect = [fitz.Rect(q["bbox"]) for q in qr]
        figs = [f for f in figs if not any(f.intersects(q) and (f & q).get_area() > 0.5 * q.get_area() for q in qrect)]
        tbs = page_tables(page, chars)
        trects = [fitz.Rect(t["bbox"]) for t in tbs]

        def in_table(l):
            cx, cy = (l["x0"] + l["x1"]) / 2, (l["y0"] + l["y1"]) / 2
            return next((i for i, r in enumerate(trects) if r.x0 - 1 <= cx <= r.x1 + 1 and r.y0 - 1 <= cy <= r.y1 + 1), None)

        page_no = None
        seq, pending = [], []
        tb_pos = {}
        for l in lines:
            ti = in_table(l)
            if ti is not None:
                tb_pos.setdefault(ti, len(pending))
                continue
            if l["y0"] > H - 80 and re.fullmatch(r"\d{1,3}", l["text"].strip()):
                page_no = l["text"].strip()
            pending.append(l)
        raw = build_blocks(pending, H, figs)
        cls = classify(raw, W)
        # chèn bảng vào đúng chỗ (theo toạ độ y)
        items = [("b", o) for o in cls]
        for ti, t in enumerate(tbs):
            y = t["bbox"][1]
            pos = next((i for i, (_, o) in enumerate(items) if o.get("bbox", [0, 0])[1] > y + 1 and abs(o["bbox"][0] - t["bbox"][0]) < 200), len(items))
            items.insert(pos, ("t", t))
        pids = []
        for kind, o in items:
            bid = f"p{pn:03d}-b{len(pids) + 1:02d}"
            if kind == "t":
                tid = f"t{len(tables) + 1:03d}"
                tables.append(dict(id=tid, page=pn, bbox=[round(v, 1) for v in o["bbox"]], rows=o["rows"]))
                blk = dict(id=bid, page=pn, type="table", table=tid, bbox=[round(v, 1) for v in o["bbox"]])
            else:
                blk = dict(id=bid, page=pn, **o)
                if o["type"] == "note":
                    nid = f"n{len(notes) + 1:04d}"
                    blk["note_id"] = nid
                    nt = dict(id=nid, page=pn, n=o["n"], text=o["text"], block=bid)
                    m = re.match(r"^([^–—:]{1,60}?)\s+[–—-]\s+(.+)$", o["text"])
                    if m:
                        nt["term"] = m.group(1).strip()
                        nt["definition"] = m.group(2).strip()
                    notes.append(nt)
            blocks.append(blk)
            pids.append(bid)
        # hình
        fids = []
        for f in figs:
            fid = f"f{len(figures) + 1:03d}"
            fn = f"img/p{pn:03d}-{fid}.webp"
            if not a.no_images:
                pix = page.get_pixmap(dpi=150, clip=f)
                Image.frombytes("RGB", (pix.width, pix.height), pix.samples).save(os.path.join(a.out, fn), "WEBP", quality=75)
            cap = None
            best = None
            for b in blocks:
                if b["page"] != pn or b.get("type") != "caption":
                    continue
                bx0, by0, bx1, by1 = b["bbox"]
                d = min(abs(by0 - f.y1), abs(f.y0 - by1), abs(bx0 - f.x1) + abs(by0 - f.y0) * 0.2)
                if best is None or d < best:
                    best, cap = d, b
            fig = dict(id=fid, page=pn, src=fn, bbox=[round(v, 1) for v in f],
                       source=f"PDF giáo trình, trang {pn} (cắt từ ảnh trang)")
            if cap and best < 60:
                fig["caption"] = cap["text"]
                fig["caption_block"] = cap["id"]
                cap.setdefault("figure", fid)
            figures.append(fig)
            fids.append(fid)
        # QR
        qids = []
        for q in qr:
            qid = f"q{len(qrs) + 1:03d}"
            near = None
            for b in blocks:
                if b["page"] == pn and b.get("type") == "label":
                    if b["bbox"][1] <= q["bbox"][1] + 5:
                        near = b
            qrs.append(dict(id=qid, page=pn, url=q["url"], bbox=q["bbox"], symbology=q["type"],
                            near_label=(near or {}).get("text"), near_block=(near or {}).get("id")))
            qids.append(qid)
        if not a.no_images:
            z = a.page_width / W
            pix = page.get_pixmap(matrix=fitz.Matrix(z, z))
            Image.frombytes("RGB", (pix.width, pix.height), pix.samples).save(
                os.path.join(a.out, "pages", f"p{pn:03d}.webp"), "WEBP", quality=a.quality, method=6)
        pages.append(dict(n=pn, label=page_no or str(pn), image=f"pages/p{pn:03d}.webp",
                          size=[round(W, 1), round(H, 1)], blocks=pids, figures=fids, qr=qids,
                          chars=sum(len(b.get("text", "")) for b in blocks[len(blocks) - len(pids):])))
        print(f"trang {pn}: {len(pids)} khối, {len(fids)} hình, {len(qids)} QR", file=sys.stderr)

    # liên kết chỉ số chú thích trong khối ↔ chú thích cùng trang
    by_page = {}
    for nt in notes:
        by_page.setdefault(nt["page"], []).append(nt)
    for b in blocks:
        if b.get("type") in ("paragraph", "poem", "list_item", "heading", "subtitle") and b.get("text"):
            for m in re.finditer(r"[" + SUPS + r"]+", b["text"]):
                n = m.group(0).translate(SUP2D)
                for nt in by_page.get(b["page"], []):
                    if nt["n"] == n:
                        b.setdefault("note_refs", []).append(nt["id"])
                        nt.setdefault("ref_block", b["id"])

    toc = parse_toc(toc_lines or [])
    themes_k = {norm_key(e["title"]) for e in toc if e["kind"] == "theme"}
    for b in blocks:
        if b.get("type") in ("label", "heading"):
            if norm_key(b["text"]) in themes_k:
                b["type"], b["level"] = "heading", "theme"
                b.pop("kind", None)
            elif b["type"] == "heading":
                f = b.get("font", "")
                b["level"] = "author" if "Calibri" in f else ("title" if "Montserrat" in f else "section")
    structure, works, timeline = build_structure(toc, blocks, pages)
    glossary = build_glossary(notes, blocks)

    book = dict(
        schema="khung-sach-nhan-van/0.1",
        book_id=a.book_id,
        title=a.title or (doc.metadata or {}).get("title"),
        lang=a.lang,
        subject="adabiyot",
        source=dict(file=os.path.basename(a.pdf), pages=len(doc), producer=(doc.metadata or {}).get("producer"),
                    creator=(doc.metadata or {}).get("creator")),
        toc=toc,
        structure=structure,
        works=works,
        pages=pages,
        blocks=blocks,
        notes=notes,
        tables=tables,
        figures=figures,
        qr=qrs,
        glossary=glossary,
        timeline=timeline,
        stats=dict(pages=len(pages), blocks=len(blocks), notes=len(notes), tables=len(tables),
                   figures=len(figures), qr=len(qrs), works=len(works), glossary=len(glossary),
                   timeline=len(timeline),
                   chars=sum(len(b.get("text", "")) for b in blocks)),
    )
    # khoá id khối: sau khi phát hành, id + thứ tự pages[].blocks phải giữ nguyên (đánh dấu của HS neo theo id)
    import hashlib
    lock_fn = os.path.join(a.out, "_cong-cu", "khoa-id.json")
    sig = [[b["id"], hashlib.sha1((b.get("text") or b.get("table") or "").encode("utf-8")).hexdigest()[:10]] for b in blocks]
    if os.path.exists(lock_fn):
        old = json.load(open(lock_fn, encoding="utf-8"))
        od = dict((i, h) for i, h in old["blocks"])
        nd = dict((i, h) for i, h in sig)
        lost = [i for i in od if i not in nd]
        changed = [i for i in od if i in nd and od[i] != nd[i]]
        book_ids_note = dict(locked=old.get("locked"), missing=len(lost), changed_text=len(changed))
        print(f"KHOÁ ID: thiếu {len(lost)}, đổi chữ {len(changed)} (so với {lock_fn})", file=sys.stderr)
        if lost and not a.write_lock:
            print("CẢNH BÁO: id đã khoá bị mất – không ghi đè khi đã phát hành!", file=sys.stderr)
    else:
        book_ids_note = None
    if a.write_lock:
        json.dump(dict(locked=a.write_lock, blocks=sig), open(lock_fn, "w", encoding="utf-8"), ensure_ascii=False)
    book["id_lock"] = book_ids_note or dict(locked=a.write_lock) if (book_ids_note or a.write_lock) else None
    with open(os.path.join(a.out, "book.json"), "w", encoding="utf-8") as f:
        json.dump(book, f, ensure_ascii=False, indent=1)
    print(json.dumps(book["stats"], ensure_ascii=False))


_bcache = {}


def blocks_by_id(blocks, bid):
    if bid not in _bcache:
        for b in blocks:
            _bcache[b["id"]] = b
    return _bcache.get(bid, {})


def find_title_block(blocks, page, title):
    """Khối tiêu đề trên trang khớp tên mục lục (bỏ ngoặc kép, hoa/thường)."""
    core = re.sub(r"[“”\"]", "", title.split("”")[0]) if "“" in title else title
    ck = norm_key(core)
    best = None
    for b in blocks:
        if b["page"] != page or b.get("type") not in ("heading", "label"):
            continue
        bk = norm_key(b.get("text", ""))
        if bk and (bk in ck or ck in bk or ck[:18] == bk[:18]):
            best = b
            break
    return best


def build_structure(toc, blocks, pages):
    ents = [e for e in toc if e["kind"] == "entry"]
    order = {b["id"]: i for i, b in enumerate(blocks)}
    # điểm bắt đầu (chỉ số khối) của mỗi mục
    starts = []
    for e in ents:
        tb = find_title_block(blocks, e["page"], e["title"])
        if tb is None:
            first = next((b for b in blocks if b["page"] == e["page"]), None)
            idx = order[first["id"]] if first else len(blocks)
        else:
            idx = order[tb["id"]]
            # lùi về nhãn "Mutolaadan oldin"/khối dẫn ngay trước tiêu đề tác phẩm trên cùng trang? không – giữ tiêu đề
        starts.append(idx)
    # sửa thứ tự không tăng
    for i in range(1, len(starts)):
        if starts[i] < starts[i - 1]:
            starts[i] = starts[i - 1]
    last_page = pages[-1]["n"]

    def page_has_years(pn):
        for b in blocks:
            if b["page"] == pn and re.fullmatch(r"\(\s*\d{3,4}\s*[–-]\s*(\d{3,4})?\s*\)|\(\s*\d{4}\s*\)", b.get("text", "").strip()):
                return b
        return None

    secs = []
    for i, e in enumerate(ents):
        s = starts[i]
        t_end = starts[i + 1] if i + 1 < len(ents) else len(blocks)
        bids = [b["id"] for b in blocks[s:t_end]]
        title = e["title"]
        if title.startswith("“"):
            kind = "work"
        elif re.match(r"(?i)^adabiy laboratoriya", title):
            kind = "lab"
        elif re.match(r"(?i)^nazariy ma.lumot", title):
            kind = "theory"
        elif page_has_years(e["page"]):
            kind = "author"
        else:
            kind = "article"
        pg = [blocks[j]["page"] for j in range(s, t_end)] or [e["page"]]
        secs.append(dict(id=f"s{i + 1:02d}", kind=kind, title=title, theme=e.get("theme"),
                         page_start=min(pg), page_end=max(pg), blocks=bids))
    # nhóm: chủ đề → bài (tác giả + tác phẩm theo sau; bài viết/lab/lý thuyết đứng riêng)
    themes = []
    tmap = {}
    for sct in secs:
        th = sct["theme"] or "(Mở đầu)"
        if th not in tmap:
            tmap[th] = dict(id=f"c{len(themes) + 1:02d}", title=th, lessons=[])
            themes.append(tmap[th])
        T = tmap[th]
        if sct["kind"] in ("author", "article", "lab", "theory") or not T["lessons"]:
            T["lessons"].append(dict(id=f"{T['id']}-l{len(T['lessons']) + 1:02d}", title=sct["title"],
                                     kind=sct["kind"], sections=[]))
        T["lessons"][-1]["sections"].append(sct)
    for T in themes:
        for L in T["lessons"]:
            L["page_start"] = min(s["page_start"] for s in L["sections"])
            L["page_end"] = max(s["page_end"] for s in L["sections"])
        T["page_start"] = min(L["page_start"] for L in T["lessons"])
        T["page_end"] = max(L["page_end"] for L in T["lessons"])
    # tác phẩm + trục thời gian
    works, timeline = [], []
    bmap = {b["id"]: b for b in blocks}
    for T in themes:
        for L in T["lessons"]:
            author, years = None, None
            if L["kind"] == "author":
                author = L["title"]
                yb = page_has_years(L["sections"][0]["page_start"])
                if yb:
                    years = yb["text"].strip("() ")
                    m = re.findall(r"\d{3,4}", years)
                    timeline.append(dict(author=author, years=years.replace(" ", ""),
                                         born=int(m[0]) if m else None,
                                         died=int(m[1]) if len(m) > 1 else None,
                                         page=L["page_start"], lesson=L["id"]))
                    L["author"] = dict(name=author, years=years.replace(" ", ""))
            for sct in L["sections"]:
                if sct["kind"] != "work":
                    continue
                names = re.findall(r"“([^”]+)”", sct["title"])
                w = dict(id=f"w{len(works) + 1:02d}", title=sct["title"], names=names,
                         genre=genre_of(sct["title"]), excerpt=bool(re.search(r"(?i)parcha", sct["title"])),
                         author=author, theme=T["title"], lesson=L["id"], section=sct["id"],
                         page_start=sct["page_start"], page_end=sct["page_end"])
                body = [bmap[i] for i in sct["blocks"]]
                w["counts"] = dict(paragraph=sum(b["type"] == "paragraph" for b in body),
                                   poem=sum(b["type"] == "poem" for b in body),
                                   poem_lines=sum(len(b.get("lines", [])) for b in body),
                                   notes=sum(b["type"] == "note" for b in body),
                                   tasks=sum(b["type"] == "list_item" for b in body))
                works.append(w)
                sct["work"] = w["id"]
    return themes, works, timeline


def build_glossary(notes, blocks):
    gl, seen = [], set()
    for nt in notes:
        if nt.get("term"):
            k = norm_key(nt["term"])
            if k in seen:
                continue
            seen.add(k)
            gl.append(dict(term=nt["term"], definition=nt["definition"], page=nt["page"], source="footnote", note=nt["id"]))
    # thuật ngữ lý luận: chữ đậm mở đầu đoạn trong khối sau nhãn/tiêu đề lý thuyết
    in_theory = False
    for b in blocks:
        if b.get("type") in ("label", "heading"):
            in_theory = bool(re.search(r"(?i)nazariy ma.lumot|bilib oling", b.get("text", ""))) or (in_theory and b["type"] == "heading")
            continue
        if in_theory and b.get("type") == "paragraph" and b.get("bold"):
            first = b["bold"][0].strip(" .:–-")
            rest = b["text"][len(b["bold"][0]):].lstrip() if b["text"].startswith(b["bold"][0]) else ""
            if 2 < len(first) < 60 and rest[:1] in ("–", "—", "-", "("):
                m = re.match(re.escape(b["bold"][0]) + r"\s*[–—-]?\s*(.*)", b["text"])
                k = norm_key(first)
                if k in seen:
                    continue
                seen.add(k)
                d = (m.group(1) if m else b["text"])
                gl.append(dict(term=first, definition=d[:400], page=b["page"], source="theory", block=b["id"]))
    return gl


if __name__ == "__main__":
    main()
