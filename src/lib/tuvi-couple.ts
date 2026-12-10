import { generateTuViChart, getSurroundedIndices } from './tuviEngine';
import { buildCoupleNarrative, crossBehavior } from './tuvi-couple-narrative';
export type { CoupleChapter } from './tuvi-couple-narrative';
import { describeStar, natalStars } from './tuvi-interpreter';
import { normalizeCoupleInput, type CoupleInput } from './tuvi-couple-input';
import { clampScore, COUPLE_MUTAGENS, compareBranches, compareElements, comparePalaceBranches, compareStems, coupleScoreLabel, mean, normalizeCoupleScore, STAR_PROFILES } from './tuvi-couple-rules';
import type { MutagenLabel, PalaceView, TuViChartData } from './tuviTypes';

export type { CoupleInput } from './tuvi-couple-input';
type PersonSide = 'A' | 'B';
type Transformation = Exclude<MutagenLabel, ''>;
export interface CoupleLayer { id: string; title: string; weight: number; score: number; evidence: string[] }
export interface CoupleAspect { id: string; label: string; score: number; explanation: string }
export interface CrossTransformation {
  from: PersonSide; to: PersonSide; sourceName: string; targetName: string; stem: string;
  mutagen: Transformation; star: string; palaceName: string; earthlyBranch: string;
  palaceIndex: number; score: number; contribution: string; tension: string; evidence: string;
}

const MUTAGENS: Transformation[] = ['Lộc', 'Quyền', 'Khoa', 'Kỵ'];
const round = (n: number) => Math.round(n * 10) / 10;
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

function majorContext(chart: TuViChartData, palace: PalaceView) {
  const borrowed = palace.majorStars.length === 0;
  const opposite = chart.palaces[getSurroundedIndices(palace.index).opposite];
  const stars = (borrowed ? opposite.majorStars : palace.majorStars).filter(star => !star.isYearly);
  const text = stars.length ? stars.map(describeStar).join(' và ') : 'chưa có chính tinh để đối chiếu';
  return { stars, borrowed, text: borrowed ? `Vô Chính Diệu, mượn ${text} từ cung ${opposite.name} tại ${opposite.earthlyBranch}` : text };
}

function localSupport(palace: PalaceView) {
  const stars = natalStars(palace);
  const strengths = stars.filter(star => [...SUPPORT, ...AFFECTION].includes(star.name));
  const cautions = stars.filter(star => [...PRESSURE, ...SOLITUDE].includes(star.name));
  return { strengths, cautions, delta: strengths.length * 3 - cautions.length * 4 - palace.tuanTrietBadges.length * 2 };
}

function palaceVitality(chart: TuViChartData, palace: PalaceView) {
  const context = majorContext(chart, palace);
  const brightness = mean(context.stars.map(star => ({ M: 90, V: 82, Đ: 72, B: 58, H: 32 }[star.brightnessShort] ?? 55)));
  const local = localSupport(palace);
  return clampScore(55 + (brightness - 55) * (context.borrowed ? 0.35 : 0.55) + Math.max(-22, Math.min(16, local.delta)));
}

