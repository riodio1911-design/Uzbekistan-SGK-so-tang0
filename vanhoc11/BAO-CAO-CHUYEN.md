# Báo cáo chuyển nội dung tác giả Adabiyot 11 (mẫu) → Văn học 11 (khung) — agent C-VH11 (C0–C3) + C2-VH11 (C4–C7)

Báo cáo **chỉ chứa số liệu và cấu trúc**. Mọi dữ liệu sinh ra nằm ở `vanhoc11/_tu-mau/` (đã gitignore, chỉ trên máy;
chỉ đi vào artifact riêng tư Văn học 11 qua điều phối viên). Nguồn: `mau/adabiyot11/` (chỉ đọc). Ngày: 2026-12-21.

## Cách chạy lại
```
node     vanhoc11/_cong-cu/chuyen-mau/trich-js.js mau/adabiyot11 vanhoc11/_tu-mau     # JS mẫu -> _tu-mau/_tho/*.json (chạy trong vm cô lập)
# _tu-mau/_tho/artifact-assets.tsv: danh sách tài sản artifact mẫu (id, loại, byte) lấy bằng MCP list_assets (chỉ đọc)
python3 -I vanhoc11/_cong-cu/chuyen-mau/chuyen.py --mau mau/adabiyot11 --vh vanhoc11 --khung khung
# C7 – thử bài trợ giúp trên bản dựng tạm, rồi chạy lại chuyen.py để ghi dấu "cho":
python3 -I khung/build.py --book vanhoc11 --out /tmp/vh11-tg
node     vanhoc11/_cong-cu/chuyen-mau/kiem-tro-giup.js /tmp/vh11-tg vanhoc11/_tu-mau      # -> _tu-mau/kiem-tro-giup.json (Playwright, 1280 + 390 px)
python3 -I vanhoc11/_cong-cu/chuyen-mau/chuyen.py
```
`trich-js.js` (C2) còn lấy các hằng dữ liệu của `app.js` mẫu bằng cách thử biên dịch literal (`QRMEDIA, QRCAP, QRS, TL, TL_EV, TL_SEG, TH_DEF, TH_USE,
VI_TERM, VI_DEF, VI_UT, VI_SEC, VI_SH, VI_ACTT`, `guides` của HELP.init) → `_tho/app-const.json`, và chạy `computeActs` của mẫu trên `book.json`/`geo.json` mẫu
(giá sách + điểm neo QR) → `_tho/ke-sach.json`.
Kịch bản không nhúng nội dung mẫu; chạy lại cho cùng kết quả (tất định). Không đổi id khối nào của `vanhoc11/book.json`
(khoá `2026-12-20-v1`: 0 id ánh xạ nằm ngoài khoá).

## Tệp sinh ra (`vanhoc11/_tu-mau/`, KHÔNG commit)
| Tệp | Nội dung (cấu trúc) | Số lượng |
|---|---|---|
| `lessons.json` | `{id bài VH11: {name, idea, look, sig, st:[{k, m, min, t, note, tg, sl:[slide]}], _mau, _phu}}` — giữ nguyên mọi trường mẫu; `from` đổi sang id khối VH11, bản gốc ở `from_mau` | 20 giáo án · 119 giai đoạn · 372 slide |
| `vi.json` | `{id khối VH11: bản dịch vi}` (định dạng build.py đã đọc: khoá id khối → build đổi sang `trang:j`) | 530 khoá (từ 572/583 mục ACTVI) |
| `langx.json` | `{id bài VH11: [{q, pg, d:[vi,uz], w:[vi,uz], a:[vi,uz], k: id khối VH11, u: id bài VH11}]}` | 17 bài · 114 mục |
| `mediax.json` + `img/x/*.webp` | `{id bài VH11: [{src:"img/x/…", cap:[vi,uz], cr}]}` ảnh minh hoạ của mẫu (hằng `MEDIAX` trong app.js mẫu) | 2 bài · 4 ảnh |
| `helpdata-them.json` | `{arts:[bài trợ giúp mẫu khung chưa có, bộ chọn đã đổi sang khung], guides, start, start_mau, khung_da_co}` (giữ cho build.py hiện tại) | 21 bài |
| `tai-san.json` | `[{id, url_mau, loai, byte, dung_o:[đường dẫn trường], trong_artifact_mau, ke_hoach}]` | 49 mục (45 blob + 4 img/x) |
| `anh-xa-mau.json` | `{bai, vh_khong_co_giao_an_mau, trang, khoi:{"uNN|n:j": {ids, cach, diem, loai}}, khoa_id, id_ngoai_khoa}` | 2 930 khối mẫu |
| `qr.json` | `{số in: {kind, urls, page, bbox, k, k_mau, id_v1, nhan, ten:[vi,uz], u}}` | 21 mã (14 bài… xem mục 9) |
| `timeline.json` | `{rows:[{u, a, y, folk, world, survey, pg, ev}], era, seg, ticks}` | 19 hàng · 43 mốc (30 năm sinh/mất + 9 sự kiện + 4 thời đại) |
| `theory.json` | `[{id, ten:[vi,uz], loai, dn:{pg,k,u}|null, vi, rx, dung, so_lan, so_lan_mau}]` | 33 khái niệm (12 định nghĩa + 21 dùng) |
| `shelf.json` | `[{id, u, kind, ten:[vi,uz], mo_ta:[vi,uz], nhan, tac_gia, pg, k, kb, qr, key_mau}]` | 26 mục (9 xem · 3 nghe · 14 đọc) |
| `ten-bai.json` + `img/cover.webp` | `{bai:{id:{ten:[vi,uz], tac_pham:[{uz,vi,w}], tac_gia, _mau}}, chuong, bia}` | 26 bài · 7 chương · 27 tác phẩm · bìa 15 254 B |
| `helpdata.json` | `{arts, start, guides, guides_nguon, nguon, cho, kiem}` — bộ chọn đã là của khung | 35 bài (≥ 33) · 105 bước |
| `kiem-tro-giup.json` | kết quả thử từng bộ chọn trợ giúp trên bản dựng (máy tính/điện thoại) | 35 bài · 70 phép thử |
| `img/mau/*.webp` | ảnh giáo án của mẫu, đường trong `lessons.json` đã đổi sang `img/mau/…` | 30 ảnh |
| `world.json` | — không sinh: mẫu không có dữ liệu tĩnh “bước vào thế giới tác phẩm” (GV soạn trong db `cfg/<bài>.world`) | 0 |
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

