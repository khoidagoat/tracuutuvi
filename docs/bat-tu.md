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

### Cách chọn Dụng Thần

`bat-tu-combinations.ts` xét hợp hóa. `bat-tu-dung-than.ts` chọn Dụng, Hỷ, Kỵ và lưu căn cứ tại `balance.selection`. `bat-tu-useful-reading.ts` diễn giải các điều kiện trong mục 02. Bảng Ngũ Hành và ảnh PNG cho biết phương pháp được ưu tiên. Đại Vận, Lưu Niên và Lưu Nguyệt dùng cùng bộ Dụng, Hỷ, Kỵ của ngày sinh. Đổi năm hoặc chọn vận không làm thay đổi bộ này.

Đây là một quy ước luận tham khảo, có ngưỡng định lượng riêng của ứng dụng. Các trường phái có thể xử lý khác nhau, nhất là khi xét tháng giao mùa, gốc yếu, tranh hợp và giả tòng. Lựa chọn theo thứ tự Hóa khí của Can ngày → Tòng cách → Điều hậu cấp thiết → Phù ức. Vẫn xét và trình bày từng căn cứ dù một hướng khác đã được ưu tiên.

#### Hợp hóa

- Giáp Kỷ hóa Thổ, Ất Canh hóa Kim, Bính Tân hóa Thủy, Đinh Nhâm hóa Mộc, Mậu Quý hóa Hỏa. Lục Hợp dùng Tý Sửu và Ngọ Mùi hóa Thổ, Dần Hợi hóa Mộc, Mão Tuất hóa Hỏa, Thìn Dậu hóa Kim, Tỵ Thân hóa Thủy.
- Tam Hợp và Tam Hội phải đủ bộ, lấy hành của Chi chính giữa. Bán Hợp không đổi trọng lượng. Cặp hai trụ phải liền kề, không tranh hợp hay bị xung trực tiếp. Bộ ba được ưu tiên so với cặp Chi chồng lấn. Tranh cùng loại hoặc hai bộ ba chồng lấn thì giữ nguyên. Can và Chi xét riêng.
- Hành hóa phải nắm lệnh tháng, hoặc được lệnh tháng sinh và có ít nhất hai gốc bản khí cùng Can lộ độc lập. Cần bản khí và Can lộ ngoài cặp Can, riêng hợp Can được phép có hai gốc bản khí thay cho Can lộ. Hành khắc có cả Can lộ và gốc bản khí riêng sẽ cản hóa.
- Khi đủ điều kiện, chuyển đúng phần trọng lượng đã tính theo mùa của Can hoặc Chi liên quan sang hành hóa một lần. Tổng lực không tăng. Biểu đồ, Thập Thần, gốc, Tàng Can, Nhật Chủ và vượng nhược ban đầu giữ nguyên. Tỷ lệ sinh trợ sau hóa dùng riêng cho việc chọn Dụng và được ghi rõ khi khác biểu đồ.
- Nếu hợp liên quan Can ngày, Nhật Chủ phải vô căn, hành hóa trực tiếp nắm lệnh tháng và chiếm ít nhất 55% tổng lực sau khi thử hóa. Nếu thiếu một điều kiện, trả lại lực gốc của cặp Can trước khi xét các hướng khác. Hóa khí dùng hành hóa, hỷ hành sinh nó, kỵ hành khắc nó.

#### Tòng cách

- Tòng Nhi, Tòng Tài và Tòng Quan Sát cần lực nâng đỡ gốc tối đa 13%, không có gốc Nhật Chủ, không có bản khí hoặc Can khác đồng hành hay sinh trợ. Hành trội phải nắm lệnh tháng, lộ Can, có ít nhất hai gốc bản khí và đạt 55% cả trước và sau khi xét hợp hóa. Thực Thương và Quan Sát cùng hiện rõ sẽ cản Tòng Nhi hoặc Tòng Quan Sát. Dùng hành trội, hỷ Tài với Tòng Nhi, hỷ Thực Thương với Tòng Tài và hỷ Tài với Tòng Quan Sát.
- Tòng Vượng hoặc Tòng Cường cần lực nâng đỡ từ 90% cả trước và sau khi xét hợp hóa, có gốc ở ít nhất hai trụ và mọi bản khí, Can lộ đều thuộc Tỷ Kiếp hoặc Ấn. Nếu Ấn mạnh hơn Tỷ Kiếp thì xét Tòng Cường. Hai trường hợp đều dùng hành Nhật Chủ và hỷ Ấn.
- Chưa tách riêng giả tòng, tòng thế hỗn tạp hoặc chuyên vượng theo từng hành.

#### Điều hậu và phù ức

