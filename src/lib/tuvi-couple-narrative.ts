import { getSurroundedIndices } from './tuviEngine';
import { describeStar, natalStars } from './tuvi-interpreter';
import { getFortuneDetails } from './tuvi-fortune';
import { compareElements, STAR_PROFILES } from './tuvi-couple-rules';
import { FAMILY_BEHAVIORS, HOUSE_PLAN_BEHAVIORS, MAJOR_BEHAVIORS, MINOR_BEHAVIORS, TRANSFORMATION_BEHAVIORS, WORK_BEHAVIORS, type BehaviorContext, type CoupleRole, type Voices } from './tuvi-couple-voices';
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
  const weak = stars.filter(star => star.brightnessShort === 'H');
  const evidence = `${name} · ${CONTEXT_PALACE[context]} tại ${palace.canChi}: ${borrowed ? `Vô Chính Diệu; tham khảo sao cung ${opposite.name} tại ${opposite.earthlyBranch}: ` : ''}${stars.map(describeStar).join(', ') || 'chưa có chính tinh'}${palace.tuanTrietBadges.length ? `; ${palace.tuanTrietBadges.join('/')}` : ''}.`;
  return {
    name, role, palace, stars, borrowed, evidence,
    group: STAR_PROFILES[primary?.name ?? '']?.group ?? 'think',
    good: `${name} ${named(voice(authored.good, role))}`,
    friction: `${name} ${named(voice(authored.friction, role))}`,
    support: support ? `${name} ${support}` : '',
    strain: weak.length ? `${name} cần được nghỉ và bình tĩnh lại trước khi bàn một chuyện dễ chạm tự ái (${weak.map(star => star.name).join(', ')} Hãm)` : '',
  };
}

