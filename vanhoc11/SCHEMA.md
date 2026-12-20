# Schema `khung-sach-nhan-van/0.1` – giáo trình số Lớp I cho sách văn học / nhân văn

Dùng chung cho mọi sách văn học, lịch sử, triết học…: không có trường nào gắn riêng với Văn học 11. Giữ tinh thần `tang0/schema/book.schema.json` (trang gốc + khối có toạ độ, `book_id`, `pages`, `figures`, `notes`) nhưng tách **cấu trúc nội dung** (chủ đề → bài → mục/tác phẩm) khỏi **dòng chữ theo trang**, để khung đọc (`khung/build.py`) và lớp II/III cùng neo vào một id khối.

Sinh bằng `_cong-cu/trich.py` (đọc PDF, không dùng dữ liệu của bản mẫu nào):

```
python3 -I vanhoc11/_cong-cu/trich.py --pdf <giáo-trình.pdf> --out vanhoc11 --book-id vanhoc11 \
    --title "Adabiyot 11-sinf (Văn học 11)" [--no-images] [--write-lock <nhãn-phát-hành>]
python3 -I vanhoc11/_cong-cu/doi-chieu.py --pdf … --book vanhoc11/book.json --out vanhoc11/DOI-CHIEU.md \
    --trang-json vanhoc11/doi-chieu.json --lang uzb --tessdata <thư mục có uzb.traineddata>
python3 -I vanhoc11/_cong-cu/so-voi-mau.py --moi vanhoc11/book.json --mau vanhoc11/_mau/book.json --pdf … --out vanhoc11/SO-VOI-MAU.md
bash vanhoc11/_cong-cu/tao-anh.sh <giáo-trình.pdf>     # chỉ dựng lại ảnh trang + hình
```

Toạ độ: **điểm PDF** (1/72 inch), gốc trên-trái, theo `pages[].size` = [rộng, cao] (Văn học 11: 595,3 × 765,4). Ảnh trang `pages/pNNN.webp` rộng 1200 px ⇒ hệ số = 1200 / rộng.

## Gốc
| Trường | Kiểu | Nghĩa |
|---|---|---|
| `schema` | `"khung-sach-nhan-van/0.1"` | |
| `book_id`, `title`, `lang`, `subject` | string | `lang` = ngôn ngữ gốc của sách (`uz`) |
| `source` | {file, pages, producer, creator} | PDF nguồn |
| `toc[]` | {kind: `theme`\|`entry`, title, page, theme?} | mục lục đọc từ trang MUNDARIJA (dòng nối tiếp đã ghép) |
| `structure[]` | chủ đề | xem dưới |
| `works[]` | tác phẩm | xem dưới |
| `pages[]` | trang | thứ tự đọc của khối |
| `blocks[]` | khối chữ/bảng | đơn vị neo chung cho mọi lớp |
| `notes[]`, `tables[]`, `figures[]`, `qr[]`, `glossary[]`, `timeline[]` | | |
| `stats` | số đếm | |
| `id_lock` | {locked, missing, changed_text} \| null | kết quả so với khoá id (sau phát hành) |

## `structure[]` – chủ đề → bài → mục
```json
{"id":"c03","title":"MUMTOZ SO‘Z JOZIBASI","page_start":9,"page_end":38,
 "lessons":[{"id":"c03-l01","title":"Nizomiddin Mir Alisher Navoiy","kind":"author",
   "author":{"name":"…","years":"1441–1501"},"page_start":9,"page_end":24,
   "sections":[{"id":"s04","kind":"author","title":"…","theme":"…","page_start":9,"page_end":10,"blocks":["p009-b01",…]},
               {"id":"s05","kind":"work","title":"“Layli va Majnun” dostonidan parcha","work":"w02",…}]}]}
```
- `lesson.kind` / `section.kind`: `author` (tiểu sử tác giả, trang có năm sinh–mất), `work` (tác phẩm/trích đoạn, mục lục mở bằng “…”), `article` (bài khái quát: Termalar, XX asr o‘zbek adabiyoti…), `lab` (Adabiy laboratoriya), `theory` (Nazariy ma’lumot).
- Một bài = một mục `author`/`article`/`lab`/`theory` + các `work` theo sau. Chủ đề đầu không có tên trong mục lục → `(Mở đầu)`.
- `section.blocks` liệt kê id khối theo thứ tự đọc; mục bắt đầu từ khối tiêu đề khớp tên mục lục (không khớp → đầu trang).

