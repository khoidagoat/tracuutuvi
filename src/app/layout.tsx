import type { Metadata } from 'next';
import { Be_Vietnam_Pro, Cormorant_Garamond, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { SITE_THEME_INIT_SCRIPT } from '@/lib/tuvi-site-theme';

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
    'Huyền Cơ Tử Vi — Lập lá số cá nhân, bạn đời, cặp đôi và Bát Tự. Luận giải Tử Vi Đẩu Số, Tứ Trụ, Ngũ Hành và vận hạn.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${beVietnamPro.variable} ${cormorantGaramond.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head><script dangerouslySetInnerHTML={{ __html: SITE_THEME_INIT_SCRIPT }} /></head>
      <body className="min-h-full bg-[var(--chart-background)] text-[var(--chart-text)] font-sans selection:bg-amber-500/30 selection:text-amber-100">
        {children}
      </body>
    </html>
  );
}
