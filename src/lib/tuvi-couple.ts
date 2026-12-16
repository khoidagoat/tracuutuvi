import { generateTuViChart, getSurroundedIndices } from './tuviEngine';
import { buildCoupleNarrative, crossBehavior } from './tuvi-couple-narrative';
import { buildCoupleReadingBasis } from './tuvi-couple-reading-basis';
export type { CoupleChapter } from './tuvi-couple-narrative';
import { describeStar, natalStars } from './tuvi-interpreter';
import { normalizeCoupleInput, type CoupleInput } from './tuvi-couple-input';
import { clampScore, COUPLE_MUTAGENS, compareBranches, compareElements, comparePalaceBranches, compareStems, coupleScoreLabel, yearlyFortuneLabel, mean, COUPLE_WEIGHTS, STAR_PROFILES } from './tuvi-couple-rules';
import type { MutagenLabel, PalaceView, TuViChartData } from './tuviTypes';

export type { CoupleInput } from './tuvi-couple-input';
type PersonSide = 'A' | 'B';
type Transformation = Exclude<MutagenLabel, ''>;
export interface CoupleLayer { id: string; title: string; evidence: string[] }
export type AspectId = keyof typeof COUPLE_WEIGHTS;
interface BaseScore {
  id: AspectId | 'total';
  label: string;
  score: number;
  level: ReturnType<typeof coupleScoreLabel>;
}
export interface YearScore {
  id: 'year'; label: string; score: number; level: ReturnType<typeof yearlyFortuneLabel>;
}
export type CoupleScore = BaseScore | YearScore;
export interface CoupleAspect extends BaseScore {
  id: AspectId; weight: number; explanation: string;
}

export function scoreCoupleAspects(aspects: CoupleAspect[]) {
  // Use integer products so an exact .5 rounds consistently with the visible bars.
  const weightedScore = aspects.reduce((sum, item) => sum + item.score * item.weight, 0)
    / aspects.reduce((sum, item) => sum + item.weight, 0);
  const score = Math.round(weightedScore);
  const total: BaseScore = { id: 'total', label: 'Tương hợp bản mệnh', score, level: coupleScoreLabel(score) };
  return { weightedScore, total };
}
export interface CrossTransformation {
  from: PersonSide; to: PersonSide; sourceName: string; targetName: string; stem: string;
  mutagen: Transformation; star: string; palaceName: string; earthlyBranch: string;
  palaceIndex: number; supportPoints: number; pressurePercent: number; contribution: string; tension: string; evidence: string;
}

const MUTAGENS: Transformation[] = ['Lộc', 'Quyền', 'Khoa', 'Kỵ'];
const SUPPORT = ['Tả Phù', 'Hữu Bật', 'Thiên Khôi', 'Thiên Việt', 'Văn Xương', 'Văn Khúc'];
const AFFECTION = ['Đào Hoa', 'Hồng Loan', 'Thiên Hỷ'];
const SOLITUDE = ['Cô Thần', 'Quả Tú'];
const PRESSURE = ['Địa Không', 'Địa Kiếp', 'Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh'];
const displayPalace = (name: string) => name === 'Tử Nữ' ? 'Tử Tức' : name;

export function couplePalace(chart: TuViChartData, name: string): PalaceView {
  const palace = chart.palaces.find(item => item.name === (name === 'Tử Tức' ? 'Tử Nữ' : name));
  if (!palace) throw new Error(`Lá số thiếu cung ${name}.`);
  return palace;
}

function majorContext(chart: TuViChartData, palace: PalaceView, allowBorrow = true) {
  const local = palace.majorStars.filter(star => !star.isYearly);
  const borrowed = allowBorrow && local.length === 0;
  const opposite = chart.palaces[getSurroundedIndices(palace.index).opposite];
  const stars = borrowed ? opposite.majorStars.filter(star => !star.isYearly) : local;
  const text = stars.length ? stars.map(describeStar).join(' và ') : 'chưa có chính tinh để đối chiếu';
  return { stars, borrowed, text: borrowed ? `Vô Chính Diệu, mượn ${text} từ cung ${opposite.name} tại ${opposite.earthlyBranch}` : text };
}

function localSupport(palace: PalaceView) {
  const stars = natalStars(palace);
  const strengths = stars.filter(star => [...SUPPORT, ...AFFECTION].includes(star.name));
  const cautions = stars.filter(star => [...PRESSURE, ...SOLITUDE].includes(star.name));
  return { strengths, cautions, delta: strengths.length * 3 - cautions.length * 4 - palace.tuanTrietBadges.length * 2 };
}

