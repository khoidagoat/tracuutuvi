import { interpretPartnerDetails, interpretPropertyDetails } from './tuvi-personal-depth';
import { scanLoveTimingWindow, type LoveTimingYear } from './tuvi-love-timing';
export { scanLoveTimingWindow } from './tuvi-love-timing';
import majorKnowledge from '@/data/tuvi/chinh-tinh.json';
import palaceTopics from '@/data/tuvi/luan-giai-cung.json';
import interactionKnowledge from '@/data/tuvi/tuong-tac.json';
import groupKnowledge from '@/data/tuvi/dien-giai-nhom-sao.json';
import majorVoice from '@/data/tuvi/van-phong-chinh-tinh.json';
import scoring from '@/data/tuvi/palace-score-rules.json';
import { detectCachCuc } from './tuviInterpreter';
import tuHoaKnowledge from '@/data/tuvi/tu-hoa.json';
import { getSurroundedIndices } from './tuviEngine';
import { generateOverviewReport, generateFortuneReport, computeLifeAspects, interpretPalace } from './tuviInterpreter';
import type { FiveElement, LifeAspectScore, PalaceScoreLevel, PalaceView, StarView, TuViChartData } from './tuviTypes';
import { explainTuViTerms, getCurrentLifeContext } from './tuvi-reading-context';
import { getPalaceCausality } from './tuvi-palace-causality';

interface MajorKnowledge {
  banChat: string;
  cung: Record<string, { mieuVuong: string; binhHoa: string; hamDia: string; loiKhuyen: string }>;
  nganhNghe: string[];
}
interface InteractionRule {
  id: string;
  ten: string;
  scope: string;
  nhom: string;
  noiDung: string;
  diemManh: string;
  thachThuc: string;
  loiKhuyen: string;
  all?: string[];
  any?: string[];
  none?: string[];
  minAny?: number;
  localAll?: string[];
  localWeak?: string[];
  voidAny?: string[];
  voidOnStar?: string;
  voChinhDieu?: boolean;
  locMa?: boolean;
  orMutagen?: string;
  voidOrKhongKiep?: boolean;
  excludeIf?: string[];
}

const majors = majorKnowledge as Record<string, MajorKnowledge>;
const interactionRules = interactionKnowledge.rules as InteractionRule[];
export const READING_TOPICS = palaceTopics;
export const KNOWLEDGE_SOURCES = interactionKnowledge.sources;
export const natalStars = (palace: PalaceView) => [...palace.majorStars, ...palace.leftStars, ...palace.rightStars].filter(star => !star.isYearly);
export const describeStar = (star: StarView) => `${star.name}${star.brightness ? ` (${star.brightness})` : ''}`;

/** The sole natal palace score used by cards, radar, fortune context and export. */
export function calculatePalaceScore(palace: PalaceView, chart: TuViChartData): number {
  const majors = palace.majorStars.filter(star => !star.isYearly);
  const around = getSurroundedIndices(palace.index);
  const opposite = chart.palaces[around.opposite];
  const brightness = (stars: StarView[]) => stars.length ? stars.reduce((sum, star) => sum + (scoring.brightness[star.brightnessShort as keyof typeof scoring.brightness] ?? scoring.brightness.unknown), 0) / stars.length : scoring.brightness.unknown;
  const borrowed = majors.length === 0;
  const effective = borrowed ? opposite.majorStars.filter(star => !star.isYearly) : majors;
  let score = borrowed ? scoring.emptyBase + (effective.length ? (brightness(effective) - 60) * scoring.borrowedWeight : 0) : brightness(majors);
  const voids = new Set(palace.tuanTrietBadges).size;
  if (voids) score += Math.min(voids, 2) * (borrowed ? scoring.voidOnEmpty : brightness(majors) >= 65 ? scoring.voidOnBright : scoring.voidOnWeak);
  let support = 0, pressure = 0, transformations = 0;
  const hosts = [
    { host: palace, weight: scoring.fieldWeights.local },
    { host: opposite, weight: scoring.fieldWeights.opposite },
    { host: chart.palaces[around.triadA], weight: scoring.fieldWeights.triad },
    { host: chart.palaces[around.triadB], weight: scoring.fieldWeights.triad },
  ];
  for (const { host, weight } of hosts) {
    const stars = natalStars(host);
    const seenTransformations = new Set<string>();
    for (const star of stars) {
      const mutagen = star.mutagen || (star.name.startsWith('Hóa ') ? star.name.slice(4) : '');
      if (mutagen in scoring.mutagens && !seenTransformations.has(mutagen)) {
        transformations += scoring.mutagens[mutagen as keyof typeof scoring.mutagens] * weight;
        seenTransformations.add(mutagen);
      }
      if (star.type === 'major' || star.name.startsWith('Hóa ')) continue;
      const delta = ((scoring.auxiliaryOverrides as Record<string, number>)[star.name] ?? Math.max(-4, Math.min(4, star.diemCatHung)) * scoring.auxiliaryFactor) * weight;
      if (delta >= 0) support += delta; else pressure += delta;
    }
    const names = new Set(stars.map(star => star.name));
    if (names.has('Địa Không') && names.has('Địa Kiếp')) pressure += scoring.khongKiepTogether * weight;
    // Borrowed majors already supply the Vô Chính Diệu baseline: never count them twice.
    if (host.index !== palace.index && !(borrowed && host.index === opposite.index)) {
      const projected = host.majorStars.filter(star => !star.isYearly);
      if (projected.length) score += (brightness(projected) - 60) * weight * 0.3;
    }
  }
  score += Math.min(scoring.supportCap, support) + Math.max(-scoring.pressureCap, pressure) + transformations;
  return Math.max(scoring.minimum, Math.min(scoring.maximum, Math.round(score)));
}

