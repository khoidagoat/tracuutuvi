# Luận giải cá nhân chuyên sâu — Nhóm 2

Phần chân dung bạn đời và cửa sổ tình duyên đã được chuyển sang `/ban-doi/`.
Xem [hồ sơ Bạn đời & Vận duyên](spouse.md) về giao diện hiện tại và đồng bộ dữ liệu.
Cung Phu Thê trên trang cá nhân giữ tổng quan, điểm cung và CTA tới trang mới.
Các mô tả bên dưới ghi lại phần quy tắc được tái sử dụng trong hồ sơ.

Hai cung Phu Thê và Điền Trạch nhận thêm dữ liệu có cấu trúc trong
`tuvi-personal-depth.ts`. Nội dung mới đọc sao bản mệnh tại cung, hai cung tam
hợp và cung đối diện, loại sao lưu. Mỗi phần có danh sách bằng chứng, ghi rõ
sao, độ sáng, cung và quan hệ tọa thủ/hội chiếu. Vô Chính Diệu mượn chính tinh
đối cung, kết hợp Tuần/Triệt tại cung đang đọc.

## Phu Thê và Điền Trạch

Phu Thê có ba phần riêng về ngoại hình/khí chất, năng lực tài chính/sự nghiệp
và duyên gặp gỡ. Từ điển `chan-dung-ban-doi.json` phủ đủ 14 chính tinh, có
sắc thái khi sao sáng hoặc Hãm. Xưng hô theo giới tính người xem. Các mô tả
là khuynh hướng để nhận diện hình mẫu, không xác định diện mạo thực của một
người chưa biết. Nội dung cho trẻ nhỏ hướng tới hình mẫu lâu dài.

Điền Trạch có bốn phần về nguồn gốc tạo lập tài sản, ổn định/dịch chuyển,
chiến lược tích sản và kiểm tra giấy tờ/chất lượng nhà. Chỉ nêu ảnh hưởng của
sao thực có trong trường. Thái Âm Miếu được xét riêng khi nói về nền tài sản.
Nếu có sức ép hoặc điểm cung thấp, nội dung nêu rõ điều kiện và giới hạn.
Không suy từ sao hỗ trợ thành có sẵn thừa kế hoặc giàu có chắc chắn.

## Cửa sổ tình duyên

`scanLoveTimingWindow(chart, startYear, years = 5)` được xuất từ
`tuvi-interpreter.ts`. Hàm trả mảng từ `startYear` đến `startYear + years - 1`,
không thay đổi lá số. Các vị trí năm được tính bằng số học từ Can Chi, sao gốc
và quy tắc Tiểu Hạn, không dựng lại lá số, không gọi mạng. Lưu Mệnh tại Chi
năm, Lưu Phu Thê lùi hai cung từ đó. Ngày Tý muộn đã được chuẩn hóa trong
engine trước khi truyền lá số cho hàm quét.

Mỗi năm bắt đầu ở 48 điểm tín hiệu. Các quy tắc được chọn cho tính năng mới
như sau, tách khỏi cách chấm điểm cung bản mệnh.

- Lưu Niên/Tiểu Hạn vào Mệnh hoặc Phu Thê cộng 10. Gặp sao Đào/Hồng/Hỷ cố
  định cộng 6. Hai hạn cùng vào một cung được ghi chung, không tính lặp.
- Lưu Đào/Hồng/Hỷ, Lộc Tồn, Hóa Lộc/Khoa tại Mệnh/Phu Thê cộng 7. Hội chiếu
  hai cung này cộng 3. Tại phần còn lại của trục Thiên Di/Phúc Đức/Lưu Phu Thê
  cộng 2. Mỗi sao lưu chỉ nhận mức cao nhất phù hợp.
- Nhị hợp hoặc tam hợp với Chi Phu Thê và Chi năm sinh cộng 4 mỗi quan hệ.
- Lưu Kỵ tại Phu Thê hoặc cung chứa Tiểu Hạn trừ 14. Tang/Hổ, Cô/Quả,
  Phục Binh, Không/Kiếp tại các vị trí này trừ 3 mỗi sao, tối đa 12 mỗi cung.
  Hai vị trí trùng nhau được xét một lần.
- Tổng điểm thuận tối đa 44, tổng sức ép tối đa 30, kết quả giới hạn 20–95.
  Từ 78 là Rất sáng duyên, 64–77 Có cơ hội tốt, 48–63 Bình ổn, dưới 48
  Cần chậm lại. Điểm này không dùng trong Radar hoặc tiêu đề điểm cung.

Chỉ chọn tối đa hai năm đạt từ 64 để làm nổi bật, ưu tiên điểm cao rồi năm
sớm hơn. Nếu không năm nào đủ ngưỡng, giao diện nói rõ điều đó. Lời gợi ý
phân biệt còn độc thân/đã có đôi. Người chưa đủ 18 tuổi theo năm dương được
gợi ý về cảm xúc, tình bạn và học tập, không nhận gợi ý cưới hỏi.

## Đối chiếu hai mẫu năm 2026

Theo thứ tự Radar Sự nghiệp, Tài lộc, Tình duyên, Sức khỏe, Quý nhân.

| Mẫu | Radar trước | Radar sau | Phu Thê | Điền Trạch |
| --- | --- | --- | --- | --- |
| Nam 15/08/1995 Tý | 48, 70, 45, 46, 64 | 48, 70, 45, 46, 64 | 45 → 45 | 66 → 66 |
| Nữ 16/11/2007 Thìn | 78, 65, 53, 74, 86 | 78, 65, 53, 74, 86 | 53 → 53 | 77 → 77 |

Cả 24 điểm cung của hai lá số được khóa trong unit test và khớp bản chụp
trước thay đổi. Hàm `calculatePalaceScore` và cấu hình tính điểm không sửa.
Hai cửa sổ 2026–2030 lần lượt làm nổi bật 2026/2027 và 2027/2028. Đây là
xếp hạng tín hiệu trong khoảng đang xem, không phải xác định năm cưới.

Giao diện dùng cùng kiểu thẻ và màu theo nền của phần luận giải. Bản PDF có
khối riêng cho nội dung chuyên sâu và bảng năm để tránh dồn tất cả vào một
thẻ cung quá dài. Unit test kiểm tra cả hai nền, HTML bản xuất, bất biến điểm,
phạm vi cung, độ sáng, tuổi và tính đúng đắn của các vị trí năm.
