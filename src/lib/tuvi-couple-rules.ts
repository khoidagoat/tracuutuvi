import { BRANCHES, STEMS } from './tuviRules';
import type { FiveElement } from './tuviTypes';

// Lộc, Quyền, Khoa, Kỵ. Same convention as the existing chart engine,
// including auxiliary stars (Tả Phù/Hữu Bật) after Vietnamese normalization.
export const COUPLE_MUTAGENS: Record<string, readonly [string, string, string, string]> = {
  Giáp: ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'],
  Ất: ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'],
  Bính: ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'],
  Đinh: ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'],
  Mậu: ['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'],
  Kỷ: ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'],
  Canh: ['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'],
  Tân: ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'],
  Nhâm: ['Thiên Lương', 'Tử Vi', 'Tả Phù', 'Vũ Khúc'],
  Quý: ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang'],
};

export const GENERATES: Record<FiveElement, FiveElement> = { Kim: 'Thủy', Thủy: 'Mộc', Mộc: 'Hỏa', Hỏa: 'Thổ', Thổ: 'Kim' };
const CONTROLS: Record<FiveElement, FiveElement> = { Kim: 'Mộc', Mộc: 'Thổ', Thổ: 'Thủy', Thủy: 'Hỏa', Hỏa: 'Kim' };
export const clampScore = (n: number) => Math.max(0, Math.min(100, n));
export const mean = (numbers: number[]) => numbers.length ? numbers.reduce((a, b) => a + b, 0) / numbers.length : 50;

export const COUPLE_WEIGHTS = {
  foundation: 15, affection: 25, communication: 25, finance: 15, home: 12, children: 8,
} as const;

export const coupleScoreLabel = (score: number) => score >= 80 ? 'Rất hòa hợp'
  : score >= 65 ? 'Khá hòa hợp'
  : score >= 50 ? 'Bù trừ & Cần thấu hiểu' : 'Nhiều thử thách';

export const yearlyFortuneLabel = (score: number) => score >= 75 ? 'Thuận lợi tiến xa'
  : score >= 60 ? 'Ổn định' : 'Cần kiên nhẫn giữ hòa khí';

export function compareElements(a: FiveElement, b: FiveElement) {
  if (a === b) return { label: 'Tỷ hòa', score: 78, direction: 'cùng hành', text: 'Hai người dễ nhận ra điều khiến nhau yên tâm, nhưng vẫn cần dành chỗ cho sở thích và cách lựa chọn riêng.' };
  if (GENERATES[a] === b || GENERATES[b] === a) return { label: 'Tương sinh', score: 86, direction: GENERATES[a] === b ? 'A sinh B' : 'B sinh A', text: 'Hai nhịp sống có thể nâng đỡ nhau: một người mở đường, người kia tiếp nối. Sự hỗ trợ bền hơn khi cả hai luân phiên cho và nhận, thay vì để một người luôn gánh phần chăm sóc.' };
  if (CONTROLS[a] === b || CONTROLS[b] === a) return { label: 'Tương khắc', score: 32, direction: CONTROLS[a] === b ? 'A khắc B' : 'B khắc A', text: 'Hai người có thể khác cách tìm sự an toàn và phản ứng trước thay đổi. Hãy hỏi người kia cần được lắng nghe hay cần một giải pháp trước khi đưa lời khuyên.' };
  return { label: 'Bình hòa', score: 55, direction: 'không có quan hệ nổi bật', text: 'Sự đồng điệu cần được nhận diện qua sinh hoạt và cách hai người thực sự đối xử với nhau.' };
}

const hasPair = (pairs: number[][], a: number, b: number) => pairs.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
const HOP = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
const HAI = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];

export function compareStems(a: string, b: string) {
  const x = STEMS.indexOf(a), y = STEMS.indexOf(b);
  if (x < 0 || y < 0) throw new Error('Thiên Can không hợp lệ.');
  if (Math.abs(x - y) === 5) return { label: 'Thiên Can hợp', score: 84 };
  if (hasPair([[0, 6], [1, 7], [2, 8], [3, 9]], x, y)) return { label: 'Thiên Can xung', score: 32 };
  if (x === y) return { label: 'Đồng Can', score: 70 };
  return { label: 'Thiên Can bình hòa', score: 55 };
}

export function compareBranches(a: string, b: string) {
  const x = BRANCHES.indexOf(a), y = BRANCHES.indexOf(b);
  if (x < 0 || y < 0) throw new Error('Địa Chi không hợp lệ.');
  const tags: string[] = [];
  const scores: number[] = [];
  if (x === y) { tags.push('Đồng chi'); scores.push(70); }
  if (x !== y && x % 4 === y % 4) { tags.push('Tam hợp'); scores.push(88); }
  // Lục hợp and Nhị hợp are two names for the same six pairs: count once.
  if (hasPair(HOP, x, y)) { tags.push('Lục hợp (Nhị hợp)'); scores.push(82); }
  if (Math.abs(x - y) === 6) { tags.push('Lục xung'); scores.push(28); }
  if (hasPair(HAI, x, y)) { tags.push('Tương hại'); scores.push(35); }
  const hinh = hasPair([[0, 3], [2, 5], [5, 8], [8, 2], [1, 7], [7, 10], [10, 1]], x, y);
  if (hinh) { tags.push('Tương hình'); scores.push(38); }
  if (x === y && [4, 6, 9, 11].includes(x)) { tags.push('Tự hình theo quy ước truyền thống'); scores.push(50); }
  return { tags: tags.length ? tags : ['Bình hòa'], score: scores.some(n => n < 50) ? Math.min(...scores) : mean(scores.length ? scores : [55]) };
}

export function comparePalaceBranches(a: string, b: string) {
  const x = BRANCHES.indexOf(a), y = BRANCHES.indexOf(b);
  if (x < 0 || y < 0) throw new Error('Địa Chi cung không hợp lệ.');
  if (x === y) return { label: 'Đồng cung theo địa chi', score: 78 };
  if (x % 4 === y % 4) return { label: 'Tam hợp', score: 86 };
  if (Math.abs(x - y) === 6) return { label: 'Xung chiếu', score: 42 };
  if (hasPair(HOP, x, y)) return { label: 'Nhị hợp', score: 80 };
  return { label: 'Khác nhịp cung vị', score: 55 };
}

export const STAR_PROFILES: Record<string, { group: 'lead' | 'care' | 'think' | 'move' }> = {
  'Tử Vi': { group: 'lead' },
  'Thiên Phủ': { group: 'lead' },
  'Vũ Khúc': { group: 'lead' },
  'Thiên Tướng': { group: 'care' },
  'Thiên Lương': { group: 'care' },
  'Thiên Đồng': { group: 'care' },
  'Thái Âm': { group: 'care' },
  'Thái Dương': { group: 'lead' },
  'Thiên Cơ': { group: 'think' },
  'Cự Môn': { group: 'think' },
  'Liêm Trinh': { group: 'think' },
  'Tham Lang': { group: 'move' },
  'Thất Sát': { group: 'move' },
  'Phá Quân': { group: 'move' },
};
