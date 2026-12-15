import type { Metadata } from 'next';
import CoupleWorkspace from '@/components/couple/CoupleWorkspace';

export const metadata: Metadata = {
  title: 'Lá Số Cặp Đôi — Tình Duyên & Hôn Nhân | Huyền Cơ Tử Vi',
  description: 'Đối chiếu hai lá số qua Mệnh–Thân, Phu Thê và Tứ Hóa, với bảy chương về tình duyên, hôn nhân và gia đạo tại Huyền Cơ Tử Vi.',
};

export default function CouplePage() {
  return <CoupleWorkspace defaultYear={new Date().getUTCFullYear()} />;
}
