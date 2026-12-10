'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Bot,
  Briefcase,
  CheckCircle2,
  Coins,
  Compass,
  Grid2x2,
  Layers,
  Lightbulb,
  Loader2,
  Sparkles,
  Star,
} from 'lucide-react';
import type {
  FortuneReport,
  OverviewReport,
  StructuredNarrative,
  TuViChartData,
} from '@/lib/tuviTypes';
import {
  getAllMajorStarsDict,
  getAllMinorStarsDict,
  getElementColorClass,
  getMutagenBadgeStyle,
  interpretPalace,
} from '@/lib/tuviInterpreter';

interface InterpretationPanelProps {
  chart: TuViChartData;
  overview: OverviewReport;
  fortune: FortuneReport;
  selectedPalaceIndex: number;
  onSelectPalace: (index: number) => void;
  requestedTab?: { tab: TabId; seq: number } | null;
}

export type TabId = 'overview' | 'palaces' | 'fortune' | 'dictionary';

function renderInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-amber-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function StreamedInsightView({ content }: { content: string }) {
  const lines = content.split('\n');
  return (
    <div className="rounded-lg border border-slate-800 bg-[#070b14]/90 p-4 text-xs sm:text-sm text-slate-200 space-y-1.5 leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={idx} className="font-serif text-base sm:text-lg font-bold text-amber-300 pt-1">
              {trimmed.slice(4)}
            </h4>
          );
        }
        if (trimmed.startsWith('- ')) {
          return (
            <div key={idx} className="flex gap-2 pl-2">
              <span className="text-amber-400">•</span>
              <span>{renderInlineBold(trimmed.slice(2))}</span>
            </div>
          );
        }
        if (trimmed.startsWith('_') && trimmed.endsWith('_') && trimmed.length > 2) {
          return (
            <p key={idx} className="text-[11px] italic text-slate-400 pt-1">
              {trimmed.slice(1, -1)}
            </p>
          );
        }
        return <p key={idx}>{renderInlineBold(trimmed)}</p>;
      })}
    </div>
  );
}

