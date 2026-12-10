import majorStarsRaw from '@/data/tuvi/majorStars.json';
import chinhTinhRaw from '@/data/tuvi/chinh-tinh.json';
import minorStarsRaw from '@/data/tuvi/minorStars.json';
import palacesRaw from '@/data/tuvi/palaces.json';
import cachCucRaw from '@/data/tuvi/cach-cuc.json';
import overviewProse from '@/data/tuvi/tong-quan-dien-giai.json';
import tuHoaRaw from '@/data/tuvi/tu-hoa.json';
import type {
  FortuneReport,
  LifeAspectScore,
  MajorStarDictEntry,
  MinorStarDictEntry,
  OverviewReport,
  PalaceDictEntry,
  PalaceView,
  PatternMatch,
  StarView,
  StructuredNarrative,
  TuViChartData,
} from './tuviTypes';
import { getSurroundedIndices } from './tuviEngine';
import { mapMutagenInfo } from './tuvi-mapper';

interface ChinhTinhEntry {
  ten: string;
  hanViet: string;
  nguHanh: string;
  amDuong: string;
  nhomSao: string;
  banChat: string;
  tuKhoa: string[];
  luanGiaiMieuVuong: string;
  luanGiaiHamDia: string;
  loiKhuyen: string;
  cung?: Record<string, { mieuVuong: string; binhHoa: string; hamDia: string; loiKhuyen: string }>;
}

interface CachCucRule {
  id: string;
  ten: string;
  nhom: 'cat_cach' | 'hung_cach' | 'dac_biet';
  dieuKien: {
    menhStarsAny?: string[];
    menhStarsAll?: string[];
    menhBranches?: string[];
    tamPhuongStarsAny?: string[];
    tamPhuongStarsMatchAtLeast?: { stars: string[]; minCount: number };
    tamPhuongAnyPair?: [string, string][];
    phuTheStarsAny?: string[];
    requireVoChinhDieu?: boolean;
    requireTuanTrietOrKhong?: boolean;
    requireNhatNguyetBright?: boolean;
    requireNhatNguyetHam?: boolean;
    requireSongLoc?: boolean;
    requireTamKy?: boolean;
    requireMenhThanKhongKiep?: boolean;
    requireHinhKyGiapAn?: boolean;
    requireDuongDaGiapKy?: boolean;
    tamHopOnly?: boolean;
    requireLocMa?: boolean;
    requireBrightOpposite?: boolean;
    requireWeakKhongKiep?: boolean;
    requireCuNhatAlignment?: boolean;
    samePalaceAnyPair?: [string, string][];
    motaDieuKien: string;
  };
  luanGiai: string;
  dienGiaiTheoCung: Record<string, string>;
  diemManh: string;
  thachThuc: string;
  loiKhuyen: string;
}

interface TuHoaEntry {
  ten: string;
  banChat: string;
  cung: Record<string, string>;
}

const majorStarsDict = majorStarsRaw as Record<string, MajorStarDictEntry>;
const chinhTinhDict = chinhTinhRaw as Record<string, ChinhTinhEntry>;
const minorStarsDict = minorStarsRaw as Record<string, MinorStarDictEntry>;
const palacesDict = palacesRaw as Record<string, PalaceDictEntry>;
const cachCucList = cachCucRaw as CachCucRule[];
const tuHoaDict = tuHoaRaw as Record<string, TuHoaEntry>;

export interface PalaceInterpretation {
  palace: PalaceView;
  palaceMeta: PalaceDictEntry;
  isVoChinhDieu: boolean;
  majorInterpretations: Array<{
    star: StarView;
    entry: MajorStarDictEntry;
    brightnessText: string;
    mieuVuongText: string;
    hamDiaText: string;
  }>;
  oppositeMajorFallback: Array<{
    star: StarView;
    entry: MajorStarDictEntry;
    mieuVuongText: string;
    hamDiaText: string;
  }>;
  notableMinorInterpretations: Array<{
    star: StarView;
    entry: MinorStarDictEntry;
  }>;
  tuHoaImpacts: Array<{
    starName: string;
    mutagen: string;
    text: string;
  }>;
  surroundedPalaces: PalaceView[];
  catScore: number;
  hungScore: number;
  palaceScore: number;
  synthesis: string;
  narrative: StructuredNarrative;
}

function getNatalStars(palace: PalaceView): StarView[] {
  return [...palace.majorStars, ...palace.leftStars, ...palace.rightStars].filter(star => !star.isYearly);
}

function getAllStarNamesInPalace(p: PalaceView): Set<string> {
  return new Set(getNatalStars(p).map(star => star.name));
}

function getAllMutagensInPalaces(palaces: PalaceView[]): Set<string> {
  const res = new Set<string>();
  for (const p of palaces) {
    for (const s of getNatalStars(p)) {
      if (s.mutagen) res.add(s.mutagen);
    }
  }
  return res;
}

