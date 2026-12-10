import majorKnowledge from '@/data/tuvi/chinh-tinh.json';
import palaceTopics from '@/data/tuvi/luan-giai-cung.json';
import interactionKnowledge from '@/data/tuvi/tuong-tac.json';
import tuHoaKnowledge from '@/data/tuvi/tu-hoa.json';
import { getSurroundedIndices } from './tuviEngine';
import { generateOverviewReport, generateFortuneReport, computeLifeAspects, interpretPalace } from './tuviInterpreter';
import type { FiveElement, PalaceView, StarView, TuViChartData } from './tuviTypes';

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
    const relevantNames = new Set([...(rule.all ?? []), ...(rule.any ?? []), ...(rule.localAll ?? []), ...(rule.localWeak ?? []), ...(rule.voidOnStar ? [rule.voidOnStar] : [])]);
    return {
      id: rule.id, title: rule.ten, kind: rule.nhom,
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
  const core = [borrowed
    ? `Cung ${palace.name} tại ${palace.canChi} thuộc Vô Chính Diệu. ${effectiveMajors.length ? `Mượn chính tinh cung xung chiếu ${opposite.name} tại ${opposite.canChi}, gồm ${effectiveMajors.map(describeStar).join(' và ')}.` : 'Cần phối hợp cả hai cung Tam Hợp để xác định trợ lực.'}`
    : `${effectiveMajors.map(describeStar).join(' và ')} tọa thủ cung ${palace.name} tại ${palace.canChi}.`];
  core.push(topic.focus);
  core.push(...interactions.map(hit => `${hit.title}. ${hit.explanation}`));

  const strengths: string[] = [];
  const challenges: string[] = [];
  const advice = [...topic.advice];
  for (const star of effectiveMajors) {
    const knowledge = majors[star.name]?.cung[palace.name];
    if (!knowledge) continue;
    const origin = borrowed ? `xung chiếu từ ${opposite.name}` : 'tọa thủ';
    if (['M', 'V', 'Đ'].includes(star.brightnessShort)) {
      strengths.push(`${describeStar(star)} ${origin}. ${knowledge.mieuVuong}`);
    } else if (star.brightnessShort === 'H') {
      challenges.push(`${describeStar(star)} ${origin}. ${knowledge.hamDia}`);
    } else {
      core.push(`${describeStar(star)} ${origin}. ${knowledge.binhHoa}`);
    }
  }
  if (!borrowed && palace.tuanTrietBadges.length) {
    const bright = effectiveMajors.filter(star => ['M', 'V', 'Đ'].includes(star.brightnessShort));
    const weak = effectiveMajors.filter(star => star.brightnessShort === 'H');
    if (bright.length) challenges.push(`${palace.tuanTrietBadges.join(' và ')} án ngữ cùng ${bright.map(describeStar).join(', ')}. Sức phát huy có thể đi qua giai đoạn chậm, cần tích lũy và điều chỉnh cách làm.`);
    if (weak.length) strengths.push(`${palace.tuanTrietBadges.join(' và ')} điều tiết ${weak.map(describeStar).join(', ')}. Đây là điểm để rèn kỷ luật và giảm phản ứng bất lợi, vẫn cần cát tinh và hành động thực tế hỗ trợ.`);
  }
  const transformations = local.filter(star => star.mutagen).map(star => ({
    star, text: tuHoaKnowledge[star.mutagen as keyof typeof tuHoaKnowledge].cung[palace.name as keyof typeof tuHoaKnowledge.Lộc.cung],
  }));
  for (const { star, text } of transformations) {
    (star.mutagen === 'Kỵ' ? challenges : strengths).push(`${describeStar(star)} Hóa ${star.mutagen} tại ${palace.name}. ${text}`);
  }
  const supports: StarEvidence[] = related.flatMap(host => natalStars(host)
    .filter(star => star.type === 'major' || Math.abs(star.diemCatHung) >= 1.5 || star.mutagen)
    .map(star => ({ star, palace: host.name, canChi: host.canChi, relation: host.index === opposite.index ? 'Xung chiếu' : 'Tam hợp' })));
  const good = local.filter(star => star.type !== 'major' && star.polarity === 'cat').sort((a,b) => b.diemCatHung - a.diemCatHung);
  const tough = local.filter(star => star.type !== 'major' && star.polarity === 'hung').sort((a,b) => a.diemCatHung - b.diemCatHung);
  if (good.length) strengths.push(`${good.slice(0, 4).map(describeStar).join(', ')} tại ${palace.name} bổ sung ${[...new Set(good.flatMap(star => star.tuKhoa).slice(0, 4))].join(', ').toLowerCase() || 'nguồn lực hỗ trợ trong lĩnh vực này'}.`);
  if (tough.length) challenges.push(`${tough.slice(0, 4).map(describeStar).join(', ')} tại ${palace.name} nhấn mạnh yêu cầu quản trị áp lực. ${topic.risk}`);
  strengths.push(...interactions.map(hit => `${hit.title}. ${hit.strength}`));
  challenges.push(...interactions.map(hit => `${hit.title}. ${hit.challenge}`));
  advice.push(...interactions.map(hit => hit.advice));
  if (!strengths.length) strengths.push(`${palace.name} tại ${palace.canChi} cần khai thác trợ lực từ ${related.map(p => `${p.name} (${p.canChi})`).join(', ')}. ${topic.advice[0]}`);
  if (!challenges.length) challenges.push(`${palace.name} tại ${palace.canChi}. ${topic.risk}`);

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
    ...base, topic, core, strengths: [...new Set(strengths)], challenges: [...new Set(challenges)],
    advice: [...new Set(advice)], interactions, supports, transformations,
    borrowedStars: borrowed ? effectiveMajors : [],
    careers, financeModes, health,
    partner: effectiveMajors.map(star => `${describeStar(star)} gợi sắc thái ${majors[star.name]?.cung['Phu Thê'][star.brightnessShort === 'H' ? 'hamDia' : 'mieuVuong'].replace(/\.$/, '').toLowerCase()}.`),
    scoreLabel: (base.palaceScore / 10).toFixed(1),
    scoreLevel: base.palaceScore >= 75 ? 'Cát lợi' : base.palaceScore >= 55 ? 'Trung bình' : 'Nhiều thử thách',
  };
}

export function generateReadingReport(chart: TuViChartData) {
  return {
    overview: generateOverviewReport(chart), fortune: generateFortuneReport(chart), aspects: computeLifeAspects(chart),
    palaces: READING_TOPICS.map(topic => interpretReadingPalace(chart, chart.palaces.find(p => p.name === topic.palace)!.index)),
  };
}

export type ReadingPalace = ReturnType<typeof interpretReadingPalace>;
