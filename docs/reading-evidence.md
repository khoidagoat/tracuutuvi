# Căn cứ từ lá số và chiều sâu luận giải

Bốn chức năng giữ cách lập lá số và thang điểm hiện hành. Phần mở rộng **Căn cứ từ lá số** nối từng quan sát có thật với cách hiểu trong đời sống. Có thể mở bằng chuột hoặc bàn phím và đọc trên cả hai chế độ nền.

## Cấu trúc

`reading-basis-types.ts` định nghĩa đoạn tổng hợp, quan sát, ý nghĩa, sắc thái và nguồn. `ReadingBasis.tsx` hiển thị phần mở rộng dùng chung. Các nguồn giữ tên sao, cung, quan hệ tại cung/đối diện/tam hợp, trụ hoặc năm tương ứng. Nguồn cặp đôi có cả bên A/B để phân biệt khi trùng tên.

- Cá nhân dùng `tuvi-reading-basis.ts`. Phần mở đầu đưa nét chính tinh và ảnh hưởng nổi bật vào ngay sau nhận định mức điểm. Phần tổng hợp xét đồng thời trợ lực, sức ép, độ sáng, Tuần/Triệt và Vô Chính Diệu. Cung không có chính tinh dùng đúng cung đối diện làm nguồn tham khảo. Sao lưu được loại khỏi phần bản mệnh.
- Bạn đời dùng căn cứ riêng theo từng thẻ. Ngoại hình chú trọng sắc thái biểu lộ. Cách yêu so nhu cầu của Mệnh với Phu Thê. Tài chính phân biệt khả năng gây dựng với khả năng giữ nguồn lực. Gặp gỡ xét dấu hiệu dịch chuyển và kết nối. Tên không tạo ra tính cách và đổi tên không làm thay đổi kết luận của các thẻ.
- Cặp đôi dùng `tuvi-couple-reading-basis.ts`. Mỗi chương lấy đúng các cung liên quan của hai người. Chương Cách yêu dùng nguồn Phu Thê cho hình mẫu yêu, đồng thời giữ căn cứ Mệnh riêng. Hộp căn cứ giữ cả trợ lực, sức ép và Tuần/Triệt. Phi Hóa chéo ghi rõ Can của người gửi, sao nguồn và cung nhận của người kia, tách khỏi Hóa bản mệnh.
- Bát Tự dùng `bat-tu-reading-basis.ts`. Cùng Nhật Chủ được đọc khác theo Lệnh tháng, gốc khí, Thập Thần lộ/ẩn và Hợp/Xung có thật. Năm xem và Đại Vận đang chọn cập nhật căn cứ mục vận trình, giữ nguyên năm mục bản mệnh.
- Vận duyên từng năm dùng `tuvi-love-reading-basis.ts`. Các tín hiệu thuận và sức ép được đọc cùng nhau. Ở tuổi dưới 18, phần diễn giải bổ sung ưu tiên tình bạn, cảm xúc, học tập và an toàn.

## Phạm vi và giới hạn

Không dùng tên hoặc lựa chọn ngẫu nhiên để đổi giọng văn. Những hồ sơ thực sự có cùng tín hiệu vẫn có thể dùng chung một số câu. Sự khác biệt có ý nghĩa đến từ tổ hợp và vị trí của các yếu tố được luận, không phải cam kết mỗi lá số tạo ra văn bản hoàn toàn độc nhất.

Các gợi ý về diện mạo, nghề nghiệp, quan hệ hoặc sức khỏe mô tả khuynh hướng. Không tự thêm sao không có trong lá số, suy diễn một kịch bản đời sống cụ thể hoặc xem sao hội chiếu là sao trực thủ. Từ điển và phép xác định Dụng Thần hiện hành không thay đổi trong đợt này.

## Kiểm chứng

Bộ `tuvi-reading-basis.test.tsx` có 14 test mới, nâng tổng số test lên 122. Các ca khóa các trường hợp đổi Kỵ/Tuần khi cùng chính tinh, nguồn mượn của Vô Chính Diệu, sao lưu không làm đổi bản mệnh, căn cứ theo đúng năm xem và chu kỳ chọn, hai người trùng tên, đủ cả trợ lực lẫn sức ép, không nhầm cung đối của Mệnh với cung đối của Phu Thê, tránh lặp đoạn giữa các thẻ, nói đúng chủ thể bạn đời, phân biệt sức ép Đà La với Hỏa/Linh và cách diễn đạt cho tuổi nhỏ.

Đối chiếu tập cố định gồm 80 hồ sơ với ngày/giờ trải đều với bản trước thay đổi. Điểm 12 cung, radar, tín hiệu duyên, Tứ Trụ, Ngũ Hành, Đại Vận và nhãn chân dung giữ nguyên. Script 105 cặp ở hai năm vẫn giữ phân phối min 47, median 68, p90 79, max 90, 10/100 cặp ngẫu nhiên đạt từ 80.

Chạy `npm test`, `npm run lint -- --max-warnings=0`, `npm run build` và `npx tsx scripts/check-couple-scores.ts`. Kiểm tra giao diện trên bốn route ở 320/390/768/1440px, nền sáng và tối, thao tác đóng/mở căn cứ bằng bàn phím, đổi Đại Vận và hai người trùng tên.