export function getPalaceScoreLevel(score: number): PalaceScoreLevel {
  if (score >= 80) return 'Rất cát lợi';
  if (score >= 65) return 'Khá thuận lợi';
  if (score >= 50) return 'Trung bình (Có thuận có thử thách)';
  return 'Nhiều thử thách cần lưu ý';
}

export function getPalaceScoreSummary(score: number, palaceName: string): string {
  if (score >= 80) return `Cung ${palaceName} có nền hỗ trợ nổi bật, thuận để phát huy năng lực và tích lũy kết quả bằng những việc làm đều đặn.`;
  if (score >= 65) return `Cung ${palaceName} có điểm tựa để tiến lên, nhưng vẫn cần phân biệt cơ hội thật với việc vượt quá sức và nguồn lực.`;
  if (score >= 50) return `Cung ${palaceName} có cả mặt thuận và sức ép, nên một sao sáng chưa đủ để kết luận mọi việc sẽ dễ dàng.`;
  return `Cung ${palaceName} cần ưu tiên giảm áp lực và giữ nền tảng trước khi mở rộng, vì các điểm khó đang đòi hỏi sự chuẩn bị kỹ hơn.`;
}

export function calculateLifeAspectScores(chart: TuViChartData): LifeAspectScore[] {
  const axes = [
    { key: 'career', title: 'Sự nghiệp', palace: 'Quan Lộc' },
    { key: 'wealth', title: 'Tài lộc', palace: 'Tài Bạch' },
    { key: 'love', title: 'Tình duyên', palace: 'Phu Thê' },
    { key: 'health', title: 'Sức khỏe', palace: 'Tật Ách' },
    { key: 'network', title: 'Quý nhân', palace: 'Nô Bộc' },
  ] as const;
  return axes.map(axis => {
    const palace = chart.palaces.find(host => host.name === axis.palace)!;
    const score = calculatePalaceScore(palace, chart);
    return { key: axis.key, label: `${axis.title} (${axis.palace})`, score, level: getPalaceScoreLevel(score), relatedPalaces: [axis.palace], summary: `${getPalaceScoreSummary(score, axis.palace)} Điểm lấy trực tiếp từ cung ${axis.palace}, cùng thang /100 với thẻ luận giải bên dưới.` };
  });
}

export interface StarEvidence {
  star: StarView;
  palace: string;
  canChi: string;
  relation: string;
}
export interface InteractionInsight {
  id: string;
  title: string;
  kind: string;
  explanation: string;
  strength: string;
  challenge: string;
  advice: string;
  evidence: StarEvidence[];
  tone: 'positive' | 'caution';
}

function matchesInteraction(rule: InteractionRule, palace: PalaceView, field: PalaceView[], opposite: PalaceView): boolean {
  const scope = rule.scope === 'local' ? [palace] : rule.scope === 'opposite' ? [opposite] : field;
  const stars = scope.flatMap(natalStars);
  const names = new Set(stars.map(star => star.name));
  const local = new Set(natalStars(palace).map(star => star.name));
  if (rule.voChinhDieu && palace.majorStars.length > 0) return false;
  if (rule.voidAny && !rule.voidAny.some(name => palace.tuanTrietBadges.includes(name))) return false;
  if (rule.all && !rule.all.every(name => names.has(name))) return false;
  if (rule.localAll && !rule.localAll.every(name => local.has(name))) return false;
  if (rule.none && rule.none.some(name => names.has(name))) return false;
  if (rule.localWeak && !rule.localWeak.every(name => palace.majorStars.some(star => star.name === name && star.brightnessShort === 'H'))) return false;
  if (rule.any) {
    const starMatch = rule.any.filter(name => names.has(name)).length >= (rule.minAny ?? 1);
    const mutagenMatch = Boolean(rule.orMutagen && stars.some(star => star.mutagen === rule.orMutagen));
    if (!starMatch && !mutagenMatch) return false;
  }
  if (rule.voidOrKhongKiep && !palace.tuanTrietBadges.length && !['Địa Không', 'Địa Kiếp'].some(name => local.has(name))) return false;
  if (rule.voidOnStar && !scope.some(p => p.tuanTrietBadges.length > 0 && natalStars(p).some(star => star.name === rule.voidOnStar))) return false;
  if (rule.locMa) {
    return scope.some(ma => ma.tuanTrietBadges.length === 0 && natalStars(ma).some(star => star.name === 'Thiên Mã') &&
      scope.some(loc => (loc.index === ma.index || (loc.index + 6) % 12 === ma.index) &&
        natalStars(loc).some(star => star.name === 'Lộc Tồn' || star.mutagen === 'Lộc')));
  }
  return true;
}

