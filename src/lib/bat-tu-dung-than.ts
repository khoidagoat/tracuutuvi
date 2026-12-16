import { adjustedWeights, assessCombinations } from './bat-tu-combinations';
import { BRANCHES, ELEMENTS, mod, STEM_ELEMENTS } from './bat-tu-rules';
import type { Element, ElementBalance, ElementRoles, Pillar, Relation, UsefulSelection } from './bat-tu-types';

type Weights = Record<Element, number>;
type Natal = Omit<ElementBalance, keyof ElementRoles | 'selection'>;
const step = (e: Element, by: number) => ELEMENTS[mod(ELEMENTS.indexOf(e) + by, 5)];
const sum = (weights: Weights) => ELEMENTS.reduce((total, e) => total + weights[e], 0);
export const strengthOf = (support: number) =>
  support >= 55 ? 'Thân Vượng' : support <= 40 ? 'Thân Nhược' : 'Trung Hòa';

function ordinaryRoles(own: Element, support: number, weights: Weights): ElementRoles {
  const strength = strengthOf(support);
  if (strength === 'Thân Nhược')
    return { useful: step(own, -1), favorable: [own], unfavorable: [step(own, 3), step(own, 2)] };
  if (strength === 'Thân Vượng')
    return { useful: step(own, 1), favorable: [step(own, 2)], unfavorable: [step(own, -1), own] };
  const useful = ELEMENTS.reduce((a, b) => (weights[a] < weights[b] ? a : b));
  const favorable = [step(useful, -1)];
  const strongest = ELEMENTS.filter((e) => e !== useful && !favorable.includes(e)).reduce((a, b) =>
    weights[a] > weights[b] ? a : b,
  );
  return { useful, favorable, unfavorable: [strongest] };
}

// Indexed by the solar month branch, beginning at Tý. Transition months need
// evidence of actual excess before the season can displace ordinary balancing.
const climates: [string, 'Hỏa' | 'Thủy', number][] = [
  ['giữa đông, khí lạnh sâu', 'Hỏa', 30],
  ['cuối đông, đất còn lạnh ẩm', 'Hỏa', 30],
  ['đầu xuân, hơi lạnh còn lưu', 'Hỏa', 36],
  ['giữa xuân, khí ấm dần', 'Hỏa', 45],
  ['cuối xuân, đất dễ giữ ẩm', 'Hỏa', 38],
  ['đầu hạ, sức nóng tăng', 'Thủy', 30],
  ['giữa hạ, khí nóng mạnh', 'Thủy', 30],
  ['cuối hạ, đất dễ khô nóng', 'Thủy', 30],
  ['đầu thu, hơi nóng còn lưu', 'Thủy', 38],
  ['giữa thu, khí khô dần', 'Thủy', 42],
  ['cuối thu, đất thiên khô', 'Thủy', 38],
  ['đầu đông, khí lạnh tăng', 'Hỏa', 30],
];

function assessClimate(branch: number, weights: Weights, natalDisplay?: Weights): UsefulSelection['climate'] {
  const [description, target, threshold] = climates[branch];
  const total = sum(weights);
  const cold = target === 'Hỏa';
  const opposite = cold ? 'Thủy' : 'Hỏa';
  const amount = (100 * weights[target]) / total;
  const extreme = (100 * weights[opposite]) / total;
  // Damp earth in Sửu/Thìn and dry earth in Mùi/Tuất amplify the relevant tendency.
  const earth = [1, 4, 7, 10].includes(branch) ? (50 * weights['Thổ']) / total : 0;
  const intensity = extreme + earth;
  const need =
    amount < 8 && intensity >= threshold
      ? 'urgent'
      : amount < 15 && intensity >= threshold * 0.6
        ? 'secondary'
        : 'balanced';
  const purpose = cold ? 'làm ấm và giảm lạnh ẩm' : 'làm dịu sức nóng và bớt khô';
  const display = (element: Element) => (natalDisplay?.[element] ?? (100 * weights[element]) / total).toFixed(1);
  const observation = `Tháng ${BRANCHES[branch]} vào ${description}. ${natalDisplay ? 'Trong bốn trụ gốc' : 'Sau khi xét hợp hóa'}, ${opposite} chiếm ${display(opposite)}% và ${target} chiếm ${display(target)}%${earth ? `, có thêm ảnh hưởng của đất ${cold ? 'ẩm' : 'khô'}` : ''}.`;
  const reason =
    need === 'urgent'
      ? `Khí ${cold ? 'lạnh ẩm' : 'nóng khô'} lấn át, nên cần ${target} để ${purpose}.`
      : need === 'secondary'
        ? `${target} có thể giúp ${purpose}, song mức chênh chưa đủ để đổi hướng chính.`
        : 'Chưa thấy sự mất cân đối về nóng lạnh hay khô ẩm đủ rõ để đổi hướng chọn Dụng Thần.';
  return { target, need, observation, reason };
}

