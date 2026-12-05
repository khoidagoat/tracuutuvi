'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, FileText, Grid, LayoutList, Loader2, Sparkles, X } from 'lucide-react';
import type { PalaceView, StarView, TuViChartData } from '@/lib/tuviTypes';
import { getSurroundedIndices } from '@/lib/tuviEngine';
import { NGU_HANH_COLORS } from '@/lib/tuvi-mapper';
import minorStarsRaw from '@/data/tuvi/minorStars.json';
import PalaceCard, { type RelationRole } from './PalaceCard';
import ThienBanCenter from './ThienBanCenter';

const minorStarsDict = minorStarsRaw as Record<string, { meaning?: string; category?: string }>;

interface TuViGridProps {
  chart: TuViChartData;
  selectedPalaceIndex: number;
  onSelectPalace: (index: number) => void;
  onExportPng: (gridEl: HTMLElement) => Promise<void>;
  onExportPdf: () => Promise<void>;
  isExportingPng?: boolean;
  isExportingPdf?: boolean;
}

const GRID_PLACEMENT: Array<{
  palaceIndex: number;
  gridClass: string;
  anchor: [number, number];
}> = [
  { palaceIndex: 3, gridClass: 'col-start-1 row-start-1', anchor: [100, 100] },
  { palaceIndex: 4, gridClass: 'col-start-2 row-start-1', anchor: [150, 100] },
  { palaceIndex: 5, gridClass: 'col-start-3 row-start-1', anchor: [250, 100] },
  { palaceIndex: 6, gridClass: 'col-start-4 row-start-1', anchor: [300, 100] },

  { palaceIndex: 2, gridClass: 'col-start-1 row-start-2', anchor: [100, 150] },
  { palaceIndex: 7, gridClass: 'col-start-4 row-start-2', anchor: [300, 150] },

  { palaceIndex: 1, gridClass: 'col-start-1 row-start-3', anchor: [100, 250] },
  { palaceIndex: 8, gridClass: 'col-start-4 row-start-3', anchor: [300, 250] },

  { palaceIndex: 0, gridClass: 'col-start-1 row-start-4', anchor: [100, 300] },
  { palaceIndex: 11, gridClass: 'col-start-2 row-start-4', anchor: [150, 300] },
  { palaceIndex: 10, gridClass: 'col-start-3 row-start-4', anchor: [250, 300] },
  { palaceIndex: 9, gridClass: 'col-start-4 row-start-4', anchor: [300, 300] },
];

const ANCHOR_BY_INDEX: Record<number, [number, number]> = Object.fromEntries(
  GRID_PLACEMENT.map((item) => [item.palaceIndex, item.anchor])
);

const ELEMENT_LEGEND: Array<{ name: keyof typeof NGU_HANH_COLORS }> = [
  { name: 'Kim' },
  { name: 'Mộc' },
  { name: 'Thủy' },
  { name: 'Hỏa' },
  { name: 'Thổ' },
];

