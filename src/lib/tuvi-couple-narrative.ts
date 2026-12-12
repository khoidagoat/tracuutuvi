import { RELATIONSHIP_MOTIVES, CROSS_MEANINGS } from './tuvi-couple-depth';
import { getSurroundedIndices } from './tuviEngine';
import { describeStar, natalStars } from './tuvi-interpreter';
import { getFortuneDetails } from './tuvi-fortune';
import { compareElements, STAR_PROFILES } from './tuvi-couple-rules';
import { FAMILY_BEHAVIORS, MAJOR_BEHAVIORS, MONEY_GUIDANCE, MINOR_BEHAVIORS, influenceFor, WORK_BEHAVIORS, type BehaviorContext, type CoupleRole, type Voices } from './tuvi-couple-voices';
import type { AspectId, CoupleScore, YearScore, CoupleAspect, CrossTransformation, getCoupleYearRhythm } from './tuvi-couple';
import type { PalaceView, TuViChartData } from './tuviTypes';

export interface CoupleNarrativePoint { id: string; title: string; text: string; evidence: string[]; months?: number[] }
interface ChapterBase { title: string; subtitle: string; evidence: string[] }
export type CoupleChapter = ChapterBase & ({
  id: 'overview' | 'personality' | 'cross' | 'finance' | 'family' | 'year';
  scores: CoupleScore[]; opening: string;
  compatible: CoupleNarrativePoint[]; frictions: CoupleNarrativePoint[];
  reconciliation: string;
} | { id: 'advice'; rules: CoupleNarrativePoint[] });
const roleIndex = (role: CoupleRole) => role === 'A' ? 0 : 1;
const voice = (variants: Voices, role: CoupleRole) => variants[roleIndex(role)];
const prettyPalace = (name: string) => name === 'Tử Nữ' ? 'Tử Tức' : name;
const palaceFor = (chart: TuViChartData, name: string) => chart.palaces.find(palace => palace.name === (name === 'Tử Tức' ? 'Tử Nữ' : name))!;
const CONTEXT_PALACE: Record<BehaviorContext, string> = { self: 'Mệnh', partner: 'Phu Thê', money: 'Tài Bạch', home: 'Điền Trạch', children: 'Tử Tức' };

export function coupleBehavior(chart: TuViChartData, role: CoupleRole, context: BehaviorContext, otherName = 'người gắn bó') {
  const palace = palaceFor(chart, CONTEXT_PALACE[context]);
  const borrowed = palace.majorStars.length === 0;
  const opposite = chart.palaces[getSurroundedIndices(palace.index).opposite];
  const stars = borrowed ? opposite.majorStars : palace.majorStars;
  const primary = stars.find(star => star.brightnessShort !== 'H' && MAJOR_BEHAVIORS[star.name])
    ?? stars.find(star => MAJOR_BEHAVIORS[star.name]);
  const authored = primary ? MAJOR_BEHAVIORS[primary.name][context] : {
    good: ['sẵn lòng quan sát và điều chỉnh trước khi quyết định chuyện chung', 'có thể góp một góc nhìn linh hoạt khi kế hoạch thay đổi'],
    friction: ['dễ chờ tín hiệu từ người thương lâu hơn mức cần thiết', 'có thể chưa nói rõ điều mình muốn khi hoàn cảnh còn nhiều thay đổi'],
  } as const;
  const name = chart.thienBan.fullName;
  const named = (text: string) => text.replaceAll('người thương', () => otherName);
  const family = FAMILY_BEHAVIORS.find(item => stars.filter(star => (item.names as readonly string[]).includes(star.name)).length >= 2);
  const second = stars.find(star => star.name !== primary?.name && MAJOR_BEHAVIORS[star.name]);
  const support = family ? voice(family.good, role) : second ? voice(MAJOR_BEHAVIORS[second.name][context].good, role) : '';
  const evidence = `${name} · ${CONTEXT_PALACE[context]} tại ${palace.canChi}: ${borrowed ? `Vô Chính Diệu; tham khảo sao cung ${opposite.name} tại ${opposite.earthlyBranch}: ` : ''}${stars.map(describeStar).join(', ') || 'chưa có chính tinh'}${palace.tuanTrietBadges.length ? `; ${palace.tuanTrietBadges.join('/')}` : ''}.`;
  return {
    name, role, context, palace, stars, primary: primary?.name, borrowed, evidence,
    group: STAR_PROFILES[primary?.name ?? '']?.group ?? 'think',
    good: `${name} ${named(voice(authored.good, role))}`,
    friction: `${name} ${named(voice(authored.friction, role))}`,
    support: support ? `${name} ${named(support)}` : '',
  };
}

