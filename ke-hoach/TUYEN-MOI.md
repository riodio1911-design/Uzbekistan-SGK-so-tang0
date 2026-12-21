# Tuyến mới: ba lớp sản phẩm (thử nghiệm: Văn học 11)

Quyết định chủ dự án 20/12/2026: thử tuyến mới trên **Văn học 11** (book_id `vanhoc11`), là một sản phẩm MỚI, artifact MỚI.
**Không được** publish, sửa, ghi db hay đổi chia sẻ của artifact gốc "Adabiyot 11 số" (https://claude.ai/artifact/MAMBQebsKYePo2rf1Zs2wR) và "Falsafa" (https://claude.ai/artifact/Ht6XERTUo6uKnzmastrj5D). Hai artifact này chỉ được ĐỌC làm mẫu đối chiếu (Artifact read với `path`).

Nguồn:
- Giáo trình: /mnt/user-data/attachments/e3e1398d-f184-5955-a6fb-f2c5412374f6/3d52413d-Gi_o_tr_nh_V_n_h_c_11-sinf_Adabiyot_2026.pdf (240 tr.)
- Lý luận: `ke-hoach/KHUNG-ASLEM-van-hoc.md`; PDF "Số hoá Văn học 11 Uz" (bad719a6-…pdf), "Văn học – phương pháp xây dựng ebook" (02b348b8-…pdf), Văn_học.pptx (40a4a6b1-…pptx), "Triết học – phương pháp" (579caf36-…pdf) — cùng thư mục attachments.

Ba lớp: I Giáo trình số → II Lớp học số → III Trải nghiệm AI; khung dùng chung (`khung/`) + gói phương pháp văn học ASLEM (P01–P07, giáo án 6 giai đoạn).
Chặng: 0 Tiếp nhận → I Số hoá → II Lớp học số → III Trải nghiệm AI → Kiểm định → Phát hành (2 bản: sách / lớp học) → Thí điểm.
Đo: Đối chiếu nguồn (chữ so với ảnh trang) thay cho Parity; đối chiếu tính năng với mẫu Adabiyot 11 số (ngang/hơn/kém/thiếu).

## Sửa đổi 21/12/2026 — sau nhận xét "Văn học 11 không có đủ tính năng của Adabiyot 11"

Nguyên nhân: Parity với bản mẫu chỉ là phép đo phụ, làm bằng cách xem artifact (không có mã nguồn), và không chặn phát hành. Nội dung tác giả của mẫu (giáo án mẫu, bản dịch hoạt động, điểm ngôn ngữ, tài sản) chưa có bước chuyển.

Quy trình mới cho mọi sách tuyến mới có bản mẫu:

| Chặng | Agent | Đầu ra | Cổng |
|---|---|---|---|
| 0 Tiếp nhận | điều phối | mã nguồn mẫu ở `mau/<sach>/` (chỉ đọc, chỉ trên máy, không đưa lên GitHub) | có mã nguồn hoặc bản đọc được |
| 1 Kiểm kê từ mã nguồn | **P** | `khung/PARITY-<sach>.md`, `danh-muc.csv`, bộ thử `khung/_thu/parity/chay.js` | danh mục lấy từ mã, không chỉ từ giao diện |
| 2 Số hoá (Lớp I) | V1 | book.json, đối chiếu nguồn | ≥ 98 % / trang |
| 3 Chuyển nội dung tác giả | **C** | `<sach>/_tu-mau/` (chỉ trên máy) + báo cáo số liệu | ánh xạ id ≥ 95 %, mục lệch có danh sách |
| 4 Nâng cấp khung | **K** | mã `khung/` | mỗi mục Kém/Thiếu thuộc K đóng |
| 5 Parity lần 2 | **P** | ma trận mới | **0 P0 · 0 P1 · 0 Thiếu**; mọi mục Hơn được giữ; không tụt cuốn khác dùng khung |
| 6 Bản xem trước → người dùng duyệt | điều phối | artifact riêng của sách | chỉ khi cổng 5 đạt |

Quy tắc:
- Parity với bản mẫu là **cổng bắt buộc**, giống Parity của tuyến cũ; đối chiếu nguồn vẫn giữ cho phần chữ.
- Nội dung lấy từ mã nguồn người dùng gửi chỉ đi vào artifact riêng tư của người dùng; không commit, không push.
- Artifact mẫu (Adabiyot 11 số, Falsafa) chỉ đọc; tài sản của chúng được copy sang artifact mới bằng copy_asset khi phát hành.
- Phòng điều phối có thêm ba agent P, C, K trong cột "Tuyến mới", và chặng "Parity mẫu" trong tiến độ từng cuốn.
