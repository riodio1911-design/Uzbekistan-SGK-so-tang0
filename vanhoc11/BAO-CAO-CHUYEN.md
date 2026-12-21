# Báo cáo chuyển nội dung tác giả Adabiyot 11 (mẫu) → Văn học 11 (khung) — agent C-VH11

Báo cáo **chỉ chứa số liệu và cấu trúc**. Mọi dữ liệu sinh ra nằm ở `vanhoc11/_tu-mau/` (đã gitignore, chỉ trên máy;
chỉ đi vào artifact riêng tư Văn học 11 qua điều phối viên). Nguồn: `mau/adabiyot11/` (chỉ đọc). Ngày: 2026-12-21.

## Cách chạy lại
```
node     vanhoc11/_cong-cu/chuyen-mau/trich-js.js mau/adabiyot11 vanhoc11/_tu-mau     # JS mẫu -> _tu-mau/_tho/*.json (chạy trong vm cô lập)
# _tu-mau/_tho/artifact-assets.tsv: danh sách tài sản artifact mẫu (id, loại, byte) lấy bằng MCP list_assets (chỉ đọc)
python3 -I vanhoc11/_cong-cu/chuyen-mau/chuyen.py --mau mau/adabiyot11 --vh vanhoc11 --khung khung
```
Kịch bản không nhúng nội dung mẫu; chạy lại cho cùng kết quả (tất định). Không đổi id khối nào của `vanhoc11/book.json`
(khoá `2026-12-20-v1`: 0 id ánh xạ nằm ngoài khoá).

## Tệp sinh ra (`vanhoc11/_tu-mau/`, KHÔNG commit)
| Tệp | Nội dung (cấu trúc) | Số lượng |
|---|---|---|
| `lessons.json` | `{id bài VH11: {name, idea, look, sig, st:[{k, m, min, t, note, tg, sl:[slide]}], _mau, _phu}}` — giữ nguyên mọi trường mẫu; `from` đổi sang id khối VH11, bản gốc ở `from_mau` | 20 giáo án · 119 giai đoạn · 372 slide |
| `vi.json` | `{id khối VH11: bản dịch vi}` (định dạng build.py đã đọc: khoá id khối → build đổi sang `trang:j`) | 530 khoá (từ 572/583 mục ACTVI) |
| `langx.json` | `{id bài VH11: [{q, pg, d:[vi,uz], w:[vi,uz], a:[vi,uz], k: id khối VH11, u: id bài VH11}]}` | 17 bài · 114 mục |
| `mediax.json` + `img/x/*.webp` | `{id bài VH11: [{src:"img/x/…", cap:[vi,uz], cr}]}` ảnh minh hoạ của mẫu (hằng `MEDIAX` trong app.js mẫu) | 2 bài · 4 ảnh |
| `helpdata-them.json` | `{arts:[bài trợ giúp mẫu khung chưa có], start_mau, khung_da_co}` — dạng bước `[vi, uz, selector?, {go,…}?]` | 21 bài |
| `tai-san.json` | `[{id, url_mau, loai, byte, dung_o:[đường dẫn trường], trong_artifact_mau, ke_hoach}]` | 49 mục (45 blob + 4 img/x) |
| `anh-xa-mau.json` | `{bai, vh_khong_co_giao_an_mau, trang, khoi:{"uNN|n:j": {ids, cach, diem, loai}}, khoa_id, id_ngoai_khoa}` | 2 930 khối mẫu |
| `so-lieu.json` | số liệu của báo cáo này | |
| `_tho/` | JSON thô trích từ JS mẫu + `artifact-assets.tsv` | |

## 1. Ánh xạ bài (20 bài mẫu → 26 bài VH11)
Luật: bài VH11 chồng trang nhiều nhất là bài chính; các bài VH11 còn lại cùng phủ trang ghi ở `_phu`. 20/20 khớp đúng tác giả/chủ đề (kiểm tên).

