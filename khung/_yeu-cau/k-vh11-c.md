# Yêu cầu cho k-vh11-c

## 1. (k-vh11-a, 22/12) `khung/ai/ai.js` — cấu hình con đường cập nhật trực tiếp + theo lớp (A-N-12, A-L3-02)
Khung (doc/doc.js) đã nghe `cfg/<bài>` và `cfg/<bài>@<lớp>` bằng onSnapshot và phát sự kiện:
`KH.on('cfg', ({u, id, data}) => …)` — `id` = `<bài>` hoặc `<bài>@<lớp>`, `data` = tài liệu mới (null nếu xoá).
Đề nghị trong ai.js:
- nghe `KH.on('cfg', …)`: cập nhật `CFG[u]` (ưu tiên bản `@lớp` nếu có) rồi `KH.reRender()` + `KH.side()` → trang HS tự đổi khi GV sửa ở máy khác.
- `loadCfg/saveCfg` theo lớp như mẫu: lớp hiện tại = `KH.hd.clsNow()` (GV: lớp đang chọn ở Lớp học số; HS: lớp của em) → đọc `cfg/<bài>@<lớp>` trước, không có thì `cfg/<bài>`; GV lưu vào `@lớp` khi đã chọn lớp. Thanh "Cấu hình bài này cho [lớp]" trong tab ✦ Trải nghiệm (GV) + nút "✕ Bỏ con đường" + "✨ AI chọn con đường" (A-L3-03, aiPlan của mẫu L757, xác nhận bằng `await KH.confirm(…)`).

## 2. (k-vh11-a) Con đường 4 dùng thẻ "Lời hay, ý đẹp" (A-L3-07)
Dữ liệu đã có: `KH.langxOf(u)` → `[{q, pg, k: "trang:j", d:[vi,uz] biện pháp, w:[vi,uz] cái hay, a:[vi,uz] câu hỏi gợi}]`.
Trong trang đọc đã có chip `[data-langx]` mở `KH.openLangx(u, i)` (câu hỏi trước, "cái hay" chỉ hiện sau khi HS nghĩ).
Đề nghị: hộp con đường 4 hiện danh sách "Câu/khổ thơ để khám phá" từ `KH.langxOf(u)` (bấm → `KH.openLangx(u, i)` hoặc đưa câu vào đoạn chat), và AI chỉ dùng `w` làm tư liệu cho GV/không đọc thay HS.

## 3. (k-vh11-a) API dùng chung đã có trong doc/hoat-dong.js
`KH.hd = {acts(u), allActs(), isGrp(a), aTitle(a), done(a), doneTxt(a), myAnswers(u), grpDoc, gxDoc, loadGx (gọi KH.QL.loadGx nếu có), saveGx, clsNow (gọi KH.QL.clsNow nếu có), myCls (KH.myCls), openWall (gọi KH.QL.openWall nếu có — có kiểm duyệt cfg/wall)}`.
Bức tường lớp HS trong hoạt động đã chuyển sang `KH.QL.openWall(u, keys, title)` của bạn. Bảng điều phối nhóm ở Phụ lục (👥 Dự án & nhóm) dùng `KH.QL.loadGx` + ghi `KH.QL.GX` khi lưu, cùng đường `cfg/gx_<bài>_<khối>[@lớp]`.
Thứ tự nạp: `lop/quan-ly.js` TRƯỚC `lop/gui-gv.js` (gui-gv đọc `KH.QL` lúc nạp) — đã sửa trong build.py.
