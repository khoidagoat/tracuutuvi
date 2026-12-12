# Điểm cung và luận giải hiện tại

`calculatePalaceScore(palace, chart)` trong `src/lib/tuvi-interpreter.ts` là nguồn điểm bản mệnh duy nhất. `computeLifeAspects` và `interpretPalace` cũ gọi lại nguồn này để các nơi sử dụng cũ, thẻ luận giải, Radar và bản xuất giữ cùng điểm. Không dùng công thức trung bình các cung để tạo trục Radar.

| Trục Radar | Cung lấy điểm trực tiếp |
| --- | --- |
| Sự nghiệp | Quan Lộc |
| Tài lộc | Tài Bạch |
| Tình duyên | Phu Thê |
| Sức khỏe | Tật Ách |
| Quý nhân | Nô Bộc |

## Quy tắc điểm

Các hệ số nằm trong `src/data/tuvi/palace-score-rules.json`. Đây là thang đánh giá quy ước của ứng dụng, không phải xác suất xảy ra sự kiện.

- Nền chính tinh là trung bình độ sáng: Miếu 80, Vượng 76, Đắc 70, Bình 60, Hãm 46; chưa rõ trạng thái dùng 58. Nhãn Lợi/Bất được mapper hiện có quy về Đắc/Bình.
- Vô Chính Diệu có nền 54, cộng 65% chênh lệch giữa độ sáng trung bình của chính tinh đối cung và mốc 60. Nếu đối cung cũng không có chính tinh thì giữ nền 54. Không cộng lại độ sáng đối cung lần thứ hai.
- Tuần/Triệt trực thủ: mỗi yếu tố giảm 5 điểm khi chính tinh sáng; cộng 2 điểm điều tiết khi chính tinh yếu hoặc Vô Chính Diệu. Tối đa hai yếu tố, không đếm nhãn trùng.
- Phạm vi gồm cung đang xét (trọng số 1), đối cung (0,35) và hai cung tam hợp (mỗi cung 0,25). Độ sáng chính tinh hội chiếu góp thêm `(độ sáng − 60) × trọng số × 0,3`.
- Hóa Lộc +8, Quyền +5, Khoa +7, Kỵ −13, nhân trọng số vị trí. Một loại Hóa chỉ tính một lần tại mỗi cung, kể cả khi dữ liệu có thêm sao Hóa riêng.
- Phụ tinh dùng điểm cát/hung giới hạn từ −4 đến +4, nhân 1,6 và trọng số vị trí. Các sao Không/Kiếp, Kình/Đà, Hỏa/Linh, Đại/Tiểu Hao có hệ số riêng trong bảng. Không–Kiếp đồng cung có thêm sức ép −5 theo trọng số. Tổng trợ lực phụ tinh tối đa +18, tổng sức ép phụ tinh tối đa −24; Tứ Hóa vẫn được xét riêng.
- Chỉ dùng sao bản mệnh (`!isYearly`), làm tròn một lần rồi giới hạn **35–95**. Đổi năm xem thay bối cảnh và vận năm, giữ điểm bản mệnh.

`getPalaceScoreLevel` dùng các ngưỡng 80/65/50, hiển thị chung trên Radar, thẻ cung và bản xuất. Điểm tháng trong Mục 14 vẫn là điểm vận tháng riêng, dùng nền bản mệnh này rồi xét thêm sao lưu; không phải điểm thay thế cho Radar. Điểm tương hợp cặp đôi cũng là mô hình riêng.

## Nguyên nhân và bối cảnh

`nhan-qua-cung.json` ánh xạ sao → tình huống đời sống → cách ứng phó cho Tài Bạch, Quan Lộc, Phu Thê và Tật Ách. Bộ đối chiếu giữ cả tên sao, cung nguồn và quan hệ thực tế. Chỉ xét nhị hợp cho những quy tắc yêu cầu; không tự gán áp lực từ Phụ Mẫu/Huynh Đệ/Nô Bộc nếu cung đó không thuộc phạm vi liên hệ. Khi Tật Ách dưới 50, gợi ý dự phòng y tế được ghi rõ là bối cảnh từ điểm Tật Ách, không giả thành sao chiếu về Tài Bạch. Đây là gợi ý đối chiếu hành vi, không suy chẩn đoán bệnh từ sao.

Điểm thấp dưới 60 dùng phiên bản thuận lợi có điều kiện. Mỗi cung mở bằng nhận định tổng hợp đúng ngưỡng điểm; các sao sáng riêng lẻ không thay thế kết luận tổng thể.

`nhịp sống` dùng dữ liệu trong `nhip-song-hien-tai.json`: tuổi âm theo **năm xem**, đúng khoảng Đại vận đang hoạt động và chủ đề cung của Đại vận. Tổng quan và Mệnh/Quan/Tài/Phu có ngữ cảnh riêng theo tuổi. Không suy rằng người trẻ đã đi làm/kết hôn, không dùng đồng hồ hệ thống để chọn tuổi, không tạo Đại vận khi chưa có khoảng phù hợp. Thuật ngữ được giải nghĩa ngay trong đoạn qua `explainTuViTerms`.

## Kiểm chứng

`tuvi-palace-score.test.tsx` kiểm tra mẫu nữ 16/11/2007 dương lịch, giờ Thìn, năm 2026; đối chiếu cả dữ liệu, HTML Radar/thẻ cung và bản xuất. Các ca bổ sung kiểm tra ranh giới nhãn, độ sáng, Tứ Hóa, Tuần/Triệt, ảnh hưởng đúng phạm vi, sao lưu, giọng văn khi điểm thấp và việc đổi năm/Đại vận. Chạy `npm test`, `npm run lint -- --max-warnings=0`, `npm run build`.
