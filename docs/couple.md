# Lá số cặp đôi

Route `/cap-doi/` được xuất thành `out/cap-doi/index.html`. Trang chỉ có một chế
độ Tình Duyên & Hôn Nhân, không có route API, tài khoản trả phí hay SDK AI.
Tất cả phép tính chạy trên trình duyệt. Chạy `npm run dev` để phát triển,
`npm run build` để tạo bản static; phục vụ nguyên thư mục `out/` trên hosting.
Các đường dẫn dùng trailing slash để hoạt động trên static server thông thường.

## Tái sử dụng engine và kiến thức

- `generateTuViChart` lập cả hai lá số, giữ nguyên quy tắc Việt Nam, Tý sớm/muộn,
  lịch nhuận, Tiểu Hạn, sao lưu, Tuần/Triệt và ánh xạ `iztro-vn-mapping.json`.
- `TuViGrid` và `PrintableReport` được tái sử dụng cho hai tab lá số; tương tác
  sao, nền sáng/tối, xuất PNG và PDF vẫn hoạt động.
- Nguồn kiến thức sẵn có nằm trong `tuvi-knowledge/`, không phải
  `docs/tuvi-knowledge/`. Diễn giải lấy nguyên tắc sao, Mệnh–Cục và Tứ Hóa
  ở đó; `tuvi-interpreter.ts` cung cấp cách lấy sao gốc và mô tả Đắc/Hãm.
- Các quy tắc đối chiếu mới tập trung trong `tuvi-couple-rules.ts`;
  `tuvi-couple.ts` trả về dữ liệu, căn cứ, điểm và văn xuôi có thể kiểm thử độc lập.
  Đây là quy ước diễn giải văn hóa, không phải một mô hình dự báo đã được kiểm định.

## Năm tầng và chấm điểm

Năm tầng đối chiếu cung cấp căn cứ cho lời luận. Chỉ sáu chỉ số dưới đây
được dùng để tính tổng. Mỗi chỉ số làm tròn thành số nguyên trên thang 100
rồi dùng trực tiếp cho thanh điểm, tiêu đề chương và phép nhân trọng số.
Trọng số nằm trong `COUPLE_WEIGHTS` ở `tuvi-couple-rules.ts`.

| Chỉ số | Trọng số | Chương | Căn cứ |
| --- | ---: | ---: | --- |
| Nền tảng & Duyên nợ | 15% | 01 | Nạp Âm, Cục, Can Chi năm sinh và vị trí cung |
| Tình cảm & Rung động | 25% | 02 | Hai chiều Mệnh – Phu Thê, Mệnh – Mệnh cùng các sao tình duyên |
| Giao tiếp & Thấu hiểu | 25% | 03 | Trung bình tám tác động của Tứ Hóa chéo |
| Tài chính & Sự nghiệp | 15% | 04 | Tài Bạch và Quan Lộc |
| Gia đạo & Nhà cửa | 12% | 05 | Điền Trạch và Phúc Đức |
| Duyên con cái | 8% | 05 | Tử Tức và sao gốc tại cung này, bao gồm Hồng Loan, Thiên Hỷ, Đào Hoa |

`calculateBaseCompatibility` tính `baseCompatibilityScore` từ sáu điểm cố định.
Nửa đầu điểm Nền tảng là trung bình của Nạp Âm, Cục, Can và Chi. Nửa sau
là trung bình năm cặp vị trí Mệnh – Mệnh, hai chiều Mệnh – Phu Thê, Thân – Thân
và Phúc Đức – Phúc Đức. Phần này chỉ so địa chi của Phúc Đức. Trong sáu chỉ
số, chỉ Gia đạo & Nhà cửa dùng điểm sao của Phúc Đức.