## `works[]`
`{id, title, names[], genre, excerpt, author, theme, lesson, section, page_start, page_end, counts{paragraph,poem,poem_lines,notes,tasks}}` — `genre` ∈ roman, qissa, hikoya, drama, doston, masnaviy, g‘azal, qasida, sonet, she’r, terma, asar (suy từ tên mục lục); `excerpt` = “parcha”.

## `pages[]`
`{n, label, image, size:[w,h], blocks:[id…], figures:[id…], qr:[id…], chars}` — `blocks` là **thứ tự đọc** (cột trái hết rồi cột phải; chú thích chân cột theo cột).

## `blocks[]` (đơn vị neo)
Chung: `id` = `pNNN-bMM` (trang 3 chữ số, thứ tự trên trang 2 chữ số), `page`, `type`, `bbox`, `size` (cỡ chữ pt), `font`, `italic?`.

| type | Trường riêng | Ghi chú |
|---|---|---|
| `paragraph` | `text`, `indent?`, `small?` (≤ 10,5 pt), `bold[]` (cụm chữ đậm), `note_refs[]`, `line_boxes` | gạch nối cuối dòng đã ghép |
| `poem` | `lines[]`, `text` (= lines nối `\n`), `line_boxes` | giữ nguyên dòng thơ; khổ thơ = khối riêng |
| `list_item` | `marker` (`1.`, `●`, `a)`), `text`, `line_boxes` | câu hỏi/nhiệm vụ đánh số của sách |
| `heading` | `text`, `level`: `theme` \| `author` \| `title` (nhan đề tác phẩm) \| `section` | |
| `subtitle` | `text` | “(Romandan parcha)”, “(Terma)”… ngay sau tiêu đề |
| `label` | `text`, `kind` | nhãn hoạt động của sách, xem bảng dưới |
| `note` | `n`, `text`, `note_id` | chú thích chân trang/chân cột |
| `caption` | `text`, `figure?` | chú giải hình |
| `table` | `table` (id trong `tables[]`) | |
| `separator` | `text` = `* * *` | |

Chữ số mũ chú thích giữ trong `text` dạng Unicode (¹²³…) và nối với `notes[]` qua `note_refs` / `notes[].ref_block`.

**`line_boxes`** (theo yêu cầu khung V0): `[[x0, y0, x1, y1, s, e], …]` mỗi dòng in một phần tử; `s,e` = vị trí [s, e) trong chữ thuần của khối = `text` bỏ chữ số mũ; với thơ, các dòng nối liền **không** ký tự xuống dòng; với văn xuôi theo đúng cách ghép (dấu cách giữa dòng; gạch nối cuối dòng bị bỏ thì `e` của dòng trước lùi 1). Đã kiểm: `e` của dòng cuối = độ dài chữ thuần ở 100 % khối.

**`label.kind`** (mã chung, nhãn lạ = `khac`): `muc_tieu` (Dars davomida), `suy_ngam` (O‘ylab ko‘ring), `nhiem_vu` (Topshiriq), `thao_luan` (Keling, muhokama qilamiz), `truoc_khi_doc` (Mutolaadan oldin), `sau_khi_doc`, `doc_them` (Mutolaa), `doc_doc_lap` (Mustaqil o‘qish uchun), `sang_tao` (Ijodiy ish), `goi_y` (Tavsiya), `kien_thuc` (Bilib oling), `ly_thuyet` (Nazariy ma’lumot), `phong_thi_nghiem_van` (Adabiy laboratoriya), `tranh_luan` (Adabiy munozara), `nhac_lai` (Eslang), `luu_y` (Eslatma), `nhom` (Guruhda/Guruhlarda ishlash), `nghien_cuu` (Tadqiq qiling), `thu_vi` (Bu – qiziq), `bay_to` (Munosabat bildiring), `cau_hoi` (Savol…).

