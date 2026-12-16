'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Edit3, Sparkles } from 'lucide-react';
import type { BirthInput, TuViChartData } from '@/lib/tuviTypes';
import { blankBirth, type BirthDraft } from '@/lib/birth-draft';
import { useSharedChart } from '@/lib/use-shared-chart';
import { generateTuViChart } from '@/lib/tuviEngine';
import {
  computeLifeAspects,
  generateFortuneReport,
  generateOverviewReport,
} from '@/lib/tuviInterpreter';
import { exportElementToPng, exportReportContainerToPdf } from '@/lib/exportUtils';
import {
  saveChartToHistory,
  serializeInputToQuery,
} from '@/lib/tuviShare';
import BirthChartForm, { VIEW_YEAR_CAN_CHI } from './BirthChartForm';
import TuViGrid from './TuViGrid';
import InterpretationPanel, { type TabId } from './InterpretationPanel';
import PrintableReport from './PrintableReport';
import SiteHeader from './SiteHeader';
import { useSiteTheme } from '@/lib/use-site-theme';
import SiteFooter from './SiteFooter';
import {resolveCurrentBirth,saveCurrentBirth} from '@/lib/tuvi-current-birth';

export default function TuViWorkspace({defaultYear}: {defaultYear: number}) {
  const { theme: chartTheme } = useSiteTheme();
  const [formInput, setFormInput] = useState<BirthDraft>(() => blankBirth(defaultYear));
  const [chart, setChart] = useState<TuViChartData | null>(null);
  const [selectedPalaceIndex, setSelectedPalaceIndex] = useState(0);
  const [isFormCollapsed, setIsFormCollapsed] = useState<boolean>(false);
  const [requestedTab, setRequestedTab] = useState<{ tab: TabId; seq: number } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const printableRef = useRef<HTMLDivElement | null>(null);

  const clearSharedBirthQuery = useSharedChart(search => {
    const birth = resolveCurrentBirth(search);
    setErrorMsg(null);
    setExportNotice(null);
    setRequestedTab(null);
    try {
      const next = birth ? generateTuViChart(birth) : null;
      setChart(next);
      setFormInput(birth ?? blankBirth(new Date().getFullYear()));
      setSelectedPalaceIndex(next?.soulPalaceIndex ?? 0);
      setIsFormCollapsed(!!next);
    } catch {
      setChart(null);
      setFormInput(blankBirth(new Date().getFullYear()));
      setIsFormCollapsed(false);
      setErrorMsg('Chưa thể lập lá số từ liên kết. Vui lòng kiểm tra thông tin sinh.');
    }
  });

  const reading = useMemo(() => chart && ({
    aspects: computeLifeAspects(chart),
    overview: generateOverviewReport(chart),
    fortune: generateFortuneReport(chart),
  }), [chart]);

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
      clearSharedBirthQuery();

      const summaryLabel = `${nextChart.thienBan.fullName} · ${nextChart.thienBan.genderText} · ${nextChart.thienBan.solarDateText} (${nextChart.thienBan.fiveElementsClass})`;
      saveChartToHistory(nextInput, summaryLabel);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `Không thể lập lá số với ngày giờ đã nhập (${err.message}). Vui lòng kiểm tra lại.`
          : 'Không thể lập lá số. Vui lòng kiểm tra lại ngày tháng năm sinh.'
      );
    }
  };

  const handleCopyShareLink = async () => {
    if (!chart) return;
    const qs = serializeInputToQuery(chart.birthInput);
    const fullUrl = `${window.location.origin}${window.location.pathname}?${qs}`;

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
    const found = chart?.palaces.find((p) => p.name === palaceName);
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
    if (!printableRef.current || !chart) return;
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
    <div className="tuvi-theme individual-workspace min-h-screen flex flex-col" data-chart-theme={chartTheme}>
      <SiteHeader active="individual" input={chart?.birthInput} shareDisabled={!chart} onShare={handleCopyShareLink} copied={copiedLink} onSelectSavedChart={handleGenerate} />

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 py-5 sm:px-6 lg:py-6">
        {/* Collapsible Form or Compact Summary Bar */}
        {chart && isFormCollapsed ? (
          <section className="flex flex-col gap-3 rounded-2xl border border-amber-500/30 bg-[var(--chart-panel)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between shadow-[0_12px_35px_-15px_rgba(0,0,0,0.75)]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1.5 font-serif text-base font-bold text-amber-100">
                <Sparkles className="h-4 w-4 text-amber-400" />
                {chart.thienBan.fullName}
              </span>
              <span className="rounded-md bg-[var(--chart-inset)] px-2 py-0.5 text-xs text-amber-200 font-medium">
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

        {chart && reading && <>
          <TuViGrid
            theme={chartTheme}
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
            aspects={reading.aspects}
            onJumpToPalace={handleJumpToPalaceByName}
            key={JSON.stringify(chart.thienBan)}
            chart={chart}
            overview={reading.overview}
            fortune={reading.fortune}
            selectedPalaceIndex={selectedPalaceIndex}
            onSelectPalace={setSelectedPalaceIndex}
            requestedTab={requestedTab}
          />

          <PrintableReport
            ref={printableRef}
            theme={chartTheme}
            chart={chart}
            aspects={reading.aspects}
            overview={reading.overview}
            fortune={reading.fortune}
          />
        </>}
      </main>

      <SiteFooter className="mt-10 border-t border-amber-500/15 bg-[var(--chart-center)] px-4 py-6 text-center text-xs leading-6 text-slate-400" />
    </div>
  );
}
