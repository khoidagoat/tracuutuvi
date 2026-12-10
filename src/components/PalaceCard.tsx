'use client';

import React from 'react';
import type { PalaceView, StarView } from '@/lib/tuviTypes';
import MutagenBadge from './MutagenBadge';

export type RelationRole = 'target' | 'opposite' | 'triad' | null;

interface PalaceCardProps {
  palace: PalaceView;
  relationRole: RelationRole;
  isPinned: boolean;
  onSelect: (index: number) => void;
  onHover: (index: number | null) => void;
  onInspectStar?: (star: StarView, palace: PalaceView) => void;
  compact?: boolean;
}

function StarRow({
  star,
  align,
  onClick,
}: {
  star: StarView;
  align: 'left' | 'right';
  onClick?: (e: React.MouseEvent) => void;
}) {
  const isYearlyMutagen = Boolean(star.isYearly && star.mutagen);
  return (
    <button
      type="button"
      onClick={onClick}
      data-source-star={star.mutagenSource}
      title={`${star.name}${star.mutagenSource ? ` · ${star.mutagenSource}` : ''} (${star.element}) — Bấm để tra cứu nhanh`}
      className={`w-full flex flex-wrap items-center gap-1 text-[11px] leading-[1.35] rounded px-0.5 transition hover:bg-amber-500/15 cursor-pointer ${
        align === 'right' ? 'justify-end text-right' : 'justify-start text-left'
      }`}
    >
      {isYearlyMutagen ? (
        <>
          <MutagenBadge mutagen={star.mutagen} yearly />
          {star.mutagenSource && <span className="w-full text-[10px] text-slate-400">{star.mutagenSource}</span>}
        </>
      ) : (
        <>
          <span className="inline-flex items-center gap-1">
            <span style={{ color: `var(--tuvi-${star.element}, ${star.hexDark})` }}
              className={`hover:underline ${star.isYearly ? 'italic underline decoration-dotted underline-offset-2' : ''}`}>
              {star.name}
            </span>
            {star.brightnessShort && (
              <span className="text-[10px] text-slate-400 shrink-0">({star.brightnessShort})</span>
            )}
          </span>
          <MutagenBadge mutagen={star.mutagen} />
        </>
      )}
    </button>
  );
}

