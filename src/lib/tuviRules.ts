import boneWeights from '@/data/tuvi/can-luong.json';
import type { BoneWeight, GenderCode } from './tuviTypes';

// Public branch indices start at Tý. iztro palace indices start at Dần.
export const BRANCHES = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
export const STEMS = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
export const wrap12 = (value: number) => ((value % 12) + 12) % 12;
export const palaceIndexOfBranch = (branch: string) => wrap12(BRANCHES.indexOf(branch) - 2);

export function getVoidBranches(stem: string, branch: string) {
  const stemIndex = STEMS.indexOf(stem);
  const branchIndex = BRANCHES.indexOf(branch);
  if (stemIndex < 0 || branchIndex < 0 || (stemIndex - branchIndex) % 2 !== 0) {
    throw new Error('Can Chi năm sinh không hợp lệ.');
  }
  const giapBranch = wrap12(branchIndex - stemIndex);
  const trietStart = [8, 6, 4, 2, 0][stemIndex % 5];
  return {
    tuan: [BRANCHES[wrap12(giapBranch + 10)], BRANCHES[wrap12(giapBranch + 11)]],
    triet: [BRANCHES[trietStart], BRANCHES[trietStart + 1]],
  };
}

export function getDecadalDirection(stem: string, gender: GenderCode): 1 | -1 {
  return (STEMS.indexOf(stem) % 2 === 0) === (gender === 'male') ? 1 : -1;
}

export function getMinorFortune(birthBranch: string, gender: GenderCode, age: number, lunarMonth: number, timeIndex: number) {
  const birthIndex = BRANCHES.indexOf(birthBranch);
  // Thân–Tý–Thìn start at Tuất, Dần–Ngọ–Tuất at Thìn,
  // Hợi–Mão–Mùi at Sửu, Tỵ–Dậu–Sửu at Mùi. The starting palace is age 1.
  const start = [10, 7, 4, 1][birthIndex % 4];
  const direction = gender === 'male' ? 1 : -1;
  const yearlyBranch = wrap12(start + direction * (age - 1));
  // Monthly fortune: from Tiểu Hạn count backwards to birth month, then forwards to birth hour.
  const firstMonthBranch = wrap12(yearlyBranch - (lunarMonth - 1) + timeIndex % 12);
  return {
    palaceIndex: wrap12(yearlyBranch - 2),
    branchAtPalace: (index: number) => BRANCHES[wrap12(birthIndex + direction * (index + 2 - start))],
    monthAtPalace: (index: number) => wrap12(index + 2 - firstMonthBranch) + 1,
    agesAtPalace: (index: number) => {
      const firstAge = wrap12(direction * (index + 2 - start)) + 1;
      return Array.from({ length: 10 }, (_, cycle) => firstAge + cycle * 12);
    },
  };
}

// Rows/columns are zero based. Each earthly branch occupies exactly one cell.
export const PALACE_GRID = [
  { index: 3, row: 0, col: 0 }, { index: 4, row: 0, col: 1 },
  { index: 5, row: 0, col: 2 }, { index: 6, row: 0, col: 3 },
  { index: 2, row: 1, col: 0 }, { index: 7, row: 1, col: 3 },
  { index: 1, row: 2, col: 0 }, { index: 8, row: 2, col: 3 },
  { index: 0, row: 3, col: 0 }, { index: 11, row: 3, col: 1 },
  { index: 10, row: 3, col: 2 }, { index: 9, row: 3, col: 3 },
];

const SOUL_MASTERS = [
  'Tham Lang', 'Cự Môn', 'Lộc Tồn', 'Văn Khúc', 'Liêm Trinh', 'Vũ Khúc',
  'Phá Quân', 'Cự Môn', 'Liêm Trinh', 'Văn Khúc', 'Lộc Tồn', 'Vũ Khúc',
];
const LUU_HA_BRANCHES = ['Dậu', 'Tuất', 'Mùi', 'Thân', 'Tỵ', 'Ngọ', 'Thìn', 'Mão', 'Hợi', 'Dần'];

export function getVietnameseSoulMaster(soulBranch: string): string {
  const master = SOUL_MASTERS[BRANCHES.indexOf(soulBranch)];
  if (!master) throw new Error('Địa Chi cung Mệnh không hợp lệ.');
  return master;
}

export function getLuuHaIndex(birthStem: string): number {
  const branch = LUU_HA_BRANCHES[STEMS.indexOf(birthStem)];
  if (!branch) throw new Error('Can năm sinh không hợp lệ.');
  return palaceIndexOfBranch(branch);
}

export function getDauQuanIndex(birthBranch: string, lunarMonth: number, timeIndex: number): number {
  // Thái Tuế is month one. Count months backwards, then hours forwards from Tý.
  return wrap12(palaceIndexOfBranch(birthBranch) - (lunarMonth - 1) + timeIndex % 12);
}

export function getVoidBadgeAnchor(indices: number[]): { x: number; y: number } | null {
  const cells = PALACE_GRID.filter(cell => indices.includes(cell.index));
  if (cells.length !== 2) return null;
  const [first, second] = cells;
  const x = ((first.col + second.col) / 2 + 0.5) * 25;
  // On top/bottom rows, the vertical separator ends at the Thiên Bàn border.
  const y = first.row === second.row
    ? (first.row === 0 ? 25 : 75)
    : ((first.row + second.row) / 2 + 0.5) * 25;
  return { x, y };
}

export function calculateBoneWeight(lunarYear: number, lunarMonth: number, lunarDay: number, timeIndex: number): BoneWeight {
  if (!Number.isInteger(lunarYear) || !Number.isInteger(lunarMonth) || !Number.isInteger(lunarDay) ||
      !Number.isInteger(timeIndex) || lunarMonth < 1 || lunarMonth > 12 ||
      lunarDay < 1 || lunarDay > 30 || timeIndex < 0 || timeIndex > 12) {
    throw new Error('Ngày, tháng âm lịch hoặc giờ tính cân lượng không hợp lệ.');
  }
  const cycleIndex = ((lunarYear - 1984) % 60 + 60) % 60;
  const yearChi = boneWeights.yearChi[cycleIndex];
  const monthChi = boneWeights.monthChi[lunarMonth - 1];
  const dayChi = boneWeights.dayChi[lunarDay - 1];
  const hourChi = boneWeights.hourChi[timeIndex % 12];
  const totalChi = yearChi + monthChi + dayChi + hourChi;
  return {
    yearChi, monthChi, dayChi, hourChi, totalChi,
    label: `${Math.floor(totalChi / 10)} lượng ${totalChi % 10} chỉ`,
  };
}
