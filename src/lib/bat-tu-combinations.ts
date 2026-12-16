import { BRANCHES, ELEMENTS, mod, seasonalWeight, STEM_ELEMENTS } from './bat-tu-rules';
import type { Combination, Element, Pillar, Relation } from './bat-tu-types';

// Indexed by the first stem modulo 5, or by either member of a Six Harmony pair.
const stemTargets: Element[] = ['Thổ', 'Kim', 'Thủy', 'Mộc', 'Hỏa'];
const pairTargets: Element[] = ['Thổ', 'Thổ', 'Mộc', 'Hỏa', 'Kim', 'Thủy', 'Thổ', 'Thổ', 'Thủy', 'Kim', 'Hỏa', 'Mộc'];

function targetOf(r: Relation, pillars: Pillar[]): Element | null {
  const first = pillars[r.positions[0]];
  if (r.kind === 'Thiên Can Hợp') return stemTargets[first.stem % 5];
  if (r.kind === 'Lục Hợp') return pairTargets[first.branch];
  if (r.kind === 'Tam Hợp' || r.kind === 'Tam Hội') {
    // findRelations emits each complete group in seasonal order, with the cardinal branch second.
    return STEM_ELEMENTS[pillars[r.positions[1]].hidden[0].stem];
  }
  if (r.kind === 'Bán Hợp') {
    const cardinal = r.positions.map((i) => pillars[i]).find((p) => p.branch % 3 === 0)!;
    return STEM_ELEMENTS[cardinal.hidden[0].stem];
  }
  return null;
}

export function assessCombinations(pillars: Pillar[], relations: Relation[], season: Element) {
  const candidates = relations.flatMap((r) => {
    const target = targetOf(r, pillars);
    return target ? [{ ...r, target }] : [];
  });
  const main = pillars.map((p) => STEM_ELEMENTS[p.hidden[0].stem]);
  const month = BRANCHES[pillars[1].branch];
  return candidates.map((item): Combination => {
    const { kind, positions, target } = item;
    const stem = kind === 'Thiên Can Hợp';
    const group = positions.length === 3;
    const overlap = (other: Relation) => other.positions.some((i) => positions.includes(i));
    const block = (reason: string) => ({ ...item, active: false, reason });
    if (kind === 'Bán Hợp') return block('Chưa đủ ba Chi để thành cục, chỉ xét sự liên kết giữa hai Chi.');
    if (
      candidates.some(
        (other) => other !== item && overlap(other) && (other.kind === kind || (!stem && other.positions.length === 3)),
      )
    ) {
      return block('Có tranh hợp vì một vị trí cùng tham gia nhiều tổ hợp. Chưa thể quy về một hành riêng.');
    }
    if (!group && positions[1] - positions[0] !== 1) return block('Hai trụ không liền kề nên sức hợp còn phân tán.');
    const clash = relations.find((r) => r.kind === (stem ? 'Thiên Can Xung' : 'Lục Xung') && overlap(r));
    if (clash) return block(`Cặp ${clash.names.join(' – ')} xung trực tiếp vào tổ hợp, khiến thế hợp khó bền.`);
    const roots = main.filter((e) => e === target).length;
    const exposed = pillars.some((p, i) => p.element === target && (!stem || !positions.includes(i)));
    const controller = ELEMENTS[mod(ELEMENTS.indexOf(target) + 3, 5)];
    const generates = ELEMENTS[mod(ELEMENTS.indexOf(season) + 1, 5)] === target;
    if (season !== target && !(generates && roots >= 2 && exposed)) {
      return block(`Tháng ${month} lấy ${season} làm chủ. ${target} chưa đủ thế để dẫn cả tổ hợp.`);
    }
    if (!roots || (!exposed && (!stem || roots < 2))) {
      return block(`Hành ${target} còn thiếu trợ lực riêng từ Can lộ hoặc bản khí các Chi.`);
    }
    const controllingStem = pillars.some((p, i) => p.element === controller && (!stem || !positions.includes(i)));
    if (controllingStem && main.some((e, i) => e === controller && (stem || !positions.includes(i)))) {
      return block(`${controller} vừa lộ Can vừa có gốc riêng, đủ sức khắc ${target} và cản hóa.`);
    }
    if (
      stem &&
      positions.includes(2) &&
      pillars.some((p) => p.hidden.some((h) => STEM_ELEMENTS[h.stem] === pillars[2].element))
    ) {
      return block('Nhật Chủ vẫn có gốc trong Địa Chi, nên chỉ xét hợp mà chưa luận hóa khí.');
    }
    const help = exposed ? `${target} còn lộ trên Can` : `${target} có gốc chính ở ${roots} Chi`;
    return {
      ...item,
      active: true,
      reason: `Tháng ${month} ${season === target ? 'đồng hành với' : 'sinh'} ${target}. ${help} và tổ hợp không bị xung trực tiếp.`,
    };
  });
}

// Move each qualifying slot's existing seasonal weight only once. No reweighting or mutation of natal data.
export function adjustedWeights(
  pillars: Pillar[],
  raw: Record<Element, number>,
  season: Element,
  combinations: Combination[],
) {
  const adjusted = { ...raw };
  for (const item of combinations) {
    if (!item.active) continue;
    const move = (element: Element, share: number) => {
      if (element === item.target) return;
      const amount = seasonalWeight(element, season) * share;
      adjusted[element] -= amount;
      adjusted[item.target] += amount;
    };
    for (const i of item.positions) {
      if (item.kind === 'Thiên Can Hợp') move(pillars[i].element, 1);
      else for (const h of pillars[i].hidden) move(STEM_ELEMENTS[h.stem], h.share);
    }
  }
  for (const e of ELEMENTS) if (Math.abs(adjusted[e]) < 1e-10) adjusted[e] = 0;
  return adjusted;
}
