import { formatVN } from '@/lib/bat-tu-engine';
import { BRANCHES, STEMS, STEM_ELEMENTS } from '@/lib/bat-tu-rules';
import type { BatTuChart, Pillar } from '@/lib/bat-tu-types';

export default function BatTuPillarsGrid({chart,cycle,annual}:{chart:BatTuChart;cycle?:Pillar;annual:Pillar}){
  const columns=[...chart.pillars,...(cycle?[cycle]:[]),annual];
  const headings=['Trụ Năm','Trụ Tháng','Trụ Ngày · Nhật Chủ','Trụ Giờ',...(cycle?['Đại Vận']:[]),'Lưu Niên'];
  const rows:{label:string;render:(p:Pillar,i:number)=>React.ReactNode}[]=[
    {label:'Thập Thần',render:(p,i)=>i===2?'Nhật Chủ':p.god},
    {label:'Thiên Can',render:p=><strong className="battu-character" data-element={p.element}>{STEMS[p.stem]}</strong>},
    {label:'Địa Chi',render:p=><strong className="battu-character" data-element={STEM_ELEMENTS[p.hidden[0].stem]}>{BRANCHES[p.branch]}</strong>},
    {label:'Tàng Can',render:p=><ul className="space-y-2">{p.hidden.map(h=><li key={h.stem}><span data-element={STEM_ELEMENTS[h.stem]}>{STEMS[h.stem]}</span><small className="block text-[var(--chart-muted)]">{h.role} · {h.god}</small></li>)}</ul>},
    {label:'Trường Sinh',render:p=>p.stage},
    {label:'Nạp Âm',render:p=>p.napAm},
    {label:'Không Vong',render:p=><>{p.voidDay?'Theo trụ Ngày':''}{p.voidDay&&p.voidYear?<br/>:null}{p.voidYear?'Theo trụ Năm':''}{!p.voidDay&&!p.voidYear?'—':''}</>}
  ];
  return <section className="reading-card" id="tu-tru" aria-labelledby="tu-tru-title">
    <div className="p-5 sm:p-6"><p className="battu-eyebrow">Tử Bình · Tứ Trụ</p><h1 id="tu-tru-title" className="mt-2 font-serif text-3xl sm:text-4xl">Bát Tự của {chart.input.fullName||'Đương số'}</h1>
      <p className="mt-3 text-sm leading-7 text-[var(--chart-muted)]">{chart.input.gender==='male'?'Nam':'Nữ'} · Dương lịch {chart.solarDate} · {chart.timeText}<br/>Âm lịch {chart.lunarDate}</p>
    </div>
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Bảng Tứ Trụ, có thể cuộn ngang">
      <table className="battu-pillars"><thead><tr><th scope="col">Tứ Trụ</th>{headings.map((h,i)=><th scope="col" key={h} data-master={i===2}>{h}</th>)}</tr></thead><tbody>{rows.map(row=><tr key={row.label}><th scope="row">{row.label}</th>{columns.map((p,i)=><td data-master={i===2} key={i}>{row.render(p,i)}</td>)}</tr>)}</tbody></table>
    </div>
    <div className="reading-inset grid gap-3 p-5 text-xs leading-6 sm:grid-cols-2">
      <p>Tuần Không theo Ngày · {chart.voidDay.map(b=>BRANCHES[b]).join(' – ')}<br/>Theo Năm · {chart.voidYear.map(b=>BRANCHES[b]).join(' – ')}</p>
      <p>Tiết trước · {chart.previousTerm.name}, {formatVN(chart.previousTerm.at)}<br/>Tiết sau · {chart.nextTerm.name}, {formatVN(chart.nextTerm.at)}<br/><span className="text-[var(--chart-muted)]">Các mốc giờ theo Việt Nam (UTC+7).</span></p>
    </div>
  </section>;
}
