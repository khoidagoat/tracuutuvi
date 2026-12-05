import { astro } from 'iztro';
import { getHeavenlyStemAndEarthlyBranchBySolarDate, lunar2solar, solar2lunar } from 'lunar-lite';
import napAmDictRaw from '@/data/tuvi/napAm.json';
import majorStarsRaw from '@/data/tuvi/majorStars.json';
import minorStarsRaw from '@/data/tuvi/minorStars.json';
import type {
  BirthInput,
  BrightnessLabel,
  FiveElement,
  MajorStarDictEntry,
  MinorStarDictEntry,
  MutagenLabel,
  NapAmDictEntry,
  PalaceView,
  StarView,
  TimeBranchOption,
  TuViChartData,
} from './tuviTypes';

const napAmDict = napAmDictRaw as Record<string, NapAmDictEntry>;
const majorStarsDict = majorStarsRaw as Record<string, MajorStarDictEntry>;
const minorStarsDict = minorStarsRaw as Record<string, MinorStarDictEntry>;

export const TIME_BRANCH_OPTIONS: TimeBranchOption[] = [
  { index: 0, branch: 'Tý sớm', label: 'Giờ Tý sớm', range: '00:00 - 01:00' },
  { index: 1, branch: 'Sửu', label: 'Giờ Sửu', range: '01:00 - 03:00' },
  { index: 2, branch: 'Dần', label: 'Giờ Dần', range: '03:00 - 05:00' },
  { index: 3, branch: 'Mão', label: 'Giờ Mão', range: '05:00 - 07:00' },
  { index: 4, branch: 'Thìn', label: 'Giờ Thìn', range: '07:00 - 09:00' },
  { index: 5, branch: 'Tỵ', label: 'Giờ Tỵ', range: '09:00 - 11:00' },
  { index: 6, branch: 'Ngọ', label: 'Giờ Ngọ', range: '11:00 - 13:00' },
  { index: 7, branch: 'Mùi', label: 'Giờ Mùi', range: '13:00 - 15:00' },
  { index: 8, branch: 'Thân', label: 'Giờ Thân', range: '15:00 - 17:00' },
  { index: 9, branch: 'Dậu', label: 'Giờ Dậu', range: '17:00 - 19:00' },
  { index: 10, branch: 'Tuất', label: 'Giờ Tuất', range: '19:00 - 21:00' },
  { index: 11, branch: 'Hợi', label: 'Giờ Hợi', range: '21:00 - 23:00' },
  { index: 12, branch: 'Tý muộn', label: 'Giờ Tý muộn', range: '23:00 - 00:00' },
];

export const SAMPLE_PRESETS: Array<{ label: string; description: string; input: BirthInput }> = [
  {
    label: 'Lá số mẫu (Nam - 15/08/1995)',
    description: 'Ất Hợi · Giờ Dần · Mộc Tam Cục',
    input: {
      fullName: 'Nguyễn Minh Khôi',
      gender: 'male',
      calendarType: 'solar',
      year: 1995,
      month: 8,
      day: 15,
      isLeapMonth: false,
      timeIndex: 2,
      viewYear: 2026,
    },
  },
  {
    label: 'Mẫu Nữ (Âm lịch 20/05/1998)',
    description: 'Mậu Dần · Giờ Tý muộn (23h-00h)',
    input: {
      fullName: 'Trần Ngọc Thảo',
      gender: 'female',
      calendarType: 'lunar',
      year: 1998,
      month: 5,
      day: 20,
      isLeapMonth: false,
      timeIndex: 12,
      viewYear: 2026,
    },
  },
  {
    label: 'Mẫu Tháng Nhuận (ÂL 10/06 nhuận 2025)',
    description: 'Ất Tỵ · Kiểm chứng tháng nhuận',
    input: {
      fullName: 'Lê Gia Bảo',
      gender: 'male',
      calendarType: 'lunar',
      year: 2025,
      month: 6,
      day: 10,
      isLeapMonth: true,
      timeIndex: 6,
      viewYear: 2026,
    },
  },
];

const BRIGHTNESS_SHORT: Record<string, string> = {
  Miếu: 'M',
  Vượng: 'V',
  Đắc: 'Đ',
  Lợi: 'L',
  Bình: 'B',
  Bất: 'Bất',
  Hãm: 'H',
};

const YANG_STEMS = new Set(['Giáp', 'Bính', 'Mậu', 'Canh', 'Nhâm']);
const YANG_BRANCHES = new Set(['Tý', 'Dần', 'Thìn', 'Ngọ', 'Thân', 'Tuất']);

