import { effectiveLunarMonth, natalStarPositions, NATAL_MUTAGENS, BAC_SI, THAI_TUE, TRANG_SINH } from './tuvi-natal-rules';
import { astro } from 'iztro';
import { getHeavenlyStemAndEarthlyBranchBySolarDate, lunar2solar, solar2lunar } from 'lunar-lite';
import napAmDictRaw from '@/data/tuvi/napAm.json';
import { isVietnameseStar, mapIztroStar } from './tuvi-mapper';
import { BRANCHES, STEMS, getVoidBranches, getVietnameseSoulMaster, getLuuHaIndex, getDauQuanIndex, calculateBoneWeight, getDecadalDirection, getMinorFortune, palaceIndexOfBranch, wrap12 } from './tuviRules';
import type {
  BirthInput,
  BrightnessLabel,
  FiveElement,
  MutagenLabel,
  NapAmDictEntry,
  PalaceView,
  StarView,
  TimeBranchOption,
  TuViChartData,
} from './tuviTypes';

const napAmDict = napAmDictRaw as Record<string, NapAmDictEntry>;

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

const CODE_TO_BRIGHTNESS: Record<string, BrightnessLabel> = {
  M: 'Miếu',
  V: 'Vượng',
  Đ: 'Đắc',
  B: 'Bình',
  H: 'Hãm',
};