| Mẫu | VH11 (chính) | VH11 phụ | Trang mẫu | Trang VH11 |
|---|---|---|---|---|
| u01 | c01-l01 | – | 4–4 | 4–4 |
| u02 | c02-l01 | – | 5–8 | 5–8 |
| u03 | c03-l01 | – | 9–24 | 9–24 |
| u04 | c03-l02 | c03-l03 | 25–37 | 25–36 |
| u05 | c04-l01 | c03-l03 | 38–43 | 38–44 |
| u06 | c05-l01 | c05-l02, c04-l01 | 44–75 | 44–73 |
| u07 | c05-l03 | – | 76–98 | 76–98 |
| u08 | c06-l01 | – | 99–102 | 99–102 |
| u09 | c06-l02 | – | 103–114 | 103–114 |
| u10 | c06-l03 | c06-l04 | 115–133 | 115–132 |
| u11 | c06-l05 | – | 134–156 | 134–156 |
| u12 | c06-l06 | – | 157–163 | 157–163 |
| u13 | c06-l07 | – | 164–169 | 164–169 |
| u14 | c06-l08 | – | 170–175 | 170–175 |
| u15 | c06-l09 | – | 176–199 | 176–199 |
| u16 | c06-l10 | c06-l11 | 200–203 | 200–202 |
| u17 | c07-l01 | – | 204–207 | 204–207 |
| u18 | c07-l02 | – | 208–227 | 208–227 |
| u19 | c07-l03 | – | 228–230 | 228–230 |
| u20 | c07-l04 | c07-l05, c07-l06 | 231–238 | 231–237 |

6 bài VH11 **không có giáo án mẫu** (mẫu gộp vào bài tác giả liền trước): c03-l03 (Nazariy), c05-l02 (Lab), c06-l04 (Lab), c06-l11 (Lab), c07-l05 (Nazariy), c07-l06 (Lab).
Đây là khác biệt cấu trúc: VH11 tách Lab/Nazariy thành bài riêng; mẫu thì không.

## 2. Ánh xạ trang và khối
- Trang: số trang in trùng nhau (mẫu 235 trang p004–p238 ↔ VH11 cùng số, trong p001–p240). Kiểm bằng khối: **230/235 trang khớp 100 %** khối có chữ;
  5 trang < 90 %: 15 (88,9 %), 41 (85,7 %), 100 (73,9 %), 135 (89,5 %), 227 (85,7 %) — bố cục hai cột/bảng ghép khác nhau.
- Khối: 2 847 khối mẫu có chữ (+ 69 ảnh, 14 rỗng) → **2 833 khớp (99,51 %)**.

| Cách khớp | Số | Ý nghĩa |
|---|---|---|
| trung | 2 508 | chữ chuẩn hoá trùng nguyên khối VH11 |
| trung_nhieu | 242 | khối mẫu trùm nhiều khối VH11 (VH11 tách khổ thơ/đoạn) |
| theo_dong | 40 | thơ song song hai cột: khớp từng dòng (≥ 60 % dòng) |
| mo | 37 | gần đúng (SequenceMatcher ≥ 0,6) |
| dau_cuoi | 6 | khớp đầu + cuối, tỉ lệ ≥ 0,85 |
| khong | 14 | không khớp (ô bảng chéo cột, chú giải in nghiêng tách dòng) |
| rong | 14 | khối chỉ có dấu (`* * *`, `•`) — không có chữ để khớp |

Chuẩn hoá chữ: bỏ `<sup>…</sup>`/chữ số mũ, NFKC, đồng nhất dấu ʻ ‘ ’ ʼ, bỏ khoảng trắng/dấu câu, chữ thường.

## 3. ACTVI → vi.json, LANGX → langx.json
- ACTVI 583 mục (khoá `uNN|trang:j` của mẫu): 515 trùng 1 khối · 57 trùm nhiều khối (gắn vào khối đầu) · 42 gộp vào khối đã có bản dịch (nối `\n`, do mẫu tách nhãn + câu mà VH11 gộp) · **11 không đặt được** (5 trên khối chỉ có dấu `* * *`/`•`, 5 trên chú giải in nghiêng xếp hai cột trang 15, 41, 1 ô bảng trang 227) → **572/583 = 98,1 %** → 530 khoá `vi.json`.
- Kiểm với build hiện tại (bản dựng thử trong thư mục tạm, đã xoá): 530/530 khoá đổi thành `trang:j` trỏ đúng khối hiển thị.
- LANGX 17 bài · 114 mục: **114/114** tìm được khối VH11 chứa câu trích (`k`); 0 mục rơi sang bài VH11 khác.