const STEM_ZH_TO_VI: Record<string, string> = {
  甲: 'Giáp',
  乙: 'Ất',
  丙: 'Bính',
  丁: 'Đinh',
  戊: 'Mậu',
  己: 'Kỷ',
  庚: 'Canh',
  辛: 'Tân',
  壬: 'Nhâm',
  癸: 'Quý',
};

const BRANCH_ZH_TO_VI: Record<string, string> = {
  子: 'Tý',
  丑: 'Sửu',
  寅: 'Dần',
  卯: 'Mão',
  辰: 'Thìn',
  巳: 'Tỵ',
  午: 'Ngọ',
  未: 'Mùi',
  申: 'Thân',
  酉: 'Dậu',
  戌: 'Tuất',
  亥: 'Hợi',
};

const TUAN_TRIET_NAMES = new Set(['Tuần Không', 'Tuần Trung', 'Triệt Lộ', 'Triệt Không']);

const EXTRA_CAT_STARS = new Set([
  'Tả Phù',
  'Hữu Bật',
  'Văn Xương',
  'Văn Khúc',
  'Thiên Khôi',
  'Thiên Việt',
  'Lộc Tồn',
  'Thiên Mã',
  'Hồng Loan',
  'Thiên Hỷ',
  'Đào Hoa',
  'Ân Quang',
  'Thiên Quý',
  'Tam Thai',
  'Bát Tọa',
  'Long Trì',
  'Phụng Các',
  'Thiên Quan',
  'Thiên Phúc',
  'Giải Thần',
  'Niên Giải',
  'Thiên Tài',
  'Thiên Thọ',
  'Thiên Trù',
  'Hoa Cái',
  'Nguyệt Đức',
  'Thiên Đức',
  'Long Đức',
  'Phong Cáo',
  'Đài Phụ',
  'Bác Sỹ',
  'Thanh Long',
  'Hỷ Thần',
  'Tướng Tinh',
  'Tấu Thư',
]);

const EXTRA_HUNG_STARS = new Set([
  'Kình Dương',
  'Đà La',
  'Hỏa Tinh',
  'Linh Tinh',
  'Địa Không',
  'Địa Kiếp',
  'Thiên Hình',
  'Thiên Diêu',
  'Thiên Không',
  'Cô Thần',
  'Quả Tú',
  'Thiên Khốc',
  'Thiên Hư',
  'Tang Môn',
  'Bạch Hổ',
  'Điếu Khách',
  'Tuế Phá',
  'Kiếp Sát',
  'Phá Toái',
  'Phi Liêm',
  'Âm Sát',
  'Thiên Nguyệt',
  'Thiên Thương',
  'Thiên Sứ',
  'Đại Hao',
  'Tiểu Hao',
  'Phục Binh',
  'Quan Phủ',
  'Quán Tác',
  'Bệnh Phù',
  'Tai Sát',
  'Thiên Sát',
  'Vong Thần',
  'Hàm Trì',
  'Hối Khí',
  'Chỉ Bối',
]);

const ELEMENT_GENERATES: Record<FiveElement, FiveElement> = {
  Kim: 'Thủy',
  Thủy: 'Mộc',
  Mộc: 'Hỏa',
  Hỏa: 'Thổ',
  Thổ: 'Kim',
};

const ELEMENT_CONTROLS: Record<FiveElement, FiveElement> = {
  Kim: 'Mộc',
  Mộc: 'Thổ',
  Thổ: 'Thủy',
  Thủy: 'Hỏa',
  Hỏa: 'Kim',
};

function getCanChiOfYear(year: number): string {
  const stems = ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ'];
  const branches = ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi'];
  return `${stems[((year % 10) + 10) % 10]} ${branches[((year % 12) + 12) % 12]}`;
}

function getCucElement(fiveElementsClass: string): FiveElement {
  if (fiveElementsClass.startsWith('Thủy')) return 'Thủy';
  if (fiveElementsClass.startsWith('Mộc')) return 'Mộc';
  if (fiveElementsClass.startsWith('Kim')) return 'Kim';
  if (fiveElementsClass.startsWith('Thổ')) return 'Thổ';
  return 'Hỏa';
}

