'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {Edit3,Link2,Moon,MoonStar,Sun} from 'lucide-react';
import {generateTuViChart,SAMPLE_PRESETS} from '@/lib/tuviEngine';
import {calculatePalaceScore} from '@/lib/tuvi-interpreter';
import {generateSpouseReport} from '@/lib/tuvi-spouse';
import {normalizeCurrentBirth,resolveCurrentBirth,saveCurrentBirth,loadPersonalTheme,savePersonalTheme,personalChartHref} from '@/lib/tuvi-current-birth';
import type {BirthInput,ChartTheme,TuViChartData} from '@/lib/tuviTypes';
import BirthChartForm from '../BirthChartForm';
import ChartNavigation from '../ChartNavigation';
import SiteFooter from '../SiteFooter';
import SpouseReading from './SpouseReading';

export default function SpouseWorkspace(){
  const [input,setInput]=useState<BirthInput>({...SAMPLE_PRESETS[0].input,fullName:''});
  const [chart,setChart]=useState<TuViChartData|null>(null);
  const [theme,setTheme]=useState<ChartTheme>('dark');
  const [editing,setEditing]=useState(true);
  const [error,setError]=useState<string|null>(null);
  const [notice,setNotice]=useState('');
  const [ready,setReady]=useState(false);
  const restored=useRef<string|null>(null);
  const report=useMemo(()=>{
    if(!chart)return null;
    const p=chart.palaces.find(p=>p.name==='Phu Thê')!;
    return generateSpouseReport(chart,calculatePalaceScore(p,chart));
  },[chart]);
  useEffect(()=>{
    let frame=0;
    const restore=()=>{
      const search=window.location.search;
      if(restored.current===search)return;
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        restored.current=search;setTheme(loadPersonalTheme());
        const birth=resolveCurrentBirth(search);
        if(birth){
          try{
            const next=generateTuViChart(birth);
            if(next.thienBan.viewYear<next.thienBan.lunarYear)throw new Error('Năm xem cần từ năm sinh âm lịch trở đi.');
            setChart(next);setInput(birth);setEditing(false);setError(null);saveCurrentBirth(birth);
          }catch(e){setError(e instanceof Error?e.message:'Chưa thể đọc thông tin sinh.');setEditing(true);}
        }
        setReady(true);
      });
    };
    restore();window.addEventListener('popstate',restore);window.addEventListener('pageshow',restore);
    return()=>{cancelAnimationFrame(frame);window.removeEventListener('popstate',restore);window.removeEventListener('pageshow',restore);};
  },[]);
  function generate(value:BirthInput){
    try{
      const clean=normalizeCurrentBirth(value);
      if(!clean)throw new Error('Vui lòng kiểm tra ngày, tháng nhuận, giờ sinh và năm xem.');
      const next=generateTuViChart(clean);
      if(next.thienBan.viewYear<next.thienBan.lunarYear)throw new Error('Năm xem cần từ năm sinh âm lịch trở đi.');
      setChart(next);setInput(clean);setError(null);setNotice('');setEditing(false);saveCurrentBirth(clean);
      const href=personalChartHref('/ban-doi/',clean);
      window.history.replaceState(null,'',href);restored.current=window.location.search;
    }catch(e){setError(e instanceof Error?e.message:'Chưa thể lập hồ sơ từ dữ liệu này.');}
  }
  async function share(){
    if(!chart)return;
    const link=new URL(personalChartHref('/ban-doi/',chart.birthInput),window.location.origin).href;
    try{await navigator.clipboard.writeText(link);setNotice('Đã sao chép liên kết hồ sơ. Liên kết có chứa thông tin sinh đang xem.');}
    catch{setNotice(link);}
  }
  return <div className="tuvi-theme couple-workspace spouse-workspace" data-chart-theme={theme}>
    <header className="couple-site-header">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3"><span className="couple-brand-mark"><MoonStar className="h-5 w-5"/></span><span className="font-serif text-xl font-semibold">Huyền Cơ Tử Vi</span></div>
        <div className="couple-theme-switch" role="group" aria-label="Nền trang bạn đời">{([{id:'dark',title:'Nền Tối',Icon:Moon},{id:'light',title:'Nền Giấy Cổ Sáng',Icon:Sun}] as const).map(({id,title,Icon})=><button key={id} type="button" aria-label={title} title={title} aria-pressed={theme===id} onClick={()=>{setTheme(id);savePersonalTheme(id);}}><Icon className="h-4 w-4"/></button>)}</div>
      </div>
      <ChartNavigation active="spouse" input={chart?.birthInput}/>
    </header>
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {!ready?<p className="text-sm text-slate-400" role="status">Đang đọc thông tin sinh…</p>:<>
        {chart&&!editing&&<section className="reading-card flex flex-wrap items-center justify-between gap-4 p-4" data-spouse-birth>
          <p className="text-sm leading-7"><strong>{chart.thienBan.fullName}</strong> · {chart.thienBan.genderText}<br/>{chart.thienBan.solarDateText} · {chart.thienBan.timeLabel} · Năm xem {chart.thienBan.viewYear}</p>
          <div className="flex flex-wrap gap-2"><button className="couple-button" type="button" onClick={()=>setEditing(true)}><Edit3 className="h-4 w-4"/>Sửa thông tin &amp; Năm xem</button><button className="couple-button" type="button" onClick={()=>void share()}><Link2 className="h-4 w-4"/>Chia sẻ hồ sơ</button></div>
        </section>}
        {editing&&<div className="spouse-form"><h1 className="mb-4 font-serif text-3xl">Bạn đời &amp; Vận duyên</h1><BirthChartForm value={input} onChange={setInput} onSubmit={generate} errorMsg={error}/>{chart&&<button type="button" className="couple-button mt-3" onClick={()=>{setInput(chart.birthInput);setEditing(false);setError(null);}}>Giữ kết quả đang xem</button>}</div>}
        {notice&&<p className="reading-inset break-all rounded-xl p-3 text-xs leading-6" role="status">{notice}</p>}
        {report?<SpouseReading report={report}/>:<p className="text-sm leading-7 text-slate-400">Nhập thông tin sinh để xem hồ sơ. Khi đã lập lá số cá nhân, thông tin sẽ được dùng ngay tại đây.</p>}
      </>}
    </main>
    <SiteFooter className="couple-footer" />
  </div>;
}
