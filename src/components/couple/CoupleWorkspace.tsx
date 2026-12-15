'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Heart } from 'lucide-react';
import { generateCoupleReport, type CoupleReport } from '@/lib/tuvi-couple';
import { parseCoupleQuery, sampleCouple, serializeCoupleQuery, type CoupleInput } from '@/lib/tuvi-couple-input';
import { NGU_HANH_COLORS } from '@/lib/tuvi-mapper';
import { exportElementToPng } from '@/lib/exportUtils';
import SiteHeader from '../SiteHeader';
import { useSiteTheme } from '@/lib/use-site-theme';
import SiteFooter from '../SiteFooter';
import CoupleForm from './CoupleForm';
import CoupleSummary from './CoupleSummary';
import CoupleComparison from './CoupleComparison';
import CoupleReading from './CoupleReading';

function blankCouple(year: number): CoupleInput {
  const input = sampleCouple(year);
  return { ...input, personA: { ...input.personA, fullName: '' }, personB: { ...input.personB, fullName: '' } };
}

export default function CoupleWorkspace({ defaultYear }: { defaultYear: number }) {
  const [input, setInput] = useState(() => blankCouple(defaultYear));
  const [report, setReport] = useState<CoupleReport | null>(null);
  const { theme } = useSiteTheme();
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState<{ message: string; error?: boolean } | null>(null);
  const [shareFallback, setShareFallback] = useState('');
  const results = useRef<HTMLDivElement>(null);
  const restoredSearch = useRef<string | null>(null);

  useEffect(() => {
    let frame = 0;
    const restore = () => {
      const search = window.location.search;
      cancelAnimationFrame(frame);
      if (restoredSearch.current === search) return;
      frame = requestAnimationFrame(() => {
        restoredSearch.current = search;
        const parsed = parseCoupleQuery(search);
        setError(null);
        setShareFallback('');
        setNotice(null);
        if (parsed.status === 'valid') {
          setInput(parsed.input);
          try { setReport(generateCoupleReport(parsed.input)); }
          catch (err) { setReport(null); setError(err instanceof Error ? err.message : 'Chưa thể lập lá số từ liên kết.'); }
        } else {
          setInput(blankCouple(new Date().getFullYear()));
          setReport(null);
          if (parsed.status === 'invalid') setError(parsed.error);
        }
        setReady(true);
      });
    };
    restore();
    window.addEventListener('popstate', restore);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('popstate', restore); };
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), notice.error ? 7000 : 4500);
    return () => clearTimeout(timer);
  }, [notice]);

  const notify = (message: string, isError = false) => setNotice({ message, error: isError });
  const generate = () => {
    try {
      const next = generateCoupleReport(input);
      setInput(next.input);
      setReport(next);
      setError(null);
      setShareFallback('');
      const url = `${window.location.pathname}?${serializeCoupleQuery(next.input)}`;
      if (window.location.search !== `?${serializeCoupleQuery(next.input)}`) window.history.pushState(null, '', url);
      restoredSearch.current = window.location.search;
      requestAnimationFrame(() => { results.current?.focus({ preventScroll: true }); results.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    } catch (err) { setError(err instanceof Error ? err.message : 'Chưa thể lập lá số. Hãy kiểm tra lại thông tin hai người.'); }
  };
  const share = async () => {
    if (!report) return;
    const url = `${window.location.origin}${window.location.pathname}?${serializeCoupleQuery(report.input)}`;
    try { await navigator.clipboard.writeText(url); setShareFallback(''); notify('Đã sao chép link'); }
    catch { setShareFallback(url); notify('Chọn và sao chép liên kết bên dưới để chia sẻ.'); }
  };
  const exportSummary = async (element: HTMLElement) => {
    if (!report) return;
    setExporting(true);
    try { await exportElementToPng(element, `${report.chartA.thienBan.fullName}-${report.chartB.thienBan.fullName}`, 'cap-doi'); notify('Đã tải ảnh thẻ kết quả cặp đôi.'); }
    catch { notify('Chưa thể tải ảnh. Vui lòng thử lại.', true); }
    finally { setExporting(false); }
  };
  const dirty = report !== null && JSON.stringify(input) !== JSON.stringify(report.input);
  return <div className="tuvi-theme couple-workspace" data-chart-theme={theme} style={Object.fromEntries(Object.entries(NGU_HANH_COLORS).map(([element, colors]) => [`--tuvi-${element}`, theme === 'light' ? colors.hexLight : colors.hexDark])) as CSSProperties}>
    <SiteHeader active="couple" onShare={share} shareDisabled={!report} />
    <main className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
      <section className="couple-hero" aria-labelledby="couple-page-heading">
        <div><p className="couple-eyebrow"><span />Hai lá số · Một hành trình</p><h1 id="couple-page-heading" className="font-serif">Lá số cặp đôi<span>Tình duyên & Hôn nhân</span></h1><p className="couple-hero-description">Có những điều chỉ rõ hơn khi đặt hai người cạnh nhau. Cùng nhìn lại cách yêu, những khác biệt và điều có thể vun đắp cho một cuộc sống chung.</p></div>
        <div className="couple-hero-aside"><div className="couple-orbits" aria-hidden="true"><span>A</span><Heart className="h-6 w-6" /><span>B</span></div><p>Hiểu mình. Hiểu người.<br /><strong>Cùng chọn cách đồng hành.</strong></p><span className="couple-free-label">7 chương luận giải · Miễn phí trọn vẹn</span></div>
      </section>
      <CoupleForm input={input} onChange={next => { setInput(next); setError(null); }} onSubmit={generate} error={error} dirty={dirty} />
      <div ref={results} tabIndex={-1} className="couple-results outline-none" aria-label="Kết quả lá số cặp đôi">
        {report ? <>
          <CoupleSummary report={report} theme={theme} onShare={() => void share()} onExport={exportSummary} exporting={exporting} />
          {shareFallback && <div className="couple-share-fallback"><label htmlFor="couple-share-url" className="text-sm font-medium">Liên kết cặp đôi</label><textarea id="couple-share-url" readOnly value={shareFallback} onFocus={e => e.currentTarget.select()} rows={3} /></div>}
          <CoupleComparison key={JSON.stringify(report.input)} report={report} theme={theme} onNotice={notify} />
          <CoupleReading key={`reading-${JSON.stringify(report.input)}`} report={report} />
        </> : ready && <div className="couple-empty"><Heart className="mx-auto h-6 w-6 text-amber-300" /><p className="mt-3 font-serif text-xl">Mỗi người một lá số. Cùng nhau một câu chuyện.</p><p className="mt-2 text-xs leading-6 text-slate-400">Điền thông tin của hai người hoặc chọn mẫu thử để bắt đầu.</p></div>}
      </div>
    </main>
    <SiteFooter className="couple-footer" />
    {notice && <div role={notice.error ? 'alert' : 'status'} className="couple-toast" data-error={notice.error || undefined}>{notice.message}</div>}
  </div>;
}
