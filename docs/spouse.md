# Bạn đời & Vận duyên

Trang `/ban-doi/` xuất static cùng `/` và `/cap-doi/`. Menu ba mục xuất hiện
trên cả ba trang, ở Desktop và Mobile. Không dùng API hoặc dịch vụ bên ngoài.
Engine an sao, công thức điểm cung, Radar và điểm cặp đôi được giữ nguyên.

## Dữ liệu và chuyển trang

Thông tin sinh hợp lệ sau khi lập kết quả được lưu ở khóa
`huyen_co_tu_vi_current_birth_v1`. Trang cá nhân và trang hồ sơ đọc cùng khóa.
Nếu chỉ có lịch sử từ bản cũ, dùng lá số gần nhất có dữ liệu hợp lệ.
URL được chia sẻ ưu tiên hơn dữ liệu lưu trước đó. Link điều hướng và CTA
mang theo thông tin của kết quả đang hiển thị, gồm loại lịch, tháng nhuận,
giờ Tý sớm/muộn và năm xem. Bản nháp chưa lập lại không thay dữ liệu chung.

Trang hồ sơ không hiển thị lá số mẫu như kết quả thật khi chưa có thông tin.
Khi có dữ liệu từ trang cá nhân hoặc URL, kết quả tự xuất hiện. Nút sửa mở
lại form, có thể đổi thông tin sinh và năm xem. Theme được nhớ chung giữa hai
trang. Nếu localStorage bị chặn, link mang dữ liệu vẫn chuyển được đúng lá số.
Không lưu HTML hay lời luận trong storage. Liên kết chia sẻ có thông tin sinh.

Phu Thê trên trang cá nhân chỉ giữ tổng quan, điểm và nút
“Xem chân dung bạn đời & vận duyên 5 năm →”. Điền Trạch vẫn giữ bốn phần chuyên
sâu. Bản xuất cá nhân giữ phần Điền, không lặp hồ sơ bạn đời và bảng năm.

## Bốn khối nội dung

- Hero hiển thị tên, nhãn nhịp duyên và bốn từ khóa. Các yếu tố cần trải nghiệm
  xét ở Mệnh/Phu Thê gồm Tuần, Triệt, Cô Thần, Quả Tú. Từ hai dấu hiệu trở lên
  chọn “Duyên muộn nhưng chắc”. Không có dấu hiệu chậm và có ít nhất hai sao
  Đào/Hồng/Hỷ chọn “Duyên đến sớm”. Các trường hợp còn lại “Đúng độ chín”.
  Đây là nhãn khuynh hướng, không xác nhận tuổi kết hôn hoặc độ bền thực tế.
- Bốn thẻ về diện mạo/thần thái, tính cách/cách yêu, năng lực kinh tế/nghề
  nghiệp và môi trường gặp gỡ. Xưng hô và sắc thái theo vợ/chồng tương lai.
  Vô Chính Diệu mượn chính tinh Quan Lộc xung chiếu.
- Phi Hóa dùng **Can của cung Mệnh và cung Phu Thê**, không dùng Can năm sinh
  để thay thế. Bốn sao nguồn lấy từ bảng Tứ Hóa chung rồi tìm trong sao gốc.
  Chiều Mệnh chỉ nhấn mạnh đích Phu Thê và hai cung tam hợp. Chiều Phu Thê
  chỉ nhấn mạnh đích Mệnh, nơi an Thân, Tài Bạch, Quan Lộc. Có thể xem đủ tám
  vị trí, các vị trí ngoài phạm vi được ghi rõ và không gán tác động thêm.
- Lộ trình dùng nguyên `scanLoveTimingWindow`, có năm thanh mức độ và tối đa
  hai năm nổi bật đủ ngưỡng. Đây là tín hiệu theo năm, độc lập với điểm cung.

## Nhãn ngoại hình

Sao được xét tại Phu Thê và Tam Phương Tứ Chính. Sao trực thủ có trọng số 2,
hội chiếu có trọng số 1, chính tinh Hãm tính một nửa. Nhóm nhan sắc/thần thái
và Hóa Khoa tính theo sao nguồn duy nhất. Cô/Quả, Kình/Đà, Không/Kiếp và Kỵ
được xét đối chiếu cùng trọng số. Khi nhiều dấu hiệu sắc thái cùng xuất hiện,
ưu tiên theo thứ tự sau.

1. Điểm nhóm thần thái từ 9 và vượt nhóm sức ép ít nhất 4 — Nhan sắc nổi bật.
2. Điểm nhóm thần thái từ 5 và không thấp hơn nhóm sức ép — Ưa nhìn, sáng sủa.
3. Vũ/ Sát/ Phá/ Liêm làm chính tinh — Khí chất sắc sảo.
4. Âm/ Đồng/ Lương làm chính tinh — Hiền hòa, trẻ hơn tuổi.
5. Còn lại — Mộc mạc chân thành.

