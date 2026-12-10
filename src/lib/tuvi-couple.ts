import { generateTuViChart, getSurroundedIndices } from './tuviEngine';
import { describeStar, natalStars } from './tuvi-interpreter';
import { normalizeCoupleInput, type CoupleInput } from './tuvi-couple-input';
import { clampScore, COUPLE_MUTAGENS, compareBranches, compareElements, comparePalaceBranches, compareStems, coupleScoreLabel, mean, normalizeCoupleScore, STAR_PROFILES } from './tuvi-couple-rules';
import type { MutagenLabel, PalaceView, TuViChartData } from './tuviTypes';

export type { CoupleInput } from './tuvi-couple-input';
type PersonSide = 'A' | 'B';
type Transformation = Exclude<MutagenLabel, ''>;
export interface CoupleLayer { id: string; title: string; weight: number; score: number; evidence: string[] }
export interface CoupleAspect { id: string; label: string; score: number; explanation: string }
export interface CoupleChapter { id: string; title: string; subtitle: string; paragraphs: string[]; evidence: string[] }
export interface CrossTransformation {
  from: PersonSide; to: PersonSide; sourceName: string; targetName: string; stem: string;
  mutagen: Transformation; star: string; palaceName: string; earthlyBranch: string;
  palaceIndex: number; score: number; paragraph: string;
}

const MUTAGENS: Transformation[] = ['Lộc', 'Quyền', 'Khoa', 'Kỵ'];
const round = (n: number) => Math.round(n * 10) / 10;
const SUPPORT = ['Tả Phù', 'Hữu Bật', 'Thiên Khôi', 'Thiên Việt', 'Văn Xương', 'Văn Khúc'];
const AFFECTION = ['Đào Hoa', 'Hồng Loan', 'Thiên Hỷ'];
const SOLITUDE = ['Cô Thần', 'Quả Tú'];
const PRESSURE = ['Địa Không', 'Địa Kiếp', 'Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh'];
const niceNames = (names: string[]) => names.length > 1 ? `${names.slice(0, -1).join(', ')} và ${names[names.length - 1]}` : names[0] ?? '';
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
  const profile = STAR_PROFILES[context.stars[0]?.name];
  const weak = context.stars.some(star => star.brightnessShort === 'H');
  return {
    ...context, palace,
    groups: new Set(context.stars.map(star => STAR_PROFILES[star.name]?.group).filter(Boolean)),
    paragraph: `${chart.thienBan.fullName} có Mệnh tại ${palace.canChi}, với ${context.text}. Theo lối đọc biểu tượng này, bạn ${profile?.prose ?? 'cần quan sát hoàn cảnh và các nguồn nâng đỡ trước khi bộc lộ nhu cầu'}. ${weak ? 'Khi mệt hoặc thiếu cảm giác an toàn, nhu cầu ấy có thể trở thành sự phòng vệ; một cuộc nói chuyện riêng, đúng thời điểm thường có ích hơn việc yêu cầu thay đổi ngay.' : 'Trong đời sống đôi lứa, hãy biến cách quan tâm ấy thành việc người kia có thể nhận thấy, thay vì chờ họ tự hiểu.'}`,
  };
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
  const need = STAR_PROFILES[wanted.stars[0]?.name]?.need ?? 'sự linh hoạt, minh bạch và cảm giác có người cùng bàn bạc';
  const modifiers = localSupport(spouse);
  const supportText = modifiers.strengths.length ? `${niceNames(modifiers.strengths.map(star => star.name))} tại Phu Thê giúp nhấn mạnh khả năng kết nối và tìm người hỗ trợ.` : 'Khi chưa có nhóm sao trợ duyên nổi bật tại Phu Thê, sự gần gũi vẫn có thể được nuôi bằng những cuộc hẹn và việc quan tâm đều đặn.';
  const cautionText = modifiers.cautions.length ? `${niceNames(modifiers.cautions.map(star => star.name))} ở đây nhắc hai người tôn trọng khoảng riêng và tránh phản ứng vội khi chưa hiểu hết ý nhau.` : spouse.tuanTrietBadges.length ? `${spouse.tuanTrietBadges.join(' và ')} tại Phu Thê gợi ý dành thêm thời gian kiểm chứng kỳ vọng trước một cam kết lớn.` : 'Một thỏa thuận về giờ dành cho nhau sẽ giúp những kỳ vọng chưa nói thành lời có chỗ được trao đổi.';
  return {
    score, matches: matches.map(star => star.name),
    paragraph: `Phu Thê của ${owner.thienBan.fullName} tại ${spouse.canChi} có ${wanted.text}, gợi nhu cầu về ${need}. ${matches.length ? `Mệnh của ${other.thienBan.fullName} có chung ${niceNames(matches.map(star => star.name))}${matchWeight < 1 ? ' qua thế mượn sao, nên chỉ tính nửa mức khớp trực tiếp' : ''}; đây là điểm dễ nhận ra nét quen thuộc ở người kia.` : sharedGroup ? `Mệnh của ${other.thienBan.fullName} cùng nhóm khí chất với hình mẫu này, dù không trùng chính tinh; sự đồng điệu cần được thể hiện qua cách sống.` : `Mệnh của ${other.thienBan.fullName} không trùng bộ sao hình mẫu này, vì vậy điều đáng trao đổi là cách mỗi người muốn nhận sự quan tâm, thay vì yêu cầu người kia trở thành một hình mẫu cố định.`} ${supportText} ${cautionText}`,
  };
}