function palaceVitality(chart: TuViChartData, palace: PalaceView, allowBorrow = true) {
  const context = majorContext(chart, palace, allowBorrow);
  const brightness = context.stars.length ? mean(context.stars.map(star => ({ M: 90, V: 82, Đ: 72, B: 58, H: 32 }[star.brightnessShort] ?? 55))) : 55;
  const local = localSupport(palace);
  return clampScore(55 + (brightness - 55) * (context.borrowed ? 0.35 : 0.55) + Math.max(-22, Math.min(16, local.delta)));
}

function evidenceOf(chart: TuViChartData, name: string, allowBorrow = true) {
  const palace = couplePalace(chart, name);
  const modifiers = localSupport(palace);
  return `${chart.thienBan.fullName} · ${name} tại ${palace.canChi}: ${majorContext(chart, palace, allowBorrow).text}${modifiers.strengths.length ? `; hỗ trợ ${modifiers.strengths.map(star => star.name).join(', ')}` : ''}${modifiers.cautions.length ? `; cần lưu tâm ${modifiers.cautions.map(star => star.name).join(', ')}` : ''}${palace.tuanTrietBadges.length ? `; ${palace.tuanTrietBadges.join('/')}` : ''}.`;
}

function personality(chart: TuViChartData) {
  const palace = couplePalace(chart, 'Mệnh');
  const context = majorContext(chart, palace);
  return { ...context, palace, groups: new Set(context.stars.map(star => STAR_PROFILES[star.name]?.group).filter(Boolean)) };
}

function partnerFit(owner: TuViChartData, other: TuViChartData) {
  const spouse = couplePalace(owner, 'Phu Thê');
  const wanted = majorContext(owner, spouse);
  const actual = personality(other);
  const matches = wanted.stars.filter(star => actual.stars.some(candidate => candidate.name === star.name));
  const wantedGroups = new Set(wanted.stars.map(star => STAR_PROFILES[star.name]?.group));
  const sharedGroup = [...actual.groups].some(group => wantedGroups.has(group));
  const matchWeight = wanted.borrowed || actual.borrowed ? 0.5 : 1;
  const quality = mean([palaceVitality(owner, spouse), palaceVitality(other, actual.palace)]);
  const score = clampScore(quality * 0.6 + (matches.length ? 86 : sharedGroup ? 70 : 48) * 0.4 + matches.length * 4 * matchWeight);
  return { score, matches: matches.map(star => star.name) };
}

// Thân is a location. A placement on both Thân and Mệnh is counted only once.
function crossImpact(mutagen: Transformation, target: TuViChartData, palace: PalaceView) {
  const direct = ['Mệnh', 'Phu Thê'].includes(palace.name);
  const core = direct || palace.index === target.bodyPalaceIndex || ['Phúc Đức', 'Điền Trạch'].includes(palace.name);
  const work = ['Tài Bạch', 'Quan Lộc'].includes(palace.name);
  if (mutagen === 'Kỵ') {
    const pressurePercent = direct ? 40 : core ? 20 : work || palace.name === 'Tử Nữ' ? 6 : 2;
    return { supportPoints: 0, pressurePercent };
  }
  const supportPoints = core || work ? { Lộc: 12, Quyền: 10, Khoa: 11 }[mutagen] : 2;
  return { supportPoints, pressurePercent: 0 };
}

function communicationScore(cross: CrossTransformation[]) {
  const support = cross.reduce((sum, item) => sum + item.supportPoints, 0);
  const pressure = cross.reduce((sum, item) => sum + item.pressurePercent, 0);
  // Apply both Kỵ after the support cap so even six strong placements cannot erase them.
  return Math.min(100, 45 + support) * (100 - pressure) / 100;
}

export function getCrossTransformations(source: TuViChartData, target: TuViChartData, from: PersonSide): CrossTransformation[] {
  const stem = source.thienBan.yearlyCanChi.split(' ')[0];
  const stars = COUPLE_MUTAGENS[stem];
  if (!stars) throw new Error('Chưa xác định được bảng Tứ Hóa theo Can năm sinh.');
  return MUTAGENS.map((mutagen, i) => {
    const star = stars[i];
    const palace = target.palaces.find(host => natalStars(host).some(item => item.name === star));
    if (!palace) throw new Error(`Không tìm thấy sao gốc ${star} trong lá số đối chiếu.`);
    const { contribution, tension } = crossBehavior(source, target, from, mutagen, palace);
    const impact = crossImpact(mutagen, target, palace);
    return { from, to: from === 'A' ? 'B' : 'A', sourceName: source.thienBan.fullName, targetName: target.thienBan.fullName, stem, mutagen, star, palaceName: displayPalace(palace.name), earthlyBranch: palace.earthlyBranch, palaceIndex: palace.index, ...impact,
      contribution, tension, evidence: `${source.thienBan.fullName} → ${target.thienBan.fullName}: Can ${stem} · ${star} Hóa ${mutagen} tại ${displayPalace(palace.name)} (${palace.canChi}).` };
  });
}

