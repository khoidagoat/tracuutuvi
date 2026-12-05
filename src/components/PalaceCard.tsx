'use client';

import React from 'react';
import type { PalaceView, StarView } from '@/lib/tuviTypes';
import { getMutagenBadgeStyle } from '@/lib/tuviInterpreter';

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
  const mutagenStyle = star.mutagen ? getMutagenBadgeStyle(star.mutagen) : '';

  return (
    <button
      type="button"
      onClick={onClick}
      title={`${star.name} (${star.element}) — Bấm để tra cứu nhanh`}
      className={`w-full flex items-center gap-1 text-[11px] leading-[1.35] rounded px-0.5 transition hover:bg-amber-500/15 cursor-pointer ${
        align === 'right' ? 'justify-end text-right' : 'justify-start text-left'
      }`}
    >
      <span style={{ color: star.hexDark }} className="truncate hover:underline">
        {star.name}
      </span>
      {star.brightnessShort && (
        <span className="text-[10px] text-slate-400 shrink-0">({star.brightnessShort})</span>
      )}
      {star.mutagen && (
        <span
          className={`rounded px-1 py-0 text-[9px] font-semibold border shrink-0 ${mutagenStyle}`}
        >
          {star.mutagen}
        </span>
      )}
    </button>
  );
}

export default function PalaceCard({
  palace,
  relationRole,
  isPinned,
  onSelect,
  onHover,
  onInspectStar,
  compact = false,
}: PalaceCardProps) {
  const borderClass =
    relationRole === 'target'
      ? 'border-amber-400 ring-1 ring-amber-400/60 bg-[#141f38]/95 shadow-[0_0_25px_rgba(251,191,36,0.22)] z-10'
      : relationRole === 'opposite'
      ? 'border-amber-400/75 bg-[#121c33]/95 shadow-[0_0_18px_rgba(251,191,36,0.14)] z-10'
      : relationRole === 'triad'
      ? 'border-amber-500/60 bg-[#10192e]/95 shadow-[0_0_16px_rgba(245,158,11,0.1)] z-10'
      : 'border-amber-500/20 bg-[#0b1222]/90 hover:border-amber-400/45';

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
      className={`group relative flex flex-col justify-between rounded-xl border p-2 sm:p-2.5 text-left transition-all duration-150 cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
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
                THÂN
              </span>
            )}
          </div>

          <div className="shrink-0 flex items-center gap-1">
            {relationRole === 'target' && (
              <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-bold text-slate-950">
                {isPinned ? 'Đang chọn' : 'Bản cung'}
              </span>
            )}
            {relationRole === 'opposite' && (
              <span className="rounded bg-rose-500/25 border border-rose-400/50 px-1 py-0.5 text-[9px] font-semibold text-rose-200">
                Xung chiếu
              </span>
            )}
            {relationRole === 'triad' && (
              <span className="rounded bg-amber-500/20 border border-amber-400/40 px-1 py-0.5 text-[9px] font-semibold text-amber-200">
                Tam hợp
              </span>
            )}
            {!relationRole && palace.isOriginalPalace && (
              <span className="rounded bg-indigo-500/20 border border-indigo-400/40 px-1 py-0 text-[9px] text-indigo-200">
                Lai Nhân
              </span>
            )}
          </div>
        </div>

        {/* Chính tinh */}
        <div className="mt-1.5 min-h-[28px] flex flex-col items-center justify-center text-center">
          {palace.majorStars.length === 0 ? (
            <span className="text-[11px] italic text-slate-500">Vô Chính Diệu</span>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5">
              {palace.majorStars.map((star) => {
                const mutagenStyle = star.mutagen ? getMutagenBadgeStyle(star.mutagen) : '';
                return (
                  <button
                    key={star.name}
                    type="button"
                    onClick={(e) => handleStarClick(e, star)}
                    title={`${star.name} (${star.element}${star.dacHamLabel ? ` · ${star.dacHamLabel}` : ''}) — Bấm để tra cứu nhanh`}
                    className="inline-flex items-center gap-1 rounded px-1 py-0.5 transition hover:bg-amber-500/15 cursor-pointer"
                  >
                    <span
                      style={{ color: star.hexDark }}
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
                    {star.mutagen && (
                      <span
                        className={`rounded px-1 py-0 text-[9px] font-bold border ${mutagenStyle}`}
                      >
                        Hóa {star.mutagen}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 2 Cột: Cát tinh bên trái | Hung/Sát tinh bên phải */}
        <div className="mt-1.5 grid grid-cols-2 gap-1.5 border-t border-slate-800/80 pt-1.5">
          <div className="space-y-0.5">
            {palace.leftStars.slice(0, 6).map((star) => (
              <StarRow
                key={star.name}
                star={star}
                align="left"
                onClick={(e) => handleStarClick(e, star)}
              />
            ))}
            {palace.leftStars.length > 6 && (
              <div className="text-[10px] text-emerald-300/70">+{palace.leftStars.length - 6} cát tinh</div>
            )}
          </div>

          <div className="space-y-0.5">
            {palace.rightStars.slice(0, 6).map((star) => (
              <StarRow
                key={star.name}
                star={star}
                align="right"
                onClick={(e) => handleStarClick(e, star)}
              />
            ))}
            {palace.rightStars.length > 6 && (
              <div className="text-[10px] text-rose-300/70 text-right">
                +{palace.rightStars.length - 6} sát tinh
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer: Tuần/Triệt, Vòng Trường Sinh, Lưu Niên/Đại Hạn */}
      <div className="mt-2 pt-1.5 border-t border-amber-500/15 flex items-center justify-between gap-1 text-[10px]">
        <div className="flex items-center gap-1 flex-wrap">
          <span className="text-slate-400 font-medium">{palace.changsheng12}</span>
          {palace.tuanTrietBadges.map((b) => (
            <span
              key={b}
              className="rounded bg-slate-950 border border-amber-400/50 px-1 py-0 text-[9px] font-bold text-amber-300"
            >
              {b}
            </span>
          ))}
          {palace.isYearlyPalace && (
            <span className="rounded bg-emerald-500/20 border border-emerald-400/50 px-1 py-0 text-[9px] font-semibold text-emerald-300">
              Lưu Niên
            </span>
          )}
          {palace.isAgePalace && (
            <span className="rounded bg-sky-500/20 border border-sky-400/50 px-1 py-0 text-[9px] font-semibold text-sky-300">
              Tiểu Hạn
            </span>
          )}
        </div>

        <div
          className={`shrink-0 font-mono font-semibold px-1.5 py-0.5 rounded ${
            palace.isCurrentDecadal
              ? 'bg-amber-400/25 text-amber-200 border border-amber-400/50'
              : 'text-amber-300/80'
          }`}
          title={`Đại vận từ ${palace.decadalRange[0]} đến ${palace.decadalRange[1]} tuổi`}
        >
          {palace.decadalRange[0]}–{palace.decadalRange[1]}
        </div>
      </div>
    </div>
  );
}