function NarrativeCards({ narrative }: { narrative: StructuredNarrative }) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4 space-y-2">
        <div className="flex items-center gap-1.5 text-sm font-semibold text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          <span>Điểm mạnh</span>
        </div>
        <ul className="space-y-1.5 text-xs text-slate-200 leading-relaxed list-disc pl-4">
          {narrative.strengths.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border border-rose-500/25 bg-rose-500/[0.06] p-4 space-y-2">
        <div className="flex items-center gap-1.5 text-sm font-semibold text-rose-300">
          <AlertTriangle className="h-4 w-4" />
          <span>Thách thức</span>
        </div>
        <ul className="space-y-1.5 text-xs text-slate-200 leading-relaxed list-disc pl-4">
          {narrative.challenges.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-4 space-y-2">
        <div className="flex items-center gap-1.5 text-sm font-semibold text-amber-300">
          <Lightbulb className="h-4 w-4" />
          <span>Lời khuyên</span>
        </div>
        <ul className="space-y-1.5 text-xs text-slate-200 leading-relaxed list-disc pl-4">
          {narrative.advice.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function InterpretationPanel({
  chart,
  overview,
  fortune,
  selectedPalaceIndex,
  onSelectPalace,
  requestedTab,
}: InterpretationPanelProps) {
  const [activeTab, setActiveTab] = useState<TabId>(requestedTab?.tab ?? 'overview');
  const [palaceViewMode, setPalaceViewMode] = useState<'single' | 'all12'>('single');
  const [dictSearch, setDictSearch] = useState('');

  // Streaming AI interpretation state
  const [aiStreamText, setAiStreamText] = useState('');
  const [isStreamingAi, setIsStreamingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const [lastRequestedTab, setLastRequestedTab] = useState(requestedTab);
  if (requestedTab !== lastRequestedTab) {
    setLastRequestedTab(requestedTab);
    if (requestedTab) setActiveTab(requestedTab.tab);
  }
  const streamController = useRef<AbortController | null>(null);
  useEffect(() => () => streamController.current?.abort(), []);

  const palaceInsight = useMemo(
    () => interpretPalace(chart, selectedPalaceIndex),
    [chart, selectedPalaceIndex]
  );

  const all12Insights = useMemo(
    () =>
      Array.from({ length: 12 }, (_, offset) => {
        const idx = (chart.soulPalaceIndex + offset) % 12;
        return interpretPalace(chart, idx);
      }),
    [chart]
  );

  const majorDict = useMemo(() => getAllMajorStarsDict(), []);
  const minorDict = useMemo(() => getAllMinorStarsDict(), []);

  const filteredMajor = useMemo(() => {
    const q = dictSearch.trim().toLowerCase();
    if (!q) return majorDict;
    return majorDict.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.hanViet.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q)
    );
  }, [dictSearch, majorDict]);

  const filteredMinor = useMemo(() => {
    const q = dictSearch.trim().toLowerCase();
    if (!q) return minorDict;
    return minorDict.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.meaning.toLowerCase().includes(q)
    );
  }, [dictSearch, minorDict]);

  const handleRunAiStream = async () => {
    streamController.current?.abort();
    const controller = new AbortController();
    streamController.current = controller;
    setIsStreamingAi(true);
    setAiStreamText('');
    setAiError(null);

    try {
      const selected = chart.palaces[selectedPalaceIndex] ?? chart.palaces[chart.soulPalaceIndex];
      const res = await fetch('/api/interpret', {
        signal: controller.signal,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: chart.thienBan.fullName,
          genderText: chart.thienBan.genderText,
          solarDateText: chart.thienBan.solarDateText,
          lunarDateText: chart.thienBan.lunarDateText,
          yearlyCanChi: chart.thienBan.yearlyCanChi,
          napAm: chart.thienBan.napAm,
          fiveElementsClass: chart.thienBan.fiveElementsClass,
          elementRelation: chart.thienBan.elementRelation,
          yinYangHarmony: chart.thienBan.yinYangHarmony,
          bodyPalaceName: chart.thienBan.bodyPalaceName,
          viewYear: chart.thienBan.viewYear,
          viewYearCanChi: chart.thienBan.viewYearCanChi,
          nominalAge: chart.thienBan.nominalAge,
          selectedPalace: {
            name: selected.name,
            canChi: selected.canChi,
            majorStars: selected.majorStars.map((s) => `${s.name}${s.brightnessShort ? `(${s.brightnessShort})` : ''}`),
            leftStars: selected.leftStars.map((s) => s.name),
            rightStars: selected.rightStars.map((s) => s.name),
            decadalRange: selected.decadalRange,
          },
          overview: {
            patterns: overview.patternNames.map((p) => p.name),
            strengths: overview.narrative.strengths,
            challenges: overview.narrative.challenges,
            advice: overview.narrative.advice,
          },
          fortune: {
            decadalAnalysis: fortune.decadalAnalysis,
            yearlyAnalysis: fortune.yearlyAnalysis,
            guidance: fortune.guidance,
          },
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error(`Lỗi máy chủ (${res.status})`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setAiStreamText((prev) => prev + chunk);
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      setAiError(err instanceof Error ? err.message : 'Không thể kết nối luồng luận giải.');
    } finally {
      setIsStreamingAi(false);
    }
  };

  return (
    <section className="rounded-2xl border border-amber-500/25 bg-[#0b1222]/90 p-5 sm:p-6 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]">
      {/* Multi-Tier Tabs Header */}
      <div className="flex flex-col gap-3 border-b border-amber-500/15 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-400">
            Hệ Thống Luận Giải Đa Tầng
          </span>
          <h2 className="font-serif text-2xl font-semibold text-amber-50">
            {activeTab === 'overview' && 'Tổng Quan Bản Mệnh & Cách Cục'}
            {activeTab === 'palaces' &&
              (palaceViewMode === 'all12'
                ? 'Luận Giải Toàn Bộ 12 Cung Chức'
                : `Chi Tiết ${palaceInsight.palaceMeta.name} (${palaceInsight.palace.canChi})`)}
            {activeTab === 'fortune' && `Vận Hạn Đại Vận & Năm ${fortune.viewYear} (${fortune.viewYearCanChi})`}
            {activeTab === 'dictionary' && 'Từ Điển 14 Chính Tinh & Phụ Tinh'}
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-800 bg-[#080d1a] p-1 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Tổng quan Bản Mệnh</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('palaces')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition cursor-pointer ${
              activeTab === 'palaces'
                ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Chi tiết 12 Cung</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('fortune')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition cursor-pointer ${
              activeTab === 'fortune'
                ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Đại vận & Tiểu vận {fortune.viewYear}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('dictionary')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition cursor-pointer ${
              activeTab === 'dictionary'
                ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Từ điển sao</span>
          </button>
        </div>
      </div>

      {/* TAB 1: Tổng quan Bản Mệnh & Cách Cục */}
      {activeTab === 'overview' && (
        <div className="mt-5 space-y-5">
          {/* Cách cục nổi bật */}
          <div className="space-y-2.5">
            <h3 className="font-serif text-lg font-semibold text-amber-200">Cách Cục Nổi Bật Trên Lá Số</h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {overview.patternNames.map((pat) => {
                const badgeStyle =
                  pat.nhom === 'cat_cach'
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                    : pat.nhom === 'hung_cach'
                    ? 'border-rose-400/40 bg-rose-500/15 text-rose-300'
                    : 'border-amber-400/40 bg-amber-500/15 text-amber-300';
                const badgeText =
                  pat.nhom === 'cat_cach'
                    ? 'Cát cách'
                    : pat.nhom === 'hung_cach'
                    ? 'Lưu ý'
                    : 'Đặc biệt';
                return (
                  <div
                    key={pat.name}
                    className="rounded-xl border border-amber-500/25 bg-[#080d1a]/85 p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-serif text-base font-bold text-amber-300">{pat.name}</div>
                      {pat.nhom && (
                        <span className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${badgeStyle}`}>
                          {badgeText}
                        </span>
                      )}
                    </div>
                    {pat.conditionNote && (
                      <p className="text-[11px] text-slate-400 italic">{pat.conditionNote}</p>
                    )}
                    <p className="text-xs text-slate-300 leading-relaxed">{pat.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tương quan Mệnh - Cục, Âm Dương & Tính cách */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-[#080d1a]/80 p-4 space-y-2">
              <h3 className="font-serif text-lg font-semibold text-amber-100">Tương Quan Mệnh – Cục & Âm Dương</h3>
              <p className="text-sm text-slate-200 leading-relaxed">{overview.elementAndHarmony}</p>
              <p className="text-sm text-slate-300 leading-relaxed">{overview.bodyPalaceAnalysis}</p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#080d1a]/80 p-4 space-y-2">
              <h3 className="font-serif text-lg font-semibold text-amber-100">Tính Cách Cốt Lõi (Chính Tinh Thủ Mệnh)</h3>
              <p className="text-sm text-slate-200 leading-relaxed">{overview.corePersonality}</p>
            </div>
          </div>

          {/* Điểm mạnh - Thách thức - Lời khuyên */}
          <NarrativeCards narrative={overview.narrative} />

          {/* Streaming AI / Rule-Based Deep Insight Box */}
          <div className="rounded-xl border border-amber-400/30 bg-gradient-to-br from-[#0d162c] to-[#080d1a] p-4 space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
                  <Bot className="h-4 w-4 text-amber-400" />
                  <span>Tổng Hợp Luận Giải Chuyên Sâu (/api/interpret · Streaming)</span>
                </div>
                <p className="text-xs text-slate-400">
                  Sẵn sàng kết nối Gemini API qua biến môi trường <code>GEMINI_API_KEY</code> hoặc chạy tổng hợp Rule-based trực tiếp.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRunAiStream}
                disabled={isStreamingAi}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-500/20 border border-amber-400/50 px-4 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/30 disabled:opacity-60 cursor-pointer"
              >
                {isStreamingAi ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Đang luận giải...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                    <span>Phân tích chuyên sâu (Streaming)</span>
                  </>
                )}
              </button>
            </div>

            {aiError && <p className="text-xs text-rose-400">{aiError}</p>}

            {aiStreamText && <StreamedInsightView content={aiStreamText} />}
          </div>
        </div>
      )}

      {/* TAB 2: Chi tiết 12 Cung chức */}
      {activeTab === 'palaces' && (
        <div className="mt-5 space-y-5">
          {/* Sub-controls: Single vs All 12 + Palace Pills */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {chart.palaces.map((p) => {
                const active = palaceViewMode === 'single' && p.index === palaceInsight.palace.index;
                return (
                  <button
                    key={p.index}
                    type="button"
                    onClick={() => {
                      setPalaceViewMode('single');
                      onSelectPalace(p.index);
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                      active
                        ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                        : 'border-slate-800 bg-[#080d1a] text-slate-400 hover:border-amber-500/40 hover:text-slate-200'
                    }`}
                  >
                    {p.name} ({p.earthlyBranch})
                  </button>
                );
              })}
            </div>

            <div className="flex shrink-0 items-center rounded-lg border border-slate-800 bg-[#080d1a] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setPalaceViewMode('single')}
                className={`rounded-md px-2.5 py-1 cursor-pointer ${
                  palaceViewMode === 'single' ? 'bg-amber-500/25 text-amber-200' : 'text-slate-400'
                }`}
              >
                Cung đang chọn
              </button>
              <button
                type="button"
                onClick={() => setPalaceViewMode('all12')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 cursor-pointer ${
                  palaceViewMode === 'all12' ? 'bg-amber-500/25 text-amber-200' : 'text-slate-400'
                }`}
              >
                <Grid2x2 className="h-3 w-3" />
                <span>Tất cả 12 cung</span>
              </button>
            </div>
          </div>

          {palaceViewMode === 'single' ? (
            <>
              <div className="rounded-xl border border-amber-500/20 bg-[#080d1a]/80 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-xs font-semibold text-amber-300">
                      {palaceInsight.palaceMeta.role}
                    </span>
                    <span className="rounded-md border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 text-xs font-semibold text-amber-200">
                      Cát khí: {palaceInsight.palaceScore}/100
                    </span>
                    {palaceInsight.palace.isBodyPalace && (
                      <span className="rounded-md border border-amber-400/50 bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-200">
                        Cung An Thân
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400">
                    Đại vận: <strong className="text-amber-300">{palaceInsight.palace.decadalRange[0]}–{palaceInsight.palace.decadalRange[1]} tuổi</strong> · Trường Sinh:{' '}
                    <strong className="text-slate-200">{palaceInsight.palace.changsheng12}</strong>
                  </span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{palaceInsight.palaceMeta.focus}</p>
                <p className="text-sm text-amber-100/90 leading-relaxed border-t border-slate-800 pt-2">
                  {palaceInsight.synthesis}
                </p>
              </div>

              <NarrativeCards narrative={palaceInsight.narrative} />

              {/* Tam Phương Tứ Chính */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {palaceInsight.surroundedPalaces.map((sp, idx) => (
                  <button
                    key={sp.index}
                    type="button"
                    onClick={() => onSelectPalace(sp.index)}
                    className="rounded-xl border border-slate-800 bg-[#080d1a]/70 p-3 text-left transition hover:border-amber-500/40 cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-amber-300">
                        {idx === 0 ? 'Xung chiếu' : 'Tam hợp'} · {sp.name}
                      </span>
                      <span className="text-slate-400">{sp.canChi}</span>
                    </div>
                    <div className="mt-1.5 text-xs text-slate-300">
                      {sp.majorStars.length > 0
                        ? sp.majorStars
                            .map((s) => `${s.name}${s.brightnessShort ? ` (${s.brightnessShort})` : ''}`)
                            .join(', ')
                        : 'Vô Chính Diệu'}
                    </div>
                  </button>
                ))}
              </div>

              {/* Major Stars */}
              <div className="space-y-3">
                <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-amber-100">
                  <Star className="h-4 w-4 text-amber-400" />
                  <span>
                    {palaceInsight.isVoChinhDieu
                      ? 'Chính Tinh Mượn Từ Cung Xung Chiếu (Vô Chính Diệu)'
                      : 'Luận Giải Chính Tinh Tọa Thủ'}
                  </span>
                </h3>

                {palaceInsight.majorInterpretations.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    {palaceInsight.majorInterpretations.map(({ star, entry, brightnessText }) => {
                      const elColor = getElementColorClass(entry.element);
                      return (
                        <div
                          key={star.name}
                          className="rounded-xl border border-amber-500/20 bg-[#080d1a]/90 p-4 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className={`font-serif text-xl font-bold ${elColor.text}`}>{entry.name}</span>
                              <span className="text-xs text-slate-400">({entry.hanViet})</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs">
                              <span className={`rounded border px-2 py-0.5 ${elColor.bg} ${elColor.border} ${elColor.text}`}>
                                {entry.yinYang}
                              </span>
                              {star.brightness && (
                                <span className="rounded border border-amber-400/30 bg-amber-500/10 px-2 py-0.5 text-amber-200 font-medium">
                                  {star.brightness} địa
                                </span>
                              )}
                              {star.mutagen && (
                                <span className={`rounded border px-2 py-0.5 font-semibold ${getMutagenBadgeStyle(star.mutagen)}`}>
                                  Hóa {star.mutagen}
                                </span>
                              )}
                            </div>
                          </div>
                          <p className="text-xs text-slate-400">{entry.summary}</p>
                          <p className="text-sm text-slate-200 leading-relaxed">{brightnessText}</p>
                        </div>
                      );
                    })}
                  </div>
                ) : palaceInsight.oppositeMajorFallback.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    {palaceInsight.oppositeMajorFallback.map(({ entry }) => {
                      const elColor = getElementColorClass(entry.element);
                      return (
                        <div
                          key={entry.name}
                          className="rounded-xl border border-slate-800 bg-[#080d1a]/80 p-4 space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className={`font-serif text-lg font-bold ${elColor.text}`}>
                              {entry.name} <span className="text-xs font-normal text-slate-400">(Xung chiếu)</span>
                            </span>
                            <span className="text-xs text-slate-400">{entry.yinYang}</span>
                          </div>
                          <p className="text-sm text-slate-300 leading-relaxed">{entry.summary}</p>
                          <p className="text-xs text-slate-400">{entry.personality}</p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">Không có chính tinh tọa thủ hay xung chiếu.</p>
                )}
              </div>

              {palaceInsight.notableMinorInterpretations.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="font-serif text-lg font-semibold text-amber-100">Phụ Tinh Trong Cung</h3>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {palaceInsight.notableMinorInterpretations.map(({ entry }) => (
                      <div
                        key={entry.name}
                        className="rounded-xl border border-slate-800/90 bg-[#080d1a]/75 p-3 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-sm font-semibold ${
                              entry.polarity === 'hung'
                                ? 'text-rose-300'
                                : entry.polarity === 'cat'
                                ? 'text-emerald-300'
                                : 'text-amber-200'
                            }`}
                          >
                            {entry.name}
                          </span>
                          <span className="text-[10px] text-slate-400">{entry.category}</span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{entry.meaning}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {all12Insights.map((item) => (
                <div
                  key={item.palace.index}
                  className="rounded-xl border border-amber-500/20 bg-[#080d1a]/85 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPalaceViewMode('single');
                        onSelectPalace(item.palace.index);
                      }}
                      className="font-serif text-lg font-bold text-amber-200 hover:text-amber-100 cursor-pointer"
                    >
                      {item.palaceMeta.name} ({item.palace.canChi})
                    </button>
                    <span className="rounded bg-amber-500/15 border border-amber-400/30 px-2 py-0.5 text-xs font-semibold text-amber-200">
                      {item.palaceScore}/100
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    <strong>Chính tinh:</strong>{' '}
                    {item.palace.majorStars.map((s) => `${s.name}${s.brightnessShort ? `(${s.brightnessShort})` : ''}`).join(', ') ||
                      'Vô Chính Diệu'}
                  </p>
                  <p className="text-xs text-slate-200 leading-relaxed">{item.synthesis}</p>
                  <div className="space-y-1 text-xs pt-1 border-t border-slate-800/80">
                    <p className="text-emerald-300">
                      <strong>Điểm mạnh:</strong> <span className="text-slate-300">{item.narrative.strengths[0]}</span>
                    </p>
                    <p className="text-rose-300">
                      <strong>Thách thức:</strong> <span className="text-slate-300">{item.narrative.challenges[0]}</span>
                    </p>
                    <p className="text-amber-300">
                      <strong>Lời khuyên:</strong> <span className="text-slate-300">{item.narrative.advice[0]}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Vận hạn Đại vận 10 năm & Tiểu vận năm xem */}
      {activeTab === 'fortune' && (
        <div className="mt-5 space-y-5">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-amber-500/20 bg-[#080d1a]/85 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-semibold text-amber-200">
                  Đại Vận 10 Năm ({fortune.currentDecadalRange[0]}–{fortune.currentDecadalRange[1]} tuổi)
                </h3>
                <span className="rounded bg-amber-500/20 px-2 py-0.5 text-xs font-semibold text-amber-200">
                  Cung {fortune.currentDecadalPalaceName}
                </span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{fortune.decadalAnalysis}</p>
            </div>

            <div className="rounded-xl border border-amber-500/20 bg-[#080d1a]/85 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-semibold text-amber-200">
                  Tiểu Vận Năm {fortune.viewYear} ({fortune.viewYearCanChi})
                </h3>
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-xs font-semibold text-emerald-200">
                  {fortune.nominalAge} tuổi âm
                </span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{fortune.yearlyAnalysis}</p>
            </div>
          </div>

          {/* Định hướng 3 trụ cột */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-amber-500/20 bg-[#080d1a]/80 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-300">
                <Briefcase className="h-4 w-4" />
                <span>Định hướng Công việc</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{fortune.guidance.work}</p>
            </div>

            <div className="rounded-xl border border-emerald-500/20 bg-[#080d1a]/80 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
                <Coins className="h-4 w-4" />
                <span>Định hướng Tài chính</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{fortune.guidance.finance}</p>
            </div>

            <div className="rounded-xl border border-sky-500/20 bg-[#080d1a]/80 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-sky-300">
                <Activity className="h-4 w-4" />
                <span>Định hướng Sức khỏe</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{fortune.guidance.health}</p>
            </div>
          </div>

          {/* Lưu Tứ Hóa năm xem */}
          <div className="rounded-xl border border-slate-800 bg-[#080d1a]/80 p-4 space-y-2.5">
            <h3 className="font-serif text-lg font-semibold text-amber-100">
              Tác Động Lưu Tứ Hóa Năm {fortune.viewYear} ({fortune.viewYearCanChi})
            </h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {fortune.mutagenImpacts.map((m) => (
                <div key={`${m.mutagen}-${m.star}`} className="rounded-lg border border-slate-800 bg-[#0b1222] p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`rounded border px-2 py-0.5 text-xs font-semibold ${getMutagenBadgeStyle(m.mutagen)}`}>
                      {m.star} · Hóa {m.mutagen}
                    </span>
                    <span className="text-xs text-amber-300 font-medium">Tại cung {m.palaceName}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{m.effect}</p>
                </div>
              ))}
            </div>
          </div>

          <NarrativeCards narrative={fortune.narrative} />

          {/* Lộ trình 12 Đại vận */}
          <div className="space-y-2.5">
            <h3 className="font-serif text-lg font-semibold text-amber-100">Lộ Trình 12 Đại Vận Cuộc Đời</h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {fortune.decadalTimeline.map((item) => (
                <div
                  key={`${item.range[0]}-${item.palaceName}`}
                  className={`rounded-xl border p-2.5 text-xs space-y-1 ${
                    item.isCurrent
                      ? 'border-amber-400 bg-amber-500/15 shadow-[0_0_16px_rgba(251,191,36,0.15)]'
                      : 'border-slate-800 bg-[#080d1a]/75'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-amber-300">
                      {item.range[0]}–{item.range[1]}
                    </span>
                    {item.isCurrent && (
                      <span className="rounded bg-amber-400 px-1 text-[9px] font-bold text-slate-950">Hiện tại</span>
                    )}
                  </div>
                  <div className="font-semibold text-slate-100">{item.palaceName}</div>
                  <div className="text-[10px] text-slate-400">{item.canChi} · {item.majorStarsText}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Từ điển sao */}
      {activeTab === 'dictionary' && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <input
              type="text"
              value={dictSearch}
              onChange={(e) => setDictSearch(e.target.value)}
              placeholder="Tìm tên sao (ví dụ: Tử Vi, Thiên Phủ, Hóa Lộc, Địa Kiếp...)"
              className="w-full sm:max-w-md rounded-xl border border-slate-700/80 bg-[#080d1a] px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-amber-400/70"
            />
            <span className="text-xs text-slate-400">
              Hiển thị {filteredMajor.length} chính tinh · {filteredMinor.length} phụ tinh
            </span>
          </div>

          <div className="space-y-3">
            <h3 className="font-serif text-lg font-semibold text-amber-200">14 Chính Tinh</h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {filteredMajor.map((s) => {
                const elColor = getElementColorClass(s.element);
                return (
                  <div key={s.name} className="rounded-xl border border-slate-800 bg-[#080d1a]/80 p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className={`font-serif text-lg font-bold ${elColor.text}`}>
                        {s.name} <span className="text-xs font-normal text-slate-400">· {s.hanViet}</span>
                      </span>
                      <span className="text-xs text-slate-400">{s.yinYang}</span>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">{s.summary}</p>
                    <p className="text-xs text-slate-400 leading-relaxed">{s.personality}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <h3 className="font-serif text-lg font-semibold text-amber-200">Phụ Tinh & Tứ Hóa Quan Trọng</h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredMinor.map((s) => (
                <div key={s.name} className="rounded-xl border border-slate-800 bg-[#080d1a]/75 p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-sm font-semibold ${
                        s.polarity === 'hung'
                          ? 'text-rose-300'
                          : s.polarity === 'cat'
                          ? 'text-emerald-300'
                          : 'text-amber-200'
                      }`}
                    >
                      {s.name}
                    </span>
                    <span className="text-[10px] text-slate-400">{s.category}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{s.meaning}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
