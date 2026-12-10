import { getSurroundedIndices } from './tuviEngine';
import { describeStar, natalStars } from './tuvi-interpreter';
import { getFortuneDetails } from './tuvi-fortune';
import { compareElements, STAR_PROFILES } from './tuvi-couple-rules';
import { FAMILY_BEHAVIORS, HOUSE_PLAN_BEHAVIORS, MAJOR_BEHAVIORS, MINOR_BEHAVIORS, TRANSFORMATION_BEHAVIORS, WORK_BEHAVIORS, type BehaviorContext, type CoupleRole, type Voices } from './tuvi-couple-voices';
import type { CoupleAspect, CoupleLayer, CrossTransformation, YearSignal } from './tuvi-couple';
import type { PalaceView, TuViChartData } from './tuviTypes';

export interface CoupleNarrativePoint { id: string; title: string; text: string; evidence: string[]; months?: number[] }
export interface CoupleChapter {
  id: string; title: string; subtitle: string; opening: string;
  compatible: CoupleNarrativePoint[]; frictions: CoupleNarrativePoint[];
  reconciliation: string; evidence: string[];
}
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
  const primary = stars.find(star => MAJOR_BEHAVIORS[star.name]);
  const authored = primary ? MAJOR_BEHAVIORS[primary.name][context] : {
    good: ['sẵn lòng quan sát và điều chỉnh trước khi quyết định chuyện chung', 'có thể góp một góc nhìn linh hoạt khi kế hoạch thay đổi'],
    friction: ['dễ chờ tín hiệu từ người thương lâu hơn mức cần thiết', 'có thể chưa nói rõ điều mình muốn khi hoàn cảnh còn nhiều thay đổi'],
  } as const;
  const name = chart.thienBan.fullName;
  const named = (text: string) => text.replace(/người thương/g, otherName);
  const family = FAMILY_BEHAVIORS.find(item => stars.filter(star => (item.names as readonly string[]).includes(star.name)).length >= 2);
  const second = stars.find(star => star.name !== primary?.name && MAJOR_BEHAVIORS[star.name]);
  const support = family ? voice(family.good, role) : second ? voice(MAJOR_BEHAVIORS[second.name][context].good, role) : '';
  const weak = stars.filter(star => star.brightnessShort === 'H');
  const evidence = `${name} · ${CONTEXT_PALACE[context]} tại ${palace.canChi}: ${borrowed ? `Vô Chính Diệu; tham khảo sao cung ${opposite.name} tại ${opposite.earthlyBranch}: ` : ''}${stars.map(describeStar).join(', ') || 'chưa có chính tinh'}${palace.tuanTrietBadges.length ? `; ${palace.tuanTrietBadges.join('/')}` : ''}.`;
  return {
    name, role, palace, stars, borrowed, evidence,
    good: `${name} ${named(voice(authored.good, role))}`,
    friction: `${name} ${named(voice(authored.friction, role))}`,
    support: support ? `${name} ${support}` : '',
    strain: weak.length ? `${name} cần được nghỉ và bình tĩnh lại trước khi bàn một chuyện dễ chạm tự ái (${weak.map(star => star.name).join(', ')} Hãm)` : '',
  };
}

