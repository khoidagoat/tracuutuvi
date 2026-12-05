import type { Metadata } from 'next';
import { Be_Vietnam_Pro, Cormorant_Garamond, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin', 'vietnamese'],
  weight: ['500', '600', '700'],
  variable: '--font-serif',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'Huyền Cơ Tử Vi — Lập Lá Số & Luận Giải Tử Vi Đẩu Số',
  description:
    'Ứng dụng tra cứu, lập lá số Tử Vi Đẩu Số chuẩn Âm Dương lịch, phân tích Tam Phương Tứ Chính, Tứ Hóa và vận hạn năm 2026 Bính Ngọ.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${beVietnamPro.variable} ${cormorantGaramond.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#070b14] text-slate-100 font-sans selection:bg-amber-500/30 selection:text-amber-100">
        {children}
      </body>
    </html>
  );
}