export function getCoupleOverlays(a: TuViChartData, b: TuViChartData) {
  const pairs: [string, PalaceView, PalaceView][] = [
    ['Mệnh A ↔ Mệnh B', couplePalace(a, 'Mệnh'), couplePalace(b, 'Mệnh')],
    ['Mệnh A ↔ Phu Thê B', couplePalace(a, 'Mệnh'), couplePalace(b, 'Phu Thê')],
    ['Phu Thê A ↔ Mệnh B', couplePalace(a, 'Phu Thê'), couplePalace(b, 'Mệnh')],
    ['Thân A ↔ Thân B', a.palaces[a.bodyPalaceIndex], b.palaces[b.bodyPalaceIndex]],
    ['Phúc Đức A ↔ Phúc Đức B', couplePalace(a, 'Phúc Đức'), couplePalace(b, 'Phúc Đức')],
  ];
  return pairs.map(([label, palaceA, palaceB]) => {
    const { label: relation, score } = comparePalaceBranches(palaceA.earthlyBranch, palaceB.earthlyBranch);
    return { label, palaceA, palaceB, relation, score };
  });
}

export interface YearSignal { star: string; palace: string; branch: string; relation: string; tone: 'positive' | 'caution' }
export function getCoupleYearRhythm(chart: TuViChartData) {
  const axes = ['Mệnh', 'Phu Thê', 'Tử Tức'].map(name => couplePalace(chart, name));
  const positive = ['L. Hồng Loan', 'L. Thiên Hỷ', 'L. Đào Hoa', 'L. Hóa Lộc', 'L. Hóa Khoa'];
  const caution = ['L. Hóa Kỵ', 'L. Tang Môn', 'L. Bạch Hổ', 'L. Kình Dương', 'L. Đà La'];
  const signals: YearSignal[] = [];
  const natalJoy: string[] = [];
  for (const palace of chart.palaces) {
    const direct = axes.find(axis => axis.index === palace.index);
    const projected = axes.find(axis => getSurroundedIndices(axis.index).all.includes(palace.index));
    if (!direct && !projected) continue;
    const relation = direct ? `trực thủ ${displayPalace(direct.name)}` : `hội ${displayPalace(projected!.name)}`;
    for (const star of [...palace.majorStars, ...palace.leftStars, ...palace.rightStars]) {
      if (star.isYearly && [...positive, ...caution].includes(star.name)) signals.push({ star: star.name, palace: displayPalace(palace.name), branch: palace.earthlyBranch, relation, tone: positive.includes(star.name) ? 'positive' : 'caution' });
      if (!star.isYearly && AFFECTION.includes(star.name)) natalJoy.push(`${star.name} ở ${displayPalace(palace.name)} (${palace.earthlyBranch}), ${relation}`);
    }
  }
  const annualDelta = signals.reduce((score, signal) => score + (signal.tone === 'positive' ? 7 : -6) * (signal.relation.startsWith('trực thủ') ? 1 : 0.5), 0);
  const minor = chart.palaces.find(palace => palace.isAgePalace)!;
  const yearly = chart.palaces.find(palace => palace.isYearlyPalace)!;
  const score = clampScore(mean([palaceVitality(chart, yearly), palaceVitality(chart, minor)]) + annualDelta);
  return { name: chart.thienBan.fullName, year: chart.thienBan.viewYear, score, signals, natalJoy,
    minor: { name: minor.name, canChi: minor.canChi }, yearly: { name: yearly.name, canChi: yearly.canChi },
  };
}

function gradeAspect(value: number) {
  // Only natal aspects use this curve. Keep mixed scores unchanged, then
  // give diminishing returns up to 94. Never rescale the total or annual score.
  const neutral = 65, upper = 94;
  if (value <= neutral) return clampScore(value);
  return neutral + (upper - neutral) * (1 - Math.exp(-(value - neutral) / 7.5));
}

function sharedMajor(a: PalaceView, b: PalaceView) {
  return a.majorStars.some(star => !star.isYearly && b.majorStars.some(other => !other.isYearly && other.name === star.name));
}

