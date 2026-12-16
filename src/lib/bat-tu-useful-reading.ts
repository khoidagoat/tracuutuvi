import { strengthOf } from './bat-tu-dung-than';
import type { BatTuChart } from './bat-tu-types';
import type { ReadingBasis, ReadingEvidence, ReadingSource } from './reading-basis-types';

const positions = ['Năm', 'Tháng', 'Ngày', 'Giờ'];
export function usefulReading(chart: BatTuChart): ReadingBasis {
  const b = chart.balance;
  const { method, reason, ordinary, climate, following, combinations, adjustedSupport } = b.selection;
  const active = combinations.filter((c) => c.active);
  const sources: ReadingSource[] = chart.pillars.map((p, pillarIndex) => ({
    system: 'battu',
    pillarIndex,
    value: p.name,
    origin: 'natal',
  }));
  const support = `Trong bốn trụ gốc, hành của Nhật Chủ và hành sinh trợ chiếm ${b.support.toFixed(1)}% tổng lực.`;
  const effect = active.length
    ? `Sau khi xét hợp hóa, lực nâng đỡ Nhật Chủ là ${adjustedSupport.toFixed(1)}%. Biểu đồ vẫn giữ tỷ lệ gốc.`
    : 'Lực nâng đỡ Nhật Chủ được giữ nguyên.';
  const special = method === 'Hóa khí' || method === 'Tòng cách';
  const climateNote =
    special && climate.need !== 'balanced' && climate.target !== b.useful
      ? `Nhu cầu ${climate.target === 'Hỏa' ? 'sưởi ấm' : 'làm dịu'} chỉ là yếu tố phụ vì ${following.pattern || 'thế hóa khí'} được ưu tiên.`
      : climate.need === 'secondary' && b.unfavorable.includes(climate.target)
        ? `Dù có ích về mùa sinh, thêm quá nhiều ${climate.target} lại khiến lực giữa các hành lệch hơn.`
        : '';
  const climateMeaning =
    special && climateNote
      ? `Xét riêng mùa sinh, ${climate.target} có tác dụng điều hòa. ${climateNote}`
      : [climate.reason, climateNote].filter(Boolean).join(' ');
  const groups = new Map<string, typeof combinations>();
  for (const c of combinations) {
    const key = [c.kind, ...c.names.toSorted(), c.reason].join('/');
    groups.set(key, [...(groups.get(key) ?? []), c]);
  }
  const entries: ReadingEvidence[] = [
    {
      id: 'climate',
      title: 'Điều hậu · Nóng lạnh và khô ẩm',
      observation: climate.observation,
      interpretation: climateMeaning,
      tone: 'context',
      sources,
    },
    ...Array.from(groups.values(), (group, i): ReadingEvidence => {
      const c = group[0];
      const places = group.map((item) =>
        item.positions.map((j, k) => `${item.names[k]} ở trụ ${positions[j]}`).join(' và '),
      );
      return {
        id: `combination-${i}`,
        title: `Hợp hóa · ${c.kind} ${c.names.join(' – ')}`,
        observation: `${places.join('. ')}. Tổ hợp này ${c.active ? 'đủ' : 'chưa đủ'} điều kiện hóa ${c.target}.`,
        interpretation: c.reason,
        tone: 'context',
        sources,
      };
    }),
    {
      id: 'following',
      title: 'Tòng cách · Có nên thuận theo thế trội?',
      observation: `${support} Nhật Chủ ${b.roots ? `có gốc ở ${b.roots} trụ` : 'không có gốc trong các Chi'}.`,
      interpretation: following.reason,
      tone: 'context',
      sources,
    },
    {
      id: 'balance',
      title: `Chọn Dụng Thần theo ${method}`,
      observation: `${effect} Dụng Thần ${b.useful}, Hỷ Thần ${b.favorable.join(', ')}, Kỵ Thần ${b.unfavorable.join(', ')}.`,
      interpretation:
        method === 'Phù ức'
          ? `Xét theo lực sinh trợ, Nhật Chủ thuộc ${strengthOf(adjustedSupport)}. ${reason}`
          : `Nếu chỉ xét sức Nhật Chủ, hướng phù ức sẽ chọn ${ordinary.useful}. ${reason}`,
      tone: 'context',
      sources,
    },
  ];
  if (!combinations.length)
    entries.splice(1, 0, {
      id: 'no-combination',
      title: 'Hợp hóa · Bốn trụ gốc',
      observation: 'Bốn trụ không có cặp Can hợp, Lục Hợp, Bán Hợp, Tam Hợp hay Tam Hội.',
      interpretation: 'Các hành giữ nguyên phần lực của từng Can và Chi khi xét Dụng Thần.',
      tone: 'context',
      sources,
    });
  const paragraphs: string[] = [];
  if (active.length && method !== 'Hóa khí') {
    const names = active.map((c) => `${c.names.join(' – ')} cùng quy về ${c.target}`).join('. ');
    paragraphs.push(
      `${names}. ${special ? '' : `Sau hợp hóa, lực nâng đỡ Nhật Chủ ở mức ${adjustedSupport.toFixed(1)}%, tương ứng với ${strengthOf(adjustedSupport)}.`}`.trim(),
    );
  }
  if (method === 'Tòng cách') paragraphs.push(following.reason);
  if (method === 'Điều hậu') paragraphs.push(climate.observation);
  if (method === 'Phù ức' && climate.need === 'secondary') paragraphs.push(`${climate.observation} ${climateMeaning}`);
  paragraphs.push(`Dụng Thần ${b.useful} được chọn theo ${method}. ${reason}`);
  return { entries, paragraphs };
}