function evaluateInteractions(palace: PalaceView, field: PalaceView[], opposite: PalaceView): InteractionInsight[] {
  const matched = interactionRules.filter(rule => matchesInteraction(rule, palace, field, opposite));
  return matched.filter(rule => !rule.excludeIf?.some(id => matched.some(hit => hit.id === id))).map(rule => {
    const scope = rule.scope === 'local' ? [palace] : rule.scope === 'opposite' ? [opposite] : field;
    const relevantNames = new Set([...(rule.all ?? []), ...(rule.any ?? []), ...(rule.localAll ?? []), ...(rule.localWeak ?? []), ...(rule.voidOnStar ? [rule.voidOnStar] : []), ...(rule.voidOrKhongKiep ? ['Địa Không', 'Địa Kiếp'] : [])]);
    return {
      id: rule.id, title: rule.ten, kind: rule.nhom, tone: interactionTone(rule, palace, opposite, field),
      explanation: rule.noiDung, strength: rule.diemManh, challenge: rule.thachThuc, advice: rule.loiKhuyen,
      evidence: scope.flatMap(host => natalStars(host)
        .filter(star => relevantNames.has(star.name) || (rule.locMa && (star.name === 'Thiên Mã' || star.name === 'Lộc Tồn' || star.mutagen === 'Lộc')) || star.mutagen === rule.orMutagen)
        .map(star => ({ star, palace: host.name, canChi: host.canChi, relation: host.index === palace.index ? 'Tọa thủ' : host.index === opposite.index ? 'Xung chiếu' : 'Tam hợp' }))),
    };
  });
}

const HEALTH_ELEMENTS: Record<FiveElement, { organs: string; action: string }> = {
  Kim: { organs: 'Hô hấp, da và niêm mạc', action: 'Giữ môi trường thông thoáng, bảo vệ hô hấp và theo dõi phản ứng của da.' },
  Mộc: { organs: 'Gan mật, gân và vận động', action: 'Duy trì vận động vừa sức, hạn chế chất kích thích và tránh ngồi lâu liên tục.' },
  Thủy: { organs: 'Thận, tiết niệu và nhịp nghỉ ngơi', action: 'Uống nước phù hợp nhu cầu, giữ nhịp ngủ và trao đổi với nhân viên y tế khi có bất thường.' },
  Hỏa: { organs: 'Tim mạch, tuần hoàn và giấc ngủ', action: 'Theo dõi mức căng thẳng, vận động đều đặn và dành thời gian hạ nhịp trước khi ngủ.' },
  Thổ: { organs: 'Tiêu hóa và dinh dưỡng', action: 'Ăn đúng nhịp, theo dõi thực phẩm phù hợp và duy trì chế độ dinh dưỡng cân đối.' },
};

type Tone = 'positive' | 'caution';
interface GroupProse {
  stars: string[];
  tone: string;
  cung: Record<string, string>;
  positivePalaces?: string[];
  pressureText?: string;
}
const groups = groupKnowledge as Record<string, GroupProse>;
const voices = majorVoice as Record<string, { bright: string; subdued: string }>;
const firstSentence = (text: string) => text.trim().split(/(?<=[.!?])\s+/)[0];
const lastSentence = (text: string) => text.trim().split(/(?<=[.!?])\s+/).at(-1)!;
const lowerFirst = (text: string) => text.charAt(0).toLocaleLowerCase('vi') + text.slice(1);
const bright = (star: StarView) => ['M', 'V', 'Đ'].includes(star.brightnessShort);
const joinNames = (names: string[]) => [...new Set(names)].join(', ').replace(/, ([^,]*)$/, ' và $1');
const stateMeaning = (star: StarView, palace: string) => {
  const entry = majors[star.name]?.cung[palace];
  return entry ? entry[bright(star) ? 'mieuVuong' : star.brightnessShort === 'H' ? 'hamDia' : 'binhHoa'] : '';
};

