import type { AiRequest } from './tuvi-ai';
import { aiCacheKey, readEventData } from './tuvi-ai';
import type { AiEvent } from './tuvi-ai';

export interface StorageLike { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }
const PREFIX = 'huyen-co-ai:';
const MAX_ENTRIES = 80;
const TTL = 7 * 24 * 60 * 60 * 1000;
interface Entry { text: string; savedAt: number }
const memory = new Map<string, Entry>();
function browserStorage(): StorageLike | undefined { try { return typeof window === 'undefined' ? undefined : window.localStorage; } catch { return undefined; } }
export function readAiCache(key: string, storage = browserStorage(), now = Date.now()): string | null {
  try {
    const raw = storage?.getItem(PREFIX + key);
    const entry: Entry | undefined = raw ? JSON.parse(raw) : memory.get(key);
    if (entry && typeof entry.text === 'string' && entry.text.length <= 48000 && typeof entry.savedAt === 'number' && now - entry.savedAt < TTL && now >= entry.savedAt) return entry.text;
  } catch { /* Storage disabled, corrupt or full: keep the base reading available. */ }
  const fallback = memory.get(key);
  return fallback && now >= fallback.savedAt && now - fallback.savedAt < TTL ? fallback.text : null;
}
export function writeAiCache(key: string, text: string, storage = browserStorage(), now = Date.now()): void {
  if (!text.trim() || text.length > 48000) return;
  const entry = { text, savedAt: now };
  memory.delete(key); memory.set(key, entry);
  while (memory.size > MAX_ENTRIES) memory.delete(memory.keys().next().value!);
  try {
    const indexKey = PREFIX + 'index';
    const parsed: unknown = JSON.parse(storage?.getItem(indexKey) ?? '[]');
    const index = Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
    const next = [key, ...index.filter(item => item !== key)];
    for (const old of next.slice(MAX_ENTRIES)) storage?.removeItem(PREFIX + old);
    storage?.setItem(PREFIX + key, JSON.stringify(entry));
    storage?.setItem(indexKey, JSON.stringify(next.slice(0, MAX_ENTRIES)));
  } catch { /* In-memory cache still prevents repeated calls during this visit. */ }
}
export interface AiResult { text: string; notice?: string; cached: boolean }
export async function requestAi(request: AiRequest, onText: (text: string) => void, signal: AbortSignal): Promise<AiResult> {
  const key = aiCacheKey(request); const saved = readAiCache(key);
  if (saved) { onText(saved); return { text: saved, cached: true }; }
  const response = await fetch('/api/interpret', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(request), signal });
  if (!response.ok || !response.body) throw new Error(response.status === 429 ? 'Trợ lý đang nhận nhiều câu hỏi. Bạn thử lại sau một phút nhé.' : 'Chưa thể kết nối trợ lý. Bạn vẫn có thể đọc đầy đủ luận giải bên trên.');
  let text = '', done = false, notice: string | undefined;
  for await (const data of readEventData(response.body)) {
    signal.throwIfAborted();
    let event: AiEvent;
    try { event = JSON.parse(data) as AiEvent; } catch { throw new Error('Kết nối bị gián đoạn. Bạn thử lại để nhận một câu trả lời hoàn chỉnh nhé.'); }
    if (event.type === 'error') throw new Error(event.message);
    if (event.type === 'notice') notice = event.message;
    if (event.type === 'text') { text += event.text; onText(text); }
    if (event.type === 'done') done = true;
  }
  if (!done || (!text.trim() && !notice)) throw new Error('Kết nối bị gián đoạn. Phần trả lời chưa hoàn tất chưa được lưu; bạn có thể thử lại.');
  signal.throwIfAborted();
  if (text && !notice) writeAiCache(key, text);
  return { text, notice, cached: response.headers.get('X-AI-Cache') === 'hit' };
}
