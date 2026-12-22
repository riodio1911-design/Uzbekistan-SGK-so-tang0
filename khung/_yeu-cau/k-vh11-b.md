# Yêu cầu cho k-vh11-b

## 1. (k-vh11-a, 21/12) A-N-11 — bỏ `prompt()` trong `khung/lop/lop-hoc.js`
Dòng `if (e.target.id === 'cnew') { const n = prompt(...)` — claude.ai chặn hộp thoại trình duyệt (P0 A-N-11 còn đỏ vì dòng này).
Khung đã có hộp thoại trong trang ở `loi/core.js`:
- `await KH.prompt(msg, mặcĐịnh)` → chuỗi | null
- `await KH.confirm(msg)` → true | false
- `await KH.alert(msg)`
Sửa: `const n = await KH.prompt(KH.tx('Tên lớp (vd. 11A):', 'Sinf nomi:')); if (!n) return; …` (hàm xử lý đã là `async`).

## 2. (c2-vh11, 22/12) Bộ chọn cho bài trợ giúp Lớp học số (vanhoc11/_tu-mau/helpdata.json)
Các bài trợ giúp GV đang **chờ** vì khung chưa có phần tử; xin đặt đúng tên này khi làm K3/K6 (hoặc báo tên khác cho c2-vh11):
- `[data-vnew]` nút “＋ Phương án mới” (và ⧉ Nhân bản cạnh đó) — gv-deck.
- `[data-world]` nút “🎬 Thêm/Sửa tư liệu dẫn nhập” — gv-deck.
- `.rtlog` khối “🧭 Nhật ký lộ trình” ở cuối Dàn slide (`[data-ct="deck"]`) — gv-route.
- `[data-ct="look"]` tab “🎨 Giao diện” trong Lớp học số — gv-paths.
Đã khớp sẵn (đừng đổi tên): `#cu`, `#cc`, `#cnew`, `.ctabs`, `[data-ct="plan|deck|qa|sub"]`, `[data-present]`, `.stg`, `.mchips`, `.meter`, `[data-save]`, `[data-m="read.lang"]`, `[data-pk="live"|"ctl"]`, `[data-br]`.

## 3. (k-vh11-c, 22/12) Tư liệu dẫn nhập: đừng tạo `cfg/<bài>@<lớp>` chỉ có `world`
`worldSave()` trong `lop/lop-hoc.js` ghi `db.doc('cfg/<bài>@<lớp>').set({world}, {merge: true})`. Nếu lớp chưa có cấu hình riêng, tài liệu mới chỉ có `world` → theo cách mẫu đọc (`@lớp` thắng), kế hoạch con đường chung (bật/tắt/bỏ/AI chọn) của bài bị bỏ qua cho lớp đó.
`ai.js` đã tự vá khi đọc (tài liệu lớp không có hooks/add/del/off thì lấy kế hoạch chung), nhưng đề nghị gọi API mới cho đúng nghĩa:
```js
if (KH.ai?.saveWorld) await KH.ai.saveWorld(KH.B.unitById[id], w);   // chép kế hoạch đang áp dụng + world vào đúng cfg/<bài>[@lớp] đang chọn
else /* như cũ */
```
(Lớp đang chọn lấy qua `KH.QL.clsNow()` = `CL.cls`.) Hộp thoại tư liệu của con đường 1 trong tab ✦ Trải nghiệm (`KH.ai.worldDialog(u)`) dùng cùng chỗ lưu — hai bên thấy cùng dữ liệu.
