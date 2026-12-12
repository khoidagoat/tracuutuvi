'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Compass,
  Edit3,
  History,
  Link2,
  MoonStar,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { BirthInput, TuViChartData } from '@/lib/tuviTypes';
import { generateTuViChart, SAMPLE_PRESETS } from '@/lib/tuviEngine';
import {
  computeLifeAspects,
  generateFortuneReport,
  generateOverviewReport,
} from '@/lib/tuviInterpreter';
import { exportElementToPng, exportReportContainerToPdf } from '@/lib/exportUtils';
import {
  deleteSavedChart,
  loadSavedCharts,
  saveChartToHistory,
  serializeInputToQuery,
  type SavedChartItem,
} from '@/lib/tuviShare';
import BirthChartForm, { VIEW_YEAR_CAN_CHI } from './BirthChartForm';
import TuViGrid from './TuViGrid';
import type { ChartTheme } from '@/lib/tuviTypes';
import InterpretationPanel, { type TabId } from './InterpretationPanel';
import PrintableReport from './PrintableReport';
import ChartNavigation from './ChartNavigation';
import {resolveCurrentBirth,saveCurrentBirth,loadPersonalTheme,savePersonalTheme} from '@/lib/tuvi-current-birth';

const DEFAULT_INPUT: BirthInput = SAMPLE_PRESETS[0].input;

interface TuViWorkspaceProps {
  initialChart: TuViChartData;
}