## 9. C4 · QR → `qr.json`
- Mẫu: `QRMEDIA` 21 mã (V video 11 · A audio 7 · P pdf 3), `QRCAP` 21 tên song ngữ, `QRS` 21 vị trí trên 18 trang. V1: 21 QR trên 18 trang.
- Ghép theo trang, thứ tự từ trên xuống: **18/18 trang cùng số mã, 21/21 mã ghép được với V1** (`id_v1`, `bbox` pt của V1); 21/21 có tư liệu.
- Khối neo: `k` = `near_block` của V1; `k_mau` = khối neo theo cách mẫu (dòng gần nhất trên `geo.json`, đổi sang id V1).
  20/21 cách nhau ≤ 2 khối cùng trang (V1 neo vào nhãn rubrik, mẫu vào đoạn chữ ngay cạnh), 1/21 lệch xa hơn (QR số 6, trang 24: 6 khối). 0 trùng tuyệt đối.

## 10. C5 · Trục lịch sử, Sổ tay lý luận, Giá sách
- `timeline.json`: 19 hàng (mẫu `TL` u02–u20) → 19 bài VH11 chính; 16 hàng có năm sinh/mất (**16/16 khớp `timeline` của V1**), 1 dân gian, 2 bài khái quát;
  9 sự kiện có số trang; 4 mốc thời đại (`TL_EV`) kèm trang và bài; `seg` (rút gọn 1540–1840) và `ticks` như mẫu. Tổng 43 mốc.
- `theory.json`: 12 khái niệm sách định nghĩa → **12/12 neo đủ khối** (`dn.k`, 1–5 khối/khái niệm; `dn.u` là bài chứa khối: c03-l03, c07-l05… đúng bài Nazariy);
  21 khái niệm sách dùng không định nghĩa → 21/21 có mặt trong VH11. Số lần xuất hiện (cùng biểu thức như mẫu): VH11 319 khối · mẫu 303 khối
  (23/33 bằng nhau; 10 khái niệm VH11 nhiều hơn 1–3 do VH11 tách khổ thơ/đoạn thành nhiều khối). Bản dịch `vi` (VI_DEF) 12/12, tên `ten[0]` (VI_TERM) 33/33.
- `shelf.json`: chạy `computeActs` của mẫu → 26 mục “Tavsiya/Mutolaa” (9 xem · 3 nghe · 14 đọc) = 26/26 mục `VI_SH`; **26/26 neo được khối VH11**;
  15/26 có mã QR in gần (cùng luật `shQR` của mẫu), 11 mục “Mutolaa” không có QR (đúng như mẫu). `key_mau` giữ khoá mẫu để không mất `cfg/shelf.links`/phiếu đọc trong db.