export function crossBehavior(source: TuViChartData, target: TuViChartData, role: CoupleRole, mutagen: CrossTransformation['mutagen'], palace: PalaceView) {
  const a = source.thienBan.fullName, b = target.thienBan.fullName;
  const influence = influenceFor(palace.name);
  const reading = `${a} ${voice(influence[mutagen], role).replaceAll('người thương', () => b)}`;
  const contribution = mutagen === 'Quyền'
    ? `${a} có thể giúp ${b} chủ động hơn khi cân nhắc về ${influence.topic}`
    : mutagen === 'Kỵ' ? `${a} có thể hiểu rõ hơn điều ${b} lo lắng về ${influence.topic}` : reading;
  const tension = mutagen === 'Lộc'
    ? `${a} có thể quá chiều lòng ${b} khi cả hai chưa hiểu rõ mong muốn của nhau về ${influence.topic}`
    : mutagen === 'Khoa' ? `${a} dễ vội phân tích về ${influence.topic} trong khi ${b} cần được lắng nghe` : reading;
  return { contribution, tension };
}

interface NarrativeInput {
  chartA: TuViChartData; chartB: TuViChartData;
  scores: Record<AspectId, CoupleAspect> & { total: CoupleScore; year: YearScore };
  crossTransformations: CrossTransformation[];
  yearRhythms: ReturnType<typeof getCoupleYearRhythm>[];
  overlays: { score: number }[];
}
const point = (id: string, title: string, text: string, evidence: string[] = [], months?: number[]): CoupleNarrativePoint =>
  ({ id, title, text, evidence, ...(months ? { months } : {}) });

type Person = ReturnType<typeof coupleBehavior>;
const sharedConsequences: Record<BehaviorContext, { good: string; friction: string }> = {
  self: { good: 'Cách nhìn gần nhau giúp nhanh nhận ra thiện ý, nhưng mỗi người vẫn có mức độ tự chủ riêng.', friction: 'Cùng bảo vệ lòng tự trọng có thể khiến cả hai chờ đối phương xuống nước trước.' },
  partner: { good: 'Nhu cầu tình cảm gần nhau giúp dễ đón nhận sự quan tâm, miễn là không mặc nhiên cho rằng người kia luôn hiểu mình.', friction: 'Cùng mong được trấn an có thể khiến hai người đều đợi được chăm sóc trong lúc chưa ai nói rõ điều đang thiếu.' },
  money: { good: 'Đồng điệu về giá trị của tiền giúp dễ thống nhất ưu tiên, dù khả năng đóng góp của mỗi người có thể khác.', friction: 'Nếu cùng dè dặt hoặc cùng muốn tự quyết về tiền, bất đồng dễ kéo dài vì không ai muốn nới giới hạn trước.' },
  home: { good: 'Quan niệm gần nhau về tổ ấm giúp giảm va chạm khi bàn tới nơi ở và trách nhiệm gia đình.', friction: 'Cùng cần được tôn trọng nếp sống riêng có thể khiến một điều chỉnh nhỏ cũng bị hiểu thành phải nhường hết cho người kia.' },
  children: { good: 'Sự đồng thuận về giá trị giáo dục giúp người lớn nhất quán hơn, đồng thời vẫn cần linh hoạt theo nhu cầu của trẻ.', friction: 'Khi có chung một nỗi lo về trẻ, cả hai dễ củng cố sự lo lắng của nhau thay vì nhìn lại kỳ vọng ban đầu.' },
};

function pair(id: string, title: string, x: Person, y: Person, tone: 'good' | 'friction') {
  const motiveA = RELATIONSHIP_MOTIVES[x.context][x.group][tone];
  const motiveB = RELATIONSHIP_MOTIVES[y.context][y.group][tone];
  const reason = x.group === y.group
    ? `Ở khía cạnh này, ${x.name} và ${y.name} có một điểm gần nhau, đó là ${motiveA}. ${tone === 'good'
      ? sharedConsequences[x.context].good : sharedConsequences[x.context].friction}`
    : `Với ${x.name}, ${motiveA}. Ở ${y.name}, ${motiveB}.`;
  return point(id, title, `${x[tone]}. ${y[tone]}.\n\n${reason}`, [x.evidence, y.evidence]);
}

function rated(score: CoupleScore, challenge: string, mixed: string, advantage: string) {
  return score.score < 60 ? challenge : score.score >= 75 ? advantage : mixed;
}


function workStyle(chart: TuViChartData, role: CoupleRole, other: string) {
  const palace = palaceFor(chart, 'Quan Lộc');
  const host = palace.majorStars.length ? palace : chart.palaces[getSurroundedIndices(palace.index).opposite];
  const group = STAR_PROFILES[host.majorStars[0]?.name]?.group ?? 'think';
  const text = (variants: Voices) => `${chart.thienBan.fullName} ${voice(variants, role).replaceAll('người thương', () => other)}`;
  return { good: text(WORK_BEHAVIORS[group].good), friction: text(WORK_BEHAVIORS[group].friction),
    evidence: `${chart.thienBan.fullName} · Quan Lộc${host === palace ? '' : ' mượn sao từ ' + host.name} tại ${host.canChi} · ${host.majorStars.map(describeStar).join(', ')}.` };
}