const ANNUAL_STAR_NAMES: Record<string, string> = {
  'Lưu Khôi': 'Thiên Khôi', 'Lưu Việt': 'Thiên Việt',
  'Lưu Xương': 'Văn Xương', 'Lưu Khúc': 'Văn Khúc',
  'Lưu Loan': 'Hồng Loan', 'Lưu Hỷ': 'Thiên Hỷ', 'Lưu Lộc': 'Lộc Tồn',
  'Lưu Dương': 'Kình Dương', 'Lưu Đà': 'Đà La', 'Lưu Mã': 'Thiên Mã',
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

export function getElementRelation(menh: FiveElement, cuc: FiveElement): string {
  if (menh === cuc) return 'Mệnh Cục Tỷ Hòa (thuận hòa, dễ phát huy)';
  if (ELEMENT_GENERATES[cuc] === menh) return 'Cục Sinh Mệnh (hoàn cảnh nâng đỡ bản thân)';
  if (ELEMENT_GENERATES[menh] === cuc) return 'Mệnh Sinh Cục (chủ động cống hiến, dễ hao tâm)';
  if (ELEMENT_CONTROLS[menh] === cuc) return 'Mệnh Khắc Cục (tự lực vươn lên, chế ngự hoàn cảnh)';
  if (ELEMENT_CONTROLS[cuc] === menh) return 'Cục Khắc Mệnh (nhiều thử thách rèn giũa ý chí)';
  return 'Bình hòa';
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

  const chart = astro.withOptions({
    type: input.calendarType,
    dateStr,
    timeIndex: input.timeIndex,
    gender: input.gender,
    isLeapMonth: input.isLeapMonth,
    fixLeap: true,
    language: 'vi-VN',
    config: { yearDivide: 'normal', horoscopeDivide: 'normal', ageDivide: 'normal', dayDivide: 'forward' },
  });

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

  const soulPalace = chart.palaces.find((p) => p.name === 'Mệnh') ?? chart.palaces[0];
  const originalPalace = chart.palaces.find(palace => palace.heavenlyStem === yearlyCan);
  const bodyPalace = chart.palaces.find((p) => p.isBodyPalace) ?? soulPalace;
  const isSoulYangBranch = YANG_BRANCHES.has(soulPalace.earthlyBranch);

  const yinYangHarmony = isYangYear === isSoulYangBranch ? 'Âm Dương Thuận Lý' : 'Âm Dương Nghịch Lý';
  const yinYangNote = `${isYangYear ? 'Dương' : 'Âm'} ${isMale ? 'Nam' : 'Nữ'} · Mệnh tại cung ${
    isSoulYangBranch ? 'Dương' : 'Âm'
  } (${soulPalace.earthlyBranch})`;

  const cucElement = getCucElement(chart.fiveElementsClass);
  const elementRelation = getElementRelation(napAmEntry.element, cucElement);

  const [sYear, sMonth, sDay] = chart.solarDate.split('-').map((n) => n.padStart(2, '0'));
  const solarDateText = `${sDay}/${sMonth}/${sYear}`;
  const rawLunar = chart.rawDates.lunarDate;

  const voids = getVoidBranches(yearlyCan, yearlyChi);
  const direction = getDecadalDirection(yearlyCan, input.gender);
  const nominalAge = input.viewYear - rawLunar.lunarYear + 1;
  const ruleMonth = effectiveLunarMonth(rawLunar.lunarMonth, rawLunar.lunarDay, rawLunar.isLeap);
  const minorFortune = getMinorFortune(yearlyChi, input.gender, nominalAge, ruleMonth, input.timeIndex);
  const thaiTueCycle = THAI_TUE;
  const birthBranchIndex = BRANCHES.indexOf(yearlyChi);
  const viewBranchIndex = wrap12(input.viewYear - 4);
  const positions = natalStarPositions(yearlyCan, yearlyChi, input.gender, ruleMonth, rawLunar.lunarDay, input.timeIndex);
  const locTonIndex = positions['Lộc Tồn'];
  const natalMutagens = NATAL_MUTAGENS[yearlyCan];
  const annualMutagens = NATAL_MUTAGENS[getCanChiOfYear(input.viewYear).split(' ')[0]];
  const lifeStart = { Thủy: 'Thân', Mộc: 'Hợi', Kim: 'Tỵ', Thổ: 'Thân', Hỏa: 'Dần' }[cucElement];
  const mutagenLabels: MutagenLabel[] = ['Lộc', 'Quyền', 'Khoa', 'Kỵ'];
  const additionalStars = [
    ...Object.entries(positions).map(([name, index]) => ({ name, index })),
    { name: 'Lưu Hà', index: getLuuHaIndex(yearlyCan) },
    { name: 'Đẩu Quân', index: getDauQuanIndex(yearlyChi, ruleMonth, input.timeIndex) },
    { name: 'Thiên La', index: palaceIndexOfBranch('Thìn') },
    { name: 'Địa Võng', index: palaceIndexOfBranch('Tuất') },
    { name: 'Quốc Ấn', index: wrap12(locTonIndex + 8) },
    { name: 'Đường Phù', index: wrap12(locTonIndex - 7) },
    { name: 'Thiên Không', index: wrap12(birthBranchIndex + 1 - 2) },
    { name: 'Thiên Đức', index: wrap12(birthBranchIndex + 9 - 2) },
  ];

  const palaces: PalaceView[] = chart.palaces.map((p) => {
    const majorStars: StarView[] = p.majorStars.map((s) => {
      const mapped = mapIztroStar(s.name, p.earthlyBranch, s.brightness, 'major');
      const brightness: BrightnessLabel =
        (mapped.dacHamCode && CODE_TO_BRIGHTNESS[mapped.dacHamCode]) ||
        ((s.brightness || '') as BrightnessLabel);

      return {
        name: mapped.tenVN,
        type: 'major',
        rawType: s.type,
        element: mapped.nguHanh,
        hexDark: mapped.hexDark,
        tailwindColor: mapped.tailwindColor,
        brightness,
        brightnessShort: mapped.dacHamCode,
        dacHamLabel: mapped.dacHamLabel,
        heSo: mapped.heSo,
        diemCoBan: mapped.diemCoBan,
        diemCatHung: mapped.diemCatHung,
        tuKhoa: mapped.tuKhoa,
        tomTatMieuVuong: mapped.tomTatMieuVuong,
        tomTatHamDia: mapped.tomTatHamDia,
        mutagen: (mutagenLabels[natalMutagens.indexOf(mapped.tenVN)] || '') as MutagenLabel,
        polarity: 'cat',
      };
    });

    const leftStars: StarView[] = [];
    const rightStars: StarView[] = [];
    const tuanTrietBadges = [
      ...(voids.tuan.includes(p.earthlyBranch) ? ['Tuần'] : []),
      ...(voids.triet.includes(p.earthlyBranch) ? ['Triệt'] : []),
    ];
    const suiqian12 = thaiTueCycle[wrap12(p.index + 2 - birthBranchIndex)];
    const changsheng12 = TRANG_SINH[wrap12(direction * (p.index - palaceIndexOfBranch(lifeStart)))];
    const boshi12 = BAC_SI[wrap12(direction * (p.index - positions['Lộc Tồn']))];
    const yearlyStars = (horoscope.yearly.stars?.[p.index] ?? []).map(st => ANNUAL_STAR_NAMES[st.name] ?? st.name);
    const auxiliary = [
      ...[...p.minorStars, ...p.adjectiveStars].filter(st => {
        const name = mapIztroStar(st.name, p.earthlyBranch).tenVN;
        return !(name in positions) && name !== 'Thiên Không' && !BAC_SI.includes(name) && !THAI_TUE.includes(name);
      }),
      ...additionalStars.filter(st => st.index === p.index).map(st => ({
        ...st,
        type: ['Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp', 'Kình Dương', 'Đà La'].includes(st.name) ? 'tough'
          : ['Tả Phù', 'Hữu Bật', 'Văn Xương', 'Văn Khúc', 'Thiên Khôi', 'Thiên Việt'].includes(st.name) ? 'soft'
          : st.name === 'Lộc Tồn' ? 'lucun' : st.name === 'Thiên Mã' ? 'tianma' : 'adjective',
        brightness: '', mutagen: '',
      })),
      { name: boshi12, type: 'cycle', brightness: '', mutagen: '' },
      { name: suiqian12, type: 'cycle', brightness: '', mutagen: '' },
    ];
    const seen = new Set<string>(majorStars.map(star => star.name));
    const addAuxiliary = (
      name: string, rawType: string, brightness = '',
      mutagen: MutagenLabel = '', isYearly = false, mutagenSource?: string
    ) => {
      if (!isVietnameseStar(name)) return;
      const mapped = mapIztroStar(name, p.earthlyBranch, brightness, rawType);
      if (mapped.isTuanTriet) return;
      const displayName = isYearly ? `L. ${mapped.tenVN}` : mapped.tenVN;
      if (seen.has(displayName)) return;
      seen.add(displayName);
      const star: StarView = {
        name: displayName,
        type: rawType === 'soft' || rawType === 'tough' || rawType === 'lucun' || rawType === 'tianma' ? 'minor' : 'adjective',
        rawType,
        element: mapped.nguHanh,
        hexDark: mapped.hexDark,
        tailwindColor: mapped.tailwindColor,
        brightness: mapped.dacHamCode ? CODE_TO_BRIGHTNESS[mapped.dacHamCode] : '',
        brightnessShort: mapped.dacHamCode,
        dacHamLabel: mapped.dacHamLabel,
        heSo: mapped.heSo,
        diemCoBan: mapped.diemCoBan,
        diemCatHung: mapped.diemCatHung,
        tuKhoa: mapped.tuKhoa,
        tomTatMieuVuong: mapped.tomTatMieuVuong,
        tomTatHamDia: mapped.tomTatHamDia,
        mutagen,
        polarity: mapped.isHung ? 'hung' : mapped.isCat ? 'cat' : 'neutral',
        isYearly,
        mutagenSource,
      };
      (mapped.isHung ? rightStars : leftStars).push(star);
    };
    for (const star of auxiliary) {
      addAuxiliary(star.name, star.type, star.brightness, mutagenLabels[natalMutagens.indexOf(mapIztroStar(star.name, p.earthlyBranch).tenVN)] || '');
    }
    for (const name of yearlyStars) addAuxiliary(name, 'yearly', '', '', true);
    if (p.index === wrap12(6 - viewBranchIndex - 2)) addAuxiliary('Thiên Khốc', 'yearly', '', '', true);
    if (p.index === wrap12(6 + viewBranchIndex - 2)) addAuxiliary('Thiên Hư', 'yearly', '', '', true);
    const annualThaiTue = thaiTueCycle[wrap12(p.index + 2 - viewBranchIndex)];
    addAuxiliary(annualThaiTue, 'yearly', '', '', true);
    // Match canonical Vietnamese names across every natal star group. Alias changes
    // such as Tả Phù/Tả Phụ must not hide a transformation on an auxiliary star.
    const natalStars = [...majorStars, ...leftStars, ...rightStars].filter(star => !star.isYearly);
    annualMutagens.forEach((rawName, index) => {
      const sourceName = mapIztroStar(rawName, p.earthlyBranch).tenVN;
      if (natalStars.some(star => star.name === sourceName)) {
        addAuxiliary(`Hóa ${mutagenLabels[index]}`, 'yearly', '', mutagenLabels[index], true, sourceName);
      }
    });
    const decadalStart = soulPalace.decadal.range[0] + wrap12(direction * (p.index - soulPalace.index)) * 10;

    // Sort minor stars before adjective stars for visual clarity
    const rankStar = (s: StarView) => (s.type === 'minor' ? 0 : 1);
    leftStars.sort((a, b) => rankStar(a) - rankStar(b));
    rightStars.sort((a, b) => rankStar(a) - rankStar(b));

    return {
      index: p.index,
      name: p.name,
      heavenlyStem: p.heavenlyStem,
      earthlyBranch: p.earthlyBranch,
      canChi: `${p.heavenlyStem} ${p.earthlyBranch}`,
      isBodyPalace: p.isBodyPalace,
      isSoulPalace: p.name === 'Mệnh',
      isOriginalPalace: p.index === originalPalace?.index,
      majorStars,
      leftStars,
      rightStars,
      tuanTrietBadges,
      changsheng12,
      boshi12,
      suiqian12,
      jiangqian12: '',
      decadalRange: [decadalStart, decadalStart + 9],
      decadalStart,
      ages: minorFortune.agesAtPalace(p.index),
      minorFortuneBranch: minorFortune.branchAtPalace(p.index),
      monthlyFortune: minorFortune.monthAtPalace(p.index),
      isCurrentDecadal: nominalAge >= decadalStart && nominalAge <= decadalStart + 9,
      isYearlyPalace: horoscope.yearly.index === p.index,
      isAgePalace: minorFortune.palaceIndex === p.index,
      yearlyStars: [...leftStars, ...rightStars]
        .filter(star => star.isYearly)
        .map(star => star.name.slice(3)),
    };
  });

  const activeDecadalPalace = palaces.find((p) => p.isCurrentDecadal) ?? palaces[soulPalace.index];
  const yearlyMutagen = annualMutagens.map((star, idx) => ({
    star: mapIztroStar(star, '').tenVN,
    mutagen: mutagenLabels[idx] ?? '',
  }));

  const translatePillar = (pillar: string[]) => pillar
    .map(part => STEM_ZH_TO_VI[part] ?? BRANCH_ZH_TO_VI[part] ?? part).join(' ');
  const monthStem = STEMS[(STEMS.indexOf(yearlyCan) % 5 * 2 + rawLunar.lunarMonth + 1) % 10];
  const monthBranch = BRANCHES[(rawLunar.lunarMonth + 1) % 12];
  const fourPillars = {
    year: yearlyCanChi,
    month: `${monthStem} ${monthBranch}`,
    day: translatePillar(chart.rawDates.chineseDate.daily),
    hour: translatePillar(chart.rawDates.chineseDate.hourly),
  };

  return {
    birthInput: { ...input },
    thienBan: {
      boneWeight: calculateBoneWeight(rawLunar.lunarYear, rawLunar.lunarMonth, rawLunar.lunarDay, input.timeIndex),
      fullName: input.fullName.trim() || 'Đương số ẩn danh',
      genderText: chart.gender,
      solarDateText,
      lunarDateText: chart.lunarDate,
      lunarYear: rawLunar.lunarYear,
      lunarMonth: rawLunar.lunarMonth,
      lunarDay: rawLunar.lunarDay,
      isLeapMonth: rawLunar.isLeap,
      chineseDateText: Object.values(fourPillars).join(' - '),
      fourPillars,
      decadalDirection: direction,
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
      soulStar: getVietnameseSoulMaster(soulPalace.earthlyBranch),
      bodyStar: chart.body,
      soulBranch: chart.earthlyBranchOfSoulPalace,
      bodyBranch: chart.earthlyBranchOfBodyPalace,
      bodyPalaceName: bodyPalace.name,
      originalPalaceName: originalPalace?.name ?? '—',
      viewYear: input.viewYear,
      viewYearCanChi: getCanChiOfYear(input.viewYear),
      nominalAge,
      currentDecadalRange: activeDecadalPalace.decadalRange,
      currentDecadalPalace: activeDecadalPalace.name,
      yearlyMutagen,
    },
    palaces,
    soulPalaceIndex: soulPalace.index,
    bodyPalaceIndex: bodyPalace.index,
  };
}
