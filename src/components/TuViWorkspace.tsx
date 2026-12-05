'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Compass, MoonStar, Sparkles } from 'lucide-react';
import type { BirthInput, TuViChartData } from '@/lib/tuviTypes';
import { generateTuViChart, SAMPLE_PRESETS } from '@/lib/tuviEngine';
import {
  computeLifeAspects,
  generateFortuneReport,
  generateOverviewReport,
} from '@/lib/tuviInterpreter';
import { exportElementToPng, exportReportContainerToPdf } from '@/lib/exportUtils';
import BirthChartForm from './BirthChartForm';
import TuViGrid from './TuViGrid';
import LifeAspectsRadar from './LifeAspectsRadar';
import InterpretationPanel, { type TabId } from './InterpretationPanel';
import PrintableReport from './PrintableReport';

const DEFAULT_INPUT: BirthInput = SAMPLE_PRESETS[0].input;

export default function TuViWorkspace() {
  const [formInput, setFormInput] = useState<BirthInput>(DEFAULT_INPUT);
  const [chart, setChart] = useState<TuViChartData | null>(null);
  const [selectedPalaceIndex, setSelectedPalaceIndex] = useState<number>(0);
  const [requestedTab, setRequestedTab] = useState<{ tab: TabId; seq: number } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const printableRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const initialChart = generateTuViChart(DEFAULT_INPUT);
      setChart(initialChart);
      setSelectedPalaceIndex(initialChart.soulPalaceIndex);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể khởi tạo lá số mẫu.');
    }
  }, []);

  const aspects = useMemo(() => (chart ? computeLifeAspects(chart) : []), [chart]);
  const overview = useMemo(() => (chart ? generateOverviewReport(chart) : null), [chart]);
  const fortune = useMemo(() => (chart ? generateFortuneReport(chart) : null), [chart]);

  const handleGenerate = (nextInput: BirthInput) => {
    try {
      setErrorMsg(null);
      setExportNotice(null);
      const nextChart = generateTuViChart(nextInput);
      setChart(nextChart);
      setSelectedPalaceIndex(nextChart.soulPalaceIndex);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `Không thể lập lá số với ngày giờ đã nhập (${err.message}). Vui lòng kiểm tra lại.`
          : 'Không thể lập lá số. Vui lòng kiểm tra lại ngày tháng năm sinh.'
      );
    }
  };

  const handleSelectPalaceFromChart = (index: number) => {
    setSelectedPalaceIndex(index);
  };

  const handleJumpToPalaceByName = (palaceName: string) => {
    if (!chart) return;
    const found = chart.palaces.find((p) => p.name === palaceName);
    if (found) {
      setSelectedPalaceIndex(found.index);
      setRequestedTab((prev) => ({ tab: 'palaces', seq: (prev?.seq ?? 0) + 1 }));
    }
  };

  const handleExportPng = async (gridEl: HTMLElement) => {
    if (!chart) return;
    setIsExportingPng(true);
    setExportNotice(null);
    try {
      await exportElementToPng(gridEl, chart.thienBan.fullName);
      setExportNotice('Đã tải xuống ảnh Lá Số (PNG).');
    } catch (err) {
      setErrorMsg(err instanceof Error ? `Lỗi xuất PNG: ${err.message}` : 'Không thể xuất ảnh PNG.');
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleExportPdf = async () => {
    if (!chart || !printableRef.current) return;
    setIsExportingPdf(true);
    setExportNotice(null);
    try {
      await exportReportContainerToPdf(printableRef.current, chart.thienBan.fullName);
      setExportNotice('Đã xuất báo cáo Luận Giải (PDF) định dạng A4.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? `Lỗi xuất PDF: ${err.message}` : 'Không thể xuất báo cáo PDF.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Mystical Header */}
      <header className="border-b border-amber-500/20 bg-[#070b14]/85 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/40 bg-gradient-to-br from-amber-500/20 to-amber-700/10 shadow-[0_0_20px_rgba(245,158,11,0.2)]">
              <MoonStar className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-wide text-amber-50">
                Huyền Cơ Tử Vi
              </h1>
              <p className="text-[11px] text-amber-300/80 tracking-wider uppercase">
                Lập Lá Số & Luận Giải Đẩu Số Hiện Đại
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-4 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 text-amber-200">
              <Compass className="h-3.5 w-3.5 text-amber-400" />
              <span>Lịch pháp Iztro · vi-VN</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span>Tam Phương Tứ Chính · Luận Giải Đa Tầng</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:py-8">
        <BirthChartForm
          value={formInput}
          onChange={setFormInput}
          onSubmit={handleGenerate}
          errorMsg={errorMsg}
        />

        {exportNotice && (
          <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-200">
            {exportNotice}
          </div>
        )}

        {chart && overview && fortune ? (
          <>
            <TuViGrid
              chart={chart}
              selectedPalaceIndex={selectedPalaceIndex}
              onSelectPalace={handleSelectPalaceFromChart}
              onExportPng={handleExportPng}
              onExportPdf={handleExportPdf}
              isExportingPng={isExportingPng}
              isExportingPdf={isExportingPdf}
            />

            <LifeAspectsRadar
              aspects={aspects}
              onJumpToPalace={handleJumpToPalaceByName}
            />

            <InterpretationPanel
              chart={chart}
              overview={overview}
              fortune={fortune}
              selectedPalaceIndex={selectedPalaceIndex}
              onSelectPalace={setSelectedPalaceIndex}
              requestedTab={requestedTab}
            />

            <PrintableReport
              ref={printableRef}
              chart={chart}
              aspects={aspects}
              overview={overview}
              fortune={fortune}
            />
          </>
        ) : (
          <div className="rounded-2xl border border-amber-500/20 bg-[#0b1222]/80 p-12 text-center text-sm text-amber-200/80">
            Đang an sao lập lá số Tử Vi...
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-10 border-t border-amber-500/15 bg-[#060911] py-6 text-center text-xs text-slate-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-1">
          <p className="font-serif text-sm text-amber-200/80">
            Huyền Cơ Tử Vi — Tinh Hoa Tử Vi Đẩu Số Phương Đông
          </p>
          <p>
            Thuật toán an sao & chuyển đổi Âm Dương lịch chính xác qua thư viện iztro. Nội dung luận giải mang tính tham khảo chiêm nghiệm văn hóa truyền thống.
          </p>
        </div>
      </footer>
    </div>
  );
}