function yearChapter({ chartA, chartB, yearRhythms, scores }: NarrativeInput): CoupleChapter {
  const a = chartA.thienBan.fullName, b = chartB.thienBan.fullName, year = chartA.thienBan.viewYear;
  const monthsB = getFortuneDetails(chartB).months;
  const months = getFortuneDetails(chartA).months.map(left => {
    const right = monthsB.find(item => item.month === left.month)!;
    const lower = Math.min(left.score, right.score);
    const person = left.score <= right.score ? a : b;
    const host = left.score <= right.score ? left.palace : right.palace;
    return { month: left.month, lower, person, host, combined: lower * 0.7 + (left.score + right.score) * 0.15,
      evidence: `${year} · Tháng ${left.month} âm: ${a} ${left.score}/100 (${left.palace.name} tại ${left.palace.earthlyBranch}); ${b} ${right.score}/100 (${right.palace.name} tại ${right.palace.earthlyBranch}).` };
  });
  const easier = [...months].sort((x, y) => y.combined - x.combined || x.month - y.month).slice(0, 2);
  const slower = months.filter(m => !easier.includes(m)).sort((x, y) => x.lower - y.lower || x.month - y.month).slice(0, 2);
  const [first, second] = [...slower].sort((x, y) => x.month - y.month);
  const [start, backup] = easier.map(m => m.month).sort((x, y) => x - y);
  const plan = easier.every(m => m.lower >= 65) && scores.year.score >= 60;
  const evidence = yearRhythms.flatMap(r => [
    `${r.name} · Lưu Niên tại ${prettyPalace(r.yearly.name)} (${r.yearly.canChi}), Tiểu Hạn tại ${prettyPalace(r.minor.name)} (${r.minor.canChi}).`,
    ...r.signals.map(s => `${r.name} · ${s.star} ở ${s.palace} (${s.branch}), ${s.relation}.`),
  ]);
  const both = `${a} và ${b}`;
  const sensitive = (m: typeof first) => {
    const topic = influenceFor(m.host.name).topic;
    return m.lower < 60 ? `${m.person} có thể nhạy cảm hơn khi nói về ${topic}`
      : `${m.person} có thể cần thêm thời gian cân nhắc về ${topic}`;
  };
  const priority = first.lower <= second.lower ? first : second;
  const secondTopic = influenceFor(second.host.name).topic;
  const later = secondTopic === influenceFor(first.host.name).topic
    ? `Tháng ${second.month} âm, ${second.person} cũng có thể cần thêm sự cảm thông về điều này.`
    : `Sang tháng ${second.month} âm, điều ${second.person} có thể bận tâm hơn là ${secondTopic}.`;
  return {
    id: 'year', scores: [scores.year], title: `Nhịp vận chung năm ${year}`, subtitle: 'Thời điểm thuận lợi và lúc cần kiên nhẫn',
    opening: rated(scores.year,
      `Trong năm ${year}, ${both} dễ căng thẳng nếu một người muốn tiến nhanh hơn người kia. Cả hai sẽ thấy nhẹ lòng hơn khi có thể nói ra những điều còn phân vân.`,
      `Năm ${year} khá ổn định với ${both}. Những dự định chung dễ tiến triển khi mỗi người có thời gian cân nhắc theo cách của mình.`,
      `Điểm thuận của ${both} trong năm ${year} là dễ tìm được tiếng nói chung về tương lai. Đây là dịp để cả hai hiểu rõ hơn mình muốn gắn bó đến đâu.`),
    compatible: [
      point('months-easier', 'Lúc dễ tìm được đồng thuận', plan
        ? `Tháng ${start} và tháng ${backup} âm lịch thuận để ${both} bàn sâu hơn về những dự định mà cả hai đều mong muốn. Điểm thuận ở đây là dễ nghe hết quan điểm của nhau và cân nhắc sự sẵn sàng của cả hai trước khi đi tới quyết định.`
        : `Tháng ${start} và tháng ${backup} âm lịch có phần thuận hơn để ${both} chia sẻ mong muốn, kể cả khi chưa sẵn sàng quyết định. Những khoảng thuận hơn có thể dùng để hiểu rõ mong đợi của nhau, không cần biến sự đồng lòng nhất thời thành một lời hứa vượt quá khả năng hiện tại.`,
      easier.map(m => m.evidence), [start, backup]),
      point('year-support', 'Điều có thể làm cùng nhau', yearRhythms.some(r => r.signals.some(s => s.tone === 'positive' && s.palace === 'Phu Thê'))
        ? `${both} dễ gần nhau hơn khi nói về ý nghĩa của sự cam kết và những điều mỗi người trân trọng trong tình cảm. Sự gần gũi này có thể giúp hai người nói thật hơn về mức độ gắn bó mình mong muốn, thay vì chỉ chú ý đến việc người kia có đồng ý tiến xa hay không.`
        : `${both} có thể nâng đỡ nhau bằng cách cùng nhìn lại điều gì đáng theo đuổi và điều gì đang khiến mỗi người quá sức. Việc nhận ra giới hạn hiện tại giúp tránh đặt thêm áp lực lên một người chỉ vì người còn lại đang có nhiều động lực hơn.`),
    ],
    frictions: [
      point('months-sensitive', 'Khi cảm xúc cần được để ý', `Tháng ${first.month} âm, ${sensitive(first)}. ${later}\n\nĐây là những khoảng cần chú ý tới cách đón nhận cảm xúc của nhau. Khi một người đang căng thẳng, sự im lặng hoặc góp ý quá nhanh dễ được hiểu khác với ý định ban đầu, nên việc xác nhận điều đang lo sẽ hữu ích hơn là vội kết luận về tình cảm.`,
        [first.evidence, second.evidence], [first.month, second.month]),
      point('year-pressure', 'Khi mức độ sẵn sàng khác nhau', priority.lower < 60
        ? `Nếu ${priority.person} cần chậm lại, ${priority.person === a ? b : a} có thể hiểu sự dè dặt ấy là thiếu tin tưởng vào mối quan hệ. Sự chênh lệch nhịp độ này đáng được nhìn như nhu cầu khác nhau ở thời điểm hiện tại, để người đi chậm không phải gắng hứa chỉ vì sợ làm người kia thất vọng.`
        : `Ngay cả khi khá đồng lòng, ${both} vẫn có thể ngại nói ra băn khoăn vì sợ làm người kia mất hứng. Càng để những băn khoăn nằm ngoài cuộc trao đổi, hai người càng khó nhận ra lúc nào một người đang đồng ý vì nể thay vì thực sự sẵn sàng.`),
    ],
    reconciliation: `Khi bàn chuyện chung vào tháng ${start} âm hoặc tháng ${backup} âm, ${both} nên nói rõ điều mình đã sẵn sàng và điều còn cần thời gian.`,
    evidence,
  };
}

