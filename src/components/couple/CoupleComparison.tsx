'use client';

import { useMemo, useRef, useState } from 'react';
import { Columns2, UserRound } from 'lucide-react';
import type { ChartTheme, PalaceView, TuViChartData } from '@/lib/tuviTypes';
import { couplePalace, type CoupleReport } from '@/lib/tuvi-couple';
import { describeStar, natalStars } from '@/lib/tuvi-interpreter';
import { computeLifeAspects, generateFortuneReport, generateOverviewReport } from '@/lib/tuviInterpreter';
import { getSurroundedIndices } from '@/lib/tuviEngine';
import { exportElementToPng, exportReportContainerToPdf } from '@/lib/exportUtils';
import MutagenBadge from '../MutagenBadge';
import PrintableReport from '../PrintableReport';
import TuViGrid from '../TuViGrid';

const FOCUS = ['Mệnh', 'Phu Thê', 'Tài Bạch', 'Quan Lộc', 'Điền Trạch', 'Phúc Đức'];
const NOTABLE = new Set(['Đào Hoa', 'Hồng Loan', 'Thiên Hỷ', 'Tả Phù', 'Hữu Bật', 'Thiên Khôi', 'Thiên Việt', 'Cô Thần', 'Quả Tú', 'Địa Không', 'Địa Kiếp', 'Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh']);

function PalaceDetail({ chart, palace, side }: { chart: TuViChartData; palace: PalaceView; side: string }) {
  const borrowed = !palace.majorStars.length;
  const opposite = chart.palaces[getSurroundedIndices(palace.index).opposite];
  const stars = borrowed ? opposite.majorStars : palace.majorStars;
  const natal = natalStars(palace);
  const transformations = natal.filter(star => star.mutagen);
  const prominent = natal.filter(star => star.type !== 'major' && NOTABLE.has(star.name));
  return <article className="couple-palace-detail" data-couple-palace-side={side}>
    <p className="reading-label">{side} · {chart.thienBan.fullName}</p>
    <p className="mt-2 text-sm font-semibold text-amber-200">{palace.canChi}{palace.isBodyPalace ? ' · Cư Thân' : ''}</p>
    {borrowed && <p className="mt-3 text-xs leading-6 text-slate-400">Vô Chính Diệu · mượn cung {opposite.name} tại {opposite.earthlyBranch}</p>}
    <div className="mt-3 flex flex-wrap gap-2">{stars.map(star => <span key={star.name} className="reading-star-tag"><span style={{ color: `var(--tuvi-${star.element})` }}>{describeStar(star)}</span>{!borrowed && <MutagenBadge mutagen={star.mutagen} />}</span>)}</div>
    <div className="mt-3 flex flex-wrap gap-2">{transformations.map(star => <span key={star.name} className="reading-star-tag">{star.name}<MutagenBadge mutagen={star.mutagen} /></span>)}
      {palace.tuanTrietBadges.map(name => <span key={name} className="reading-void">{name.toUpperCase()}</span>)}
      {!transformations.length && !palace.tuanTrietBadges.length && <span className="text-xs leading-6 text-slate-400">Không có Tứ Hóa gốc hoặc Tuần/Triệt trực thủ.</span>}
    </div>
    <p className="mt-3 text-xs leading-6 text-slate-400">Sao nổi bật: {prominent.map(star => describeStar(star)).join(' · ') || 'chưa có nhóm trợ duyên hoặc áp lực nổi bật trực thủ theo bộ quy tắc.'}</p>
  </article>;
}

