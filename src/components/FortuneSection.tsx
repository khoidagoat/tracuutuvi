'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, Waypoints } from 'lucide-react';
import { getDecadalReading, getFortuneDetails } from '@/lib/tuvi-fortune';
import type { TuViChartData } from '@/lib/tuviTypes';
import AiSection from './AiSection';
import MutagenBadge from './MutagenBadge';

export default function FortuneSection({ chart }: { chart: TuViChartData }) {
  const details = useMemo(()=>getFortuneDetails(chart),[chart]);
  const [selected,setSelected] = useState(details.currentDecadalIndex ?? details.timeline[0].index);
  const reading = useMemo(()=>getDecadalReading(chart,selected),[chart,selected]);
  const timeline = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const selectedTab = timeline.current?.querySelector<HTMLElement>(`[data-decade="${selected}"]`);
    if (selectedTab && timeline.current) timeline.current.scrollLeft = selectedTab.offsetLeft - timeline.current.offsetLeft - timeline.current.clientWidth / 2 + selectedTab.clientWidth / 2;
  },[selected]);
  return <section id="reading-fortune" data-reading-section aria-labelledby="heading-fortune" className="reading-section reading-card">
    <header className="reading-card-heading"><div><p className="reading-label">Lá số gốc → Đại vận → Năm → Tháng âm lịch</p><h3 id="heading-fortune" className="mt-2 font-serif text-2xl font-semibold text-amber-50">Vận hạn Đại vận & Năm {chart.thienBan.viewYear}</h3></div><Waypoints className="h-7 w-7 text-amber-300" /></header>
    <div className="reading-prose">
      <h4 className="reading-subheading">Chọn Đại vận 10 năm</h4>
      <p className="mt-2 text-xs leading-6 text-slate-400">Mốc “Hiện tại” theo tuổi âm {chart.thienBan.nominalAge} của năm đang xem; bạn có thể chọn mốc khác để đọc chủ đề riêng.</p>
      <div ref={timeline} role="tablist" aria-label="12 Đại vận" className="fortune-timeline mt-4">
        {details.timeline.map((palace,index)=><button key={palace.index} type="button" role="tab" id={`decade-${palace.index}`} aria-controls="decadal-panel" aria-selected={selected===palace.index}
          tabIndex={selected===palace.index ? 0 : -1} data-decade={palace.index} data-current={palace.isCurrentDecadal || undefined} className="fortune-decade"
          onClick={()=>setSelected(palace.index)} onKeyDown={event=>{
            const next = event.key==='ArrowRight' ? (index+1)%12 : event.key==='ArrowLeft' ? (index+11)%12 : event.key==='Home' ? 0 : event.key==='End' ? 11 : null;
            if (next !== null) {event.preventDefault();setSelected(details.timeline[next].index);timeline.current?.querySelector<HTMLButtonElement>(`[data-decade="${details.timeline[next].index}"]`)?.focus();}
          }}>
          <strong>{palace.decadalRange.join('–')} tuổi</strong><span>{palace.name}</span><small>{palace.canChi}</small>{palace.isCurrentDecadal && <em>Hiện tại</em>}
        </button>)}
      </div>
      {details.currentDecadalIndex === null && <p className="mt-2 text-xs text-slate-400">Tuổi đang xem nằm ngoài 12 mốc Đại vận này; không có mốc hiện hành được đánh dấu.</p>}
      <div id="decadal-panel" role="tabpanel" aria-labelledby={`decade-${selected}`} className="reading-inset mt-5 space-y-4 rounded-xl p-4 text-sm leading-7 text-slate-300">
        <h5 className="font-semibold text-amber-200">Đại vận {reading.palace.decadalRange.join('–')} tuổi · {reading.palace.name} · {reading.years.join('–')}</h5>
        {reading.paragraphs.map(text=><p key={text}>{text}</p>)}
        <p><strong className="text-amber-200">Hướng ứng dụng: </strong>{reading.reading.advice.slice(0,2).join(' ')}</p>
      </div>
    </div>
    <div className="reading-prose space-y-4">
      <h4 className="reading-subheading">Tiểu Hạn & Lưu Niên {chart.thienBan.viewYearCanChi}</h4>
      <p className="text-sm leading-7 text-slate-300">Tiểu Hạn đi qua <strong>{details.minor.name} tại {details.minor.canChi}</strong>, còn Lưu Niên Thái Tuế ở <strong>{details.yearly.name} tại {details.yearly.canChi}</strong>. Tiểu Hạn gợi trọng tâm trải nghiệm cá nhân; Lưu Niên cho biết nơi chủ đề của năm được nhấn thêm. Các tác động dưới đây cần được đọc trên nền sao gốc và Đại vận hiện hành.</p>
      <h5 className="text-sm font-semibold text-amber-200">9 sao Lưu niên trên lá số gốc</h5>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{details.annualStars.map(({star,palace,effect})=><article key={star.name} data-annual-star={star.name} className="reading-inset rounded-xl p-4">
        <h6 className="text-sm font-semibold">{star.name}</h6><p className="mt-1 text-xs text-amber-200">{palace.name} · {palace.canChi}</p><p className="mt-3 text-sm leading-7 text-slate-300">{effect}</p>
      </article>)}</div>
    </div>
    <div className="reading-prose"><h4 className="reading-subheading">4 Lưu Tứ Hóa</h4><div className="mt-4 grid gap-3 sm:grid-cols-2">
      {details.transformations.map(item=><article key={item.mutagen} data-annual-mutagen={item.mutagen} className="reading-inset rounded-xl p-4">
        <div className="flex flex-wrap items-center gap-2"><strong className="text-sm">{item.star}</strong><MutagenBadge mutagen={item.mutagen} yearly /></div><p className="mt-2 text-xs text-amber-200">{item.palace.name} · {item.palace.canChi}</p><p className="mt-3 text-sm leading-7 text-slate-300">{item.effect}</p>
      </article>)}
    </div></div>
    <div className="reading-prose"><div className="flex items-center gap-2"><CalendarDays className="h-5 w-5 text-amber-300" /><h4 className="reading-subheading">12 tháng âm lịch năm {chart.thienBan.viewYear}</h4></div>
      <p className="mt-2 text-xs leading-6 text-slate-400">Mức tham khảo tổng hợp nền cung Nguyệt Hạn, sao lưu và Đại vận hiện hành; không phải xác suất thành bại. Tháng nhuận, nếu có, dùng chung cung của tháng cùng số.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{details.months.map(month=><article key={month.month} data-lunar-month={month.month} className="reading-inset rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2"><h5 className="font-mono text-lg font-semibold">Th.{month.month}</h5><span className="fortune-level" data-tone={month.tone}><span aria-hidden="true">●</span>{month.level}</span></div>
        <p className="mt-2 text-xs font-semibold text-amber-200">{month.palace.name} · {month.palace.canChi}</p><p className="mt-1 text-xs leading-6 text-slate-400">{month.evidence}</p>
        <div className="mt-3 space-y-2 text-sm leading-7 text-slate-300">{month.lines.map(line=><p key={line}>{line}</p>)}</div>
      </article>)}</div>
    </div>
    <AiSection chart={chart} sectionId="fortune" decadalIndex={selected} />
  </section>;
}