function reaction(person: Person, other: string) {
  const stars = natalStars(person.palace);
  const minor = MINOR_BEHAVIORS.find(group => group.names.some(name => stars.some(s => s.name === name)));
  if (!minor) return { text: person.friction, advice: 'nói rõ cảm xúc trước khi giải thích quan điểm của mình' };
  return { text: `${person.name} ${voice(minor.friction, person.role).replaceAll('người thương', () => other)}`, advice: minor.advice };
}

const care = {
  lead: ['hay thể hiện tình cảm bằng cách chủ động gánh vác', 'thường để sự tận tâm nói thay lời yêu'],
  care: ['chú ý đến những điều giúp người kia thấy an lòng', 'biết lắng nghe cả những cảm xúc khó gọi tên'],
  think: ['muốn cùng tìm cách tháo gỡ những điều còn khúc mắc', 'thể hiện sự quan tâm qua việc tìm hiểu lý do đằng sau cảm xúc'],
  move: ['thường bộc lộ tình cảm một cách nồng nhiệt', 'biết khơi gợi niềm vui khi cùng khám phá điều mới'],
} as const;

const priorities: Record<AspectId, [string, string]> = {
  foundation: ['nhìn về cùng một hướng', 'mức độ gắn bó mà mỗi người mong muốn'],
  affection: ['bày tỏ sự quan tâm', 'cách mỗi người muốn được yêu thương'],
  communication: ['gỡ rối cho nhau', 'ranh giới giữa góp ý và quyết định thay'],
  finance: ['ủng hộ mục tiêu nghề nghiệp của nhau', 'sự khác biệt trong cách nhìn về tiền'],
  home: ['dung hòa nếp sống riêng', 'ranh giới giữa chuyện đôi lứa và kỳ vọng của gia đình'],
  children: ['hiểu nhau khi bàn về con cái', 'những kỳ vọng khác nhau về chuyện con cái'],
};

