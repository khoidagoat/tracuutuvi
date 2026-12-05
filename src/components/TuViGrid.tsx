'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Download, FileText, Grid, LayoutList, Loader2, Sparkles } from 'lucide-react';
import type { TuViChartData } from '@/lib/tuviTypes';
import { getSurroundedIndices } from '@/lib/tuviEngine';
import PalaceCard, { type RelationRole } from './PalaceCard';
import ThienBanCenter from './ThienBanCenter';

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

const ELEMENT_LEGEND = [
  { name: 'Kim', color: 'bg-slate-200', text: 'text-slate-200' },
  { name: 'Mộc', color: 'bg-emerald-400', text: 'text-emerald-300' },
  { name: 'Thủy', color: 'bg-sky-400', text: 'text-sky-300' },
  { name: 'Hỏa', color: 'bg-rose-400', text: 'text-rose-400' },
  { name: 'Thổ', color: 'bg-amber-400', text: 'text-amber-300' },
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
  const gridCaptureRef = useRef<HTMLDivElement | null>(null);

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

  return (
    <section className="space-y-4">
      {/* Legend, Export Actions & Interaction Hint */}
      <div className="flex flex-col gap-3 rounded-xl border border-amber-500/20 bg-[#0b1222]/85 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          <span className="font-semibold text-amber-200 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            Ngũ hành sao:
          </span>
          {ELEMENT_LEGEND.map((el) => (
            <span key={el.name} className={`inline-flex items-center gap-1.5 ${el.text}`}>
              <span className={`h-2 w-2 rounded-full ${el.color}`} />
              {el.name}
            </span>
          ))}
          <span className="text-slate-400 hidden xl:inline">
            · (M) Miếu · (V) Vượng · (Đ) Đắc · (L) Lợi · (B) Bình · (H) Hãm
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
    </section>
  );
}
