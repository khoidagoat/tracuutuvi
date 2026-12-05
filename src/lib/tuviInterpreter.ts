import majorStarsRaw from '@/data/tuvi/majorStars.json';
import minorStarsRaw from '@/data/tuvi/minorStars.json';
import palacesRaw from '@/data/tuvi/palaces.json';
import type {
  FortuneReport,
  LifeAspectScore,
  MajorStarDictEntry,
  MinorStarDictEntry,
  OverviewReport,
  PalaceDictEntry,
  PalaceView,
  StarView,
  StructuredNarrative,
  TuViChartData,
} from './tuviTypes';
import { getSurroundedIndices } from './tuviEngine';
import { mapMutagenInfo } from './tuvi-mapper';

const majorStarsDict = majorStarsRaw as Record<string, MajorStarDictEntry>;
const minorStarsDict = minorStarsRaw as Record<string, MinorStarDictEntry>;
const palacesDict = palacesRaw as Record<string, PalaceDictEntry>;

export interface PalaceInterpretation {
  palace: PalaceView;
  palaceMeta: PalaceDictEntry;
  isVoChinhDieu: boolean;
  majorInterpretations: Array<{
    star: StarView;
    entry: MajorStarDictEntry;
    brightnessText: string;
  }>;
  oppositeMajorFallback: Array<{
    star: StarView;
    entry: MajorStarDictEntry;
  }>;
  notableMinorInterpretations: Array<{
    star: StarView;
    entry: MinorStarDictEntry;
  }>;
  surroundedPalaces: PalaceView[];
  catScore: number;
  hungScore: number;
  palaceScore: number;
  synthesis: string;
  narrative: StructuredNarrative;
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