function assessFollowing(pillars: Pillar[], b: Natal, adjusted: Weights): UsefulSelection['following'] {
  const own = pillars[2].element,
    resource = step(own, -1);
  const helpers = [own, resource];
  const main = pillars.map((p) => STEM_ELEMENTS[p.hidden[0].stem]);
  const exposed = pillars.filter((_, i) => i !== 2).map((p) => p.element);
  const clear = [...main, ...exposed];
  const ordinary = (reason: string) => ({ pattern: null, reason });
  if (b.support >= 90) {
    if (
      b.roots < 2 ||
      clear.some((e) => !helpers.includes(e)) ||
      (adjusted[own] + adjusted[resource]) / sum(adjusted) < 0.9
    ) {
      return ordinary('Lực nâng đỡ tuy mạnh nhưng gốc khí hoặc các hành đối nghịch vẫn cản thế tòng.');
    }
    const strong = b.raw[resource] > b.raw[own];
    return {
      pattern: strong ? 'Tòng Cường' : 'Tòng Vượng',
      reason: `Nhật Chủ có gốc ở ${b.roots} trụ. Các Can lộ và bản khí đều quy về ${own} và ${resource}, trong đó ${strong ? resource : own} chiếm ưu thế.`,
    };
  }
  if (b.support > 13) return ordinary('Lực của Nhật Chủ và phần sinh trợ chưa nghiêng hẳn về một phía để luận tòng.');
  if (b.roots)
    return ordinary(
      `Dù lực nâng đỡ mỏng, Nhật Chủ vẫn còn gốc ${own} ở ${b.roots} trụ nên chưa thuận hẳn theo hành khác.`,
    );
  if (clear.some((e) => helpers.includes(e)))
    return ordinary('Vẫn có Can lộ hoặc bản khí sinh trợ Nhật Chủ, chưa đủ điều kiện thuận theo thế trội.');
  const { season } = b;
  if (
    !exposed.includes(season) ||
    main.filter((e) => e === season).length < 2 ||
    b.raw[season] / sum(b.raw) < 0.55 ||
    adjusted[season] / sum(adjusted) < 0.55
  ) {
    return ordinary(`${season} nắm lệnh tháng nhưng chưa đủ sức quy tụ cả Can và Chi thành một thế trội.`);
  }
  const output = step(own, 1),
    wealth = step(own, 2),
    power = step(own, 3);
  if ((season === power && clear.includes(output)) || (season === output && clear.includes(power))) {
    return ordinary('Thực Thương và Quan Sát cùng hiện rõ, hai lực đối nghịch khiến thế tòng chưa thuần.');
  }
  const pattern = season === output ? 'Tòng Nhi' : season === wealth ? 'Tòng Tài' : 'Tòng Quan Sát';
  return {
    pattern,
    reason: `Nhật Chủ ${own} không có gốc hay Can khác nâng đỡ. ${season} nắm lệnh tháng, lộ trên Can và làm bản khí ở ${main.filter((e) => e === season).length} Chi.`,
  };
}