export function detectCachCuc(chart: TuViChartData): Array<CachCucRule> {
  const menh = chart.palaces[chart.soulPalaceIndex];
  const than = chart.palaces[chart.bodyPalaceIndex];
  const phuThe = chart.palaces.find((p) => p.name === 'Phu Thê');
  const surrounded = getSurroundedIndices(menh.index);
  const tamPhuongPalaces = surrounded.all.map((i) => chart.palaces[i]).filter(Boolean);

  const menhNames = getAllStarNamesInPalace(menh);
  const thanNames = getAllStarNamesInPalace(than);
  const phuTheNames = phuThe ? getAllStarNamesInPalace(phuThe) : new Set<string>();
  const tamPhuongNames = new Set<string>();
  for (const p of tamPhuongPalaces) {
    for (const n of getAllStarNamesInPalace(p)) tamPhuongNames.add(n);
  }
  const tamPhuongMutagens = getAllMutagensInPalaces(tamPhuongPalaces);

  const findMajor = (name: string): { palace: PalaceView; star: StarView } | null => {
    for (const p of chart.palaces) {
      const st = p.majorStars.find((s) => s.name === name);
      if (st) return { palace: p, star: st };
    }
    return null;
  };

  const thaiDuong = findMajor('Thái Dương');
  const thaiAm = findMajor('Thái Âm');
  const thienTuong = findMajor('Thiên Tướng');

  const matched: CachCucRule[] = [];

  for (const rule of cachCucList) {
    const c = rule.dieuKien;
    const fieldPalaces = c.tamHopOnly
      ? [menh, chart.palaces[surrounded.triadA], chart.palaces[surrounded.triadB]]
      : tamPhuongPalaces;
    const fieldNames = new Set(fieldPalaces.flatMap(palace => [...getAllStarNamesInPalace(palace)]));
    let ok = true;

    if (c.menhBranches && !c.menhBranches.includes(menh.earthlyBranch)) ok = false;
    if (ok && c.menhStarsAny && !c.menhStarsAny.some((s) => menhNames.has(s))) ok = false;
    if (ok && c.menhStarsAll && !c.menhStarsAll.every((s) => menhNames.has(s))) ok = false;
    if (ok && c.tamPhuongStarsAny && !c.tamPhuongStarsAny.some((s) => fieldNames.has(s))) ok = false;
    if (ok && c.phuTheStarsAny && !c.phuTheStarsAny.some((s) => phuTheNames.has(s))) ok = false;

    if (ok && c.tamPhuongStarsMatchAtLeast) {
      const count = c.tamPhuongStarsMatchAtLeast.stars.filter((s) => fieldNames.has(s)).length;
      if (count < c.tamPhuongStarsMatchAtLeast.minCount) ok = false;
    }

    if (ok && c.tamPhuongAnyPair) {
      const pairHit = c.tamPhuongAnyPair.some(([a, b]) => tamPhuongNames.has(a) && tamPhuongNames.has(b));
      if (!pairHit) ok = false;
    }

    if (ok && c.requireVoChinhDieu && menh.majorStars.length > 0) ok = false;

    if (ok && c.requireTuanTrietOrKhong) {
      const hasTuanTriet = menh.tuanTrietBadges.length > 0;
      const hasKhong = menhNames.has('Địa Không') || menhNames.has('Thiên Không');
      if (!hasTuanTriet && !hasKhong) ok = false;
    }

    if (ok && c.requireNhatNguyetBright) {
      const sunOk = thaiDuong && surrounded.all.includes(thaiDuong.palace.index) && ['M', 'V', 'Đ'].includes(thaiDuong.star.brightnessShort);
      const moonOk = thaiAm && surrounded.all.includes(thaiAm.palace.index) && ['M', 'V', 'Đ'].includes(thaiAm.star.brightnessShort);
      if (!(sunOk && moonOk)) ok = false;
    }

    if (ok && c.requireNhatNguyetHam) {
      const sunHam = thaiDuong && ['Tuất', 'Hợi', 'Tý'].includes(thaiDuong.palace.earthlyBranch);
      const moonHam = thaiAm && ['Thìn', 'Tỵ', 'Ngọ'].includes(thaiAm.palace.earthlyBranch);
      if (!(sunHam && moonHam)) ok = false;
    }

    if (ok && c.requireSongLoc) {
      if (!(tamPhuongNames.has('Lộc Tồn') && tamPhuongMutagens.has('Lộc'))) ok = false;
    }

    if (ok && c.requireTamKy) {
      if (!(tamPhuongMutagens.has('Khoa') && tamPhuongMutagens.has('Quyền') && tamPhuongMutagens.has('Lộc'))) {
        ok = false;
      }
    }

    if (ok && c.requireMenhThanKhongKiep) {
      const bothInMenh = menhNames.has('Địa Không') && menhNames.has('Địa Kiếp');
      const splitMenhThan =
        (menhNames.has('Địa Không') && thanNames.has('Địa Kiếp')) ||
        (menhNames.has('Địa Kiếp') && thanNames.has('Địa Không'));
      if (!bothInMenh && !splitMenhThan) ok = false;
    }

    if (ok && c.requireHinhKyGiapAn) {
      if (!thienTuong) {
        ok = false;
      } else {
        const prev = chart.palaces[(thienTuong.palace.index + 11) % 12];
        const next = chart.palaces[(thienTuong.palace.index + 1) % 12];
        const hasBlade = (p: PalaceView) => getNatalStars(p).some(star => ['Thiên Hình', 'Kình Dương'].includes(star.name));
        const hasKy = (p: PalaceView) => getNatalStars(p).some(star => star.mutagen === 'Kỵ');
        ok = (hasBlade(prev) && hasKy(next)) || (hasBlade(next) && hasKy(prev));
      }
    }

    if (ok && c.requireDuongDaGiapKy) {
      const menhHasKy = getNatalStars(menh).some((s) => s.mutagen === 'Kỵ');
      const prev = chart.palaces[(menh.index + 11) % 12];
      const next = chart.palaces[(menh.index + 1) % 12];
      const flanking = new Set([...getAllStarNamesInPalace(prev), ...getAllStarNamesInPalace(next)]);
      if (!(menhHasKy && flanking.has('Kình Dương') && flanking.has('Đà La'))) ok = false;
    }

    if (ok && c.samePalaceAnyPair) {
      ok = fieldPalaces.some(palace => c.samePalaceAnyPair!.some(pair => pair.every(name => getAllStarNamesInPalace(palace).has(name))));
    }
    if (ok && c.requireBrightOpposite) {
      ok = chart.palaces[surrounded.opposite].majorStars.some(star => ['M', 'V', 'Đ'].includes(star.brightnessShort));
    }
    if (ok && c.requireWeakKhongKiep) {
      const stars = [menh, than].flatMap(getNatalStars).filter(star => ['Địa Không', 'Địa Kiếp'].includes(star.name));
      ok = stars.length >= 2 && stars.every(star => star.brightnessShort === 'H');
    }
    if (ok && c.requireCuNhatAlignment) {
      const cuMon = findMajor('Cự Môn');
      ok = Boolean(cuMon && thaiDuong && surrounded.all.includes(cuMon.palace.index) &&
        surrounded.all.includes(thaiDuong.palace.index) &&
        (cuMon.palace.index === thaiDuong.palace.index || (cuMon.palace.index + 6) % 12 === thaiDuong.palace.index));
    }
    if (ok && c.requireLocMa) {
      ok = fieldPalaces.some(ma => getAllStarNamesInPalace(ma).has('Thiên Mã') && ma.tuanTrietBadges.length === 0 &&
        fieldPalaces.some(loc => (loc.index === ma.index || (loc.index + 6) % 12 === ma.index) &&
          getNatalStars(loc).some(star => star.name === 'Lộc Tồn' || star.mutagen === 'Lộc')));
    }

    if (ok) matched.push(rule);
  }

  return matched;
}

