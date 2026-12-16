'use client';
import ReadingBasis from './ReadingBasis';

import { PersonalPalaceDetails } from './PersonalPalaceDetails';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity, ArrowUpRight, Baby, BriefcaseBusiness, Check, CircleAlert, Coins,
  Compass, Heart, House, Landmark, Lightbulb, Map, Network, Sparkles, Users, Waypoints,
} from 'lucide-react';
import type { ChartTheme, CurrentLifeContext, FortuneReport, LifeAspectScore, OverviewReport, StarView, TuViChartData } from '@/lib/tuviTypes';
import { describeStar, generateReadingReport, READING_TOPICS, type ReadingPalace } from '@/lib/tuvi-interpreter';
import { NGU_HANH_COLORS } from '@/lib/tuvi-mapper';
import MutagenBadge from './MutagenBadge';
import Link from 'next/link';
import {personalChartHref} from '@/lib/tuvi-current-birth';
import type {BirthInput} from '@/lib/tuviTypes';
import LifeAspectsRadar from './LifeAspectsRadar';
import ReadingTools from './ReadingTools';
import FortuneSection from './FortuneSection';

export type TabId = 'overview' | 'palaces' | 'fortune' | 'dictionary';
interface InterpretationPanelProps {
  chart: TuViChartData;
  theme: ChartTheme;
  overview: OverviewReport;
  fortune: FortuneReport;
  aspects: LifeAspectScore[];
  selectedPalaceIndex: number;
  onSelectPalace: (index: number) => void;
  onJumpToPalace: (palaceName: string) => void;
  requestedTab?: { tab: TabId; seq: number } | null;
}

const TOPIC_ICONS = {
  menh: Compass, career: BriefcaseBusiness, wealth: Coins, love: Heart,
  parents: Users, siblings: Network, children: Baby, health: Activity,
  home: House, network: Waypoints, roots: Landmark, travel: Map,
};
const CONTENTS = [
  { id: 'overview', title: 'Tổng quan lá số', subtitle: 'Bản Mệnh · Cục · Cách cục', icon: Sparkles },
  ...READING_TOPICS.map(topic => ({ ...topic, icon: TOPIC_ICONS[topic.id as keyof typeof TOPIC_ICONS] })),
  { id: 'fortune', title: 'Vận hạn', subtitle: 'Đại vận & Năm xem hạn', icon: Waypoints },
];

function StarTag({ star, origin }: { star: StarView; origin?: string }) {
  return <span className="reading-star-tag" title={origin}>
    <span style={{ color: `var(--tuvi-${star.element})` }}>{describeStar(star)}</span>
    <MutagenBadge mutagen={star.mutagen} />
    {origin && <span className="text-[10px] text-slate-400">{origin}</span>}
  </span>;
}

function EvidenceStrip({ insight }: { insight: ReadingPalace }) {
  const { palace } = insight;
  const supporting = insight.supports.filter(item => item.star.type !== 'major');
  return <div className="reading-context space-y-4">
    <div>
      <p className="reading-label">Chính tinh tọa thủ</p>
      {insight.isVoChinhDieu
        ? <div className="mt-2 space-y-2">
            <p className="text-sm font-medium">Vô Chính Diệu — mượn chính tinh cung xung chiếu {insight.borrowedStars.map(describeStar).join(' · ') || 'chưa có chính tinh'}.</p>
            <div className="flex flex-wrap gap-2">{insight.borrowedStars.map(star => <StarTag key={star.name} star={star} origin={`Cung ${insight.surroundedPalaces[0].name}`} />)}</div>
          </div>
        : <div className="mt-2 flex flex-wrap gap-2">{palace.majorStars.map(star => <StarTag key={star.name} star={star} />)}</div>}
    </div>
    <div>
      <p className="reading-label">Tứ Hóa & Tuần/Triệt tại cung</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {insight.transformations.map(({ star }) => <span key={star.name} className="reading-star-tag">{star.name}<MutagenBadge mutagen={star.mutagen} /></span>)}
        {palace.tuanTrietBadges.map(name => <span key={name} className="reading-void">{name.toUpperCase()}</span>)}
        {!insight.transformations.length && !palace.tuanTrietBadges.length && <span className="text-xs text-slate-400">Cung này không có Tứ Hóa bản mệnh hoặc Tuần/Triệt trực thủ.</span>}
      </div>
    </div>
    <div className="grid gap-4 xl:grid-cols-2">
      {(['cat', 'hung'] as const).map(polarity => {
        const stars = supporting.filter(item => item.star.polarity === polarity);
        return <div key={polarity}>
          <p className="reading-label">{polarity === 'cat' ? 'Cát tinh hội chiếu' : 'Sát tinh hội chiếu'}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {stars.map(({ star, palace: host, relation }) => <StarTag key={`${host}-${star.name}`} star={star} origin={`${host} · ${relation}`} />)}
            {!stars.length && <span className="text-xs text-slate-400">Chưa có sao nổi bật thuộc nhóm này hội về.</span>}
          </div>
        </div>;
      })}
    </div>
  </div>;
}

