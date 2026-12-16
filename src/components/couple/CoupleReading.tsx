'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Heart, Lightbulb, Sparkles, TriangleAlert } from 'lucide-react';
import type { CoupleReport, CoupleScore } from '@/lib/tuvi-couple';
import type { CoupleNarrativePoint } from '@/lib/tuvi-couple-narrative';
import MutagenBadge from '../MutagenBadge';
import ReadingBasis from '../ReadingBasis';

function InsightBlock({ points, kind }: { points: CoupleNarrativePoint[]; kind: 'compatible' | 'frictions' }) {
  const positive = kind === 'compatible';
  const Icon = positive ? Check : TriangleAlert;
  return <div className={`couple-insight-block couple-insight-${kind}`} data-chapter-block={kind}>
    <h4><Icon className="h-4 w-4 shrink-0" aria-hidden="true" />{positive ? 'Hợp nhau ở điểm nào' : 'Khắc & Dễ lệch pha ở điểm nào'}</h4>
    <ul>{points.map(point => <li key={point.id} data-narrative-point={point.id}>
      <h5>{point.title}</h5>{point.text.split(/\n\n+/).map((paragraph, index) => <p key={index} className={index ? "mt-3" : undefined}>{paragraph}</p>)}
    </li>)}</ul>
  </div>;
}

function ChapterScore({ item }: { item: CoupleScore }) {
  const title = item.id === 'foundation' ? 'Nền tảng' : item.id === 'home' ? 'Gia đạo'
    : item.id === 'children' ? 'Con cái' : item.label;
  return <div data-chapter-score={item.id} className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs">
    <strong className="text-amber-200">{title}: {item.score}/100</strong>
    <span className="text-slate-300">{item.level}</span>
  </div>;
}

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
      <div className="min-w-0 space-y-5">{report.chapters.map((chapter, index) => {
        const points = chapter.id === 'advice' ? chapter.rules : [...chapter.compatible, ...chapter.frictions];
        const evidence = [...new Set([...chapter.evidence, ...points.flatMap(point => point.evidence)])];
        return <section key={chapter.id} id={`couple-reading-${chapter.id}`} data-couple-chapter={chapter.id} className="reading-card reading-section" aria-labelledby={`couple-heading-${chapter.id}`}>
          <header className="reading-card-heading"><div><p className="reading-label">CHƯƠNG {String(index + 1).padStart(2, '0')} · {chapter.subtitle}</p><h3 id={`couple-heading-${chapter.id}`} className="mt-2 font-serif text-2xl font-semibold text-amber-50">{chapter.title}</h3>
            {chapter.id !== 'advice' && chapter.scores.map(item => <ChapterScore key={item.id} item={item} />)}
          </div><Sparkles className="h-5 w-5 shrink-0 text-amber-300" /></header>
          <div className="couple-chapter-body">
            <div className="mb-5 space-y-3 text-sm leading-7 text-slate-300" data-distinct-reading>{chapter.readingBasis.paragraphs.map((text,i)=><p key={i}>{text}</p>)}</div>
            {chapter.id === 'advice' ? <div className="couple-insight-block couple-insight-compatible">
              <ul>{chapter.rules.map(rule => <li key={rule.id} data-narrative-point={rule.id}>
                <h5>{rule.title}</h5>{rule.text.split(/\n\n+/).map((paragraph, index) => <p key={index} className={index ? "mt-3" : undefined}>{paragraph}</p>)}
              </li>)}</ul>
            </div> : <>
            <p className="couple-chapter-opening" data-chapter-opening>{chapter.opening}</p>
            <div className="couple-insight-grid"><InsightBlock kind="compatible" points={chapter.compatible} /><InsightBlock kind="frictions" points={chapter.frictions} /></div>
            <div className="couple-reconciliation" data-chapter-reconciliation><h4><Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />Gợi ý dung hòa</h4><p>{chapter.reconciliation}</p></div>
            </>}
            <ReadingBasis basis={chapter.readingBasis}>
              <h4 className="mt-4 font-semibold">Căn cứ trên hai lá số</h4>
              {evidence.length > 0 && <ul className="mt-3 list-disc space-y-2 pl-4 text-xs leading-6 text-slate-400">{evidence.map((text, i) => <li key={i}>{text}</li>)}</ul>}
              {chapter.id === 'year' && <p className="mt-3 text-xs leading-6 text-slate-400">
                Lưu Niên và Tiểu Hạn cho thấy nhịp thuận nghịch của năm, giúp hai người chọn lúc tiến xa hoặc kiên nhẫn giữ hòa khí.
              </p>}
              {chapter.id === 'overview' && <div className="mt-4 space-y-3">
                <h4 className="text-sm font-semibold text-amber-200">Sáu phương diện hòa hợp</h4>
                <p className="text-xs leading-6 text-slate-400">Nền tảng của hai người cần được nhìn cùng cách yêu, cách trò chuyện và khả năng cùng lo toan cuộc sống.</p>
                <ul className="space-y-1 text-xs leading-6">{report.aspects.map(item =>
                  <li key={item.id} className="flex justify-between gap-2"><span>{item.label}</span>
                    <span className="shrink-0 font-mono">{item.score}/100</span></li>)}</ul>
                <p className="text-sm font-semibold text-amber-200">Tương hợp bản mệnh: {report.baseCompatibilityScore}/100</p>
                <h4 className="text-sm font-semibold">Các cung sao đối chiếu</h4>
                {report.layers.map(layer => <div key={layer.id} className="reading-inset rounded-lg p-3">
                  <p className="text-xs font-semibold">{layer.title}</p>
                  <ul className="mt-2 list-disc pl-4 text-xs leading-6 text-slate-400">{layer.evidence.map((item, i) => <li key={i}>{item}</li>)}</ul>
                </div>)}
              </div>}
              {chapter.id === 'personality' && <div className="reading-inset mt-4 overflow-hidden rounded-xl"><table className="couple-overlay-table"><caption className="sr-only">Năm cặp cung vị đối chiếu</caption><thead><tr><th scope="col">Đối chiếu</th><th scope="col">Địa chi A ↔ B</th><th scope="col">Liên hệ</th></tr></thead><tbody>{report.overlays.map(item => <tr key={item.label}><th scope="row">{item.label}</th><td>{item.palaceA.earthlyBranch} ↔ {item.palaceB.earthlyBranch}</td><td>{item.relation}</td></tr>)}</tbody></table></div>}
              {chapter.id === 'cross' && <div className="mt-4 space-y-5">{(['A', 'B'] as const).map(side => <div key={side} data-cross-direction={side}>
                <h4 className="mb-3 text-sm font-semibold text-amber-200">{side === 'A' ? report.chartA.thienBan.fullName : report.chartB.thienBan.fullName} → {side === 'A' ? report.chartB.thienBan.fullName : report.chartA.thienBan.fullName}</h4>
                <div className="grid gap-2 sm:grid-cols-2">{report.crossTransformations.filter(item => item.from === side).map(item => <div key={item.mutagen} data-cross-mutagen={`${side}-${item.mutagen}`} className="reading-inset flex flex-wrap items-center gap-2 rounded-lg p-3"><MutagenBadge mutagen={item.mutagen} /><span className="text-xs text-slate-300">{item.star} · {item.palaceName} tại {item.earthlyBranch}</span></div>)}</div>
              </div>)}</div>}
            </ReadingBasis>
          </div>
        </section>;
      })}</div>
    </div>
  </section>;
}