// The receiving palace determines the actual situation in each direction.
interface Scene {
  joy: Voices; help: Voices; decision: Voices; worry: Voices; topic: string; question: string;
}
const scenes: Record<string, Scene> = {
  Mệnh: {
    joy: ['khen đúng điều vừa làm được', 'nhớ một sở thích nhỏ và bất ngờ chiều theo'],
    help: ['nhắc lại một lần đã vượt qua việc tương tự', 'nghe hết điều khiến đối phương mất tự tin'],
    decision: ['cách ăn mặc khi gặp người quen', 'thói quen nào cần thay đổi'],
    worry: ['một lời góp ý về ngoại hình', 'một câu đùa về khuyết điểm riêng'],
    topic: 'lời nhận xét trước mặt người khác', question: 'Có điều gì chỉ nên góp ý khi mình ở riêng không?',
  },
  'Phu Thê': {
    joy: ['đặt chỗ ở quán cả hai từng thích', 'nhớ ngày kỷ niệm và dành riêng cả buổi tối cho hai người'],
    help: ['gỡ từng chuyện trong một lần lỡ hẹn', 'nhắc lại điều cả hai đã hứa khi làm lành'],
    decision: ['lịch hẹn của cả tuần', 'khi nào hai người nên tiến thêm một bước'],
    worry: ['một lần hủy hẹn không giải thích', 'tin nhắn bị bỏ quên trong ngày đặc biệt'],
    topic: 'lịch hẹn của hai người', question: 'Nếu phải hủy hẹn thì mình báo nhau trước bao lâu?',
  },
  'Tài Bạch': {
    joy: ['đỡ một khoản chi đúng lúc hoặc giới thiệu việc làm thêm', 'tìm món đồ cả hai đang cần với giá vừa túi tiền'],
    help: ['kiểm tra lại hóa đơn và khoản đến hạn', 'tìm cách chia nhỏ một khoản phải trả'],
    decision: ['mức tiền mỗi người phải góp', 'khoản nào được rút từ quỹ chung'],
    worry: ['một khoản vay chưa hẹn ngày trả', 'việc cho người quen mượn tiền mà chưa bàn trước'],
    topic: 'tiền cho vay', question: 'Khoản này mình cho hẳn hay cần lấy lại vào ngày nào?',
  },
  'Quan Lộc': {
    joy: ['giới thiệu một cơ hội nghề nghiệp', 'thu xếp một bữa mừng sau khi xong việc khó'],
    help: ['đọc thử hồ sơ ứng tuyển', 'cân nhắc được mất trước lúc đổi việc'],
    decision: ['việc có nên nhận thêm dự án', 'hướng đi tiếp theo trong công việc'],
    worry: ['một tối tăng ca không báo trước', 'việc để cuộc gọi công việc chen vào bữa tối'],
    topic: 'giờ làm việc', question: 'Tối nào mình có thể tắt thông báo công việc?',
  },
  'Điền Trạch': {
    joy: ['sửa món đồ hỏng đã lâu', 'sắp sẵn một góc nghỉ ngơi yên tĩnh'],
    help: ['kiểm tra hợp đồng thuê nhà', 'tìm người đáng tin để sửa nhà'],
    decision: ['việc kê lại đồ trong phòng', 'nơi ở sau khi chuyển nhà'],
    worry: ['một khoản sửa nhà vượt dự tính', 'việc tự ý chuyển đồ riêng của nhau'],
    topic: 'chuyện sửa sang nhà', question: 'Phần nào cần sửa ngay và phần nào có thể đợi?',
  },
  'Tử Tức': {
    joy: ['nhận trông trẻ để người kia được nghỉ', 'lên kế hoạch cho một ngày chơi cùng trẻ'],
    help: ['so sánh giờ đón và học phí giữa các chỗ gửi trẻ nếu sau này cả hai có con', 'tìm cách an ủi trẻ sau một lần bị mắng'],
    decision: ['giờ đi ngủ của trẻ', 'cách phạt khi trẻ phạm lỗi'],
    worry: ['một lần nhắc con quá nặng lời', 'việc một người phải tự xoay xở khi con ốm'],
    topic: 'cách chăm trẻ', question: 'Nếu con ốm đúng ngày cả hai đều bận thì ai có thể đổi lịch?',
  },
  'Phúc Đức': {
    joy: ['giữ một dịp sum họp mà người kia mong chờ', 'để dành ngày nghỉ cho những việc cả hai cùng thích'],
    help: ['đứng ra hòa giải một hiểu lầm trong họ', 'nghe chuyện gia đình mà không vội trách bên nào'],
    decision: ['lịch về quê dịp lễ', 'bên nội hay bên ngoại được ghé trước'],
    worry: ['lời so sánh của họ hàng', 'việc phải theo nếp của một bên gia đình'],
    topic: 'lời góp ý của họ hàng', question: 'Ý nào của người nhà mình muốn làm theo?',
  },
  'Phụ Mẫu': {
    joy: ['chủ động hỏi thăm cha mẹ hai bên', 'nhớ ngày khám và thu xếp đưa đón cha mẹ'],
    help: ['chuẩn bị cách nói chuyện với cha mẹ', 'giải thích một quyết định khó với người lớn'],
    decision: ['mức hỗ trợ bố mẹ hằng tháng', 'chuyện riêng nào cần hỏi ý cha mẹ'],
    worry: ['việc nhận lời thay với cha mẹ', 'một lời chê của người lớn trong bữa cơm'],
    topic: 'kỳ vọng của cha mẹ', question: 'Mình muốn tự quyết phần nào trước khi hỏi bố mẹ?',
  },
  'Huynh Đệ': {
    joy: ['san sẻ việc gấp của anh chị em', 'tạo dịp để anh chị em hai bên làm quen'],
    help: ['chia lại việc chăm người thân giữa anh chị em', 'gỡ hiểu lầm giữa những người trong nhà'],
    decision: ['ai phải đứng ra giúp anh chị em', 'mức tiền mừng trong họ'],
    worry: ['việc hủy hẹn để giúp anh chị em', 'một lần bênh người nhà khi chưa nghe đủ chuyện'],
    topic: 'việc giúp anh chị em', question: 'Lần này mình có thể giúp đến đâu mà vẫn giữ được kế hoạch riêng?',
  },
  'Nô Bộc': {
    joy: ['giới thiệu một người cùng sở thích', 'rủ đi cùng nhóm bạn thân để làm quen'],
    help: ['kết nối với người có kinh nghiệm', 'gỡ một chuyện khó xử trong nhóm bạn'],
    decision: ['những cuộc gặp nào nên từ chối', 'ai được mời vào buổi gặp riêng'],
    worry: ['một cuộc hẹn riêng với bạn cũ', 'việc kể chuyện riêng của hai người cho bạn bè'],
    topic: 'ranh giới với bạn bè', question: 'Chuyện nào của hai đứa mình muốn giữ riêng?',
  },
  'Thiên Di': {
    joy: ['đặt vé cho chuyến đi đã mong từ lâu', 'tìm một nơi hẹn mới hợp sở thích của cả hai'],
    help: ['tìm chuyến xe khác khi lỡ giờ', 'thu xếp chỗ ở khi phải đi xa'],
    decision: ['lịch trình từng ngày khi đi xa', 'đi đâu và gặp ai trong chuyến đi'],
    worry: ['đổi lịch đi xa mà quên báo', 'một cuộc gọi bị bỏ lỡ khi xa nhau'],
    topic: 'liên lạc lúc đi xa', question: 'Nếu đến nơi muộn thì mình nhắn nhau lúc nào?',
  },
  'Tật Ách': {
    joy: ['lo bữa tối sau một ngày đuối sức', 'nhận bớt việc để người kia được ngủ thêm'],
    help: ['tìm nơi khám phù hợp khi cần', 'sắp lại lịch để có thời gian nghỉ'],
    decision: ['giờ giấc ăn ngủ', 'việc nào phải dừng lại để nghỉ ngơi'],
    worry: ['một lời giục khi đang mệt', 'việc coi nhẹ lời than mệt'],
    topic: 'cách chăm nhau khi mệt', question: 'Lúc mệt mình thích được ở yên hay muốn có người ngồi bên?',
  },
};

