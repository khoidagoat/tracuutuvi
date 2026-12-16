import type { PersonalDetail } from '@/lib/tuvi-personal-depth';
import type { LoveTimingYear } from '@/lib/tuvi-love-timing';
import ReadingBasis from './ReadingBasis';

export function PersonalPalaceDetails({ items, kind }: { items: PersonalDetail[]; kind: 'partner' | 'property' }) {
  return <div className="space-y-4" data-personal-details={kind}>
    {items.map(item => <section key={item.id} className="reading-inset rounded-xl p-4" data-personal-detail={item.id}>
      <h5 className="text-sm font-semibold text-amber-200">{item.title}</h5>
      <p className="mt-2 text-sm leading-7 text-slate-300">{item.text}</p>
      {item.evidence.length > 0 && <details className="mt-3 text-xs leading-6 text-slate-400">
        <summary className="cursor-pointer">Căn cứ trên lá số</summary>
        <ul className="mt-2 list-disc space-y-1 pl-4">{[...new Set(item.evidence)].map(text=><li key={text}>{text}</li>)}</ul>
      </details>}
    </section>)}
  </div>;
}

export function LoveTimingWindow({ years, showBars = false }: { years: LoveTimingYear[]; showBars?: boolean }) {
  if(!years.length)return null;
  const best=years.filter(row=>row.highlighted);
  return <section className="reading-inset rounded-xl p-4" data-love-timing>
    <h5 className="text-base font-semibold text-amber-200">Nhịp tình duyên {years[0].year} → {years.at(-1)!.year}</h5>
    <p className="mt-2 text-xs leading-6 text-slate-400">Duyên thuận cần đi cùng sự sẵn sàng và đồng lòng. Một năm sáng về tình cảm là dịp mở lòng, không phải lời hẹn chắc chắn về cưới hỏi.</p>
    <p className="mt-2 text-sm leading-7 text-slate-300">{best.length?`Năm đáng chú ý hơn trong khoảng này là ${best.map(row=>row.year).join(' và ')}. Ưu tiên chất lượng kết nối và sự đồng thuận trước khi quyết định tiến xa.`:'Nhịp duyên trong khoảng này chưa có năm nào trội hẳn. Cứ dành thời gian tìm hiểu và vun đắp, tránh tự tạo áp lực về thời điểm.'}</p>
    <ol className="mt-4 space-y-3">{years.map(row=><li key={row.year} data-love-year={row.year} data-signal-score={row.signalScore} data-love-highlight={row.highlighted||undefined}
      className={`rounded-xl border p-3 ${row.highlighted?'border-amber-500/60':'border-amber-500/20'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h6 className="font-semibold text-amber-200">{row.year} · {row.canChi}</h6>
        <span className="reading-body-badge text-xs">{row.level}{row.highlighted?' · Năm nổi bật':''}</span>
      </div>
      {showBars&&<div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--chart-inset)]" role="progressbar" aria-label={`Nhịp tình duyên năm ${row.year}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={row.signalScore} aria-valuetext={row.level}><div className="h-full rounded-full bg-amber-500" style={{width:`${row.signalScore}%`}}/></div>}
      <p className="mt-2 text-sm leading-7 text-slate-300">{row.explanation}</p>
      <p className="mt-2 text-xs leading-6 text-slate-400">{row.guidance}</p>
      <p className="mt-3 text-sm leading-7 text-slate-300" data-distinct-reading>{row.readingBasis.paragraphs[0]}</p>
      <ReadingBasis basis={row.readingBasis}>
        <h6 className="mt-3 font-semibold">Các tín hiệu trong năm</h6>
        <p className="mt-2">Lưu Niên tại {row.yearlyBranch} · Tiểu Hạn tại {row.minorBranch} · Lưu Phu Thê tại {row.annualSpouseBranch}</p>
        <ul className="mt-2 list-disc space-y-1 pl-4">{row.signals.map(signal=><li key={signal.id}>{signal.reason}</li>)}</ul>
      </ReadingBasis>
    </li>)}</ol>
  </section>;
}
