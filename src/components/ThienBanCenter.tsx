'use client';

import React from 'react';
import { Compass, Sparkles } from 'lucide-react';
import type { ThienBanSummary } from '@/lib/tuviTypes';
import { getElementColorClass, getMutagenBadgeStyle } from '@/lib/tuviInterpreter';

interface ThienBanCenterProps {
  thienBan: ThienBanSummary;
  connections?: React.ReactNode;
}

export default function ThienBanCenter({ thienBan, connections }: ThienBanCenterProps) {
  const menhEl = getElementColorClass(thienBan.napAmElement);
  const cucEl = getElementColorClass(thienBan.cucElement);

  return (
    <div className="relative flex h-full flex-col justify-between rounded-xl border border-amber-500/30 bg-[var(--chart-center, #080e1c)] p-4 sm:p-5 shadow-[inset_0_0_50px_rgba(245,158,11,0.06)] overflow-hidden">
      {/* Subtle mystical corner ornaments */}
      <div className="pointer-events-none absolute inset-2 rounded-lg border border-amber-500/10" />
      <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-amber-500/5 blur-2xl" />
      <div className="pointer-events-none absolute -left-10 -bottom-10 h-36 w-36 rounded-full bg-indigo-500/10 blur-2xl" />

      {connections}

      {/* Header */}
      <div className="relative z-10 text-center border-b border-amber-500/20 pb-3">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-300">
          <Compass className="h-3 w-3" />
          <span>Thiên Bàn Tử Vi</span>
        </div>

        <h3 className="mt-2 font-serif text-xl sm:text-2xl font-bold text-amber-50 tracking-wide">
          {thienBan.fullName}
        </h3>

        <div className="mt-1 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="rounded-md bg-[var(--chart-inset, #1e293b)] px-2 py-0.5 text-amber-200 font-medium">
            {thienBan.genderText} · {thienBan.zodiac}
          </span>
          <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-amber-300 font-medium">
            {thienBan.yinYangHarmony}
          </span>
        </div>
      </div>

      {/* Body rows */}
      <div className="relative z-10 my-3 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs">
        <div className="space-y-1.5">
          <div className="flex justify-between gap-2 border-b border-slate-800/70 pb-1">
            <span className="text-slate-400">Dương lịch:</span>
            <span className="font-medium text-slate-100">{thienBan.solarDateText}</span>
          </div>
          <div className="flex justify-between gap-2 border-b border-slate-800/70 pb-1">
            <span className="text-slate-400">Âm lịch:</span>
            <span className="font-medium text-amber-200 text-right">
              {String(thienBan.lunarDay).padStart(2, '0')}/{String(thienBan.lunarMonth).padStart(2, '0')}
              {thienBan.isLeapMonth ? ' (Nhuận)' : ''}/{thienBan.lunarYear}
            </span>
          </div>
          <div className="flex justify-between gap-2 border-b border-slate-800/70 pb-1">
            <span className="text-slate-400">Giờ sinh:</span>
            <span className="font-medium text-slate-200 text-right">
              {thienBan.timeLabel} ({thienBan.timeRange})
            </span>
          </div>
          <dl className="grid grid-cols-2 gap-1 rounded border border-amber-500/20 bg-[var(--chart-center, #080e1c)] p-2" aria-label="Tứ Trụ Can Chi">
            {([
              ['Năm', thienBan.fourPillars.year], ['Tháng', thienBan.fourPillars.month],
              ['Ngày', thienBan.fourPillars.day], ['Giờ', thienBan.fourPillars.hour],
            ]).map(([label, value]) => (
              <div key={label}>
                <dt className="text-[10px] text-slate-400" title={label === 'Tháng' ? 'Can Chi tháng âm lịch' : undefined}>{label}</dt>
                <dd className="font-semibold text-emerald-200">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between gap-2 border-b border-slate-800/70 pb-1">
            <span className="text-slate-400">Bản mệnh:</span>
            <span className={`font-semibold text-right ${menhEl.text}`}>
              {thienBan.napAm} ({thienBan.napAmElement})
            </span>
          </div>
          <div className="flex justify-between gap-2 border-b border-slate-800/70 pb-1">
            <span className="text-slate-400">Cục:</span>
            <span className={`font-semibold text-right ${cucEl.text}`}>{thienBan.fiveElementsClass}</span>
          </div>
          <div className="flex justify-between gap-2 border-b border-slate-800/70 pb-1">
            <span className="text-slate-400">Mệnh chủ:</span>
            <span className="font-medium text-amber-100">{thienBan.soulStar}</span>
          </div>
          <div className="flex justify-between gap-2 border-b border-slate-800/70 pb-1">
            <span className="text-slate-400">Thân chủ:</span>
            <span className="font-medium text-amber-100">
              {thienBan.bodyStar} (cư {thienBan.bodyPalaceName})
            </span>
          </div>
          <div className="flex justify-between gap-2 border-b border-slate-800/70 pb-1">
            <span className="text-slate-400">Cân lượng</span>
            <span className="whitespace-nowrap font-semibold text-amber-200"
              title={`Năm ${thienBan.boneWeight.yearChi} + tháng ${thienBan.boneWeight.monthChi} + ngày ${thienBan.boneWeight.dayChi} + giờ ${thienBan.boneWeight.hourChi} chỉ`}>
              {thienBan.boneWeight.label}
            </span>
          </div>
          <div className="flex justify-between gap-2 border-b border-slate-800/70 pb-1">
            <span className="text-slate-400">Lai nhân cung</span>
            <span className="font-medium text-amber-100">{thienBan.originalPalaceName}</span>
          </div>
        </div>
      </div>

      {/* Footer: Quan hệ Mệnh Cục + Xem hạn năm */}
      <div className="relative z-10 space-y-2 border-t border-amber-500/20 pt-2.5 text-[11px]">
        <div className="flex flex-wrap items-center justify-between gap-1 text-slate-300">
          <span className="text-slate-400">{thienBan.yinYangNote}</span>
          <span className="text-amber-300 font-medium">{thienBan.elementRelation}</span>
        </div>

        <div className="rounded-lg border border-amber-500/20 bg-amber-500/[0.06] p-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 font-semibold text-amber-200">
              <Sparkles className="h-3 w-3 text-amber-400" />
              Xem hạn {thienBan.viewYear} ({thienBan.viewYearCanChi}) · {thienBan.nominalAge} tuổi âm
            </span>
            <span className="text-slate-300">
              Đại vận: <strong className="text-amber-300">{thienBan.currentDecadalRange[0]}–{thienBan.currentDecadalRange[1]}</strong> ({thienBan.currentDecadalPalace})
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] text-slate-400">Lưu Tứ Hóa:</span>
            {thienBan.yearlyMutagen.map((m) => (
              <span
                key={`${m.mutagen}-${m.star}`}
                className={`rounded border px-1.5 py-0 text-[10px] font-medium ${getMutagenBadgeStyle(m.mutagen)}`}
              >
                {m.star} · Hóa {m.mutagen}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