### Ổn định id (yêu cầu 3 của V0)
Id sinh tất định từ PDF (cùng PDF + cùng mã ⇒ cùng id). Khi phát hành chạy `trich.py --write-lock <nhãn>` → `_cong-cu/khoa-id.json` (id + băm chữ). Các lần chạy sau so với khoá: in số id mất / đổi chữ và ghi vào `book.id_lock`; **mất id ⇒ không được thay book.json đã phát hành** (sửa chữ trong khối thì giữ id). Khoá đầu tiên: `2026-12-20-v1`.

## `notes[]`
`{id, page, n, text, block, ref_block?, term?, definition?}` — `term/definition` khi chú thích dạng “Từ – nghĩa”.

## `tables[]`
`{id, page, bbox, rows:[[ô|null]]}` — lưới hàng × cột dựng từ mép ô của `find_tables`; ô gộp/không có chữ = `null`; hàng tiếp nối (cột đầu trống, chữ thường) nhập vào hàng trên; chữ trong ô dạng thơ giữ `\n`; chữ xoay dọc (tiêu đề cột trang 74) gắn vào ô chứa nó.

## `figures[]`
`{id, page, src: "img/pNNN-fMMM.webp", bbox, source, caption?, caption_block?}` — vùng hình nhúng (gộp các mảnh chồng/kề nhau, bỏ < 40 pt và nền cả trang), cắt từ trang ở 150 dpi; `source` ghi rõ trang PDF.

## `qr[]`
`{id, page, url, bbox, symbology, near_label, near_block}` — giải mã bằng pyzbar trên ảnh trang 200 dpi (QR trong sách là hình vẽ vector, không phải ảnh nhúng); `near_label` = nhãn hoạt động gần nhất phía trên (Topshiriq, Tavsiya…).

## `glossary[]`
`{term, definition, page, source: "footnote"|"theory", note?|block?}` — từ chú thích “Từ – nghĩa” (khử trùng theo dạng chuẩn hoá) và thuật ngữ in đậm mở đầu đoạn trong mục Nazariy ma’lumot / Bilib oling.

## `timeline[]`
`{author, years, born, died, page, lesson}` — từ dòng năm “(1441–1501)” trên trang tiêu đề tác giả.

## Tệp kèm
- `doi-chieu.json` (cho khung): `{"<trang>": {"ok", "ocr", "pdf", "ghi_chu"}}` — % trùng ký tự so ảnh trang (OCR) và lớp chữ PDF.
- `DOI-CHIEU.md`, `SO-VOI-MAU.md`: báo cáo.
- `_cong-cu/`: `pdfdoc.py` (khử in chồng, dòng, cột), `trich.py`, `doi-chieu.py`, `so-voi-mau.py`, `tao-anh.sh`, `khoa-id.json`.

## Giới hạn đã biết
- Gạch nối cuối dòng luôn bị bỏ khi dòng sau bắt đầu bằng chữ thường ⇒ từ ghép có gạch rơi đúng cuối dòng (vd. *son-sanoqsiz*) thành liền; cần từ điển để phân biệt.
- Phân loại `poem` dựa trên hình dạng (dòng ngắn, thẳng lề trái); đoạn văn ngắn nhiều dòng có thể bị coi là thơ và ngược lại.
- Bảng có ô gộp phức tạp (trang 199, 227 bảng chấm) có thể gộp vài hàng vào một ô; chữ vẫn đủ.
- Trang 1–3 (bìa, lót, mục lục) và 240 (bảng tình trạng sách) không thuộc bài nào trong `structure`.
