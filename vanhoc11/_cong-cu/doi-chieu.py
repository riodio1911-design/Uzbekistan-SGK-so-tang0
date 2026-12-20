"""Đối chiếu nguồn: chữ đọc lại (book.json) so với (A) chữ OCR từ ảnh trang PDF và (B) lớp chữ PDF (pdftotext).

  python3 -I vanhoc11/_cong-cu/doi-chieu.py --pdf <giao-trinh.pdf> --book vanhoc11/book.json \
      --out vanhoc11/DOI-CHIEU.md [--cache <thư mục OCR>] [--lang eng] [--jobs 4]

Chỉ số mỗi trang (trên chuỗi chuẩn hoá: NFKC, chữ thường, bỏ dấu câu/khoảng trắng/dấu nháy o‘ g‘):
  - trung_kt  = F1 của bộ 3-gram ký tự (độ trùng ký tự, không phụ thuộc thứ tự cột)
  - thieu     = tỉ lệ 3-gram của nguồn KHÔNG có trong bản đọc lại (chữ bị mất)
  - thua      = tỉ lệ 3-gram của bản đọc lại KHÔNG có trong nguồn (chữ thừa/sai)
Trang đạt khi trung_kt(OCR) ≥ 0,98 HOẶC trung_kt(lớp chữ PDF) ≥ 0,98 mà không lệch quá 0,05 với OCR
(lớp chữ PDF của InDesign có in chồng → pdftotext lặp từ; OCR có lỗi nhận dạng → hai nguồn bù nhau).
"""
import argparse
import collections
import concurrent.futures as cf
import json
import os
import re
import subprocess
import sys
import tempfile
import unicodedata

SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹"


def normalize(s):
    s = re.sub("[" + SUPS + "]", "", s)
    # chỉ số chú thích dính sau chữ ("Sikandar2kim", "ko‘targani1"): pdftotext ghi thành chữ số thường → bỏ ở mọi bên
    s = re.sub(r"(?<=[^\W\d_])\d{1,2}(?!\d)", "", s)
    s = unicodedata.normalize("NFKC", s).lower()
    s = s.replace("ﬁ", "fi").replace("ﬂ", "fl")
    s = re.sub(r"[ʻʼ‘’`'´]", "", s)  # dấu nháy o‘ g‘ ’ (ʻ ʼ là "chữ" trong Unicode nên phải bỏ riêng)
    s = re.sub(r"[^\w]|_", "", s)
    return s


def grams(s, n=3):
    return collections.Counter(s[i:i + n] for i in range(max(0, len(s) - n + 1)))


def score(mine, ref):
    a, b = grams(normalize(mine)), grams(normalize(ref))
    na, nb = sum(a.values()), sum(b.values())
    if na == 0 and nb == 0:
        return dict(trung_kt=1.0, thieu=0.0, thua=0.0, n_doc=0, n_nguon=0)
    inter = sum((a & b).values())
    f1 = 2 * inter / (na + nb) if na + nb else 0
    return dict(trung_kt=round(f1, 4), thieu=round(1 - inter / nb, 4) if nb else 0.0,
                thua=round(1 - inter / na, 4) if na else 0.0, n_doc=len(normalize(mine)), n_nguon=len(normalize(ref)))


def missing_words(mine, ref, k=8):
    m = set(normalize(w) for w in re.findall(r"\w[\w‘’ʻʼ'-]*", mine))
    out = []
    for w in re.findall(r"\w[\w‘’ʻʼ'-]*", ref):
        nw = normalize(w)
        if len(nw) >= 4 and nw not in m and not any(nw in x for x in m) and w not in out:
            out.append(w)
        if len(out) >= k:
            break
    return out


def page_text(book, pn):
    bm = {b["id"]: b for b in book["blocks"]}
    tm = {t["id"]: t for t in book["tables"]}
    pg = book["pages"][pn - 1]
    parts = []
    for bid in pg["blocks"]:
        b = bm[bid]
        if b["type"] == "table":
            for row in tm[b["table"]]["rows"]:
                parts += [c for c in row if c]
        else:
            if b.get("type") == "list_item":
                parts.append(b.get("marker", ""))
            if b.get("type") == "note":
                parts.append(b.get("n", ""))
            parts.append(b.get("text", ""))
    return "\n".join(parts)


def pdftext(pdf, pn):
    r = subprocess.run(["pdftotext", "-f", str(pn), "-l", str(pn), "-enc", "UTF-8", pdf, "-"], capture_output=True)
    t = r.stdout.decode("utf-8", "replace")
    lines = [l for l in t.splitlines() if not re.fullmatch(r"\s*\d{1,3}\s*", l)]  # bỏ số trang/số hiệu QR
    return "\n".join(lines)


TESSDATA = None
MIN_CONF = 0  # đã thử 50: bỏ cả chữ thật trên nền màu/nghiêng → điểm OCR tụt 98,9 → 96,8 %; giữ 0