## 4. Giáo án mẫu: loại slide và mức khung đang vẽ
`khung/lop/lop-hoc.js` › `lessonSlides()` chỉ đọc chung `k, h, ti, q, x, tx, text, body, li, items, chips, src` (+ nhánh riêng `quote`, `img`).
Cột “khung bỏ qua” = trường của mẫu mà khung hiện không vẽ.

| Loại | Số | Khung vẽ | Trường khung bỏ qua |
|---|---|---|---|
| quote | 64 | riêng (thiếu song ngữ) | orig, vi, pg, ask, side, lsai, tg |
| hook | 34 | chung | p, qs, lsai, tg |
| two | 34 | chung (mất 2 cột) | cols[{img, h, li}] |
| cp | 25 | chung (mất bình chọn) | cp, opts, from |
| table | 21 | chung (mất bảng) | head, rows, origCol |
| list | 21 | chung | ol, big |
| chat | 20 | chung (mất AI nhập vai) | who, tg |
| mission | 20 | chung (mất nhiệm vụ) | role, tasks[{ic,h,p}], rw, lsai, tg |
| voices | 19 | chung (mất 2 giọng đọc) | orig, vi, v, pg, ask, lsai, tg |
| cards | 18 | chung (items là object → hiện sai) | n, num |
| sim | 17 | chung (mất kịch bản) | sc[{y, sit, …}], lsai, tg |
| sq | 17 | **không** | (slide tự sinh: câu hỏi HS từ db `qa`) |
| sw | 15 | **không** | (slide tự sinh: bài làm HS từ db `sub`) |
| imm | 12 | chung (mất điểm chạm) | img, hint, hs, pos, real, bs, lsai, tg |
| flow | 10 | chung (items là object) | – |
| media | 7 | chung | kinds, pgm |
| video | 5 | chung (**không phát video**) | cap (src là blob video) |
| gal | 5 | chung (items là object) | – |
| ai | 5 | chung (mất nút AI) | kind, label, o |
| img | 3 | riêng | cap |

Trường cấp giáo án/giai đoạn khung chưa dùng: `look` {th, tr, an, ly, fo, fx, **bg**: danh sách blob nền}, `sig`, `st[].m`, `st[].tg`
(chuỗi `"P.. P..|đường|nhóm"` = mô-đun ASLEM · con đường · nhóm PP), slide `lsai` {q, inp…} (nút AI trên slide).

## 5. Tài sản
Artifact mẫu (list_assets, chỉ đọc): **45 blob** (14 video mp4, 8 jpeg, 23 webp; 120,5 MB).
- Giáo án dùng **30 blob** (22 webp, 3 jpeg, 5 mp4 = 50,7 MB, trong đó video 47,1 MB); 0 blob dùng mà thiếu trong artifact.
  Vị trí dùng: `look.bg` 25 lượt, `sl[].src` 25, `sl[].img`/`cols[].img` 11 (đường dẫn trường ghi trong `tai-san.json`).
- 15 blob **không** được giáo án/app tĩnh tham chiếu (9 mp4, 5 jpeg, 1 webp) — có thể là media GV gắn qua db hoặc bản cũ; **không đưa vào kế hoạch chép**.
- `img/x/*`: 4 webp (MEDIAX của u02, u03 → c02-l01, c03-l01), đã chép sang `_tu-mau/img/x/`.

**Cách khung tham chiếu tài sản (đã chọn):** dữ liệu giữ nguyên `"/_blob/<id-mẫu>"` (và id trần trong `look.bg`) làm **id logic**.
Khi phát hành, điều phối viên chạy `copy_asset(from = artifact Adabiyot 11, slug = artifact Văn học 11, ids = 30 id có `ke_hoach: "copy_asset"`)`
theo 3 lượt ≤ 10 id (artifact VH11 phải khai báo capability `assets`), rồi ghi `vanhoc11/_tu-mau/blob-map.json` = `{id_mau: url_dich}`
từ trường `from_id`/`url` của kết quả. build.py thay mọi `/_blob/<id>` và id trần theo bảng này (thiếu bảng ⇒ giữ nguyên + cảnh báo).
Không tải tài sản về máy; không ghi gì vào artifact mẫu.

