import fortuneKnowledge from '@/data/tuvi/van-han.json';
import tuHoaKnowledge from '@/data/tuvi/tu-hoa.json';
import { describeStar, interpretReadingPalace, natalStars } from './tuvi-interpreter';
import { getSurroundedIndices } from './tuviEngine';
import type { PalaceView, TuViChartData } from './tuviTypes';

export const ANNUAL_STAR_NAMES = Object.keys(fortuneKnowledge.annual);
const annualMeanings = fortuneKnowledge.annual as Record<string, string>;
const monthlyActions = fortuneKnowledge.monthly as Record<string, string>;
const allStars = (palace: PalaceView) => [...palace.majorStars, ...palace.leftStars, ...palace.rightStars];
const annualShort = fortuneKnowledge.annualShort as Record<string, string>;
const transformationShort: Record<string, string> = {
  Lộc: 'tận dụng cơ hội vừa sức và giữ một phần nguồn thu.',
  Quyền: 'chủ động nhận việc trong phạm vi quyền hạn rõ ràng.',
  Khoa: 'dùng chuyên môn và thông tin đã kiểm chứng để quyết định.',
  Kỵ: 'làm rõ điều đang bận lòng và tránh quyết định lúc căng thẳng.',
};
const annualAt = (palace: PalaceView) => allStars(palace).filter(star => star.isYearly && (ANNUAL_STAR_NAMES.includes(star.name) || star.mutagen));

export function getDecadalReading(chart: TuViChartData, palaceIndex: number) {
  const reading = interpretReadingPalace(chart, palaceIndex);
  const { palace } = reading;
  const around = getSurroundedIndices(palace.index);
  const triads = [chart.palaces[around.triadA], chart.palaces[around.triadB]];
  const years = palace.decadalRange.map(age => chart.thienBan.lunarYear + age - 1);
  const majorText = palace.majorStars.length ? palace.majorStars.map(describeStar).join(' và ')
    : `Vô Chính Diệu, đọc cùng ${reading.borrowedStars.map(describeStar).join(' và ') || 'các cung hội chiếu'}`;
  return {
    palace, years, reading,
    paragraphs: [
      `Đại vận ${palace.decadalRange[0]}–${palace.decadalRange[1]} tuổi âm (khoảng ${years[0]}–${years[1]}) đi qua cung ${palace.name} tại ${palace.canChi}, với ${majorText}. ${reading.topic.opening} Đây là chủ đề để nhìn lại lựa chọn và cách sử dụng nguồn lực trong cả giai đoạn, không phải dự báo một sự kiện bắt buộc.`,
      `Hai cung tam hợp là ${triads.map(host => `${host.name} tại ${host.canChi} (${host.majorStars.map(describeStar).join(', ') || 'Vô Chính Diệu'})`).join(' và ')}. ${reading.core[1]} ${palace.tuanTrietBadges.length ? `${palace.tuanTrietBadges.join(' và ')} tại cung Đại vận nhắc bạn dành thời gian điều chỉnh trước khi mở rộng kế hoạch.` : 'Những nguồn hỗ trợ này cần được khai thác bằng kỹ năng và sự phối hợp thực tế.'}`,
    ],
  };
}

export function getFortuneDetails(chart: TuViChartData) {
  const annualStars = ANNUAL_STAR_NAMES.flatMap(name => chart.palaces.flatMap(palace => {
    const star = allStars(palace).find(item => item.isYearly && item.name === name);
    return star ? [{ star, palace, effect: `${annualMeanings[name]} ${monthlyActions[palace.name]}` }] : [];
  }));
  const transformations = chart.thienBan.yearlyMutagen.flatMap(entry => {
    const palace = chart.palaces.find(host => natalStars(host).some(star => star.name === entry.star));
    if (!palace || !entry.mutagen) return [];
    return [{ ...entry, palace, effect: tuHoaKnowledge[entry.mutagen].cung[palace.name as keyof typeof tuHoaKnowledge.Lộc.cung] }];
  });
  const current = chart.palaces.find(palace => palace.isCurrentDecadal);
  const currentScore = current ? interpretReadingPalace(chart, current.index).palaceScore : 60;
  const months = [...chart.palaces].sort((a,b) => a.monthlyFortune - b.monthlyFortune).map(palace => {
    const reading = interpretReadingPalace(chart, palace.index);
    const around = getSurroundedIndices(palace.index);
    const localAnnual = annualAt(palace);
    const projectedAnnual = [around.triadA, around.triadB, around.opposite].flatMap(index => annualAt(chart.palaces[index]));
    const delta = (stars: typeof localAnnual) => stars.reduce((total, star) => total + (star.mutagen === 'Kỵ' ? -4 : star.mutagen ? 3 : star.diemCatHung), 0);
    const score = Math.max(20, Math.min(95, Math.round(reading.palaceScore + delta(localAnnual) * 2 + delta(projectedAnnual) * 0.5 + (currentScore - 60) * 0.15)));
    const level = score >= 72 ? 'Thuận lợi' : score >= 52 ? 'Bình hòa' : 'Cần thận trọng';
    const majors = palace.majorStars.length ? palace.majorStars : reading.borrowedStars;
    const evidence = `${palace.majorStars.length ? '' : 'Vô Chính Diệu · mượn '}${majors.map(describeStar).join(' và ') || 'các cung hội chiếu'}`;
    const trigger = localAnnual.find(star => star.mutagen === 'Kỵ') ?? localAnnual[0];
    return {
      month: palace.monthlyFortune, palace, score, level,
      tone: score >= 72 ? 'positive' : score >= 52 ? 'neutral' : 'caution',
      evidence, annual: localAnnual,
      lines: [monthlyActions[palace.name], trigger
        ? `${trigger.name}${trigger.mutagenSource ? ` của ${trigger.mutagenSource}` : ''} nhắc bạn ${trigger.mutagen ? transformationShort[trigger.mutagen] : annualShort[trigger.name]}`
        : palace.tuanTrietBadges.length ? `${palace.tuanTrietBadges.join(' và ')} nhắc bạn dành thời gian kiểm tra trước khi chốt việc.`
          : !palace.majorStars.length ? 'Vô Chính Diệu cần linh hoạt trước thay đổi và giữ tiêu chí quyết định rõ ràng.' : majors.some(star=>star.brightnessShort === 'H') ? 'Chính tinh Hãm cần một lộ trình vừa sức và phản hồi sớm từ người có kinh nghiệm.' : 'Nền chính tinh là điểm tựa để tích lũy kỹ năng và theo đuổi mục tiêu đều đặn.'],
    };
  });
  return { annualStars, transformations, months,
    currentDecadalIndex: current?.index ?? null,
    minor: chart.palaces.find(palace => palace.isAgePalace)!,
    yearly: chart.palaces.find(palace => palace.isYearlyPalace)!,
    timeline: [...chart.palaces].sort((a,b) => a.decadalStart - b.decadalStart),
  };
}
