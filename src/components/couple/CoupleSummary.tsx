'use client';

import { useRef } from 'react';
import { Download, Heart, Link2, Loader2 } from 'lucide-react';
import type { CoupleReport } from '@/lib/tuvi-couple';
import type { ChartTheme } from '@/lib/tuviTypes';

export default function CoupleSummary({ report, theme = 'dark', onShare, onExport, exporting }: { report: CoupleReport; theme?: ChartTheme; onShare: () => void; onExport: (element: HTMLElement) => Promise<void>; exporting: boolean }) {
  const capture = useRef<HTMLDivElement>(null);
  return <section aria-labelledby="couple-summary-heading" className="couple-result-wrap">
    <div ref={capture} className="couple-summary-card" data-couple-summary>
      <div className="couple-summary-masthead"><span>HUYỀN CƠ TỬ VI</span><span>Tình duyên & Hôn nhân · {report.input.year}</span></div>
      <div className="couple-summary-top">
        <div className="couple-summary-people">
          <h2 id="couple-summary-heading" className="sr-only">Kết quả tương hợp cặp đôi</h2>
          {[report.chartA, report.chartB].map((chart, index) => <div key={index} className="couple-summary-person">
            <span className="reading-label">NGƯỜI {index === 0 ? 'A' : 'B'}</span>
            <h3 className="font-serif text-3xl font-semibold sm:text-4xl">{chart.thienBan.fullName}</h3>
            <p>{chart.thienBan.lunarYear} · {chart.thienBan.yearlyCanChi} · {chart.thienBan.genderText}</p><p>{chart.thienBan.napAm} · {chart.thienBan.fiveElementsClass}</p>
          </div>)}
          <Heart className="couple-summary-heart h-6 w-6" aria-hidden="true" />
        </div>
        <div className="couple-score" role="img" aria-label={`Tương hợp bản mệnh: ${report.baseCompatibilityScore} trên 100, ${report.label}`}>
          <svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="69" fill="none" stroke={theme === 'light' ? '#d7c7aa' : '#334155'} strokeWidth="3" /><circle cx="80" cy="80" r="69" fill="none" stroke="#bd9850" strokeWidth="4" strokeLinecap="round" pathLength="100" strokeDasharray={`${report.baseCompatibilityScore} 100`} /></svg>
          <div><span className="reading-label max-w-24 text-center uppercase">Tương hợp bản mệnh</span><strong data-couple-total>{report.baseCompatibilityScore}</strong><span>/100</span></div>
        </div>
      </div>
      <div className="couple-summary-verdict flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-serif text-2xl font-semibold text-amber-200">{report.label}</p>
          <p className="mt-3 text-sm leading-7 text-slate-300">{report.summary}</p>
        </div>
        <div data-couple-year className="reading-inset shrink-0 rounded-xl px-4 py-3 text-center">
          <p className="text-xs font-medium">Nhịp vận năm {report.input.year}: <strong className="whitespace-nowrap font-mono text-sm text-amber-200">{report.yearlyFortuneScore}/100</strong></p>
          <p className="mt-1 text-xs leading-5 text-slate-300">{report.yearlyFortuneLabel}</p>
        </div>
      </div>
      <div className="couple-aspects">
        {report.aspects.map(aspect => <div key={aspect.id} data-couple-aspect={aspect.id}>
          <div className="flex items-center justify-between gap-3 text-xs"><span>{aspect.label}</span><strong className="shrink-0 font-mono text-amber-200">{aspect.score}<span className="text-slate-400">/100</span></strong></div>
          <div className="couple-aspect-track mt-2" role="progressbar" aria-label={aspect.label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={aspect.score} aria-valuetext={`${aspect.score} trên 100, ${aspect.level}. ${aspect.explanation}`}><span style={{ width: `${aspect.score}%` }} /></div>
        </div>)}
      </div>
      <p className="couple-summary-footnote">Điểm số là thang tổng hợp định lượng từ các yếu tố Tử Vi để dễ đối chiếu, nên đọc kèm luận giải chi tiết bên dưới.</p>
    </div>
    <div className="couple-summary-actions"><p className="text-xs leading-6 text-slate-400">Lưu một góc nhìn, mở thêm một cuộc trò chuyện.</p><div className="flex flex-wrap gap-2">
      <button type="button" onClick={onShare} className="couple-button"><Link2 className="h-4 w-4" />Sao chép link cặp đôi</button>
      <button type="button" disabled={exporting} onClick={() => { if (capture.current) void onExport(capture.current); }} className="couple-button couple-button-primary">{exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}Tải ảnh thẻ kết quả (PNG)</button>
    </div></div>
  </section>;
}
