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

Điểm mỗi tầng nằm trong 0–100. Điểm tổng là trung bình theo trọng số, làm tròn
và chặn trong 48–95; không cộng điểm theo tên hay lấy số ngẫu nhiên.

| Tầng | Trọng số | Căn cứ |
| --- | ---: | --- |
| Tiên Thiên | 20% | Nạp Âm, Cục, Thiên Can, Địa Chi năm sinh âm lịch |
| Cung vị | 20% | Hai Mệnh, hai chiều Mệnh–Phu Thê, hai Thân, hai Phúc Đức |
| Chính tinh và gu bạn đời | 25% | Nhóm khí chất, độ sáng, hình mẫu Phu Thê, sao hỗ trợ/áp lực trực thủ |
| Tứ Hóa chéo | 20% | Bốn sao từ Can A tìm ở B và ngược lại, đủ tám tương tác |
| Gia đạo và năm xem | 15% | Tài Bạch, Điền Trạch, Tử Tức, Phúc Đức, nhịp năm của cả hai |

Nạp Âm tương sinh được xét có hướng nhưng điểm đối chiếu không thiên vị A/B.
Lục hợp và Nhị hợp là hai tên của cùng sáu cặp Chi, không cộng hai lần. Nếu một
cặp có cả hợp và hình/xung, giữ các nhãn làm căn cứ nhưng lấy mức thận trọng cho
điểm quan hệ Chi, không cộng nhiều hình phạt cho cùng một cặp. Tự hình được ghi
rõ là một quy ước truyền thống, không dùng để kết luận tính cách hay số phận.

Vô Chính Diệu dùng chính tinh cung xung chiếu và luôn ghi rõ việc mượn sao.
Mức khớp trực tiếp giảm một nửa khi một trong hai bộ sao là bộ mượn. Độ sáng,
cát tinh, sát tinh và Tuần/Triệt điều chỉnh nền cung, không chuyển sao lưu vào
đánh giá tính cách gốc.

Tứ Hóa chéo dùng **Can năm sinh** người phát, không phải Can của từng cung.
Bảng theo đúng convention hiện có của engine (Canh: Dương–Vũ–Âm–Đồng), có
Văn Xương, Văn Khúc, Tả Phù, Hữu Bật. Vị trí nhận luôn lấy từ **sao gốc** trên
lá số người nhận, không nhầm với sao `L.` hoặc với cung có Hóa cùng loại sẵn có.
Không sửa Tứ Hóa bản mệnh của một trong hai lá số khi tính phép đối chiếu.

Các dấu hiệu năm được xác định trên trục Mệnh–Phu Thê–Tử Tức và Tam Phương
Tứ Chính. Sao lưu trực thủ có trọng số đầy đủ, hội chiếu tính nửa; một sao tại
một cung chỉ ghi một lần, ưu tiên trực thủ. Hồng Loan/Thiên Hỷ/Đào Hoa gốc
được hiển thị như nền, không giả thành sao lưu của năm xem. Đại vận hiện tại
và Tiểu Hạn bổ sung bối cảnh; đổi năm chỉ ảnh hưởng tầng năm và các chỉ số liên quan.

Sáu chỉ số /10 có căn cứ riêng và được mô tả qua thuộc tính tiếp cận của từng
thanh điểm. Không suy ra số con, giới tính con hoặc khả năng sinh sản từ Tử Tức.
Các nhãn điểm tổng: 82–95 Rất hòa hợp; 70–81 Khá hòa hợp; 58–69 Bù trừ & Cần
thấu hiểu; 48–57 Nhiều thử thách cần nỗ lực.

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

`tuvi-couple-narrative.ts` sinh bảy chương với cùng bốn trường nội dung:
`opening`, `compatible`, `frictions`, `reconciliation`. Mỗi điểm hợp/lệch pha có
tiêu đề, tình huống cụ thể và căn cứ riêng. Chương bảy dùng ba điểm hợp để trình
bày ba nguyên tắc thực hành cho cặp đôi. Căn cứ sao, cung và công thức được đặt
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
Minh Khôi – Ngọc Anh năm 2026 vẫn giữ điểm tổng 65 như trước khi viết lại.

```sh
npm test
npm run lint -- --max-warnings=0
npm run build
```

`tuvi-couple.test.tsx` kiểm tra cặp mẫu nam 15/08/1995 Tý sớm và nữ 16/11/2007
Thìn, tám vị trí Tứ Hóa cụ thể, bảng đủ 10 Can so với engine cá nhân, mốc năm âm
trước Tết, quy tắc Can/Chi, đối xứng khi đảo A/B, bất biến theo tên, thay đổi năm,
URL/tháng nhuận/dữ liệu sai và cấu trúc đủ sáu cặp cung, sáu chỉ số, bảy chương.
