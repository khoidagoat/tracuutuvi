This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Kiểm chứng lá số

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

## Vận hạn và trợ lý AI

Mục 14 có 12 Đại vận để chọn, 9 sao lưu, 4 Lưu Tứ Hóa và 12 tháng âm lịch.
Bảng tháng dùng cung `monthlyFortune` đã an theo Tiểu Hạn; tháng nhuận dùng cùng
cung với tháng mang tên đó. Mức thuận lợi là chỉ số tham khảo nội bộ từ điểm cung
bản mệnh, ảnh hưởng sao lưu và nền Đại vận hiện hành, không phải xác suất sự kiện.
Chọn xem Đại vận khác không đổi năm xem hoặc sao lưu của năm đang xem.

Toàn bộ 14 mục hoạt động miễn phí mà không cần API. Để bật phân tích và chat AI,
đặt biến **phía máy chủ** trong `.env.local` hoặc cấu hình hosting, rồi khởi động
lại ứng dụng (không dùng tiền tố `NEXT_PUBLIC_`, không commit khóa):

```dotenv
GEMINI_API_KEY=your_server_side_key
GEMINI_MODEL=gemini-2.5-flash
```

Không cấu hình khóa, quota hết, mạng lỗi hoặc dịch vụ bận đều trả thông báo thân
thiện; không giả vờ đó là kết quả AI. Có thể dùng quota miễn phí của nhà cung cấp
nếu tài khoản được cấp; ứng dụng không thu phí hoặc bán nội dung. Chi phí API
thực tế phụ thuộc tài khoản Google của đơn vị vận hành.

Client lưu **chỉ câu trả lời hoàn tất** trong localStorage theo phiên bản + hash
của dữ liệu sinh (bao gồm năm xem) + mục, và Đại vận đang chọn nếu có. Cache tối
đa 80 kết quả, hạn 7 ngày; nếu storage bị chặn thì dùng bộ nhớ của phiên truy cập.
Chat giữ tối đa 12 tin nhắn trên thiết bị, gửi tối đa 6 tin gần nhất của các cặp
hỏi đáp thành công và hỗ trợ xóa lịch sử tại giao diện. Đổi lá số sẽ tách lịch sử.
Thông báo thiếu khóa và câu trả lời bị ngắt không được cache như kết quả thành công.

Máy chủ xác thực dữ liệu sinh, **tính lại lá số**, gửi JSON gọn đủ Thiên Bàn,
Tứ Trụ và 12 cung cho AI, kèm nguyên tắc rút từ đủ 5 tài liệu trong `tuvi-knowledge/`.
Không gửi màu sắc, từ khóa UI hoặc toàn bộ tài liệu lặp lại. Cấu hình hiện tại tắt
thinking, giới hạn output 1.600 token/phân tích hoặc 900 token/chat; nhiệt độ 0,35.
Cache máy chủ tối đa 64 kết quả/24 giờ và gộp yêu cầu trùng đang chạy. Giới hạn
10 yêu cầu mới/phút/IP, tối đa 4 tác vụ đồng thời và thời gian chờ 45 giây.
Các giới hạn/cache máy chủ có phạm vi **từng process**; khi chạy nhiều instance,
cần kho cache/rate limit chung nếu muốn một ngân sách toàn hệ thống.

### Chẩn đoán lỗi AI trên Vercel

Nếu AI trả thông báo lỗi, vào project Vercel → **Logs** (Runtime Logs), lọc
`/api/interpret`, bấm AI một lần rồi tìm dòng bắt đầu bằng `[tuvi-ai]`.
Log chứa `code`, `httpStatus`, tên model và mã trạng thái/lý do đã lọc an toàn.
Không ghi API key, nội dung phản hồi thô của Google, tên người hay dữ liệu lá số.
Response SSE cũng có mã trong trường `code` và header `X-AI-Error`.

- `AI_KEY_INVALID`: kiểm tra lại khóa, không dán kèm dấu nháy hoặc nhãn `GEMINI_API_KEY=`.
- `AI_ACCESS_DENIED` / `AI_SERVICE_DISABLED`: kiểm tra API được bật và restrictions của khóa/dự án Google.
- `AI_MODEL_NOT_FOUND` / `AI_MODEL_CONFIG`: kiểm tra tên model và quyền dùng model của dự án; không suy đoán rằng quota đã hết.
- `AI_QUOTA_LIMIT` / `AI_DAILY_QUOTA` / `AI_QUOTA_UNAVAILABLE`: xem quota đúng project/model trong Google AI Studio; nếu có `retrySeconds`, chờ ít nhất khoảng đó. Hạn mức bằng 0 không được giả định chỉ cần chờ vài giây.
- `AI_BILLING_REQUIRED`: kiểm tra trạng thái tài khoản Google; ứng dụng không tự bật billing.
- `AI_PROVIDER_UNAVAILABLE`: lỗi 5xx từ Google; thử lại sau.
- `AI_CONNECTION` / `AI_TIMEOUT` / `AI_STREAM_INTERRUPTED`: kiểm tra kết nối hoặc thời gian chờ.

Đổi model hoặc khóa trong Environment Variables cần redeploy. Mặc định model
vẫn là `gemini-2.5-flash`; ứng dụng không tự chuyển model hay thử nhiều lần khi
bị từ chối để tránh phát sinh thêm chi phí. Nếu dùng model khác qua `GEMINI_MODEL`,
ứng dụng chỉ gửi `thinkingBudget: 0` cho dòng Flash 2.5, không áp tham số này cho
mọi model Gemini. Log build thành công không xác nhận rằng lời gọi Gemini đã thành công.
