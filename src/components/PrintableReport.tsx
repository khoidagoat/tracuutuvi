'use client';

import React, { forwardRef } from 'react';
import type {
  ChartTheme,
  FortuneReport,
  LifeAspectScore,
  OverviewReport,
  TuViChartData,
} from '@/lib/tuviTypes';
import { generateReadingReport } from '@/lib/tuvi-interpreter';

interface PrintableReportProps {
  chart: TuViChartData;
  theme: ChartTheme;
  aspects: LifeAspectScore[];
  overview: OverviewReport;
  fortune: FortuneReport;
}

/**
 * Off-screen A4-proportioned report container rendered with light parchment styling
 * and segmented into discrete `[data-pdf-block]` sections so PDF pagination never cuts
 * a section or palace card in half.
 */
const PrintableReport = forwardRef<HTMLDivElement, PrintableReportProps>(function PrintableReport(
  { chart, theme, fortune },
  ref
) {
  const { palaces, aspects, overview } = generateReadingReport(chart);
  // Group 12 palaces (starting from Mệnh) into pairs for clean A4 blocks
  const orderedPalaces = Array.from({ length: 12 }, (_, offset) => {
    const idx = (chart.soulPalaceIndex + offset) % 12;
    return palaces.find(item => item.palace.index === idx)!;
  });

  const palacePairs: Array<typeof orderedPalaces> = [];
  for (let i = 0; i < orderedPalaces.length; i += 2) {
    palacePairs.push(orderedPalaces.slice(i, i + 2));
  }

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-chart-theme={theme}
      className="tuvi-report fixed left-[-15000px] top-0 w-[794px] text-slate-900 p-6 space-y-5 pointer-events-none"
    >
      {/* Block 1: Header + Thiên Bàn + 5 Aspects */}
      <div data-pdf-block className="rounded-xl border border-amber-700/30 bg-[var(--report-background)] p-5 space-y-4">
        <div className="border-b border-amber-700/25 pb-3 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-700">
              Huyền Cơ Tử Vi · Báo Cáo Luận Giải
            </p>
            <h1 className="font-serif text-3xl font-bold text-slate-900 mt-0.5">
              Lá Số Tử Vi: {chart.thienBan.fullName}
            </h1>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-semibold text-amber-800">
              Xem hạn {chart.thienBan.viewYear} ({chart.thienBan.viewYearCanChi})
            </p>
            <p>{chart.thienBan.nominalAge} tuổi âm · {chart.thienBan.genderText}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs bg-amber-50/70 rounded-lg border border-amber-700/20 p-3.5">
          <div className="space-y-1">
            <p><strong>Dương lịch:</strong> {chart.thienBan.solarDateText}</p>
            <p>
              <strong>Âm lịch:</strong> {String(chart.thienBan.lunarDay).padStart(2, '0')}/
              {String(chart.thienBan.lunarMonth).padStart(2, '0')}
              {chart.thienBan.isLeapMonth ? ' (Nhuận)' : ''}/{chart.thienBan.lunarYear} ({chart.thienBan.yearlyCanChi})
            </p>
            <p><strong>Giờ sinh:</strong> {chart.thienBan.timeLabel} ({chart.thienBan.timeRange})</p>
            <p><strong>Âm Dương:</strong> {chart.thienBan.yinYangHarmony}</p>
          </div>
          <div className="space-y-1">
            <p><strong>Bản mệnh:</strong> {chart.thienBan.napAm} ({chart.thienBan.napAmElement})</p>
            <p><strong>Lai nhân cung:</strong> {chart.thienBan.originalPalaceName}</p>
            <p><strong>Cục:</strong> {chart.thienBan.fiveElementsClass}</p>
            <p><strong>Tương quan:</strong> {chart.thienBan.elementRelation}</p>
            <p><strong>Mệnh chủ / Thân chủ:</strong> {chart.thienBan.soulStar} / {chart.thienBan.bodyStar} (cư {chart.thienBan.bodyPalaceName})</p>
          </div>
        </div>

        <div>
          <h2 className="font-serif text-lg font-bold text-amber-900 mb-2">
            Chỉ Số 5 Khía Cạnh Cuộc Đời
          </h2>
          <div className="grid grid-cols-5 gap-2">
            {aspects.map((a) => (
              <div key={a.key} className="rounded-lg border border-amber-700/20 bg-white p-2 text-center">
                <div className="text-[11px] font-semibold text-slate-700">{a.label}</div>
                <div className="text-lg font-bold text-amber-700">{a.score}/100</div>
                <div className="text-[10px] text-slate-500">{a.level}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Block 2: Overview & Patterns */}
      <div data-pdf-block className="rounded-xl border border-amber-700/30 bg-white p-5 space-y-3">
        <h2 className="font-serif text-xl font-bold text-amber-900 border-b border-amber-700/20 pb-2">
          I. Tổng Quan Bản Mệnh & Cách Cục
        </h2>
        {overview.currentContext && <p className="text-xs leading-relaxed"><strong>{overview.currentContext.title}:</strong> {overview.currentContext.text}</p>}
        <div className="flex flex-wrap gap-2">
          {overview.patternNames.map((pat) => (
            <div key={pat.name} className="rounded-lg border border-amber-700/25 bg-amber-50 px-3 py-1.5 text-xs">
              <strong className="text-amber-900">{pat.name}:</strong>{' '}
              <span className="text-slate-700">{pat.description}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-800 leading-relaxed">{overview.elementAndHarmony}</p>
        <p className="text-xs text-slate-800 leading-relaxed">{overview.corePersonality}</p>
        <p className="text-xs text-slate-700 leading-relaxed">{overview.bodyPalaceAnalysis}</p>

        <div className="grid grid-cols-3 gap-3 pt-1 text-xs">
          <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3">
            <strong className="text-emerald-900 block mb-1">Điểm mạnh</strong>
            <ul className="space-y-1 text-slate-700 list-disc pl-4">
              {overview.narrative.strengths.map((s, idx) => (
                <li key={idx}>{s}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg bg-rose-50 border border-rose-200 p-3">
            <strong className="text-rose-900 block mb-1">Thách thức</strong>
            <ul className="space-y-1 text-slate-700 list-disc pl-4">
              {overview.narrative.challenges.map((c, idx) => (
                <li key={idx}>{c}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg bg-amber-50 border border-amber-200 p-3">
            <strong className="text-amber-900 block mb-1">Lời khuyên</strong>
            <ul className="space-y-1 text-slate-700 list-disc pl-4">
              {overview.narrative.advice.map((a, idx) => (
                <li key={idx}>{a}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Block 3: Yearly & Decadal Fortune */}
      <div data-pdf-block className="rounded-xl border border-amber-700/30 bg-white p-5 space-y-3">
        <h2 className="font-serif text-xl font-bold text-amber-900 border-b border-amber-700/20 pb-2">
          II. Vận Hạn Đại Vận & Năm {fortune.viewYear} ({fortune.viewYearCanChi})
        </h2>
        <p className="text-xs text-slate-800 leading-relaxed">
          <strong>Đại vận {fortune.currentDecadalRange[0]}–{fortune.currentDecadalRange[1]} tuổi:</strong>{' '}
          {fortune.decadalAnalysis}
        </p>
        <p className="text-xs text-slate-800 leading-relaxed">
          <strong>Tiểu vận năm {fortune.viewYear}:</strong> {fortune.yearlyAnalysis}
        </p>
        <div className="grid grid-cols-3 gap-3 text-xs pt-1">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <strong className="text-amber-900 block mb-1">Định hướng Công việc</strong>
            <p className="text-slate-700 leading-relaxed">{fortune.guidance.work}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <strong className="text-emerald-900 block mb-1">Quản trị Tài chính</strong>
            <p className="text-slate-700 leading-relaxed">{fortune.guidance.finance}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <strong className="text-sky-900 block mb-1">Chăm sóc Sức khỏe</strong>
            <p className="text-slate-700 leading-relaxed">{fortune.guidance.health}</p>
          </div>
        </div>
      </div>

      {/* Blocks 4..9: 12 Palaces grouped in pairs so no palace card ever splits across pages */}
      {palacePairs.map((pair, pairIdx) => (
        <div key={pairIdx} data-pdf-block className="space-y-3">
          {pairIdx === 0 && (
            <h2 className="font-serif text-xl font-bold text-amber-900 border-b border-amber-700/20 pb-1">
              III. Luận Giải Chi Tiết 12 Cung Chức
            </h2>
          )}
          <div className="grid grid-cols-1 gap-3">
            {pair.map((item) => (
              <div
                key={item.palace.index}
                className="rounded-xl border border-amber-700/25 bg-white p-4 space-y-2"
              >
                <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-base font-bold text-amber-900">
                      {item.palaceMeta.name} ({item.palace.canChi})
                    </span>
                    {item.palace.isBodyPalace && (
                      <span className="rounded bg-amber-100 border border-amber-400 px-1.5 py-0 text-[10px] font-bold text-amber-900">
                        AN THÂN
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-semibold text-amber-800">
                    Cát khí: {item.palaceScore}/100 · {item.scoreLevel} · Đại vận {item.palace.decadalRange[0]}–{item.palace.decadalRange[1]}
                  </span>
                </div>

                <p className="text-[11px] text-slate-600">
                  <strong>Chính tinh:</strong>{' '}
                  {item.palace.majorStars.map((s) => `${s.name}${s.brightnessShort ? `(${s.brightnessShort})` : ''}${s.mutagen ? ` Hóa ${s.mutagen}` : ''}`).join(', ') || 'Vô Chính Diệu'}{' '}
                  | <strong>Cát tinh:</strong> {item.palace.leftStars.map((s) => `${s.name}${s.mutagenSource ? ` (${s.mutagenSource})` : ''}${s.mutagen && !s.isYearly ? ` Hóa ${s.mutagen}` : ''}`).join(', ') || 'Ít'}{' '}
                  | <strong>Sát tinh:</strong> {item.palace.rightStars.map((s) => `${s.name}${s.mutagenSource ? ` (${s.mutagenSource})` : ''}${s.mutagen && !s.isYearly ? ` Hóa ${s.mutagen}` : ''}`).join(', ') || 'Ít'}
                </p>
                {item.currentContext && <p className="text-xs leading-relaxed text-slate-700"><strong>{item.currentContext.title}:</strong> {item.currentContext.text}</p>}
                {item.causality.map(finding => <p key={finding.id} className="text-xs leading-relaxed text-slate-700"><strong>{finding.title}:</strong> {finding.cause}. {finding.effect} {finding.advice}</p>)}
                <p className="text-xs text-slate-800 leading-relaxed">{item.core.join(" ")}</p>
                <div className="grid grid-cols-3 gap-2 text-[11px] pt-1">
                  <div className="rounded bg-emerald-50/80 p-2 text-slate-700">
                    <strong className="text-emerald-900">Điểm mạnh:</strong> {item.strengths[0]}
                  </div>
                  <div className="rounded bg-rose-50/80 p-2 text-slate-700">
                    <strong className="text-rose-900">Thách thức:</strong> {item.challenges[0]}
                  </div>
                  <div className="rounded bg-amber-50/80 p-2 text-slate-700">
                    <strong className="text-amber-900">Lời khuyên:</strong> {item.advice[0]}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      {palaces.filter(item=>item.partnerDetails.length||item.propertyDetails.length).map(item=><React.Fragment key={`depth-${item.palace.index}`}>
        <div data-pdf-block className="rounded-xl border border-amber-700/25 bg-white p-5 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-amber-900">Phân tích chuyên sâu · {item.palace.name}</h2>
          {[...item.partnerDetails,...item.propertyDetails].map(detail=><div key={detail.id} className="space-y-1 text-xs leading-relaxed text-slate-700">
            <strong>{detail.title}</strong><p>{detail.text}</p>
          </div>)}
        </div>
        {item.loveTiming && <div data-pdf-block className="rounded-xl border border-amber-700/25 bg-white p-5 space-y-3 text-xs leading-relaxed text-slate-700">
          <h2 className="font-serif text-xl font-semibold text-amber-900">Nhịp tình duyên {item.loveTiming[0].year}–{item.loveTiming.at(-1)!.year}</h2>
          {item.loveTiming.map(row=><p key={row.year}><strong>{row.year} · {row.level}{row.highlighted?' · Năm nổi bật':''}</strong> {row.explanation} {row.guidance}</p>)}
        </div>}
      </React.Fragment>)}
    </div>
  );
});

export default PrintableReport;