export function chooseUseful(pillars: Pillar[], relations: Relation[], natal: Natal): ElementBalance {
  const own = pillars[2].element;
  const combinations = assessCombinations(pillars, relations, natal.season);
  let adjusted = adjustedWeights(pillars, natal.raw, natal.season, combinations);
  const dayPair = combinations.find((c) => c.active && c.kind === 'Thiên Can Hợp' && c.positions.includes(2));
  // A tentative day-stem conversion cannot participate in ordinary balancing.
  if (dayPair && (dayPair.target !== natal.season || adjusted[dayPair.target] / sum(adjusted) < 0.55)) {
    dayPair.active = false;
    dayPair.reason =
      dayPair.target !== natal.season
        ? `Hành ${dayPair.target} được sinh trợ nhưng chưa trực tiếp nắm lệnh tháng để Can ngày hóa khí.`
        : `Ngay cả khi hai Can cùng quy về ${dayPair.target}, hành này vẫn chưa đủ mạnh để Nhật Chủ theo thế hóa khí.`;
    adjusted = adjustedWeights(pillars, natal.raw, natal.season, combinations);
  }
  const adjustedSupport = (100 * (adjusted[own] + adjusted[step(own, -1)])) / sum(adjusted);
  const ordinary = ordinaryRoles(own, adjustedSupport, adjusted);
  const climate = assessClimate(
    pillars[1].branch,
    adjusted,
    combinations.some((c) => c.active) ? undefined : natal.percentages,
  );
  const transformed = dayPair?.active;
  const following = transformed
    ? { pattern: null, reason: 'Can ngày đã theo thế hóa khí nên không xét thêm một tòng cách trên cùng Nhật Chủ.' }
    : assessFollowing(pillars, natal, adjusted);
  function finish(method: UsefulSelection['method'], reason: string, roles: ElementRoles) {
    const favorable = [...new Set(roles.favorable)].filter((e) => e !== roles.useful);
    const unfavorable = [...new Set(roles.unfavorable)].filter((e) => e !== roles.useful && !favorable.includes(e));
    return {
      ...natal,
      useful: roles.useful,
      favorable,
      unfavorable,
      selection: { method, reason, ordinary, adjusted, adjustedSupport, combinations, climate, following },
    };
  }
  if (transformed) {
    const useful = dayPair.target;
    return finish(
      'Hóa khí',
      `${dayPair.names.join(' và ')} hợp ở hai trụ liền kề. Nhật Chủ không còn gốc riêng, ${useful} lại được mùa và chiếm hơn nửa tổng lực sau hợp nên ưu tiên giữ thế ${useful}.`,
      { useful, favorable: [step(useful, -1)], unfavorable: [step(useful, 3)] },
    );
  }
  const pattern = following.pattern;
  if (pattern) {
    const strong = pattern === 'Tòng Vượng' || pattern === 'Tòng Cường';
    const useful = strong ? own : natal.season;
    const direction = {
      'Tòng Tài':
        'lấy khả năng làm ra sản phẩm hoặc giải quyết nhu cầu thực tế để tạo giá trị, tức dùng Thực Thương sinh Tài',
      'Tòng Quan Sát': 'dựa vào nguồn lực sẵn có để gánh trách nhiệm một cách có tổ chức, tức lấy Tài sinh Quan',
      'Tòng Nhi': 'để Thực Thương phát huy qua cách biểu đạt, sáng tạo và biến kỹ năng thành giá trị thực tế',
      'Tòng Vượng': 'phát huy tính tự chủ và dùng kiến thức, kinh nghiệm của người đi trước làm điểm tựa',
      'Tòng Cường': 'để Nhật Chủ tiếp nhận sức nâng đỡ từ Ấn rồi tự vận dụng những gì đã học',
    }[pattern];
    return finish('Tòng cách', `Mệnh cục nghiêng về ${pattern}. Nên ${direction}.`, {
      useful,
      favorable: [step(useful, pattern === 'Tòng Nhi' ? 1 : -1)],
      unfavorable: strong ? [step(own, 3), step(own, 2)] : [own, step(own, -1)],
    });
  }
  if (climate.need === 'urgent') {
    const useful = climate.target;
    const role = [
      `cũng là hành của Nhật Chủ ${own}`,
      `được Nhật Chủ ${own} sinh ra, giúp giải tỏa bớt nội lực`,
      `thuộc Tài của Nhật Chủ ${own}, gắn với khả năng quản lý nguồn lực`,
      `khắc ${own}, vì vậy chỉ nên dùng vừa đủ để tránh tăng áp lực lên Nhật Chủ`,
      `còn sinh ${own}, tiếp thêm sức cho Nhật Chủ`,
    ][mod(ELEMENTS.indexOf(useful) - ELEMENTS.indexOf(own), 5)];
    return finish(
      'Điều hậu',
      `${useful} giúp ${useful === 'Hỏa' ? 'sưởi ấm mệnh cục' : 'làm dịu khí nóng khô'}. Hành này ${role}.`,
      {
        useful,
        favorable: [step(useful, -1)],
        unfavorable: [useful === 'Hỏa' ? 'Thủy' : 'Hỏa', ...ordinary.unfavorable],
      },
    );
  }
  const strength = strengthOf(adjustedSupport);
  const reason =
    strength === 'Thân Nhược'
      ? `${ordinary.useful} sinh ${own}, giúp Nhật Chủ có thêm chỗ dựa khi phải chịu nhiều sức ép.`
      : strength === 'Thân Vượng'
        ? `${own} sinh ${ordinary.useful}, nhờ đó sức mạnh của Nhật Chủ có đường bộc lộ và bớt dồn vào một hành.`
        : `Sức nâng đỡ và tiêu hao khá cân bằng. Có thể ưu tiên ${ordinary.useful} vì hành này hiện diện ít trong thế cân bằng ấy.`;
  const extra = climate.need === 'secondary' && !ordinary.unfavorable.includes(climate.target) ? [climate.target] : [];
  return finish('Phù ức', reason, { ...ordinary, favorable: [...ordinary.favorable, ...extra] });
}