export default function PalaceCard({
  palace,
  relationRole,
  onSelect,
  onHover,
  onInspectStar,
  compact = false,
}: PalaceCardProps) {
  const borderClass =
    relationRole === 'target'
      ? 'border-amber-400 ring-1 ring-amber-400/60 bg-[var(--chart-selected)] shadow-[0_0_25px_rgba(251,191,36,0.22)] z-10'
      : relationRole === 'opposite'
      ? 'border-amber-400/75 bg-[var(--chart-opposite)] shadow-[0_0_18px_rgba(251,191,36,0.14)] z-10'
      : relationRole === 'triad'
      ? 'border-amber-500/60 bg-[var(--chart-triad)] shadow-[0_0_16px_rgba(245,158,11,0.1)] z-10'
      : 'border-amber-500/20 bg-[var(--chart-panel)] hover:border-amber-400/45';

  const handleStarClick = (e: React.MouseEvent, star: StarView) => {
    e.stopPropagation();
    onInspectStar?.(star, palace);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(palace.index)}
      onMouseEnter={() => onHover(palace.index)}
      onMouseLeave={() => onHover(null)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(palace.index);
        }
      }}
      aria-label={`Cung ${palace.name} tại ${palace.canChi}`}
      className={`group relative h-full flex flex-col justify-between rounded-xl border p-2 sm:p-2.5 text-left transition-all duration-150 cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
        compact ? 'min-h-[210px]' : 'min-h-[205px] lg:min-h-[225px]'
      } ${borderClass}`}
    >
      {/* Top Bar: Can Chi | Tên Cung (+ Thân) | Quan hệ Tam Phương Tứ Chính */}
      <div>
        <div className="flex items-start justify-between gap-1 border-b border-amber-500/15 pb-1.5">
          <span className="font-mono text-[10px] sm:text-[11px] font-medium text-slate-400 shrink-0">
            {palace.canChi}
          </span>

          <div className="flex flex-wrap items-center justify-center gap-1">
            <span
              className={`font-serif text-xs sm:text-sm font-bold tracking-wide uppercase ${
                palace.isSoulPalace ? 'text-amber-300' : 'text-amber-100'
              }`}
            >
              {palace.name}
            </span>
            {palace.isBodyPalace && (
              <span className="rounded bg-amber-500/25 border border-amber-400/50 px-1 py-0 text-[9px] font-semibold text-amber-200">
                {'<THÂN>'}
              </span>
            )}
          </div>

          <span
            className={`shrink-0 font-mono text-sm font-bold ${palace.isCurrentDecadal ? 'rounded bg-amber-400 px-1 text-slate-950' : 'text-amber-200'}`}
            title={`Đại vận ${palace.decadalStart}–${palace.decadalRange[1]} tuổi`}
          >
            {palace.decadalStart}
          </span>
        </div>

        {/* Chính tinh */}
        <div className="mt-1.5 min-h-[28px] flex flex-col items-center justify-center text-center">
          {palace.majorStars.length === 0 ? (
            <span className="text-[11px] italic text-slate-500">Vô Chính Diệu</span>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5">
              {palace.majorStars.map((star) => {
                return (
                  <button
                    key={star.name}
                    type="button"
                    onClick={(e) => handleStarClick(e, star)}
                    title={`${star.name} (${star.element}${star.dacHamLabel ? ` · ${star.dacHamLabel}` : ''}) — Bấm để tra cứu nhanh`}
                    className="inline-flex items-center gap-1 rounded px-1 py-0.5 transition hover:bg-amber-500/15 cursor-pointer"
                  >
                    <span
                      style={{ color: `var(--tuvi-${star.element}, ${star.hexDark})` }}
                      className="text-xs sm:text-[13px] font-bold tracking-tight hover:underline"
                    >
                      {star.name}
                    </span>
                    {star.brightnessShort && (
                      <span
                        title={star.dacHamLabel || star.brightness}
                        className="text-[10px] font-semibold text-amber-200/80"
                      >
                        ({star.brightnessShort})
                      </span>
                    )}
                    <MutagenBadge mutagen={star.mutagen} />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 2 Cột: Cát tinh bên trái | Hung/Sát tinh bên phải */}
        <div className="mt-1.5 grid grid-cols-2 gap-1.5 border-t border-slate-800/80 pt-1.5">
          <div className="space-y-0.5">
            {palace.leftStars.map((star) => (
              <StarRow
                key={star.name}
                star={star}
                align="left"
                onClick={(e) => handleStarClick(e, star)}
              />
            ))}

          </div>

          <div className="space-y-0.5">
            {palace.rightStars.map((star) => (
              <StarRow
                key={star.name}
                star={star}
                align="right"
                onClick={(e) => handleStarClick(e, star)}
              />
            ))}

          </div>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-3 items-center gap-1 border-t border-amber-500/20 pt-1.5 text-[11px]">
        <span title="Chi năm ứng với Tiểu Hạn tại cung này" className={palace.isAgePalace ? 'font-bold text-sky-300' : 'text-slate-400'}>
          {palace.minorFortuneBranch}
        </span>
        <strong className="text-center text-amber-100">{palace.changsheng12}</strong>
        <span className="text-right text-slate-300" title="Nguyệt Hạn">Th.{palace.monthlyFortune}</span>
      </div>
      {compact && palace.tuanTrietBadges.length > 0 && (
        <div className="mt-1 text-center text-xs font-bold text-amber-200">{palace.tuanTrietBadges.join(' - ').toUpperCase()}</div>
      )}
    </div>
  );
}
