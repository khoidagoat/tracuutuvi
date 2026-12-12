import { BRANCHES, STEMS, wrap12 } from './tuviRules';
import type { GenderCode } from './tuviTypes';

// Branch arithmetic uses Tý = 0. Palace indices use Dần = 0.
export function effectiveLunarMonth(month: number, day: number, leap: boolean) {
  if (month < 1 || month > 12 || day < 1 || day > 30) throw new Error('Ngày tháng âm lịch không hợp lệ.');
  return wrap12(month - 1 + (leap && day > 15 ? 1 : 0)) + 1;
}
export const NATAL_MUTAGENS: Record<string, readonly [string, string, string, string]> = {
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
export const BAC_SI = ['Bác Sỹ', 'Lực Sỹ', 'Thanh Long', 'Tiểu Hao', 'Tướng Quân', 'Tấu Thư', 'Phi Liêm', 'Hỷ Thần', 'Bệnh Phù', 'Đại Hao', 'Phục Binh', 'Quan Phủ'];
export const THAI_TUE = ['Thái Tuế', 'Thiếu Dương', 'Tang Môn', 'Thiếu Âm', 'Quan Phù', 'Tử Phù', 'Tuế Phá', 'Long Đức', 'Bạch Hổ', 'Phúc Đức', 'Điếu Khách', 'Trực Phù'];
export const TRANG_SINH = ['Tràng Sinh', 'Mộc Dục', 'Quan Đới', 'Lâm Quan', 'Đế Vượng', 'Suy', 'Bệnh', 'Tử', 'Mộ', 'Tuyệt', 'Thai', 'Dưỡng'];

export function natalStarPositions(stem: string, branch: string, gender: GenderCode, month: number, day: number, timeIndex: number) {
  const c = STEMS.indexOf(stem), y = BRANCHES.indexOf(branch), h = timeIndex % 12, m = month - 1;
  if (c < 0 || y < 0) throw new Error('Can Chi không hợp lệ.');
  const direction = (c % 2 === 0) === (gender === 'male') ? 1 : -1;
  const loc = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0][c];
  const xuong = 10 - h, khuc = 4 + h, ta = 4 + m, huu = 10 - m;
  const phuong = 10 - y;
  const branches: Record<string, number> = {
    'Lộc Tồn': loc, 'Kình Dương': loc + 1, 'Đà La': loc - 1,
    'Thiên Khôi': [1, 0, 11, 11, 1, 0, 1, 6, 3, 3][c],
    'Thiên Việt': [7, 8, 9, 9, 7, 8, 7, 2, 5, 5][c],
    'Hỏa Tinh': [2, 3, 1, 9][y % 4] + direction * h,
    'Linh Tinh': [10, 10, 3, 10][y % 4] - direction * h,
    'Tả Phù': ta, 'Hữu Bật': huu, 'Văn Xương': xuong, 'Văn Khúc': khuc,
    'Địa Không': 11 - h, 'Địa Kiếp': 11 + h,
    'Tam Thai': ta + day - 1, 'Bát Tọa': huu - day + 1,
    'Ân Quang': xuong + day - 2, 'Thiên Quý': khuc - day + 2,
    'Thai Phụ': 6 + h, 'Phong Cáo': 2 + h,
    'Thiên Hình': 9 + m, 'Thiên Riêu': 1 + m, 'Thiên Y': 1 + m,
    'Thiên Giải': 8 + m, 'Địa Giải': 7 + m,
    'Phượng Các': phuong, 'Giải Thần': phuong,
    'Hồng Loan': 3 - y, 'Thiên Hỷ': 9 - y,
    'Đào Hoa': [9, 6, 3, 0][y % 4], 'Thiên Mã': [2, 11, 8, 5][y % 4],
    'Hoa Cái': [4, 1, 10, 7][y % 4], 'Kiếp Sát': [5, 2, 11, 8][y % 4],
  };
  return Object.fromEntries(Object.entries(branches).map(([name, b]) => [name, wrap12(b - 2)]));
}
