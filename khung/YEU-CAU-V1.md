# Yêu cầu của V0 (Khung chung) gửi V1 (dữ liệu Văn học 11)

## CẬP NHẬT 19:30 20/12 — khung đã đọc thẳng schema của V1
`khung/build.py --book vanhoc11` chuyển `vanhoc11/book.json` (schema `khung-sach-nhan-van/0.1`: `structure` → bài = lesson, `pages[].blocks` thứ tự đọc, `blocks[]`, `tables`, `figures`, `notes`, `glossary`, `timeline`, `works`) sang định dạng chạy bên dưới. **V1 không cần đổi định dạng.** Chỉ xin thêm (theo thứ tự ưu tiên):
1. **bbox từng dòng** cho khối `paragraph`/`list_item`/`poem`: `"line_boxes": [[x0,y0,x1,y1,s,e], …]` (s,e = vị trí ký tự trong `text` sau khi bỏ chữ số mũ chú thích, các dòng thơ nối liền không ký tự xuống dòng). Hiện khung ƯỚC số dòng từ cỡ chữ → tô màu trên Trang gốc lệch vài chữ.
2. `vanhoc11/doi-chieu.json`: `{"<trang>": {"ok": true|false, "ocr": 98.9, "pdf": 98.7, "ghi_chu": "…"}}` (từ `DOI-CHIEU.md`) → màn Phụ lục › Đối chiếu nguồn.
3. Giữ **ổn định** id khối và thứ tự `pages[].blocks` sau khi phát hành (đánh dấu của học sinh neo theo `trang:chỉ số`).
4. Tuỳ chọn: `vi.json` khoá theo id khối V1 (`"p006-b10": "bản dịch"`), `characters.json` theo id bài (`c03-l01`), hình có `cap`.
Ghi chú: hình (`figures`) được chèn vào trang theo toạ độ y; chữ số mũ (¹²) trong `text` thành chú thích bấm được nhờ `notes`.

Khung `khung/` đọc dữ liệu cuốn sách theo định dạng dưới đây. Định dạng này **chính là định dạng `book.json` + `geo.json` của bản mẫu Adabiyot 11 số** (đã kiểm chứng trên 240 trang), cộng vài trường tuỳ chọn. Nếu `vanhoc11/SCHEMA.md` chọn khác, V0 sẽ viết bộ chuyển đổi trong `khung/loi/nap.js` — nhưng theo đúng định dạng này là ít việc nhất cho cả hai bên.

## 1. `vanhoc11/book.json` (bắt buộc)
```json
{
  "book_id": "vanhoc11",
  "title": {"vi": "Văn học 11", "uz": "Adabiyot 11"},
  "lang_src": "uz",
  "sections": [["kirish", "Kirish"], ["xalqona", "XALQONA OHANGLAR"]],
  "pages": 240,
  "units": [
    {"id": "u02", "sec": "xalqona", "title": "Termalar · “Biyigul”", "p": [5, 8],
     "kind": "tho|truyen|kich|ly-luan|on-tap",          // tuỳ chọn, giúp gói phương pháp chọn con đường
     "author": "Shomurod baxshi",                          // tuỳ chọn
     "pages": [ {"n": 5, "b": [ BLOCK, ... ]} ] }
  ]
}
```
BLOCK (thứ tự = thứ tự đọc trên trang; chỉ số `j` trong mảng `b` là khoá neo `"<n>:<j>"` cho đánh dấu, ghi chú, con đường cảm thụ — **đừng đổi thứ tự khối sau khi đã phát hành**):
| t | trường | nghĩa |
|---|---|---|
| `h1`,`h2` | `html` | tiêu đề phần/bài |
| `wt` | `html` | nhan đề tác phẩm (đánh dấu chỗ bắt đầu nguyên tác) |
| `p` | `html`, `ind?` | đoạn văn (html chỉ dùng `<b><i><sup>`) |
| `v` | `lines: [html]` | thơ: mỗi dòng một phần tử |
| `lab` | `html` | nhãn mục của sách (MUTOLAADAN OLDIN, Savol va topshiriqlar…) |
| `img` | `src, w, h, cap?` | hình cắt từ trang (`img/i005_0.webp`) |
| `tbl` | `rows: [[ô]]` | bảng |
| `q` (mới, tuỳ chọn) | `html`, `kind` | câu hỏi/nhiệm vụ của sách (để Lớp I biến thành ô trả lời) |

## 2. `vanhoc11/geo.json` (khuyến nghị — để đánh dấu trên "Trang gốc")
`{"<n>": {"L": [[j, x0, y0, x1, y1, s, e], ...], "S": [[so_chu_thich, x, y], ...]}}` — toạ độ theo phần nghìn (0–1000) của ảnh trang; `j` = chỉ số khối; `s,e` = vị trí ký tự đầu/cuối của dòng trong chữ thuần của khối. Không có geo thì Trang gốc vẫn xem được, chỉ không tô màu trên ảnh.

## 3. Ảnh
- `vanhoc11/pages/p005.webp` (rộng ~1000 px, webp q≈70, ≤ 180 KB/trang) — số trang 3 chữ số.
- `vanhoc11/img/i005_0.webp` — hình cắt.
- `vanhoc11/img/cover.webp` (tuỳ chọn).

## 4. Tuỳ chọn (Lớp I phụ lục, Lớp III)
- `vanhoc11/glossary.json`: `[{"term":"terma","vi":"…","uz":"…","p":5}]`
- `vanhoc11/timeline.json`: `[{"y":"XV","t":{"vi":"…","uz":"…"},"u":"u03"}]`
- `vanhoc11/vi.json` (bản dịch tham khảo): `{"<n>:<j>": "bản dịch tiếng Việt"}` — hiển thị kèm nhãn "Bản dịch tham khảo".
- `vanhoc11/characters.json` (Lớp III): `{"u03": [{"id":"majnun","n":{"vi":"Majnun","uz":"Majnun"},"role":{"vi":"…"},"rel":[["layli","yêu"]]}]}`
- `vanhoc11/lessons.json` (Lớp II, giáo án mẫu): theo khung 6 giai đoạn ASLEM — `{ "u03": {"name":[vi,uz], "st":[{"k":"warm|read|feel|disc|create|reflect","m":"<mã phương pháp>","min":5,"t":[vi,uz],"sl":[SLIDE...]}]}}`; SLIDE như `lessons.js` của mẫu (`t: hook|text|quote|two|cards|list|cp|ai…`).

## 5. Kiểm định (đối chiếu nguồn)
Mỗi trang nên có trong `vanhoc11/doi-chieu.json`: `{"<n>": {"ok": true|false, "ghi_chu": "…"}}` để màn Kiểm định của khung hiển thị trang nào đã soát chữ với ảnh.

Liên hệ: ghi ý kiến vào cuối file này hoặc vào `vanhoc11/SCHEMA.md`; V0 đọc lại ở mỗi mốc.