def ocr(pdf, pn, cache, lang):
    fn = os.path.join(cache, f"p{pn:03d}.txt")
    if os.path.exists(fn):
        return open(fn, encoding="utf-8").read()
    with tempfile.TemporaryDirectory() as td:
        base = os.path.join(td, "p")
        subprocess.run(["pdftoppm", "-r", "300", "-gray", "-png", "-f", str(pn), "-l", str(pn), "-singlefile", pdf, base], check=True)
        cmd = ["tesseract", base + ".png", "-", "-l", lang, "--psm", "3", "tsv"]
        if TESSDATA:
            cmd[3:3] = ["--tessdata-dir", TESSDATA]
        r = subprocess.run(cmd, capture_output=True)
    # TSV: chỉ giữ từ có độ tin cậy ≥ MIN_CONF (bỏ "chữ" giả do OCR đọc vào tranh minh hoạ)
    lines = {}
    for row in r.stdout.decode("utf-8", "replace").splitlines()[1:]:
        f = row.split("\t")
        if len(f) < 12 or not f[11].strip():
            continue
        try:
            conf = float(f[10])
        except ValueError:
            continue
        if conf < MIN_CONF:
            continue
        lines.setdefault((int(f[2]), int(f[3]), int(f[4])), []).append(f[11])
    t = "\n".join(" ".join(w) for _, w in sorted(lines.items()))
    t = "\n".join(l for l in t.splitlines() if not re.fullmatch(r"\s*\d{1,3}\s*", l))
    with open(fn, "w", encoding="utf-8") as f:
        f.write(t)
    return t


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pdf", required=True)
    ap.add_argument("--book", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--json", default=None)
    ap.add_argument("--trang-json", default=None, help="vanhoc11/doi-chieu.json cho khung")
    ap.add_argument("--cache", default=None)
    ap.add_argument("--lang", default="eng")
    ap.add_argument("--jobs", type=int, default=4)
    ap.add_argument("--nguong", type=float, default=0.98)
    ap.add_argument("--min-conf", type=float, default=0)
    ap.add_argument("--tessdata", default=None, help="thư mục có uzb.traineddata (tessdata_fast)")
    a = ap.parse_args()
    global TESSDATA, MIN_CONF
    TESSDATA = a.tessdata
    MIN_CONF = a.min_conf
    book = json.load(open(a.book, encoding="utf-8"))
    cache = a.cache or os.path.join(tempfile.gettempdir(), "ocr-" + book["book_id"])
    os.makedirs(cache, exist_ok=True)
    N = len(book["pages"])

    def one(pn):
        mine = page_text(book, pn)
        p = pdftext(a.pdf, pn)
        o = ocr(a.pdf, pn, cache, a.lang)
        sp, so = score(mine, p), score(mine, o)
        ok = so["trung_kt"] >= a.nguong or (sp["trung_kt"] >= a.nguong and so["trung_kt"] >= sp["trung_kt"] - 0.05)
        best = max(sp["trung_kt"], so["trung_kt"])
        return dict(page=pn, pdf=sp, ocr=so, dat=ok, best=best,
                    thieu_tu=missing_words(mine, p if sp["trung_kt"] >= so["trung_kt"] else o))

    with cf.ThreadPoolExecutor(a.jobs) as ex:
        res = list(ex.map(one, range(1, N + 1)))
    if a.trang_json:  # cho khung (Phụ lục › Đối chiếu nguồn)
        dj = {}
        for r in res:
            g = []
            if r["ocr"]["thieu"] > 0.05 and r["pdf"]["thieu"] > 0.05:
                g.append("có thể thiếu chữ")
            if r["ocr"]["thua"] > 0.05 and r["pdf"]["thua"] > 0.05:
                g.append("có thể thừa chữ")
            if not r["dat"] and r["thieu_tu"]:
                g.append("từ nguồn chưa thấy: " + ", ".join(r["thieu_tu"][:5]))
            dj[str(r["page"])] = dict(ok=r["dat"], ocr=round(r["ocr"]["trung_kt"] * 100, 1), pdf=round(r["pdf"]["trung_kt"] * 100, 1),
                                      ghi_chu="; ".join(g) or ("đạt" if r["dat"] else "cần người xem"))
        json.dump(dj, open(a.trang_json, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    if a.json:
        json.dump(res, open(a.json, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    dat = [r for r in res if r["dat"]]
    tot_doc = sum(r["pdf"]["n_doc"] for r in res)
    w_pdf = sum(r["pdf"]["trung_kt"] * r["pdf"]["n_doc"] for r in res) / max(1, tot_doc)
    w_ocr = sum(r["ocr"]["trung_kt"] * r["ocr"]["n_doc"] for r in res) / max(1, tot_doc)
    w_best = sum(r["best"] * r["pdf"]["n_doc"] for r in res) / max(1, tot_doc)
    bad = [r for r in res if not r["dat"]]
    L = []
    L.append(f"# Đối chiếu nguồn – {book.get('title') or book['book_id']}\n")
    L.append(f"Sinh tự động bởi `_cong-cu/doi-chieu.py` từ `{os.path.basename(a.book)}` và PDF `{os.path.basename(a.pdf)}`.\n")
    L.append("## Cách đo\n")
    L.append("- **Bản đọc lại**: toàn bộ chữ của các khối trên trang trong `book.json` (đoạn, thơ, tiêu đề, nhãn, mục danh sách, chú thích, chú giải hình, ô bảng); không tính số trang, số hiệu QR.")
    L.append(f"- **Nguồn A – ảnh trang (OCR)**: trang PDF dựng ảnh xám 300 dpi → Tesseract 5, mô hình `{a.lang}` (tessdata_fast; `uzb` = Uzbek Latin), giữ từ có độ tin cậy ≥ {MIN_CONF}; “chữ” giả OCR đọc ra từ tranh làm tăng cột *thừa*. Hoàn toàn độc lập với lớp chữ PDF.")
    L.append("- **Nguồn B – lớp chữ PDF**: `pdftotext` (độc lập với PyMuPDF dùng khi trích). Lưu ý: lớp chữ InDesign có mảnh chữ in chồng nên pdftotext lặp từ (vd. “ko‘zi ko‘ziga”, “keliQays”) → điểm B thấp hơn thực tế ở trang có in chồng.")
    L.append("- **Độ trùng ký tự** = F1 trên bộ 3-gram ký tự sau chuẩn hoá (NFKC, chữ thường, bỏ khoảng trắng/dấu câu/dấu nháy). **Thiếu** = phần của nguồn không có trong bản đọc lại; **thừa** = phần của bản đọc lại không có trong nguồn.")
    L.append(f"- Trang **đạt** khi OCR ≥ {a.nguong:.0%} hoặc lớp chữ PDF ≥ {a.nguong:.0%} (và OCR không thấp hơn quá 5 điểm).\n")
    L.append("## Kết quả\n")
    L.append("| Chỉ số | Giá trị |\n|---|---|")
    L.append(f"| Trang đạt ≥ {a.nguong:.0%} | **{len(dat)}/{N} ({len(dat) / N:.1%})** |")
    L.append(f"| Trùng ký tự bình quân (theo độ dài) – so OCR ảnh trang | {w_ocr:.2%} |")
    L.append(f"| Trùng ký tự bình quân – so lớp chữ PDF | {w_pdf:.2%} |")
    L.append(f"| Trùng ký tự bình quân – nguồn tốt hơn của mỗi trang | {w_best:.2%} |")
    L.append(f"| Ký tự đã đọc lại (chuẩn hoá) | {tot_doc:,} |".replace(",", " "))
    L.append(f"| Trang thiếu chữ (thiếu > 5 % so cả hai nguồn) | {sum(1 for r in res if r['pdf']['thieu'] > 0.05 and r['ocr']['thieu'] > 0.05)} |")
    L.append(f"| Trang thừa chữ (thừa > 5 % so cả hai nguồn) | {sum(1 for r in res if r['pdf']['thua'] > 0.05 and r['ocr']['thua'] > 0.05)} |\n")
    L.append(f"## Trang cần người xem ({len(bad)})\n")
    if bad:
        L.append("| Trang | OCR trùng | OCR thiếu | OCR thừa | PDF trùng | PDF thiếu | PDF thừa | Từ nguồn không thấy trong bản đọc lại |\n|---|---|---|---|---|---|---|---|")
        for r in sorted(bad, key=lambda r: r["best"]):
            L.append(f"| {r['page']} | {r['ocr']['trung_kt']:.1%} | {r['ocr']['thieu']:.1%} | {r['ocr']['thua']:.1%} | {r['pdf']['trung_kt']:.1%} | {r['pdf']['thieu']:.1%} | {r['pdf']['thua']:.1%} | {', '.join(r['thieu_tu'][:6])} |")
    else:
        L.append("Không có.")
    L.append("\n## Bảng đầy đủ từng trang\n")
    L.append("| Trang | OCR | PDF | Đạt |\n|---|---|---|---|")
    for r in res:
        L.append(f"| {r['page']} | {r['ocr']['trung_kt']:.1%} | {r['pdf']['trung_kt']:.1%} | {'✓' if r['dat'] else '✗'} |")
    open(a.out, "w", encoding="utf-8").write("\n".join(L) + "\n")
    print(json.dumps(dict(dat=len(dat), N=N, w_ocr=round(w_ocr, 4), w_pdf=round(w_pdf, 4), w_best=round(w_best, 4),
                          can_xem=[r["page"] for r in bad]), ensure_ascii=False))


if __name__ == "__main__":
    main()