function pairedDomain(a: TuViChartData, b: TuViChartData, name: string, cross: CrossTransformation[]) {
  const pa = couplePalace(a, name), pb = couplePalace(b, name);
  // Keep these domains local. Borrowing the opposite house would bring Phúc Đức
  // into Tài Bạch and Điền Trạch into Tử Tức when there are no direct majors.
  const values = [palaceVitality(a, pa, false), palaceVitality(b, pb, false)];
  const strength = Math.max(...values) >= 75 ? 7 : 0;
  const support = cross.filter(item => item.palaceName === name && item.mutagen !== 'Kỵ').length;
  const shared = sharedMajor(pa, pb) ? 10 : 0;
  return {
    score: clampScore(mean(values) + strength + Math.min(18, support * 9) + shared),
    evidence: [evidenceOf(a, name, false), evidenceOf(b, name, false)],
  };
}

export function calculateBaseCompatibility(chartA: TuViChartData, chartB: TuViChartData) {
  const element = compareElements(chartA.thienBan.napAmElement, chartB.thienBan.napAmElement);
  const cuc = compareElements(chartA.thienBan.cucElement, chartB.thienBan.cucElement);
  const [stemA, branchA] = chartA.thienBan.yearlyCanChi.split(' ');
  const [stemB, branchB] = chartB.thienBan.yearlyCanChi.split(' ');
  const stems = compareStems(stemA, stemB), branches = compareBranches(branchA, branchB);
  const overlays = getCoupleOverlays(chartA, chartB);
  const pa = personality(chartA), pb = personality(chartB);
  const fitA = partnerFit(chartA, chartB), fitB = partnerFit(chartB, chartA);
  const commonGroup = [...pa.groups].some(group => pb.groups.has(group));
  const oppositeRhythms = (pa.groups.has('move') && pb.groups.has('care')) || (pb.groups.has('move') && pa.groups.has('care'));
  const soulScore = clampScore(mean([palaceVitality(chartA, pa.palace), palaceVitality(chartB, pb.palace)]) * 0.55 + (oppositeRhythms ? 50 : commonGroup ? 78 : 68) * 0.45);
  const crossTransformations = [...getCrossTransformations(chartA, chartB, 'A'), ...getCrossTransformations(chartB, chartA, 'B')];
  const domain = (name: string) => pairedDomain(chartA, chartB, name, crossTransformations);
  const finance = domain('Tài Bạch'), career = domain('Quan Lộc');
  const home = domain('Điền Trạch'), children = domain('Tử Tức'), roots = domain('Phúc Đức');
  // Recenter the former averages around the medians from the baseline run.
  // Combined signals are counted once per pair, regardless of direction.
  const birthScore = mean([element.score, cuc.score, stems.score, branches.score]);
  const positionScore = mean(overlays.map(item => item.score));
  const concordance = overlays.filter(item => item.score >= 75).length;
  const harmony = element.label === 'Tương sinh' && (stems.score >= 80 || branches.score >= 80);
  const conflict = element.label === 'Tương khắc' && branches.tags.includes('Lục xung');
  const foundation = 60 + (mean([birthScore, positionScore]) - 62) * 2.2
    + (harmony ? 9 : 0) + (concordance >= 2 ? 4 : 0) - (conflict ? 8 : 0);

  const sameSelf = sharedMajor(pa.palace, pb.palace);
  const sameSpouse = sharedMajor(couplePalace(chartA, 'Phu Thê'), couplePalace(chartB, 'Phu Thê'));
  const mutual = overlays[1].score >= 75 && overlays[2].score >= 75;
  const affection = 56 + (mean([fitA.score, fitB.score, soulScore]) - 60) * 1.8
    + (sameSelf ? 13 : 0) + (sameSpouse ? 10 : 0) + (mutual ? 18 : 0);
  const layers: CoupleLayer[] = [
    { id: 'foundation', title: 'Nền tảng Tiên Thiên', evidence: [`Nạp Âm ${chartA.thienBan.napAmElement} ↔ ${chartB.thienBan.napAmElement}: ${element.label} (${element.direction}).`, `Cục ${chartA.thienBan.cucElement} ↔ ${chartB.thienBan.cucElement}: ${cuc.label} (${cuc.direction}).`, `${stemA} ↔ ${stemB}: ${stems.label}.`, `${branchA} ↔ ${branchB}: ${branches.tags.join('; ')}.`] },
    { id: 'overlays', title: 'Chồng lấn Cung Vị', evidence: overlays.map(item => `${item.label}: ${item.palaceA.earthlyBranch} ↔ ${item.palaceB.earthlyBranch}, ${item.relation}.`) },
    { id: 'personality', title: 'Chính Tinh & Gu Bạn Đời', evidence: [evidenceOf(chartA, 'Mệnh'), evidenceOf(chartB, 'Mệnh'), evidenceOf(chartA, 'Phu Thê'), evidenceOf(chartB, 'Phu Thê')] },
    { id: 'cross', title: 'Tứ Hóa Chéo Hai Chiều', evidence: crossTransformations.map(item => `${item.from} → ${item.to}: Can ${item.stem} · ${item.star} Hóa ${item.mutagen} tại ${item.palaceName} (${item.earthlyBranch}).`) },
    { id: 'family', title: 'Tài chính, gia đạo và con cái', evidence: [
      ...finance.evidence, ...career.evidence, ...home.evidence, ...roots.evidence, ...children.evidence,
    ] },
  ];
  const aspect = (id: AspectId, label: string, value: number, explanation: string): CoupleAspect => {
    const score = Math.round(gradeAspect(value));
    return { id, label, score, weight: COUPLE_WEIGHTS[id], level: coupleScoreLabel(score), explanation };
  };
  const byId = {
    foundation: aspect('foundation', 'Nền tảng & Duyên nợ', foundation, 'Xét Nạp Âm, Cục, Can Chi và vị trí các cung. Nhiều dấu hiệu cùng thuận hoặc cùng xung sẽ có ảnh hưởng rõ hơn.'),
    affection: aspect('affection', 'Tình cảm & Rung động', affection, 'Xét chính tinh, sao trợ duyên và mức độ hai người phù hợp với hình mẫu bạn đời của nhau.'),
    communication: aspect('communication', 'Giao tiếp & Thấu hiểu', communicationScore(crossTransformations), 'Tứ Hóa chéo hai chiều, xét mức hỗ trợ và sức ép theo từng cung nhận.'),
    finance: aspect('finance', 'Tài chính & Sự nghiệp', mean([finance.score, career.score]), 'Xét Tài Bạch và Quan Lộc, tính cả thế mạnh của từng người và sự hỗ trợ qua Tứ Hóa.'),
    home: aspect('home', 'Gia đạo & Nhà cửa', mean([home.score, roots.score]), 'Xét Điền Trạch và Phúc Đức, tính cả thế mạnh của từng người và sự hỗ trợ qua Tứ Hóa.'),
    children: aspect('children', 'Duyên con cái', children.score, 'Chỉ xét Tử Tức, gồm chính tinh, sao báo tin vui và Tứ Hóa thuận tại cung này.'),
  } satisfies Record<AspectId, CoupleAspect>;
  const aspects = Object.values(byId);
  const { weightedScore, total } = scoreCoupleAspects(aspects);
  return { baseCompatibilityScore: total.score, weightedScore, label: total.level, total, byId, aspects, layers, overlays, crossTransformations };
}