const CROSS_AREAS: Record<string, { topic: string; action: string }> = {
  Mệnh: { topic: 'cảm giác được nhìn nhận và tôn trọng', action: 'hỏi người kia muốn được hỗ trợ ra sao thay vì quyết định thay' },
  'Phu Thê': { topic: 'nhịp gần gũi và kỳ vọng trong tình yêu', action: 'thống nhất cách thể hiện cam kết và tôn trọng ranh giới riêng' },
  'Tài Bạch': { topic: 'thu nhập, chi tiêu và cảm giác an toàn tài chính', action: 'ghi rõ ngân sách chung, khoản riêng và giới hạn cần cùng chấp thuận' },
  'Quan Lộc': { topic: 'công việc và vị trí của mỗi người', action: 'bàn trước giai đoạn bận rộn và không dùng thành tích để so hơn thua' },
  'Điền Trạch': { topic: 'nơi ở và nếp sống chung', action: 'chia việc nhà bằng thỏa thuận có thể thực hiện, có lúc xem lại' },
  'Tử Nữ': { topic: 'quan điểm chăm sóc và đồng hành cùng trẻ nhỏ', action: 'nói rõ mong muốn làm cha mẹ, thời điểm và nguồn lực thực tế' },
  'Phúc Đức': { topic: 'giá trị gia đình và đời sống tinh thần', action: 'giữ những thói quen giúp cả hai nghỉ ngơi và không để họ hàng quyết định thay' },
  'Phụ Mẫu': { topic: 'quan hệ với cha mẹ hai bên', action: 'thống nhất cách trao đổi với gia đình mà vẫn bảo vệ quyết định của đôi bạn' },
  'Huynh Đệ': { topic: 'sự sẻ chia với anh chị em', action: 'bàn trước phạm vi giúp đỡ người thân để không ai cảm thấy bị đặt ra ngoài' },
  'Nô Bộc': { topic: 'bạn bè và các quan hệ hỗ trợ', action: 'minh bạch lịch gặp gỡ và tôn trọng mạng lưới riêng của nhau' },
  'Thiên Di': { topic: 'di chuyển, giao tiếp bên ngoài và trải nghiệm mới', action: 'bàn sớm kế hoạch đi xa, thay đổi chỗ làm hoặc sống cách nhau' },
  'Tật Ách': { topic: 'nghỉ ngơi và cách chăm sóc khi căng thẳng', action: 'hỏi thăm sức khỏe, chia bớt việc và tìm hỗ trợ phù hợp khi cần' },
};

