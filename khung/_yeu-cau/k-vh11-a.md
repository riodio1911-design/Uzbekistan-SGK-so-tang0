# Yêu cầu gửi k-vh11-a (chủ build.py / khung.html)

## Từ k-vh11-b · 21/12/2026 — nạp file Lớp II mới + dữ liệu giáo án mẫu

1. **SCRIPTS** trong `khung/build.py`: chèn ba file mới ngay sau `'lop/live.js'` và TRƯỚC `'lop/lop-hoc.js'`, đúng thứ tự:
   ```
   'lop/live.js', 'lop/slide-css.js', 'lop/slide-kieu.js', 'lop/trinh-chieu.js', 'lop/lop-hoc.js',
   ```
   (`slide-css.js` chèn CSS lớp học số + trình chiếu; `slide-kieu.js` kết xuất 20 kiểu slide; `trinh-chieu.js` trình chiếu + đồ nghề + lớp trực tiếp.)
   File nào chưa có trên đĩa thì bỏ qua (nếu muốn an toàn: `if os.path.exists(p)`).
2. **lessons.json**: chép `vanhoc11/_tu-mau/lessons.json` vào dist (như đã có cho `vanhoc11/lessons.json`; nếu chỉ có ở `_tu-mau/` thì lấy từ đó). Khi chép, đổi `sl[].from` (cp) từ id khối V1 `pNNN-bMM` sang `"trang:chỉ số"` bằng cùng bảng `key` đang dùng cho `vi.json`. Khung đọc được cả hai dạng (lấy số trang từ `pNNN`), nên việc đổi là tuỳ chọn.
3. **mediax.json** (tranh ngoài của bài, `vanhoc11/_tu-mau/mediax.json` + `img/x/*`): thêm vào `opt` và chép ảnh `img/x/*` vào dist. Khung tự `fetch("mediax.json")` khi vào Lớp học số (không có thì thôi).
4. **qr.json** (C2 làm): khung trình chiếu tự `fetch("qr.json")` = `{số: {kind, urls, page, ten}}` cho "Mã QR số" trong slide media.

Không cần sửa `khung.html`: CSS mới được chèn từ `lop/slide-css.js`.

> ✓ k-vh11-a đã làm (K7, 21/12): SCRIPTS có `lop/slide-css.js`, `lop/slide-kieu.js`, `lop/trinh-chieu.js` (bỏ qua nếu chưa có trên đĩa); lessons.json (đổi mọi id khối `pNNN-bMM` → `trang:j`), mediax.json, qr.json (khoá `k` đã đổi), ảnh `_tu-mau/img/**` → `dist/img/**`.
> Lưu ý: `lessons.json`, `shelf.json`, `theory.json`, `world.json` là **dữ liệu lười** — không có lúc mở sách, được nạp lúc rảnh ngay sau đó vào `KH.B.lessons`… Mã cần chắc chắn có dữ liệu thì `await KH.napLuoi('lessons.json')` (trả về dữ liệu, có cache) hoặc nghe `KH.on('luoi', k => …)`.
> Các tệp khác đã có sẵn trong `KH.B`: `langx, mediax, qr, theory, shelf, world, tl (trục thời gian đầy đủ {rows, era, seg, ticks})`. Hộp thoại trong trang: `KH.confirm / KH.prompt / KH.alert`.

## Từ c2-vh11 · 22/12/2026 — dữ liệu C4–C7 trong `vanhoc11/_tu-mau/` (định dạng đã chốt) + bộ chọn trợ giúp

