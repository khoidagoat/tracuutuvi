# Rà soát thuật toán lập lá số

Mã lập lá số hiện nằm ở `src/lib/tuviEngine.ts`. Các quy tắc an sao Việt được
đặt trong `src/lib/tuvi-natal-rules.ts`. Không có file `tuvi-engine.ts` trong
cấu trúc dự án hiện tại.

Đợt rà soát dùng bảng quy ước trong yêu cầu làm chuẩn. Chưa đối chiếu trực tiếp
các lá số với kết quả đang chạy trên tracuutuvi.com.

## Các lỗi đã sửa

- Hỏa và Linh lấy hai chiều ngược nhau theo Âm/Dương và giới tính.
- Thiên Quý lấy Văn Khúc trừ ngày âm rồi cộng 2, đối xứng với Ân Quang.
- Giải Thần lấy vị trí Phượng Các theo Chi năm, thay vị trí theo tháng của thư viện.
- Phi Liêm chỉ lấy từ vòng Bác Sĩ. Trực Phù chỉ lấy từ vòng Thái Tuế Việt,
  loại các nguồn trùng trước khi dựng dữ liệu cung.
- Lưu Tứ Hóa giữ huy hiệu, nguồn sao trong tooltip và thuộc tính tra cứu.
  Không in tên sao gốc thành một hàng bổ sung dưới huy hiệu.
- Các sao tháng bổ sung, Đẩu Quân và Nguyệt Hạn dùng cùng tháng an sao đã
  hiệu chỉnh trong tháng nhuận, thay vì lẫn tháng lịch và tháng an sao.

## Kết quả các mốc cố định

| Ngày dương, giới tính và giờ | Hỏa | Linh | Thiên Quý | Giải Thần và Phượng Các | Phi Liêm | Trực Phù |
| --- | --- | --- | --- | --- | --- | --- |
| 16/11/2007, nữ, Thìn | Sửu | Ngọ | Mão | Hợi | Tý | Tuất |
| 06/07/1994, nam, Tuất | Hợi | Tỵ | Tý | Tý | Thân | Dậu |
| 15/08/1995, nam, Tý | Dậu | Tuất | Tuất | Hợi | Dậu | Tuất |
| 10/02/2000, nữ, Ngọ | Thân | Thìn | Ngọ | Ngọ | Dần | Mão |
| 05/04/2023, nữ, Thìn | Sửu | Ngọ | Mùi | Mùi | Ngọ | Dần |
| 10/04/2023, nữ, Thìn | Sửu | Ngọ | Dần | Mùi | Ngọ | Dần |

Ngày 05/04/2023 là 15/02 nhuận, dùng tháng 2 khi an sao. Ngày 10/04/2023
là 20/02 nhuận, dùng tháng 3. Ngày lịch gốc vẫn được giữ ở Thiên Bàn.
Giờ Tý muộn dùng `timeIndex = 12`, đại diện 23:00–23:59, được thư viện
chuyển sang ngày tiếp theo trước khi tính âm lịch và an sao. Không cộng ngày
thêm lần nữa trong bước hiệu chỉnh. Với tháng 12 nhuận sau ngày 15, tháng an
sao quay về 1, không tự đổi năm sinh âm lịch.

## Phạm vi kiểm thử

`tuvi-engine-audit.test.tsx` quét 200 lá số với hạt giống 20261212, phủ đủ
76 năm 1950–2025, 10 Can, 12 Chi, cả hai giới tính và bốn chiều Âm/Dương ×
Nam/Nữ. Có đủ 12 giờ địa chi và giờ Tý muộn, ngày đầu/giữa/cuối tháng, cùng
các ngày 15/16 của tháng nhuận thật năm 2023 và 2025. Ngày 30 chỉ dùng khi
tháng âm có 30 ngày.

Các kỳ vọng an sao được tính độc lập trong test, không gọi lại hàm an sao
để tạo kết quả mong đợi. Bộ kiểm thử kiểm tra cả vị trí 14 chính tinh, Mệnh,
Thân, Cục theo Nạp Âm cung Mệnh, đủ các sao cố định, các sao tháng/ngày/giờ,
Lộc Tồn–Kình–Đà, Khôi–Việt, Tuần–Triệt, ba vòng sao, Đại vận, Tiểu hạn và
Tứ Hóa gốc/lưu. Tứ Hóa gốc là thuộc tính trên sao nguồn, mỗi loại đúng một
lần. Bốn Lưu Hóa là bốn huy hiệu ở đúng cung chứa sao gốc.

Có thêm 1.440 tổ hợp Hỏa/Linh cho 60 Can Chi × hai giới × 12 giờ, các mốc
cố định trên và Tý muộn vượt ngày 15 nhuận, cuối tháng, giao thừa âm lịch.
Phần hiển thị được kiểm tra qua HTML component, bao gồm việc không lặp hàng
sao gốc dưới Lưu Hóa. Các kiểm thử giao diện lưới và xuất lá số sẵn có vẫn chạy.

```sh
npm test
npm run lint -- --max-warnings=0
npm run build
```

Vị trí sao sửa đúng có thể làm điểm luận giải thay đổi. Với mẫu Minh Khôi–Ngọc
Anh, nhịp năm 2026 đổi từ 61 thành 59 do vị trí Linh Tinh đã sửa. Công thức điểm
không được điều chỉnh để giữ kết quả cũ.