export function buildCoupleNarrative(input: NarrativeInput): { summary: string; chapters: CoupleChapter[] } {
  const { chartA, chartB, scores, crossTransformations: cross, overlays } = input;
  const a = chartA.thienBan.fullName, b = chartB.thienBan.fullName, both = `${a} và ${b}`;
  const people = (context: BehaviorContext) =>
    [coupleBehavior(chartA, 'A', context, b), coupleBehavior(chartB, 'B', context, a)] as const;
  const [selfA, selfB] = people('self'), [loveA, loveB] = people('partner');
  const [moneyA, moneyB] = people('money'), [homeA, homeB] = people('home'), [childA, childB] = people('children');
  const workA = workStyle(chartA, 'A', b), workB = workStyle(chartB, 'B', a);
  const ranked = [scores.foundation, scores.affection, scores.communication, scores.finance, scores.home, scores.children]
    .sort((x, y) => y.score - x.score);
  const strength = priorities[ranked[0].id][0], attention = priorities[ranked[5].id][1];
  const summary = rated(scores.total,
    `${both} cần kiên nhẫn để hiểu nhau hơn về ${attention}. Một điểm tựa cho cả hai là khả năng ${strength}.`,
    `${both} có thể ${strength} khá tự nhiên. Điều đáng dành thêm thời gian tìm hiểu là ${attention}.`,
    `${both} dễ ${strength} và ${priorities[ranked[1].id][0]}. Cả hai vẫn nên trao đổi thẳng thắn về ${attention}.`);

  const element = compareElements(chartA.thienBan.napAmElement, chartB.thienBan.napAmElement);
  const [source, recipient] = element.direction.startsWith('B') ? [b, a] : [a, b];
  const aligned = overlays[3].score >= 70;
  const mutual = overlays[1].score >= 70 && overlays[2].score >= 70;
  const pull = mutual ? `${both} dễ nhận ra ở nhau những nét mình mong đợi ở người đồng hành.`
    : overlays[0].score >= 70 ? `${both} dễ thấy thân thuộc vì có những cách nhìn khá gần nhau.`
    : `${both} có thể bị thu hút bởi cách người kia nhìn nhận những điều mình ít để ý.`;
  const overview: CoupleChapter = {
    id: 'overview', title: 'Tổng quan độ hòa hợp & Duyên nợ', subtitle: 'Sức hút và khả năng gắn bó',
    scores: [scores.total, scores.foundation], evidence: [],
    opening: rated(scores.total,
      `Trở ngại của ${both} nằm ở ${attention}. ${pull}`,
      `${pull} Sự gắn bó sẽ vững hơn khi cả hai hiểu rõ ${attention}.`,
      `${pull} Lợi thế của hai người là sẵn lòng tìm hiểu điều quan trọng với nhau trước khi tính chuyện lâu dài.`),
    compatible: [
      point('attraction', 'Điều khiến hai người quý nhau', `${selfA.support || selfA.good}. ${selfB.support || selfB.good}.\n\n${mutual ? "Sức hút này có thể đến từ cảm giác người kia có điều mình đang tìm kiếm, nên việc mở lòng thường tự nhiên hơn. Sự thân thuộc vẫn cần thời gian để trở thành niềm tin qua cách cả hai cư xử khi bất đồng." : "Sự hấp dẫn có thể đến từ những điều mỗi người ít thể hiện ở bản thân. Muốn đi xa, cả hai cần hiểu cả những nhu cầu kín đáo phía sau nét tính cách khiến mình chú ý."}`, [selfA.evidence, selfB.evidence]),
      point('elements', 'Cách hai người nâng đỡ nhau', element.label === 'Tương sinh'
        ? `Sự ủng hộ của ${source} có thể giúp ${recipient} yên tâm bộc lộ những mong muốn còn ngại nói ra.`
        : element.label === 'Tỷ hòa'
          ? `${both} dễ đồng cảm với nhu cầu được an tâm của nhau, kể cả khi chưa nói hết những điều còn lo lắng.`
          : `Góc nhìn khác nhau của ${both} có thể giúp mỗi người nhận ra điều mình còn bỏ sót trước một lựa chọn quan trọng.`),
    ],
    frictions: [
      point('pace', 'Mức độ sẵn sàng', mutual
        ? `Vì dễ thấy hợp nhau, ${both} có thể mặc nhiên cho rằng người kia cũng muốn tiến xa với cùng tốc độ.`
        : `${both} có thể hiểu khác nhau về sự gắn bó. Sự gần gũi mà một người thấy vừa đủ đôi khi vẫn khiến người kia băn khoăn.`),
      point('direction', 'Cách đi đến quyết định', aligned
        ? `Khi đã cùng hướng tới một điều, ${both} dễ bỏ qua những giới hạn riêng mà mỗi người vẫn muốn giữ.`
        : `${both} có thể cùng mong một kết quả nhưng khác nhau về mức độ sẵn lòng thay đổi để đạt được điều đó. Một người cần thấy triển vọng mới yên tâm bước tiếp, trong khi người kia cần giữ được những điểm tựa quen thuộc. Khác biệt này dễ thành áp lực nếu sự dè dặt bị hiểu là thiếu tình cảm.`),
    ],
    reconciliation: aligned
      ? `${both} nên nói rõ giới hạn riêng ngay cả khi đã đồng ý về hướng đi chung.`
      : `${both} hãy chia sẻ điều mình sẵn lòng điều chỉnh và điều còn cần thời gian để thích nghi.`,
  };

  const fit = (ideal: Person, actual: Person) => ideal.stars.some(x => actual.stars.some(y =>
    x.name === y.name || STAR_PROFILES[x.name]?.group === STAR_PROFILES[y.name]?.group));
  const fitsA = fit(loveA, selfB), fitsB = fit(loveB, selfA);
  const likeness = fitsA && fitsB ? `${both} đều có nét gần với hình mẫu người yêu của nhau.`
    : fitsA || fitsB ? `${fitsA ? b : a} có nhiều nét gần với điều ${fitsA ? a : b} tìm kiếm ở người yêu.`
    : `${both} có thể bày tỏ tình yêu theo cách khác với điều người kia vẫn mong đợi.`;
  const left = reaction(selfA, b), right = reaction(selfB, a);
  const love: CoupleChapter = {
    id: 'personality', scores: [scores.affection], title: 'Tính cách, Cảm xúc & Cách yêu', subtitle: 'Điều mỗi người cần khi yêu',
    opening: rated(scores.affection,
      `${likeness} Lúc giận, cả hai dễ chú ý đến phản ứng của nhau mà bỏ qua điều khiến người kia buồn.`,
      `${likeness} Hiểu cách mỗi người đón nhận tình cảm sẽ giúp cả hai bớt phải đoán ý.`,
      `${likeness} Điểm mạnh của hai người là dễ nhận ra thiện ý trong cách đối phương quan tâm.`),
    compatible: [
      pair('love-needs', 'Điều tạo cảm giác an tâm', loveA, loveB, 'good'),
      point('love-expression', 'Cách bày tỏ sự quan tâm',
        `${selfA.support ? selfA.good : selfA.name + ' ' + care[selfA.group][0]}. ${selfB.support ? selfB.good : selfB.name + ' ' + care[selfB.group][1]}.`, [selfA.evidence, selfB.evidence]),
    ],
    frictions: [
      point('love-reaction', 'Phản ứng khi bất đồng', `${left.text}. ${right.text}.\n\n${selfA.group === selfB.group ? "Khi cả hai phản ứng gần giống nhau, mỗi người dễ nghĩ đối phương phải tự hiểu vì sao mình buồn. Điều thiếu lúc ấy thường là lời giải thích về nhu cầu đang bị bỏ qua." : `Sự khác biệt trong phản ứng có thể khiến ${a} thấy mình đang nói điều cần thiết, còn ${b} lại chú ý nhiều hơn đến giọng điệu khi nghe. Nếu chỉ tiếp tục bảo vệ ý mình, hai người sẽ khó nhận ra cảm giác bị tổn thương ở phía còn lại.`}`, [selfA.evidence, selfB.evidence]),
      pair('love-worry', 'Điều dễ làm tổn thương nhau', loveA, loveB, 'friction'),
    ],
    reconciliation: left.advice === right.advice ? `${both} nên ${left.advice} để cuộc trò chuyện dễ tiếp tục hơn.`
      : `${a} nên ${left.advice}. ${b} có thể ${right.advice}.`,
    evidence: [],
  };

  const byType = (type: CrossTransformation['mutagen']) => cross.filter(item => item.mutagen === type);
  const exchange = (type: CrossTransformation['mutagen'], title: string, field: 'contribution' | 'tension') => {
    const directions = byType(type);
    return point(`cross-${type}`, title, directions.map((item, index) => {
      const host = influenceFor(item.palaceName);
      const meaning = CROSS_MEANINGS[type][index as 0 | 1];
      return `${item[field]}. ${meaning}, nhất là trong cách ${item.sourceName} và ${item.targetName} nhìn nhận ${host.topic}.`;
    }).join('\n\n'), directions.map(item => item.evidence));
  };
  const [worryA, worryB] = byType('Kỵ').map(item => influenceFor(item.palaceName));
  const concern = worryA === worryB ? worryA.topic : `${worryA.topic} và ${worryB.topic}`;
  const exchangeChapter: CoupleChapter = {
    id: 'cross', scores: [scores.communication], title: 'Tứ Hóa chéo hai chiều', subtitle: 'Ai động viên, ai gỡ rối, ai tạo áp lực',
    opening: rated(scores.communication,
      `${both} dễ hiểu lầm nhau khi nói về ${concern}. Ngay cả lời khuyên xuất phát từ sự quan tâm cũng có thể khiến người nghe thấy bị phán xét.`,
      `${both} có thể giúp nhau nhìn rõ hơn điều đang băn khoăn. Cả hai cần lựa lời khi nói về ${concern}.`,
      `${both} đặc biệt hợp khi cùng phân tích một điều khó quyết định. Chủ đề cần sự tế nhị hơn là ${concern}.`),
    compatible: [
      exchange('Lộc', 'Hóa Lộc · Sự hào phóng và động viên', 'contribution'),
      exchange('Khoa', 'Hóa Khoa · Ai giúp ai gỡ rối', 'contribution'),
    ],
    frictions: [
      exchange('Quyền', 'Hóa Quyền · Khi chủ động thành áp đặt', 'tension'),
      exchange('Kỵ', 'Hóa Kỵ · Điều khiến nhau chạnh lòng', 'tension'),
    ],
    reconciliation: worryA === worryB
      ? `${both} nên ${worryA.advice}. Hãy để mỗi người tự quyết phần liên quan đến mình.`
      : `${a} có thể ${worryA.advice}. ${b} nên ${worryB.advice}.`,
    evidence: [],
  };

  const moneyAdvice = (person: Person) => MONEY_GUIDANCE[person.primary ?? ''] ?? 'trao đổi về mức chi tiêu khiến mình thấy an tâm';
  const moneyTip = moneyAdvice(moneyA) === moneyAdvice(moneyB)
    ? `${both} nên ${moneyAdvice(moneyA)}.`
    : `${a} nên ${moneyAdvice(moneyA)}. ${b} có thể ${moneyAdvice(moneyB)}.`;
  const finance: CoupleChapter = {
    id: 'finance', title: 'Tài chính & Sự nghiệp đồng hành', subtitle: 'Thái độ với tiền và cách hỗ trợ nhau',
    scores: [scores.finance], evidence: [],
    opening: rated(scores.finance,
      `${both} dễ bất đồng khi phải cân nhắc giữa cơ hội và sự ổn định. Điều làm cả hai căng thẳng có thể là cảm giác mình không được tôn trọng khi lựa chọn.`,
      `${both} có thể hỗ trợ nhau trong công việc dù chưa hẳn đã cùng cách nhìn về tiền. Mỗi người có thể cần một mức an toàn khác nhau để thấy yên tâm.`,
      `Lợi thế của ${both} là biết cân nhắc mục tiêu lâu dài khi nói về tiền và công việc. Sự ủng hộ của người này có thể giúp người kia tự tin hơn vào lựa chọn riêng.`),
    compatible: [
      pair('money-values', 'Điều mỗi người coi trọng khi dùng tiền', moneyA, moneyB, 'good'),
      point('work-support', 'Cách nâng đỡ nhau trong công việc', `${workA.good}. ${workB.good}.\n\n${scores.finance.score >= 75 ? "Khả năng bổ trợ này rõ nhất khi một người được quyền chọn hướng đi, còn người kia góp thêm góc nhìn và sự động viên. Cùng quan tâm đến tương lai không đòi hỏi hai người phải có cùng tham vọng hoặc cùng cách phát triển." : "Sự hỗ trợ hữu ích hơn khi cả hai hiểu người kia đang cần lời khuyên, sự ghi nhận hay thời gian tự cân nhắc. Khi khả năng tài chính còn hạn chế, kỳ vọng nghề nghiệp cũng cần được đặt vừa sức từng người."}`, [workA.evidence, workB.evidence]),
    ],
    frictions: [
      pair('money-pressure', 'Khi ưu tiên tài chính khác nhau', moneyA, moneyB, 'friction'),
      point('work-pressure', 'Khi công việc ảnh hưởng đến tình cảm', `${workA.friction}. ${workB.friction}.\n\nKhi áp lực kéo dài, ${a} có thể không còn đủ bình tĩnh để đón nhận điều ${b} muốn chia sẻ, và ngược lại. Nếu chỉ nhìn vào sự ít quan tâm ở bề ngoài, cả hai dễ bỏ sót cảm giác quá tải hoặc nỗi sợ mình chưa làm đủ tốt.`, [workA.evidence, workB.evidence]),
    ],
    reconciliation: moneyTip,
  };

  const homeFocus = rated(scores.home,
    `Điểm khó với ${both} là dung hòa nếp sống riêng và mong đợi của gia đình.`,
    `${both} có thể tìm được sự cân bằng giữa gần gũi và tự chủ nếu hiểu rõ thói quen của nhau.`,
    `Sự đồng điệu trong cách hình dung về tổ ấm là thế mạnh của ${both}.`);
  const kidsFocus = rated(scores.children,
    'Nếu bàn đến con cái, hai người có thể khác nhau về cách đặt giới hạn cho trẻ.',
    'Chuyện con cái, nếu cả hai quan tâm, cần được trao đổi từ mong muốn riêng của mỗi người.',
    'Nếu cùng quan tâm đến chuyện con cái, khả năng lắng nghe quan điểm của nhau là một lợi thế.');
  const homeGuide = {
    lead: 'phân biệt điều thực sự cần thống nhất với thói quen riêng của mỗi gia đình',
    care: 'nói rõ giới hạn mình cần để có thể quan tâm đến người thân mà vẫn thấy thoải mái',
    think: 'lắng nghe lý do đằng sau nếp sống khác mình trước khi đề nghị thay đổi',
    move: 'tìm hiểu điều người kia muốn giữ ổn định trước khi thay đổi nếp sống',
  };
  const childGuide = {
    lead: 'cân nhắc khả năng của trẻ khi đặt kỳ vọng',
    care: 'giữ sự dịu dàng mà vẫn cho trẻ cơ hội tự lập',
    think: 'để trẻ có thời gian bộc lộ cảm xúc trước khi giải thích điều đúng sai',
    move: 'thống nhất giới hạn đủ rõ để trẻ có thể tự do khám phá trong sự an toàn',
  };
  const familyTip = scores.home.score <= scores.children.score
    ? `${both} nên ${homeGuide[homeA.group]}. ${homeA.group === homeB.group ? '' : `Cả hai cũng cần ${homeGuide[homeB.group]}.`}`.trim()
    : `Nếu cùng bàn về con cái, ${both} nên ${childGuide[childA.group]}. ${childA.group === childB.group ? '' : `Hai người cũng có thể ${childGuide[childB.group]}.`}`.trim();
  const family: CoupleChapter = {
    id: 'family', title: 'Gia đạo, Nhà cửa & Duyên con cái', subtitle: 'Nếp sống, sự riêng tư và quan điểm nuôi dạy trẻ',
    scores: [scores.home, scores.children], evidence: [],
    opening: `${homeFocus} ${kidsFocus}`,
    compatible: [
      pair('home-values', 'Điều tạo cảm giác thuộc về một mái nhà', homeA, homeB, 'good'),
      point('family-roots', 'Gắn bó với gia đình mà vẫn có khoảng riêng',
        `${a} và ${b} đều mang theo những quan niệm về bổn phận, sự hiếu thuận và cách thể hiện tình thân. ${scores.home.score >= 75
          ? 'Điểm thuận là cả hai có khả năng trân trọng giá trị của nhau mà không buộc đối phương phải sống giống gia đình mình.'
          : 'Điều cần tìm hiểu là mỗi người coi việc nào thuộc trách nhiệm với người thân, việc nào nên để hai người tự lựa chọn.'}\n\nKhi ranh giới ấy rõ ràng, sự gắn bó với gia đình có thể trở thành chỗ dựa tinh thần. Nếu không nói ra, một người dễ xem việc nhường người thân là lẽ tự nhiên, còn người kia cảm thấy mong muốn của mình bị đặt sau cùng.`,
        [chartA, chartB].map(chart => `${chart.thienBan.fullName} · Phúc Đức tại ${palaceFor(chart, 'Phúc Đức').canChi}.`)),
      pair('children-values', 'Giá trị muốn truyền cho trẻ', childA, childB, 'good'),
    ],
    frictions: [
      pair('home-pressure', 'Nếp sống và ranh giới riêng', homeA, homeB, 'friction'),
      pair('children-pressure', 'Khác biệt trong cách nhìn về việc dạy trẻ', childA, childB, 'friction'),
    ],
    reconciliation: familyTip,
  };

  const [controlA, controlB] = byType('Quyền').map(item => influenceFor(item.palaceName));
  const advice: CoupleChapter = {
    id: 'advice', title: 'Giữ lửa tình cảm', subtitle: 'Ba nguyên tắc dành riêng cho hai người',
    rules: [
      point('rule-listen', '1. Hiểu cách người kia đón nhận tình cảm', fitsA && fitsB
        ? `${both} dễ thấy thân thuộc, nhưng vẫn nên để người kia nói ra nhu cầu của mình thay vì tự đoán.`
        : `${both} thử để ý lúc nào người kia cảm thấy được quan tâm nhất. Đó có thể là cách bày tỏ khác với điều mỗi người vẫn quen.`, [loveA.evidence, loveB.evidence]),
      point('rule-choice', '2. Để sự chủ động đi cùng tôn trọng', controlA === controlB
        ? `Khi bàn về ${controlA.topic}, ${both} hãy để mỗi người nêu mong muốn riêng trước khi tìm điểm chung.`
        : `${a} nên dành chỗ cho ý kiến của ${b} về ${controlA.topic}. Khi nói về ${controlB.topic}, ${b} cũng nên để ${a} tự cân nhắc.`, byType('Quyền').map(item => item.evidence)),
      point('rule-priority', '3. Nói sớm về điều còn vướng', `Khi nói về ${attention}, ${both} hãy bắt đầu bằng cảm nhận của mình. Cách nói này giúp người kia hiểu điều cần thay đổi mà không phải tự bảo vệ mình.`),
    ], evidence: [],
  };
  const ruleReasons = [
    fitsA && fitsB
      ? 'Sự quen thuộc dễ khiến cả hai ngừng hỏi xem người kia có còn thấy thoải mái hay không. Giữ được sự tò mò về nhau giúp tình cảm thích nghi khi mỗi người trưởng thành và thay đổi.'
      : 'Cách quan tâm không giống nhau dễ tạo cảm giác cho đi nhiều mà vẫn chưa được hiểu. Việc ghi nhận thiện ý rồi nói thêm nhu cầu của mình giúp cả hai điều chỉnh mà không thấy bị phủ nhận.',
    controlA === controlB
      ? 'Cả hai cùng muốn có tiếng nói ở một chủ đề nên sự chủ động rất dễ trở thành cuộc giằng co. Hãy phân biệt điều cần đồng thuận với điều mỗi người có thể tự chịu trách nhiệm.'
      : 'Mỗi người có thể mạnh dạn ở một khía cạnh và dè dặt ở khía cạnh khác. Tôn trọng sự khác nhau ấy giúp người đang chủ động không vô tình lấn át người cần thêm thời gian.',
    ranked[5].score < 60
      ? 'Đây là khía cạnh cần kiên nhẫn hơn của mối quan hệ, nên sự tiến bộ có thể đến từ việc bớt phòng thủ trước khi tìm được tiếng nói chung. Ghi nhận một điều người kia đã hiểu đúng giúp cuộc trao đổi không chỉ xoay quanh thiếu sót.'
      : 'Kỳ vọng có thể thay đổi theo thời gian, ngay cả ở điều hai người từng rất đồng lòng. Nên xem lại những gì đã thống nhất khi cảm thấy cách cũ không còn phù hợp.',
  ];
  advice.rules = advice.rules.map((rule, index) => ({ ...rule, text: `${rule.text}\n\n${ruleReasons[index]}` }));
  return { summary, chapters: [overview, love, exchangeChapter, finance, family, yearChapter(input), advice] };
}
