export type ChartTheme = 'dark' | 'light';
export type CalendarType = 'solar' | 'lunar';
export type GenderCode = 'male' | 'female';
export type FiveElement = 'Kim' | 'Mộc' | 'Thủy' | 'Hỏa' | 'Thổ';
export type BrightnessLabel = 'Miếu' | 'Vượng' | 'Đắc' | 'Lợi' | 'Bình' | 'Bất' | 'Hãm' | '';
export type MutagenLabel = 'Lộc' | 'Quyền' | 'Khoa' | 'Kỵ' | '';

export interface BirthInput {
  fullName: string;
  gender: GenderCode;
  calendarType: CalendarType;
  year: number;
  month: number;
  day: number;
  isLeapMonth: boolean;
  timeIndex: number; // 0..12
  viewYear: number; // default 2026
}

export interface TimeBranchOption {
  index: number;
  branch: string;
  label: string;
  range: string;
}

export interface StarView {
  name: string;
  type: 'major' | 'minor' | 'adjective';
  rawType: string;
  element: FiveElement;
  hexDark: string;
  tailwindColor: string;
  brightness: BrightnessLabel;
  brightnessShort: string;
  dacHamLabel: string;
  heSo: number;
  diemCoBan: number;
  diemCatHung: number;
  tuKhoa: string[];
  tomTatMieuVuong?: string;
  tomTatHamDia?: string;
  mutagen: MutagenLabel;
  polarity: 'cat' | 'hung' | 'neutral';
  isTuanTriet?: boolean;
  isYearly?: boolean;
  mutagenSource?: string;
}

export interface PalaceView {
  index: number; // 0 (Dần) .. 11 (Sửu)
  name: string;
  heavenlyStem: string;
  earthlyBranch: string;
  canChi: string;
  isBodyPalace: boolean;
  isSoulPalace: boolean;
  isOriginalPalace: boolean;
  majorStars: StarView[];
  leftStars: StarView[]; // Cát tinh / Thiện tinh bên trái
  rightStars: StarView[]; // Hung / Sát / Bại tinh bên phải
  tuanTrietBadges: string[]; // Tuần / Triệt
  changsheng12: string;
  boshi12: string;
  suiqian12: string;
  jiangqian12: string;
  decadalRange: [number, number];
  decadalStart: number;
  ages: number[];
  minorFortuneBranch: string;
  monthlyFortune: number;
  isCurrentDecadal: boolean;
  isYearlyPalace: boolean; // Lưu Niên (Thái Tuế năm xem)
  isAgePalace: boolean; // Tiểu Hạn năm xem
  yearlyStars: string[];
}

export interface BoneWeight {
  yearChi: number;
  monthChi: number;
  dayChi: number;
  hourChi: number;
  totalChi: number;
  label: string;
}

export interface ThienBanSummary {
  boneWeight: BoneWeight;
  fullName: string;
  genderText: string;
  solarDateText: string;
  lunarDateText: string;
  lunarYear: number;
  lunarMonth: number;
  lunarDay: number;
  isLeapMonth: boolean;
  chineseDateText: string;
  fourPillars: { year: string; month: string; day: string; hour: string };
  decadalDirection: 1 | -1;
  yearlyCanChi: string;
  timeLabel: string;
  timeRange: string;
  zodiac: string;
  sign: string;
  napAm: string;
  napAmElement: FiveElement;
  napAmMeaning: string;
  fiveElementsClass: string;
  cucElement: FiveElement;
  elementRelation: string; // Cục sinh Mệnh, Mệnh sinh Cục, Tỷ hòa...
  yinYangHarmony: string; // Âm Dương Thuận Lý / Nghịch Lý
  yinYangNote: string;
  soulStar: string;
  bodyStar: string;
  soulBranch: string;
  bodyBranch: string;
  bodyPalaceName: string;
  originalPalaceName: string;
  viewYear: number;
  viewYearCanChi: string;
  nominalAge: number;
  currentDecadalRange: [number, number];
  currentDecadalPalace: string;
  yearlyMutagen: { star: string; mutagen: MutagenLabel }[];
}

export interface TuViChartData {
  birthInput: BirthInput;
  thienBan: ThienBanSummary;
  palaces: PalaceView[];
  soulPalaceIndex: number;
  bodyPalaceIndex: number;
}

export interface MajorStarDictEntry {
  name: string;
  hanViet: string;
  element: FiveElement;
  yinYang: string;
  group: string;
  huaQi: string;
  summary: string;
  personality: string;
  brightnessMeanings: Record<string, string>;
  advice: string;
}

export interface MinorStarDictEntry {
  name: string;
  category: string;
  polarity: 'cat' | 'hung' | 'neutral';
  element: FiveElement;
  meaning: string;
}

export interface PalaceDictEntry {
  name: string;
  shortName: string;
  role: string;
  focus: string;
  triad: string;
}

export interface NapAmDictEntry {
  napAm: string;
  element: FiveElement;
  meaning: string;
}

export type PalaceScoreLevel = 'Rất cát lợi' | 'Khá thuận lợi' | 'Trung bình (Có thuận có thử thách)' | 'Nhiều thử thách cần lưu ý';
export interface CurrentLifeContext {
  title: string; age: number; year: number; text: string;
  decadalRange: [number, number] | null; decadalPalace: string | null;
}

export interface LifeAspectScore {
  key: 'career' | 'wealth' | 'love' | 'health' | 'network';
  label: string;
  score: number;
  level: PalaceScoreLevel;
  summary: string;
  relatedPalaces: string[];
}

export interface StructuredNarrative {
  strengths: string[];
  challenges: string[];
  advice: string[];
}

export interface PatternMatch {
  id?: string;
  name: string;
  nhom?: 'cat_cach' | 'hung_cach' | 'dac_biet';
  description: string;
  conditionNote?: string;
}

export interface OverviewReport {
  currentContext?: CurrentLifeContext;
  patternNames: PatternMatch[];
  corePersonality: string;
  elementAndHarmony: string;
  bodyPalaceAnalysis: string;
  narrative: StructuredNarrative;
}

export interface FortuneReport {
  viewYear: number;
  viewYearCanChi: string;
  nominalAge: number;
  currentDecadalPalaceName: string;
  currentDecadalRange: [number, number];
  decadalAnalysis: string;
  yearlyAnalysis: string;
  mutagenImpacts: Array<{
    star: string;
    mutagen: MutagenLabel;
    palaceName: string;
    effect: string;
  }>;
  guidance: {
    work: string;
    finance: string;
    health: string;
  };
  narrative: StructuredNarrative;
  decadalTimeline: Array<{
    range: [number, number];
    palaceName: string;
    canChi: string;
    majorStarsText: string;
    isCurrent: boolean;
  }>;
}