const CROSS_SITUATIONS: Record<string, { good: Voices; friction: Voices }> = {
  Mệnh: { good: ['ghi nhận nỗ lực và khích lệ sự tự tin', 'lắng nghe điều người thương đang tự nghi ngờ ở chính mình'], friction: ['cách góp ý về thói quen hoặc vẻ ngoài', 'quyền giữ thói quen riêng và cách thể hiện bản thân'] },
  'Phu Thê': { good: ['chăm chút buổi hẹn và nói rõ sự gắn bó', 'nhớ lời hẹn nhỏ, dành thời gian riêng cho tình cảm'], friction: ['ai nhắn tin trước, ai quan tâm nhiều hơn', 'lịch hẹn, sự chung thủy và nhu cầu được ưu tiên'] },
  'Tài Bạch': { good: ['cùng tìm nguồn thu hoặc chia một khoản cần thiết', 'hỗ trợ kế hoạch tiết kiệm và sử dụng tiền hợp lý hơn'], friction: ['khoản chung, khoản riêng và việc giúp người thân', 'cách chi tiêu, cho mượn tiền hoặc góp vốn'] },
  'Quan Lộc': { good: ['động viên một bước tiến trong công việc', 'gỡ một vướng mắc nghề nghiệp hoặc chia bớt việc lúc bận'], friction: ['giờ làm việc và người phải nhường lịch riêng', 'thành tích, lựa chọn nghề nghiệp và việc mang áp lực về nhà'] },
  'Điền Trạch': { good: ['lo chỗ ở, sắp xếp việc nhà cho nhẹ hơn', 'cải thiện góc sống chung và sự thoải mái khi về nhà'], friction: ['dọn dẹp, sửa nhà hoặc chọn nơi sống', 'mua nhà, ở gần gia đình bên nào và cách chia việc'] },
  'Tử Tức': { good: ['bàn việc chăm sóc trẻ bằng nguồn lực thực tế', 'chia sẻ trách nhiệm và tạo thời gian gần gũi với trẻ'], friction: ['thời điểm có con và mức kỷ luật khi nuôi dạy', 'ai chịu phần chăm sóc và ai có quyền quyết định'] },
  'Phúc Đức': { good: ['giữ một thói quen giúp tinh thần nhẹ lại', 'chia sẻ tâm sự và kết nối với người thân một cách vừa sức'], friction: ['nếp nhà và trách nhiệm với họ hàng', 'những kỳ vọng truyền từ gia đình hai bên'] },
  'Phụ Mẫu': { good: ['cùng hỏi han và đỡ đần cha mẹ', 'hỗ trợ lúc phải trao đổi chuyện khó với người lớn'], friction: ['giúp đỡ cha mẹ đến mức nào là vừa', 'lời góp ý của người lớn có được quyết định thay chuyện riêng hay không'] },
  'Huynh Đệ': { good: ['san sẻ việc cần với anh chị em', 'gắn kết người thân mà vẫn giữ thời gian của đôi lứa'], friction: ['tiền bạc hoặc việc giúp anh chị em', 'những cuộc hẹn gia đình chen vào kế hoạch riêng'] },
  'Nô Bộc': { good: ['kết nối bạn bè đáng tin và người có kinh nghiệm', 'mở thêm quan hệ hỗ trợ mà không để người thương đứng ngoài'], friction: ['giới hạn với bạn bè và thời gian tụ họp', 'mức độ thân thiết với người ngoài mối quan hệ'] },
  'Thiên Di': { good: ['tổ chức chuyến đi hoặc tạo cơ hội gặp gỡ mới', 'đỡ đần một lần đi xa hay thay đổi môi trường'], friction: ['việc báo lịch đi xa và giữ liên lạc khi bận', 'cách giữ kết nối khi đi du lịch hoặc sống cách nhau'] },
  'Tật Ách': { good: ['chia bớt việc khi sức khỏe hoặc tinh thần xuống', 'nhắc nghỉ ngơi và tìm hỗ trợ đúng lúc'], friction: ['ai cũng mệt nhưng vẫn chờ người kia nhận ra', 'cách hỏi han khi một người đang nhạy cảm hoặc kiệt sức'] },
};

export function crossBehavior(source: TuViChartData, target: TuViChartData, role: CoupleRole, mutagen: keyof typeof TRANSFORMATION_BEHAVIORS, palace: PalaceView) {
  const a = source.thienBan.fullName, b = target.thienBan.fullName;
  const words = TRANSFORMATION_BEHAVIORS[mutagen];
  const situation = CROSS_SITUATIONS[prettyPalace(palace.name)];
  const named = (text: string) => text.replace(/người thương/g, b);
  const action = named(voice(situation.good, role)).replace(/^cùng\s+/u, '');
  const contribution = role === 'A'
    ? `${a} ${named(voice(words.good, role))}, thể hiện qua việc cùng ${b} ${action}`
    : `${a} ${named(voice(words.good, role))}, nhất là khi cùng ${b} ${action}`;
  const tension = role === 'A'
    ? `${a} ${named(voice(words.friction, role))}; ${b} có thể thấy căng thẳng khi hai người bàn chuyện ${voice(situation.friction, role)}`
    : `${a} ${named(voice(words.friction, role))}; ${b} có thể thấy bị đòi hỏi quá nhiều quanh chuyện ${named(voice(situation.friction, role))}`;
  return { contribution, tension };
}

interface NarrativeInput {
  chartA: TuViChartData; chartB: TuViChartData; aspects: CoupleAspect[]; layers: CoupleLayer[];
  crossTransformations: CrossTransformation[]; yearRhythms: { name: string; signals: YearSignal[] }[];
  overlays: { label: string; relation: string; score: number; palaceA: PalaceView; palaceB: PalaceView }[];
}
const point = (id: string, title: string, text: string, evidence: string[] = [], months?: number[]): CoupleNarrativePoint => ({ id, title, text, evidence, ...(months ? { months } : {}) });
const finish = (text: string) => `${text.replace(/[.!?]+$/u, '')}.`;

function workBehavior(chart: TuViChartData, role: CoupleRole, otherName: string) {
  const palace = palaceFor(chart, 'Quan Lộc');
  const stars = palace.majorStars.length ? palace.majorStars : chart.palaces[getSurroundedIndices(palace.index).opposite].majorStars;
  const group = STAR_PROFILES[stars[0]?.name]?.group;
  const words = group ? WORK_BEHAVIORS[group] : {
    good: ['sẵn lòng tìm sự hỗ trợ khi công việc cần thêm kinh nghiệm', 'có thể góp cách nhìn linh hoạt khi kế hoạch nghề nghiệp thay đổi'],
    friction: ['cần nói rõ việc nào thực sự đang quá sức', 'nên báo sớm lúc lịch làm ảnh hưởng thời gian riêng'],
  } as const;
  const named = (text: string) => `${chart.thienBan.fullName} ${text.replace(/người thương/g, otherName)}`;
  return { good: named(voice(words.good, role)), friction: named(voice(words.friction, role)) };
}

