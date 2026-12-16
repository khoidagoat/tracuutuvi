'use client';
import { BRANCHES } from '@/lib/bat-tu-rules';
import { hasBirth, numericField, type BatTuDraft } from '@/lib/birth-draft';
import type { BatTuInput } from '@/lib/bat-tu-types';

export default function BatTuForm({value,onChange,onSubmit,error}:{value:BatTuDraft;onChange:(value:BatTuDraft)=>void;onSubmit:(value:BatTuInput)=>void;error:string}){
  const set=<K extends keyof BatTuDraft>(key:K,v:BatTuDraft[K])=>onChange({...value,[key]:v});
  return <form autoComplete="off" className="reading-card p-5 sm:p-6" onSubmit={e=>{
    e.preventDefault();
    const {exactTime,...birth}=value;
    if(exactTime!==null && hasBirth(birth))onSubmit({...birth,exactTime});
  }}>
    <h2 className="mb-5 font-serif text-2xl">Thông tin lập Bát Tự</h2>
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      <label className="battu-field col-span-2">Họ tên<input autoComplete="off" value={value.fullName} maxLength={120} onChange={e=>set('fullName',e.target.value)}/></label>
      <label className="battu-field">Giới tính<select required value={value.gender} onChange={e=>set('gender',e.target.value as BatTuDraft['gender'])}><option value="">Chọn</option><option value="male">Nam</option><option value="female">Nữ</option></select></label>
      <label className="battu-field">Loại lịch<select value={value.calendarType} onChange={e=>onChange({...value,calendarType:e.target.value as BatTuInput['calendarType'],isLeapMonth:false})}><option value="solar">Dương lịch</option><option value="lunar">Âm lịch</option></select></label>
      {([{key:'day',label:'Ngày sinh',min:1,max:31},{key:'month',label:'Tháng sinh',min:1,max:12},{key:'year',label:'Năm sinh',min:1901,max:2099},{key:'viewYear',label:'Năm xem',min:1920,max:2099}] as const).map(f=><label className="battu-field" key={f.key}>{f.label}<input type="number" required min={f.min} max={f.max} step={1} value={value[f.key]||''} onChange={e=>f.key==='viewYear'?set(f.key,Number(e.target.value)):set(f.key,numericField(e.target.value))}/></label>)}
      <label className="battu-field col-span-2">Giờ sinh<select required value={value.exactTime!==undefined?'exact':value.timeIndex} onChange={e=>e.target.value==='exact'
        ? onChange({...value,timeIndex:'',exactTime:null})
        : onChange({...value,timeIndex:numericField(e.target.value),exactTime:undefined})}><option value="">Chọn giờ sinh</option>{Array.from({length:13},(_,i)=><option key={i} value={i}>{i===0?'Tý sớm · 00:00–00:59':i===12?'Tý muộn · 23:00–23:59':`${BRANCHES[i]} · ${String(i*2-1).padStart(2,'0')}:00–${String(i*2).padStart(2,'0')}:59`}</option>)}<option value="exact">Nhập giờ và phút chính xác</option></select></label>
      {value.exactTime!==undefined&&<label className="battu-field col-span-2">Giờ và phút (UTC+7)<input type="time" required value={value.exactTime?`${String(value.exactTime.hour).padStart(2,'0')}:${String(value.exactTime.minute).padStart(2,'0')}`:''} onChange={e=>{
        if(!e.target.value)return onChange({...value,timeIndex:'',exactTime:null});
        const [hour,minute]=e.target.value.split(':').map(Number);
        onChange({...value,timeIndex:hour===23?12:Math.floor((hour+1)/2),exactTime:{hour,minute}});
      }}/></label>}
      {value.calendarType==='lunar'&&<label className="col-span-2 flex items-center gap-3 text-sm"><input type="checkbox" checked={value.isLeapMonth} onChange={e=>set('isLeapMonth',e.target.checked)}/>Tháng nhuận âm lịch</label>}
    </div>
    <p className="my-4 text-xs leading-6 text-[var(--chart-muted)]">Nếu sinh sát thời điểm giao Tiết Khí, hãy nhập giờ và phút để phân trụ chính xác. Giờ Tý muộn dùng trụ Ngày kế tiếp.</p>
    {error&&<p role="alert" className="mb-4 text-sm text-red-400">{error}</p>}
    <button className="couple-button couple-button-primary" type="submit">Lập lá số Bát Tự</button>
  </form>;
}
