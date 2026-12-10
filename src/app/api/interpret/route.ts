import { createHash } from 'node:crypto';
import { encodeAiEvent, readEventData, type AiEvent } from '@/lib/tuvi-ai';
import { classifyGeminiFailure, logGeminiFailure, readGeminiFailure, type GeminiFailure } from '@/lib/tuvi-ai-errors';
import { buildSystemInstruction, buildUserPrompt, parseAiRequest, prepareAiContext } from '@/lib/tuvi-ai-server';

const encoder = new TextEncoder();
const headers = { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store, no-transform', 'X-Accel-Buffering': 'no' };
const cache = new Map<string, { text: string; expires: number }>();
const pending = new Map<string, Promise<string | null>>();
const rate = new Map<string, { count: number; until: number }>();
function events(items: AiEvent[], extra: Record<string,string> = {}, status = 200) {
  return new Response(items.map(encodeAiEvent).join(''), { status, headers: { ...headers, ...extra } });
}
const unavailable = (message: string, code?: string, retrySeconds?: number) => events([{ type: 'notice', message, code }, { type: 'done' }], { ...(code ? { 'X-AI-Error':code } : {}), ...(retrySeconds ? { 'Retry-After':String(retrySeconds) } : {}) });

export async function POST(request: Request) {
  let body;
  try {
    if (Number(request.headers.get('content-length')) > 112000) return new Response('Yêu cầu quá dài.', { status: 413 });
    const raw = await request.text();
    if (raw.length > 28000) return new Response('Yêu cầu quá dài.', { status: 413 });
    body = parseAiRequest(JSON.parse(raw));
  } catch { return new Response('Dữ liệu yêu cầu chưa hợp lệ. Bạn kiểm tra lại ngày sinh và câu hỏi nhé.', { status: 400 }); }
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return unavailable('Trợ lý AI chưa được bật trên phiên bản này. Bạn vẫn có thể đọc miễn phí đầy đủ 14 mục, các Đại vận và 12 tháng âm lịch.');
  const model = (process.env.GEMINI_MODEL ?? 'gemini-2.5-flash').trim().replace(/^models\//,'');
  if (!/^gemini-[a-z0-9.-]{1,100}$/.test(model)) return unavailable('Tên model AI trong cấu hình chưa hợp lệ. Quản trị viên cần kiểm tra biến GEMINI_MODEL trên Vercel.','AI_MODEL_CONFIG');
  const key = createHash('sha256').update(JSON.stringify([model, body])).digest('hex');
  const saved = cache.get(key);
  if (saved && saved.expires > Date.now()) return events([{ type:'text', text:saved.text }, { type:'done', cached:true }], { 'X-AI-Cache': 'hit' });
  if (pending.has(key)) {
    const text = await pending.get(key)!;
    return text ? events([{ type:'text', text }, { type:'done', cached:true }], { 'X-AI-Cache': 'hit' }) : unavailable('Lần phân tích vừa rồi chưa hoàn tất. Bạn thử lại sau nhé.');
  }
  const now = Date.now();
  for (const [ip, entry] of rate) if (entry.until <= now) rate.delete(ip);
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'local';
  const budget = rate.get(ip) ?? { count: 0, until: now + 60000 };
  if (budget.count >= 10 || pending.size >= 4 || rate.size >= 2000) return events([{ type:'notice', message:'Trợ lý đang nhận nhiều câu hỏi. Bạn thử lại sau một phút nhé; các luận giải nền vẫn luôn sẵn sàng.' }, { type:'done' }], { 'Retry-After': '60' }, 429);
  budget.count++; rate.set(ip,budget);
  let resolveJob!: (text: string | null) => void;
  pending.set(key, new Promise(resolve => { resolveJob = resolve; }));
  const finish = (text: string | null) => {
    if (text) {
      cache.set(key, { text, expires: Date.now() + 86400000 });
      while (cache.size > 64) cache.delete(cache.keys().next().value!);
    }
    pending.delete(key); resolveJob(text);
  };
  const abort = new AbortController();
  const signal = AbortSignal.any([request.signal, abort.signal, AbortSignal.timeout(45000)]);
  try {
    const context = prepareAiContext(body);
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`, {
      method: 'POST', headers: { 'Content-Type':'application/json', 'x-goog-api-key':apiKey }, signal,
      body: JSON.stringify({ systemInstruction: { parts:[{ text:buildSystemInstruction(context.chart) }] },
        contents: [...(body.history ?? []).map(turn=>({ role:turn.role === 'assistant' ? 'model' : 'user', parts:[{text:turn.content}] })), { role:'user', parts:[{ text:buildUserPrompt(body,context) }] }],
        generationConfig: { temperature:0.35, maxOutputTokens:body.sectionId === 'chat' ? 900 : 1600, ...(/^gemini-2\.5-flash(?:-|$)/.test(model) ? { thinkingConfig:{thinkingBudget:0} } : {}) },
      }),
    });
    if (!response.ok || !response.body) {
      const failure=await readGeminiFailure(response);
      logGeminiFailure(failure,model); finish(null);
      return unavailable(failure.message,failure.code,failure.retrySeconds);
    }
    let cancelled = false;
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        let text = '', completed = false;
        let failure: GeminiFailure | undefined;
        const send = (event: AiEvent) => { if (!cancelled) controller.enqueue(encoder.encode(encodeAiEvent(event))); };
        try {
          for await (const data of readEventData(response.body!)) {
            if (data === '[DONE]') continue;
            const chunk = JSON.parse(data) as { error?: unknown; candidates?: { finishReason?: string; content?: { parts?: { text?: string; thought?: boolean }[] } }[] };
            if (chunk.error) {
              const providerCode = typeof chunk.error === 'object' && chunk.error !== null && 'code' in chunk.error ? Number(chunk.error.code) : 502;
              failure=classifyGeminiFailure(Number.isInteger(providerCode) && providerCode>=400 && providerCode<=599 ? providerCode : 502,chunk);
              throw new Error('provider error');
            }
            const candidate = chunk.candidates?.[0];
            for (const part of candidate?.content?.parts ?? []) {
              if (part.text && !part.thought) { text += part.text; if (text.length > 48000) throw new Error('output limit'); send({ type:'text', text:part.text }); }
            }
            if (candidate?.finishReason) {
              completed = ['STOP','MAX_TOKENS'].includes(candidate.finishReason);
              if (!completed) { failure={code:'AI_CONTENT_BLOCKED',httpStatus:200,message:'Gemini chưa thể trả lời nội dung này. Bạn thử diễn đạt câu hỏi cụ thể hơn về lá số nhé.'}; throw new Error('incomplete answer'); }
            }
          }
          if (!completed || !text.trim()) throw new Error('empty or interrupted stream');
          finish(text); send({ type:'done' });
        } catch {
          failure ??= {code:'AI_STREAM_INTERRUPTED',httpStatus:200,message:'Phần trả lời chưa hoàn tất do kết nối bị gián đoạn. Nội dung dở dang chưa được lưu; bạn có thể thử lại.'};
          if (!cancelled) logGeminiFailure(failure,model);
          finish(null); send({ type:'error', message:failure.message, code:failure.code });
        } finally { if (!cancelled) controller.close(); }
      },
      cancel() { cancelled = true; abort.abort(); },
    });
    return new Response(stream, { headers: { ...headers, 'X-AI-Cache':'miss' } });
  } catch {
    const timedOut = signal.aborted && signal.reason instanceof DOMException && signal.reason.name==='TimeoutError';
    const failure={ code:timedOut ? 'AI_TIMEOUT' : 'AI_CONNECTION', httpStatus:0, message:timedOut ? 'Gemini chưa trả lời kịp thời gian chờ. Bạn thử lại sau nhé; luận giải nền vẫn sẵn sàng.' : 'Máy chủ chưa kết nối được với Gemini. Bạn thử lại sau nhé; các mục luận giải nền vẫn dùng được.' };
    if (!request.signal.aborted) logGeminiFailure(failure,model);
    finish(null); return unavailable(failure.message,failure.code);
  }
}
