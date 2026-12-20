"""So book.json (khung chung) với book.json của bản mẫu – CHỈ ĐO, không chép nội dung.

  python3 -I vanhoc11/_cong-cu/so-voi-mau.py --moi vanhoc11/book.json --mau vanhoc11/_mau/book.json \
      --pdf <giao-trinh.pdf> --out vanhoc11/SO-VOI-MAU.md

Bản mẫu (Adabiyot 11 số) có dạng {sections, units[{pages[{n, b[{t,...}], fn}]}], pages:int}.
Chỉ số chất lượng chung cho hai bên: tỉ lệ "từ lạ" = từ (≥ 4 chữ cái) không xuất hiện trong lớp chữ PDF
(pdftotext toàn cuốn, ghép cả dạng có/không gạch nối) → phát hiện chữ dính/tách sai (vd. "sinfl arda", "f ikrlar").
"""
import argparse
import collections
import json
import re
import subprocess
import unicodedata

SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹"


def nw(w):
    w = re.sub("[" + SUPS + "]", "", w)
    w = unicodedata.normalize("NFKC", w).lower()
    w = re.sub(r"[ʻʼ‘’`'´]", "", w)
    return re.sub(r"[^\w]|_|\d", "", w)


def words(s):
    s = re.sub(r"<[^>]+>", " ", s or "")
    return [nw(w) for w in re.findall(r"[^\W\d_][\w‘’ʻʼ'-]*", s) if len(nw(w)) >= 4]


def mau_stats(B):
    T = collections.Counter()
    fn = 0
    pages = set()
    texts = []
    for u in B["units"]:
        for p in u["pages"]:
            pages.add(p["n"])
            fn += len(p.get("fn") or [])
            texts += p.get("fn") or []
            for b in p["b"]:
                T[b["t"]] += 1
                texts.append(b.get("text") or b.get("html") or "")
                texts += b.get("lines") or []
                for r in b.get("rows") or []:
                    texts += [c or "" for c in r]
    s = json.dumps(B, ensure_ascii=False)
    return dict(
        pages=len(pages), page_range=f"{min(pages)}–{max(pages)}", blocks=sum(T.values()), types=dict(T),
        notes=fn, figures=T.get("img", 0), tables=T.get("tbl", 0), poem=T.get("v", 0),
        labels=T.get("lab", 0), headings=T.get("h1", 0) + T.get("h2", 0) + T.get("wt", 0),
        work_titles=T.get("wt", 0), units=len(B["units"]), themes=len(B.get("sections", [])),
        qr=len(re.findall(r"https?://", s)), glossary=0, timeline=0, list_items=0,
        texts=texts)