function rawPalaceDelta(palace: PalaceView): number {
  let delta = 0;

  if (palace.majorStars.length === 0) {
    delta -= 2.5;
  } else {
    for (const s of palace.majorStars) {
      const base = s.diemCoBan > 0 ? s.diemCoBan : 3.5;
      delta += base * s.heSo * 2.2;
      if (s.mutagen) {
        const mInfo = mapMutagenInfo(s.mutagen);
        if (mInfo) delta += mInfo.diemCatHung * 1.8;
      }
    }
  }

  for (const s of [...palace.leftStars, ...palace.rightStars].filter(star => !star.isYearly)) {
    const coef = s.brightnessShort ? s.heSo : 1;
    delta += s.diemCatHung * coef * 1.6;
    if (s.mutagen) {
      const mInfo = mapMutagenInfo(s.mutagen);
      if (mInfo) delta += mInfo.diemCatHung * 1.5;
    }
  }

  if (palace.tuanTrietBadges.length > 0 && palace.majorStars.length > 0) {
    const avgHeSo = palace.majorStars.reduce((acc, s) => acc + s.heSo, 0) / palace.majorStars.length;
    delta += avgHeSo < 0.8 ? 4 : -2.5;
  }

  return delta;
}

function computePalaceScore(chart: TuViChartData, palace: PalaceView): number {
  let score = 52 + rawPalaceDelta(palace);

  const surrounded = getSurroundedIndices(palace.index);
  for (const idx of [surrounded.opposite, surrounded.triadA, surrounded.triadB]) {
    const p = chart.palaces[idx];
    if (!p) continue;
    score += rawPalaceDelta(p) * 0.22;
  }

  return Math.max(30, Math.min(98, Math.round(score)));
}

function extractTuHoaForPalace(palace: PalaceView) {
  const impacts: Array<{ starName: string; mutagen: string; text: string }> = [];
  for (const s of getNatalStars(palace)) {
    if (!s.mutagen) continue;
    const entry = tuHoaDict[s.mutagen];
    const palaceText = entry?.cung[palace.name];
    if (entry && palaceText) {
      impacts.push({
        starName: s.name,
        mutagen: entry.ten,
        text: `${s.name} ${entry.ten} tại ${palace.name}: ${palaceText}`,
      });
    }
  }
  return impacts;
}

