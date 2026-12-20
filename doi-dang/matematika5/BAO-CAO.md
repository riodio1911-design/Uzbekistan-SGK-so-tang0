# Parity lần 1 – matematika5 (khôi phục từ Phòng điều phối, bản cắt ≤ 6000 ký tự)

Parity lần 1: 42 ngang · 12 hơn · 7 kém · 1 thiếu · đã sửa 2/2 lỗi P0/P1

## Lỗi P0/P1

- **W02** (P1, N): Ô nhập trên trang vở: Enter/đổi ô không tự chấm; ở 390 chữ bị dồn vào ô cũ
- **W04** (P1, N): Thiếu nút "‹ Về sách giáo khoa" trong vở

## Báo cáo gốc (cắt)

# Đối đẳng Matematika 5 (fix/matematika5 ↔ dist/matematika5)

Danh mục lấy từ mã đang chạy của bản cũ: engine Toán riêng (SGK 176 trang + vở bài tập 221 trang có 917 ô nhập trên trang, 7 mô hình, 9 kiểu cảnh, giao bài/kết quả lớp qua db). Bấm thật hai bên ở 390×844 và 1280×800, mặc định (không `?lang=`), AI/db giả lập như nhau; 235 ảnh trong `_anh/`.

**62 tính năng: 42 ngang · 12 hơn · 7 kém · 1 thiếu. 0 P0 · 2 P1 · 7 P2.**

Nhóm Robo và ngôn ngữ không có "thiếu" (R12 kém P2). Cả 13 cờ `features` đang bật có phép thử (cột `co_features_duoc_thu`).

## Đo nổi bật
- Quét bản mới: 648/648 bài, 33/33 mô hình, 276/276 cảnh, 917 ô vở – 0 chưa hỗ trợ, 0 lỗi; khớp số đếm cũ.
- 9 kiểu cảnh và 7 mô hình vẽ và tương tác như cũ; chấm đáp án 5 ca khó (số có cách, hỗn số, dấu nháy uz, nhiều ô đảo thứ tự, dấu phép tính) đúng cả hai.
- Hơn: trắc nghiệm 7 bước (cũ 11), thu nhỏ 397 trang, nhãn mô hình theo ngôn ngữ đọc, giao bài lên đầu + số đếm, GV chấm tay, video tự chuyển cảnh đúng nhịp.

## Cần sửa
**N – `modes/pin.js`**
- **P1 W02** ô vở không tự chấm khi Enter/đổi ô (phải bấm "Kiểm tra"); ở 390 bảng nhập không nhận Enter, gõ tiếp dồn vào ô cũ, mỗi ô thêm 1 bước "Xong".
- **P1 W04** thiếu nút "‹ Về sách giáo khoa" (cũ 1 bước, nhớ trang).
- P2 W06 mục lục trong vở không có 52 bộ vở; P2 W05 link cũ `#w5` không nhận.
- P2 B02 ý trống bị tô đỏ (cùng `components/ex/` short_answer).

**L – lõi/sim/lớp**
- P2 M01 mô hình hàng viết "325.146" thay "325 146" (`components/sim`, mathKit).
- P2 V07 nút "Thay video" hiện cho GV dù `teacher_media_replace` tắt (`components/sim/scene_player.js`).
- P2 W07 chip vở thiếu điểm thang 10, chỉ 1 bộ khi trải 2 bộ (`modules/classroom.js`).

**R – `components/tutor/robo.js`**
- P2 R12 Hướng dẫn thiếu thẻ "Gõ đáp án thế nào?" (lấy từ dữ liệu cuốn).

**schema:** không có yêu cầu.

## Ghi chú
- Kết quả lớp dạng cũ `res/<set>_<uid>` không đọc được (bản mới dùng `res/<uid>` sets) – như B06 Kimyo, xử lý khi phát hành vào URL cũ.
- Chưa thử với dịch vụ thật: tool AI của Robo, db lớp thật. Chạy lại: `_cong-cu/chay.sh`.