Vòng tròn tổng và Chương 01 dùng cùng kết quả làm tròn của tổng các tích
điểm × trọng số chia cho 100. Chương 05 giữ riêng hai chỉ số. Cả trang dùng
chung nhãn Rất hòa hợp từ 80, Khá hòa hợp từ 65, Bù trừ & Cần thấu hiểu từ 50
và Nhiều thử thách dưới 50. Lời mở đầu nêu khó khăn chính khi điểm dưới 60
và lợi thế cụ thể từ 75. Điểm con cái chỉ phản ánh góc nhìn về cách chăm trẻ.

Nạp Âm tương sinh được xét có hướng nhưng điểm đối chiếu không thiên vị A/B.
Lục hợp và Nhị hợp là hai tên của cùng sáu cặp Chi, không cộng hai lần. Nếu một
cặp có cả hợp và hình/xung, giữ các nhãn làm căn cứ nhưng lấy mức thận trọng cho
điểm quan hệ Chi, không cộng nhiều hình phạt cho cùng một cặp. Tự hình được ghi
rõ là một quy ước truyền thống, không dùng để kết luận tính cách hay số phận.

Khi so Mệnh và Phu Thê, cung Vô Chính Diệu mượn chính tinh cung xung chiếu.
Riêng các điểm tài chính, gia đạo và con cái lấy sao tại chính cung của hai người,
dùng nền 55 nếu không có chính tinh. Nhờ vậy Tài Bạch không lấy lại điểm sao
của Phúc Đức, và Tử Tức không cộng sao của Điền Trạch.
Phần điểm thưởng do trùng chính tinh ở Mệnh và Phu Thê giảm một nửa khi có bộ sao mượn. Độ sáng,
cát tinh, sát tinh và Tuần/Triệt điều chỉnh nền cung, không chuyển sao lưu vào
đánh giá tính cách gốc.

Tứ Hóa chéo dùng **Can năm sinh** người phát, không phải Can của từng cung.
Bảng theo đúng convention hiện có của engine (Canh: Dương–Vũ–Âm–Đồng), có
Văn Xương, Văn Khúc, Tả Phù, Hữu Bật. Vị trí nhận luôn lấy từ **sao gốc** trên
lá số người nhận, không nhầm với sao `L.` hoặc với cung có Hóa cùng loại sẵn có.
Không sửa Tứ Hóa bản mệnh của một trong hai lá số khi tính phép đối chiếu.

## Nhịp vận năm xem

`yearlyFortuneScore` chỉ xuất hiện trong huy hiệu năm và Chương 06. Mỗi người
lấy trung bình điểm hai cung Lưu Niên và Tiểu Hạn, cộng điều chỉnh theo sao lưu
trên trục Mệnh – Phu Thê – Tử Tức và các cung hội chiếu. Một sao thuận cộng 7,
một sao cần lưu ý trừ 6. Hội chiếu tính nửa, mỗi sao chỉ tính một lần, ưu tiên
trực thủ. Giới hạn từng người trong 0–100, sau đó làm tròn trung bình của cả hai.
Đại vận không tham gia phép tính này. Các gợi ý theo tháng dùng dữ liệu vận tháng
riêng của từng người.

Từ 75 là **Thuận lợi tiến xa**, 60–74 là **Ổn định**, dưới 60 là **Cần kiên nhẫn
giữ hòa khí**. Điểm năm không tham gia tổng bản mệnh, phần tóm tắt, các chương
01–05 hay ba nguyên tắc ở Chương 07.

## URL và dữ liệu cá nhân

`tuvi-couple-input.ts` kiểm tra ngày dương lịch thực, đối chiếu vòng chuyển đổi
âm lịch để phát hiện sai tháng nhuận, và giữ cùng một năm xem cho hai người.
Không chấp nhận link thiếu hoặc trùng tham số. Giới hạn ngày sinh 1901–2099,
năm xem 1920–2099; năm xem phải không trước năm sinh âm của cả hai.

