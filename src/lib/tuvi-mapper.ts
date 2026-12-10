import mappingRaw from '@/data/tuvi/iztro-vn-mapping.json';
import type { FiveElement } from './tuviTypes';

export type DacHamCode = 'M' | 'V' | 'Đ' | 'B' | 'H';

export interface DacHamMeta {
  label: string;
  short: DacHamCode;
  heSo: number;
}

export interface NguHanhColor {
  hexDark: string;
  hexLight: string;
  tailwind: string;
}

export interface RawMappingStar {
  id?: string;
  tenVN: string;
  iztroAliases: string[];
  nguHanh: FiveElement;
  amDuong?: string;
  loaiSao?: string;
  nhomSao?: string;
  diemCoBan?: number;
  diemCatHung?: number;
  dacHam?: Record<string, DacHamCode>;
  tuKhoa?: string[];
  tomTatMieuVuong?: string;
  tomTatHamDia?: string;
}

export interface MappedStarInfo {
  tenVN: string;
  nguHanh: FiveElement;
  hexDark: string;
  hexLight: string;
  tailwindColor: string;
  loaiSao: string;
  nhomSao?: string;
  diemCoBan: number;
  diemCatHung: number;
  dacHamCode: DacHamCode | '';
  dacHamLabel: string;
  heSo: number;
  tuKhoa: string[];
  tomTatMieuVuong?: string;
  tomTatHamDia?: string;
  isCat: boolean;
  isHung: boolean;
  isTuanTriet: boolean;
}

interface MappingSchema {
  meta: {
    kyHieuDacHam: Record<DacHamCode, DacHamMeta>;
    nguHanhColors: Record<FiveElement, NguHanhColor>;
  };
  chinhTinh: RawMappingStar[];
  phuTinhQuanTrong: RawMappingStar[];
  tuHoa: RawMappingStar[];
  phuTinhMoRong: RawMappingStar[];
  vongThaiTue: RawMappingStar[];
  vongTrangSinh: RawMappingStar[];
  vongBacSy: RawMappingStar[];
}

const mapping = mappingRaw as unknown as MappingSchema;

export const KY_HIEU_DAC_HAM = mapping.meta.kyHieuDacHam;
export const NGU_HANH_COLORS = mapping.meta.nguHanhColors;

const ALL_STARS: RawMappingStar[] = [
  ...mapping.chinhTinh,
  ...mapping.phuTinhQuanTrong,
  ...mapping.tuHoa,
  ...mapping.phuTinhMoRong,
  ...mapping.vongThaiTue,
  ...mapping.vongTrangSinh,
  ...mapping.vongBacSy,
];

const ALIAS_INDEX = new Map<string, RawMappingStar>();
// Keep canonical Vietnamese names authoritative, even when aliases collide across cycles.
for (const star of ALL_STARS) {
  for (const alias of star.iztroAliases ?? []) {
    if (!ALIAS_INDEX.has(alias.trim().toLowerCase())) {
      ALIAS_INDEX.set(alias.trim().toLowerCase(), star);
    }
  }
}
for (const star of ALL_STARS) {
  ALIAS_INDEX.set(star.tenVN.trim().toLowerCase(), star);
}

const FALLBACK_BRIGHTNESS_TO_CODE: Record<string, DacHamCode> = {
  Miếu: 'M',
  Vượng: 'V',
  Đắc: 'Đ',
  Lợi: 'Đ',
  Bình: 'B',
  Bất: 'B',
  Hãm: 'H',
};

// Removed from both natal and annual input. Hoa Cái and Kiếp Sát are retained
// only through their independent natal positions, outside the jiangqian12 cycle.
const NON_VIETNAMESE_STARS = new Set([
  'Tướng Tinh', 'Phan Án', 'Tuế Dịch', 'Tức Thần', 'Tai Sát', 'Thiên Sát',
  'Chỉ Bối', 'Hàm Trì', 'Nguyệt Sát', 'Vong Thần', 'Thiên Vu', 'Âm Sát', 'Niên Giải',
]);

export function isVietnameseStar(rawName: string): boolean {
  const name = rawName.replace(/^(?:L\.\s*|Lưu\s+)/, '').trim().toLowerCase();
  const canonicalName = ALIAS_INDEX.get(name)?.tenVN ?? name;
  return !NON_VIETNAMESE_STARS.has(canonicalName);
}

const TUAN_TRIET_IDS = new Set(['tuan', 'triet', 'tuan_khong', 'triet_lo']);

/**
 * Look up a star from `iztro-vn-mapping.json` by any iztro alias or Vietnamese name,
 * and resolve its Ngũ hành color and Miếu/Vượng/Đắc/Bình/Hãm status at the given earthly branch.
 */
