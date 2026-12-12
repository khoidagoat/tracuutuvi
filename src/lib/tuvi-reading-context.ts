import stages from '@/data/tuvi/nhip-song-hien-tai.json';
import type { CurrentLifeContext, TuViChartData } from './tuviTypes';

const EXPLANATIONS: [RegExp, string][] = [
  [/Vô Chính Diệu/u, 'cung không có chính tinh riêng, cần xem thêm các sao ở cung đối diện'],
  [/Tam Phương Tứ Chính/u, 'cung đang xét cùng hai cung tam hợp và cung đối diện góp ảnh hưởng'],
  [/Tuần(?:\s*(?:\/|và|–|-)\s*Triệt)?/u, 'nhịp ban đầu có thể chậm hoặc phải điều chỉnh, nên cần kiểm tra trước khi tiến tiếp'],
  [/Triệt/u, 'thường gợi việc phải dừng, sửa hoặc thay cách làm trước khi ổn định'],
  [/Hóa Kỵ/u, 'dễ vướng lo nghĩ, hiểu lầm hoặc việc phải làm lại'],
  [/Hóa Lộc/u, 'gợi cơ hội tiếp nhận nguồn lực và chia sẻ lợi ích'],
  [/Hóa Quyền/u, 'gợi quyền chủ động đi cùng trách nhiệm'],
  [/Hóa Khoa/u, 'gợi khả năng tháo gỡ bằng học hỏi, chuyên môn và thông tin rõ ràng'],
  [/Lộc Mã/u, 'Lộc đi với Thiên Mã, gợi nguồn lực gắn với đi lại hoặc giao thương'],
];

/** Explain the first mention in each paragraph without adding another sentence. */
export function explainTuViTerms(text: string): string {
  let result = text;
  for (const [pattern, meaning] of EXPLANATIONS) {
    const match = pattern.exec(result);
    if (!match) continue;
    const following = result.slice(match.index + match[0].length);
    if (/^\s*(?:\(|[,—–]\s*(?:tức|nghĩa là|cung không|cần hiểu)|, tức)/u.test(following)) continue;
    // A combined Tuần/Triệt explanation already covers Triệt.
    if (match[0] === 'Triệt' && /Tuần(?:\/| và | – )Triệt\s*\(/u.test(result)) continue;
    result = result.slice(0, match.index) + `${match[0]} (${meaning})` + following;
  }
  return result;
}

export function getCurrentLifeContext(chart: TuViChartData, scope = 'Tổng quan'): CurrentLifeContext {
  const { nominalAge: age, viewYear: year } = chart.thienBan;
  const current = chart.palaces.find(palace => palace.isCurrentDecadal && age >= palace.decadalRange[0] && age <= palace.decadalRange[1]);
  if (age < 1) return { title: 'Nhịp sống & Trạng thái hiện tại', age, year, decadalRange: null, decadalPalace: null, text: `Năm xem ${year} nằm trước năm sinh âm lịch nên chưa có bối cảnh tuổi hiện tại để diễn giải. Hãy chọn năm xem từ năm sinh trở đi để đọc phần nhịp sống.` };
  const stage = stages.ages.find(item => age >= item.min && age <= item.max)!;
  const decadeMeaning = current ? stages.decades[current.name as keyof typeof stages.decades] : '';
  const phase = current
    ? `Đại vận ${current.decadalRange[0]}–${current.decadalRange[1]} tuổi đang đi qua ${current.name}, tức giai đoạn mười năm có thêm trọng tâm về ${decadeMeaning}.`
    : 'Tuổi đang xem chưa nằm trong các mốc Đại vận hiển thị, vì vậy chưa gán một chủ đề mười năm cho giai đoạn này.';
  const scoped = scope === 'Tổng quan' ? stage.overview : stage.scopes[scope as keyof typeof stage.scopes] ?? stage.overview;
  const perspective = scope === 'Tổng quan' ? ' Đây là bối cảnh để nhìn lại lựa chọn hiện nay, rồi mới cân nhắc hướng dài hạn; mức độ đúng với trải nghiệm cần được đối chiếu với hoàn cảnh thực tế.' : '';
  return { title: 'Nhịp sống & Trạng thái hiện tại', age, year, decadalRange: current?.decadalRange ?? null, decadalPalace: current?.name ?? null,
    text: `Ở tuổi ${age} âm lịch trong năm ${year}, ${scoped} ${phase}${perspective}` };
}
