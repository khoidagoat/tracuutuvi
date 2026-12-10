import type { MutagenLabel } from '@/lib/tuviTypes';
import { getMutagenBadgeStyle } from '@/lib/tuviInterpreter';

export default function MutagenBadge({ mutagen, yearly = false }: {
  mutagen: MutagenLabel;
  yearly?: boolean;
}) {
  if (!mutagen) return null;
  return (
    <span data-mutagen={mutagen} data-yearly={yearly || undefined}
      className={`rounded border px-1 py-0 text-[9px] font-semibold ${getMutagenBadgeStyle(mutagen)}`}>
      {yearly ? 'L. Hóa ' : 'Hóa '}{mutagen}
    </span>
  );
}