export function mapIztroStar(
  rawName: string,
  earthlyBranch: string,
  iztroBrightness?: string,
  fallbackRawType?: string
): MappedStarInfo {
  const key = rawName.trim().toLowerCase();
  const entry = ALIAS_INDEX.get(key);

  if (!entry) {
    const fallbackEl: FiveElement = 'Thổ';
    const colors = NGU_HANH_COLORS[fallbackEl];
    const isHung = fallbackRawType === 'tough';
    const code = (iztroBrightness && FALLBACK_BRIGHTNESS_TO_CODE[iztroBrightness]) || '';
    const dacMeta = code ? KY_HIEU_DAC_HAM[code] : undefined;

    return {
      tenVN: rawName,
      nguHanh: fallbackEl,
      hexDark: colors.hexDark,
      hexLight: colors.hexLight,
      tailwindColor: colors.tailwind,
      loaiSao: isHung ? 'sat_tinh' : 'trung_tinh',
      diemCoBan: 0,
      diemCatHung: isHung ? -1 : 0,
      dacHamCode: code,
      dacHamLabel: dacMeta?.label ?? '',
      heSo: dacMeta?.heSo ?? 1,
      tuKhoa: [],
      isCat: false,
      isHung,
      isTuanTriet: false,
    };
  }

  const colors = NGU_HANH_COLORS[entry.nguHanh] ?? NGU_HANH_COLORS.Thổ;
  let dacHamCode: DacHamCode | '' = '';
  if (entry.dacHam && entry.dacHam[earthlyBranch]) {
    dacHamCode = entry.dacHam[earthlyBranch];
  } else if (iztroBrightness && FALLBACK_BRIGHTNESS_TO_CODE[iztroBrightness]) {
    dacHamCode = FALLBACK_BRIGHTNESS_TO_CODE[iztroBrightness];
  }

  const dacMeta = dacHamCode ? KY_HIEU_DAC_HAM[dacHamCode] : undefined;
  const isTuanTriet =
    (entry.id ? TUAN_TRIET_IDS.has(entry.id) : false) ||
    entry.tenVN === 'Tuần Không' ||
    entry.tenVN === 'Triệt Lộ';

  const catHungScore = entry.diemCatHung ?? 0;
  const isHung = entry.loaiSao === 'sat_tinh' || catHungScore < 0;
  const isCat = entry.loaiSao === 'cat_tinh' || catHungScore > 0;

  return {
    tenVN: entry.tenVN,
    nguHanh: entry.nguHanh,
    hexDark: colors.hexDark,
    hexLight: colors.hexLight,
    tailwindColor: colors.tailwind,
    loaiSao: entry.loaiSao ?? (isHung ? 'sat_tinh' : 'cat_tinh'),
    nhomSao: entry.nhomSao,
    diemCoBan: entry.diemCoBan ?? 0,
    diemCatHung: catHungScore,
    dacHamCode,
    dacHamLabel: dacMeta?.label ?? '',
    heSo: dacMeta?.heSo ?? 1,
    tuKhoa: entry.tuKhoa ?? [],
    tomTatMieuVuong: entry.tomTatMieuVuong,
    tomTatHamDia: entry.tomTatHamDia,
    isCat,
    isHung,
    isTuanTriet,
  };
}

export function mapMutagenInfo(mutagenLabel: string): MappedStarInfo | null {
  if (!mutagenLabel) return null;
  const normalized = mutagenLabel.startsWith('Hóa ') ? mutagenLabel : `Hóa ${mutagenLabel}`;
  const entry = ALIAS_INDEX.get(normalized.toLowerCase()) ?? ALIAS_INDEX.get(mutagenLabel.toLowerCase());
  if (!entry) return null;
  const colors = NGU_HANH_COLORS[entry.nguHanh] ?? NGU_HANH_COLORS.Mộc;
  return {
    tenVN: entry.tenVN,
    nguHanh: entry.nguHanh,
    hexDark: colors.hexDark,
    hexLight: colors.hexLight,
    tailwindColor: colors.tailwind,
    loaiSao: entry.loaiSao ?? 'hoa_tinh',
    nhomSao: entry.nhomSao,
    diemCoBan: 0,
    diemCatHung: entry.diemCatHung ?? 0,
    dacHamCode: '',
    dacHamLabel: '',
    heSo: 1,
    tuKhoa: entry.tuKhoa ?? [],
    tomTatMieuVuong: entry.tomTatMieuVuong,
    tomTatHamDia: entry.tomTatHamDia,
    isCat: (entry.diemCatHung ?? 0) > 0,
    isHung: (entry.diemCatHung ?? 0) < 0,
    isTuanTriet: false,
  };
}

export function getDacHamCoefficient(code: string): number {
  if (code in KY_HIEU_DAC_HAM) {
    return KY_HIEU_DAC_HAM[code as DacHamCode].heSo;
  }
  return 1;
}

export function getNguHanhColor(element: FiveElement): NguHanhColor {
  return NGU_HANH_COLORS[element] ?? NGU_HANH_COLORS.Thổ;
}