def moi_stats(B):
    T = collections.Counter(b["type"] for b in B["blocks"])
    texts = [b.get("text", "") for b in B["blocks"]]
    for t in B["tables"]:
        for r in t["rows"]:
            texts += [c or "" for c in r]
    return dict(
        pages=len(B["pages"]), page_range=f"1–{len(B['pages'])}", blocks=len(B["blocks"]), types=dict(T),
        notes=len(B["notes"]), figures=len(B["figures"]), tables=len(B["tables"]), poem=T.get("poem", 0),
        labels=T.get("label", 0), headings=T.get("heading", 0) + T.get("subtitle", 0),
        work_titles=len(B["works"]), units=sum(len(t["lessons"]) for t in B["structure"]),
        themes=len(B["structure"]), qr=len(B["qr"]), glossary=len(B["glossary"]), timeline=len(B["timeline"]),
        list_items=T.get("list_item", 0), texts=texts)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--moi", required=True)
    ap.add_argument("--mau", required=True)
    ap.add_argument("--pdf", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    M = mau_stats(json.load(open(a.mau, encoding="utf-8")))
    N = moi_stats(json.load(open(a.moi, encoding="utf-8")))
    src = subprocess.run(["pdftotext", "-enc", "UTF-8", a.pdf, "-"], capture_output=True).stdout.decode("utf-8", "replace")
    vocab = set(words(src))
    # dạng ghép qua gạch nối cuối dòng ("keli-\nshi" → "kelishi")
    vocab |= set(words(re.sub(r"-\s*\n\s*", "", src)))

    def odd(texts):
        ws = [w for t in texts for w in words(t)]
        bad = collections.Counter(w for w in ws if w not in vocab)
        return len(ws), sum(bad.values()), bad

    mn, mb, mbad = odd(M.pop("texts"))
    nn, nb, nbad = odd(N.pop("texts"))
    M["words"], M["odd"], N["words"], N["odd"] = mn, mb, nn, nb

    def cmp(k, better="more"):
        a_, b_ = N[k], M[k]
        if a_ == b_:
            return "ngang"
        if better == "less":
            return "hơn" if a_ < b_ else "kém"
        return "hơn" if a_ > b_ else "kém"

    rows = [
        ("Trang có chữ đọc lại", "pages", "more", "mẫu bỏ bìa/lót/mục lục (1–3) và 239–240"),
        ("Khối chữ", "blocks", None, "khác cách tách: mới tách mục danh sách, nhãn, tiêu đề phụ riêng"),
        ("Chú thích chân trang", "notes", "more", "mới: có `term/definition` + liên kết ngược khối có chỉ số"),
        ("Khối thơ (giữ dòng)", "poem", None, "mẫu: `v`; mới: `poem` (+ thơ trong ô bảng giữ `\\n`)"),
        ("Nhãn hoạt động", "labels", None, "mới: mỗi nhãn có `kind` chuẩn hoá (thao_luan, nhiem_vu…)"),
        ("Mục danh sách (câu hỏi/nhiệm vụ)", "list_items", "more", "mẫu gộp vào đoạn `p`"),
        ("Tiêu đề", "headings", None, ""),
        ("Bảng", "tables", "more", "mới: lưới hàng×cột, ô gộp = null, chữ xoay dọc"),
        ("Hình cắt", "figures", None, "mới tính cả cụm hình nhỏ ghép (trang 16–19)"),
        ("Mã QR (URL)", "qr", "more", "mới giải mã pyzbar; mẫu không có"),
        ("Tác phẩm", "work_titles", "more", "mẫu: tiêu đề `wt`; mới: `works[]` có thể loại, trích đoạn, tác giả, trang"),
        ("Bài (đơn vị)", "units", None, "mẫu gộp tác giả+tác phẩm; mới tách bài lab/lý thuyết riêng"),
        ("Chủ đề", "themes", "more", ""),
        ("Thuật ngữ", "glossary", "more", "mẫu không có"),
        ("Trục thời gian (tác giả, năm)", "timeline", "more", "mẫu chỉ có năm trong h1"),
        ("Từ lạ (không có trong lớp chữ PDF)", "odd", "less", "chữ dính/tách sai do in chồng, chữ ghép fi/fl"),
    ]
    L = ["# So với bản mẫu “Adabiyot 11 số” – chỉ đo, không chép\n",
         "Sinh bởi `_cong-cu/so-voi-mau.py`. Bản mẫu: `book.json` tải bằng Artifact read (chỉ đọc) vào `_mau/` (không commit).",
         "Hai bên đều trích từ cùng PDF; bản mới làm độc lập (không lấy dữ liệu của mẫu).\n",
         "| Chỉ số | Văn học 11 (mới) | Mẫu | Đánh giá | Ghi chú |", "|---|---|---|---|---|"]
    for name, k, better, note in rows:
        ev = cmp(k, better) if better else ("ngang" if N[k] == M[k] else "khác cách tách")
        L.append(f"| {name} | {N[k]} | {M[k]} | {ev} | {note} |")
    L.append(f"\nTừ lạ: mới {nb}/{nn} từ ({nb / max(1, nn):.2%}); mẫu {mb}/{mn} từ ({mb / max(1, mn):.2%}).")
    L.append("\nVí dụ từ lạ của **mẫu** (đếm): " + ", ".join(f"`{w}`×{c}" for w, c in mbad.most_common(15)))
    L.append("\nVí dụ từ lạ của **mới** (đếm): " + ", ".join(f"`{w}`×{c}" for w, c in nbad.most_common(15)))
    L.append("\nLoại khối – mẫu: " + ", ".join(f"{k}={v}" for k, v in sorted(M["types"].items())))
    L.append("\nLoại khối – mới: " + ", ".join(f"{k}={v}" for k, v in sorted(N["types"].items())))
    open(a.out, "w", encoding="utf-8").write("\n".join(L) + "\n")
    print(json.dumps(dict(moi={k: v for k, v in N.items() if k != "types"}, mau={k: v for k, v in M.items() if k != "types"}), ensure_ascii=False))


if __name__ == "__main__":
    main()
