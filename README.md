# Huyền Cơ Tử Vi

Ứng dụng lập lá số và luận giải bằng TypeScript, chạy hoàn toàn trong trình duyệt.
Không cần API key hay dịch vụ luận giải bên ngoài. Lịch sử lá số được lưu trên
trình duyệt của người dùng.

Khi truy cập trực tiếp, cả bốn trang mở biểu mẫu trống. Chỉ lập kết quả sau khi
nhập thông tin, chọn lá số đã lưu hoặc mở liên kết có đủ dữ liệu sinh hợp lệ.
Liên kết chia sẻ chứa thông tin sinh. Dữ liệu phục vụ kiểm thử nằm ngoài mã
chạy trên trình duyệt.

## Phát triển

```bash
npm ci
npm run dev
```

Mở http://localhost:3000 để sử dụng.

## Build và triển khai static

```bash
npm run build
```

Bản build được xuất vào `out/`. Đưa toàn bộ nội dung thư mục này lên hosting
static như GitHub Pages, Cloudflare Pages hoặc bất kỳ máy chủ phục vụ HTML/CSS/JS.
Không cần chạy máy chủ Next.js; `next start` không dùng cho static export.
Có thể kiểm tra bản build tại máy bằng một static server, ví dụ nếu có Python 3:

```bash
python3 -m http.server 3000 --directory out
```

Các font được `next/font` tải khi build và đóng gói cùng website. Khi sử dụng,
font, dữ liệu sao và mã luận giải đều được tải từ chính hosting của website.

## Lá số cặp đôi

Truy cập `/cap-doi/` để đối chiếu Tình Duyên & Hôn Nhân: hai lá số Việt Nam,
5 tầng phân tích, Tứ Hóa chéo hai chiều, 6 chỉ số và 7 chương luận giải miễn phí.
Form hỗ trợ cả âm/dương lịch, tháng nhuận, đảo A/B và năm xem chung. Có thể
chia sẻ kết quả qua URL hoặc tải thẻ tổng quan PNG. Hai tab lá số giữ cả xuất
PNG/PDF và nền tối/giấy cổ sáng. Xem quy tắc và cách kiểm chứng tại
[docs/couple.md](docs/couple.md).

## Bát Tự

Truy cập `/bat-tu/` để lập Tứ Trụ theo giờ Việt Nam và Tiết Khí. Có giờ phút
chính xác, Nhật Chủ, Thập Thần, Ngũ Hành, chín Đại Vận chọn được, Lưu Niên,
mười hai tháng Tiết Khí và sáu mục luận giải. Dùng chung hồ sơ, lịch sử,
liên kết chia sẻ và nền sáng/tối của website. Tải PNG gồm bảng Tứ Trụ và Ngũ Hành.
Các quy ước thiên văn, giới hạn của phép phù ức và ca hồi quy được ghi tại
[docs/bat-tu.md](docs/bat-tu.md).

## Kiểm chứng lá số Tử Vi

Chạy `npm test`, `npm run lint -- --max-warnings=0` và `npm run build`.
Các test bao gồm mẫu nam 15/08/1995, giờ Tý sớm, năm xem 2026, 60 Can Chi,
bốn tổ hợp chiều Đại Vận, Tiểu Hạn, Nguyệt Hạn, giữ đầy đủ sao và render lưới.

Quy ước tính toán trong `src/lib/tuviRules.ts` và `src/lib/tuviEngine.ts` dùng năm
âm lịch đổi tại Tết, tuổi mụ bằng năm xem trừ năm sinh âm lịch cộng một. Trụ tháng
lấy tháng âm lịch, khởi Can tháng Dần theo Ngũ Hổ Độn. Giờ Tý muộn (23–24h)
tính sang ngày mới theo `dayDivide: forward` của iztro. Chuyển đổi ngày dùng
`lunar-lite`, tháng nhuận dùng `fixLeap: true` của iztro (nửa đầu giữ tháng,
nửa sau an cung theo tháng kế tiếp).

Tiểu Hạn khởi tuổi một tại Thìn cho Dần–Ngọ–Tuất, Tuất cho Thân–Tý–Thìn,
Mùi cho Tỵ–Dậu–Sửu, Sửu cho Hợi–Mão–Mùi. Nam thuận, nữ nghịch. Từ cung
Tiểu Hạn năm xem, đếm nghịch đến tháng sinh rồi thuận đến giờ sinh để an
tháng Giêng, sau đó an các tháng còn lại thuận theo địa chi. Chi ở chân cung
là chi của năm ứng với Tiểu Hạn tại cung đó.

Các vòng Bác Sỹ và Thái Tuế nằm trong hai cột phụ tinh. Vòng Tướng Tinh
(`jiangqian12`) được loại khỏi dữ liệu hiển thị gốc và lưu. Hoa Cái, Kiếp Sát
và Đào Hoa được an theo tam hợp năm sinh; mỗi sao chỉ xuất hiện một lần.
Thiên Vu, Âm Sát và Niên Giải được lọc khỏi sao gốc và sao lưu. Vòng Tràng
Sinh nằm riêng ở chân cung. Tên trùng trong cùng cung được hiển thị một lần,
Tuần/Triệt được tính theo Can Chi và hiển thị trên ranh giới hai cung. Sao lưu
có tiền tố `L.` và cập nhật theo năm xem. Điểm và cách cục bản mệnh chỉ dùng
sao gốc. Số sao mỗi cung phụ thuộc ngày, giờ và năm xem.

Cân lượng lưu bằng số nguyên chỉ (10 chỉ bằng một lượng) trong
`src/data/tuvi/can-luong.json`. Bảng tháng theo quy ước người dùng xác nhận
với lyso.vn và tracuutuvi.com, trong đó tháng 10 âm là 18 chỉ. Tháng nhuận
lấy trọng lượng tháng âm đang mang tên. Mẫu nữ 16/11/2007, giờ Thìn,
âm lịch 07/10 Đinh Hợi có 16 + 18 + 8 + 9 = 51 chỉ, tức 5 lượng 1 chỉ.

## Vận hạn

Mục 14 có 12 Đại vận để chọn, 9 sao lưu, 4 Lưu Tứ Hóa và 12 tháng âm lịch.
Bảng tháng dùng cung `monthlyFortune` đã an theo Tiểu Hạn; tháng nhuận dùng cùng
cung với tháng mang tên đó. Mức thuận lợi là chỉ số tham khảo nội bộ từ điểm cung
bản mệnh, ảnh hưởng sao lưu và nền Đại vận hiện hành, không phải xác suất sự kiện.
Chọn xem Đại vận khác không đổi năm xem hoặc sao lưu của năm đang xem.

## Bạn đời & Vận duyên

Menu chính có ba mục Lá số cá nhân, Bạn đời & Vận duyên (`/ban-doi/`) và
Lá số cặp đôi. Thông tin sinh đã lập thành công được dùng chung giữa trang
cá nhân và trang bạn đời. Có thể mở từ CTA cuối thẻ Phu Thê, sửa thông tin
hoặc năm xem ngay trong trang hồ sơ, rồi quay về cá nhân với dữ liệu đó.
[Quy tắc và kiểm chứng tính năng](docs/spouse.md).
