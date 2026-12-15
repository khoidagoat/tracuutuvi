import { ELEMENTS } from '@/lib/bat-tu-rules';
import type { BatTuChart } from '@/lib/bat-tu-types';

export default function BatTuElementsChart({chart}:{chart:BatTuChart}){
  const b=chart.balance;
  return <section className="reading-card p-5 sm:p-6" id="can-bang"><p className="battu-eyebrow">Khí lực mệnh cục</p><h2 className="mt-2 font-serif text-2xl">Ngũ Hành &amp; Nhật Chủ</h2>
    <div className="mt-6 grid gap-7 md:grid-cols-2"><div className="space-y-4">{ELEMENTS.map(e=><div key={e} data-element={e}><div className="mb-2 flex justify-between text-sm"><span>{e}</span><strong>{b.percentages[e].toFixed(1)}%</strong></div><div className="battu-bar" role="meter" aria-label={`Tỷ lệ ${e}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={b.percentages[e]}><span style={{width:`${b.percentages[e]}%`}}/></div></div>)}<p className="text-xs text-[var(--chart-muted)]">Tổng tỷ lệ 100%. Đọc cùng mùa sinh và quan hệ sinh khắc.</p></div>
    <div className="reading-inset rounded-xl p-5"><h3 className="font-serif text-2xl">{b.strength}</h3><p className="mt-3 text-sm leading-7 text-[var(--chart-muted)]">Nhật Chủ được mùa sinh, gốc khí và các Can cùng nâng đỡ ở mức {b.strength==='Thân Vượng'?'dồi dào':b.strength==='Thân Nhược'?'cần bồi đắp thêm':'khá cân bằng'}.</p><div className="mt-5 flex flex-wrap gap-2">{[['Dụng Thần',b.useful],['Hỷ Thần',b.favorable.join(', ')||b.useful],['Kỵ Thần',b.unfavorable.join(', ')||'Không nổi trội']].map(([label,value])=><span className="battu-badge" key={label}>{label} · <strong>{value}</strong></span>)}</div></div></div>
  </section>;
}
