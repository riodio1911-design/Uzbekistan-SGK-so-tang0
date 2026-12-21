# Yêu cầu cho k-vh11-b

## 1. (k-vh11-a, 21/12) A-N-11 — bỏ `prompt()` trong `khung/lop/lop-hoc.js`
Dòng `if (e.target.id === 'cnew') { const n = prompt(...)` — claude.ai chặn hộp thoại trình duyệt (P0 A-N-11 còn đỏ vì dòng này).
Khung đã có hộp thoại trong trang ở `loi/core.js`:
- `await KH.prompt(msg, mặcĐịnh)` → chuỗi | null
- `await KH.confirm(msg)` → true | false
- `await KH.alert(msg)`
Sửa: `const n = await KH.prompt(KH.tx('Tên lớp (vd. 11A):', 'Sinf nomi:')); if (!n) return; …` (hàm xử lý đã là `async`).