function evidenceOf(chart: TuViChartData, name: string) {
  const palace = couplePalace(chart, name);
  const modifiers = localSupport(palace);
  return `${chart.thienBan.fullName} · ${name} tại ${palace.canChi}: ${majorContext(chart, palace).text}${modifiers.strengths.length ? `; hỗ trợ ${modifiers.strengths.map(star => star.name).join(', ')}` : ''}${modifiers.cautions.length ? `; cần lưu tâm ${modifiers.cautions.map(star => star.name).join(', ')}` : ''}${palace.tuanTrietBadges.length ? `; ${palace.tuanTrietBadges.join('/')}` : ''}.`;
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

export function getCrossTransformations(source: TuViChartData, target: TuViChartData, from: PersonSide): CrossTransformation[] {
  const stem = source.thienBan.yearlyCanChi.split(' ')[0];
  const stars = COUPLE_MUTAGENS[stem];
  if (!stars) throw new Error('Chưa xác định được bảng Tứ Hóa theo Can năm sinh.');
  return MUTAGENS.map((mutagen, i) => {
    const star = stars[i];
    const palace = target.palaces.find(host => natalStars(host).some(item => item.name === star));
    if (!palace) throw new Error(`Không tìm thấy sao gốc ${star} trong lá số đối chiếu.`);
    const { contribution, tension } = crossBehavior(source, target, from, mutagen, palace);
    const close = ['Mệnh', 'Phu Thê', 'Tử Nữ', 'Điền Trạch', 'Phúc Đức'].includes(palace.name);
    const score = mutagen === 'Lộc' ? (close ? 88 : 78) : mutagen === 'Khoa' ? 86 : mutagen === 'Quyền' ? (close ? 54 : 72) : (close ? 26 : 38);
    return { from, to: from === 'A' ? 'B' : 'A', sourceName: source.thienBan.fullName, targetName: target.thienBan.fullName, stem, mutagen, star, palaceName: displayPalace(palace.name), earthlyBranch: palace.earthlyBranch, palaceIndex: palace.index, score,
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
  const decade = chart.palaces.find(palace => palace.isCurrentDecadal);
  const minor = chart.palaces.find(palace => palace.isAgePalace)!;
  const yearly = chart.palaces.find(palace => palace.isYearlyPalace)!;
  const decadalScore = decade ? palaceVitality(chart, decade) : 55;
  const score = clampScore(58 + annualDelta + (decadalScore - 55) * 0.2 + (palaceVitality(chart, minor) - 55) * 0.1);
  return { name: chart.thienBan.fullName, year: chart.thienBan.viewYear, score, signals, natalJoy,
    decade: decade ? `${decade.decadalRange.join('–')} tuổi ở ${decade.name}` : 'chưa nằm trong 12 mốc Đại vận được hiển thị',
    minor: { name: minor.name, canChi: minor.canChi }, yearly: { name: yearly.name, canChi: yearly.canChi },
  };
}

function pairedDomain(a: TuViChartData, b: TuViChartData, name: string) {
  const pa = couplePalace(a, name), pb = couplePalace(b, name);
  return { score: mean([palaceVitality(a, pa), palaceVitality(b, pb)]), evidence: [evidenceOf(a, name), evidenceOf(b, name)] };
}

export function generateCoupleReport(rawInput: CoupleInput) {
  const input = normalizeCoupleInput(rawInput);
  const chartA = generateTuViChart({ ...input.personA, viewYear: input.year });
  const chartB = generateTuViChart({ ...input.personB, viewYear: input.year });
  if (input.year < Math.max(chartA.thienBan.lunarYear, chartB.thienBan.lunarYear)) throw new Error('Năm xem vận hạn không được trước năm sinh âm lịch của hai người.');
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
  const yearRhythms = [getCoupleYearRhythm(chartA), getCoupleYearRhythm(chartB)];
  const finance = pairedDomain(chartA, chartB, 'Tài Bạch'), career = pairedDomain(chartA, chartB, 'Quan Lộc');
  const home = pairedDomain(chartA, chartB, 'Điền Trạch'), children = pairedDomain(chartA, chartB, 'Tử Tức'), roots = pairedDomain(chartA, chartB, 'Phúc Đức');
  const layers: CoupleLayer[] = [
    { id: 'foundation', title: 'Nền tảng Tiên Thiên', weight: 20, score: mean([element.score, cuc.score, stems.score, branches.score]), evidence: [`Nạp Âm ${chartA.thienBan.napAmElement} ↔ ${chartB.thienBan.napAmElement}: ${element.label} (${element.direction}).`, `Cục ${chartA.thienBan.cucElement} ↔ ${chartB.thienBan.cucElement}: ${cuc.label} (${cuc.direction}).`, `${stemA} ↔ ${stemB}: ${stems.label}.`, `${branchA} ↔ ${branchB}: ${branches.tags.join('; ')}.`] },
    { id: 'overlays', title: 'Chồng lấn Cung Vị', weight: 20, score: mean(overlays.map(item => item.score)), evidence: overlays.map(item => `${item.label}: ${item.palaceA.earthlyBranch} ↔ ${item.palaceB.earthlyBranch}, ${item.relation}.`) },
    { id: 'personality', title: 'Chính Tinh & Gu Bạn Đời', weight: 25, score: soulScore * 0.4 + fitA.score * 0.3 + fitB.score * 0.3, evidence: [evidenceOf(chartA, 'Mệnh'), evidenceOf(chartB, 'Mệnh'), evidenceOf(chartA, 'Phu Thê'), evidenceOf(chartB, 'Phu Thê')] },
    { id: 'cross', title: 'Tứ Hóa Chéo Hai Chiều', weight: 20, score: mean(crossTransformations.map(item => item.score)), evidence: crossTransformations.map(item => `${item.from} → ${item.to}: Can ${item.stem} · ${item.star} Hóa ${item.mutagen} tại ${item.palaceName} (${item.earthlyBranch}).`) },
    { id: 'family', title: 'Gia Đạo & Nhịp Vận', weight: 15, score: mean([finance.score, home.score, children.score, roots.score, mean(yearRhythms.map(item => item.score))]), evidence: [`Đối chiếu Tài Bạch, Điền Trạch, Tử Tức, Phúc Đức và năm ${input.year}.`, ...yearRhythms.map(item => `${item.name}: Đại vận ${item.decade}; ${item.signals.length} dấu hiệu sao lưu trực thủ/hội trục tình cảm.`)] },
  ].map(layer => ({ ...layer, score: round(clampScore(layer.score)) }));
  const weightedScore = layers.reduce((sum, layer) => sum + layer.score * layer.weight / 100, 0);
  // Scores are a declared cultural comparison index, not fitted probabilities.
  const totalScore = normalizeCoupleScore(weightedScore);
  const label = coupleScoreLabel(totalScore);
  const crossFor = (palaces: string[]) => crossTransformations.filter(item => palaces.includes(item.palaceName));
  const crossScore = (palaces: string[]) => mean(crossFor(palaces).map(item => item.score));
  const aspect = (id: string, label: string, score: number, explanation: string): CoupleAspect => ({ id, label, score: round(clampScore(score) / 10), explanation });
  const aspects = [
    aspect('affection', 'Tình cảm & Rung động', mean([fitA.score, fitB.score, soulScore]), 'Đối chiếu Mệnh, hình mẫu Phu Thê, độ sáng chính tinh và sao trợ duyên bản mệnh.'),
    aspect('communication', 'Giao tiếp & Thấu hiểu', mean([soulScore, stems.score, layers[3].score]), 'Tổng hợp nhịp khí chất, Thiên Can và cả bốn Tứ Hóa theo hai chiều.'),
    aspect('finance', 'Tài chính & Sự nghiệp chung', mean([finance.score, career.score, crossScore(['Tài Bạch', 'Quan Lộc'])]), 'Đọc nền Tài Bạch, Quan Lộc của hai người cùng Tứ Hóa chéo đến hai cung này.'),
    aspect('home', 'Gia đạo & Nhà cửa', mean([home.score, roots.score, crossScore(['Điền Trạch', 'Phúc Đức'])]), 'Xét Điền Trạch, Phúc Đức và các tương tác chéo liên quan nếp sống, gia đình.'),
    aspect('children', 'Duyên con cái', mean([children.score, roots.score]), 'Đối chiếu Tử Tức và nền Phúc Đức; không suy ra số con hoặc khả năng sinh sản.'),
    aspect('year', 'Nhịp vận năm xem', mean(yearRhythms.map(item => item.score)), 'Xét sao lưu hội trục Mệnh – Phu Thê – Tử Tức, đặt trên nền Đại vận và Tiểu Hạn của từng người.'),
  ];
  const { summary, chapters } = buildCoupleNarrative({ chartA, chartB, aspects, layers, crossTransformations, overlays, yearRhythms });
  return { input, chartA, chartB, totalScore, weightedScore: round(weightedScore), label, summary, aspects, layers, overlays, crossTransformations, yearRhythms, chapters };
}

export type CoupleReport = ReturnType<typeof generateCoupleReport>;
