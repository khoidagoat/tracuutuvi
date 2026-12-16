'use client';
import {useMemo,useState} from 'react';
import {Edit3,Link2} from 'lucide-react';
import {blankBirth, type BirthDraft} from '@/lib/birth-draft';
import {useSharedChart} from '@/lib/use-shared-chart';
import {generateTuViChart} from '@/lib/tuviEngine';
import {calculatePalaceScore} from '@/lib/tuvi-interpreter';
import {generateSpouseReport} from '@/lib/tuvi-spouse';
import {normalizeCurrentBirth,resolveCurrentBirth,saveCurrentBirth,personalChartHref} from '@/lib/tuvi-current-birth';
import type {BirthInput,TuViChartData} from '@/lib/tuviTypes';
import BirthChartForm from '../BirthChartForm';
import SiteHeader from '../SiteHeader';
import {useSiteTheme} from '@/lib/use-site-theme';
import SiteFooter from '../SiteFooter';
import SpouseReading from './SpouseReading';

export default function SpouseWorkspace({defaultYear}:{defaultYear:number}){
  const [input,setInput]=useState<BirthDraft>(()=>blankBirth(defaultYear));
  const [chart,setChart]=useState<TuViChartData|null>(null);
  const {theme}=useSiteTheme();
  const [editing,setEditing]=useState(true);
  const [error,setError]=useState<string|null>(null);
  const [notice,setNotice]=useState('');
  const report=useMemo(()=>{
    if(!chart)return null;
    const p=chart.palaces.find(p=>p.name==='Phu Thê')!;
    return generateSpouseReport(chart,calculatePalaceScore(p,chart));
  },[chart]);
  const clearSharedBirthQuery = useSharedChart(search=>{
    setNotice('');
    setError(null);
    setChart(null);
    setInput(blankBirth(new Date().getFullYear()));
    setEditing(true);
    const birth=resolveCurrentBirth(search);
    if(birth)generate(birth,true);
  });
  function generate(value:BirthInput,fromLink=false){
    try{
      const clean=normalizeCurrentBirth(value);
      if(!clean)throw new Error('Vui lòng kiểm tra ngày, tháng nhuận, giờ sinh và năm xem.');
      const next=generateTuViChart(clean);
      if(next.thienBan.viewYear<next.thienBan.lunarYear)throw new Error('Năm xem cần từ năm sinh âm lịch trở đi.');
      setChart(next);setInput(clean);setError(null);setNotice('');setEditing(false);
      if(!fromLink){saveCurrentBirth(clean);clearSharedBirthQuery();}
    }catch(e){setError(e instanceof Error?e.message:'Chưa thể lập hồ sơ từ dữ liệu này.');}
  }
  async function share(){
    if(!chart)return;
    const link=new URL(personalChartHref('/ban-doi/',chart.birthInput),window.location.origin).href;
    try{await navigator.clipboard.writeText(link);setNotice('Đã sao chép liên kết hồ sơ. Liên kết có chứa thông tin sinh đang xem.');}
    catch{setNotice(link);}
  }
  return <div className="tuvi-theme couple-workspace spouse-workspace" data-chart-theme={theme}>
    <SiteHeader active="spouse" input={chart?.birthInput} onShare={share} shareDisabled={!chart} onSelectSavedChart={generate}/>
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {chart&&!editing&&<section className="reading-card flex flex-wrap items-center justify-between gap-4 p-4" data-spouse-birth>
          <p className="text-sm leading-7"><strong>{chart.thienBan.fullName}</strong> · {chart.thienBan.genderText}<br/>{chart.thienBan.solarDateText} · {chart.thienBan.timeLabel} · Năm xem {chart.thienBan.viewYear}</p>
          <div className="flex flex-wrap gap-2"><button className="couple-button" type="button" onClick={()=>setEditing(true)}><Edit3 className="h-4 w-4"/>Sửa thông tin &amp; Năm xem</button><button className="couple-button" type="button" onClick={()=>void share()}><Link2 className="h-4 w-4"/>Chia sẻ hồ sơ</button></div>
        </section>}
        {editing&&<div className="spouse-form"><h1 className="mb-4 font-serif text-3xl">Bạn đời &amp; Vận duyên</h1><BirthChartForm value={input} onChange={setInput} onSubmit={generate} errorMsg={error}/>{chart&&<button type="button" className="couple-button mt-3" onClick={()=>{setInput(chart.birthInput);setEditing(false);setError(null);}}>Giữ kết quả đang xem</button>}</div>}
        {notice&&<p className="reading-inset break-all rounded-xl p-3 text-xs leading-6" role="status">{notice}</p>}
        {report&&<SpouseReading report={report}/>}
    </main>
    <SiteFooter className="couple-footer" />
  </div>;
}
