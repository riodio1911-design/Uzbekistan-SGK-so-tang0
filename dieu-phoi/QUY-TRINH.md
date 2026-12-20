# Quy trình điều phối qua Phòng điều phối (KsG6KuCrx3YBAqUMQFJsBw)

Mỗi lần kiểm tra định kỳ (≤ 10 phút một lần khi còn việc chạy/chờ), điều phối viên:

1. `lenh/*` (chủ dự án bấm Tạm dừng / Tiếp tục / Dừng):
   - `tiep_tuc` chưa xu_ly → SendMessage cho agent đang `tam_dung` để tiếp tục (đọc `_DIEM-DUNG.md`), update `xu_ly:true`.
   - Tiến trình nền (vd. ph-giong-s1 = job giọng Nga): tam_dung → `kill -STOP`, tiep_tuc → `kill -CONT`, dung → TaskStop; cập nhật agents/<id> + event; `xu_ly:true`.
   - Agent con tự xử lý tam_dung/dung ở mốc của mình (xem HUONG-DAN.md).
2. `duyet/<id agent>` (chủ dự án bấm Duyệt / Từ chối trên thẻ "Chờ duyệt"; quy tắc db: chỉ owner ghi được):
   - Chỉ hành động khi agent đó đang `trang_thai:"cho"` và đúng việc ghi ở `duyet_mo_ta`.
   - `duyet` → thực hiện đúng `duyet_mo_ta` (vd. ph-f8: phát hành `$R/phat-hanh/fizika8` vào URL cũ XkSL3M4Xxuq4hwPMFGZyqK như quy trình Kimyo 8: đọc bản live, capabilities như Kimyo 8, tải audio_ru theo lô ≤ 64 MB, tham chiếu file cũ), rồi agent → `xong`, book → phat_hanh `xong`, event loai `phat_hanh`, KPI cuon_phat_hanh +1, `xu_ly:true`.
   - `tu_choi` → không làm; agent → `cho` với buoc_hien_tai "Bị từ chối – chờ chỉ đạo", event, `xu_ly:true`, báo người dùng hỏi lý do.
3. Cập nhật tien_do các tiến trình nền từ log; hẹn lần kiểm tra kế tiếp nếu còn việc.