function interactionTone(rule: InteractionRule, palace: PalaceView, opposite: PalaceView, field: PalaceView[]): Tone {
  const local = natalStars(palace);
  const pressured = local.some(star => star.mutagen === 'Kỵ') || local.filter(star => star.polarity === 'hung' && star.diemCatHung <= -2).length >= 2;
  if (rule.id === 'co-qua') return palace.name === 'Điền Trạch' ? 'positive' : 'caution';
  if (rule.id === 'dao-hong') return palace.name === 'Phu Thê' && pressured ? 'caution' : 'positive';
  if (rule.nhom === 'caution') return 'caution';
  if (rule.nhom === 'positive') return 'positive';
  const leading = palace.majorStars.length ? palace.majorStars : opposite.majorStars;
  const favorable = leading.filter(bright).length >= leading.filter(star => star.brightnessShort === 'H').length;
  if (rule.id.startsWith('vcd-')) return leading.some(bright) && !pressured ? 'positive' : 'caution';
  if (rule.id === 'hoa-tham') return favorable && !pressured && !palace.tuanTrietBadges.length ? 'positive' : 'caution';
  if (rule.id === 'dong-phan-vi') return !pressured && field.some(p => natalStars(p).some(star => star.mutagen === 'Khoa')) ? 'positive' : 'caution';
  return favorable && !pressured ? 'positive' : 'caution';
}

export interface ReadingFactor {
  id: string;
  tone: Tone;
  text: string;
  // Mỗi bằng chứng chỉ được dùng cho một nhận định, kể cả khi nhiều quy tắc cùng khớp.
  evidenceKeys: string[];
  priority: number;
}

function chooseFactors(candidates: ReadingFactor[]): ReadingFactor[] {
  const claimed = new Set<string>();
  const counts = { positive: 0, caution: 0 };
  return [...candidates].sort((a,b) => b.priority - a.priority).filter(item => {
    if (counts[item.tone] >= 4 || item.evidenceKeys.some(key => claimed.has(key))) return false;
    item.evidenceKeys.forEach(key => claimed.add(key));
    counts[item.tone]++;
    return true;
  });
}

function paragraph(parts: string[], fallback: string): string {
  const sentences = parts.filter(Boolean).flatMap(part => part.trim().split(/(?<=[.!?])\s+/));
  if (sentences.length < 3) sentences.push(fallback);
  return sentences.slice(0, 4).join(' ');
}