function buildPalaceNarrative(
  chart: TuViChartData,
  palace: PalaceView,
  isVoChinhDieu: boolean,
  oppositePalace: PalaceView,
  surroundedPalaces: PalaceView[],
  tuHoaImpacts: Array<{ starName: string; mutagen: string; text: string }>
): StructuredNarrative {
  const strengths: string[] = [];
  const challenges: string[] = [];
  const advice: string[] = [];

  // Bước 2: Phân tích Chính tinh (kèm Miếu/Hãm & Tuần/Triệt)
  for (const star of palace.majorStars) {
    const ct = chinhTinhDict[star.name];
    const legacy = majorStarsDict[star.name];
    const isBright = ['M', 'V', 'Đ'].includes(star.brightnessShort);
    const isWeak = star.brightnessShort === 'H';
    const palaceMeaning = ct?.cung?.[palace.name];

    if (ct) {
      if (isBright) {
        strengths.push(`${star.name} (${star.dacHamLabel || star.brightness}): ${palaceMeaning?.mieuVuong ?? ct.luanGiaiMieuVuong}`);
      } else if (isWeak) {
        challenges.push(`${star.name} (${star.dacHamLabel || star.brightness}): ${palaceMeaning?.hamDia ?? ct.luanGiaiHamDia}`);
      } else {
        strengths.push(`${star.name} (${star.brightness || 'Bình'}): ${palaceMeaning?.binhHoa ?? ct.banChat}`);
      }
      advice.push(palaceMeaning?.loiKhuyen ?? ct.loiKhuyen);
    } else if (legacy) {
      strengths.push(`${star.name}: ${legacy.summary}`);
      advice.push(legacy.advice);
    }
  }

  if (isVoChinhDieu) {
    const borrowedNames = oppositePalace.majorStars.map((s) => s.name).join(' – ');
    strengths.push(
      `Thế Vô Chính Diệu giúp linh hoạt thích ứng${borrowedNames ? ` và mượn ánh sáng từ ${borrowedNames} xung chiếu` : ''}.`
    );
    if (palace.tuanTrietBadges.length > 0) {
      strengths.push(`${palace.tuanTrietBadges.join(' & ')} giúp định vị cung Vô Chính Diệu vững vàng hơn.`);
    } else {
      challenges.push('Cung Vô Chính Diệu thiếu chính tinh trực thủ nên dễ dao động theo hoàn cảnh.');
    }
    advice.push('Dựa vào Tam Phương Tứ Chính và giữ lập trường ổn định trước biến động.');
  } else if (palace.tuanTrietBadges.length > 0) {
    const avgHeSo = palace.majorStars.reduce((acc, s) => acc + s.heSo, 0) / palace.majorStars.length;
    if (avgHeSo < 0.8) {
      strengths.push(
        `${palace.tuanTrietBadges.join(' & ')} hội chính tinh Bình/Hãm tạo thế "Hãm địa phùng Không tắc phát", giảm bớt bất lợi.`
      );
    } else {
      challenges.push(
        `${palace.tuanTrietBadges.join(' & ')} đóng cùng chính tinh sáng khiến thành quả ban đầu phát lộ chậm (nhất là trước 30 tuổi với Triệt).`
      );
    }
    advice.push('Kiên trì tích lũy qua giai đoạn chuyển tiếp để hậu vận hanh thông.');
  }

  // Bước 3: Tổng hợp Tam Phương Tứ Chính & Tứ Hóa
  for (const impact of tuHoaImpacts) {
    if (impact.mutagen === 'Hóa Kỵ') {
      challenges.push(impact.text);
    } else {
      strengths.push(impact.text);
    }
  }

  const lucCatInPalace = palace.leftStars.filter((s) => s.type === 'minor');
  if (lucCatInPalace.length > 0) {
    strengths.push(`Cát tinh trợ lực (${lucCatInPalace.map((s) => s.name).join(', ')}) củng cố cơ hội và quý nhân.`);
  }

  const lucSatInPalace = palace.rightStars.filter((s) => s.type === 'minor');
  if (lucSatInPalace.length > 0) {
    challenges.push(`Sát tinh đồng cung (${lucSatInPalace.map((s) => s.name).join(', ')}) tạo áp lực cạnh tranh hoặc biến động nhanh.`);
  }

  const triCat = surroundedPalaces.flatMap((sp) => sp.leftStars.filter((s) => s.type === 'minor')).map((s) => s.name);
  if (triCat.length > 0) {
    strengths.push(`Tam Phương Tứ Chính tiếp ứng thêm ${Array.from(new Set(triCat)).slice(0, 4).join(', ')}.`);
  }

  // Bước 4: Bảo đảm đủ cấu trúc Điểm mạnh / Thách thức / Lời khuyên
  if (strengths.length === 0) {
    strengths.push(`Cung ${palace.name} tại ${palace.canChi} có nền khí ôn hòa, ít biến động cực đoan.`);
  }
  if (challenges.length === 0) {
    challenges.push('Không có sát tinh nặng xung phá trực tiếp, tránh chủ quan tự mãn.');
  }
  if (advice.length === 0) {
    advice.push(`Chủ động bồi đắp giá trị cốt lõi tại cung ${palace.name} kết hợp quan sát Tam Phương Tứ Chính.`);
  }

  return {
    strengths: strengths.slice(0, 4),
    challenges: challenges.slice(0, 4),
    advice: Array.from(new Set(advice)).slice(0, 3),
  };
}

