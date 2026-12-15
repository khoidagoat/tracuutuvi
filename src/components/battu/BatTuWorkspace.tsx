'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Edit3 } from 'lucide-react';
import { generateBatTuChart } from '@/lib/bat-tu-engine';
import { BAT_TU_SAMPLE, batTuHref, resolveBatTuInput, saveBatTuInput } from '@/lib/bat-tu-input';
import { generateBatTuReport } from '@/lib/bat-tu-interpreter';
import { exportElementToPng } from '@/lib/exportUtils';
import { useSiteTheme } from '@/lib/use-site-theme';
import type { BatTuChart, BatTuInput } from '@/lib/bat-tu-types';
import SiteHeader from '../SiteHeader';
import SiteFooter from '../SiteFooter';
import BatTuForm from './BatTuForm';
import BatTuPillarsGrid from './BatTuPillarsGrid';
import BatTuElementsChart from './BatTuElementsChart';
import BatTuLuckCycles from './BatTuLuckCycles';
import BatTuReading from './BatTuReading';

export default function BatTuWorkspace(){
  const {theme}=useSiteTheme();
  const [draft,setDraft]=useState<BatTuInput>({...BAT_TU_SAMPLE});
  const [chart,setChart]=useState<BatTuChart|null>(null);
  const [editing,setEditing]=useState(false),[ready,setReady]=useState(false);
  const [error,setError]=useState(''),[notice,setNotice]=useState(''),[exporting,setExporting]=useState(false);
  const [selected,setSelected]=useState<number|null|undefined>();
  const capture=useRef<HTMLDivElement>(null);
  const report=useMemo(()=>chart?generateBatTuReport(chart,chart.input.viewYear,selected):null,[chart,selected]);
  useEffect(()=>{
    let frame=0;
    const restore=()=>{
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        try{
          const next=generateBatTuChart(resolveBatTuInput(window.location.search));
          setDraft(next.input);setChart(next);setSelected(undefined);setEditing(false);setError('');
          saveBatTuInput(next.input,`Bát Tự · ${next.solarDate} · ${next.timeText}`);
        }catch(e){setError(e instanceof Error?e.message:'Chưa thể đọc thông tin sinh.');setEditing(true);}
        setReady(true);
      });
    };
    restore();window.addEventListener('popstate',restore);window.addEventListener('pageshow',restore);
    return()=>{cancelAnimationFrame(frame);window.removeEventListener('popstate',restore);window.removeEventListener('pageshow',restore);};
  },[]);
  function generate(value:BatTuInput){
    try{
      const next=generateBatTuChart(value);
      setChart(next);setDraft(next.input);setSelected(undefined);setEditing(false);setError('');setNotice('');
      saveBatTuInput(next.input,`Bát Tự · ${next.solarDate} · ${next.timeText}`);
      window.history.replaceState(null,'',batTuHref(next.input));
    }catch(e){setError(e instanceof Error?e.message:'Chưa thể lập Bát Tự.');setEditing(true);}
  }
  async function share(){
    if(!chart)return;
    const url=new URL(batTuHref(chart.input),window.location.origin).href;
    try{await navigator.clipboard.writeText(url);setNotice('Đã sao chép liên kết lá số.');}catch{setNotice(url);}
  }
  async function download(){
    if(!capture.current||!chart)return;
    setExporting(true);
    const staging=document.createElement('div');
    staging.className='tuvi-theme couple-workspace battu-workspace';
    staging.dataset.chartTheme=theme;
    Object.assign(staging.style,{position:'fixed',left:'-10000px',top:'0',width:'1232px',pointerEvents:'none'});
    const content=capture.current.cloneNode(true) as HTMLDivElement;
    staging.appendChild(content);
    document.body.appendChild(staging);
    try{await document.fonts.ready;await exportElementToPng(content,chart.input.fullName,'bat-tu');setNotice('Đã tải ảnh Bát Tự.');}
    catch{setNotice('Chưa thể tạo ảnh. Vui lòng thử lại sau khi trang tải xong.');}
    finally{staging.remove();setExporting(false);}
  }
  return <div className="tuvi-theme couple-workspace battu-workspace" data-chart-theme={theme}>
    <SiteHeader active="battu" input={chart?.input} onShare={share} shareDisabled={!chart} onSelectSavedChart={generate}/>
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {!ready?<p role="status" className="text-sm text-[var(--chart-muted)]">Đang lập Tứ Trụ…</p>:<>
        <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-[var(--chart-muted)]">Bát Tự · Mệnh cục, Ngũ Hành &amp; Vận trình</p><div className="flex flex-wrap gap-2"><button type="button" className="couple-button" onClick={()=>{setEditing(v=>!v);if(chart)setDraft(chart.input);}}><Edit3 className="h-4 w-4"/>{editing?'Đóng thông tin':'Sửa thông tin & Năm xem'}</button><button type="button" className="couple-button" disabled={!chart||exporting} onClick={()=>void download()}><Download className="h-4 w-4"/>{exporting?'Đang tạo ảnh…':'Tải ảnh PNG'}</button></div></div>
        {editing&&<BatTuForm value={draft} onChange={setDraft} onSubmit={generate} error={error}/>}
        {notice&&<p role="status" className="reading-inset break-all rounded-xl p-3 text-xs leading-6">{notice}</p>}
        {chart&&report&&<>
          <nav className="battu-toc" aria-label="Mục lục Bát Tự">{[['tu-tru','Tứ Trụ'],['can-bang','Ngũ Hành'],['dai-van','Đại Vận'],...report.sections.map((s,i)=>[`battu-${s.id}`,`${i+1}. ${s.title.split(' & ')[0]}`])].map(([id,label])=><a key={id} href={`#${id}`}>{label}</a>)}</nav>
          <div ref={capture} className="battu-capture space-y-5"><BatTuPillarsGrid chart={chart} cycle={report.selectedCycle?.pillar} annual={report.annual.pillar}/><BatTuElementsChart chart={chart}/></div>
          <BatTuLuckCycles chart={chart} report={report} onSelect={setSelected}/>
          <BatTuReading report={report}/>
        </>}
      </>}
    </main>
    <SiteFooter className="couple-footer"/>
  </div>;
}