export function interpretReadingPalace(chart: TuViChartData, palaceIndex: number) {
  const base = interpretPalace(chart, palaceIndex);
  const palace = base.palace;
  const topic = READING_TOPICS.find(item => item.palace === palace.name)!;
  const indices = getSurroundedIndices(palace.index);
  const opposite = chart.palaces[indices.opposite];
  const related = [opposite, chart.palaces[indices.triadA], chart.palaces[indices.triadB]];
  const field = [palace, ...related];
  const local = natalStars(palace);
  const borrowed = palace.majorStars.length === 0;
  const effectiveMajors = borrowed ? opposite.majorStars : palace.majorStars;
  const interactions = evaluateInteractions(palace, field, opposite);
  const transformations = local.filter(star => star.mutagen).map(star => ({
    star, text: tuHoaKnowledge[star.mutagen as keyof typeof tuHoaKnowledge].cung[palace.name as keyof typeof tuHoaKnowledge.Lộc.cung],
  }));
  const supports: StarEvidence[] = related.flatMap(host => natalStars(host)
    .filter(star => star.type === 'major' || Math.abs(star.diemCatHung) >= 1.5 || star.mutagen)
    .map(star => ({ star, palace: host.name, canChi: host.canChi, relation: host.index === opposite.index ? 'Xung chiếu' : 'Tam hợp' })));
  const candidates: ReadingFactor[] = [];
  const add = (id: string, tone: Tone, text: string, names: string[], priority: number) => {
    if (text) candidates.push({ id, tone, text, evidenceKeys: [...new Set(names)], priority });
  };
  const location = (names: string[]) => field.filter(host => natalStars(host).some(star => names.includes(star.name)))
    .map(host => `${host.name} (${host.canChi}${host.index === palace.index ? ', tọa thủ' : host.index === opposite.index ? ', xung chiếu' : ', tam hợp'})`).join('; ');

  for (const { star, text } of transformations) {
    add(`transform-${star.name}`, star.mutagen === 'Kỵ' ? 'caution' : 'positive',
      `Tại cung ${palace.name}, ${describeStar(star)} mang Hóa ${star.mutagen}. ${lastSentence(text)}`, [star.name], 120);
  }
  for (const hit of interactions) {
    const group = groups[hit.id];
    const names = hit.evidence.map(item => item.star.name);
    let text = `${hit.tone === 'positive' ? hit.strength : hit.challenge} ${hit.advice}`;
    if (group) text = hit.id === 'dao-hong' && hit.tone === 'caution' ? group.pressureText! : group.cung[palace.name];
    if (hit.id === 'co-cu') text = `${hit.tone === 'positive' ? majors['Thiên Cơ'].cung[palace.name].mieuVuong : majors['Cự Môn'].cung[palace.name].hamDia} ${hit.advice}`;
    if (hit.id === 'tu-vi-co-quan') text = `${majors['Tử Vi'].cung[palace.name].hamDia} ${hit.advice}`;
    if (hit.id === 'phu-khong-kho') text = `${majors['Thiên Phủ'].cung[palace.name].hamDia} ${hit.advice}`;
    const keys = [...names];
    if (hit.id.startsWith('vcd-')) keys.push(...effectiveMajors.map(star => star.name), ...palace.tuanTrietBadges);
    if (hit.id === 'ma-khon' || hit.id === 'phu-khong-kho') keys.push(...palace.tuanTrietBadges);
    add(`interaction-${hit.id}`, hit.tone, `${hit.title} được ghi nhận khi đọc cung ${palace.name}. ${firstSentence(text)}`, keys, hit.id === 'hoa-tham' || hit.id.startsWith('vcd-') ? 115 : 110);
  }
  if (!borrowed && palace.tuanTrietBadges.length) {
    const hasBright = effectiveMajors.some(bright);
    const names = [...effectiveMajors.map(star => star.name), ...palace.tuanTrietBadges];
    add('void-major', hasBright ? 'caution' : 'positive',
      hasBright
        ? `${palace.tuanTrietBadges.join(' và ')} đi cùng ${joinNames(effectiveMajors.map(describeStar))}, nên năng lực có thể cần nhiều thời gian hơn để được nhìn thấy. ${topic.risk}`
        : `${palace.tuanTrietBadges.join(' và ')} có vai trò điều tiết ở cung ${palace.name}, tạo một khoảng dừng để bạn xem lại cách phản ứng trước khó khăn. ${topic.opportunity}`, names, 105);
  }
  for (const star of effectiveMajors) {
    // Hóa Kỵ, Tuần/Triệt và tổ hợp đã nhận bằng chứng sẽ thay thế nhận định sao đơn lẻ.
    const tone: Tone = bright(star) ? 'positive' : 'caution';
    add(`major-${star.name}`, tone, `${describeStar(star)} ${borrowed ? `xung chiếu từ cung ${opposite.name}` : `tọa thủ cung ${palace.name}`} là cơ sở cho nhận định này. ${stateMeaning(star, palace.name)}`, [star.name], 95);
  }
  for (const [id, group] of Object.entries(groups)) {
    if (id === 'loc-ma') continue; // Chỉ diễn giải Lộc Mã sau khi kiểm tra đúng thế đồng/xung.
    const evidence = field.flatMap(natalStars).filter(star => group.stars.includes(star.name));
    if (!evidence.length) continue;
    const names = [...new Set(evidence.map(star => star.name))];
    let tone: Tone = group.positivePalaces?.includes(palace.name) ? 'positive' : group.tone as Tone;
    if (id === 'dao-hong' && palace.name === 'Phu Thê' && local.some(star => star.mutagen === 'Kỵ')) tone = 'caution';
    const text = id === 'dao-hong' && tone === 'caution' ? group.pressureText! : group.cung[palace.name];
    add(`group-${id}`, tone, `${joinNames(names)} tác động qua ${location(names)}. ${text}`, names, 80 + (names.some(name => local.some(star => star.name === name)) ? 5 : 0));
  }
  for (const tone of ['positive', 'caution'] as const) {
    const remaining = local.filter(star => star.type !== 'major' && !Object.values(groups).some(group => group.stars.includes(star.name)) && !star.mutagen &&
      (tone === 'positive' ? star.polarity === 'cat' && star.diemCatHung > 0 : star.polarity === 'hung' && star.diemCatHung < 0));
    if (remaining.length) add(`other-${tone}`, tone,
      `${joinNames(remaining.slice(0, 3).map(star => star.name))} trực tiếp có mặt tại cung ${palace.name}. ${tone === 'positive' ? topic.opportunity : topic.risk}`, remaining.map(star => star.name), 60);
  }
  for (const host of related) {
    if (borrowed && host.index === opposite.index) continue;
    for (const star of natalStars(host)) {
      if (!star.mutagen && star.type !== 'major') continue;
      const tone: Tone = star.mutagen === 'Kỵ' ? 'caution' : star.mutagen || bright(star) ? 'positive' : 'caution';
      const text = star.mutagen
        ? lastSentence(tuHoaKnowledge[star.mutagen as keyof typeof tuHoaKnowledge].cung[palace.name as keyof typeof tuHoaKnowledge.Lộc.cung])
        : stateMeaning(star, palace.name);
      add(`support-${star.name}`, tone,
        `${describeStar(star)}${star.mutagen ? ` Hóa ${star.mutagen}` : ''} tại ${host.name} tác động tới cung ${palace.name} qua thế ${host.index === opposite.index ? 'xung chiếu' : 'tam hợp'}. ${text}`,
        [star.name], 75);
    }
  }
  const matchedPatterns = ['Mệnh', 'Tài Bạch', 'Quan Lộc', 'Thiên Di'].includes(palace.name) ? detectCachCuc(chart) : [];
  for (const pattern of matchedPatterns) {
    const names = [...(pattern.dieuKien.menhStarsAny ?? []), ...(pattern.dieuKien.menhStarsAll ?? []), ...(pattern.dieuKien.tamPhuongStarsAny ?? []), ...(pattern.dieuKien.tamPhuongStarsMatchAtLeast?.stars ?? [])].filter(name => field.some(host => natalStars(host).some(star => star.name === name)));
    // Không gán một cách cục tổng thể cho cung không có bằng chứng liên quan.
    if (!names.length || pattern.nhom === 'dac_biet') continue;
    const tone = pattern.nhom === 'cat_cach' ? 'positive' : 'caution';
    add(`pattern-${pattern.id}`, tone, `Với ${pattern.ten} trên trục Mệnh – Tài – Quan – Di, ${lowerFirst(firstSentence(pattern.luanGiai))} ${lastSentence(pattern.dienGiaiTheoCung[palace.name])}`, names, 90);
  }
  const factors = chooseFactors(candidates);
  const strengths = factors.filter(item => item.tone === 'positive').map(item => explainTuViTerms(base.palaceScore < 60 ? `Khi giữ được giới hạn về sức lực và nguồn lực, ${lowerFirst(item.text)}` : item.text));
  const challenges = factors.filter(item => item.tone === 'caution').map(item => explainTuViTerms(item.text));
  const traits = effectiveMajors.map(star => voices[star.name]?.[bright(star) ? 'bright' : 'subdued'] ?? '');
  const first = paragraph([
    getPalaceScoreSummary(base.palaceScore, palace.name),
    borrowed
      ? `Cung ${palace.name} tại ${palace.canChi} ở thế Vô Chính Diệu, nghĩa là không có chính tinh trực tiếp tọa thủ.`
      : `Tại ${palace.canChi}, cung ${palace.name} có ${joinNames(effectiveMajors.map(describeStar))} trực tiếp định hình xu hướng.`,
    topic.opening,
    borrowed && effectiveMajors.length ? `Cung này được đọc dựa trên ${joinNames(effectiveMajors.map(describeStar))} từ cung ${opposite.name} tại ${opposite.canChi} xung chiếu về.` : '',
    ...traits,
    topic.bridge,
  ], topic.bridge);
  let secondParts: string[] = [];
  const moonKy = transformations.find(({ star }) => star.name === 'Thái Âm' && bright(star) && star.mutagen === 'Kỵ');
  const vcdSunMoon = interactions.find(hit => hit.id === 'vcd-tuan-nhat-nguyet');
  if (palace.name === 'Quan Lộc' && moonKy) {
    secondParts = [
      `Thái Âm (${moonKy.star.brightness}) đi cùng Hóa Kỵ làm nổi bật một kiểu làm việc vừa kỹ lưỡng vừa dễ tự gây sức ép.`,
      'Bạn có thể nhạy với tài chính, dữ liệu và các chi tiết chuyên môn, nhưng cũng hay tự nâng tiêu chuẩn đến mức ôm đồm hoặc khó thấy công việc đã đủ tốt.',
      'Khi tiến độ gấp hoặc có cạnh tranh nơi làm việc, việc tự kiểm tra liên tục có thể chiếm mất thời gian cần để trao đổi và chốt kết quả.',
      palace.tuanTrietBadges.length
        ? `${palace.tuanTrietBadges.join(' và ')} cùng án ngữ còn nhắc rằng thành quả có thể đến chậm hơn kỳ vọng, nên tiêu chí bàn giao cần vừa rõ vừa thực tế.`
        : 'Điểm cần điều chỉnh là phân biệt yêu cầu chất lượng thực tế với nỗi lo phải hoàn hảo, đồng thời thống nhất rõ tiêu chí bàn giao.',
    ];
  } else if (vcdSunMoon) {
    const sun = effectiveMajors.find(star => star.name === 'Thái Dương')!;
    const moon = effectiveMajors.find(star => star.name === 'Thái Âm')!;
    secondParts = [
      'Thế Vô Chính Diệu có Tuần + Nhật Nguyệt xung chiếu cho thấy cần đọc đồng thời điểm tựa của Tuần và độ sáng riêng của hai sao.',
      `Tuần tạo một nhịp sàng lọc, giúp ${palace.name === 'Mệnh' ? 'bạn bớt bị cuốn theo hoàn cảnh và có thời gian xây cách nhìn riêng' : 'những ảnh hưởng từ bên ngoài được tiếp nhận có chọn lọc hơn'}.`,
      `${describeStar(moon)} ${bright(moon) ? 'gợi khả năng quan sát, suy xét và tích lũy bền bỉ' : 'cho thấy cảm xúc và cảm giác an toàn cần được chăm sóc có ý thức'}, trong khi ${describeStar(sun)} ${bright(sun) ? 'hỗ trợ sự chủ động và cách thể hiện rõ ràng' : 'nhắc rằng việc bộc lộ năng lực ra ngoài có thể cần thêm thời gian và sự khích lệ'}.`,
      'Vì vậy, khả năng suy nghĩ bên trong và cách thể hiện ra ngoài có thể phát triển với nhịp khác nhau, chứ không thể đánh giá cả hai sao như cùng một mức thuận lợi.',
    ];
  } else {
    const transformation = transformations.find(item => item.star.mutagen === 'Kỵ') ?? transformations[0];
    if (transformation) secondParts.push(`Với ${transformation.star.name} mang Hóa ${transformation.star.mutagen}, ${lowerFirst(firstSentence(transformation.text))}`);
    if (palace.tuanTrietBadges.length) secondParts.push(borrowed
      ? `${palace.tuanTrietBadges.join(' và ')} không được đọc như một trở ngại đơn thuần ở cung Vô Chính Diệu, mà là yếu tố khiến bạn cần chọn lọc ảnh hưởng từ môi trường trước khi làm theo.`
      : `${palace.tuanTrietBadges.join(' và ')} khiến cách phát huy của chính tinh cần được điều chỉnh, ${effectiveMajors.some(bright) ? 'nhất là việc chấp nhận tiến độ ban đầu chậm hơn năng lực kỳ vọng' : 'tạo cơ hội dừng lại để bớt phản ứng theo những khuynh hướng chưa ổn định'}.`);
    const leadingGroup = Object.values(groups).find(group => group.stars.some(name => local.some(star => star.name === name)));
    if (leadingGroup) secondParts.push(`Qua tác động trực tiếp của ${joinNames(leadingGroup.stars.filter(name => local.some(star => star.name === name)))}, ${lowerFirst(leadingGroup.cung[palace.name])}`);
    if (!secondParts.length) secondParts.push('Ở lớp ảnh hưởng bổ sung, cung này không có Tứ Hóa bản mệnh hay nhóm phụ tinh nổi bật trực tiếp định hướng thêm.', 'Vì thế, cần đọc kỹ các cung hội chiếu trước khi kết luận mức độ hỗ trợ hoặc sức ép.');
    if (transformations.length && palace.tuanTrietBadges.length === 0) secondParts.push('Sự cộng hưởng này cần được nhìn qua cách bạn thực hiện lựa chọn hằng ngày, thay vì chỉ dựa vào một dấu hiệu thuận hay khó trên lá số.');
    secondParts.push(topic.bridge);
  }
  const core = [first, paragraph(secondParts, topic.integration)];
  const fieldGood = supports.filter(item => item.star.polarity === 'cat' && (item.star.type !== 'major' || bright(item.star)));
  const fieldPressure = supports.filter(item => item.star.mutagen === 'Kỵ' || item.star.polarity === 'hung');
  if (interactions.length > 1 || fieldGood.length + fieldPressure.length >= 4) {
    const anchors = supports.filter(item => item.star.mutagen || item.star.type === 'major').slice(0, 3);
    const evidence = anchors.length ? anchors : supports.slice(0, 3);
    core.push(paragraph([
      `Nhìn rộng ra Tam Phương Tứ Chính, tức hai cung tam hợp và cung đối diện cùng ảnh hưởng, ${evidence.map(item => `${describeStar(item.star)} tại ${item.palace}`).join('; ')} là những điểm cần phối hợp khi đọc cung ${palace.name}.`,
      fieldGood.length ? topic.fieldSupport : '',
      fieldPressure.length ? topic.fieldPressure : '',
      fieldGood.length && fieldPressure.length ? 'Các nguồn hỗ trợ và sức ép cùng tồn tại, nên việc có cơ hội không đồng nghĩa mọi khâu đều diễn ra thuận mà không cần chuẩn bị.' : topic.bridge,
    ], topic.bridge));
  }
  const advice = [...topic.advice];
  const mainInteraction = interactions.find(hit => hit.tone === 'caution') ?? interactions[0];
  advice.push(mainInteraction?.advice ?? (effectiveMajors[0] ? majors[effectiveMajors[0].name]?.cung[palace.name].loiKhuyen : topic.opportunity));

  const careerSources = effectiveMajors.length ? effectiveMajors : related.flatMap(p => p.majorStars);
  const careers = [...new Map(careerSources.flatMap(star => (majors[star.name]?.nganhNghe ?? []).map(name => [name, { name, evidence: `${describeStar(star)} ${borrowed ? 'hội chiếu' : 'tọa thủ'}`, reason: majors[star.name].cung['Quan Lộc'][star.brightnessShort === 'H' ? 'hamDia' : 'mieuVuong'] }] as const))).values()].slice(0, 6);
  const financeModes = [
    { title: 'Chuyên môn và tri thức', stars: ['Thiên Cơ', 'Cự Môn', 'Thiên Lương', 'Thái Dương', 'Thiên Tướng', 'Văn Xương', 'Văn Khúc'], action: 'Đóng gói chuyên môn thành dịch vụ, sản phẩm hoặc năng lực có thể định giá. Làm rõ phạm vi việc và lịch thanh toán.' },
    { title: 'Kinh doanh và dự án', stars: ['Tham Lang', 'Phá Quân', 'Vũ Khúc', 'Tử Vi', 'Liêm Trinh', 'Thất Sát'], action: 'Kiểm chứng nhu cầu trước khi mở rộng. Theo dõi biên lợi nhuận, chi phí cố định và vốn lưu động.' },
    { title: 'Đầu tư có phân tích', stars: ['Thái Âm', 'Thiên Phủ', 'Vũ Khúc'], action: 'Nghiên cứu hồ sơ, định giá và thời hạn nắm giữ. Giới hạn tỷ trọng, dùng phần vốn có thể chịu biến động.' },
    { title: 'Tích lũy và dòng thu đều', stars: ['Lộc Tồn', 'Thiên Phủ', 'Thái Âm', 'Thiên Đồng'], action: 'Ưu tiên nguồn thu có nhịp ổn định, tự động hóa tiết kiệm và giữ quỹ dự phòng thanh khoản.' },
  ].flatMap(mode => {
    const sources = [...effectiveMajors, ...local.filter(star => star.type !== 'major')].filter(star => mode.stars.includes(star.name));
    return sources.length ? [{ ...mode, evidence: sources.map(describeStar).join(', ') }] : [];
  });
  const healthSources = [...effectiveMajors, ...local.filter(star => star.type !== 'major'), ...supports.map(item => item.star)];
  const elements = [...new Set(healthSources.map(star => star.element))].slice(0, 3);
  const health = elements.map(element => ({ element, ...HEALTH_ELEMENTS[element], evidence: [...new Set(healthSources.filter(star => star.element === element).map(describeStar))].slice(0, 4).join(', ') }));

  return {
    ...base, topic, core: core.map(explainTuViTerms), strengths: [...new Set(strengths)], challenges: [...new Set(challenges)],
    advice: [...new Set(advice)].slice(0, 3).map(explainTuViTerms),
    currentContext: ['Mệnh', 'Quan Lộc', 'Tài Bạch', 'Phu Thê'].includes(palace.name) ? getCurrentLifeContext(chart, palace.name) : null,
    causality: getPalaceCausality(palace, chart, base.palaceScore, calculatePalaceScore),
    interactions: interactions.map(hit => ({ ...hit, title: explainTuViTerms(hit.title), explanation: explainTuViTerms(hit.explanation) })), supports, transformations, factors,
    borrowedStars: borrowed ? effectiveMajors : [],
    careers, financeModes, health,
    partnerDetails: palace.name === 'Phu Thê' ? interpretPartnerDetails(chart, base.palaceScore) : [],
    propertyDetails: palace.name === 'Điền Trạch' ? interpretPropertyDetails(chart, base.palaceScore) : [],
    loveTiming: null as LoveTimingYear[] | null,
    partner: effectiveMajors.map(star => `Khi đọc khí chất người phối ngẫu qua ${describeStar(star)}, ${stateMeaning(star, 'Phu Thê').replace(/^Bạn /, 'bạn ')} Đây là gợi ý để trao đổi về nhu cầu của cả hai, không phải khuôn mẫu bắt người kia phải giống.`),
    scoreLabel: String(base.palaceScore),
    scoreLevel: getPalaceScoreLevel(base.palaceScore),
  };
}