export function buildCoupleNarrative({ chartA, chartB, aspects, layers, crossTransformations: cross, overlays, yearRhythms }: NarrativeInput): { summary: string; chapters: CoupleChapter[] } {
  const a = chartA.thienBan.fullName, b = chartB.thienBan.fullName, year = chartA.thienBan.viewYear;
  const selfA = coupleBehavior(chartA, 'A', 'self', b), selfB = coupleBehavior(chartB, 'B', 'self', a);
  const loveA = coupleBehavior(chartA, 'A', 'partner', b), loveB = coupleBehavior(chartB, 'B', 'partner', a);
  const moneyA = coupleBehavior(chartA, 'A', 'money', b), moneyB = coupleBehavior(chartB, 'B', 'money', a);
  const homeA = coupleBehavior(chartA, 'A', 'home', b), homeB = coupleBehavior(chartB, 'B', 'home', a);
  const childrenA = coupleBehavior(chartA, 'A', 'children', b), childrenB = coupleBehavior(chartB, 'B', 'children', a);
  const workA = workBehavior(chartA, 'A', b), workB = workBehavior(chartB, 'B', a);
  const homePlan = (person: typeof homeA) => {
    const group = STAR_PROFILES[person.stars[0]?.name]?.group;
    return group ? `${person.name} ${voice(HOUSE_PLAN_BEHAVIORS[group], person.role)}` : person.role === 'A' ? `${a} cần đi xem nơi ở thực tế trước khi chọn theo lời giới thiệu` : `${b} nên nêu rõ điều kiện sinh hoạt mình không muốn đánh đổi`;
  };
  const pair = (id: string, title: string, x: ReturnType<typeof coupleBehavior>, y: ReturnType<typeof coupleBehavior>, tone: 'good' | 'friction') => point(id, title, `${finish(x[tone])} ${finish(y[tone])}`, [x.evidence, y.evidence]);
  const both = `${a} và ${b}`;
  const element = compareElements(chartA.thienBan.napAmElement, chartB.thienBan.napAmElement);
  const cuc = compareElements(chartA.thienBan.cucElement, chartB.thienBan.cucElement);
  const strongest = [...aspects].sort((x, y) => y.score - x.score)[0];
  const needsCare = aspects.filter(item => item.id !== strongest.id).sort((x, y) => x.score - y.score)[0];
  const aspectNames: Record<string, string> = { affection: 'thể hiện tình cảm', communication: 'trò chuyện và hiểu ý nhau', finance: 'cùng lo tiền bạc, công việc', home: 'vun vén nhà cửa', children: 'bàn chuyện chăm sóc con cái', year: `sắp xếp kế hoạch năm ${year}` };
  const summary = `${both} dễ tìm tiếng nói chung khi ${aspectNames[strongest.id]}. Điều cần kiên nhẫn hơn là cách ${aspectNames[needsCare.id]}; nói rõ mong muốn sẽ giúp ${a} bớt đoán ý ${b}, và ${b} cũng hiểu ${a} hơn.`;

  const fit = (owner: typeof loveA, actual: typeof selfB, reverse: boolean) => {
    const shared = owner.stars.some(star => actual.stars.some(other => other.name === star.name));
    const related = owner.stars.some(star => actual.stars.some(other => STAR_PROFILES[star.name]?.group === STAR_PROFILES[other.name]?.group));
    return reverse
      ? `${finish(owner.good)} ${shared || related ? `${actual.name} có nét gần với điều ${owner.name} mong ở người gắn bó, nên sự quan tâm bằng hành động dễ được đón nhận.` : `${actual.name} không cần thay đổi toàn bộ cách yêu để được ${owner.name} tin tưởng; điều hữu ích hơn là hỏi rõ một việc nhỏ khiến ${owner.name} thấy an tâm.`}`
      : `${finish(owner.good)} ${shared || related ? `${actual.name} có cách bày tỏ khá gần mong đợi đó; nếu giữ được lời hẹn đều đặn, ${owner.name} sẽ dễ cảm nhận sự gắn bó hơn.` : `${actual.name} có thể bày tỏ khác với điều ${owner.name} thường mong; thay vì thử lòng, ${owner.name} nên nói rõ mình cần một lời hỏi han hay một hành động thiết thực.`}`;
  };
  const direct = [selfA, selfB].find(person => person.stars.some(star => ['Cự Môn', 'Thái Dương', 'Thất Sát'].includes(star.name)));
  const sensitive = [selfA, selfB].find(person => person !== direct && person.stars.some(star => ['Thái Âm', 'Thiên Đồng'].includes(star.name)));
  const emotionFriction = direct && sensitive
    ? `${direct.name} dễ muốn nói cho ra lẽ, trong khi ${sensitive.name} có thể cần được dịu giọng trước khi nghe lời giải thích. Nếu ${direct.name} hỏi dồn còn ${sensitive.name} rút vào im lặng, câu chuyện rất dễ trượt từ một việc nhỏ sang cảm giác không được yêu.`
    : `${finish(selfA.friction)} ${finish(selfB.friction)}`;

  const minorPoint = (x: typeof loveA, y: typeof loveB): CoupleNarrativePoint => {
    const describe = (person: typeof loveA) => {
      const names = natalStars(person.palace).map(star => star.name);
      const match = MINOR_BEHAVIORS.find(group => group.id !== 'dao-hong-hy' && group.names.some(name => names.includes(name)));
      if (match) return { text: `${person.name} ${voice(match.friction, person.role).replace(/người thương/g, person.role === 'A' ? b : a)}`, evidence: `${person.name} · ${person.palace.name}: ${match.names.filter(name => names.includes(name)).join(', ')}.` };
      if (person.palace.tuanTrietBadges.length) return { text: person.role === 'A' ? `${person.name} nên dành thời gian hiểu kỳ vọng trước khi hứa một bước tiến lớn` : `${person.name} có thể cần thêm trải nghiệm chung để thấy lời cam kết đủ chắc chắn`, evidence: `${person.name} · Phu Thê: ${person.palace.tuanTrietBadges.join(', ')}.` };
      return { text: person.role === 'A' ? `${person.name} đừng đợi đến lúc thất vọng mới nói một điều mình đã mong từ lâu` : `${person.name} nên báo sớm khi cần khoảng riêng để sự yên lặng không bị hiểu thành xa cách`, evidence: person.evidence };
    };
    const left = describe(x), right = describe(y);
    return point('love-boundaries', 'Khoảng riêng và những điều chưa nói', `${finish(left.text)} ${finish(right.text)}`, [left.evidence, right.evidence]);
  };
  const minorSupport = [selfA, selfB].flatMap(person => {
    const chart = person.role === 'A' ? chartA : chartB;
    const hosts = [person.palace, palaceFor(chart, 'Phu Thê')];
    const names = hosts.flatMap(natalStars).map(star => star.name);
    const group = MINOR_BEHAVIORS.find(item => ['dao-hong-hy', 'ta-huu', 'khoi-viet'].includes(item.id) && item.names.some(name => names.includes(name)));
    return group ? [{ name: person.name, text: `${person.name} ${voice(group.good, person.role).replace(/người thương/g, person.role === 'A' ? b : a)}`, evidence: hosts.flatMap(host => natalStars(host).filter(star => (group.names as readonly string[]).includes(star.name)).map(star => `${person.name} · ${star.name} ở ${host.name} tại ${host.earthlyBranch}.`)) }] : [];
  });
  const supportPoint = minorSupport.length ? [point('personality-support', 'Có người đỡ việc, có chỗ để tìm lời khuyên', `${minorSupport.map(item => finish(item.text)).join(' ')}${minorSupport.length === 1 ? ` ${minorSupport[0].name === a ? b : a} có thể đáp lại bằng việc hỏi đúng lúc phần nào đang cần được chia sẻ, thay vì chỉ chờ người còn lại lo xong.` : ''}`, minorSupport.flatMap(item => item.evidence))] : [];
  const crossType = (type: CrossTransformation['mutagen']) => cross.filter(item => item.mutagen === type);
  const crossPoint = (type: CrossTransformation['mutagen'], title: string, tone: 'contribution' | 'tension') => point(`cross-${type}`, title, crossType(type).map(item => finish(item[tone])).join(' '), crossType(type).map(item => item.evidence));

  const monthsA = getFortuneDetails(chartA).months, monthsB = getFortuneDetails(chartB).months;
  const months = monthsA.map(month => {
    const other = monthsB.find(item => item.month === month.month)!;
    // Favor a month both can manage; one high score must not hide the other's strain.
    return { month: month.month, a: month.score, b: other.score, combined: Math.min(month.score, other.score) * 0.7 + (month.score + other.score) / 2 * 0.3,
      evidence: `${year} · Tháng ${month.month} âm: ${a} ${month.score}/100 (${month.palace.name} tại ${month.palace.earthlyBranch}); ${b} ${other.score}/100 (${other.palace.name} tại ${other.palace.earthlyBranch}).` };
  });
  const easier = [...months].sort((x, y) => y.combined - x.combined || x.month - y.month).slice(0, 2);
  const slower = months.filter(month => !easier.some(other => other.month === month.month)).sort((x, y) => Math.min(x.a, x.b) - Math.min(y.a, y.b) || x.month - y.month).slice(0, 2);
  const monthList = (items: typeof months) => items.map(item => item.month).sort((x, y) => x - y).join(' và ');
  const busyName = slower.reduce((sum, item) => sum + item.a, 0) <= slower.reduce((sum, item) => sum + item.b, 0) ? a : b;
  const lessBusy = busyName === a ? b : a;
  const cautious = slower.some(item => Math.min(item.a, item.b) < 52);
  const easyForBoth = easier.every(item => item.a >= 52 && item.b >= 52);
  const annualJoy = yearRhythms.filter(item => item.signals.some(signal => signal.tone === 'positive'));
  const annualNames = annualJoy.map(item => item.name).join(' và ');
  const annualEvidence = annualJoy.flatMap(item => item.signals.filter(signal => signal.tone === 'positive').map(signal => `${item.name} · ${signal.star} tại ${signal.palace} (${signal.branch}), ${signal.relation}.`));
  const canPlanBig = easier.every(item => item.a >= 65 && item.b >= 65);
  const spendFast = [moneyA, moneyB].find(person => person.stars.some(star => ['Tham Lang', 'Thất Sát', 'Phá Quân'].includes(star.name)));
  const spendSteady = [moneyA, moneyB].find(person => person !== spendFast);
  const rules = [
    point('rule-listen', '1. Nghe hết trước khi tìm ai đúng', direct && sensitive ? `${direct.name} mở đầu bằng điều đang cần, thay vì dồn câu hỏi; ${sensitive.name} nói rõ mình buồn ở đâu, thay vì mong sự im lặng được hiểu đúng. Hẹn lại giờ nói tiếp nếu một trong hai đang quá nóng.` : `${a} kể một việc cụ thể làm mình vui hoặc buồn, còn ${b} nhắc lại điều đã nghe trước khi phản hồi. Ở lượt kế tiếp, ${b} được nói và ${a} lắng nghe đến hết.`, [selfA.evidence, selfB.evidence]),
    point('rule-money', '2. Chốt giới hạn trước khoản chi lớn', spendFast && spendSteady ? `${spendFast.name} có thể đề xuất điều mới nhưng chờ một đêm trước khi chuyển tiền; ${spendSteady.name} nêu mức ngân sách có thể chấp nhận thay vì chỉ nói không. Mọi khoản vượt mức đã hẹn cần cả ${a} lẫn ${b} đồng ý.` : `${a} và ${b} chia rõ tiền riêng, tiền chung và quỹ dự phòng; mỗi người giữ một khoản tự quyết không phải giải trình từng món. Khi muốn đổi kế hoạch, báo cho nhau trước khi đã thanh toán.`, [moneyA.evidence, moneyB.evidence]),
    point('rule-return', '3. Giữ một cuộc hẹn dù tuần đó nhiều việc', `${a} chọn một khoảng dành riêng cho tình cảm, ${b} cùng giữ lịch và đổi giờ sớm nếu có việc đột xuất. Buổi hẹn chỉ cần đủ để hỏi một điều đang mệt và nói một điều biết ơn, không biến thành buổi kiểm điểm.`, [homeA.evidence, homeB.evidence]),
  ];

  const chapters: CoupleChapter[] = [
    { id: 'overview', title: 'Tổng quan độ hòa hợp & Duyên nợ', subtitle: 'Điều kéo gần · Điều cần vượt qua', opening: `${a} và ${b} dễ gắn bó hơn khi biết mỗi người đang mang điều gì vào mối quan hệ. Sự khác biệt không cần biến mất, nhưng ${a} và ${b} cần cùng chịu trách nhiệm với cách mình làm người còn lại vui hoặc buồn.`,
      compatible: [
        point('overview-anchor', 'Một việc chung để thấy mình cùng phía', `${both} có điểm tựa ở việc ${aspectNames[strongest.id]}. Khi ${a} nhận một phần rõ ràng và ${b} biết mình có thể trông cậy vào đâu, sự gắn bó dễ đến từ những việc đã cùng làm hơn là lời hứa lớn.`, [strongest.explanation]),
        point('overview-rhythm', 'Có cách bổ sung cho nhau', overlays[0].score >= 70 ? `${a} và ${b} có vị trí Mệnh liên hệ thuận, nên dễ nhận ra một ưu tiên quen thuộc ở nhau. ${cuc.score >= 70 ? `${both} cũng có nhịp thích nghi tương đối gần; cùng giữ một nếp sinh hoạt sẽ dễ hơn việc luôn chờ những dịp đặc biệt.` : `${a} có thể giúp ${b} nhìn thêm một cách xử lý, còn ${b} giúp ${a} kiểm tra xem cách ấy có hợp với đời sống chung hay không.`}` : `${a} và ${b} nhìn một số việc từ hai phía khác nhau. Khi ${a} nói điều mình đã tính còn ${b} bổ sung phần mình lo, khác biệt có thể giúp một quyết định được cân nhắc đầy đủ hơn.`, [layers[1].evidence[0], layers[0].evidence[1]]),
      ],
      frictions: [
        point('overview-distance', 'Khác nhu cầu không có nghĩa là hết thương', element.score < 50 ? `Nạp Âm của ${a} và ${b} có quan hệ tương khắc, nên phần đọc này nhắc chú ý lúc mỗi người tìm sự an toàn theo cách riêng. ${a} không nên mặc định ${b} sẽ yên tâm vì cùng một lời giải thích; ${b} cũng cần nói điều mình thực sự cần thay vì giữ sự khó chịu.` : `${a} và ${b} có thể hiểu nhau nhanh nhưng vẫn khác mức chịu đựng khi mệt. Nếu ${a} nghĩ chuyện đã ổn còn ${b} vẫn cần một lời hỏi han, sự gần gũi ban đầu dễ nhường chỗ cho cảm giác bị bỏ quên.`, [layers[0].evidence[0]]),
        point('overview-obstacle', 'Điểm phải cùng học, không giao cho một người', `${both} cần kiên nhẫn hơn khi ${aspectNames[needsCare.id]}. Nếu ${a} luôn là người mở lời còn ${b} chỉ phản hồi khi chuyện đã căng, trách nhiệm giữ mối quan hệ sẽ bị lệch về một phía.`, [aspects.find(item => item.id === needsCare.id)!.explanation]),
      ], reconciliation: `${a} và ${b} thử chọn một việc nhỏ để cùng hoàn thành trong tuần này, rồi nói riêng điều mỗi người thấy dễ chịu hoặc còn vướng. Đừng dùng điểm số để thắng một cuộc tranh luận.`, evidence: layers[0].evidence },
    { id: 'personality', title: 'Tính cách, Cảm xúc & Cách yêu', subtitle: 'Cách yêu của từng người', opening: `${a} và ${b} không nhất thiết thể hiện tình cảm bằng cùng một cách. Điều đáng nhìn là cách quan tâm của ${a} có đến được với ${b}, và nhu cầu của ${b} đã được ${a} hiểu đúng chưa.`,
      compatible: [
        point('personality-care', 'Mỗi người mang một cách quan tâm', `${finish(selfA.good)} ${finish(selfB.good)}${selfA.support ? ` ${finish(selfA.support)}` : ''}${selfB.support ? ` ${finish(selfB.support)}` : ''}`, [selfA.evidence, selfB.evidence]),
        point('personality-fit', 'Điều mong ở người gắn bó', `${fit(loveA, selfB, false)} ${fit(loveB, selfA, true)}`, [loveA.evidence, loveB.evidence]),
        ...supportPoint,
      ], frictions: [point('personality-talk', 'Một lời nói có thể được nghe theo hai cách', emotionFriction, [selfA.evidence, selfB.evidence]), minorPoint(loveA, loveB)],
      reconciliation: `${a} nói rõ một hành động khiến mình thấy được yêu; ${b} chia sẻ một cách góp ý mình có thể đón nhận. Mỗi người thử làm đúng một điều vừa nghe thay vì yêu cầu người thương đổi hết tính cách.`, evidence: layers[2].evidence },
    { id: 'cross', title: 'Tứ Hóa chéo hai chiều', subtitle: 'Ai chiều chuộng · Ai dễ tạo sức ép', opening: `${a} có những cách khiến ${b} thấy được nâng đỡ, và ${b} cũng tác động ngược lại tới cảm xúc của ${a}. Bốn kiểu tương tác dưới đây giúp gọi tên việc dễ chịu và điều thường làm cả hai căng thẳng.`,
      compatible: [crossPoint('Lộc', 'Hóa Lộc · Chiều chuộng và san sẻ', 'contribution'), crossPoint('Khoa', 'Hóa Khoa · Gỡ rối và an ủi', 'contribution')],
      frictions: [crossPoint('Quyền', 'Hóa Quyền · Lo hộ dễ thành quản lý hộ', 'tension'), crossPoint('Kỵ', 'Hóa Kỵ · Kỳ vọng, hiểu lầm và ghen tuông', 'tension')],
      reconciliation: `${a} hỏi trước khi đứng ra lo hộ một việc; ${b} nói rõ phần mình muốn tự quyết. Khi thấy ghen hoặc bị bỏ quên, cả hai kể sự việc khiến mình bất an thay vì kết luận người thương có lỗi.`, evidence: layers[3].evidence },
    { id: 'finance', title: 'Tài chính & Sự nghiệp đồng hành', subtitle: 'Tiền bạc rõ ràng · Công việc có người đỡ', opening: `Tiền bạc dễ trở thành chuyện tình cảm nếu ${a} và ${b} chưa thống nhất thế nào là đủ, thế nào là phí. Điều cần giữ là cả ${a} lẫn ${b} đều có tiếng nói với khoản chung và không phải hy sinh công việc một cách mặc định.`,
      compatible: [pair('finance-habits', 'Cách kiếm và giữ tiền có thể hỗ trợ nhau', moneyA, moneyB, 'good'), point('finance-work', 'Đỡ nhau lúc công việc cần một bước tiến', `${finish(workA.good)} ${finish(workB.good)}`, [evidenceFor(chartA, 'Quan Lộc'), evidenceFor(chartB, 'Quan Lộc')])],
      frictions: [pair('finance-spending', 'Dễ cãi nhau ở cách dùng tiền', moneyA, moneyB, 'friction'), point('finance-overload', 'Áp lực công việc không nên thành thước đo tình yêu', `${finish(workA.friction)} ${finish(workB.friction)} Nếu không báo trước lúc quá tải, ${a} và ${b} dễ trách nhau vô tâm trong khi cả hai chỉ đang thiếu sức.`, [evidenceFor(chartA, 'Quan Lộc'), evidenceFor(chartB, 'Quan Lộc')])],
      reconciliation: `${both} thống nhất một mức chi cần hỏi nhau trước, đồng thời giữ khoản riêng vừa sức. Cuối tuần, bàn ngắn về lịch bận và phần việc có thể đổi người phụ trách.`, evidence: [moneyA.evidence, moneyB.evidence] },
    { id: 'family', title: 'Gia đạo, Nhà cửa & Duyên con cái', subtitle: 'Nếp nhà · Hai bên gia đình · Chăm sóc trẻ', opening: `${a} và ${b} cần một tổ ấm mà cả hai đều được nghỉ, không chỉ là nơi mọi việc trông tươm tất. Chuyện nhà cửa và con cái sẽ dễ bàn hơn khi mong muốn của ${a} và ${b} được nói ra trước kỳ vọng của gia đình hai bên.`,
      compatible: [pair('family-home', 'Điều mỗi người muốn mang vào tổ ấm', homeA, homeB, 'good'), pair('family-parenting', 'Cách chăm sóc trẻ có thể bù đắp cho nhau', childrenA, childrenB, 'good'), point('family-house-plan', 'Góp hai góc nhìn cho kế hoạch nhà cửa', `${finish(homePlan(homeA))} ${finish(homePlan(homeB))}`, [homeA.evidence, homeB.evidence])],
      frictions: [pair('family-living', 'Nếp sống nhỏ dễ làm nhau mệt', homeA, homeB, 'friction'), pair('family-children', 'Nguyên tắc nuôi dạy cần được thống nhất', childrenA, childrenB, 'friction'), point('family-relatives', 'Giúp người thân nhưng đừng để ai đứng giữa', `${a} không nên nhận lời thay phần thời gian hoặc tiền bạc của ${b} với gia đình mình. ${b} cũng cần trao đổi trực tiếp với ${a} khi chưa thoải mái, tránh để lời phàn nàn đi vòng qua cha mẹ hai bên.`, [evidenceFor(chartA, 'Phúc Đức'), evidenceFor(chartB, 'Phúc Đức')])],
      reconciliation: `${a} và ${b} chọn ba việc nhà để chia rõ người làm, rồi bàn riêng mong muốn có con, thời điểm và nguồn hỗ trợ. Việc sinh con cần dựa trên nguyện vọng cùng thông tin sức khỏe thực tế, không suy ra từ lá số.`, evidence: [homeA.evidence, homeB.evidence, childrenA.evidence, childrenB.evidence] },
    { id: 'year', title: `Nhịp vận chung năm ${year}`, subtitle: 'Việc có thể cùng làm · Lúc cần nhường nhau', opening: `Năm ${year}, ${a} và ${b} nên chọn việc chung theo sức và lịch của cả hai thay vì tìm một thời điểm hoàn hảo. Nhịp từng tháng chỉ giúp ${a} và ${b} chừa khoảng chuẩn bị, không hứa trước một sự kiện sẽ xảy ra.`,
      compatible: [
        point('year-plans', canPlanBig ? 'Có thể chuẩn bị một kế hoạch lớn cùng nhau' : 'Bắt đầu bằng một việc vui vừa sức', annualJoy.length ? `Nhịp năm của ${annualNames} có điểm nâng đỡ việc kết nối, nên ${both} có thể tận dụng dịp thuận lịch để bàn về cam kết hoặc chuẩn bị kế hoạch cưới hỏi. ${a} và ${b} cần tự kiểm tra sự sẵn sàng, ngân sách và mong muốn thực tế trước khi chọn ngày.` : `${both} có thể dành một chuyến đi ngắn hoặc hoạt động chung để tạo thêm trải nghiệm dễ chịu. Nếu ${a} và ${b} muốn mua sắm lớn hay đầu tư, nên hoàn tất ngân sách và quỹ dự phòng trước khi bàn bước tiếp theo.`, annualJoy.length ? annualEvidence : layers[4].evidence),
        point('year-easier', `Tháng ${monthList(easier)} âm · ${easyForBoth ? 'Dễ thu xếp hơn trong năm' : 'Ưu tiên những việc vừa sức'}`, `${easyForBoth ? `${a} và ${b} có nhịp chung dễ chịu hơn vào tháng ${monthList(easier)} âm so với những tháng khác của năm.` : `Tháng ${monthList(easier)} âm là những khoảng tương đối vừa sức hơn để ${a} và ${b} thử sắp xếp một việc nhỏ, nhưng vẫn có người cần giữ sức.`} ${canPlanBig ? `${both} có thể dùng thời gian đó để khảo sát chỗ ở, lên dự toán một khoản mua lớn hoặc chuẩn bị chuyến đi, nếu điều kiện thực tế cho phép.` : `${a} và ${b} nên ưu tiên gặp gỡ và hoàn thành từng việc nhỏ, chưa cần dồn nhiều cam kết vào cùng lúc.`}`, easier.map(item => item.evidence), easier.map(item => item.month)),
      ], frictions: [
        point('year-slower', `Tháng ${monthList(slower)} âm · Chừa thêm thời gian cho nhau`, cautious ? `${busyName} có nhịp tháng cần giữ sức hơn vào tháng ${monthList(slower)} âm; ${lessBusy} nên hỏi phần việc nào có thể đỡ thay vì giục chốt mọi việc. ${busyName} cần báo sớm lúc quá tải để ${lessBusy} không hiểu sự ít nói là lạnh nhạt.` : `Tháng ${monthList(slower)} âm, ${a} và ${b} nên để lịch thoáng hơn một chút, nhưng không cần xem đây là thời gian xấu. ${both} chỉ cần linh hoạt khi đổi hẹn, tránh tự tạo áp lực phải hoàn thành mọi việc đúng một mốc.`, slower.map(item => item.evidence), slower.map(item => item.month)),
        point('year-decisions', 'Đừng dùng một tháng thuận để bỏ qua điều chưa thống nhất', `${a} có thể muốn tranh thủ lúc thuận lịch để quyết nhanh, còn ${b} vẫn cần cân nhắc một khoản tiền hoặc việc gia đình. ${both} không nên vay, góp vốn hay chốt cưới chỉ vì sợ bỏ lỡ thời điểm, nhất là khi một người chưa thực sự đồng ý.`, layers[4].evidence),
      ], reconciliation: `${a} và ${b} so lịch thực tế trước mỗi tháng, giữ lại một buổi hẹn và một khoảng trống để nghỉ. Nếu một người cần hoãn việc lớn, hẹn ngày xem lại để người còn lại không phải chờ vô định.`, evidence: layers[4].evidence },
    { id: 'advice', title: 'Tổng kết lời khuyên giữ lửa', subtitle: 'Ba nguyên tắc dành riêng cho hai người', opening: `${a} và ${b} không cần làm mọi điều đúng ngay, nhưng cần biết mình đang cùng sửa điều gì. Ba nguyên tắc này nối cách yêu, chuyện tiền và thời gian bên nhau thành những việc có thể bắt đầu trong tuần tới.`,
      compatible: rules,
      frictions: [point('advice-silence', 'Tránh thử lòng bằng cách để người thương phải đoán', `${a} giữ im lặng để xem ${b} có tự nhận ra sẽ dễ khiến khoảng cách dài thêm. ${b} đáp lại bằng sự lạnh nhạt cũng không giúp ${a} hiểu điều gì cần sửa; nhu cầu cụ thể vẫn hữu ích hơn một phép thử.`, [loveA.evidence, loveB.evidence]), point('advice-keep-score', 'Đừng biến sự hy sinh thành món nợ', `${a} không nên dùng số việc đã làm để đòi ${b} phải nhường mọi chuyện. ${b} cũng không cần nhận một lời giúp nếu đổi lại là mất quyền nói không; những việc chung nên được thỏa thuận khi cả hai còn bình tĩnh.`, [moneyA.evidence, moneyB.evidence])],
      reconciliation: `${a} và ${b} chọn một nguyên tắc để thử trong hai tuần rồi cùng xem điều gì đã dễ chịu hơn. Một thay đổi nhỏ được giữ đều sẽ có giá trị hơn việc hứa thay đổi tất cả.`, evidence: [] },
  ];
  return { summary, chapters };
}

function evidenceFor(chart: TuViChartData, palaceName: string) {
  const palace = palaceFor(chart, palaceName);
  return `${chart.thienBan.fullName} · ${palaceName} tại ${palace.canChi}: ${natalStars(palace).filter(star => star.type === 'major' || star.mutagen).map(describeStar).join(', ') || 'Vô Chính Diệu'}.`;
}
