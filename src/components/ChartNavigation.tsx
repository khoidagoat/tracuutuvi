import Link from 'next/link';
import { Heart, Sparkles, UserRound } from 'lucide-react';
import type {BirthInput} from '@/lib/tuviTypes';
import {personalChartHref} from '@/lib/tuvi-current-birth';

export default function ChartNavigation({ active, input }: { active: 'individual' | 'spouse' | 'couple'; input?:BirthInput }) {
  return <nav aria-label="Chọn loại lá số" className="chart-navigation mx-auto grid max-w-7xl grid-cols-3 gap-1 px-4 pb-2 sm:flex sm:px-6">
    <Link href={personalChartHref('/',input)} aria-current={active === 'individual' ? 'page' : undefined} className="chart-navigation-link">
      <UserRound className="h-4 w-4 shrink-0" /><span>Lá số cá nhân</span>
    </Link>
    <Link href={personalChartHref('/ban-doi/',input)} aria-current={active === 'spouse' ? 'page' : undefined} className="chart-navigation-link">
      <Sparkles className="h-4 w-4 shrink-0" /><span>Bạn đời &amp; Vận duyên</span>
    </Link>
    <Link href="/cap-doi/" aria-current={active === 'couple' ? 'page' : undefined} className="chart-navigation-link">
      <Heart className="h-4 w-4 shrink-0" /><span>Lá số cặp đôi</span>
    </Link>
  </nav>;
}