export function generateReadingReport(chart: TuViChartData) {
  const palaces = READING_TOPICS.map(topic => interpretReadingPalace(chart, chart.palaces.find(p => p.name === topic.palace)!.index));
  const partner = palaces.find(item => item.palace.name === 'Phu Thê');
  if (partner && chart.thienBan.viewYear >= chart.thienBan.lunarYear) partner.loveTiming = scanLoveTimingWindow(chart, chart.thienBan.viewYear);
  const menh = palaces.find(item => item.palace.name === 'Mệnh')!;
  const overview = generateOverviewReport(chart);
  const matched = detectCachCuc(chart);
  return {
    overview: {
      ...overview,
      corePersonality: menh.core[0],
      elementAndHarmony: explainTuViTerms(overview.elementAndHarmony),
      bodyPalaceAnalysis: explainTuViTerms(overview.bodyPalaceAnalysis),
      patternNames: overview.patternNames.map(pattern => ({ ...pattern,
        description: explainTuViTerms(matched.find(rule => rule.id === pattern.id)?.dienGiaiTheoCung['Mệnh'] ?? pattern.description),
      })),
      narrative: { strengths: menh.strengths, challenges: menh.challenges, advice: menh.advice },
    },
    fortune: generateFortuneReport(chart), aspects: computeLifeAspects(chart), palaces,
  };
}

export type ReadingPalace = ReturnType<typeof interpretReadingPalace>;
