import type { Metadata } from 'next';
import CoupleWorkspace from '@/components/couple/CoupleWorkspace';

export const metadata: Metadata = {
  title: 'Lá Số Cặp Đôi — Tình Duyên & Hôn Nhân | Huyền Cơ Tử Vi',
  description: 'Đối chiếu hai lá số Tử Vi Việt Nam qua 5 tầng, Tứ Hóa chéo và 7 chương về tình duyên, hôn nhân, gia đạo. Miễn phí, chia sẻ kết quả bằng liên kết.',
};

export default function CouplePage() {
  return <CoupleWorkspace defaultYear={new Date().getUTCFullYear()} />;
}
