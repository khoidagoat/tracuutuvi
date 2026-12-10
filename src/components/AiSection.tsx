'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Sparkles, Square } from 'lucide-react';
import { aiCacheKey, makeAiRequest, type AiRequest } from '@/lib/tuvi-ai';
import { readAiCache, requestAi } from '@/lib/tuvi-ai-cache';
import type { TuViChartData } from '@/lib/tuviTypes';
import AiText from './AiText';

function SectionResult({ request }: { request: AiRequest }) {
  const key = aiCacheKey(request);
  const [text,setText] = useState('');
  const [notice,setNotice] = useState('');
  const [busy,setBusy] = useState(false);
  const [cached,setCached] = useState(false);
  const active = useRef<AbortController | null>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => { const saved = readAiCache(key); if (saved) { setText(saved); setCached(true); } });
    return () => { cancelAnimationFrame(frame); active.current?.abort(); };
  }, [key]);
  const run = async () => {
    if (active.current) return;
    const controller = new AbortController(); active.current = controller;
    setBusy(true); setNotice(''); setCached(false); setText('');
    try {
      const result = await requestAi(request, chunk => { if (!controller.signal.aborted) setText(chunk); }, controller.signal);
      if (!controller.signal.aborted) { setNotice(result.notice ?? ''); setCached(result.cached); }
    } catch (error) {
      if (!controller.signal.aborted) setNotice(error instanceof Error ? error.message : 'Chưa thể kết nối trợ lý. Bạn thử lại sau nhé.');
    } finally { if (active.current === controller) { active.current = null; setBusy(false); } }
  };
  return <div className="reading-prose space-y-3" data-ai-section={request.sectionId}>
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" disabled={busy} onClick={run} className="ai-action">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {busy ? 'Đang phân tích…' : 'Phân tích sâu hơn bằng AI'}
      </button>
      {busy && <button type="button" onClick={() => { active.current?.abort(); active.current = null; setBusy(false); setNotice('Đã dừng. Phần trả lời dở dang chưa được lưu.'); }} className="flex items-center gap-1 text-xs text-slate-400"><Square className="h-3 w-3" />Dừng</button>}
      {cached && <span className="text-xs text-slate-400">Đã lưu trên thiết bị · không gọi lại AI</span>}
    </div>
    {notice && <p role="status" className="reading-inset rounded-xl p-3 text-sm leading-6 text-slate-300">{notice}</p>}
    {text && <div aria-live="polite" aria-busy={busy} className="reading-inset rounded-xl p-4"><AiText text={text} /></div>}
  </div>;
}
export default function AiSection({ chart, sectionId, decadalIndex }: { chart: TuViChartData; sectionId: string; decadalIndex?: number }) {
  const request = makeAiRequest(chart, sectionId, decadalIndex === undefined ? {} : { decadalIndex });
  return <SectionResult key={aiCacheKey(request)} request={request} />;
}
