'use client';

import React from 'react';
import { Activity, Briefcase, Coins, Heart, Users } from 'lucide-react';
import type { LifeAspectScore } from '@/lib/tuviTypes';

interface LifeAspectsRadarProps {
  aspects: LifeAspectScore[];
  onJumpToPalace?: (palaceName: string) => void;
}

const ASPECT_ICONS: Record<LifeAspectScore['key'], React.ReactNode> = {
  career: <Briefcase className="h-3.5 w-3.5 text-amber-300" />,
  wealth: <Coins className="h-3.5 w-3.5 text-emerald-300" />,
  love: <Heart className="h-3.5 w-3.5 text-rose-300" />,
  health: <Activity className="h-3.5 w-3.5 text-sky-300" />,
  network: <Users className="h-3.5 w-3.5 text-indigo-300" />,
};

function getLevelBadgeClass(level: LifeAspectScore['level']): string {
  switch (level) {
    case 'Rất cát lợi':
      return 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40';
    case 'Khá thuận lợi':
      return 'bg-amber-500/20 text-amber-200 border-amber-400/40';
    case 'Trung bình (Có thuận có thử thách)':
      return 'bg-sky-500/15 text-sky-300 border-sky-400/35';
    case 'Nhiều thử thách cần lưu ý':
    default:
      return 'bg-rose-500/20 text-rose-300 border-rose-400/40';
  }
}

function getBarGradient(level: LifeAspectScore['level']): string {
  switch (level) {
    case 'Rất cát lợi':
      return 'from-emerald-500 to-teal-300';
    case 'Khá thuận lợi':
      return 'from-amber-500 to-yellow-300';
    case 'Trung bình (Có thuận có thử thách)':
      return 'from-sky-500 to-cyan-300';
    case 'Nhiều thử thách cần lưu ý':
    default:
      return 'from-rose-500 to-orange-300';
  }
}

export default function LifeAspectsRadar({ aspects, onJumpToPalace }: LifeAspectsRadarProps) {
  const cx = 190;
  const cy = 152;
  const maxR = 92;
  const levels = [0.25, 0.5, 0.75, 1];

  const polarPoint = (idx: number, radius: number): [number, number] => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / aspects.length;
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
  };

  const dataPolygonPoints = aspects
    .map((aspect, idx) => {
      const r = (aspect.score / 100) * maxR;
      const [x, y] = polarPoint(idx, r);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <section className="rounded-2xl border border-amber-500/25 bg-[var(--chart-panel)] p-5 sm:p-6 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]">
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between border-b border-amber-500/15 pb-3.5">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-400">
            Biểu Đồ Chỉ Số Cát Khí
          </span>
          <h2 className="font-serif text-2xl font-semibold text-amber-50">
            5 Khía Cạnh Cuộc Đời
          </h2>
        </div>
        <p className="text-xs text-slate-400">
          Mỗi chỉ số lấy đúng điểm của một cung bên dưới, cùng thang /100 và cùng nhãn đánh giá; không lấy trung bình nhiều cung.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-center">
        {/* SVG Pentagon Radar Chart */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-xl border border-amber-500/15 bg-[var(--chart-center)] p-3">
          <svg viewBox="0 0 380 320" className="w-full max-w-[440px] h-auto overflow-visible" role="img" aria-label="Biểu đồ Radar 5 khía cạnh cuộc đời">
            <defs>
              <radialGradient id="radarFill" cx="50%" cy="50%" r="55%">
                <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#d97706" stopOpacity="0.14" />
              </radialGradient>
            </defs>

            {/* Concentric pentagon rings */}
            {levels.map((lv) => {
              const pts = aspects
                .map((_, idx) => {
                  const [x, y] = polarPoint(idx, maxR * lv);
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                })
                .join(' ');
              return (
                <polygon
                  key={lv}
                  points={pts}
                  fill="none"
                  stroke="rgba(251, 191, 36, 0.16)"
                  strokeWidth={lv === 1 ? 1.2 : 0.8}
                />
              );
            })}

            {/* Radial axis lines */}
            {aspects.map((_, idx) => {
              const [x, y] = polarPoint(idx, maxR);
              return (
                <line
                  key={idx}
                  x1={cx}
                  y1={cy}
                  x2={x}
                  y2={y}
                  stroke="rgba(148, 163, 184, 0.22)"
                  strokeWidth="0.9"
                />
              );
            })}

            {/* Data polygon */}
            <polygon
              points={dataPolygonPoints}
              fill="url(#radarFill)"
              stroke="#fbbf24"
              strokeWidth="2"
              strokeLinejoin="round"
            />

            {/* Data vertices + Axis labels */}
            {aspects.map((aspect, idx) => {
              const [vx, vy] = polarPoint(idx, (aspect.score / 100) * maxR);
              const [lx, ly] = polarPoint(idx, maxR + 24);
              const textAnchor =
                Math.abs(lx - cx) < 12 ? 'middle' : lx > cx ? 'start' : 'end';

              return (
                <g key={aspect.key} aria-label={`${aspect.label}: ${aspect.score}/100 — ${aspect.level}`}>
                  <circle cx={vx} cy={vy} r="4" fill="#fde68a" stroke="#080d1a" strokeWidth="1.5" />
                  <text
                    x={lx}
                    y={ly - 3}
                    textAnchor={textAnchor}
                    fill="currentColor"
                    className="text-amber-100"
                    fontSize="15"
                    fontWeight="600"
                  >
                    {aspect.label.split(' (')[0]}
                    <tspan x={lx} dy={18}>({aspect.relatedPalaces[0]})</tspan>
                  </text>
                  <text
                    x={lx}
                    y={ly + 34}
                    textAnchor={textAnchor}
                    fill="currentColor"
                    className="text-amber-300"
                    fontSize="14"
                    fontWeight="700"
                  >
                    {aspect.score}/100
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* 5 Progress Bars */}
        <div className="lg:col-span-7 space-y-3">
          {aspects.map((aspect) => (
            <div
              key={aspect.key}
              data-radar-palace={aspect.relatedPalaces[0]} data-score={aspect.score} data-level={aspect.level}
              className="rounded-xl border border-slate-800/90 bg-[var(--chart-center)] p-3.5 transition hover:border-amber-500/30"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {ASPECT_ICONS[aspect.key]}
                  <span className="text-sm font-semibold text-amber-50">{aspect.label}</span>
                  <span
                    className={`rounded border px-1.5 py-0 text-[10px] font-semibold ${getLevelBadgeClass(
                      aspect.level
                    )}`}
                  >
                    {aspect.level}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {onJumpToPalace && (
                    <div className="hidden sm:flex items-center gap-1">
                      {aspect.relatedPalaces.map((pName) => (
                        <button
                          key={pName}
                          type="button"
                          onClick={() => onJumpToPalace(pName)}
                          className="rounded bg-[var(--chart-inset)] px-1.5 py-0.5 text-[10px] text-slate-300 hover:bg-amber-500/20 hover:text-amber-200 transition cursor-pointer"
                        >
                          {pName}
                        </button>
                      ))}
                    </div>
                  )}
                  <span className="font-mono text-sm font-bold text-amber-300">{aspect.score}/100</span>
                </div>
              </div>

              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800/90">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${getBarGradient(aspect.level)} transition-all duration-500`}
                  style={{ width: `${aspect.score}%` }}
                />
              </div>

              <p className="mt-1.5 text-xs text-slate-400">{aspect.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