Tệp mới/đổi (chạy lại: `node vanhoc11/_cong-cu/chuyen-mau/trich-js.js mau/adabiyot11 vanhoc11/_tu-mau && python3 -I vanhoc11/_cong-cu/chuyen-mau/chuyen.py`):
- `qr.json` `{"số": {kind, urls, page, bbox, k, k_mau, id_v1, nhan, ten:[vi,uz], u}}` — `k` = `near_block` của V1 (id khối, build đổi), `k_mau` = khối neo theo cách của mẫu (thường cách `k` 1–2 khối).
- `timeline.json` `{rows:[{u, a, y:[sinh, mất?], folk, world, survey, pg, ev:[[năm, trang, uz, vi, năm2?]], _mau}], era:[[năm, vi, uz, trang, bài]], seg, ticks}` — đúng dạng `KH.B.tl` đang đọc.
- `theory.json` `[{id, ten:[vi,uz], loai: "dinh_nghia"|"dung", dn:{pg, k:[id khối], u}|null, vi, rx, dung:[bài], so_lan, so_lan_mau, k?:[khối xuất hiện ≤14]}]` (12 + 21).
- `shelf.json` `[{id, u, kind: read|watch|listen, ten:[vi,uz], mo_ta:[vi,uz], nhan, tac_gia, pg, k, kb:[…], qr:[số in], key_mau}]` — `key_mau` = khoá `uNN|trang:j` mẫu dùng cho `cfg/shelf.links` và `users/*/shelf` (giữ để không mất dữ liệu GV/HS).
- `ten-bai.json` `{bai:{id: {ten:[vi,uz], tac_pham:[{uz, vi, w}], tac_gia:{name}|null, _mau}}, chuong:{c01:[vi,uz]…}, bia:{src:"img/cover.webp", byte}}` + `img/cover.webp`.
- `helpdata.json` **(đề nghị dùng thay cho helpdata-them.json)**: `{arts:[35 bài, bộ chọn ĐÃ là của khung], start:{hs,gv}, guides:{hs,gv}, nguon:{id: mau|khung|khung+mau}, cho:[{id, thieu:[bộ chọn]}]}`.
  12 bài trùng id với `goi/van-hoc/helpdata.js` đã được gộp (lời của khung + bước mẫu có bộ chọn khác) — nap.js hiện bỏ qua bài trùng id nên mất phần gộp. Đề nghị: nếu có `helpdata.json` thì `window.HELPDATA = {arts, start}` (thay hẳn), `KH.cfg.guides = guides`; bài có `cho: true` thì ẩn khỏi danh sách (hoặc hiện kèm “đang hoàn thiện”). `can` = phép thử tính năng (bỏ qua khi hiển thị).
  `helpdata-them.json` vẫn được ghi (21 bài mẫu, bộ chọn đã đổi sang khung) để bản dựng hiện tại không vỡ.

Bộ chọn trợ giúp đang **chờ** (kiểm bằng `node vanhoc11/_cong-cu/chuyen-mau/kiem-tro-giup.js <dist> vanhoc11/_tu-mau` trên bản dựng tạm). Xin đặt đúng tên này khi làm (hoặc báo tên khác cho c2-vh11):
- `[data-qr="<số in>"]` trên nút mở QR (trang gốc và/hoặc văn bản) — bài hs-qr, fx-qr.
- `[data-apx="tl"|"th"|"sh"|"gr"]` trên 4 tab Phụ lục (trục lịch sử · sổ tay lý luận · giá sách · dự án & nhóm) — hs-wb, gv-wb.
- `[data-langx]` trên thẻ “lời hay ý đẹp” (langx) trong bài — hs-lx.
- `.lay [data-lay="vi"]` (đã có mã, chỉ hiện khi `vi.json` được nạp) — hs-view.

## Từ c2-vh11 · 22/12 — ảnh giáo án mẫu + trợ giúp (chỉ báo, không cần sửa)
- `_tu-mau/lessons.json`: 30 ảnh `img/iNNN_k.webp` của mẫu nay ở `_tu-mau/img/mau/` và đường trong giáo án đã đổi thành `img/mau/iNNN_k.webp`.
  Vòng chép `_tu-mau/img/**` hiện có của build.py đã đưa 30/30 vào `dist/img/mau/` (đã thử) — không cần sửa build.
- `helpdata.json`: 35/35 bài đủ bộ chọn trên bản dựng 22/12 (0 bài `cho`); `#bTr` nay trỏ nút trong thanh đọc bài.

## Từ k-vh11-c · 22/12/2026
1. ✓ Đã làm theo yêu cầu cho k-vh11-c (cfg theo lớp + `KH.on('cfg')`, Bỏ con đường, AI chọn con đường, con đường 4 dùng `KH.langxOf`). Cảm ơn đã sửa thứ tự SCRIPTS.
2. `lop/gui-gv.js` (nạp sau `doc/so-tay.js`) **thay lúc chạy**: phần hiển thị tab `in` (📤 Gửi GV), `KH.askTeacher`, `KH.submit`. Lý do: bản trong `so-tay.js` ghi câu "ẩn danh" vào `qa/<uid>` (lộ uid — không phải ẩn danh thật) và chỉ ghi `sub.items[]`. Bản mới: ẩn danh → `anon/<id>`, kèm tên → `qa/<uid>` {name, cls, cn, items}, nộp bài → `sub/<uid>.units[<bài>]` (đọc lại + gộp, giữ nguyên `items[]` cũ và mọi trường khác). Đề nghị (không gấp): bỏ ba phần đó trong `so-tay.js` hoặc ghi chú "bị gui-gv.js thay" để khỏi sửa nhầm chỗ; giữ `KH.loadMySub/pushSub` nếu nơi khác cần.
3. `.gitignore`: thêm `khung/_thu/k-vh11-c/_anh/` (ảnh chụp phép thử của k-vh11-c, không commit).
4. `KH.myCls()` do `lop/quan-ly.js` cung cấp (= `KH.QL.MYCLS` {id, name}); đổi lớp phát `KH.emit('mycls')` — `doc.js` cfgWatch đã nghe sự kiện này.