function getElementRelation(menh: FiveElement, cuc: FiveElement): string {
  if (menh === cuc) return 'Mệnh Cục Tỷ Hòa (thuận hòa, dễ phát huy)';
  if (ELEMENT_GENERATES[cuc] === menh) return 'Cục Sinh Mệnh (hoàn cảnh nâng đỡ bản thân)';
  if (ELEMENT_GENERATES[menh] === cuc) return 'Mệnh Sinh Cục (chủ động cống hiến, dễ hao tâm)';
  if (ELEMENT_CONTROLS[menh] === cuc) return 'Mệnh Khắc Cục (tự lực vươn lên, chế ngự hoàn cảnh)';
  if (ELEMENT_CONTROLS[cuc] === menh) return 'Cục Khắc Mệnh (nhiều thử thách rèn giũa ý chí)';
  return 'Bình hòa';
}

function resolveStarElement(name: string, type: 'major' | 'minor' | 'adjective'): FiveElement {
  if (type === 'major' && majorStarsDict[name]) {
    return majorStarsDict[name].element;
  }
  if (minorStarsDict[name]) {
    return minorStarsDict[name].element;
  }
  if (name.includes('Hỏa') || name.includes('Mã') || name.includes('Không') || name.includes('Hình')) return 'Hỏa';
  if (name.includes('Thủy') || name.includes('Khúc') || name.includes('Hỷ') || name.includes('Loan')) return 'Thủy';
  if (name.includes('Mộc') || name.includes('Tang') || name.includes('Giải')) return 'Mộc';
  if (name.includes('Kim') || name.includes('Khốc') || name.includes('Bạch') || name.includes('Xương')) return 'Kim';
  return 'Thổ';
}

function resolvePolarity(name: string, rawType: string): 'cat' | 'hung' | 'neutral' {
  if (minorStarsDict[name]) {
    return minorStarsDict[name].polarity;
  }
  if (rawType === 'soft' || rawType === 'lucun' || rawType === 'tianma' || rawType === 'helper' || rawType === 'flower') {
    return name === 'Thiên Diêu' || name === 'Hàm Trì' ? 'hung' : 'cat';
  }
  if (rawType === 'tough') return 'hung';
  if (EXTRA_CAT_STARS.has(name)) return 'cat';
  if (EXTRA_HUNG_STARS.has(name)) return 'hung';
  return 'neutral';
}

export function previewDateConversion(input: Pick<BirthInput, 'calendarType' | 'year' | 'month' | 'day' | 'isLeapMonth'>): {
  valid: boolean;
  solarText: string;
  lunarText: string;
  yearCanChi: string;
  leapNote?: string;
} {
  try {
    const dateStr = `${input.year}-${input.month}-${input.day}`;
    if (input.calendarType === 'solar') {
      const lunar = solar2lunar(dateStr);
      const gz = getHeavenlyStemAndEarthlyBranchBySolarDate(dateStr, 0);
      const stem = STEM_ZH_TO_VI[gz.yearly[0]] ?? gz.yearly[0];
      const branch = BRANCH_ZH_TO_VI[gz.yearly[1]] ?? gz.yearly[1];
      return {
        valid: true,
        solarText: `${String(input.day).padStart(2, '0')}/${String(input.month).padStart(2, '0')}/${input.year}`,
        lunarText: `${String(lunar.lunarDay).padStart(2, '0')}/${String(lunar.lunarMonth).padStart(2, '0')}${lunar.isLeap ? ' (Nhuận)' : ''}/${lunar.lunarYear}`,
        yearCanChi: `${stem} ${branch}`,
      };
    }

    const solar = lunar2solar(dateStr, input.isLeapMonth);
    const solarCheck = solar2lunar(`${solar.solarYear}-${solar.solarMonth}-${solar.solarDay}`);
    const gz = getHeavenlyStemAndEarthlyBranchBySolarDate(
      `${solar.solarYear}-${solar.solarMonth}-${solar.solarDay}`,
      0
    );
    const stem = STEM_ZH_TO_VI[gz.yearly[0]] ?? gz.yearly[0];
    const branch = BRANCH_ZH_TO_VI[gz.yearly[1]] ?? gz.yearly[1];
    const leapMismatch = input.isLeapMonth && !solarCheck.isLeap;

    return {
      valid: true,
      solarText: `${String(solar.solarDay).padStart(2, '0')}/${String(solar.solarMonth).padStart(2, '0')}/${solar.solarYear}`,
      lunarText: `${String(solarCheck.lunarDay).padStart(2, '0')}/${String(solarCheck.lunarMonth).padStart(2, '0')}${solarCheck.isLeap ? ' (Nhuận)' : ''}/${solarCheck.lunarYear}`,
      yearCanChi: `${stem} ${branch}`,
      leapNote: leapMismatch ? `Năm ${input.year} không có tháng ${input.month} nhuận; đã tự quy đổi sang tháng thường.` : undefined,
    };
  } catch {
    return {
      valid: false,
      solarText: 'Ngày không hợp lệ',
      lunarText: 'Vui lòng kiểm tra lại ngày/tháng',
      yearCanChi: '—',
    };
  }
}

