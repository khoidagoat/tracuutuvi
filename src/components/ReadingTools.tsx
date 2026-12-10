'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Loader2, Sparkles } from 'lucide-react';
import { getAllMajorStarsDict, getAllMinorStarsDict } from '@/lib/tuviInterpreter';
import type { FortuneReport, OverviewReport, TuViChartData } from '@/lib/tuviTypes';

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
    <div className="rounded-lg border border-slate-800 bg-[var(--chart-panel)] p-4 text-xs sm:text-sm text-slate-200 space-y-1.5 leading-relaxed">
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


export default function ReadingTools({ chart, overview, fortune, selectedPalaceIndex }: {
  chart: TuViChartData; overview: OverviewReport; fortune: FortuneReport; selectedPalaceIndex: number;
}) {
  const [dictSearch, setDictSearch] = useState('');
  const [aiStreamText, setAiStreamText] = useState('');
  const [isStreamingAi, setIsStreamingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const streamController = useRef<AbortController | null>(null);
  useEffect(() => () => streamController.current?.abort(), []);
  const dictionary = useMemo(() => [
    ...getAllMajorStarsDict().map(star => ({ name: star.name, text: star.summary })),
    ...getAllMinorStarsDict().map(star => ({ name: star.name, text: star.meaning })),
  ], []);
  const entries = dictionary.filter(star => `${star.name} ${star.text}`.toLowerCase().includes(dictSearch.toLowerCase()));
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
    <div className="reading-tools grid gap-3 xl:grid-cols-2">
      <details className="reading-inset rounded-xl p-4">
        <summary className="cursor-pointer text-sm font-semibold"><BookOpen className="mr-2 inline h-4 w-4" />Từ điển sao</summary>
        <label className="mt-4 block text-xs text-slate-400" htmlFor="reading-dictionary">Tìm tên sao hoặc ý nghĩa</label>
        <input id="reading-dictionary" value={dictSearch} onChange={e => setDictSearch(e.target.value)}
          className="mt-2 w-full rounded-lg border border-slate-700 bg-[var(--chart-panel)] px-3 py-2 text-sm" placeholder="Tử Vi, Văn Xương, Hóa Khoa…" />
        <div className="mt-3 max-h-96 space-y-3 overflow-y-auto pr-2">
          {entries.map(star => <div key={star.name}><h4 className="text-sm font-semibold text-amber-200">{star.name}</h4><p className="mt-1 text-xs leading-relaxed text-slate-300">{star.text}</p></div>)}
          {!entries.length && <p className="text-sm text-slate-400">Chưa tìm thấy sao phù hợp.</p>}
        </div>
      </details>
      <details className="reading-inset rounded-xl p-4">
        <summary className="cursor-pointer text-sm font-semibold"><Sparkles className="mr-2 inline h-4 w-4" />Luận giải bổ sung</summary>
        <p className="my-3 text-xs leading-relaxed text-slate-400">Tổng hợp thêm lá số và cung đang chọn thành một bài đọc liền mạch.</p>
        <button type="button" onClick={handleRunAiStream} disabled={isStreamingAi}
          className="inline-flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm font-semibold text-amber-200 disabled:opacity-60">
          {isStreamingAi && <Loader2 className="h-4 w-4 animate-spin" />}{isStreamingAi ? 'Đang tổng hợp…' : 'Tổng hợp bài luận'}
        </button>
        {aiError && <p role="alert" className="mt-3 text-sm text-rose-300">{aiError}</p>}
        {aiStreamText && <div className="mt-3" aria-live="polite"><StreamedInsightView content={aiStreamText} /></div>}
      </details>
    </div>
  );
}
