# So với bản mẫu “Adabiyot 11 số” – chỉ đo, không chép

Sinh bởi `_cong-cu/so-voi-mau.py`. Bản mẫu: `book.json` tải bằng Artifact read (chỉ đọc) vào `_mau/` (không commit).
Hai bên đều trích từ cùng PDF; bản mới làm độc lập (không lấy dữ liệu của mẫu).

| Chỉ số | Văn học 11 (mới) | Mẫu | Đánh giá | Ghi chú |
|---|---|---|---|---|
| Trang có chữ đọc lại | 240 | 235 | hơn | mẫu bỏ bìa/lót/mục lục (1–3) và 239–240 |
| Khối chữ | 2974 | 2930 | khác cách tách | khác cách tách: mới tách mục danh sách, nhãn, tiêu đề phụ riêng |
| Chú thích chân trang | 204 | 207 | kém | mới: có `term/definition` + liên kết ngược khối có chỉ số |
| Khối thơ (giữ dòng) | 342 | 373 | khác cách tách | mẫu: `v`; mới: `poem` (+ thơ trong ô bảng giữ `\n`) |
| Nhãn hoạt động | 231 | 203 | khác cách tách | mới: mỗi nhãn có `kind` chuẩn hoá (thao_luan, nhiem_vu…) |
| Mục danh sách (câu hỏi/nhiệm vụ) | 386 | 0 | hơn | mẫu gộp vào đoạn `p` |
| Tiêu đề | 132 | 101 | khác cách tách |  |
| Bảng | 21 | 17 | hơn | mới: lưới hàng×cột, ô gộp = null, chữ xoay dọc |
| Hình cắt | 91 | 69 | khác cách tách | mới tính cả cụm hình nhỏ ghép (trang 16–19) |
| Mã QR (URL) | 21 | 0 | hơn | mới giải mã pyzbar; mẫu không có |
| Tác phẩm | 25 | 17 | hơn | mẫu: tiêu đề `wt`; mới: `works[]` có thể loại, trích đoạn, tác giả, trang |
| Bài (đơn vị) | 26 | 20 | khác cách tách | mẫu gộp tác giả+tác phẩm; mới tách bài lab/lý thuyết riêng |
| Chủ đề | 7 | 7 | ngang |  |
| Thuật ngữ | 204 | 0 | hơn | mẫu không có |
| Trục thời gian (tác giả, năm) | 16 | 0 | hơn | mẫu chỉ có năm trong h1 |
| Từ lạ (không có trong lớp chữ PDF) | 205 | 265 | hơn | chữ dính/tách sai do in chồng, chữ ghép fi/fl |

Từ lạ: mới 205/58529 từ (0.35%); mẫu 265/57990 từ (0.46%).

Ví dụ từ lạ của **mẫu** (đếm): `laring`×2, `lmidan`×2, `tuygularimiz`×1, `sinfl`×1, `arda`×1, `sami`×1, `muno`×1, `sabatiga`×1, `termasida`×1, `ulmuqarrab`×1, `tarixiyhujjatli`×1, `gulshanining`×1, `organishi`×1, `tarsesanatidir`×1, `atrofi`×1

Ví dụ từ lạ của **mới** (đếm): `tuygularimiz`×1, `ulmuqarrab`×1, `tarixiyhujjatli`×1, `gulshanining`×1, `organishi`×1, `quyoshni`×1, `shuqaga`×1, `nomadan`×1, `omonatini`×1, `qaytayotganida`×1, `shubhasizki`×1, `chaqmoq`×1, `yomgirdek`×1, `qarashlariga`×1, `kiyimda`×1

Loại khối – mẫu: h1=19, h2=65, img=69, lab=203, p=2167, tbl=17, v=373, wt=17

Loại khối – mới: caption=12, heading=114, label=231, list_item=386, note=204, paragraph=1626, poem=342, separator=20, subtitle=18, table=21