export function generateCoupleReport(rawInput: CoupleInput) {
  const input = normalizeCoupleInput(rawInput);
  const chartA = generateTuViChart({ ...input.personA, viewYear: input.year });
  const chartB = generateTuViChart({ ...input.personB, viewYear: input.year });
  if (input.year < Math.max(chartA.thienBan.lunarYear, chartB.thienBan.lunarYear)) throw new Error('Năm xem vận hạn không được trước năm sinh âm lịch của hai người.');
  const { byId, total, ...base } = calculateBaseCompatibility(chartA, chartB);
  const yearRhythms = [getCoupleYearRhythm(chartA), getCoupleYearRhythm(chartB)];
  const yearlyFortuneScore = Math.round(mean(yearRhythms.map(item => item.score)));
  const year: YearScore = {
    id: 'year', label: `Nhịp vận năm ${input.year}`, score: yearlyFortuneScore, level: yearlyFortuneLabel(yearlyFortuneScore),
  };
  const { summary, chapters } = buildCoupleNarrative({
    chartA, chartB, scores: { ...byId, total, year },
    crossTransformations: base.crossTransformations, overlays: base.overlays, yearRhythms,
  });
  const detailedChapters=chapters.map(chapter=>({...chapter,readingBasis:buildCoupleReadingBasis(chapter.id,chartA,chartB,base.crossTransformations,yearRhythms)}));
  return { input, chartA, chartB, ...base, yearlyFortuneScore, yearlyFortuneLabel: year.level, summary, yearRhythms, chapters:detailedChapters };
}

export type CoupleReport = ReturnType<typeof generateCoupleReport>;