export function getSurroundedIndices(palaceIndex: number): {
  target: number;
  opposite: number;
  triadA: number;
  triadB: number;
  all: number[];
} {
  const target = ((palaceIndex % 12) + 12) % 12;
  const opposite = (target + 6) % 12;
  const triadA = (target + 4) % 12;
  const triadB = (target + 8) % 12;
  return {
    target,
    opposite,
    triadA,
    triadB,
    all: [target, opposite, triadA, triadB],
  };
}

export function generateTuViChart(input: BirthInput): TuViChartData {
  const dateStr = `${input.year}-${input.month}-${input.day}`;

  const chart =
    input.calendarType === 'solar'
      ? astro.bySolar(dateStr, input.timeIndex, input.gender, true, 'vi-VN')
      : astro.byLunar(dateStr, input.timeIndex, input.gender, input.isLeapMonth, true, 'vi-VN');

  // Resolve target solar date in viewYear (15/6 Lunar of viewYear ensures strictly inside that lunar year)
  const targetSolarObj = lunar2solar(`${input.viewYear}-6-15`, false);
  const targetSolarStr = `${targetSolarObj.solarYear}-${targetSolarObj.solarMonth}-${targetSolarObj.solarDay}`;
  const horoscope = chart.horoscope(targetSolarStr, input.timeIndex);

  const yearlyZh = chart.rawDates.chineseDate.yearly;
  const yearlyCan = STEM_ZH_TO_VI[yearlyZh[0]] ?? yearlyZh[0];
  const yearlyChi = BRANCH_ZH_TO_VI[yearlyZh[1]] ?? yearlyZh[1];
  const yearlyCanChi = `${yearlyCan} ${yearlyChi}`;

  const napAmEntry = napAmDict[yearlyCanChi] ?? {
    napAm: 'Chưa xác định',
    element: 'Thổ' as FiveElement,
    meaning: '',
  };

  const isYangYear = YANG_STEMS.has(yearlyCan);
  const isMale = input.gender === 'male';
  const isHarmoniousYinYang = (isYangYear && isMale) || (!isYangYear && !isMale);

  const soulPalace = chart.palaces.find((p) => p.name === 'Mệnh') ?? chart.palaces[0];
  const bodyPalace = chart.palaces.find((p) => p.isBodyPalace) ?? soulPalace;
  const isSoulYangBranch = YANG_BRANCHES.has(soulPalace.earthlyBranch);

  const yinYangHarmony = isHarmoniousYinYang ? 'Âm Dương Thuận Lý' : 'Âm Dương Nghịch Lý';
  const yinYangNote = `${isYangYear ? 'Dương' : 'Âm'} ${isMale ? 'Nam' : 'Nữ'} · Mệnh tại cung ${
    isSoulYangBranch ? 'Dương' : 'Âm'
  } (${soulPalace.earthlyBranch})`;

  const cucElement = getCucElement(chart.fiveElementsClass);
  const elementRelation = getElementRelation(napAmEntry.element, cucElement);

  const [sYear, sMonth, sDay] = chart.solarDate.split('-').map((n) => n.padStart(2, '0'));
  const solarDateText = `${sDay}/${sMonth}/${sYear}`;
  const rawLunar = chart.rawDates.lunarDate;

  const palaces: PalaceView[] = chart.palaces.map((p) => {
    const majorStars: StarView[] = p.majorStars.map((s) => {
      const brightness = (s.brightness || '') as BrightnessLabel;
      return {
        name: s.name,
        type: 'major',
        rawType: s.type,
        element: resolveStarElement(s.name, 'major'),
        brightness,
        brightnessShort: BRIGHTNESS_SHORT[brightness] ?? '',
        mutagen: (s.mutagen || '') as MutagenLabel,
        polarity: 'cat',
      };
    });

    const leftStars: StarView[] = [];
    const rightStars: StarView[] = [];
    const tuanTrietBadges: string[] = [];

    const allAux = [...p.minorStars, ...p.adjectiveStars];
    for (const s of allAux) {
      if (TUAN_TRIET_NAMES.has(s.name)) {
        const shortLabel = s.name.startsWith('Tuần') ? 'Tuần' : 'Triệt';
        if (!tuanTrietBadges.includes(shortLabel)) {
          tuanTrietBadges.push(shortLabel);
        }
        continue;
      }

      const polarity = resolvePolarity(s.name, s.type);
      const brightness = (s.brightness || '') as BrightnessLabel;
      const starView: StarView = {
        name: s.name,
        type: s.type === 'adjective' || s.type === 'flower' || s.type === 'helper' ? 'adjective' : 'minor',
        rawType: s.type,
        element: resolveStarElement(s.name, 'minor'),
        brightness,
        brightnessShort: BRIGHTNESS_SHORT[brightness] ?? '',
        mutagen: (s.mutagen || '') as MutagenLabel,
        polarity,
      };

      if (polarity === 'hung') {
        rightStars.push(starView);
      } else {
        leftStars.push(starView);
      }
    }

    // Sort minor stars before adjective stars for visual clarity
    const rankStar = (s: StarView) => (s.type === 'minor' ? 0 : 1);
    leftStars.sort((a, b) => rankStar(a) - rankStar(b));
    rightStars.sort((a, b) => rankStar(a) - rankStar(b));

    const yearlyStars = (horoscope.yearly.stars?.[p.index] ?? []).map((st) => st.name);

    return {
      index: p.index,
      name: p.name,
      heavenlyStem: p.heavenlyStem,
      earthlyBranch: p.earthlyBranch,
      canChi: `${p.heavenlyStem} ${p.earthlyBranch}`,
      isBodyPalace: p.isBodyPalace,
      isSoulPalace: p.name === 'Mệnh',
      isOriginalPalace: p.isOriginalPalace,
      majorStars,
      leftStars,
      rightStars,
      tuanTrietBadges,
      changsheng12: p.changsheng12,
      boshi12: p.boshi12,
      suiqian12: p.suiqian12,
      jiangqian12: p.jiangqian12,
      decadalRange: p.decadal.range,
      decadalStart: p.decadal.range[0],
      ages: p.ages,
      isCurrentDecadal: horoscope.decadal.index === p.index,
      isYearlyPalace: horoscope.yearly.index === p.index,
      isAgePalace: horoscope.age.index === p.index,
      yearlyStars,
    };
  });

  const activeDecadalPalace = palaces.find((p) => p.isCurrentDecadal) ?? palaces[soulPalace.index];
  const mutagenLabels: MutagenLabel[] = ['Lộc', 'Quyền', 'Khoa', 'Kỵ'];
  const yearlyMutagen = (horoscope.yearly.mutagen ?? []).map((star, idx) => ({
    star,
    mutagen: mutagenLabels[idx] ?? '',
  }));

  return {
    thienBan: {
      fullName: input.fullName.trim() || 'Đương số ẩn danh',
      genderText: chart.gender,
      solarDateText,
      lunarDateText: chart.lunarDate,
      lunarYear: rawLunar.lunarYear,
      lunarMonth: rawLunar.lunarMonth,
      lunarDay: rawLunar.lunarDay,
      isLeapMonth: rawLunar.isLeap,
      chineseDateText: chart.chineseDate,
      yearlyCanChi,
      timeLabel: chart.time,
      timeRange: chart.timeRange,
      zodiac: chart.zodiac,
      sign: chart.sign,
      napAm: napAmEntry.napAm,
      napAmElement: napAmEntry.element,
      napAmMeaning: napAmEntry.meaning,
      fiveElementsClass: chart.fiveElementsClass,
      cucElement,
      elementRelation,
      yinYangHarmony,
      yinYangNote,
      soulStar: chart.soul,
      bodyStar: chart.body,
      soulBranch: chart.earthlyBranchOfSoulPalace,
      bodyBranch: chart.earthlyBranchOfBodyPalace,
      bodyPalaceName: bodyPalace.name,
      viewYear: input.viewYear,
      viewYearCanChi: getCanChiOfYear(input.viewYear),
      nominalAge: horoscope.age.nominalAge,
      currentDecadalRange: activeDecadalPalace.decadalRange,
      currentDecadalPalace: activeDecadalPalace.name,
      yearlyMutagen,
    },
    palaces,
    soulPalaceIndex: soulPalace.index,
    bodyPalaceIndex: bodyPalace.index,
  };
}