export function getCrossTransformations(source: TuViChartData, target: TuViChartData, from: PersonSide): CrossTransformation[] {
  const stem = source.thienBan.yearlyCanChi.split(' ')[0];
  const stars = COUPLE_MUTAGENS[stem];
  if (!stars) throw new Error('Chưa xác định được bảng Tứ Hóa theo Can năm sinh.');
  return MUTAGENS.map((mutagen, i) => {
    const star = stars[i];
    const palace = target.palaces.find(host => natalStars(host).some(item => item.name === star));
    if (!palace) throw new Error(`Không tìm thấy sao gốc ${star} trong lá số đối chiếu.`);
    const area = CROSS_AREAS[palace.name];
    if (!area) throw new Error(`Chưa có ý nghĩa cung ${palace.name}.`);
    const subject = `${source.thienBan.fullName} → ${target.thienBan.fullName}`;
    const meaning: Record<Transformation, string> = {
      Lộc: `${source.thienBan.fullName} có thể tạo cảm giác vui vẻ, được đón nhận hoặc mở thêm nguồn lực cho ${target.thienBan.fullName} ở phương diện này. Hãy biến thiện ý thành sự hỗ trợ vừa sức và ${area.action}.`,
      Quyền: `${source.thienBan.fullName} dễ trở thành người thúc đẩy hoặc muốn chủ động định hướng, còn ${target.thienBan.fullName} cần được tham gia quyết định. Để sự dẫn dắt không thành sức ép, hai người nên ${area.action}.`,
      Khoa: `${source.thienBan.fullName} có thể là người cùng ${target.thienBan.fullName} sắp xếp suy nghĩ, nhìn rõ vấn đề và tìm lời giải có căn cứ. Khi có khúc mắc, nên ${area.action} rồi cùng xem điều gì đã tiến triển.`,
      Kỵ: `${source.thienBan.fullName} và ${target.thienBan.fullName} có thể đặt nhiều mong đợi vào nhau ở mặt này nên dễ hiểu sự im lặng hoặc khác ý thành thiếu quan tâm. Cách tháo gỡ là ${area.action}, diễn đạt bằng nhu cầu cụ thể thay vì quy kết động cơ.`,
    };
    const close = ['Mệnh', 'Phu Thê', 'Tử Nữ', 'Điền Trạch', 'Phúc Đức'].includes(palace.name);
    const score = mutagen === 'Lộc' ? (close ? 88 : 78) : mutagen === 'Khoa' ? 86 : mutagen === 'Quyền' ? (close ? 54 : 72) : (close ? 26 : 38);
    return { from, to: from === 'A' ? 'B' : 'A', sourceName: source.thienBan.fullName, targetName: target.thienBan.fullName, stem, mutagen, star, palaceName: displayPalace(palace.name), earthlyBranch: palace.earthlyBranch, palaceIndex: palace.index, score,
      paragraph: `${subject}: Can ${stem} làm ${star} Hóa ${mutagen}; sao ${star} nằm tại ${displayPalace(palace.name)} (${palace.canChi}) của ${target.thienBan.fullName}, gợi chủ đề ${area.topic}. ${meaning[mutagen]}` };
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
  const joy = signals.filter(item => item.tone === 'positive');
  const pressures = signals.filter(item => item.tone === 'caution');
  return { name: chart.thienBan.fullName, year: chart.thienBan.viewYear, score, signals, natalJoy,
    decade: decade ? `${decade.decadalRange.join('–')} tuổi ở ${decade.name}` : 'chưa nằm trong 12 mốc Đại vận được hiển thị',
    paragraph: `Năm ${chart.thienBan.viewYear}, ${chart.thienBan.fullName} có Tiểu Hạn tại ${minor.name} (${minor.canChi}) và Lưu Niên tại ${yearly.name} (${yearly.canChi}); ${decade ? `nền Đại vận là ${decade.decadalRange.join('–')} tuổi ở ${decade.name}` : 'tuổi đang xem chưa nằm trong 12 mốc Đại vận, nên không gán một mốc hiện hành'}. ${joy.length ? `${niceNames(joy.map(item => `${item.star} ở ${item.palace} (${item.branch}), ${item.relation}`))} gợi cơ hội chăm chút kết nối hoặc cùng giải quyết một việc còn dang dở.` : 'Chưa có Lưu Lộc, Lưu Khoa hay sao hỷ lưu nổi bật hội trục tình cảm trong bộ quy tắc này; hai người vẫn có thể chủ động tạo thời gian gắn kết.'} ${pressures.length ? `${niceNames(pressures.map(item => `${item.star} ở ${item.palace} (${item.branch}), ${item.relation}`))} nhắc dành dư thời gian và nguồn lực khi có việc gia đình, tránh chọn lúc quá tải để phân xử đúng sai.` : 'Không có nhóm sao lưu gây áp lực được xét hội trục này, nhưng lịch sinh hoạt thực tế vẫn là điều cần thống nhất.'}`,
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
  const a = chartA.thienBan.fullName, b = chartB.thienBan.fullName;
  const element = compareElements(chartA.thienBan.napAmElement, chartB.thienBan.napAmElement);
  const cuc = compareElements(chartA.thienBan.cucElement, chartB.thienBan.cucElement);
  const [stemA, branchA] = chartA.thienBan.yearlyCanChi.split(' ');
  const [stemB, branchB] = chartB.thienBan.yearlyCanChi.split(' ');
  const stems = compareStems(stemA, stemB), branches = compareBranches(branchA, branchB);
  const overlays = getCoupleOverlays(chartA, chartB);
  const pa = personality(chartA), pb = personality(chartB);
  const fitA = partnerFit(chartA, chartB), fitB = partnerFit(chartB, chartA);
  const commonGroup = [...pa.groups].some(group => pb.groups.has(group));
  const bothFast = pa.groups.has('move') && pb.groups.has('move');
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
  const proseAspects = aspects.map(item => ({ ...item, label: item.label.toLowerCase().replace(/ & /g, ' và ') }));
  const strongest = [...proseAspects].sort((x, y) => y.score - x.score)[0];
  const needsCare = proseAspects.filter(item => item.id !== strongest.id).sort((x, y) => x.score - y.score)[0];
  const summary = `${a} và ${b} có điểm dễ phát huy ở ${strongest.label.toLowerCase()}, trong khi ${needsCare.label.toLowerCase()} cần được trao đổi cụ thể hơn. ${label === 'Rất hòa hợp' ? 'Sự đồng điệu là một điểm khởi đầu tốt; giữ lời hứa nhỏ và cùng điều chỉnh khi hoàn cảnh đổi sẽ giúp nó bền hơn.' : 'Hai người có thể xây sự gắn bó bằng cách hiểu nhu cầu khác nhau và phân chia việc chung phù hợp với sức của mỗi người.'}`;
  const relation = overlays[0];
  const relationName = comparePalaceBranches(relation.palaceA.earthlyBranch, relation.palaceB.earthlyBranch).label;
  const overlayParagraph = `Mệnh của ${a} tại ${relation.palaceA.earthlyBranch} đối với Mệnh của ${b} tại ${relation.palaceB.earthlyBranch} tạo thế ${relationName.toLowerCase()}. ${relationName === 'Xung chiếu' ? 'Hai người dễ nhìn cùng một chuyện từ hai phía; sự bổ sung chỉ có ích khi cả hai được trình bày đầy đủ trước khi chốt quyết định.' : relationName === 'Khác nhịp cung vị' ? 'Không có thế đồng cung, tam hợp, xung chiếu hay nhị hợp nổi bật giữa hai vị trí này. Hãy dùng trải nghiệm và thói quen chung để kiểm tra mức đồng điệu, thay vì suy diễn thêm một liên hệ.' : 'Đây là một liên hệ thuận để nhận ra ưu tiên của nhau, nhưng không có nghĩa mọi thói quen sẽ tự khớp. Bàn trước cách dùng thời gian và không gian riêng sẽ giúp hai người tận dụng điểm gần gũi ấy.'}`;
  const sharedJoy = yearRhythms.every(item => item.signals.some(signal => signal.tone === 'positive'));
  const hasPressure = yearRhythms.some(item => item.signals.some(signal => signal.tone === 'caution'));
  const chapters: CoupleChapter[] = [
    { id: 'overview', title: 'Tổng quan độ hòa hợp & Duyên nợ', subtitle: 'Nền tảng của hai người', paragraphs: [summary, `${a} mang ${chartA.thienBan.napAm} (${chartA.thienBan.napAmElement}), còn ${b} mang ${chartB.thienBan.napAm} (${chartB.thienBan.napAmElement}); quan hệ Nạp Âm là ${element.label.toLowerCase()}. ${element.text}`, `Cục ${chartA.thienBan.cucElement} của ${a} và Cục ${chartB.thienBan.cucElement} của ${b} có quan hệ ${cuc.label.toLowerCase()}, được dùng để gợi cách thích nghi với hoàn cảnh. Hai Can ${stemA} – ${stemB} được xét là ${stems.label.toLowerCase()}, còn hai Chi ${branchA} – ${branchB} có ${branches.tags.join(', ').toLowerCase()}. ${branches.score < 50 ? 'Khi có nhiều nghĩa chồng lên nhau, ưu tiên nhận diện điểm dễ va chạm để thỏa thuận cách ứng xử; một nhãn xung hay hình không quyết định kết cục của mối quan hệ.' : 'Những liên hệ thuận chỉ là điểm bắt đầu để tìm tiếng nói chung; cách hai người đối xử với nhau vẫn cần được nuôi dưỡng mỗi ngày.'}`, overlayParagraph], evidence: layers[0].evidence },
    { id: 'personality', title: 'Tính cách, Cảm xúc & Cách yêu', subtitle: 'Mệnh ↔ Mệnh · Mệnh ↔ Phu Thê', paragraphs: [pa.paragraph, pb.paragraph, bothFast ? 'Cả hai Mệnh đều có nhóm chính tinh thiên về chủ động và thay đổi. Hãy phân biệt quyền tự quyết của mỗi người với quyết định chung: việc cá nhân có thể làm nhanh, còn chuyển nhà, vay tiền hay cam kết dài hạn cần một khoảng dừng để cả hai cùng cân nhắc.' : oppositeRhythms ? 'Một bên có nhóm sao thiên về trải nghiệm và hành động, bên kia nghiêng về chăm sóc và cảm giác an toàn. Hai nhu cầu có thể bổ sung cho nhau nếu kế hoạch mới luôn đi cùng thời gian chuẩn bị, và sự thận trọng không biến thành phủ nhận mong muốn khám phá.' : commonGroup ? 'Hai Mệnh có nhóm khí chất gần nhau nên dễ chia sẻ một cách tiếp cận quen thuộc. Điểm cần giữ là khả năng phản biện tử tế: đừng vì hiểu nhau nhanh mà bỏ qua câu hỏi người kia có thực sự muốn cùng lựa chọn đó hay không.' : 'Hai Mệnh có nhóm khí chất khác nhau, gợi cơ hội chia vai theo điều mỗi người làm tốt. Thay vì đo mức yêu bằng một kiểu bày tỏ duy nhất, hãy nói rõ điều nhỏ nào khiến mình cảm thấy được quan tâm.', fitA.paragraph, fitB.paragraph], evidence: layers[2].evidence },
    { id: 'cross', title: 'Tứ Hóa chéo hai chiều', subtitle: 'Ai mang lộc, ai tạo áp lực', paragraphs: ['Mỗi chiều lấy Can năm sinh âm lịch của người phát, xác định bốn sao Lộc, Quyền, Khoa, Kỵ rồi tìm vị trí sao gốc trên lá số người nhận. Đây là phép đối chiếu theo Can năm sinh, không phải phi hóa từ Can từng cung và không thay Tứ Hóa bản mệnh trên lá số người nhận.', 'Hóa Lộc gợi nơi dễ chia sẻ niềm vui và nguồn lực; Hóa Quyền chỉ cách thúc đẩy và phân chia quyền quyết định. Hóa Khoa hướng đến việc hiểu và tháo gỡ, còn Hóa Kỵ giúp gọi tên kỳ vọng hoặc điều còn khó nói để cùng xử lý. Hai chiều được đọc riêng để không biến một người thành bên luôn cho, bên kia luôn nhận.'], evidence: [] },
    { id: 'finance', title: 'Tài chính & Sự nghiệp đồng hành', subtitle: 'Tài Bạch · Quan Lộc', paragraphs: [`Nền Tài Bạch của hai người được đối chiếu ở mức ${round(finance.score / 10)}/10 trong bộ quy tắc này. ${finance.score >= 65 ? 'Đây là nguồn lực để xây những mục tiêu có thể đo được như quỹ dự phòng hoặc một khoản tiết kiệm chung.' : 'Hai người nên bắt đầu từ một ngân sách đơn giản, vì cảm giác đủ hay thiếu có thể khác nhau ngay cả khi tổng thu nhập chưa thay đổi.'} Tiền dành cho nhu cầu cá nhân, hỗ trợ người thân và mục tiêu chung nên được nói thành ba khoản riêng.`, `Quan Lộc được đối chiếu ở mức ${round(career.score / 10)}/10. ${career.score >= 65 ? 'Cả hai có nền tảng để khích lệ nhau theo đuổi công việc, nhưng việc hỗ trợ không có nghĩa phải bỏ mục tiêu riêng.' : 'Khi công việc mỗi người có áp lực riêng, điều cần ưu tiên là lịch nghỉ và mức hỗ trợ có thể thực hiện, thay vì so ai đang cố gắng hơn.'} Mỗi tháng có thể dành một buổi ngắn để bàn thời gian bận rộn, kế hoạch học thêm và việc nhà cần chuyển người phụ trách.`, crossFor(['Tài Bạch', 'Quan Lộc']).length ? `${crossFor(['Tài Bạch', 'Quan Lộc']).map(item => `${item.sourceName} → ${item.targetName}: ${item.star} Hóa ${item.mutagen} tại ${item.palaceName}`).join('; ')}. Những điểm chạm này nên được cụ thể hóa bằng quyền quyết định chi tiêu và nguyên tắc không bảo lãnh hay góp vốn chỉ để chứng minh tình cảm.` : 'Không có sao Tứ Hóa chéo rơi trực tiếp vào Tài Bạch hoặc Quan Lộc trong phép so này. Hai người vẫn nên có quy tắc chung về khoản chi lớn, việc vay mượn và lúc cần cùng tìm tư vấn độc lập.'], evidence: [...finance.evidence, ...career.evidence] },
    { id: 'family', title: 'Gia đạo, Nhà cửa & Duyên con cái', subtitle: 'Điền Trạch · Tử Tức · Phúc Đức', paragraphs: [`Điền Trạch gợi cách hai người muốn tổ chức một nơi có thể trở về, với nền đối chiếu ${round(home.score / 10)}/10. ${home.score >= 65 ? 'Hãy tận dụng sự sẵn sàng vun vén để tạo một nếp sinh hoạt mà cả hai thực sự thấy dễ chịu.' : 'Ưu tiên thống nhất những việc rất cụ thể như độ riêng tư, giờ nghỉ và trách nhiệm dọn dẹp, trước khi tranh luận một hình dung lớn về tổ ấm.'} Một người thích yên tĩnh, người kia thích đón bạn bè vẫn có thể sống thuận nếu có không gian và lịch phù hợp.`, `Phúc Đức của hai người được đọc cùng để hiểu nền nếp gia đình và nguồn nâng đỡ tinh thần, ở mức ${round(roots.score / 10)}/10. Khi có khác biệt giữa hai bên gia đình, hãy dùng lời của đôi bạn để trình bày quyết định chung, tránh để một người phải một mình đứng giữa các kỳ vọng.`, `Tử Tức gợi chủ đề chăm sóc, dạy dỗ và trách nhiệm với thế hệ sau, với mức đối chiếu ${round(children.score / 10)}/10. Hai người nên trao đổi mong muốn có con hay không, thời điểm, phân chia việc chăm sóc và nguồn hỗ trợ; nội dung này không suy ra khả năng sinh sản, số con hoặc giới tính con. Quyết định liên quan sức khỏe sinh sản cần dựa trên nguyện vọng và thông tin y khoa thực tế. ${children.score < 55 ? 'Nếu các nhu cầu chưa đồng nhịp, một cam kết tạm thời có thời hạn xem lại sẽ hữu ích hơn việc yêu cầu câu trả lời ngay.' : 'Sự đồng thuận nên được xem lại khi công việc, sức khỏe hoặc nguồn lực của gia đình thay đổi.'}`], evidence: [...home.evidence, ...children.evidence, ...roots.evidence] },
    { id: 'year', title: `Nhịp vận chung năm ${input.year}`, subtitle: 'Đại vận → Tiểu Hạn → Sao lưu', paragraphs: [...yearRhythms.map(item => item.paragraph), `${sharedJoy ? 'Cả hai cùng có dấu hiệu Lộc, Khoa hoặc sao hỷ lưu hội trục tình cảm, phù hợp để chủ động dành thời gian cho nhau và bàn một việc vui có kế hoạch.' : 'Nhịp năm của hai người không có cùng một nhóm hỷ tín nổi bật; điều này gợi việc linh hoạt chia vai theo nguồn lực từng người, không phải bỏ qua một kế hoạch chung.'} ${hasPressure ? 'Khi một bên bận việc gia đình hoặc đang nhạy cảm hơn, hãy thống nhất tín hiệu xin tạm dừng tranh luận và thời điểm quay lại nói chuyện.' : 'Một lịch hẹn đều đặn và cách báo sớm khi đổi kế hoạch sẽ giúp giữ kết nối ngay cả trong thời gian nhiều việc.'} Sao hỷ bản mệnh được giữ như nền khí chất, không tính nhầm thành sự kiện của riêng năm xem.`], evidence: yearRhythms.flatMap(item => item.natalJoy.map(text => `${item.name} · sao gốc: ${text}.`)) },
    { id: 'advice', title: 'Lời khuyên dung hòa & Giữ lửa', subtitle: 'Đưa sự thấu hiểu vào đời sống', paragraphs: [`Hãy dùng điểm tựa ${strongest.label.toLowerCase()} để tạo một thói quen nhỏ mà cả hai đều chờ đợi: một cuộc hẹn không màn hình, một việc cùng hoàn thành hoặc một lời cảm ơn nói đúng điều người kia đã làm. Đều đặn có giá trị hơn một cử chỉ lớn chỉ xuất hiện khi quan hệ đang căng thẳng.`, `Với ${needsCare.label.toLowerCase()}, mỗi người có thể viết riêng một nhu cầu và một giới hạn trước khi nói chuyện. Lần lượt kể trải nghiệm của mình, để người kia nhắc lại điều đã hiểu rồi mới bàn giải pháp; thống nhất một thay đổi có thể thử trong hai tuần, sau đó cùng xem lại.`, `Giữ quyền lựa chọn và sự tôn trọng cho cả ${a} lẫn ${b}. Điểm số và các liên hệ sao không thay thế sự đồng thuận, trách nhiệm hay trải nghiệm thực tế; điều quan trọng là hai người có được lắng nghe và có thể cùng sửa những việc làm nhau tổn thương hay không.`], evidence: [] },
  ];
  return { input, chartA, chartB, totalScore, weightedScore: round(weightedScore), label, summary, aspects, layers, overlays, crossTransformations, yearRhythms, chapters };
}

export type CoupleReport = ReturnType<typeof generateCoupleReport>;
