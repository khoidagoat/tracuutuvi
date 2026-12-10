'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Loader2, MessageCircle, Send, Square } from 'lucide-react';
import { AI_VERSION, chartHash, makeAiRequest, type ChatTurn } from '@/lib/tuvi-ai';
import { requestAi } from '@/lib/tuvi-ai-cache';
import type { TuViChartData } from '@/lib/tuviTypes';
import AiText from './AiText';
interface Message extends ChatTurn { notice?: boolean }
function loadChat(key: string): Message[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(data) ? data.filter((item): item is Message => item && ['user','assistant'].includes(item.role) && typeof item.content === 'string' && item.content.length <= 48000).slice(-12) : [];
  } catch { return []; }
}
function saveChat(key: string, messages: Message[]) { try { localStorage.setItem(key,JSON.stringify(messages.slice(-12))); } catch { /* Chat remains usable without storage. */ } }
export default function AiChat({ chart }: { chart: TuViChartData }) {
  const storageKey = `huyen-co-chat:${AI_VERSION}:${chartHash(chart)}`;
  const [messages,setMessages] = useState<Message[]>([]);
  const [question,setQuestion] = useState('');
  const [busy,setBusy] = useState(false);
  const active = useRef<AbortController | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMessages(loadChat(storageKey)));
    return () => { cancelAnimationFrame(frame); active.current?.abort(); };
  }, [storageKey]);
  const ask = async (prompt: string) => {
    if (active.current || !prompt.trim()) return;
    const controller = new AbortController(); active.current = controller; setBusy(true); setQuestion('');
    const history: ChatTurn[] = messages.flatMap((message,index) => message.role === 'user' && messages[index+1]?.role === 'assistant' && !messages[index+1].notice
      ? [message, messages[index+1]].map(turn => ({ role:turn.role, content:turn.content.slice(0,4000) })) : []).slice(-6);
    const prefix: Message[] = [...messages,{ role:'user' as const,content:prompt.trim() }].slice(-11);
    setMessages([...prefix,{ role:'assistant', content:'' }]);
    const update = (content: string, notice = false) => { if (!controller.signal.aborted) setMessages([...prefix,{ role:'assistant',content,notice }]); };
    try {
      const result = await requestAi(makeAiRequest(chart,'chat',{ question:prompt.trim(),history }), text=>update(text), controller.signal);
      if (!controller.signal.aborted) {
        const answer: Message = { role:'assistant',content:result.notice ?? result.text, notice:Boolean(result.notice) };
        setMessages([...prefix,answer]); saveChat(storageKey,[...prefix,answer]);
      }
    } catch (error) {
      update(error instanceof Error ? error.message : 'Chưa thể kết nối trợ lý. Bạn thử lại nhé.',true);
    } finally { if (active.current === controller) { active.current = null; setBusy(false); } }
  };
  const suggestions = [`Năm ${chart.thienBan.viewYear} tôi nên tập trung vào việc gì?`, 'Ngành nghề nào hợp nhất với lá số này?', 'Cần lưu ý gì trong chuyện tình cảm?', 'Đại vận tiếp theo có biến động lớn không?', 'Tôi nên quản lý tiền bạc như thế nào?'];
  return <section className="reading-card" aria-labelledby="ai-chat-heading" data-ai-chat>
    <header className="reading-card-heading"><div><p className="reading-label">Trợ lý theo lá số · Miễn phí</p><h3 id="ai-chat-heading" className="mt-2 font-serif text-2xl font-semibold text-amber-50">Hỏi đáp trực tiếp về lá số này</h3></div><MessageCircle className="h-6 w-6 text-amber-300" /></header>
    <div className="reading-prose space-y-4">
      <p className="text-sm leading-7 text-slate-400">Hỏi về công việc, tài chính, quan hệ hoặc vận hạn. Trợ lý sẽ dẫn chứng sao và cung trên chính lá số đang xem.</p>
      <div className="flex flex-wrap gap-2">{suggestions.map(text=><button key={text} type="button" disabled={busy} onClick={()=>void ask(text)} className="ai-suggestion">{text}</button>)}</div>
      {messages.length > 0 && <div role="log" aria-label="Cuộc trò chuyện về lá số" aria-live="polite" aria-busy={busy} className="max-h-[34rem] space-y-3 overflow-y-auto pr-2">
        {messages.map((message,index)=><div key={index} className={`rounded-xl p-4 ${message.role==='user' ? 'ml-6 border border-[var(--chart-border)] bg-[var(--chart-inset)]' : 'reading-inset mr-2'}`}>
          <p className="mb-2 text-xs font-semibold text-amber-200">{message.role==='user' ? 'Bạn' : 'Trợ lý'}</p>
          {message.content ? <AiText text={message.content} /> : <span className="text-sm text-slate-400">Đang đọc lá số…</span>}
        </div>)}<div ref={bottom} />
      </div>}
      <form onSubmit={event=>{event.preventDefault();void ask(question);}} className="space-y-3">
        <label htmlFor="chart-question" className="reading-label">Câu hỏi của bạn</label>
        <textarea id="chart-question" rows={3} maxLength={1200} value={question} onChange={event=>setQuestion(event.target.value)} disabled={busy} placeholder="Bạn muốn hiểu rõ điều gì trong lá số?" className="w-full resize-y rounded-xl border border-[var(--chart-border)] bg-[var(--chart-panel)] p-3 text-sm" />
        <div className="flex flex-wrap items-center gap-3"><button type="submit" disabled={busy || !question.trim()} className="ai-action">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}Gửi câu hỏi</button>
          {busy && <button type="button" className="flex items-center gap-1 text-xs text-slate-400" onClick={()=>{active.current?.abort();active.current=null;setBusy(false);setMessages(prev=>[...prev.slice(0,-1),{role:'assistant',content:'Đã dừng trả lời. Bạn có thể đặt câu hỏi khác hoặc thử lại.',notice:true}]);}}><Square className="h-3 w-3" />Dừng</button>}
          {!busy && messages.length > 0 && <button type="button" className="text-xs text-slate-400" onClick={()=>{setMessages([]);saveChat(storageKey,[]);}}>Xóa cuộc trò chuyện trên thiết bị</button>}
        </div>
      </form>
    </div>
  </section>;
}
