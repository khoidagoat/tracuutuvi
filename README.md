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