Tham số `n1,d1,c1,h1,g1` và `n2,d2,c2,h2,g2` lưu thông tin A/B; `y` là năm
xem. `l1=1` hoặc `l2=1` chỉ có khi chọn tháng nhuận. Giờ sinh dùng cùng chỉ số
0–12 của engine: có 12 Chi giờ, tách riêng Tý sớm (0) và Tý muộn (12).
Tên có dấu, emoji và ký tự `&`, `+`, `#` được mã hóa bởi `URLSearchParams`.

Bấm lập lá số mới cập nhật kết quả và URL; chỉnh form hoặc đảo A/B chỉ tạo bản
nháp cho đến khi lập lại. Nút chia sẻ luôn dùng **kết quả đang hiển thị**, tránh
gửi một cặp khác với thẻ kết quả. Mở link hoặc dùng nút Back/Forward sẽ khôi
phục đúng form và kết quả. Không lưu thêm lịch sử cặp đôi trong localStorage.
Người nhận link sẽ thấy thông tin sinh của cả hai được ghi trong link.

## Kiểm chứng

### Nội dung dễ đọc và chống lặp

`tuvi-couple-narrative.ts` sinh sáu chương đầu với bốn trường nội dung
`opening`, `compatible`, `frictions`, `reconciliation`. Mỗi điểm hợp/lệch pha có
tiêu đề, tình huống cụ thể và căn cứ riêng. Chương bảy chỉ hiển thị ba nguyên tắc
thực hành riêng cho hai người trong trường `rules`. Căn cứ sao, cung và công thức được đặt
trong phần mở rộng; không chèn thuật ngữ chấm điểm vào lời tư vấn chính.

`tuvi-couple-voices.ts` có câu viết riêng cho vai A/B, 14 chính tinh và năm ngữ
cảnh: Mệnh, Phu Thê, Tài Bạch, Điền Trạch, Tử Tức. Hai vai có cả cách diễn đạt
điểm thuận lẫn điều dễ va chạm; không chỉ thay tên trong một câu mẫu. Các nhóm
sao phụ và bốn Tứ Hóa cũng có hai giọng riêng. Việc thay giọng không đổi bảng
Tứ Hóa hoặc điểm số.

Tháng được gợi ý từ dữ liệu của `getFortuneDetails` cho cả hai người. Xếp hạng
khoảng dễ thu xếp dùng 70% mức thấp hơn giữa hai người và 30% trung bình, tránh
để tháng rất tốt của một người che lấp áp lực của người còn lại. Hai tháng cần
chậm lại chọn theo mức thấp hơn, không trùng hai tháng đã gợi ý; nếu không có
mức áp lực rõ thì nội dung nói rõ đây chỉ là lúc nên để lịch linh hoạt hơn.
Không suy ra sự kiện cưới hỏi, sinh con hoặc thành công đầu tư chắc chắn.

Kiểm thử so câu sau khi bỏ tên riêng để bắt cách lặp chỉ thay tên, kiểm tra
14 sao ở từng ngữ cảnh, và dùng cả cặp cùng ngày giờ sinh/cùng tên. Cặp mẫu
Minh Khôi – Ngọc Anh có sáu điểm 67, 60, 64, 64, 61, 69 ở cả 2026 và 2027.
Trung bình có trọng số là 63,49 nên vòng tròn và Chương 01 cùng hiện 63/100.
Nhịp vận năm lần lượt là 61/100 và 46/100.

```sh
npm test
npm run lint -- --max-warnings=0
npm run build
```

`tuvi-couple.test.tsx` kiểm tra cặp mẫu nam 15/08/1995 Tý sớm và nữ 16/11/2007
Thìn, tám vị trí Tứ Hóa cụ thể, bảng đủ 10 Can so với engine cá nhân, mốc năm âm
trước Tết, quy tắc Can/Chi, đối xứng khi đảo A/B, bất biến theo tên, thay đổi năm,
URL/tháng nhuận/dữ liệu sai và cấu trúc đủ sáu cặp cung, sáu chỉ số, bảy chương.