  for (const s of [...palace.leftStars, ...palace.rightStars]) {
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

  // Cộng hưởng từ Tam Phương Tứ Chính (Xung chiếu & Tam hợp)
  const surrounded = getSurroundedIndices(palace.index);
  for (const idx of [surrounded.opposite, surrounded.triadA, surrounded.triadB]) {
    const p = chart.palaces[idx];
    if (!p) continue;
    score += rawPalaceDelta(p) * 0.22;
  }

  return Math.max(30, Math.min(98, Math.round(score)));
}

function buildPalaceNarrative(
  chart: TuViChartData,
  palace: PalaceView,
  isVoChinhDieu: boolean,
  oppositePalace: PalaceView,
  surroundedPalaces: PalaceView[]
): StructuredNarrative {
  const strengths: string[] = [];
  const challenges: string[] = [];
  const advice: string[] = [];

  for (const star of palace.majorStars) {
    const entry = majorStarsDict[star.name];
    if (!entry) continue;
    if (star.brightness === 'Miếu' || star.brightness === 'Vượng' || star.brightness === 'Đắc') {
      strengths.push(
        `${star.name} (${star.brightness} địa): ${entry.brightnessMeanings[star.brightness] ?? entry.summary}`
      );
    } else if (star.brightness === 'Hãm' || star.brightness === 'Bất') {
      challenges.push(
        `${star.name} (${star.brightness} địa): ${entry.brightnessMeanings[star.brightness] ?? entry.summary}`
      );
    } else {
      strengths.push(`${star.name} (${star.brightness || 'Bình'}): ${entry.summary}`);
    }

    if (star.mutagen === 'Lộc' || star.mutagen === 'Quyền' || star.mutagen === 'Khoa') {
      strengths.push(`Hóa ${star.mutagen} đi cùng ${star.name} giúp gia tăng cát khí, thuận lợi và uy tín tại cung ${palace.name}.`);
    } else if (star.mutagen === 'Kỵ') {
      challenges.push(`Hóa Kỵ đồng cung với ${star.name} dễ tạo áp lực, thị phi hoặc sự cầu toàn quá mức ở phương diện ${palace.name.toLowerCase()}.`);
    }
    advice.push(entry.advice);
  }

  if (isVoChinhDieu) {
    const borrowedNames = oppositePalace.majorStars.map((s) => s.name).join(' – ');
    strengths.push(
      `Thế Vô Chính Diệu giúp đương số linh hoạt, dễ thích ứng hoàn cảnh${borrowedNames ? ` và hấp thu sinh khí từ ${borrowedNames} xung chiếu` : ''}.`
    );
    challenges.push(
      'Do không có chính tinh tọa thủ trực tiếp, lập trường ở cung này dễ bị tác động bởi môi trường bên ngoài và Tam Phương Tứ Chính.'
    );
    advice.push('Nên tìm môi trường ổn định, cộng sự đáng tin và dựa vào cát tinh hội chiếu để giữ vững phương hướng.');
  }

  const lucCatInPalace = palace.leftStars.filter((s) => s.type === 'minor');
  if (lucCatInPalace.length > 0) {
    strengths.push(
      `Hội tụ các sao trợ lực quý: ${lucCatInPalace.map((s) => s.name).join(', ')}, mang lại cơ hội và sự nâng đỡ đúng lúc.`
    );
  }

  const lucSatInPalace = palace.rightStars.filter((s) => s.type === 'minor');
  if (lucSatInPalace.length > 0) {
    challenges.push(
      `Có sát tinh tọa thủ (${lucSatInPalace.map((s) => s.name).join(', ')}), dễ phát sinh biến động nhanh, áp lực hoặc va chạm nếu nóng vội.`
    );
  }

  if (palace.tuanTrietBadges.length > 0) {
    challenges.push(
      `${palace.tuanTrietBadges.join(' & ')} án ngữ tạo bước chuyển hoặc sự chậm nhịp ban đầu trước khi ổn định.`
    );
    advice.push('Kiên nhẫn đi từng bước vững chắc; Tuần/Triệt cũng có tác dụng ngăn bớt sát tinh khi cần thiết.');
  }

  const triCat = surroundedPalaces.flatMap((sp) => sp.leftStars.filter((s) => s.type === 'minor')).map((s) => s.name);
  if (triCat.length > 0) {
    strengths.push(`Tam Phương Tứ Chính tiếp ứng thêm ${Array.from(new Set(triCat)).slice(0, 4).join(', ')}.`);
  }

  if (strengths.length === 0) {
    strengths.push(`Cung ${palace.name} tại ${palace.canChi} có nền khí ôn hòa, ít biến động cực đoan.`);
  }
  if (challenges.length === 0) {
    challenges.push('Không xuất hiện sát tinh nặng xung phá trực tiếp, cần duy trì kỷ luật để tránh tự mãn.');
  }
  if (advice.length === 0) {
    advice.push(`Chủ động bồi đắp giá trị cốt lõi tại cung ${palace.name} kết hợp quan sát các cung Tam Hợp.`);
  }

  // Deduplicate advice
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
      if (!entry) return null;
      const brightnessText =
        (star.brightness && entry.brightnessMeanings[star.brightness]) ||
        entry.brightnessMeanings['Bình'] ||
        entry.summary;
      return { star, entry, brightnessText };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const oppositePalace = chart.palaces[surrounded.opposite];
  const oppositeMajorFallback = isVoChinhDieu
    ? oppositePalace.majorStars
        .map((star) => {
          const entry = majorStarsDict[star.name];
          return entry ? { star, entry } : null;
        })
        .filter((item): item is NonNullable<typeof item> => item !== null)
    : [];

  const allAux = [...palace.leftStars, ...palace.rightStars];
  const notableMinorInterpretations = allAux
    .map((star) => {
      const entry = minorStarsDict[star.name];
      return entry ? { star, entry } : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const catCount = palace.leftStars.length + palace.majorStars.filter((s) => s.mutagen && s.mutagen !== 'Kỵ').length;
  const hungCount = palace.rightStars.length + palace.majorStars.filter((s) => s.mutagen === 'Kỵ').length;

  let synthesis = '';
  if (isVoChinhDieu) {
    const borrowed = oppositeMajorFallback.map((m) => m.star.name).join(' – ');
    synthesis = `Cung ${palace.name} thuộc cách Vô Chính Diệu tại ${palace.canChi}${
      borrowed ? `, mượn chính tinh xung chiếu từ cung ${oppositePalace.name} (${borrowed})` : ''
    }. Bản chất cung này linh hoạt, dễ thích ứng với môi trường và chịu ảnh hưởng mạnh từ Tam Phương Tứ Chính.`;
  } else {
    const names = palace.majorStars.map((s) => `${s.name}${s.brightness ? ` (${s.brightness})` : ''}`).join(' đồng cung ');
    synthesis = `Cung ${palace.name} đóng tại ${palace.canChi} có chính tinh ${names} tọa thủ. `;
    if (catCount > hungCount + 1) {
      synthesis += 'Cát tinh hội tụ nhiều hơn sát tinh, nền khí thuận hòa, dễ có quý nhân và cơ hội phát triển.';
    } else if (hungCount > catCount + 1) {
      synthesis += 'Có nhiều sát tinh hoặc sao áp lực đi kèm, đòi hỏi bản lĩnh rèn giũa và sự thận trọng để chuyển hung hóa cát.';
    } else {
      synthesis += 'Cát hung đan xen cân bằng, thành tựu phụ thuộc nhiều vào sự chủ động và thời vận từng đại vận.';
    }
  }

  if (palace.tuanTrietBadges.length > 0) {
    synthesis += ` Có ${palace.tuanTrietBadges.join(' & ')} án ngữ giúp điều tiết, chuyển hóa cục diện cung này.`;
  }

  const palaceScore = computePalaceScore(chart, palace);
  const narrative = buildPalaceNarrative(chart, palace, isVoChinhDieu, oppositePalace, surroundedPalaces);

  return {
    palace,
    palaceMeta,
    isVoChinhDieu,
    majorInterpretations,
    oppositeMajorFallback,
    notableMinorInterpretations,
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

  const hasStarIn = (palace: PalaceView, names: string[]) =>
    [...palace.majorStars, ...palace.leftStars, ...palace.rightStars].some((s) => names.includes(s.name));

  const clamp = (n: number) => Math.max(35, Math.min(96, Math.round(n)));

  let career = sQuan * 0.55 + sMenh * 0.3 + sDi * 0.15;
  if (hasStarIn(quan, ['Thiên Khôi', 'Thiên Việt', 'Văn Xương', 'Văn Khúc', 'Tử Vi', 'Thái Dương'])) career += 5;

  let wealth = sTai * 0.55 + sDien * 0.25 + sPhuc * 0.2;
  if (hasStarIn(tai, ['Lộc Tồn', 'Vũ Khúc', 'Thiên Phủ', 'Thái Âm'])) wealth += 5;
  if (tai.majorStars.some((s) => s.mutagen === 'Lộc') || tai.leftStars.some((s) => s.mutagen === 'Lộc')) wealth += 6;

  let love = sPhuThe * 0.6 + sPhuc * 0.2 + sMenh * 0.2;
  if (hasStarIn(phuThe, ['Hồng Loan', 'Thiên Hỷ', 'Đào Hoa'])) love += 5;
  if (hasStarIn(phuThe, ['Cô Thần', 'Quả Tú'])) love -= 5;

  let health = sTat * 0.5 + sPhuc * 0.3 + sMenh * 0.2;
  if (hasStarIn(tat, ['Thiên Lương', 'Giải Thần', 'Thiên Thọ', 'Thiên Phúc'])) health += 6;
  if (hasStarIn(tat, ['Thiên Nguyệt', 'Bệnh Phù'])) health -= 4;

  let network = sNo * 0.4 + sDi * 0.35 + sPhuMau * 0.25;
  if (hasStarIn(di, ['Thiên Khôi', 'Thiên Việt', 'Tả Phù', 'Hữu Bật', 'Ân Quang', 'Thiên Quý'])) network += 6;

  const items: Array<Omit<LifeAspectScore, 'level'>> = [
    {
      key: 'career',
      label: 'Sự nghiệp',
      score: clamp(career),
      summary: `Đánh giá từ cung Quan Lộc (${quan.canChi}) hợp chiếu Mệnh – Thiên Di.`,
      relatedPalaces: ['Quan Lộc', 'Mệnh', 'Thiên Di'],
    },
    {
      key: 'wealth',
      label: 'Tài lộc',
      score: clamp(wealth),
      summary: `Tổng hợp tài tinh tại Tài Bạch (${tai.canChi}) và Điền Trạch (${dien.canChi}).`,
      relatedPalaces: ['Tài Bạch', 'Điền Trạch', 'Phúc Đức'],
    },
    {
      key: 'love',
      label: 'Tình duyên',
      score: clamp(love),
      summary: `Dựa trên cung Phu Thê (${phuThe.canChi}) và nền tảng Phúc Đức.`,
      relatedPalaces: ['Phu Thê', 'Phúc Đức', 'Mệnh'],
    },
    {
      key: 'health',
      label: 'Sức khỏe',
      score: clamp(health),
      summary: `Phản ánh thể chất tại Tật Ách (${tat.canChi}) và sao giải ách.`,
      relatedPalaces: ['Tật Ách', 'Phúc Đức', 'Mệnh'],
    },
    {
      key: 'network',
      label: 'Quý nhân',
      score: clamp(network),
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
  const triMenhStars = new Set(
    surroundedMenh.all.flatMap((idx) => chart.palaces[idx]?.majorStars.map((s) => s.name) ?? [])
  );

  const patternNames: Array<{ name: string; description: string }> = [];

  if (menh.majorStars.length === 0) {
    patternNames.push({
      name: 'Mệnh Vô Chính Diệu',
      description: 'Tâm trí linh hoạt, thích ứng nhanh với môi trường; phát huy mạnh khi có Tuần/Triệt hoặc cát tinh hội chiếu.',
    });
  }

  if (['Tử Vi', 'Thiên Phủ', 'Vũ Khúc', 'Thiên Tướng'].filter((s) => triMenhStars.has(s)).length >= 2) {
    patternNames.push({
      name: 'Cách Cục Tử Phủ Vũ Tướng',
      description: 'Thiên hướng quản trị, ổn định, trọng chữ tín và có năng lực tổ chức nguồn lực bền vững.',
    });
  }

  if (['Thất Sát', 'Phá Quân', 'Tham Lang'].filter((s) => triMenhStars.has(s)).length >= 2) {
    patternNames.push({
      name: 'Cách Cục Sát Phá Tham',
      description: 'Khí phách tiên phong, ưa đổi mới, bứt phá mạnh mẽ qua thử thách và biến động thời cuộc.',
    });
  }

  if (['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'].filter((s) => triMenhStars.has(s)).length >= 2) {
    patternNames.push({
      name: 'Cách Cục Cơ Nguyệt Đồng Lương',
      description: 'Giỏi mưu lược, chuyên môn, tham mưu, giáo dục hoặc công nghệ; càng điềm tĩnh càng bền.',
    });
  }

  if (triMenhStars.has('Cự Môn') && triMenhStars.has('Thái Dương')) {
    patternNames.push({
      name: 'Cự Nhật Đồng Chiếu',
      description: 'Năng lực ngôn ngữ, truyền thông, biện luận sắc bén; phát triển tốt khi Thái Dương sáng sủa.',
    });
  }

  if (patternNames.length === 0) {
    patternNames.push({
      name: `Cách Cục ${menh.majorStars.map((s) => s.name).join(' – ') || 'Trung Hòa'}`,
      description: 'Cục diện kết hợp đặc trưng riêng của bộ chính tinh thủ Mệnh và thế Tam Hợp Mệnh – Tài – Quan.',
    });
  }

  const menhMajorsText =
    menh.majorStars.length > 0
      ? menh.majorStars
          .map((s) => {
            const d = majorStarsDict[s.name];
            return `${s.name}${s.brightness ? ` (${s.brightness})` : ''}${d ? `: ${d.personality}` : ''}`;
          })
          .join(' ')
      : `Mệnh đóng tại ${menh.canChi} thuộc Vô Chính Diệu, tính cách mềm dẻo, chịu ảnh hưởng rõ nét từ cung Thiên Di (${chart.palaces[surroundedMenh.opposite]?.canChi}).`;

  const elementAndHarmony = `${chart.thienBan.napAm} (${chart.thienBan.napAmElement}) phối hợp với ${chart.thienBan.fiveElementsClass} tạo nên thế ${chart.thienBan.elementRelation}. Lá số thuộc ${chart.thienBan.yinYangHarmony} (${chart.thienBan.yinYangNote}).`;

  const bodyPalaceAnalysis = `Cung An Thân cư ${than.name} (${than.canChi}) với Thân chủ ${chart.thienBan.bodyStar}. Từ sau tuổi 30 (hậu vận), trọng tâm hành động và thành tựu của đương số gắn liền với phương diện ${than.name.toLowerCase()}.`;

  const menhInterpretation = interpretPalace(chart, menh.index);
  const thanInterpretation = interpretPalace(chart, than.index);

  const strengths = Array.from(
    new Set([
      `${chart.thienBan.elementRelation} — nền tảng khí chất phù hợp để phát triển đường dài.`,
      ...menhInterpretation.narrative.strengths,
      ...thanInterpretation.narrative.strengths.slice(0, 1),
    ])
  ).slice(0, 4);

  const challenges = Array.from(
    new Set([...menhInterpretation.narrative.challenges, ...thanInterpretation.narrative.challenges.slice(0, 1)])
  ).slice(0, 4);

  const advice = Array.from(
    new Set([
      ...menhInterpretation.narrative.advice,
      `Chú trọng bồi dưỡng cung ${than.name} (cung An Thân) để hậu vận vững vàng.`,
    ])
  ).slice(0, 3);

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
        [...p.majorStars, ...p.leftStars, ...p.rightStars].some((s) => s.name === m.star)
      ) ?? yearlyPalace;

    let effect = '';
    if (m.mutagen === 'Lộc') {
      effect = `Kích hoạt cơ hội tài lộc, nhân duyên và dòng thu nhập mới liên quan đến cung ${hostPalace.name}.`;
    } else if (m.mutagen === 'Quyền') {
      effect = `Tăng trọng trách, quyền chủ động và khát vọng khẳng định vị thế tại phương diện ${hostPalace.name}.`;
    } else if (m.mutagen === 'Khoa') {
      effect = `Mang lại uy tín, quý nhân chỉ lối, thuận lợi học hành/chứng chỉ và giải tỏa vướng mắc ở cung ${hostPalace.name}.`;
    } else {
      effect = `Điểm cần lưu tâm trong năm tại cung ${hostPalace.name}: dễ có áp lực, hiểu lầm hoặc đòi hỏi sự tỉ mỉ cao.`;
    }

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

  // Build ordered 12 decadal timeline sorted by starting age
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
      return 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40';
    case 'Quyền':
      return 'bg-amber-500/20 text-amber-300 border-amber-400/40';
    case 'Khoa':
      return 'bg-sky-500/20 text-sky-300 border-sky-400/40';
    case 'Kỵ':
      return 'bg-rose-500/20 text-rose-300 border-rose-400/40';
    default:
      return '';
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