export default function TuViWorkspace({ initialChart }: TuViWorkspaceProps) {
  const [chartTheme, setChartTheme] = useState<ChartTheme>('dark');
  const [formInput, setFormInput] = useState<BirthInput>(DEFAULT_INPUT);
  const [chart, setChart] = useState<TuViChartData>(initialChart);
  const [selectedPalaceIndex, setSelectedPalaceIndex] = useState<number>(initialChart.soulPalaceIndex);
  const [isFormCollapsed, setIsFormCollapsed] = useState<boolean>(false);
  const [requestedTab, setRequestedTab] = useState<{ tab: TabId; seq: number } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const [savedCharts, setSavedCharts] = useState<SavedChartItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);

  const printableRef = useRef<HTMLDivElement | null>(null);
  const historyMenuRef = useRef<HTMLDivElement | null>(null);

  // Read browser storage after hydration and cancel the pending read on unmount.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setSavedCharts(loadSavedCharts());
      setChartTheme(loadPersonalTheme());
      const parsedFromUrl = resolveCurrentBirth(window.location.search);
      if (parsedFromUrl) {
        try {
          const nextChart = generateTuViChart(parsedFromUrl);
          saveCurrentBirth(parsedFromUrl);
          setFormInput(parsedFromUrl);
          setChart(nextChart);
          setSelectedPalaceIndex(nextChart.soulPalaceIndex);
          setIsFormCollapsed(true);
        } catch {
          // Keep the sample chart when shared input cannot be calculated.
        }
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  // Close history dropdown on outside click
  useEffect(() => {
    if (!isHistoryOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (historyMenuRef.current && !historyMenuRef.current.contains(e.target as Node)) {
        setIsHistoryOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isHistoryOpen]);

  const aspects = useMemo(() => computeLifeAspects(chart), [chart]);
  const overview = useMemo(() => generateOverviewReport(chart), [chart]);
  const fortune = useMemo(() => generateFortuneReport(chart), [chart]);

  const syncUrlParams = (input: BirthInput) => {
    if (typeof window === 'undefined') return;
    const qs = serializeInputToQuery(input);
    window.history.replaceState(null, '', `?${qs}`);
  };

  const handleGenerate = (nextInput: BirthInput) => {
    try {
      setErrorMsg(null);
      setExportNotice(null);
      const nextChart = generateTuViChart(nextInput);
      saveCurrentBirth(nextInput);
      setFormInput(nextInput);
      setChart(nextChart);
      setSelectedPalaceIndex(nextChart.soulPalaceIndex);
      setIsFormCollapsed(true);
      syncUrlParams(nextInput);

      const summaryLabel = `${nextChart.thienBan.fullName} · ${nextChart.thienBan.genderText} · ${nextChart.thienBan.solarDateText} (${nextChart.thienBan.fiveElementsClass})`;
      setSavedCharts(saveChartToHistory(nextInput, summaryLabel));
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `Không thể lập lá số với ngày giờ đã nhập (${err.message}). Vui lòng kiểm tra lại.`
          : 'Không thể lập lá số. Vui lòng kiểm tra lại ngày tháng năm sinh.'
      );
    }
  };

  const handleSelectSavedChart = (item: SavedChartItem) => {
    setIsHistoryOpen(false);
    handleGenerate(item.input);
  };

  const handleDeleteSavedChart = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSavedCharts(deleteSavedChart(id));
  };

  const handleCopyShareLink = async () => {
    if (typeof window === 'undefined') return;
    const qs = serializeInputToQuery(formInput);
    const fullUrl = `${window.location.origin}${window.location.pathname}?${qs}`;
    window.history.replaceState(null, '', `?${qs}`);

    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedLink(true);
      setExportNotice('Đã sao chép link lá số vào bộ nhớ tạm.');
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      setExportNotice(`Link lá số: ${fullUrl}`);
    }
  };

  const handleJumpToPalaceByName = (palaceName: string) => {
    const found = chart.palaces.find((p) => p.name === palaceName);
    if (found) {
      setSelectedPalaceIndex(found.index);
      setRequestedTab((prev) => ({ tab: 'palaces', seq: (prev?.seq ?? 0) + 1 }));
    }
  };

  const handleExportPng = async (gridEl: HTMLElement) => {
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
    if (!printableRef.current) return;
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
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/40 bg-gradient-to-br from-amber-500/20 to-amber-700/10 shadow-[0_0_20px_rgba(245,158,11,0.2)]">
              <MoonStar className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-wide text-amber-50">
                Huyền Cơ Tử Vi
              </h1>
              <p className="text-[11px] text-amber-300/80 tracking-wider uppercase hidden sm:block">
                Lập Lá Số & Luận Giải Đẩu Số Hiện Đại
              </p>
            </div>
          </div>

          {/* Header Actions: Saved Charts + Copy Share Link */}
          <div className="flex items-center gap-2">
            <div className="relative" ref={historyMenuRef}>
              <button
                type="button"
                onClick={() => setIsHistoryOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#0c1324] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-amber-400/50 hover:text-amber-200 cursor-pointer"
              >
                <History className="h-3.5 w-3.5 text-amber-400" />
                <span>Lá số đã lưu ({savedCharts.length})</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {isHistoryOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl border border-amber-500/30 bg-[#0b1326] p-2 shadow-[0_20px_50px_rgba(0,0,0,0.85)] z-50">
                  <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-300 border-b border-slate-800">
                    10 Lá Số Tra Cứu Gần Nhất
                  </div>
                  {savedCharts.length === 0 ? (
                    <p className="px-2 py-4 text-center text-xs text-slate-400">
                      Chưa có lá số nào được lưu. Bấm &ldquo;An Sao Lập Lá Số&rdquo; để lưu tự động.
                    </p>
                  ) : (
                    <div className="mt-1 max-h-72 overflow-y-auto space-y-1">
                      {savedCharts.map((item) => (
                        <div
                          key={item.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => handleSelectSavedChart(item)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleSelectSavedChart(item);
                            }
                          }}
                          className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs hover:bg-amber-500/15 transition cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="font-medium text-amber-100 truncate">
                              {item.input.fullName || 'Đương số ẩn danh'}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {item.summaryLabel}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteSavedChart(e, item.id)}
                            aria-label="Xóa lá số đã lưu"
                            className="shrink-0 rounded p-1 text-slate-500 hover:bg-rose-500/20 hover:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-medium text-amber-200 transition hover:bg-amber-500/25 cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-300" />
                  <span className="text-emerald-200">Đã sao chép link</span>
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5 text-amber-300" />
                  <span className="hidden sm:inline">Sao chép link lá số</span>
                  <span className="sm:hidden">Chia sẻ</span>
                </>
              )}
            </button>

            <span className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 text-xs text-amber-200">
              <Compass className="h-3.5 w-3.5 text-amber-400" />
              <span>Iztro · vi-VN</span>
            </span>
          </div>
        </div>
        <ChartNavigation active="individual" input={chart.birthInput} />
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 py-5 sm:px-6 lg:py-6">
        {/* Collapsible Form or Compact Summary Bar */}
        {isFormCollapsed ? (
          <section className="flex flex-col gap-3 rounded-2xl border border-amber-500/30 bg-[#0c1324]/90 px-4 py-3 sm:flex-row sm:items-center sm:justify-between shadow-[0_12px_35px_-15px_rgba(0,0,0,0.75)]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1.5 font-serif text-base font-bold text-amber-100">
                <Sparkles className="h-4 w-4 text-amber-400" />
                {chart.thienBan.fullName}
              </span>
              <span className="rounded-md bg-slate-800/90 px-2 py-0.5 text-xs text-amber-200 font-medium">
                {chart.thienBan.genderText} · {chart.thienBan.fiveElementsClass}
              </span>
              <span className="text-slate-300 text-xs">
                DL: <strong className="text-slate-100">{chart.thienBan.solarDateText}</strong> · ÂL:{' '}
                <strong className="text-amber-300">
                  {String(chart.thienBan.lunarDay).padStart(2, '0')}/
                  {String(chart.thienBan.lunarMonth).padStart(2, '0')}
                  {chart.thienBan.isLeapMonth ? ' (Nhuận)' : ''}/{chart.thienBan.lunarYear}
                </strong>{' '}
                · {chart.thienBan.timeLabel}
              </span>
              <span className="text-xs text-emerald-300 font-medium">
                Xem hạn: {chart.thienBan.viewYear} - {VIEW_YEAR_CAN_CHI(chart.thienBan.viewYear)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsFormCollapsed(false)}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25 cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Sửa thông tin</span>
            </button>
          </section>
        ) : (
          <BirthChartForm
            value={formInput}
            onChange={setFormInput}
            onSubmit={handleGenerate}
            errorMsg={errorMsg}
          />
        )}

        {exportNotice && (
          <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-200">
            {exportNotice}
          </div>
        )}

        <TuViGrid
          theme={chartTheme}
          onThemeChange={theme => { setChartTheme(theme); savePersonalTheme(theme); }}
          chart={chart}
          selectedPalaceIndex={selectedPalaceIndex}
          onSelectPalace={setSelectedPalaceIndex}
          onExportPng={handleExportPng}
          onExportPdf={handleExportPdf}
          isExportingPng={isExportingPng}
          isExportingPdf={isExportingPdf}
        />

        <InterpretationPanel
          theme={chartTheme}
          aspects={aspects}
          onJumpToPalace={handleJumpToPalaceByName}
          key={JSON.stringify(chart.thienBan)}
          chart={chart}
          overview={overview}
          fortune={fortune}
          selectedPalaceIndex={selectedPalaceIndex}
          onSelectPalace={setSelectedPalaceIndex}
          requestedTab={requestedTab}
        />

        <PrintableReport
          ref={printableRef}
          theme={chartTheme}
          chart={chart}
          aspects={aspects}
          overview={overview}
          fortune={fortune}
        />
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