function NarrativeList({ title, items, kind }: { title: string; items: string[]; kind: 'positive' | 'caution' | 'advice' }) {
  const Icon = kind === 'positive' ? Check : kind === 'caution' ? CircleAlert : Lightbulb;
  return <div className={`reading-narrative reading-narrative-${kind}`}>
    <h4 className="flex items-center gap-2 text-sm font-semibold"><Icon className="h-4 w-4 shrink-0" />{title}</h4>
    {!items.length && <p className="mt-3 text-sm leading-7 text-slate-400">{kind === 'positive' ? 'Chưa có thêm bằng chứng nổi bật để tách thành một thuận lợi riêng trong cung này.' : 'Chưa có đủ bằng chứng để tách thêm một sức ép riêng; hãy theo dõi điều kiện thực tế thay vì suy đoán bất lợi.'}</p>}
    <ul className="mt-3 space-y-3 text-sm leading-7 text-slate-300">
      {items.map(item => <li key={item} className="flex gap-2"><span aria-hidden="true" className="mt-3 h-1 w-1 shrink-0 rounded-full bg-current" /><span>{item}</span></li>)}
    </ul>
  </div>;
}

function CurrentContext({ context }: { context: CurrentLifeContext | null | undefined }) {
  if (!context) return null;
  return <div className="reading-inset rounded-xl p-4" data-current-context>
    <h4 className="reading-subheading">{context.title}</h4>
    <p className="mt-2 text-sm leading-7 text-slate-300">{context.text}</p>
  </div>;
}

function CausalReading({ findings }: { findings: ReadingPalace['causality'] }) {
  return <div className="space-y-4" data-causal-reading>
    {findings.map(finding => <div key={finding.id} data-causal-rule={finding.id}
      className={`reading-narrative reading-narrative-${finding.tone}`}>
      <h4 className="flex items-start gap-2 text-sm font-semibold">
        {finding.tone === 'positive' ? <Check className="h-4 w-4 shrink-0" /> : <CircleAlert className="h-4 w-4 shrink-0" />}{finding.title}
      </h4>
      <p className="mt-2 text-xs leading-6 text-slate-400"><strong>Cơ sở trên lá số:</strong> {finding.cause}.</p>
      <p className="mt-2 text-sm leading-7 text-slate-300">{finding.effect}</p>
      <p className="mt-2 text-sm leading-7 text-slate-300"><strong>Cách ứng phó:</strong> {finding.advice}</p>
    </div>)}
  </div>;
}

