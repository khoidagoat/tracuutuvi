'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, FileText, Grid, LayoutList, Loader2, Moon, Sun, Sparkles, X } from 'lucide-react';
import type { ChartTheme, PalaceView, StarView, TuViChartData } from '@/lib/tuviTypes';
import { getSurroundedIndices } from '@/lib/tuviEngine';
import { getVoidBadgeAnchor, PALACE_GRID } from '@/lib/tuviRules';
import { NGU_HANH_COLORS } from '@/lib/tuvi-mapper';
import minorStarsRaw from '@/data/tuvi/minorStars.json';
import PalaceCard, { type RelationRole } from './PalaceCard';
import ThienBanCenter from './ThienBanCenter';

const minorStarsDict = minorStarsRaw as Record<string, { meaning?: string; category?: string }>;

interface TuViGridProps {
  chart: TuViChartData;
  theme: ChartTheme;
  onThemeChange: (theme: ChartTheme) => void;
  selectedPalaceIndex: number;
  onSelectPalace: (index: number) => void;
  onExportPng: (gridEl: HTMLElement) => Promise<void>;
  onExportPdf: () => Promise<void>;
  isExportingPng?: boolean;
  isExportingPdf?: boolean;
}

const GRID_PLACEMENT = PALACE_GRID.map(({ index, row, col }) => ({
  palaceIndex: index,
  style: { gridColumnStart: col + 1, gridRowStart: row + 1 },
  // Anchors lie on the inner border of the twelve palaces.
  anchor: [Math.max(100, Math.min(300, col * 100 + 50)), Math.max(100, Math.min(300, row * 100 + 50))],
}));
const ANCHOR_BY_INDEX = Object.fromEntries(GRID_PLACEMENT.map(item => [item.palaceIndex, item.anchor]));

const ELEMENT_LEGEND: Array<{ name: keyof typeof NGU_HANH_COLORS }> = [
  { name: 'Kim' },
  { name: 'Mộc' },
  { name: 'Thủy' },
  { name: 'Hỏa' },
  { name: 'Thổ' },
];

export default function TuViGrid({
  chart,
  theme,
  onThemeChange,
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
  const connectionTargets = [surrounded.triadA, surrounded.triadB, surrounded.opposite];
  const boundaryBadges = new Map<string, { x: number; y: number; labels: string[] }>();
  for (const label of ['Tuần', 'Triệt']) {
    const indices = chart.palaces.filter(palace => palace.tuanTrietBadges.includes(label)).map(palace => palace.index);
    const anchor = getVoidBadgeAnchor(indices);
    if (!anchor) continue;
    const { x, y } = anchor;
    const key = `${x}-${y}`;
    const badge = boundaryBadges.get(key) ?? { x, y, labels: [] };
    badge.labels.push(label.toUpperCase());
    boundaryBadges.set(key, badge);
  }

  const mobileOrderedPalaces = useMemo(() => {
    return [...chart.palaces].sort((a, b) => a.decadalStart - b.decadalStart);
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
    <section className="tuvi-theme relative space-y-4" data-chart-theme={theme}
      style={Object.fromEntries(Object.entries(NGU_HANH_COLORS).map(([element, colors]) => [
        `--tuvi-${element}`, theme === 'light' ? colors.hexLight : colors.hexDark,
      ])) as React.CSSProperties}>
      {/* Legend, Export Actions & Interaction Hint */}
      <div className="flex flex-col gap-3 rounded-xl border border-amber-500/20 bg-[var(--chart-panel)] px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          <span className="font-semibold text-amber-200 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            Ngũ hành sao:
          </span>
          {ELEMENT_LEGEND.map(({ name }) => {
            const hex = `var(--tuvi-${name})`;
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
            <div className="inline-flex rounded-lg border border-amber-500/30 p-0.5" role="group" aria-label="Nền lá số">
              {([
                { value: 'dark', label: 'Nền Huyền Học (Tối)', icon: Moon },
                { value: 'light', label: 'Nền Giấy Cổ (Sáng)', icon: Sun },
              ] as const).map(({ value, label, icon: Icon }) => (
                <button key={value} type="button" aria-pressed={theme === value}
                  onClick={() => onThemeChange(value)} disabled={isExportingPng || isExportingPdf}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs transition disabled:opacity-50 ${
                    theme === value ? 'bg-amber-500/20 font-semibold text-amber-200' : 'text-slate-400 hover:text-amber-200'
                  }`}>
                  <Icon className="h-3.5 w-3.5" /><span>{label}</span>
                </button>
              ))}
            </div>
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
            <div className="flex md:hidden items-center rounded-lg border border-slate-700 bg-[var(--chart-center)] p-0.5 text-xs">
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
          data-chart-canvas
          data-chart-theme={theme}
          className="relative min-w-[760px] md:min-w-0 grid grid-cols-4 grid-rows-[repeat(4,minmax(300px,1fr))] gap-2 sm:gap-2.5 rounded-2xl bg-[var(--chart-background)] p-2"
        >
          {GRID_PLACEMENT.map(({ palaceIndex, style }) => {
            const palace = chart.palaces[palaceIndex];
            return (
              <div key={palace.index} style={style}>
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
            <ThienBanCenter thienBan={chart.thienBan} connections={
              <svg viewBox="100 100 200 200" preserveAspectRatio="none" aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-35">
                {connectionTargets.map((index, position) => (
                  <line key={index} x1={pTarget[0]} y1={pTarget[1]}
                    x2={ANCHOR_BY_INDEX[index][0]} y2={ANCHOR_BY_INDEX[index][1]}
                    stroke="#c7a35c" strokeWidth="1" strokeDasharray={position === 2 ? '5 4' : undefined}
                    vectorEffect="non-scaling-stroke" />
                ))}
              </svg>
            } />
          </div>
          {[...boundaryBadges.entries()].map(([key, badge]) => (
            <span key={key} style={{ left: `${badge.x}%`, top: `${badge.y}%` }}
              className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded border-2 border-amber-200 bg-[var(--chart-void-background)] px-2 py-1 text-xs font-extrabold text-[var(--chart-void-text)] shadow-lg">
              {badge.labels.join(' - ')}
            </span>
          ))}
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
            className="w-full max-w-md rounded-2xl border border-amber-400/40 bg-[var(--chart-panel)] p-5 shadow-[0_25px_70px_rgba(0,0,0,0.85)] space-y-3"
          >
            <div className="flex items-start justify-between gap-3 border-b border-amber-500/20 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    style={{ color: `var(--tuvi-${inspectedStar.star.element})` }}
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
                  <strong style={{ color: `var(--tuvi-${inspectedStar.star.element})` }}>{inspectedStar.star.element}</strong> · Đóng tại cung{' '}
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
                      : 'border-slate-800 bg-[var(--chart-center)] text-slate-300'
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
                      : 'border-slate-800 bg-[var(--chart-center)] text-slate-300'
                  }`}
                >
                  <strong className="block text-rose-300 mb-0.5">Khi Bình hòa / Hãm địa:</strong>
                  {inspectedStar.star.tomTatHamDia}
                </div>
              )}

              {!inspectedStar.star.tomTatMieuVuong && !inspectedStar.star.tomTatHamDia && (
                <div className="rounded-xl border border-slate-800 bg-[var(--chart-center)] p-3 text-slate-300">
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