Đây là quy ước phân loại mới của hồ sơ, không đưa vào điểm `/100` và không
xác nhận vẻ ngoài thật của một người chưa biết. Mô tả không suy chiều cao,
số đo, ngày gặp hay một kịch bản sinh hoạt cụ thể.

## Kiểm chứng

Hai mẫu Nam 15/08/1995 Tý và Nữ 16/11/2007 Thìn, năm 2026, được dùng để kiểm
tra xưng hô, bốn thẻ và năm thanh. Bộ điểm 12 cung và Radar giữ nguyên các mốc
ở `tuvi-personal-depth.test.tsx`. Điểm cặp đôi cũng được đối chiếu trước/sau.
Test riêng kiểm tra Can cung, đúng sao nguồn và phạm vi đích của Phi Hóa,
URL, storage, dữ liệu hỏng và trường hợp storage bị chặn.

Kiểm tra trình duyệt thực tế gồm CTA cá nhân → hồ sơ, sửa thành người khác và
đổi năm, quay lại cá nhân, tải lại, vào thẳng hồ sơ từ dữ liệu đã lưu, và trang
chưa có dữ liệu. Cả hai theme được kiểm tra ở 320, 390, 768 và 1440 px.

```sh
npm test
npm run lint -- --max-warnings=0
npm run build
```

## Rà soát mức phân hóa giữa các lá số

Đợt kiểm tra tiếp theo dùng cùng 36 lá số nữ, năm sinh 1976–2011, giờ và ngày
sinh thay đổi theo tập cố định. Bản cũ có 30/36 hồ sơ cùng câu mở đầu ngoại
hình, 30/36 cùng câu mở đầu cách yêu và 34/36 cùng badge “Giỏi chuyên môn”.
Điều kiện chỉ cần một sao trong cả vùng hội chiếu là nguyên nhân chính khiến
các nhánh nội dung hội tụ vào câu chung, dù tên sao và danh sách căn cứ khác.

`spouse-profiles.json` hiện có mô tả riêng theo 14 chính tinh cho thần thái,
phong cách, cách yêu, nhu cầu, điểm dễ va chạm và cách tạo thu nhập. Phần mới
đặt tại `tuvi-spouse-reading.ts`. Chính tinh trực thủ quyết định nội dung
chính, chính tinh mượn từ Quan Lộc có mức ảnh hưởng riêng khi Vô Chính Diệu.
Sao Hãm được diễn giải khác và không được lấy độ sáng của sao chiếu về để
thay thế. Mệnh cũng được đọc chính tinh đối diện nếu Vô Chính Diệu khi đối
chiếu nhu cầu tình cảm.

Phân loại tài chính dùng trọng số 3 cho sao bản cung, 2 cho chính tinh mượn,
0,5 cho sao hội chiếu khác. Chính tinh Hãm có hệ số 0,6. Sao chuyên môn, Lộc
hoặc Quyền chỉ bổ sung vào nhóm liên quan. Nhóm có tổng ảnh hưởng lớn nhất
và đạt ít nhất 1,5 mới được ưu tiên, không dùng một sao Khôi/Việt ở xa để kết
luận người kia giỏi quản lý. Đây là phân loại nội dung, không sửa điểm cung.

Gặp gỡ được đối chiếu giữa dấu hiệu dịch chuyển trực tiếp, môi trường công
việc, sao kết nối và khuynh hướng quen biết qua thời gian. Thiên Mã ở tam hợp
có ảnh hưởng thấp hơn Thiên Mã tọa Phu Thê. Không mặc định có Thiên Mã bất kỳ
là mọi hồ sơ đều sẽ gặp qua di chuyển. Các nhãn có thể trùng khi cấu trúc sao
gần nhau, nhưng luận điểm và yếu tố điều chỉnh được đọc từ lá số thực tế.

Trong Phi Hóa, ngoài loại Hóa và cung đích, sao nguồn cũng góp cách bày tỏ
nhu cầu. Vận năm chọn tín hiệu có trọng số mạnh nhất để giải thích, thay việc
lấy tín hiệu đầu tiên. Gợi ý phân biệt cơ hội gặp gỡ, nhu cầu cam kết, hỗ trợ
nguồn lực, tháo gỡ băn khoăn và sự đồng điệu. Công thức tín hiệu và mức điểm
năm không thay đổi.

Trên cùng tập 36 lá số, số nội dung thẻ tính cách khác nhau tăng từ 21 lên 36,
thẻ gặp gỡ từ 19 lên 36. Câu mở đầu ngoại hình trùng nhiều nhất giảm từ 30
xuống 5 trường hợp, tương ứng các lá số có cùng chính tinh và độ sáng dẫn
đầu. Đây là phép chẩn đoán trên một tập cố định, không yêu cầu mọi người có
lời luận khác nhau bằng cách ngẫu nhiên hóa câu hoặc dùng tên riêng.
