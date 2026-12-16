import Link from 'next/link';
import { Compass, Heart, Sparkles, UserRound } from 'lucide-react';
import type {BirthInput} from '@/lib/tuviTypes';
import {personalChartHref} from '@/lib/tuvi-current-birth';
import {batTuHref} from '@/lib/bat-tu-input';

export default function ChartNavigation({ active, input }: { active: 'individual' | 'spouse' | 'couple' | 'battu'; input?:BirthInput }) {
  return <nav aria-label="Chọn loại lá số" className="chart-navigation mx-auto grid max-w-7xl grid-cols-2 gap-1 px-4 pb-2 md:flex sm:px-6">
    <Link prefetch={input ? false : null} href={personalChartHref('/',input)} aria-current={active === 'individual' ? 'page' : undefined} className="chart-navigation-link">
      <UserRound className="h-4 w-4 shrink-0" /><span>Lá số cá nhân</span>
    </Link>
    <Link prefetch={input ? false : null} href={personalChartHref('/ban-doi/',input)} aria-current={active === 'spouse' ? 'page' : undefined} className="chart-navigation-link">
      <Sparkles className="h-4 w-4 shrink-0" /><span>Bạn đời &amp; Vận duyên</span>
    </Link>
    <Link href="/cap-doi/" aria-current={active === 'couple' ? 'page' : undefined} className="chart-navigation-link">
      <Heart className="h-4 w-4 shrink-0" /><span>Lá số cặp đôi</span>
    </Link>
    <Link prefetch={input ? false : null} href={batTuHref(input)} aria-current={active === 'battu' ? 'page' : undefined} className="chart-navigation-link">
      <Compass className="h-4 w-4 shrink-0" /><span>Bát Tự</span>
    </Link>
  </nav>;
}
