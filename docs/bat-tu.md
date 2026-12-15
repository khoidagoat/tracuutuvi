# Bát Tự · Tứ Trụ

Trang `/bat-tu/` xuất thành `out/bat-tu/index.html`. Engine chạy trên trình duyệt, không có API, Server Action hay dịch vụ bên ngoài. Các thư viện được đóng gói khi build.

## Cấu trúc

- `src/lib/bat-tu-types.ts` định nghĩa đầu vào, trụ, Tiết Khí, vận và báo cáo.
- `src/lib/bat-tu-input.ts` kiểm tra dữ liệu, lịch sử và URL, không tải engine thiên văn vào header.
- `src/lib/bat-tu-rules.ts` chứa Can Chi, Tàng Can, Thập Thần, Trường Sinh, Không Vong và tổ hợp.
- `src/lib/bat-tu-engine.ts` tính thiên văn, bốn trụ, Ngũ Hành và vận.
- `src/lib/bat-tu-interpreter.ts` cùng `src/data/battu/*.json` sinh sáu mục luận giải.
- `src/components/battu/` trình bày biểu mẫu, bảng, biểu đồ, vận và luận giải.

Không gọi `tuviEngine.ts`, không sửa điểm hoặc từ điển của ba chức năng cũ. Dùng lại các kiểu và cơ chế lưu hồ sơ, theme, header, footer, xuất PNG. Header của cả bốn trang dùng lưới hai cột dưới 768px.

## Thời gian và Tiết Khí

Tất cả đầu vào là giờ dân sự Việt Nam UTC+7, kể cả năm lịch sử. Không áp dụng giờ Mặt Trời thực hoặc kinh độ nơi sinh. Người biết giờ phút nên nhập chính xác, nhất là khi sinh sát giao tiết. Khi chỉ có khung giờ, dùng Tý sớm 00:30, Sửu 02:00 đến Hợi 22:00, Tý muộn 23:30.

Lịch âm và tháng nhuận chuyển bằng `lunar-lite` sau khi kiểm tra vòng chuyển đổi. Giữ ngày dân sự gốc để tính thời điểm giao tiết. Quy ước tháng nhuận nửa đầu/nửa sau của Tử Vi không áp dụng cho Bát Tự.

`astronomy-engine` 2.1.19 cung cấp kinh độ Mặt Trời biểu kiến địa tâm theo hoàng đạo của ngày, có tuế sai, chương động và quang sai. Newton–Raphson dùng đạo hàm sai phân đối xứng một giờ, hội tụ dưới một mili giây. Tính 24 mốc 15 độ trong năm. Chỉ 12 Tiết lệnh có Địa Chi mới đổi trụ Tháng.

UT đổi sang TT bằng mô hình Delta T của ShouXing trong `lunar-typescript`, cùng mô hình thời gian với thư viện lịch hiện có. Truyền `AstroTime.FromTerrestrialTime` vào phép tính Mặt Trời. Không sửa cấu hình Delta T toàn cục của Astronomy Engine. Việc lựa chọn mô hình Delta T đặc biệt quan trọng với các năm tương lai.

Test đối chiếu toàn bộ 4.776 mốc 1901–2099 với lịch Tiết Khí ShouXing. Hai bên tính tọa độ Mặt Trời riêng và dùng chung mô hình Delta T. Sai lệch lớn nhất ghi nhận khoảng 55,73 giây. Đây là kiểm chứng đối với lịch tham chiếu, không phải cam kết biết chính xác chuyển động quay Trái Đất ở tương lai. Ví dụ Lập Xuân 2026 rơi vào khoảng 03:02 sáng ngày 04/02 theo UTC+7.

## Bốn trụ

- Năm đổi ở thời điểm Lập Xuân, không theo Tết âm lịch.
- Tháng đổi ở 12 Tiết lệnh, Can dùng Ngũ Hổ Độn từ Can Năm đã hiệu chỉnh.
- Ngày dùng `(JDN + 49) mod 60`, JDN của ngày dân sự. Chỉ khi giờ thực là 23 thì cộng một ngày cho trụ Ngày. Không đổi thời điểm sinh dùng cho trụ Năm, Tháng hay Khởi Vận.
- Giờ dùng `floor((hour + 1) / 2) mod 12`, Can giờ theo Ngũ Thử Độn từ Can Ngày đã hiệu chỉnh.
- Thập Thần xét quan hệ sinh khắc và âm dương với Nhật Chủ. Nhật Chủ không tự đóng góp vào phân bố Thập Thần, nhưng vẫn đóng góp vào Ngũ Hành.
- Trường Sinh dùng chiều thuận cho Can dương, nghịch cho Can âm. Mậu theo Bính, Kỷ theo Đinh.
- Nạp Âm dùng từ điển có sẵn. Tuần Không tính riêng từ tuần của Ngày và tuần của Năm.

## Ngũ Hành, vượng nhược và Dụng Thần

Mỗi Can lộ có trọng lượng 1, mỗi Chi có tổng trọng lượng 1 qua Tàng Can. Chi ba Can dùng 60/30/10, hai Can 70/30, một Can 100. Lệnh tháng lấy hành bản khí, nhân hệ số lần lượt 1,6 / 1,3 / 0,65 / 0,5 / 0,85 theo vòng Mộc → Hỏa → Thổ → Kim → Thủy, bắt đầu tại hành mùa sinh.

Tỷ lệ hiển thị đến một chữ số thập phân. Phân bổ phần dư theo phương pháp phần dư lớn nhất để tổng 1.000 phần mười luôn đúng 100%. Các phép kiểm tra dùng đơn vị phần mười, tránh sai số biểu diễn số thực JavaScript.

