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