export function crossBehavior(source: TuViChartData, target: TuViChartData, role: CoupleRole, mutagen: keyof typeof TRANSFORMATION_BEHAVIORS, palace: PalaceView) {
  const a = source.thienBan.fullName, b = target.thienBan.fullName;
  const scene = scenes[prettyPalace(palace.name)];
  const words = TRANSFORMATION_BEHAVIORS[mutagen];
  const subject = (text: string) => text.replaceAll('người thương', () => b);
  const contribution = mutagen === 'Lộc'
    ? role === 'A' ? `${a} hay chiều ${b} bằng cách ${scene.joy[0]}` : `${a} dễ làm ${b} vui khi ${scene.joy[1]}`
    : mutagen === 'Khoa'
      ? role === 'A' ? `${a} có thể giúp ${b} bớt rối bằng cách ${scene.help[0]}` : `${a} là chỗ dựa cho ${b} nhờ biết ${scene.help[1]}`
      : `${a} ${subject(voice(words.good, role))} khi cùng ${b} bàn về ${scene.topic}`;
  const tension = mutagen === 'Quyền'
    ? role === 'A' ? `${a} hay đứng ra chốt ${scene.decision[0]} khi ${b} còn đang cân nhắc` : `${a} cũng muốn tự quyết ${scene.decision[1]}, khiến ${b} đôi lúc thấy mình là người cuối cùng được biết`
    : mutagen === 'Kỵ'
      ? role === 'A' ? `${a} có thể khiến ${b} chạnh lòng vì ${scene.worry[0]}` : `${a} có thể làm ${b} tủi thân chỉ vì ${scene.worry[1]}`
      : `${a} ${subject(voice(words.friction, role))} khi ${b} nhắc đến ${scene.topic}`;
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
const pair = (id: string, title: string, x: Person, y: Person, tone: 'good' | 'friction') =>
  point(id, title, `${x[tone]}. ${y[tone]}.`, [x.evidence, y.evidence]);

function rated(score: CoupleScore, challenge: string, mixed: string, advantage: string) {
  return score.score < 60 ? challenge : score.score >= 75 ? advantage : mixed;
}


// Short, separate situations for first impressions, conflict and longer commitments.
const habits = {
  lead: {
    attraction: ['đứng ra thu xếp buổi gặp đầu tiên', 'biến lời rủ vu vơ thành một cuộc hẹn có giờ và địa điểm'],
    anger: ['nói ngay điều muốn sửa, đôi khi nghe như ra lệnh', 'dễ tự ái và cố bảo vệ quyết định ban đầu'],
    obstacle: 'ai có tiếng nói cuối cùng khi hai người muốn đi hai hướng khác nhau',
    income: ['nhận quản lý một đầu việc có ngân sách riêng', 'đứng ra điều phối người và tiền cho một dự án'],
    purchase: 'một món đồ đắt tiền để dùng lâu dài',
    relatives: ['hay nhận làm đầu mối tổ chức giỗ Tết', 'dễ lo hết việc đón tiếp rồi mong cả nhà theo lịch mình đặt'],
    child: 'giữ lời hứa', risk: 'đòi trẻ phải làm đúng ngay lần đầu',
    pause: 'hỏi “Lúc này mình cần nghe hay cần cùng tìm cách giải quyết?” trước khi đưa lời khuyên',
  },
  care: {
    attraction: ['nhớ món đối phương thích từ lần đầu gặp', 'nhận ra lúc người đối diện ngại ngùng và khéo đổi đề tài'],
    anger: ['thường nói “không sao” dù vẫn muốn được dỗ dành', 'có thể im đi vì sợ một câu nói lúc buồn sẽ làm cả hai tổn thương'],
    obstacle: 'những lần nhường vì sợ mất lòng rồi âm thầm thấy mình chịu thiệt',
    income: ['giữ khách quen nhờ hỏi thăm họ sau khi bàn giao', 'hướng dẫn khách mới sử dụng sản phẩm'],
    purchase: 'quà biếu và những bữa ăn mời người thân',
    relatives: ['thường cố có mặt mỗi khi cha mẹ gọi về', 'hay nhường ngày nghỉ cho người thân dù đã có hẹn riêng'],
    child: 'để ý lúc trẻ mệt', risk: 'làm hộ khi trẻ vừa gặp khó',
    pause: 'nói thẳng “Mình muốn được ôm một chút” khi bắt đầu tủi thân',
  },
  think: {
    attraction: ['biết hỏi tiếp đúng chỗ khiến câu chuyện kéo dài', 'nhớ một chi tiết trong lần trò chuyện trước rồi hỏi thăm lại'],
    anger: ['muốn lần lại từng câu để làm rõ mình bị hiểu sai ở đâu', 'hay hỏi đi hỏi lại cho tới khi thấy lời giải thích hợp lý'],
    obstacle: 'chuyện phải tính đến đâu mới chịu chốt một kế hoạch dài hạn',
    income: ['nhận việc phân tích số liệu hoặc tư vấn theo từng đơn hàng', 'tìm khách qua khả năng giải thích việc khó thành từng bước dễ làm'],
    purchase: 'một khóa học mới',
    relatives: ['có xu hướng tính cả thời gian đi lại khi chia lịch thăm nhà', 'dễ so từng lần về thăm để xem hai bên có được đối xử đều nhau'],
    child: 'khuyến khích trẻ đặt câu hỏi', risk: 'hỏi dồn khi trẻ chưa biết giải thích',
    pause: 'chỉ hỏi một điều còn vướng rồi đợi nghe hết câu trả lời',
  },
  move: {
    attraction: ['dám rủ thử một hoạt động cả hai chưa từng làm', 'làm buổi gặp đáng nhớ bằng một kế hoạch bất ngờ'],
    anger: ['dễ bỏ ngang cuộc nói chuyện để ra ngoài cho nguôi', 'có thể buột miệng đòi hủy kế hoạch rồi mới tiếc'],
    obstacle: 'mức tự do mỗi người còn muốn giữ sau khi đã hứa gắn bó',
    income: ['thử bán một sản phẩm mới với số vốn nhỏ', 'nhận những dự án ngắn hạn cần người bắt tay làm ngay'],
    purchase: 'một chuyến đi đặt vé sát ngày',
    relatives: ['dễ đổi lịch về quê khi có việc đột xuất', 'muốn tự chọn dịp ghé thăm thay vì theo lệ cố định của gia đình'],
    child: 'cho trẻ thử việc mới', risk: 'đổi quy tắc khi trẻ chưa kịp quen',
    pause: 'nói rõ giờ mình sẽ quay lại trước khi ra ngoài cho nguôi giận',
  },
} as const;

function workStyle(chart: TuViChartData, role: CoupleRole, other: string) {
  const palace = palaceFor(chart, 'Quan Lộc');
  const host = palace.majorStars.length ? palace : chart.palaces[getSurroundedIndices(palace.index).opposite];
  const group = STAR_PROFILES[host.majorStars[0]?.name]?.group ?? 'think';
  const text = (variants: Voices) => `${chart.thienBan.fullName} ${voice(variants, role).replaceAll('người thương', () => other)}`;
  return { income: voice(habits[group].income, role), friction: text(WORK_BEHAVIORS[group].friction),
    evidence: `${chart.thienBan.fullName} · Quan Lộc${host === palace ? '' : ' mượn sao từ ' + host.name} tại ${host.canChi} · ${host.majorStars.map(describeStar).join(', ')}.` };
}

const monthlyPressure: Record<string, string> = {
  'Mệnh': 'nên giữ lại một buổi cho việc riêng trước khi hứa giúp người khác',
  'Phu Thê': 'dễ chạnh lòng nếu một buổi hẹn bị dời nhiều lần',
  'Tài Bạch': 'nên tính cả khoản phát sinh trước khi góp tiền đặt cọc',
  'Quan Lộc': 'có thể vướng hạn bàn giao, nên tránh hẹn đi xa ngay khi vừa xong việc',
  'Điền Trạch': 'cần chừa thời gian cho việc nhà trước khi nhận thêm lịch cuối tuần',
  'Tử Tức': 'nên hỏi rõ ai có thể hỗ trợ nếu có việc chăm trẻ đột xuất',
  'Phúc Đức': 'có thể cần nghỉ một ngày sau đợt họp mặt gia đình',
  'Phụ Mẫu': 'nên hỏi lịch của cha mẹ trước khi chốt ngày đi chơi',
  'Huynh Đệ': 'cần tính đến lịch của anh chị em nếu cùng lo việc nhà',
  'Nô Bộc': 'dễ nhận quá nhiều lời mời từ bạn bè rồi phải hủy hẹn riêng',
  'Thiên Di': 'nên chừa thời gian đi lại để tránh lỡ hẹn khi đổi lịch trình',
  'Tật Ách': 'nên tránh xếp hai buổi đi chơi muộn liên tiếp nếu đã mệt',
};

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
  const list = (items: typeof months) => items.map(item => item.month).sort((x,y) => x-y).join(' và ');
  const [first, second] = [...slower].sort((x, y) => x.month - y.month);
  const [start, backup] = easier.map(m => m.month).sort((x, y) => x - y);
  const plan = easier.every(m => m.lower >= 65) && scores.year.score >= 60;
  const joy = yearRhythms.flatMap(r => r.signals.filter(s => s.tone === 'positive'));
  const cautions = yearRhythms.flatMap(r => r.signals.filter(s => s.tone === 'caution').map(s => ({ ...s, name: r.name })));
  const stress = cautions.find(item => item.relation.startsWith('trực thủ')) ?? cautions[0];
  const topic = stress ? scenes[stress.palace].topic : scenes[prettyPalace(first.host.name)].topic;
  const occasion = joy.some(item => ['Phu Thê', 'Mệnh', 'Phúc Đức'].includes(item.palace));
  const evidence = yearRhythms.flatMap(r => [
    `${r.name} · Lưu Niên tại ${prettyPalace(r.yearly.name)} (${r.yearly.canChi}), Tiểu Hạn tại ${prettyPalace(r.minor.name)} (${r.minor.canChi}).`,
    ...r.signals.map(s => `${r.name} · ${s.star} ở ${s.palace} (${s.branch}), ${s.relation}.`),
  ]);
  const task = occasion ? 'bàn chuyện ra mắt hai bên hoặc dự trù chi phí cưới hỏi' : 'tính trước chi phí cho một chuyến đi hoặc một món đồ dùng chung';
  const opening = rated(scores.year,
    `Năm ${year}, ${a} và ${b} dễ căng thẳng nhất vì ${topic}. Đừng dồn một lần đổi việc và một khoản mua lớn vào tháng ${first.month} âm.`,
    `Năm ${year}, ${a} và ${b} có thể ${task}. Lịch của ${first.person} cần được tính đến trước khi hai người nhận thêm việc vào tháng ${first.month} âm.`,
    `Điểm thuận nhất năm ${year} là ${a} và ${b} dễ thu xếp được thời gian để ${task}. Tháng ${start} âm là lúc đáng cân nhắc để bắt đầu.`);
  return {
    id: 'year', scores: [scores.year], title: `Nhịp vận chung năm ${year}`, subtitle: 'Kế hoạch chung và lịch từng tháng',
    opening, evidence,
    compatible: [
      point('year-plans', plan ? 'Một bước tiến có thể chuẩn bị' : 'Thử trước khi cam kết',
        occasion
          ? `${a} có thể mở lời về dịp gặp gia đình, còn ${b} chọn quy mô buổi gặp sao cho cả hai thấy thoải mái.`
          : `${a} và ${b} có thể thử một chuyến đi ngắn để biết hai người hợp cách sắp xếp thời gian và chi phí đến đâu.`, evidence),
      point('year-easier', `Tháng ${list(easier)} âm lịch`, plan
        ? `Đây là hai tháng cả ${a} lẫn ${b} đều dễ xoay xở hơn. Nếu đã dành đủ tiền, cả hai có thể đi xem nhà hoặc so giá một món đồ lớn.`
        : `So với những tháng còn lại, ${a} và ${b} dễ tìm được lịch chung hơn để gặp gỡ hoặc đi khảo sát giá mà chưa cần đặt cọc.`,
        easier.map(m => m.evidence), easier.map(m => m.month)),
    ],
    frictions: [
      point('year-slower', `Tháng ${list(slower)} âm lịch`,
        `Tháng ${first.month} âm, ${first.person} ${monthlyPressure[first.host.name]}. Sang tháng ${second.month} âm, ${second.person} ${monthlyPressure[second.host.name]}.`,
        slower.map(m => m.evidence), slower.map(m => m.month)),
      point('year-decisions', 'Một việc cần hỏi trước', stress?.palace === 'Phu Thê'
        ? `Nếu ${stress.name} chỉ mới đồng ý gặp gia đình, việc người thân hỏi ngay ngày cưới có thể gây áp lực. ${a} và ${b} nên thống nhất trước điều gì đã có thể báo với hai nhà.`
        : `${stress?.name ?? first.person} dễ thấy bị thúc ép nếu phải trả lời ngay về ${topic}. Trước khi nhận lời, ${a} và ${b} nên đối chiếu lịch học, lịch làm và những ngày đã hứa dành cho nhau.`, evidence),
    ],
    reconciliation: `${a} và ${b} có thể dành tháng ${start} âm để ${plan ? 'xem lại ngân sách' : 'thử một hoạt động chung'}. Nếu còn vướng lịch, hãy hẹn lại vào tháng ${backup} âm trước khi ${plan ? 'đặt cọc' : 'nhận thêm việc'}.`,
  };
}
export function buildCoupleNarrative(input: NarrativeInput): { summary: string; chapters: CoupleChapter[] } {
  const { chartA, chartB, scores, crossTransformations: cross, overlays } = input;
  const a = chartA.thienBan.fullName, b = chartB.thienBan.fullName, both = `${a} và ${b}`;
  const people = (context: BehaviorContext) =>
    [coupleBehavior(chartA, 'A', context, b), coupleBehavior(chartB, 'B', context, a)] as const;
  const [selfA, selfB] = people('self'), [loveA, loveB] = people('partner');
  const [moneyA, moneyB] = people('money'), [homeA, homeB] = people('home'), [childA, childB] = people('children');
  const workA = workStyle(chartA, 'A', b), workB = workStyle(chartB, 'B', a);
  const habitsA = habits[selfA.group], habitsB = habits[selfB.group];
  const domains = [scores.foundation, scores.affection, scores.communication, scores.finance, scores.home, scores.children];
  const ranked = [...domains].sort((x, y) => y.score - x.score);
  const topics: Record<AspectId, [string, string]> = {
    affection: ['chăm nhau sau một ngày khó chịu', 'nhận ra khi nào người kia đang tủi thân'],
    communication: ['giải thích một hiểu lầm', 'phân biệt lời góp ý với ý muốn kiểm soát'],
    finance: ['cùng lo cho một mục tiêu tiết kiệm', 'quyết định khoản nào đáng chi ngay'],
    home: ['sắp xếp chỗ ở và chia việc nhà', 'dung hòa nếp sinh hoạt của hai gia đình'],
    children: ['bàn cách chăm sóc và dạy trẻ', 'thống nhất giới hạn khi trẻ mắc lỗi'],
    foundation: ['bàn về nơi sống và hướng đi lâu dài', 'thống nhất khi nào cả hai sẵn sàng tiến xa hơn'],
  };
  const summary = rated(scores.total,
    `Việc khó nhất với ${both} là ${topics[ranked[5].id][1]}. Hai người có thể bắt đầu từ việc dễ phối hợp hơn là ${topics[ranked[0].id][0]}.`,
    `${both} dễ phối hợp nhất khi ${topics[ranked[0].id][0]}. Hai người nên dành thêm thời gian để ${topics[ranked[5].id][1]}.`,
    `${both} đặc biệt ăn ý khi ${topics[ranked[0].id][0]} và ${topics[ranked[1].id][0]}. Hai người vẫn nên bàn kỹ cách ${topics[ranked[5].id][1]}.`);;
  const element = compareElements(chartA.thienBan.napAmElement, chartB.thienBan.napAmElement);
  const mutual = overlays[1].score >= 70 && overlays[2].score >= 70;
  const pull = mutual ? `${a} dễ bị thu hút khi ${b} ${habitsB.attraction[1]}.`
    : `${a} dễ ghi điểm với ${b} khi ${habitsA.attraction[0]}.`;
  const obstacle = overlays[3].score < 60 ? habitsA.obstacle : habitsB.obstacle;
  const firstStep = element.direction.startsWith('B') ? b : a;
  const nextStep = firstStep === a ? b : a;
  const overview: CoupleChapter = {
    id: 'overview', title: 'Tổng quan độ hòa hợp & Duyên nợ', subtitle: 'Ấn tượng đầu và chuyện đi đường dài',
    scores: [scores.total, scores.foundation], evidence: [],
    opening: rated(scores.total,
      `Trở ngại lớn nhất của ${both} là ${obstacle}. ${pull} Sức hút ban đầu dễ giảm nếu chỉ một người phải đổi kế hoạch.`,
      `${pull} Khi tính chuyện lâu dài, cả hai dễ vướng ở chuyện ${obstacle}.`,
      `Lợi thế rõ nhất của ${both} là có thể cùng ${topics[ranked[0].id][0]} mà ít cần nhắc nhau. ${pull} Điều dễ gây bất đồng về lâu dài là ${obstacle}.`),
    compatible: [
      point('first-date', 'Điều khiến cả hai muốn gặp lại', mutual
        ? `${a} thường ${habitsA.attraction[0]}. Với ${b}, việc ${a} chủ động như vậy là một dấu hiệu muốn tìm hiểu nghiêm túc.`
        : `${b} biết cách ${habitsB.attraction[1]}. Nhờ vậy, ${a} dễ kể thêm về bản thân mà không cảm thấy đang trả lời phỏng vấn.`, [selfA.evidence, selfB.evidence]),
      point('follow-up', 'Từ một lời rủ đến buổi hẹn tiếp theo', element.label === 'Tương sinh'
        ? `${firstStep} dễ là người khơi ra một sở thích chung. Khi ${nextStep} hào hứng tìm chỗ để thử, ${firstStep} có lý do để rủ thêm lần nữa.`
        : element.label === 'Tỷ hòa' ? `${both} có thể thích quay lại một nơi quen. Một buổi hẹn không cần chuẩn bị cầu kỳ giúp cả hai dễ là chính mình hơn.`
        : `${a} có thể chọn một nơi chưa từng đến, còn ${b} chọn một hoạt động mình đã quen. Mỗi người được giới thiệu một phần cuộc sống riêng trong cùng một buổi hẹn.`),
    ],
    frictions: [
      point('pace', 'Khi muốn xác định mối quan hệ', overlays[1].score === overlays[2].score
        ? `${both} có thể hiểu khác nhau về việc thường xuyên đi chơi cùng nhau. Một người đã coi đó là lời ngầm hứa chỉ tìm hiểu nhau, người kia vẫn nghĩ cả hai đang cân nhắc.`
        : overlays[1].score > overlays[2].score ? `${b} có thể sớm hình dung chuyện lâu dài với ${a}. Nếu ${a} vẫn muốn tìm hiểu, việc giới thiệu với gia đình quá sớm dễ thành sức ép.`
        : `${a} có thể đã muốn gọi tên mối quan hệ khi ${b} vẫn đang tìm hiểu. Lời giới thiệu trước bạn bè khi ấy dễ khiến ${b} khó xử.`),
      point('direction', 'Khi kế hoạch riêng thay đổi', overlays[3].score >= 70
        ? `Nếu cùng theo đuổi một mục tiêu, ${both} dễ mặc định cả hai cũng muốn đến đó cùng lúc. Một lời mời đi xa có thể làm lộ ra sự khác biệt ấy.`
        : `Nếu ${a} có cơ hội chuyển nơi sống, ${b} có thể chưa sẵn sàng bỏ lại công việc và các mối quan hệ quen thuộc. Đồng ý yêu xa một thời gian khác với đồng ý chuyển theo.`),
    ],
    reconciliation: `Trước khi quyết định tiến xa hơn, ${a} thử nói điều mình sẵn sàng thay đổi trong sáu tháng tới, còn ${b} nói điều muốn giữ nguyên. Sau đó đổi lượt.`,
  };

  const fit = (ideal: Person, actual: Person) => ideal.stars.some(x => actual.stars.some(y =>
    x.name === y.name || STAR_PROFILES[x.name]?.group === STAR_PROFILES[y.name]?.group));
  const fitsA = fit(loveA, selfB), fitsB = fit(loveB, selfA);
  const trigger = (person: Person, other: string) => {
    const names = natalStars(person.palace).map(star => star.name);
    const minor = MINOR_BEHAVIORS.find(group => ['co-qua', 'khong-kiep', 'kinh-da', 'hoa-linh'].includes(group.id)
      && group.names.some(name => names.includes(name)));
    return minor ? `${person.name} ${voice(minor.friction, person.role).replaceAll('người thương', () => other)}` : person.friction;
  };
  const reaction = `${a} ${habitsA.anger[0]}, còn ${b} ${habitsB.anger[1]}`;
  const love: CoupleChapter = {
    id: 'personality', scores: [scores.affection], title: 'Tính cách, Cảm xúc & Cách yêu', subtitle: 'Điều mỗi người cần khi yêu',
    opening: rated(scores.affection,
      `Lúc giận, ${reaction}. Hai cách phản ứng ấy dễ khiến một chuyện nhỏ kéo dài đến hôm sau.`,
      `${loveA.good}. Còn ${loveB.good}.`,
      `Điểm mạnh của ${both} là dễ nhận ra những cử chỉ khiến người kia an lòng. ${loveA.good}. ${loveB.good}.`),
    compatible: [
      point('love-a', `Cách ${a} bày tỏ`, `${selfA.good}. ${fitsB ? `Điều đó khá gần với cách ${b} muốn được quan tâm.` : `${b} dễ nhận ra tình ý ấy hơn nếu ${a} nói thêm vì sao mình làm vậy.`}`, [selfA.evidence, loveB.evidence]),
      point('love-b', `Điều ${b} mang đến`, `${selfB.good}. ${fitsA ? `Đó là kiểu quan tâm mà ${a} dễ đón nhận, nhất là sau một ngày không như ý.` : `Một lời hỏi thăm đúng lúc sẽ giúp ${a} hiểu rằng ${b} vẫn để tâm.`}`, [selfB.evidence, loveA.evidence]),
    ],
    frictions: [
      scores.affection.score < 60 ? pair('love-needs', 'Điều mỗi người mong mà khó nói', loveA, loveB, 'good')
        : point('love-anger', 'Lúc giận nhau', `Khi bất đồng, ${reaction}.`, [selfA.evidence, selfB.evidence]),
      point('love-trigger', 'Điều khiến chuyện cũ khó nguôi', `${trigger(loveA,b)}. ${trigger(loveB,a)}.`,
        [loveA, loveB].map(person => `${person.name} · Phu Thê · ${natalStars(person.palace).map(star => star.name).join(', ')}.`)),
    ],
    reconciliation: `Khi thấy cuộc nói chuyện bắt đầu căng, ${a} thử ${habitsA.pause}. Về phần mình, ${b} có thể ${selfA.group === selfB.group ? 'nhắc lại đúng điều vừa nghe trước khi nói mình nghĩ gì' : habitsB.pause}.`,
    evidence: [loveA.evidence, loveB.evidence],
  };

  const byType = (type: CrossTransformation['mutagen']) => cross.filter(item => item.mutagen === type);
  const exchange = (type: CrossTransformation['mutagen'], title: string, field: 'contribution' | 'tension') => {
    const directions = byType(type);
    return point(`cross-${type}`, title, directions.map(item => item[field] + '.').join(' '), directions.map(item => item.evidence));
  };
  const [controlA, controlB] = byType('Quyền');
  const [worryA, worryB] = byType('Kỵ').map(item => scenes[item.palaceName]);
  const control = controlA.palaceName === controlB.palaceName
    ? `${both} đều muốn có tiếng nói cuối cùng về ${scenes[controlA.palaceName].topic}.`
    : `${a} thích chủ động bàn về ${scenes[controlA.palaceName].topic}, còn ${b} muốn giữ quyền quyết định về ${scenes[controlB.palaceName].topic}.`;
  const exchangeChapter: CoupleChapter = {
    id: 'cross', scores: [scores.communication], title: 'Tứ Hóa chéo hai chiều', subtitle: 'Ai chiều chuộng, ai gỡ rối, ai tạo áp lực',
    opening: rated(scores.communication,
      `${control} Cả hai dễ cãi nhau nhất khi lời nhắc về ${worryA.topic} nghe như một lời trách.`,
      `${control} Một lời rủ rất dễ bị hiểu thành yêu cầu nếu lúc hỏi ý nhau, mọi thứ đã được đặt xong.`,
      `${both} đặc biệt hợp khi cùng tháo gỡ vướng mắc về ${scenes[byType('Khoa')[0].palaceName].topic}. ${control}`),
    compatible: [exchange('Lộc', 'Hóa Lộc · Những việc nhỏ làm nhau vui', 'contribution'), exchange('Khoa', 'Hóa Khoa · Ai giúp ai lúc bối rối', 'contribution')],
    frictions: [exchange('Quyền', 'Hóa Quyền · Khi chủ động thành quyết thay', 'tension'), exchange('Kỵ', 'Hóa Kỵ · Điều khiến nhau chạnh lòng', 'tension')],
    reconciliation: `${a} có thể hỏi ${b} “${worryA.question}” ${worryA === worryB ? `Sau đó ${b} nói rõ một ngoại lệ mình có thể chấp nhận.` : `Còn ${b} thử hỏi ${a} “${worryB.question}”`}`,
    evidence: [],
  };
  const purchase = habits[moneyA.group].purchase;
  const otherPurchase = moneyA.group === moneyB.group ? purchase : habits[moneyB.group].purchase;
  const finance: CoupleChapter = {
    id: 'finance', title: 'Tài chính & Sự nghiệp đồng hành', subtitle: 'Kiếm tiền, giữ tiền và chia việc',
    scores: [scores.finance], evidence: [workA.evidence, workB.evidence],
    opening: rated(scores.finance,
      `Khoản dễ làm ${both} cãi nhau nhất là ${purchase}. Nếu phải lấy từ tiền tiết kiệm, cả hai có thể bất đồng ngay cả khi đủ tiền trả.`,
      `${a} có thể ${workA.income}. Với ${b}, một cách tăng thu nhập là ${workB.income}.`,
      `Lợi thế của ${both} là biết tận dụng hai cách kiếm tiền song song. ${a} có thể ${workA.income}, còn ${b} có thể ${workB.income}.`),
    compatible: [
      pair('finance-habits', 'Mỗi người giữ tiền theo cách nào', moneyA, moneyB, 'good'),
      point('finance-work', 'Khi cùng nhận một việc', scores.finance.score < 60
        ? `${a} có thể ${workA.income}. ${b} có thể ${workB.income} để cả hai bớt phụ thuộc vào một nguồn thu.`
        : moneyA.group === 'think' || moneyA.group === 'lead'
          ? `${a} có thể tính chi phí và mức lời trước khi nhận việc. ${b} thử hỏi khách cần gì nhất để cả hai biết phần nào đáng bỏ thêm công.`
          : `${a} có thể thử tiếp cận khách hàng đầu tiên. ${b} cùng xem số tiền thực nhận sau khi trừ chi phí rồi mới tính chuyện nhận thêm đơn.`),
    ],
    frictions: [
      point('finance-purchase', `Có nên rút tiền tiết kiệm cho ${otherPurchase}?`, `${moneyA.friction}. ${moneyB.friction}.`, [moneyA.evidence, moneyB.evidence]),
      point('finance-overload', 'Lúc công việc lấn vào giờ riêng', `${workA.friction}. ${workB.friction}.`),
    ],
    reconciliation: `Trước khi thanh toán, ${a} thử tính số tiền còn lại sau các khoản cố định. ${b} kiểm tra xem cả hai có còn đạt mục tiêu tiết kiệm tháng này không.`,
  };

  const homePlan = (person: Person) => `${person.name} ${voice(HOUSE_PLAN_BEHAVIORS[person.group], person.role)}`;
  const homeFocus = rated(scores.home,
    `Ở chung, ${homeA.friction} trong khi ${homeB.friction}.`,
    `${homePlan(homeA)}, còn ${homePlan(homeB)}.`,
    `Chuyện nhà cửa là thế mạnh của ${both} vì ${homePlan(homeA)} và ${homePlan(homeB)}.`);
  const kidsFocus = rated(scores.children,
    `Nếu nuôi con, điểm khó nhất là ${a} dễ ${habits[childA.group].risk}, còn ${b} có thể ${childA.group === childB.group ? 'vô tình củng cố thói quen đó' : habits[childB.group].risk}.`,
    childA.group === childB.group ? `Nếu có con, cả ${a} lẫn ${b} đều coi trọng việc ${habits[childA.group].child}.` : `Khi chăm trẻ, ${a} coi trọng việc ${habits[childA.group].child}, còn ${b} chú ý hơn đến việc ${habits[childB.group].child}.`,
    `Khi chăm trẻ, ${both} có lợi thế là dễ cùng duy trì một thói quen tốt như ${habits[childA.group].child}.`);
  const family: CoupleChapter = {
    id: 'family', title: 'Gia đạo, Nhà cửa & Duyên con cái', subtitle: 'Sống chung và chuyện hai bên gia đình',
    scores: [scores.home, scores.children], opening: `${homeFocus} ${kidsFocus}`,
    compatible: [
      pair('family-home', 'Nếp sinh hoạt khi sống chung', homeA, homeB, 'good'),
      pair('family-parenting', 'Nếu cùng chăm trẻ', childA, childB, 'good'),
      point('family-house-plan', 'Từ thuê nhà đến mua nhà', scores.home.score < 60
        ? `${homePlan(homeA)}. ${homePlan(homeB)}.`
        : homeB.group === 'move' || homeA.group === 'move'
          ? `${both} có thể thuê thử gần nơi định mua. Vài tuần đi làm từ đó sẽ cho thấy việc đổi chỗ ở có đáng với khoản trả góp mỗi tháng không.`
          : `${both} có thể thử để riêng mỗi tháng số tiền bằng một kỳ trả góp. Qua vài tháng, cả hai sẽ biết mức tích lũy nào vẫn đủ cho sinh hoạt.`),
    ],
    frictions: [
      scores.home.score < 60
        ? point('family-living', 'Khó chia việc khi mệt', `${a} dễ mong ${b} tự nhận ra việc còn dang dở. Nếu ${b} chỉ làm phần đã hẹn từ đầu, đồ đạc chưa dọn có thể thành lý do để trách nhau.`)
        : pair('family-living', 'Va chạm dưới cùng một mái nhà', homeA, homeB, 'friction'),
      pair('family-children', 'Khi trẻ không làm theo lời dặn', childA, childB, 'friction'),
      point('family-relatives', 'Lịch thăm hai nhà', `${a} ${habits[homeA.group].relatives[0]}. ${b} ${habits[homeB.group].relatives[1]}.`, [homeA.evidence, homeB.evidence]),
    ],
    reconciliation: childA.group === 'lead' || childB.group === 'lead'
      ? `Nếu trẻ phạm lỗi trước mặt ông bà, ${both} nên để một người nghe con kể trước, rồi mới bàn riêng cách nhắc con để tránh mỗi người phạt một kiểu.`
      : `${both} thử chia lịch ngày nghỉ thành buổi thăm nhà và buổi dành riêng cho nhau trước khi nhận lời với người thân.`,
    evidence: [homeA.evidence, homeB.evidence, childA.evidence, childB.evidence],
  };
  const gifts = byType('Lộc').map(item => item.palaceName);
  const advice: CoupleChapter = {
    id: 'advice', title: 'Giữ lửa tình cảm', subtitle: 'Ba nguyên tắc dành riêng cho hai người',
    rules: [
      point('rule-listen', '1. Tạm dừng trước khi nói quá lời', selfA.group === 'lead' || selfA.group === 'think'
        ? `Khi ${a} sắp giải thích lần thứ hai, ${b} có thể nói “Cho mình mười phút” rồi chủ động quay lại khi đã sẵn sàng.`
        : `Khi ${a} muốn lảng sang chuyện khác, ${b} thử đề nghị cùng đi bộ một vòng rồi nói tiếp chuyện còn dở.`, [selfA.evidence, selfB.evidence]),
      point('rule-surprise', '2. Đổi lượt chiều nhau', gifts.includes('Tài Bạch')
        ? `${both} thử luân phiên tổ chức một buổi hẹn với cùng một mức chi. Người được mời chỉ cần chọn một điều mình muốn thử.`
        : gifts.includes('Thiên Di') || gifts.includes('Nô Bộc')
          ? `${a} chọn một nơi chưa từng ghé, ${b} chọn đường đi và quán ăn. Lần sau đổi vai để cả hai đều có dịp được dẫn đi chơi.`
          : `${a} ghi lại một điều ${b} từng nhắc vu vơ rồi bất ngờ làm vào cuối tuần. Tuần sau ${b} sẽ là người chuẩn bị.`, byType('Lộc').map(item => item.evidence)),
      point('rule-priority', '3. Giữ một buổi riêng cho hai người', scores.finance.score <= scores.home.score
        ? `${both} chọn một tối không nhận thêm việc, kể cả khi có khách mới. Ai phải đổi lịch sẽ chủ động đặt lại buổi hẹn.`
        : `Mỗi tháng ${both} giữ một ngày cuối tuần không nhận hẹn họ hàng để cùng làm điều cả hai vẫn hay hoãn.`, [workA.evidence, workB.evidence, homeA.evidence, homeB.evidence]),
    ], evidence: [],
  };
  return { summary, chapters: [overview, love, exchangeChapter, finance, family, yearChapter(input), advice] };
}
