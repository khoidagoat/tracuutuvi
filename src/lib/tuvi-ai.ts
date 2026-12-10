import { READING_TOPICS } from './tuvi-interpreter';
import type { BirthInput, TuViChartData } from './tuviTypes';

export const AI_VERSION = 'tuvi-ai-v1';
export const AI_SECTIONS = ['overview', ...READING_TOPICS.map(topic => topic.id), 'fortune'] as const;
export interface ChatTurn { role: 'user' | 'assistant'; content: string }
export interface AiRequest {
  birthInput: BirthInput;
  sectionId: string;
  decadalIndex?: number;
  question?: string;
  history?: ChatTurn[];
}
export type AiEvent = { type: 'text'; text: string } | { type: 'notice'; message: string; code?: string } | { type: 'error'; message: string; code?: string } | { type: 'done'; cached?: boolean };
export function stableHash(text: string): string {
  let a = 2166136261, b = 3339675911;
  for (let i = 0; i < text.length; i++) { a = Math.imul(a ^ text.charCodeAt(i), 16777619); b = Math.imul(b ^ text.charCodeAt(i), 2246822519); }
  return `${(a >>> 0).toString(16).padStart(8, '0')}${(b >>> 0).toString(16).padStart(8, '0')}`;
}
function birthIdentity(input: BirthInput) {
  return [input.fullName.trim(), input.gender, input.calendarType, input.year, input.month, input.day, input.isLeapMonth, input.timeIndex, input.viewYear];
}
export function chartHash(chart: TuViChartData): string { return stableHash(JSON.stringify(birthIdentity(chart.birthInput))); }
export function aiCacheKey(request: AiRequest): string {
  const section = request.sectionId === 'fortune' ? `fortune:${request.decadalIndex ?? 'current'}` : request.sectionId;
  const conversation = request.question ? `:${stableHash(JSON.stringify([request.history ?? [], request.question]))}` : '';
  return `${AI_VERSION}:${stableHash(JSON.stringify(birthIdentity(request.birthInput)))}:${section}${conversation}`;
}
export function makeAiRequest(chart: TuViChartData, sectionId: string, extra: Partial<Pick<AiRequest, 'decadalIndex' | 'question' | 'history'>> = {}): AiRequest {
  return { birthInput: chart.birthInput, sectionId, ...extra };
}
export function summarizeChart(chart: TuViChartData) {
  const star = (s: TuViChartData['palaces'][number]['majorStars'][number]) => ({ name: s.name, state: s.brightness || undefined, element: s.element, mutagen: s.mutagen || undefined, source: s.mutagenSource || undefined });
  return {
    thienBan: chart.thienBan,
    soulPalaceIndex: chart.soulPalaceIndex, bodyPalaceIndex: chart.bodyPalaceIndex,
    palaces: chart.palaces.map(p => ({ index: p.index, name: p.name, canChi: p.canChi, isBodyPalace: p.isBodyPalace,
      majorStars: p.majorStars.map(star),
      auxiliaryStars: [...p.leftStars, ...p.rightStars].filter(s => !s.isYearly).map(star),
      yearlyStars: [...p.leftStars, ...p.rightStars].filter(s => s.isYearly).map(star),
      voids: p.tuanTrietBadges, cycles: [p.changsheng12, p.boshi12, p.suiqian12],
      decadalRange: p.decadalRange, isCurrentDecadal: p.isCurrentDecadal,
      minorFortuneBranch: p.minorFortuneBranch, monthlyFortune: p.monthlyFortune,
      isAgePalace: p.isAgePalace, isYearlyPalace: p.isYearlyPalace,
    })),
  };
}

export function encodeAiEvent(event: AiEvent): string { return `data: ${JSON.stringify(event)}\n\n`; }
export async function* readEventData(stream: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = stream.getReader(); const decoder = new TextDecoder(); let buffer = '';
  const frames = function* (text: string) {
    for (const frame of text.split(/\r?\n\r?\n/)) {
      const data = frame.split(/\r?\n/).filter(line => line.startsWith('data:')).map(line => line.slice(5).trimStart()).join('\n');
      if (data) yield data;
    }
  };
  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const boundary = /\r?\n\r?\n/g; let end = 0; let match: RegExpExecArray | null;
      while ((match = boundary.exec(buffer))) end = match.index + match[0].length;
      if (end) { yield* frames(buffer.slice(0, end)); buffer = buffer.slice(end); }
      if (done) { if (buffer.trim()) yield* frames(buffer); break; }
    }
  } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
}
