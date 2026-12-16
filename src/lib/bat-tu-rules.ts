import type { Element, Relation } from './bat-tu-types';

export const STEMS = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
export const BRANCHES = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
export const ELEMENTS: Element[] = ['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy'];
export const STEM_ELEMENTS: Element[] = ['Mộc', 'Mộc', 'Hỏa', 'Hỏa', 'Thổ', 'Thổ', 'Kim', 'Kim', 'Thủy', 'Thủy'];
export const HIDDEN = [[9], [5, 9, 7], [0, 2, 4], [1], [4, 1, 9], [2, 4, 6], [3, 5], [5, 3, 1], [6, 8, 4], [7], [4, 7, 3], [8, 0]];
export const STAGES = ['Trường Sinh', 'Mộc Dục', 'Quan Đới', 'Lâm Quan', 'Đế Vượng', 'Suy', 'Bệnh', 'Tử', 'Mộ', 'Tuyệt', 'Thai', 'Dưỡng'];
export const STAGE_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];
export const mod = (n: number, m: number) => ((n % m) + m) % m;
export const nameOf = (index: number) => `${STEMS[mod(index, 10)]} ${BRANCHES[mod(index, 12)]}`;
export function tenGod(master: number, target: number): string {
  const relation = mod(Math.floor(target / 2) - Math.floor(master / 2), 5);
  const same = master % 2 === target % 2;
  return [['Tỷ Kiên', 'Kiếp Tài'], ['Thực Thần', 'Thương Quan'], ['Thiên Tài', 'Chính Tài'], ['Thất Sát', 'Chính Quan'], ['Thiên Ấn', 'Chính Ấn']][relation][same ? 0 : 1];
}
export function voidBranches(index: number) { const start = mod(index - mod(index, 10), 60); return [mod(start + 10, 12), mod(start + 11, 12)]; }
export const TERM_NAMES = ['Tiểu Hàn', 'Đại Hàn', 'Lập Xuân', 'Vũ Thủy', 'Kinh Trập', 'Xuân Phân', 'Thanh Minh', 'Cốc Vũ', 'Lập Hạ', 'Tiểu Mãn', 'Mang Chủng', 'Hạ Chí', 'Tiểu Thử', 'Đại Thử', 'Lập Thu', 'Xử Thử', 'Bạch Lộ', 'Thu Phân', 'Hàn Lộ', 'Sương Giáng', 'Lập Đông', 'Tiểu Tuyết', 'Đại Tuyết', 'Đông Chí'];

// The same seasonal scale is used for the natal chart and the portion redirected by a combination.
export function seasonalWeight(element: Element, season: Element) {
  return [1.6,1.3,0.65,0.5,0.85][mod(ELEMENTS.indexOf(element)-ELEMENTS.indexOf(season),5)];
}

// Record potential combinations first. Only the four natal pillars qualify for transformation.
export function findRelations(stems: number[], branches: number[]): Relation[] {
  const result: Relation[] = [];
  function add(kind: string, positions: number[], names: string[], effect: string) { result.push({kind, positions, names, effect}); }
  const branchPairs: [string, number[][], string][] = [
    ['Lục Hợp', [[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]], 'Dễ tìm điểm chung và gắn bó, đôi khi khó rời thói quen quen thuộc.'],
    ['Lục Xung', [[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]], 'Hai nhu cầu dễ kéo ngược nhau, cần khoảng linh hoạt khi hoàn cảnh thay đổi.'],
    ['Tương Hại', [[0,7],[1,6],[2,5],[3,4],[8,11],[9,10]], 'Sự nhạy cảm hoặc điều chưa nói rõ có thể làm giảm cảm giác tin cậy.'],
    ['Tương Phá', [[0,9],[1,4],[2,11],[3,6],[5,8],[7,10]], 'Kỳ vọng và cách thực hiện có thể lệch nhau, nên giữ sự minh bạch khi cùng cam kết.'],
    ['Tương Hình', [[0,3],[2,5],[5,8],[2,8],[1,10],[10,7],[1,7]], 'Áp lực tự đặt ra dễ biến thành khắt khe với mình và người gần gũi.']
  ];
  for (let i = 0; i < stems.length; i++) for (let j = i + 1; j < stems.length; j++) {
    if (mod(stems[i] - stems[j], 10) === 5) add('Thiên Can Hợp', [i,j], [STEMS[stems[i]], STEMS[stems[j]]], 'Dễ phối hợp nguồn lực, nhưng sự đồng thuận cần đi cùng ranh giới rõ ràng.');
    if ([[0,6],[1,7],[2,8],[3,9]].some(p => p.includes(stems[i]) && p.includes(stems[j]) && stems[i] !== stems[j])) add('Thiên Can Xung', [i,j], [STEMS[stems[i]], STEMS[stems[j]]], 'Cách biểu đạt và lựa chọn dễ đối lập, càng cần phân biệt điều cốt lõi với điều có thể nhường.');
    for (const [kind, pairs, effect] of branchPairs) if (pairs.some(p => p.includes(branches[i]) && p.includes(branches[j]) && branches[i] !== branches[j])) add(kind, [i,j], [BRANCHES[branches[i]], BRANCHES[branches[j]]], effect);
    if (branches[i] === branches[j] && [4,6,9,11].includes(branches[i])) add('Tự Hình', [i,j], [BRANCHES[branches[i]], BRANCHES[branches[j]]], 'Dễ giữ sức ép trong lòng và tự lặp lại một nỗi băn khoăn.');
  }
  for (const [kind, groups] of [['Tam Hợp', [[8,0,4],[11,3,7],[2,6,10],[5,9,1]]], ['Tam Hội', [[2,3,4],[5,6,7],[8,9,10],[11,0,1]]]] as const) {
    for (const group of groups) {
      const found = group.filter(b => branches.includes(b));
      if (found.length === 3) add(kind, found.map(b => branches.indexOf(b)), found.map(b => BRANCHES[b]), 'Các khuynh hướng cùng hướng về một phía, tạo sức tập trung nhưng cũng dễ nghiêng lệch.');
      else if (kind === 'Tam Hợp' && found.length === 2 && found.includes(group[1])) add('Bán Hợp', found.map(b => branches.indexOf(b)), found.map(b => BRANCHES[b]), 'Có sự hỗ trợ cùng hướng, mức gắn kết còn phụ thuộc hoàn cảnh và những yếu tố đi cùng.');
    }
  }
  return result;
}