function PalaceReading({ insight, selected, input }: { insight: ReadingPalace; selected: boolean; input:BirthInput }) {
  const { palace, topic } = insight;
  return <section id={`reading-${topic.id}`} data-reading-section data-palace={palace.name}
    aria-labelledby={`heading-${topic.id}`} className="reading-section reading-card" data-selected={selected || undefined}>
    <header className="reading-card-heading">
      <div>
        <h3 id={`heading-${topic.id}`} className=" font-serif text-2xl font-semibold leading-tight text-amber-50">
          {topic.id === 'menh' ? topic.subtitle : topic.title} — Cung {palace.name === 'Tử Nữ' ? 'Tử Tức' : palace.name} tại {palace.canChi}
        </h3>
        {palace.isBodyPalace && <span className="reading-body-badge mt-3 inline-flex">{'<CƯ THÂN>'}</span>}
      </div>
      <div className="reading-score" data-palace-score={palace.name} data-score={insight.palaceScore} data-level={insight.scoreLevel}>
        <div className="flex items-baseline gap-1"><strong className="font-mono text-3xl">{insight.scoreLabel}</strong><span className="text-xs text-slate-400">/100</span></div>
        <span className="mt-1 block text-xs text-slate-400">{insight.scoreLevel}</span>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--chart-inset)]" role="progressbar"
          aria-label={`Điểm cung ${palace.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Number(insight.scoreLabel)}>
          <div className="h-full rounded-full bg-amber-500" style={{ width: `${insight.palaceScore}%` }} />
        </div>
      </div>
    </header>
    {insight.currentContext && <div className="reading-prose"><CurrentContext context={insight.currentContext} /></div>}
    <EvidenceStrip insight={insight} />
    <div className="reading-prose">
      <h4 className="reading-subheading">Luận giải tổng quan</h4>
      <div className="mt-3 space-y-3 text-sm leading-7 text-slate-300">{insight.core.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
      <p className="mt-4 text-sm leading-7 text-slate-300" data-distinct-reading>{insight.readingBasis.paragraphs[1]}</p>
      <ReadingBasis basis={insight.readingBasis}/>
      {palace.name !== 'Phu Thê' && insight.interactions.length > 0 && <div className="mt-4 space-y-3">
        {insight.interactions.map(hit => <div key={hit.id} data-interaction={hit.id} className="reading-inset rounded-xl p-3 text-xs leading-relaxed">
          <strong className="text-amber-200">{hit.title}</strong>
          <p className="mt-1 text-slate-400">{hit.evidence.map(({ star, palace: host, relation }) => `${describeStar(star)} tại ${host} (${relation.toLowerCase()})`).join(' · ')}{palace.tuanTrietBadges.length ? ` · ${palace.tuanTrietBadges.join(', ')} trực thủ` : ''}</p>
        </div>)}
      </div>}
    </div>
    {palace.name === 'Phu Thê' ? <div className="reading-prose">
      <Link data-spouse-cta href={personalChartHref('/ban-doi/',input)} className="inline-flex w-full items-center justify-center rounded-xl border border-amber-500/50 bg-amber-500/15 px-5 py-4 text-center text-sm font-semibold leading-6 text-amber-200 transition hover:bg-amber-500/25">Xem chân dung bạn đời &amp; vận duyên 5 năm →</Link>
    </div> : <>
    {insight.causality.length > 0
      ? <div className="reading-prose"><CausalReading findings={insight.causality} /></div>
      : <div className="reading-prose grid gap-4 xl:grid-cols-2">
          <NarrativeList title="Điểm thuận lợi nổi bật" items={insight.strengths} kind="positive" />
          <NarrativeList title="Thách thức & Lưu ý thực tế" items={insight.challenges} kind="caution" />
        </div>}
    <div className="reading-prose space-y-5">
      <h4 className="reading-subheading">Gợi ý & Định hướng ứng dụng</h4>
      {palace.name === 'Quan Lộc' && <div className="grid gap-3 sm:grid-cols-2" data-career-groups>
        {insight.careers.map(career => <div key={career.name} className="reading-inset rounded-xl p-4">
          <h5 className="flex items-start gap-2 text-sm font-semibold"><ArrowUpRight className="h-4 w-4 shrink-0 text-amber-300" />{career.name}</h5>
          <p className="mt-2 text-xs leading-6 text-slate-400">{career.evidence}.</p>
        </div>)}
      </div>}
      {palace.name === 'Tài Bạch' && <div className="space-y-3" data-finance-modes>
        {insight.financeModes.map(mode => <div key={mode.title} className="reading-inset rounded-xl p-4">
          <h5 className="text-sm font-semibold">{mode.title}</h5><p className="mt-1 text-xs text-amber-200">Cơ sở sao — {mode.evidence}</p>
          <p className="mt-2 text-sm leading-7 text-slate-300">{mode.action}</p>
        </div>)}
      </div>}
      {palace.name === 'Tật Ách' && <div className="space-y-3" data-health-guidance>
        <p className="text-xs leading-relaxed text-slate-400">Ngũ hành gợi cách giữ nhịp sinh hoạt, không thay thế việc thăm khám. Các triệu chứng cần được đánh giá y khoa.</p>
        {insight.health.map(item => <div key={item.element} className="reading-inset rounded-xl p-4">
          <h5 className="text-sm font-semibold">Hành {item.element} — {item.organs}</h5>
          <p className="mt-1 text-xs text-amber-200">{item.evidence}</p><p className="mt-2 text-sm leading-7 text-slate-300">{item.action}</p>
        </div>)}
      </div>}
      {palace.name === 'Điền Trạch' && <PersonalPalaceDetails items={insight.propertyDetails} kind="property" />}
      <NarrativeList title="Hành động nên ưu tiên" items={insight.advice} kind="advice" />
    </div>
    </>}
  </section>;
}

export default function InterpretationPanel({ chart, theme, selectedPalaceIndex, onSelectPalace, onJumpToPalace, requestedTab }: InterpretationPanelProps) {
  const report = useMemo(() => generateReadingReport(chart), [chart]);
  const [active, setActive] = useState('overview');
  const rootRef = useRef<HTMLElement | null>(null);
  const lastRequest = useRef<number | null>(null);
  useEffect(() => {
    const sections = rootRef.current?.querySelectorAll<HTMLElement>('[data-reading-section]') ?? [];
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]) setActive(visible[0].target.id.replace('reading-', ''));
    }, { rootMargin: '-100px 0px -60% 0px' });
    sections.forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, [chart]);
  useEffect(() => {
    if (!requestedTab || requestedTab.seq === lastRequest.current) return;
    lastRequest.current = requestedTab.seq;
    const topic = READING_TOPICS.find(item => chart.palaces[selectedPalaceIndex]?.name === item.palace);
    const id = requestedTab.tab === 'palaces' ? topic?.id : requestedTab.tab === 'fortune' ? 'fortune' : 'overview';
    const frame = requestAnimationFrame(() => {
      document.getElementById(`reading-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (id) setActive(id);
    });
    return () => cancelAnimationFrame(frame);
  }, [requestedTab, selectedPalaceIndex, chart]);
  const matchedPatterns = report.overview.patternNames.filter(pattern => pattern.id);

  return <section ref={rootRef} className="tuvi-theme reading-root" data-chart-theme={theme} aria-label="Luận giải lá số"
    style={Object.fromEntries(Object.entries(NGU_HANH_COLORS).map(([element, colors]) => [`--tuvi-${element}`, theme === 'light' ? colors.hexLight : colors.hexDark])) as React.CSSProperties}>
    <header className="reading-heading">
      <div><p className="reading-label">Bản Mệnh · Cung chức · Vận hạn</p><h2 className="mt-2 font-serif text-3xl font-semibold text-amber-50 sm:text-4xl">Luận giải lá số</h2></div>
      <p className="max-w-md text-sm leading-7 text-slate-400">{chart.thienBan.fullName} · {chart.thienBan.genderText} · {chart.thienBan.nominalAge} tuổi âm<br />Năm xem {chart.thienBan.viewYear} — {chart.thienBan.viewYearCanChi}</p>
    </header>
    <div className="reading-layout">
      <aside className="reading-navigation">
        <nav aria-label="Mục lục luận giải" className="reading-nav">
          <h3 className="mb-3 hidden px-3 text-xs font-semibold uppercase tracking-widest text-slate-400 lg:block">Mục lục</h3>
          <div className="reading-nav-links">
            {CONTENTS.map(item => {
              const Icon = item.icon;
              return <a key={item.id} href={`#reading-${item.id}`} data-reading-link={item.id}
                aria-current={active === item.id ? 'location' : undefined} className="reading-nav-link"
                onClick={() => {
                  setActive(item.id);
                  const palace = chart.palaces.find(p => p.name === ('palace' in item ? item.palace : ''));
                  if (palace) onSelectPalace(palace.index);
                }}>
                <Icon className="h-4 w-4 shrink-0" /><span><strong className="block font-medium">{item.title}</strong><small className="mt-1 block text-[11px] opacity-70">{item.subtitle}</small></span>
              </a>;
            })}
          </div>
        </nav>
      </aside>
      <div className="min-w-0 space-y-6">
        <section id="reading-overview" data-reading-section aria-labelledby="heading-overview" className="reading-section reading-card">
          <header className="reading-card-heading"><div><p className="reading-label">Nền tảng lá số</p><h3 id="heading-overview" className="mt-2 font-serif text-2xl font-semibold text-amber-50">Tổng quan lá số</h3></div><Compass className="h-7 w-7 text-amber-300" /></header>
          <div className="reading-prose">
            <CurrentContext context={report.overview.currentContext} />
            <dl className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                ['Bản Mệnh', `${chart.thienBan.napAm} · ${chart.thienBan.napAmElement}`],
                ['Cục', chart.thienBan.fiveElementsClass], ['Thân cư', chart.thienBan.bodyPalaceName],
              ].map(([label,value]) => <div key={label} className="reading-inset rounded-xl p-4"><dt className="reading-label">{label}</dt><dd className="mt-2 text-sm font-semibold">{value}</dd></div>)}
            </dl>
            <p className="mt-5 text-sm leading-7 text-slate-300">{report.overview.corePersonality}</p>
            <p className="mt-3 text-sm leading-7 text-slate-300">{report.overview.elementAndHarmony}</p>
            <p className="mt-3 text-sm leading-7 text-slate-300">{report.overview.bodyPalaceAnalysis}</p>
            <ReadingBasis basis={report.overview.readingBasis}/>
          </div>
          <div className="reading-prose">
            <h4 className="reading-subheading">Cách cục nổi bật</h4>
            <div className="mt-4 space-y-3">
              {matchedPatterns.map(pattern => <div key={pattern.id} className="reading-inset rounded-xl p-4" data-pattern={pattern.id}>
                <h5 className="text-sm font-semibold text-amber-200">{pattern.name}</h5>
                <p className="mt-2 text-xs leading-6 text-slate-400">Điều kiện trên lá số — {pattern.conditionNote}</p>
                <p className="mt-2 text-sm leading-7 text-slate-300">{pattern.description}</p>
              </div>)}
              {!matchedPatterns.length && <p className="text-sm leading-7 text-slate-400">Lá số không nghiêng hẳn về một cách cục nổi bật. Nét riêng nằm ở các sao tại từng cung và thế hội chiếu.</p>}
            </div>
          </div>
          <div className="reading-prose"><LifeAspectsRadar aspects={report.aspects} onJumpToPalace={onJumpToPalace} /></div>
          <div className="reading-prose"><ReadingTools /></div>
        </section>
        {report.palaces.map(insight => <PalaceReading key={insight.palace.name} input={chart.birthInput} insight={insight} selected={insight.palace.index === selectedPalaceIndex} />)}
        <FortuneSection key={JSON.stringify(chart.birthInput)} chart={chart} />
      </div>
    </div>
  </section>;
}