Xét theo Chi tháng Tiết Khí. Từ Hợi đến Thìn xét nhu cầu Hỏa, từ Tỵ đến Tuất xét nhu cầu Thủy. Độ lạnh ẩm lấy tỷ lệ Thủy, độ nóng khô lấy tỷ lệ Hỏa. Cộng nửa tỷ lệ Thổ trong các tháng đất ẩm Sửu, Thìn hoặc đất khô Mùi, Tuất tương ứng. Mốc xét từ Tý đến Hợi lần lượt là 30, 30, 36, 45, 38, 30, 30, 30, 38, 42, 38, 30 điểm phần trăm.

Khi đạt mốc và hành điều hòa dưới 8%, ưu tiên điều hậu, hỷ hành sinh Dụng. Nếu đạt ít nhất 60% mốc và hành điều hòa dưới 15%, chỉ cân nhắc bổ sung vào Hỷ khi không trùng Kỵ. Các phép so sánh dùng số chưa làm tròn. Đây là cách xét nóng lạnh, khô ẩm theo tháng và thế Ngũ Hành, chưa phải bảng điều hậu riêng từng Thiên Can theo từng ngày trong tiết.

Phù ức dùng Ấn và hỷ Tỷ khi Thân Nhược, dùng Thực Thương và hỷ Tài khi Thân Vượng. Trung Hòa ưu tiên hành ít hơn và hỷ hành sinh nó. Luôn loại trừ trùng lặp giữa Dụng, Hỷ và Kỵ. Xem các lá số đối chứng và trường hợp không đủ điều kiện trong `src/lib/bat-tu-dung-than.test.tsx`.

## Quan hệ và Đại Vận

Phát hiện Hợp/Xung Can, Lục Hợp/Xung/Hại/Phá Chi, Hình và Tự Hình. Tam Hợp/Tam Hội cần đủ ba Chi. Bán Hợp cần có Chi giữa của bộ Tam Hợp. Quan hệ lưu vận chỉ giữ tổ hợp có vị trí của trụ vận tham gia.

Dương Nam/Âm Nữ thuận, Âm Nam/Dương Nữ nghịch, xét theo Can Năm Bát Tự. Tiến hoặc lùi từ trụ Tháng, không lấy trụ Tháng làm Đại Vận đầu tiên. Có chín chu kỳ.

Khoảng cách tới Tiết lệnh tiếp theo hoặc trước đó chia ba ngày thành một tuổi. Tuổi lẻ đổi theo 12 tháng mỗi tuổi và 30 ngày mỗi tháng khi xác định ngày khởi vận. Vì vậy một ngày thực tương đương bốn tháng tuổi, hai giờ thực tương đương mười ngày tuổi. Ngày bắt đầu các vận sau cộng mười năm lịch. UI cho xem giai đoạn trước khởi vận và từng chu kỳ, kể cả ngoài năm xem. Chọn vận thay cột Đại Vận và mục luận thứ sáu, giữ nguyên mệnh cục.

Lưu Niên bắt đầu ở Lập Xuân năm xem. Mười hai Lưu Nguyệt chạy từ Lập Xuân đến trước Lập Xuân năm sau, nên tháng Sửu cuối thuộc tháng Một năm Dương lịch kế tiếp. Đọc cả trợ lực Ngũ Hành và quan hệ Hợp/Xung. Một tháng có thể vừa thuận vừa có sức ép.

## Lưu và chia sẻ

Trang mở biểu mẫu trống. Chỉ lập khi người dùng gửi biểu mẫu, chọn lịch sử hoặc mở URL có đủ thông tin hợp lệ. Mở liên kết không tự lưu vào lịch sử. Dùng chung hai khóa hiện có cho hồ sơ và lịch sử. Lưu thêm `exactTime` trong đối tượng hồ sơ, không thay cấu trúc bắt buộc của `BirthInput`. Các trang cũ tiếp tục chỉ đọc các trường đã biết. Cơ chế lịch sử chung vẫn gộp theo tên, ngày, khung giờ và năm xem như trước. Trong cùng khung giờ, lần lập mới lưu phút mới nhất.

URL có các tham số của lá số cá nhân và `hm=HH:MM` nếu nhập phút, `leap=1` nếu âm lịch nhuận. `hm` hợp lệ quyết định khung giờ tương ứng, kể cả khi tham số `hour` mâu thuẫn. Khi lập mới, thông tin sinh không tự ghi lên thanh địa chỉ. Chọn lịch sử trên trang Bát Tự lập ngay tại chỗ. Bị chặn storage vẫn lập và chia sẻ được. PNG xuất bảng Tứ Trụ và Ngũ Hành của kết quả đang xem, gồm cột vận đang chọn.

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