Lực nâng đỡ là tổng hành Nhật Chủ và hành sinh Nhật Chủ so với tổng lực. Từ 55% là Thân Vượng, đến 40% là Thân Nhược, giữa hai mức là Trung Hòa. Giữ thêm số trụ có gốc và số Can nâng đỡ để diễn giải Đắc Địa, Đắc Thế. Đây là thang quy ước minh bạch, không phải tỷ lệ dự báo sự kiện.

Thân Nhược ưu tiên Ấn làm Dụng, Tỷ làm Hỷ. Thân Vượng ưu tiên Thực Thương làm Dụng, Tài làm Hỷ. Trung Hòa ưu tiên hành thiếu hơn. Kỵ chọn từ nhóm dễ làm lệch cân bằng, loại trừ trùng Dụng/Hỷ. Các kết quả này là gợi ý theo phép phù ức thông thường. Chưa có bộ phán định riêng cho tòng cách, hóa khí cách, điều hậu chuyên biệt hoặc việc Hợp thực sự hóa hành. Không tự biến một tổ hợp Hợp thành hành mới. Lời luận chỉ nêu trọng tâm Lệnh tháng và sắc thái Thập Thần, tránh khẳng định một cách cục đặc biệt khi chưa đủ điều kiện.

## Quan hệ và Đại Vận

Phát hiện Hợp/Xung Can, Lục Hợp/Xung/Hại/Phá Chi, Hình và Tự Hình. Tam Hợp/Tam Hội cần đủ ba Chi. Bán Hợp cần có Chi giữa của bộ Tam Hợp. Quan hệ lưu vận chỉ giữ tổ hợp có vị trí của trụ vận tham gia.

Dương Nam/Âm Nữ thuận, Âm Nam/Dương Nữ nghịch, xét theo Can Năm Bát Tự. Tiến hoặc lùi từ trụ Tháng, không lấy trụ Tháng làm Đại Vận đầu tiên. Có chín chu kỳ.

Khoảng cách tới Tiết lệnh tiếp theo hoặc trước đó chia ba ngày thành một tuổi. Tuổi lẻ đổi theo 12 tháng mỗi tuổi và 30 ngày mỗi tháng khi xác định ngày khởi vận. Vì vậy một ngày thực tương đương bốn tháng tuổi, hai giờ thực tương đương mười ngày tuổi. Ngày bắt đầu các vận sau cộng mười năm lịch. UI cho xem giai đoạn trước khởi vận và từng chu kỳ, kể cả ngoài năm xem. Chọn vận thay cột Đại Vận và mục luận thứ sáu, giữ nguyên mệnh cục.

Lưu Niên bắt đầu ở Lập Xuân năm xem. Mười hai Lưu Nguyệt chạy từ Lập Xuân đến trước Lập Xuân năm sau, nên tháng Sửu cuối thuộc tháng Một năm Dương lịch kế tiếp. Đọc cả trợ lực Ngũ Hành và quan hệ Hợp/Xung. Một tháng có thể vừa thuận vừa có sức ép.

## Lưu và chia sẻ

Ưu tiên URL hợp lệ, hồ sơ hiện tại, lịch sử hợp lệ gần nhất, rồi mẫu dựng sẵn. Dùng chung hai khóa hiện có cho hồ sơ và lịch sử. Lưu thêm `exactTime` trong đối tượng hồ sơ, không thay cấu trúc bắt buộc của `BirthInput`. Các trang cũ tiếp tục chỉ đọc các trường đã biết. Cơ chế lịch sử chung vẫn gộp theo tên, ngày, khung giờ và năm xem như trước. Trong cùng khung giờ, lần lập mới lưu phút mới nhất.

URL có các tham số của lá số cá nhân và `hm=HH:MM` nếu nhập phút, `leap=1` nếu âm lịch nhuận. `hm` hợp lệ quyết định khung giờ tương ứng, kể cả khi tham số `hour` mâu thuẫn. Đổi bản nháp trong form không thay kết quả hay URL trước khi bấm lập lại. Chọn lịch sử trên trang Bát Tự lập ngay tại chỗ. Bị chặn storage vẫn lập và chia sẻ được. PNG xuất bảng Tứ Trụ và Ngũ Hành của kết quả đang xem, gồm cột vận đang chọn.

## Hồi quy và kiểm chứng

| Ngày giờ Dương lịch UTC+7 | Năm | Tháng | Ngày | Giờ |
| --- | --- | --- | --- | --- |
| Nữ 16/11/2007 08:45 | Đinh Hợi | Tân Hợi | Giáp Dần | Mậu Thìn |
| Nam 15/08/1995 00:30 | Ất Hợi | Giáp Thân | Mậu Dần | Nhâm Tý |
| Nam 06/07/1994 20:00 | Giáp Tuất | Canh Ngọ | Quý Tỵ | Nhâm Tuất |
| 03/02/2000 10:00 | Kỷ Mão | Đinh Sửu | Tân Mão | Quý Tỵ |
| 16/11/2007 23:30 | Đinh Hợi | Tân Hợi | Ất Mão | Bính Tý |

`npm test` chạy các ca trên, 100 lá số, chuyển lịch hai chiều, tháng nhuận, trước/sau giao Tiết, Tý muộn qua năm và tháng, mười Thập Thần, tổ hợp cần đủ Chi, khởi vận bốn tổ hợp giới tính, trạng thái lưu và chọn vận. `tuvi-copy.test.tsx` quét cả dữ liệu, mã giao diện và báo cáo Bát Tự đã render.

Chạy thêm ESLint với không cảnh báo, build static và script phân phối điểm cặp đôi. Đối chiếu các kết quả cặp đôi với snapshot 218d329 trước khi đẩy. Không sửa kỳ vọng của test cũ để né lỗi.
