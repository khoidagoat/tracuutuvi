'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowDown, Heart, Sparkles } from 'lucide-react';
import type { CoupleReport } from '@/lib/tuvi-couple';
import MutagenBadge from '../MutagenBadge';

export default function CoupleReading({ report }: { report: CoupleReport }) {
  const [active, setActive] = useState('overview');
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const sections = root.current?.querySelectorAll('[data-couple-chapter]') ?? [];
    const observer = new IntersectionObserver(entries => {
      const first = entries.filter(entry => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (first) setActive(first.target.id.replace('couple-reading-', ''));
    }, { rootMargin: '-120px 0px -50% 0px' });
    sections.forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, [report]);
  return <section ref={root} className="reading-root couple-reading" aria-labelledby="couple-reading-heading">
    <div className="reading-heading"><div><p className="reading-label">Bảy chương · Đọc trọn vẹn miễn phí</p><h2 id="couple-reading-heading" className="mt-2 font-serif text-3xl font-semibold">Hiểu nhau, để cùng vun đắp</h2></div><Heart className="h-6 w-6 text-amber-300" /></div>
    <div className="reading-layout">
      <aside className="reading-navigation"><nav className="reading-nav" aria-label="Mục lục luận giải cặp đôi"><p className="reading-label mb-3 hidden px-3 lg:block">MỤC LỤC LUẬN GIẢI</p><div className="reading-nav-links">
        {report.chapters.map((chapter, index) => <a key={chapter.id} href={`#couple-reading-${chapter.id}`} className="reading-nav-link" aria-current={active === chapter.id ? 'location' : undefined} onClick={() => setActive(chapter.id)}>
          <span className="couple-chapter-number">{String(index + 1).padStart(2, '0')}</span><span><strong className="block font-medium">{chapter.title}</strong><small className="mt-1 block text-[11px] opacity-70">{chapter.subtitle}</small></span>
        </a>)}
      </div></nav></aside>
      <div className="min-w-0 space-y-5">{report.chapters.map((chapter, index) => <section key={chapter.id} id={`couple-reading-${chapter.id}`} data-couple-chapter={chapter.id} className="reading-card reading-section" aria-labelledby={`couple-heading-${chapter.id}`}>
        <header className="reading-card-heading"><div><p className="reading-label">CHƯƠNG {String(index + 1).padStart(2, '0')} · {chapter.subtitle}</p><h3 id={`couple-heading-${chapter.id}`} className="mt-2 font-serif text-2xl font-semibold text-amber-50">{chapter.title}</h3></div><Sparkles className="h-5 w-5 shrink-0 text-amber-300" /></header>
        <div className="reading-prose space-y-4">{chapter.paragraphs.map((paragraph, i) => <p key={i} className="text-sm leading-7 text-slate-300">{paragraph}</p>)}</div>
        {chapter.id === 'overview' && <div className="reading-prose"><details className="reading-inset rounded-xl p-4">
          <summary className="cursor-pointer text-sm font-medium text-amber-200">Cách tính điểm & 5 tầng đối chiếu</summary>
          <p className="mt-4 text-xs leading-6 text-slate-400">Mỗi tầng được chấm 0–100 theo các liên hệ được nêu dưới đây. Điểm tổng là tổng điểm tầng nhân trọng số, làm tròn và giới hạn trong 48–95. Các chỉ số /10 là đối chiếu riêng từng khía cạnh, không phải phép chia điểm tổng cho 10.</p>
          <div className="mt-4 space-y-4">{report.layers.map(layer => <div key={layer.id}><div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold"><span>{layer.title} · {layer.weight}%</span><span className="font-mono text-amber-200">{layer.score.toFixed(1)}/100</span></div><ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-6 text-slate-400">{layer.evidence.map((item, i) => <li key={i}>{item}</li>)}</ul></div>)}</div>
          <p className="mt-4 text-xs leading-6 text-slate-400">Điểm gốc: {report.weightedScore.toFixed(1)}. Tỷ trọng 20% + 20% + 25% + 20% + 15%. Lục hợp và Nhị hợp là cùng một nhóm sáu cặp Địa Chi, chỉ tính một lần. Các quy tắc dùng để tham khảo văn hóa, chưa được hiệu chỉnh theo dữ liệu thực nghiệm.</p>
        </details></div>}
        {chapter.id === 'personality' && <div className="reading-prose"><div className="reading-inset overflow-hidden rounded-xl"><table className="couple-overlay-table"><caption className="sr-only">Năm cặp cung vị đối chiếu</caption><thead><tr><th scope="col">Đối chiếu</th><th scope="col">Địa chi A ↔ B</th><th scope="col">Liên hệ</th></tr></thead><tbody>{report.overlays.map(item => <tr key={item.label}><th scope="row">{item.label}</th><td>{item.palaceA.earthlyBranch} ↔ {item.palaceB.earthlyBranch}</td><td>{item.relation}</td></tr>)}</tbody></table></div></div>}
        {chapter.id === 'cross' && <div className="reading-prose space-y-6">{(['A', 'B'] as const).map(side => <div key={side} className="space-y-3" data-cross-direction={side}>
          <h4 className="flex items-center gap-2 text-sm font-semibold text-amber-200"><ArrowDown className="h-4 w-4" />{side === 'A' ? report.chartA.thienBan.fullName : report.chartB.thienBan.fullName} → {side === 'A' ? report.chartB.thienBan.fullName : report.chartA.thienBan.fullName}</h4>
          {report.crossTransformations.filter(item => item.from === side).map(item => <article key={item.mutagen} data-cross-mutagen={`${side}-${item.mutagen}`} className="reading-inset rounded-xl p-4">
            <div className="flex flex-wrap items-center gap-2"><MutagenBadge mutagen={item.mutagen} /><span className="text-xs font-semibold text-amber-200">{item.star} · {item.palaceName} tại {item.earthlyBranch}</span></div>
            <p className="mt-3 text-sm leading-7 text-slate-300">{item.paragraph}</p>
          </article>)}
        </div>)}</div>}
        {chapter.evidence.length > 0 && <div className="reading-prose"><details className="reading-inset rounded-xl p-4"><summary className="cursor-pointer text-xs font-medium text-slate-400">Căn cứ trên hai lá số</summary><ul className="mt-3 list-disc space-y-2 pl-4 text-xs leading-6 text-slate-400">{chapter.evidence.map((text, i) => <li key={i}>{text}</li>)}</ul></details></div>}
      </section>)}</div>
    </div>
  </section>;
}