## 6. Trợ giúp
Mẫu 33 bài, khung 14 bài → **21 bài thêm**: hs-nav, hs-view, hs-layers, hs-qr, hs-act, hs-ask, hs-wb, hs-lx, gv-start, gv-share, gv-media, gv-lx,
gv-deck, gv-branch, gv-console, gv-route, gv-sub, gv-wb, fx-send, fx-popup, fx-qr. Bộ chọn CSS (`.top .brand`, `#bMore`, `#bRail`, `#bSide`…) và
`go` là của giao diện mẫu → cần ánh xạ sang DOM khung; các bài về tính năng khung chưa có (bảng trắng `wb`, `lx`, `branch`, `console`, `route`) chỉ bật khi tính năng có.

## 7. Phần chưa chuyển và lý do
- 11 mục ACTVI (1,9 %) trên khối không chữ / bảng chú giải hai cột — giữ trong `_tho/actvi.json`, khoá ở `anh-xa-mau.json` (`cach: khong|rong`).
- 6 bài VH11 không có giáo án mẫu (mục 1) — cần soạn mới hoặc gắn `_phu` của bài chính.
- `sq`/`sw` không có nội dung tĩnh (sinh lúc trình chiếu từ db).
- 15 blob không được tham chiếu.
- Dữ liệu khác của app.js mẫu (chủ đề, kiểu, nhãn…) không thuộc phạm vi C — xem PARITY-VH11 của agent P.

## 8. Yêu cầu cho agent K (sửa khung — C không sửa mã khung)
1. **build.py › convert_v1**: đọc thêm thư mục `<src>/_tu-mau/` nếu có. Với `lessons.json`, `vi.json`: dùng tệp ở gốc `<src>/` nếu có, không thì `_tu-mau/`
   (vi.json: gộp, gốc thắng). Thêm tệp tuỳ chọn mới `langx.json`, `mediax.json` vào `extra` và `cfg.opt`.
2. Dùng chung bảng `key` (id khối → `"trang:j"`) đang áp cho vi.json để đổi: `lessons[*].st[].sl[].from` (id khối → `trang:j`; null giữ null)
   và `langx[*][].k`. Giữ `from_mau`, `_mau`, `_phu` (khung bỏ qua được).
3. Tài sản: nếu có `<src>/_tu-mau/blob-map.json`, thay trong lessons.json mọi chuỗi `/_blob/<id>` và phần tử id trần của `look.bg` bằng `url_dich`; in cảnh báo số id thiếu bảng.
4. Media: chép `<src>/_tu-mau/img/x/*.webp` vào `dist/img/x/` và ghi vào `files.json` (giống vòng `pages`/`img` hiện có; build KHÔNG đọc `mau/`).
5. **nap.js**: thêm `B.langx` (`extra.langx || {}`) và `B.mediax`.
6. **helpdata**: nối `helpdata-them.json › arts` vào `window.HELPDATA.arts` lúc dựng (vd. ghi thành `<script>` sau `goi/van-hoc/helpdata.js`), sau khi ánh xạ bộ chọn; bỏ bài của tính năng chưa có.
7. **lop-hoc.js › lessonSlides**: vẽ riêng 18 loại slide ở mục 4 (đặc biệt `quote`/`voices` song ngữ `orig`+`vi`+`ask`; `two.cols`; `cards/flow/gal.items` dạng object `{h,p}`/`{src,cap}`;
   `table.head/rows`; `cp.opts` + nhánh 🔁/🚀; `video` phát `<video>`; `mission`, `sim.sc`, `imm.hs`, `chat.who`, `ai.o`; `sq`/`sw` sinh từ db `qa`/`sub`), dùng `look` (chủ đề, chuyển cảnh, nền `bg`), `lsai`, `tg`.
   Lưu ý: giáo án được gắn theo id bài VH11; khung chỉ dùng `v.tpl && KH.B.lessons[u.id]`, nên 6 bài phụ chưa có mẫu.
8. Giao diện đọc: hiển thị `langx` (thẻ ngôn ngữ nghệ thuật theo khối `k`) và `mediax` (ảnh minh hoạ theo bài).
