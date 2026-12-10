import Link from 'next/link';
import { Heart, UserRound } from 'lucide-react';

export default function ChartNavigation({ active }: { active: 'individual' | 'couple' }) {
  return <nav aria-label="Chọn loại lá số" className="chart-navigation mx-auto flex max-w-7xl gap-1 px-4 pb-2 sm:px-6">
    <Link href="/" aria-current={active === 'individual' ? 'page' : undefined} className="chart-navigation-link">
      <UserRound className="h-4 w-4" />Lá số cá nhân
    </Link>
    <Link href="/cap-doi" aria-current={active === 'couple' ? 'page' : undefined} className="chart-navigation-link">
      <Heart className="h-4 w-4" />Lá số cặp đôi
    </Link>
  </nav>;
}