- `world.json`: 0 — mẫu không có dữ liệu tĩnh (chỉ db `cfg/<bài>[@lớp].world` do GV soạn).

## 11. C6 · Tên bài có tác phẩm, tên chương, bìa
- `ten-bai.json`: 26/26 bài có `ten:[vi, uz]`: 20 bài theo tên mẫu (`VI_UT` + tiêu đề mẫu, có tên tác phẩm), 6 bài không có giáo án mẫu theo tên V1
  (Lab: “Phòng thí nghiệm văn học”; Nazariy: “Kiến thức lý luận · ” + tên các khái niệm sách định nghĩa trong bài).
  27 tác phẩm (từ `works` của V1) gắn vào bài, 19/27 có tên tiếng Việt (8 bài thơ của Rauf Parfi, Baxtiyor Genjamurod và tác phẩm Biyigul: mẫu không dịch).
- `chuong`: 7/7 chương có tên vi (`VI_SEC`) + uz. Bìa `img/cover.webp` (15 254 B) chép sang `_tu-mau/img/` (build chép vào dist).

## 12. C7 · Trợ giúp → `helpdata.json`
- 35 bài (mẫu 33 + 2 bài chỉ khung có: hs-read, hs-ai): 21 bài lấy từ mẫu, 12 bài trùng id gộp (lời khung + bước mẫu có bộ chọn khác), 2 bài khung.
  15 HS · 16 GV · 4 chung; 105 bước, 54 bước có bộ chọn. `start` hs 7 · gv 6; `guides` hs/gv (đường dẫn hướng dẫn của mẫu — cần thay bằng bản Văn học 11).
- Bộ chọn mẫu → khung: 37 cặp (ví dụ `#bRail→#bMenu`, `#tPath→#stabs [data-tab="path"]`, `[data-cl="mode"][data-m="deck"]→[data-ct="deck"]`, `.stage→.stg`);
  nhãn nút trong lời hướng dẫn đổi theo khung (11 cặp). Bài chỉ có lời được thử bằng `can` (11 bài).
- Thử Playwright trên bản dựng khung (máy tính 1280 + điện thoại 390, vai HS/GV giả lập): xem mục 13 (lần chạy cuối).
  Bộ chọn trình chiếu theo k-vh11-b (22/12): `[data-pr="live"|"ctlwin"|"br"|"notes"|"timer"|"black"]`; `#bTr` nay ở thanh đọc bài (thêm `go: unit`).

## 13. Bài trợ giúp còn chờ tính năng khung (`cho`)
Lần chạy cuối (22/12, bản dựng khung sau K1, K4, K5 của k-vh11-a và K3/K6 của k-vh11-b; bộ chọn trình chiếu mới theo `khung/_yeu-cau/c2-vh11.md`):
**35/35 bài đủ, 0 bài chờ**; 70 phép thử: 65 thấy trên máy tính, 64 trên điện thoại.
- 3 phép thử `can` chỉ xác nhận bằng mã (phần tử hiện theo trạng thái lớp trực tiếp): `[data-pr="br"]` (gv-branch), `[data-pr="ctlwin"]` (gv-console, fx-popup).
- Chỉ hiện trên một khổ màn hình (bình thường): `#bMenu`, `#more` chỉ có trên điện thoại; `#q`, `#bLang`, `#bTheme` trên điện thoại nằm trong hộp ⋯ dưới id khác
  → trợ giúp hiện lời nhắc “nút chưa hiện” ở 3 bước này trên điện thoại (hs-nav, hs-view).
- Lần chạy trước (21/12, trước K4/K5/K3) có 9 bài chờ: hs-view, hs-qr, hs-wb, hs-lx, gv-deck, gv-route, gv-paths, gv-wb, fx-qr.

## 14. Ảnh giáo án của mẫu (`img/iNNN_k.webp`)
- `lessons.json` dùng **30 ảnh** (84 lượt) theo đường của mẫu `img/iNNN_k.webp`; bản dựng VH11 không có các tệp này (ảnh V1 tên `pNNN-fNNN.webp`).
- Kịch bản chép 30/30 ảnh sang `_tu-mau/img/mau/` (0 thiếu) và đổi đường trong `lessons.json` thành `img/mau/iNNN_k.webp`;
  build.py đã chép cả cây `_tu-mau/img/**` vào `dist/img/**` → **30/30 có trong bản dựng thử** (`dist/img/mau/`), không cần sửa build.
  30/30 trang của các ảnh này cũng có hình trong V1 (`hinh_v1_cung_trang` ghi trong `tai-san.json` nếu sau này muốn dùng ảnh V1 thay ảnh mẫu).