function IndividualChart({ chart, theme, onThemeChange, onNotice }: { chart: TuViChartData; theme: ChartTheme; onThemeChange: (theme: ChartTheme) => void; onNotice: (message: string, error?: boolean) => void }) {
  const [selected, setSelected] = useState(chart.soulPalaceIndex);
  const [pngBusy, setPngBusy] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const printable = useRef<HTMLDivElement>(null);
  const aspects = useMemo(() => computeLifeAspects(chart), [chart]);
  const overview = useMemo(() => generateOverviewReport(chart), [chart]);
  const fortune = useMemo(() => generateFortuneReport(chart), [chart]);
  const exportPng = async (element: HTMLElement) => {
    setPngBusy(true);
    try { await exportElementToPng(element, chart.thienBan.fullName); onNotice('Đã tải ảnh lá số.'); }
    catch { onNotice('Chưa thể xuất ảnh. Vui lòng thử lại.', true); }
    finally { setPngBusy(false); }
  };
  const exportPdf = async () => {
    if (!printable.current) return;
    setPdfBusy(true);
    try { await exportReportContainerToPdf(printable.current, chart.thienBan.fullName); onNotice('Đã xuất báo cáo PDF.'); }
    catch { onNotice('Chưa thể xuất PDF. Vui lòng thử lại.', true); }
    finally { setPdfBusy(false); }
  };
  return <><TuViGrid chart={chart} theme={theme} onThemeChange={onThemeChange} selectedPalaceIndex={selected} onSelectPalace={setSelected} onExportPng={exportPng} onExportPdf={exportPdf} isExportingPng={pngBusy} isExportingPdf={pdfBusy} />
    <PrintableReport ref={printable} chart={chart} theme={theme} aspects={aspects} overview={overview} fortune={fortune} />
  </>;
}

export default function CoupleComparison({ report, theme, onThemeChange, onNotice }: { report: CoupleReport; theme: ChartTheme; onThemeChange: (theme: ChartTheme) => void; onNotice: (message: string, error?: boolean) => void }) {
  const [tab, setTab] = useState('compare');
  const tabs = [{ id: 'compare', label: 'So sánh cung trọng tâm', icon: Columns2 }, { id: 'a', label: `Lá số của ${report.chartA.thienBan.fullName}`, icon: UserRound }, { id: 'b', label: `Lá số của ${report.chartB.thienBan.fullName}`, icon: UserRound }];
  return <section className="couple-comparison" aria-labelledby="couple-comparison-heading">
    <div className="couple-section-heading"><p className="reading-label">Đặt cạnh nhau để hiểu rõ hơn</p><h2 id="couple-comparison-heading" className="font-serif text-3xl font-semibold">Đối chiếu hai lá số</h2></div>
    <div className="couple-tabs" role="tablist" aria-label="Đối chiếu lá số cặp đôi">
      {tabs.map(({ id, label, icon: Icon }, index) => <button key={id} type="button" role="tab" id={`couple-tab-${id}`} aria-controls={`couple-panel-${id}`} aria-selected={tab === id} tabIndex={tab === id ? 0 : -1} onClick={() => setTab(id)} onKeyDown={e => {
        const next = e.key === 'ArrowRight' ? (index + 1) % 3 : e.key === 'ArrowLeft' ? (index + 2) % 3 : e.key === 'Home' ? 0 : e.key === 'End' ? 2 : null;
        if (next !== null) { e.preventDefault(); setTab(tabs[next].id); document.getElementById(`couple-tab-${tabs[next].id}`)?.focus(); }
      }}><Icon className="h-4 w-4 shrink-0" /><span>{label}</span></button>)}
    </div>
    <div id={`couple-panel-${tab}`} role="tabpanel" aria-labelledby={`couple-tab-${tab}`} tabIndex={0} className="mt-5 outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
      {tab === 'compare' ? <div className="space-y-3">{FOCUS.map(name => <section key={name} className="couple-palace-pair" data-couple-palace={name}>
        <h3 className="font-serif text-xl font-semibold">{name}</h3><div className="couple-palace-columns">
          <PalaceDetail side="A" chart={report.chartA} palace={couplePalace(report.chartA, name)} />
          <PalaceDetail side="B" chart={report.chartB} palace={couplePalace(report.chartB, name)} />
        </div>
      </section>)}</div> : <IndividualChart key={`${tab}-${JSON.stringify(report.input)}`} chart={tab === 'a' ? report.chartA : report.chartB} theme={theme} onThemeChange={onThemeChange} onNotice={onNotice} />}
    </div>
  </section>;
}