export function interpretPalace(chart: TuViChartData, palaceIndex: number): PalaceInterpretation {
  const palace = chart.palaces[palaceIndex] ?? chart.palaces[chart.soulPalaceIndex];
  const palaceMeta = palacesDict[palace.name] ?? {
    name: `Cung ${palace.name}`,
    shortName: palace.name,
    role: 'Cung chức năng',
    focus: '',
    triad: '',
  };

  const surrounded = getSurroundedIndices(palace.index);
  const surroundedPalaces = [
    chart.palaces[surrounded.opposite],
    chart.palaces[surrounded.triadA],
    chart.palaces[surrounded.triadB],
  ];

  const isVoChinhDieu = palace.majorStars.length === 0;

  const majorInterpretations = palace.majorStars
    .map((star) => {
      const entry = majorStarsDict[star.name];
      const ct = chinhTinhDict[star.name];
      if (!entry && !ct) return null;

      const resolvedEntry: MajorStarDictEntry = entry ?? {
        name: ct.ten,
        hanViet: ct.hanViet,
        element: (ct.nguHanh as MajorStarDictEntry['element']) || 'Thổ',
        yinYang: ct.amDuong,
        group: ct.nhomSao,
        huaQi: ct.banChat,
        summary: ct.banChat,
        personality: ct.banChat,
        brightnessMeanings: {},
        advice: ct.loiKhuyen,
      };

      const isWeak = star.brightnessShort === 'H';
      const palaceMeaning = ct?.cung?.[palace.name];
      const brightnessText = palaceMeaning
        ? isWeak ? palaceMeaning.hamDia : ['M', 'V', 'Đ'].includes(star.brightnessShort) ? palaceMeaning.mieuVuong : palaceMeaning.binhHoa
        : ct
        ? isWeak
          ? ct.luanGiaiHamDia
          : ct.luanGiaiMieuVuong
        : (star.brightness && resolvedEntry.brightnessMeanings[star.brightness]) || resolvedEntry.summary;

      return {
        star,
        entry: resolvedEntry,
        brightnessText,
        mieuVuongText: palaceMeaning?.mieuVuong ?? ct?.luanGiaiMieuVuong ?? resolvedEntry.summary,
        hamDiaText: palaceMeaning?.hamDia ?? ct?.luanGiaiHamDia ?? resolvedEntry.summary,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const oppositePalace = chart.palaces[surrounded.opposite];
  const oppositeMajorFallback = isVoChinhDieu
    ? oppositePalace.majorStars
        .map((star) => {
          const entry = majorStarsDict[star.name];
          const ct = chinhTinhDict[star.name];
          if (!entry && !ct) return null;
          return {
            star,
            entry: entry ?? {
              name: ct.ten,
              hanViet: ct.hanViet,
              element: (ct.nguHanh as MajorStarDictEntry['element']) || 'Thổ',
              yinYang: ct.amDuong,
              group: ct.nhomSao,
              huaQi: ct.banChat,
              summary: ct.banChat,
              personality: ct.banChat,
              brightnessMeanings: {},
              advice: ct.loiKhuyen,
            },
            mieuVuongText: ct?.luanGiaiMieuVuong ?? entry?.summary ?? '',
            hamDiaText: ct?.luanGiaiHamDia ?? entry?.summary ?? '',
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null)
    : [];

  const allAux = [...palace.leftStars, ...palace.rightStars].filter(star => !star.isYearly);
  const notableMinorInterpretations = allAux
    .map((star) => {
      const entry = minorStarsDict[star.name];
      return entry ? { star, entry } : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const tuHoaImpacts = extractTuHoaForPalace(palace);
  const catCount = palace.leftStars.filter(star => !star.isYearly && star.polarity === 'cat').length + palace.majorStars.filter((s) => s.mutagen && s.mutagen !== 'Kỵ').length;
  const hungCount = palace.rightStars.filter(star => !star.isYearly).length + palace.majorStars.filter((s) => s.mutagen === 'Kỵ').length;

  let synthesis = '';
  if (isVoChinhDieu) {
    const borrowed = oppositeMajorFallback.map((m) => m.star.name).join(' – ');
    synthesis = `Cung ${palace.name} thuộc cách Vô Chính Diệu tại ${palace.canChi}${
      borrowed ? `, mượn chính tinh xung chiếu từ cung ${oppositePalace.name} (${borrowed})` : ''
    }.`;
  } else {
    const names = palace.majorStars
      .map((s) => `${s.name}${s.dacHamLabel ? ` (${s.dacHamLabel})` : s.brightness ? ` (${s.brightness})` : ''}`)
      .join(' đồng cung ');
    synthesis = `Cung ${palace.name} đóng tại ${palace.canChi} có ${names} tọa thủ. `;
    if (catCount > hungCount + 1) {
      synthesis += 'Cát tinh hội tụ nhiều hơn sát tinh, nền khí thuận hòa.';
    } else if (hungCount > catCount + 1) {
      synthesis += 'Nhiều sát tinh hội tụ đòi hỏi bản lĩnh rèn giũa để chuyển hung hóa cát.';
    } else {
      synthesis += 'Cát hung đan xen cân bằng, thành tựu phụ thuộc nhiều vào sự chủ động.';
    }
  }

  if (palace.tuanTrietBadges.length > 0) {
    synthesis += ` Có ${palace.tuanTrietBadges.join(' & ')} án ngữ điều tiết cục diện.`;
  }

  if (tuHoaImpacts.length > 0) {
    synthesis += ` ${tuHoaImpacts.map((t) => t.text).join(' ')}`;
  }

  const palaceScore = computePalaceScore(chart, palace);
  const narrative = buildPalaceNarrative(
    chart,
    palace,
    isVoChinhDieu,
    oppositePalace,
    surroundedPalaces,
    tuHoaImpacts
  );

  return {
    palace,
    palaceMeta,
    isVoChinhDieu,
    majorInterpretations,
    oppositeMajorFallback,
    notableMinorInterpretations,
    tuHoaImpacts,
    surroundedPalaces,
    catScore: catCount,
    hungScore: hungCount,
    palaceScore,
    synthesis,
    narrative,
  };
}

function scoreLevel(score: number): LifeAspectScore['level'] {
  if (score >= 76) return 'Vượng';
  if (score >= 62) return 'Khá';
  if (score >= 50) return 'Trung bình';
  return 'Cần lưu tâm';
}

export function computeLifeAspects(chart: TuViChartData): LifeAspectScore[] {
  const byName = (name: string) => chart.palaces.find((p) => p.name === name) ?? chart.palaces[chart.soulPalaceIndex];

  const menh = byName('Mệnh');
  const quan = byName('Quan Lộc');
  const tai = byName('Tài Bạch');
  const dien = byName('Điền Trạch');
  const phuc = byName('Phúc Đức');
  const phuThe = byName('Phu Thê');
  const tat = byName('Tật Ách');
  const no = byName('Nô Bộc');
  const di = byName('Thiên Di');
  const phuMau = byName('Phụ Mẫu');

  const sMenh = computePalaceScore(chart, menh);
  const sQuan = computePalaceScore(chart, quan);
  const sTai = computePalaceScore(chart, tai);
  const sDien = computePalaceScore(chart, dien);
  const sPhuc = computePalaceScore(chart, phuc);
  const sPhuThe = computePalaceScore(chart, phuThe);
  const sTat = computePalaceScore(chart, tat);
  const sNo = computePalaceScore(chart, no);
  const sDi = computePalaceScore(chart, di);
  const sPhuMau = computePalaceScore(chart, phuMau);

  const clamp = (n: number) => Math.max(30, Math.min(98, Math.round(n)));

  const items: Array<Omit<LifeAspectScore, 'level'>> = [
    {
      key: 'career',
      label: 'Sự nghiệp',
      score: clamp(sQuan * 0.55 + sMenh * 0.3 + sDi * 0.15),
      summary: `Tính từ hệ số sao & Đắc/Hãm tại Quan Lộc (${quan.canChi}), Mệnh và Thiên Di.`,
      relatedPalaces: ['Quan Lộc', 'Mệnh', 'Thiên Di'],
    },
    {
      key: 'wealth',
      label: 'Tài lộc',
      score: clamp(sTai * 0.55 + sDien * 0.25 + sPhuc * 0.2),
      summary: `Tổng hợp tài tinh tại Tài Bạch (${tai.canChi}), Điền Trạch (${dien.canChi}) và Phúc Đức.`,
      relatedPalaces: ['Tài Bạch', 'Điền Trạch', 'Phúc Đức'],
    },
    {
      key: 'love',
      label: 'Tình duyên',
      score: clamp(sPhuThe * 0.6 + sPhuc * 0.2 + sMenh * 0.2),
      summary: `Đánh giá từ cung Phu Thê (${phuThe.canChi}) phối hợp Phúc Đức và Mệnh.`,
      relatedPalaces: ['Phu Thê', 'Phúc Đức', 'Mệnh'],
    },
    {
      key: 'health',
      label: 'Sức khỏe',
      score: clamp(sTat * 0.5 + sPhuc * 0.3 + sMenh * 0.2),
      summary: `Phản ánh thể chất tại Tật Ách (${tat.canChi}), Phúc Đức và sao giải ách.`,
      relatedPalaces: ['Tật Ách', 'Phúc Đức', 'Mệnh'],
    },
    {
      key: 'network',
      label: 'Quý nhân',
      score: clamp(sNo * 0.4 + sDi * 0.35 + sPhuMau * 0.25),
      summary: `Mức độ hỗ trợ từ Nô Bộc (${no.canChi}), Thiên Di và Phụ Mẫu.`,
      relatedPalaces: ['Nô Bộc', 'Thiên Di', 'Phụ Mẫu'],
    },
  ];

  return items.map((item) => ({
    ...item,
    level: scoreLevel(item.score),
  }));
}

export function generateOverviewReport(chart: TuViChartData): OverviewReport {
  const menh = chart.palaces[chart.soulPalaceIndex];
  const than = chart.palaces[chart.bodyPalaceIndex];
  const surroundedMenh = getSurroundedIndices(menh.index);

  // Bước 1: Nhận diện Cách Cục từ cach-cuc.json
  const matchedRules = detectCachCuc(chart);
  const patternNames: PatternMatch[] =
    matchedRules.length > 0
      ? matchedRules.map((r) => ({
          id: r.id,
          name: r.ten,
          nhom: r.nhom,
          description: r.luanGiai,
          conditionNote: r.dieuKien.motaDieuKien,
        }))
      : [
          {
            name: `Cách Cục ${menh.majorStars.map((s) => s.name).join(' – ') || 'Trung Hòa'}`,
            nhom: 'dac_biet',
            description: 'Cục diện đặc trưng của bộ chính tinh thủ Mệnh kết hợp Tam Phương Tứ Chính Mệnh – Tài – Quan.',
          },
        ];

  // Bước 2: Phân tích Chính tinh thủ Mệnh (kèm Miếu/Hãm & Tuần/Triệt)
  const menhMajorsText =
    menh.majorStars.length > 0
      ? menh.majorStars
          .map((s) => {
            const ct = chinhTinhDict[s.name];
            const isWeak = s.brightnessShort === 'H';
            const scoped = ct?.cung?.['Mệnh'];
            const stateDesc = scoped
              ? isWeak ? scoped.hamDia : ['M', 'V', 'Đ'].includes(s.brightnessShort) ? scoped.mieuVuong : scoped.binhHoa
              : ct ? (isWeak ? ct.luanGiaiHamDia : ct.luanGiaiMieuVuong) : '';
            return `${s.name}${s.dacHamLabel ? ` (${s.dacHamLabel})` : ''}: ${stateDesc}`;
          })
          .join(' ')
      : `Mệnh đóng tại ${menh.canChi} thuộc Vô Chính Diệu, tính cách linh hoạt mềm dẻo, chịu ảnh hưởng rõ từ cung Thiên Di (${
          chart.palaces[surroundedMenh.opposite]?.canChi
        }).`;

  const relationText = Object.entries(overviewProse.relations).find(([key]) => chart.thienBan.elementRelation.toLocaleLowerCase('vi').includes(key.toLocaleLowerCase('vi')))?.[1] ?? '';
  const elementAndHarmony = `Bản mệnh ${chart.thienBan.napAm} (${chart.thienBan.napAmElement}) đi cùng ${chart.thienBan.fiveElementsClass}, tạo tương quan ${chart.thienBan.elementRelation.split(' (')[0].toLocaleLowerCase('vi')}. ${relationText} ${chart.thienBan.yinYangHarmony.includes('Nghịch') ? overviewProse.harmony.pressure : overviewProse.harmony.support}`;
  const bodyMeaning = overviewProse.body[than.name as keyof typeof overviewProse.body];
  const bodyPalaceAnalysis = `Thân cư ${than.name} tại ${than.canChi} gợi lĩnh vực bạn thường dồn nhiều hành động và trải nghiệm để trưởng thành. ${bodyMeaning} Trọng tâm này hình thành qua lựa chọn và hoàn cảnh thực tế, không phải một mốc thay đổi bắt buộc ở một tuổi cố định.`;

  // Bước 3 & 4: Tổng hợp Tam Phương Tứ Chính, Tứ Hóa & Lời khuyên thực tế
  const menhInterpretation = interpretPalace(chart, menh.index);
  const thanInterpretation = interpretPalace(chart, than.index);

  const strengths = Array.from(
    new Set([
      ...matchedRules.filter((r) => r.nhom === 'cat_cach').map((r) => `${r.ten}: ${r.diemManh}`),
      ...(chart.thienBan.elementRelation.includes('Tỷ Hòa') || chart.thienBan.elementRelation.startsWith('Cục Sinh Mệnh') ? [chart.thienBan.elementRelation] : []),
      ...menhInterpretation.narrative.strengths,
    ])
  ).slice(0, 4);

  const challenges = Array.from(
    new Set([
      ...matchedRules.filter((r) => r.nhom !== 'cat_cach').map((r) => `${r.ten}: ${r.thachThuc}`),
      ...menhInterpretation.narrative.challenges,
      ...thanInterpretation.narrative.challenges.slice(0, 1),
      ...(chart.thienBan.elementRelation.startsWith('Cục Khắc Mệnh') || chart.thienBan.elementRelation.startsWith('Mệnh Sinh Cục') ? [chart.thienBan.elementRelation] : []),
    ])
  ).slice(0, 4);

  const advice = Array.from(
    new Set([
      ...matchedRules.map((r) => r.loiKhuyen),
      ...menhInterpretation.narrative.advice,
      `Chú trọng bồi dưỡng cung ${than.name} (cung An Thân) để hậu vận vững vàng.`,
    ])
  ).slice(0, 4);

  return {
    patternNames,
    corePersonality: menhMajorsText,
    elementAndHarmony,
    bodyPalaceAnalysis,
    narrative: { strengths, challenges, advice },
  };
}

export function generateFortuneReport(chart: TuViChartData): FortuneReport {
  const decadalPalace = chart.palaces.find((p) => p.isCurrentDecadal) ?? chart.palaces[chart.soulPalaceIndex];
  const yearlyPalace = chart.palaces.find((p) => p.isYearlyPalace) ?? chart.palaces[chart.soulPalaceIndex];
  const agePalace = chart.palaces.find((p) => p.isAgePalace) ?? chart.palaces[chart.soulPalaceIndex];

  const decadalInterp = interpretPalace(chart, decadalPalace.index);
  const yearlyInterp = interpretPalace(chart, yearlyPalace.index);

  const decadalAnalysis = `Trong đại vận ${decadalPalace.decadalRange[0]}–${decadalPalace.decadalRange[1]} tuổi, dòng vận đi qua cung ${decadalPalace.name} (${decadalPalace.canChi}). ${decadalInterp.synthesis}`;

  const yearlyAnalysis = `Năm ${chart.thienBan.viewYear} (${chart.thienBan.viewYearCanChi}, ${chart.thienBan.nominalAge} tuổi âm), Lưu Niên Thái Tuế nhập cung ${yearlyPalace.name} (${yearlyPalace.canChi}) và Tiểu Hạn đóng tại cung ${agePalace.name} (${agePalace.canChi}). ${yearlyInterp.synthesis}`;

  const mutagenImpacts = chart.thienBan.yearlyMutagen.map((m) => {
    const hostPalace =
      chart.palaces.find((p) =>
        getNatalStars(p).some((s) => s.name === m.star)
      ) ?? yearlyPalace;

    const tuHoaInfo = tuHoaDict[m.mutagen];
    const effect =
      tuHoaInfo?.cung[hostPalace.name] ??
      `Kích hoạt biến động tại cung ${hostPalace.name}.`;

    return {
      star: m.star,
      mutagen: m.mutagen,
      palaceName: hostPalace.name,
      effect,
    };
  });

  const aspects = computeLifeAspects(chart);
  const careerScore = aspects.find((a) => a.key === 'career')?.score ?? 65;
  const wealthScore = aspects.find((a) => a.key === 'wealth')?.score ?? 65;
  const healthScore = aspects.find((a) => a.key === 'health')?.score ?? 65;

  const work =
    careerScore >= 70
      ? `Vận khí sự nghiệp năm ${chart.thienBan.viewYear} khá thuận lợi để mở rộng trách nhiệm, nhận dự án trọng điểm hoặc nâng cấp vị thế chuyên môn tại cung ${decadalPalace.name}.`
      : `Ưu tiên củng cố quy trình, nâng cao chuyên môn và hợp tác chặt chẽ với quý nhân trước khi mở rộng quy mô lớn trong năm ${chart.thienBan.viewYear}.`;

  const finance =
    wealthScore >= 70
      ? 'Dòng tiền có điểm sáng nhờ cát tinh tài lộc hội chiếu; thích hợp tích lũy tài sản bền vững, tránh đầu cơ ngắn hạn quá rủi ro.'
      : 'Giữ kỷ luật ngân sách và quỹ dự phòng thanh khoản; rà soát kỹ hợp đồng, điều khoản trước khi góp vốn hay cho vay.';

  const health =
    healthScore >= 70
      ? 'Thể chất nền tảng tương đối ổn định; duy trì nhịp sinh hoạt điều độ, vận động nhẹ và cân bằng giữa công việc với nghỉ ngơi.'
      : 'Lưu ý giấc ngủ, hệ thần kinh và kiểm tra sức khỏe định kỳ; tránh làm việc quá sức hoặc để căng thẳng kéo dài.';

  const narrative: StructuredNarrative = {
    strengths: Array.from(new Set([...decadalInterp.narrative.strengths.slice(0, 2), ...yearlyInterp.narrative.strengths.slice(0, 2)])),
    challenges: Array.from(new Set([...decadalInterp.narrative.challenges.slice(0, 2), ...yearlyInterp.narrative.challenges.slice(0, 2)])),
    advice: Array.from(
      new Set([
        `Tận dụng điểm sáng của Lưu Tứ Hóa năm ${chart.thienBan.viewYearCanChi} ở cung ${
          mutagenImpacts.find((i) => i.mutagen === 'Lộc')?.palaceName ?? yearlyPalace.name
        }.`,
        ...yearlyInterp.narrative.advice.slice(0, 2),
      ])
    ),
  };

  const decadalTimeline = [...chart.palaces]
    .sort((a, b) => a.decadalStart - b.decadalStart)
    .map((p) => ({
      range: p.decadalRange,
      palaceName: p.name,
      canChi: p.canChi,
      majorStarsText: p.majorStars.map((s) => `${s.name}${s.brightnessShort ? `(${s.brightnessShort})` : ''}`).join(', ') || 'Vô Chính Diệu',
      isCurrent: p.isCurrentDecadal,
    }));

  return {
    viewYear: chart.thienBan.viewYear,
    viewYearCanChi: chart.thienBan.viewYearCanChi,
    nominalAge: chart.thienBan.nominalAge,
    currentDecadalPalaceName: decadalPalace.name,
    currentDecadalRange: decadalPalace.decadalRange,
    decadalAnalysis,
    yearlyAnalysis,
    mutagenImpacts,
    guidance: { work, finance, health },
    narrative,
    decadalTimeline,
  };
}

export function getElementColorClass(element: string): {
  text: string;
  bg: string;
  border: string;
  dot: string;
} {
  switch (element) {
    case 'Kim':
      return {
        text: 'text-slate-200',
        bg: 'bg-slate-400/15',
        border: 'border-slate-300/30',
        dot: 'bg-slate-200',
      };
    case 'Mộc':
      return {
        text: 'text-emerald-300',
        bg: 'bg-emerald-500/15',
        border: 'border-emerald-400/30',
        dot: 'bg-emerald-400',
      };
    case 'Thủy':
      return {
        text: 'text-sky-300',
        bg: 'bg-sky-500/15',
        border: 'border-sky-400/30',
        dot: 'bg-sky-400',
      };
    case 'Hỏa':
      return {
        text: 'text-rose-400',
        bg: 'bg-rose-500/15',
        border: 'border-rose-400/30',
        dot: 'bg-rose-400',
      };
    case 'Thổ':
    default:
      return {
        text: 'text-amber-300',
        bg: 'bg-amber-500/15',
        border: 'border-amber-400/30',
        dot: 'bg-amber-400',
      };
  }
}

export function getMutagenBadgeStyle(mutagen: string): string {
  switch (mutagen) {
    case 'Lộc':
      return 'whitespace-nowrap shrink-0 bg-emerald-500/20 text-emerald-300 border-emerald-400/40';
    case 'Quyền':
      return 'whitespace-nowrap shrink-0 bg-amber-500/20 text-amber-300 border-amber-400/40';
    case 'Khoa':
      return 'whitespace-nowrap shrink-0 bg-sky-500/20 text-sky-300 border-sky-400/40';
    case 'Kỵ':
      return 'whitespace-nowrap shrink-0 bg-rose-500/20 text-rose-300 border-rose-400/40';
    default:
      return 'whitespace-nowrap shrink-0';
  }
}

export function getAllMajorStarsDict(): MajorStarDictEntry[] {
  return Object.values(majorStarsDict);
}

export function getAllMinorStarsDict(): MinorStarDictEntry[] {
  return Object.values(minorStarsDict);
}

export function getAllPalacesDict(): PalaceDictEntry[] {
  return Object.values(palacesDict);
}