export default function TuViGrid({
  chart,
  selectedPalaceIndex,
  onSelectPalace,
  onExportPng,
  onExportPdf,
  isExportingPng = false,
  isExportingPdf = false,
}: TuViGridProps) {
  const [hoveredPalaceIndex, setHoveredPalaceIndex] = useState<number | null>(null);
  const [mobileMode, setMobileMode] = useState<'cards' | 'grid'>('cards');
  const [inspectedStar, setInspectedStar] = useState<{
    star: StarView;
    palaceName: string;
    canChi: string;
  } | null>(null);
  const gridCaptureRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!inspectedStar) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInspectedStar(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectedStar]);

  const activePalaceIndex = hoveredPalaceIndex ?? selectedPalaceIndex;

  const surrounded = useMemo(() => getSurroundedIndices(activePalaceIndex), [activePalaceIndex]);

  const getRelationRole = (palaceIndex: number): RelationRole => {
    if (palaceIndex === surrounded.target) return 'target';
    if (palaceIndex === surrounded.opposite) return 'opposite';
    if (palaceIndex === surrounded.triadA || palaceIndex === surrounded.triadB) return 'triad';
    return null;
  };

  const pTarget = ANCHOR_BY_INDEX[surrounded.target];
  const pOpposite = ANCHOR_BY_INDEX[surrounded.opposite];
  const pTriadA = ANCHOR_BY_INDEX[surrounded.triadA];
  const pTriadB = ANCHOR_BY_INDEX[surrounded.triadB];

  const mobileOrderedPalaces = useMemo(() => {
    const start = chart.soulPalaceIndex;
    return Array.from({ length: 12 }, (_, offset) => chart.palaces[(start + offset) % 12]);
  }, [chart]);

  const handleInspectStar = (star: StarView, palace: PalaceView) => {
    setInspectedStar({
      star,
      palaceName: palace.name,
      canChi: palace.canChi,
    });
  };

  const handlePngClick = async () => {
    if (!gridCaptureRef.current) return;
    if (gridCaptureRef.current.offsetWidth === 0) {
      setMobileMode('grid');
      await new Promise((r) => setTimeout(r, 80));
      try {
        if (gridCaptureRef.current) {
          await onExportPng(gridCaptureRef.current);
        }
      } finally {
        setMobileMode('cards');
      }
      return;
    }
    await onExportPng(gridCaptureRef.current);
  };

  const isHam = inspectedStar?.star.brightnessShort === 'H' || inspectedStar?.star.brightnessShort === 'B';

  return (
    <section className="relative space-y-4">
      {/* Legend, Export Actions & Interaction Hint */}
      <div className="flex flex-col gap-3 rounded-xl border border-amber-500/20 bg-[#0b1222]/85 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          <span className="font-semibold text-amber-200 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            Ngũ hành sao:
          </span>
          {ELEMENT_LEGEND.map(({ name }) => {
            const hex = NGU_HANH_COLORS[name].hexDark;
            return (
              <span key={name} style={{ color: hex }} className="inline-flex items-center gap-1.5 font-medium">
                <span style={{ backgroundColor: hex }} className="h-2 w-2 rounded-full" />
                {name}
              </span>
            );
          })}
          <span className="text-slate-400 hidden xl:inline">
            · Bấm vào bất kỳ sao nào để tra cứu nhanh
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <span className="text-xs text-slate-400">
            Tam Phương Tứ Chính:{' '}
            <strong className="text-amber-300">{chart.palaces[activePalaceIndex]?.name}</strong>
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePngClick}
              disabled={isExportingPng}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-medium text-amber-200 transition hover:bg-amber-500/25 hover:border-amber-300 disabled:opacity-60 cursor-pointer"
            >
              {isExportingPng ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5 text-amber-300" />
              )}
              <span>Tải ảnh Lá Số (PNG)</span>
            </button>

            <button
              type="button"
              onClick={onExportPdf}
              disabled={isExportingPdf}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/25 hover:border-emerald-300 disabled:opacity-60 cursor-pointer"
            >
              {isExportingPdf ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FileText className="h-3.5 w-3.5 text-emerald-300" />
              )}
              <span>Xuất báo cáo Luận Giải (PDF)</span>
            </button>

            {/* Mobile Layout Switcher */}
            <div className="flex md:hidden items-center rounded-lg border border-slate-700 bg-[#080d1a] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setMobileMode('cards')}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 ${
                  mobileMode === 'cards' ? 'bg-amber-500/25 text-amber-200' : 'text-slate-400'
                }`}
              >
                <LayoutList className="h-3.5 w-3.5" />
                <span>12 Cung</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileMode('grid')}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 ${
                  mobileMode === 'grid' ? 'bg-amber-500/25 text-amber-200' : 'text-slate-400'
                }`}
              >
                <Grid className="h-3.5 w-3.5" />
                <span>Lưới 4×4</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Cards View (< md and mobileMode === 'cards') */}
      {mobileMode === 'cards' && (
        <div className="space-y-3 md:hidden">
          <ThienBanCenter thienBan={chart.thienBan} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {mobileOrderedPalaces.map((palace) => (
              <PalaceCard
                key={palace.index}
                palace={palace}
                relationRole={getRelationRole(palace.index)}
                isPinned={selectedPalaceIndex === palace.index}
                onSelect={onSelectPalace}
                onHover={setHoveredPalaceIndex}
                onInspectStar={handleInspectStar}
                compact
              />
            ))}
          </div>
        </div>
      )}

      {/* Traditional 4x4 Grid (Always on md+, or on mobile when mobileMode === 'grid') */}
      <div className={`${mobileMode === 'grid' ? 'block overflow-x-auto pb-2' : 'hidden md:block'}`}>
        <div
          ref={gridCaptureRef}
          className="relative min-w-[760px] md:min-w-0 grid grid-cols-4 grid-rows-4 gap-2 sm:gap-2.5 rounded-2xl bg-[#070b14] p-2"
        >
          {GRID_PLACEMENT.map(({ palaceIndex, gridClass }) => {
            const palace = chart.palaces[palaceIndex];
            return (
              <div key={palace.index} className={gridClass}>
                <PalaceCard
                  palace={palace}
                  relationRole={getRelationRole(palace.index)}
                  isPinned={selectedPalaceIndex === palace.index}
                  onSelect={onSelectPalace}
                  onHover={setHoveredPalaceIndex}
                  onInspectStar={handleInspectStar}
                />
              </div>
            );
          })}

          <div className="col-start-2 col-span-2 row-start-2 row-span-2">
            <ThienBanCenter thienBan={chart.thienBan} />
          </div>

          <svg
            viewBox="0 0 400 400"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full z-20"
          >
            <defs>
              <linearGradient id="tamHopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.45" />
              </linearGradient>
            </defs>

            <polygon
              points={`${pTarget[0]},${pTarget[1]} ${pTriadA[0]},${pTriadA[1]} ${pTriadB[0]},${pTriadB[1]}`}
              fill="rgba(251, 191, 36, 0.04)"
              stroke="url(#tamHopGrad)"
              strokeWidth="1.75"
              vectorEffect="non-scaling-stroke"
            />

            <line
              x1={pTarget[0]}
              y1={pTarget[1]}
              x2={pOpposite[0]}
              y2={pOpposite[1]}
              stroke="rgba(251, 113, 133, 0.68)"
              strokeWidth="1.75"
              strokeDasharray="6 4"
              vectorEffect="non-scaling-stroke"
            />

            <circle cx={pTarget[0]} cy={pTarget[1]} r="4" fill="#fbbf24" />
            <circle cx={pOpposite[0]} cy={pOpposite[1]} r="3.5" fill="#fb7185" />
            <circle cx={pTriadA[0]} cy={pTriadA[1]} r="3" fill="#f59e0b" />
            <circle cx={pTriadB[0]} cy={pTriadB[1]} r="3" fill="#f59e0b" />
          </svg>
        </div>
      </div>

      {/* Star Quick-Lookup Popover */}
      {inspectedStar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
          onClick={() => setInspectedStar(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Tra cứu sao ${inspectedStar.star.name}`}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-amber-400/40 bg-[#0b1326] p-5 shadow-[0_25px_70px_rgba(0,0,0,0.85)] space-y-3"
          >
            <div className="flex items-start justify-between gap-3 border-b border-amber-500/20 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    style={{ color: inspectedStar.star.hexDark }}
                    className="font-serif text-2xl font-bold"
                  >
                    {inspectedStar.star.name}
                  </span>
                  {inspectedStar.star.brightnessShort && (
                    <span className="rounded-md border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-200">
                      {inspectedStar.star.dacHamLabel || inspectedStar.star.brightness} ({inspectedStar.star.brightnessShort})
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-slate-400">
                  Ngũ hành:{' '}
                  <strong style={{ color: inspectedStar.star.hexDark }}>{inspectedStar.star.element}</strong> · Đóng tại cung{' '}
                  <strong className="text-amber-200">
                    {inspectedStar.palaceName} ({inspectedStar.canChi})
                  </strong>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setInspectedStar(null)}
                aria-label="Đóng tra cứu sao"
                className="rounded-lg border border-slate-700/80 p-1.5 text-slate-400 hover:border-amber-400/50 hover:text-amber-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {inspectedStar.star.tuKhoa.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {inspectedStar.star.tuKhoa.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-200"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            )}

            <div className="space-y-2.5 text-xs leading-relaxed">
              {inspectedStar.star.tomTatMieuVuong && (
                <div
                  className={`rounded-xl border p-3 ${
                    !isHam
                      ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100'
                      : 'border-slate-800 bg-[#080d1a] text-slate-300'
                  }`}
                >
                  <strong className="block text-emerald-300 mb-0.5">Khi Miếu / Vượng / Đắc địa:</strong>
                  {inspectedStar.star.tomTatMieuVuong}
                </div>
              )}

              {inspectedStar.star.tomTatHamDia && (
                <div
                  className={`rounded-xl border p-3 ${
                    isHam
                      ? 'border-rose-400/40 bg-rose-500/10 text-rose-100'
                      : 'border-slate-800 bg-[#080d1a] text-slate-300'
                  }`}
                >
                  <strong className="block text-rose-300 mb-0.5">Khi Bình hòa / Hãm địa:</strong>
                  {inspectedStar.star.tomTatHamDia}
                </div>
              )}

              {!inspectedStar.star.tomTatMieuVuong && !inspectedStar.star.tomTatHamDia && (
                <div className="rounded-xl border border-slate-800 bg-[#080d1a] p-3 text-slate-300">
                  {minorStarsDict[inspectedStar.star.name]?.meaning ??
                    `Sao thuộc hành ${inspectedStar.star.element}, mang ý nghĩa: ${
                      inspectedStar.star.tuKhoa.join(', ') || 'phụ tinh trợ lực trên lá số'
                    }.`}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
