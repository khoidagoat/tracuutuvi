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

export const normalizeCoupleScore = (weighted: number) => Math.max(48, Math.min(95, Math.round(weighted)));
export const coupleScoreLabel = (score: number) => score >= 82 ? 'Rất hòa hợp' : score >= 70 ? 'Khá hòa hợp' : score >= 58 ? 'Bù trừ & Cần thấu hiểu' : 'Nhiều thử thách cần nỗ lực';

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

export const STAR_PROFILES: Record<string, { group: 'lead' | 'care' | 'think' | 'move'; prose: string; need: string }> = {
  'Tử Vi': { group: 'lead', prose: 'thường muốn được tin cậy và có tiếng nói trong những quyết định chung', need: 'sự tôn trọng và một lời hứa có trách nhiệm' },
  'Thiên Phủ': { group: 'lead', prose: 'dễ thể hiện tình cảm bằng việc thu xếp một cuộc sống có nền nếp', need: 'sự ổn định và cách chia sẻ nguồn lực rõ ràng' },
  'Vũ Khúc': { group: 'lead', prose: 'nghiêng về hành động thiết thực hơn những lời bày tỏ dài', need: 'sự nhất quán giữa lời nói và việc làm' },
  'Thiên Tướng': { group: 'care', prose: 'hay cân nhắc cảm giác công bằng và vị trí của người mình yêu', need: 'một mối quan hệ biết đáp lại sự quan tâm' },
  'Thiên Lương': { group: 'care', prose: 'có xu hướng bảo bọc và coi trọng cách sống có nguyên tắc', need: 'sự tử tế và khả năng bàn bạc có chừng mực' },
  'Thiên Đồng': { group: 'care', prose: 'dễ mở lòng trong bầu không khí gần gũi, ít bị thúc ép', need: 'sự dịu dàng và thời gian vui vẻ bên nhau' },
  'Thái Âm': { group: 'care', prose: 'thường để ý những thay đổi nhỏ và cần không gian riêng để sắp xếp cảm xúc', need: 'cảm giác an toàn và sự lắng nghe đều đặn' },
  'Thái Dương': { group: 'lead', prose: 'dễ bày tỏ sự quan tâm bằng việc đứng ra giải quyết hoặc hỗ trợ', need: 'sự ghi nhận và mục tiêu có thể cùng theo đuổi' },
  'Thiên Cơ': { group: 'think', prose: 'hay suy nghĩ nhiều phương án trước khi đi đến một lựa chọn', need: 'khả năng trò chuyện linh hoạt và cùng tháo gỡ vấn đề' },
  'Cự Môn': { group: 'think', prose: 'thường cần nói rõ điều còn băn khoăn để thực sự yên tâm', need: 'câu trả lời minh bạch và quyền được nói hết suy nghĩ' },
  'Liêm Trinh': { group: 'think', prose: 'coi trọng ranh giới, sự chân thành và cảm giác được lựa chọn rõ ràng', need: 'lòng tin được xây từ những cam kết cụ thể' },
  'Tham Lang': { group: 'move', prose: 'dễ gắn bó qua trải nghiệm mới và những cuộc trò chuyện có cảm hứng', need: 'sự hấp dẫn trong đời sống chung mà vẫn giữ được tự do cá nhân' },
  'Thất Sát': { group: 'move', prose: 'thường thích quyết định dứt khoát và tự chịu trách nhiệm cho phần việc của mình', need: 'sự thẳng thắn và không gian để chủ động' },
  'Phá Quân': { group: 'move', prose: 'dễ muốn thay đổi điều không còn phù hợp thay vì kéo dài sự miễn cưỡng', need: 'một người đồng hành sẵn sàng thử cách mới nhưng biết thống nhất giới hạn' },
};
