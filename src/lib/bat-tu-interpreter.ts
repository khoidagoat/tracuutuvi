import profiles from '@/data/battu/day-masters.json';
import applications from '@/data/battu/elements.json';
import godMeanings from '@/data/battu/ten-gods.json';
import { buildBatTuReadingBasis } from './bat-tu-reading-basis';
import { ageText, annualTransits, formatVN, transitFor } from './bat-tu-engine';
import { BRANCHES, ELEMENTS, STEMS, STEM_ELEMENTS } from './bat-tu-rules';
import type { BatTuChart, BatTuReport, BatTuSection } from './bat-tu-types';

export function generateBatTuReport(chart: BatTuChart, viewYear: number, selectedCycleIndex?: number | null): BatTuReport {
  const {annual,months}=annualTransits(chart,viewYear);
  const defaultCycle=chart.cycles.find(c=>c.startAt<=annual.startAt&&c.endAt>annual.startAt)||null;
  const selectedCycle=selectedCycleIndex===null?null:selectedCycleIndex===undefined?defaultCycle:chart.cycles.find(c=>c.index===selectedCycleIndex)||null;
  const {balance:b,pillars:p,dayMaster:master}=chart;
  const name=chart.input.fullName.trim()||'Đương số';
  const profile=profiles[master];
  const own=STEM_ELEMENTS[master];
  const ordered=ELEMENTS.toSorted((a,c)=>b.raw[c]-b.raw[a]);
  const gods=Object.entries(b.gods).sort((a,c)=>c[1]-a[1]);
  const dominant=gods[0][0] as keyof typeof godMeanings;
  const next=gods[1][0] as keyof typeof godMeanings;
  const strength=b.strength==='Thân Vượng'
    ? 'Nội lực tương đối dồi dào, dễ tự quyết và giữ lập trường. Khi bị cản trở, sự kiên định có thể thành cứng nhắc, nên dành chỗ cho phản hồi và kết quả thực tế.'
    :b.strength==='Thân Nhược'
      ? 'Sức nâng đỡ cho Nhật Chủ còn mỏng so với phần phải đáp ứng bên ngoài. Khi được làm việc trong môi trường có nhịp rõ ràng và sự hỗ trợ đáng tin, khả năng bền bỉ sẽ dễ bộc lộ hơn.'
      :'Lực nâng đỡ và lực tiêu hao tương đối cân bằng. Khả năng thích nghi là ưu thế, nhưng vẫn cần nhận ra khi nào nên tiến lên và khi nào nên củng cố nền tảng.';
  const relationTexts=chart.relations.slice(0,6).map(r=>`${r.kind} ${r.names.join(' – ')} tại ${r.positions.map(i=>['trụ Năm','trụ Tháng','trụ Ngày','trụ Giờ'][i]).join(', ')}. ${r.effect}`);
  const spouseRelations=chart.relations.filter(r=>r.positions.includes(2));
  const partnerGods=chart.input.gender==='male'?['Thiên Tài','Chính Tài']:['Thất Sát','Chính Quan'];
  const partnerLocations=p.flatMap((pillar,i)=>[...(partnerGods.includes(pillar.god)&&i!==2?[`Can ${STEMS[pillar.stem]} tại trụ ${['Năm','Tháng','Ngày','Giờ'][i]}`]:[]),...pillar.hidden.filter(h=>partnerGods.includes(h.god)).map(h=>`${STEMS[h.stem]} ẩn trong ${BRANCHES[pillar.branch]}`)]);
  const cycle=selectedCycle?transitFor(chart,selectedCycle.pillar.index,'Đại Vận',selectedCycle.startAt,selectedCycle.endAt):null;
  const useful=applications[b.useful];
  const careerGods=gods.filter(([g])=>/Tài|Quan|Sát|Thực|Thương|Ấn/.test(g)).slice(0,3).map(([g])=>g as keyof typeof godMeanings);
  const sections:Omit<BatTuSection,'readingBasis'>[]=[
    {id:'tong-quan',title:'Tổng quan Mệnh cục & Khí chất Nhật Chủ',paragraphs:[
      `${name} mang Nhật Chủ ${STEMS[master]} ${own}, tức Thiên Can của ngày sinh. ${profile.nature}`,
      `Mệnh cục nghiêng về ${b.strength.toLocaleLowerCase('vi')}. ${strength}`,
      `Lệnh tháng ${BRANCHES[p[1].branch]} lấy ${p[1].hidden[0].god} làm trọng tâm khí chất. ${p[1].hidden.some(h=>p.some((other,i)=>i!==2&&other.stem===h.stem))?'Khí của tháng có Thiên Can cùng xuất hiện bên ngoài, nên động lực bên trong thường dễ biểu hiện thành lựa chọn rõ ràng.':'Khí của tháng thiên về phần ẩn, nên cần thêm thời gian và hoàn cảnh phù hợp để bộc lộ.'} ${dominant} là sắc thái nổi bật, bên cạnh ${next}. ${godMeanings[dominant].nature} ${godMeanings[next].contrast}`
    ],strengths:[profile.strength,`Có gốc ${own} ở ${b.roots} trụ, giúp nhận ra nơi nội lực được giữ lại thay vì chỉ nhìn vào biểu hiện bên ngoài.`],cautions:[profile.pressure]},
    {id:'ngu-hanh',title:'Cân bằng Ngũ Hành & Dụng Thần',paragraphs:[
      `${ordered[0]} nổi trội nhất trong mệnh cục, còn ${ordered[4]} hiện diện ít hơn. Lệnh tháng thiên về ${b.season}, tạo nền khí hậu cho cách các hành nâng đỡ hoặc tiêu hao nhau. Ít một hành không đồng nghĩa phải bù thật nhiều hành đó.`,
      `Dụng Thần được gợi về ${b.useful}, là hướng ưu tiên giúp mệnh cục điều hòa. ${b.strength==='Thân Nhược'?`${b.useful} nuôi dưỡng ${own}, giúp giảm cảm giác phải gồng sức trước yêu cầu bên ngoài.`:b.strength==='Thân Vượng'?`${b.useful} mở lối cho nội lực ${own} được biểu đạt thành kết quả, giảm xu hướng giữ lực quá chặt.`:'Mức cân bằng hiện có phù hợp với việc bổ sung phần đang thiếu, đồng thời tránh làm phần mạnh thêm lấn át.'}`,
      `Hỷ Thần ${b.favorable.join(', ')||b.useful} là phần hỗ trợ thêm. Kỵ Thần ${b.unfavorable.join(', ')||'không nổi trội'} chỉ phương diện dễ gây mất cân bằng nếu đẩy quá mức. ${useful.environment}`
    ],strengths:[`Màu sắc có thể tham khảo ${useful.colors}, phương ${useful.direction}. Chọn theo sự thoải mái và điều kiện sống thực tế.`,useful.work],cautions:['Các lựa chọn về môi trường, nghề nghiệp và màu sắc nên hỗ trợ năng lực sẵn có, không thay thế việc đánh giá sức khỏe, chuyên môn và hoàn cảnh.']},
    {id:'tinh-cach',title:'Tính cách, Tư duy & Hợp – Xung',paragraphs:[
      `${name} dễ bộc lộ mặt ${godMeanings[dominant].keyword} của ${dominant}. ${godMeanings[dominant].nature}`,
      `Mặt ${next} bổ sung một nhu cầu khác. ${godMeanings[next].contrast} Khi hai động lực cùng mạnh, quyết định có thể chậm lại vì phải cân nhắc cả mong muốn riêng lẫn điều đang được kỳ vọng.`,
      ...(relationTexts.length?relationTexts:['Tứ Trụ không xuất hiện tổ hợp Hợp – Xung chính đang xét. Điều này không loại bỏ khác biệt nội tâm, mà cho thấy cần đọc nhiều hơn ở sức mạnh Nhật Chủ và các Thập Thần.'])
    ],strengths:[godMeanings[dominant].work],cautions:[godMeanings[dominant].pressure]},
    {id:'su-nghiep',title:'Sự nghiệp & Tài lộc',paragraphs:[
      `${careerGods.map(g=>`${g} thiên về ${godMeanings[g].keyword}`).join('. ')}. Sự phối hợp này gợi cách ${name} xây dựng chỗ đứng qua năng lực và trách nhiệm, thay vì chỉ nhìn vào một dấu hiệu tài lộc đơn lẻ.`,
      ...careerGods.map(g=>`${g}. ${godMeanings[g].work}`),
      b.strength==='Thân Nhược'?'Khi nguồn lực còn mỏng, cơ hội nhiều chưa chắc đã dễ giữ. Nên chọn phạm vi trách nhiệm vừa sức và nền thu nhập có thể duy trì, tránh để mong muốn tiến nhanh đẩy mức rủi ro vượt khả năng chịu đựng.':'Nội lực có thể tạo lợi thế khi cần chủ động. Sự tự tin vẫn cần đi cùng kỷ luật về nguồn lực, khả năng hợp tác và giới hạn rủi ro, nhất là lúc kết quả tốt khiến kỳ vọng tăng nhanh.'
    ],strengths:[useful.work],cautions:[godMeanings[careerGods[0]].pressure,'Tài tinh mô tả cách tiếp cận giá trị và nguồn lực, không xác nhận mức thu nhập hay kết quả đầu tư.']},
    {id:'tinh-cam',title:'Tình cảm & Gia đạo',paragraphs:[
      `Cung Phu Thê nằm tại ${BRANCHES[p[2].branch]}, Địa Chi của trụ Ngày. Bản khí ${STEMS[p[2].hidden[0].stem]} mang sắc thái ${p[2].hidden[0].god}. ${godMeanings[p[2].hidden[0].god as keyof typeof godMeanings].relationship}`,
      partnerLocations.length?`${partnerGods.join(' và ')} hiện diện qua ${partnerLocations.join(', ')}. Những dấu hiệu này gợi cách quan hệ gắn với kỳ vọng về sự hỗ trợ, trách nhiệm và cảm giác được trân trọng.`:`${partnerGods.join(' và ')} không lộ rõ trong bốn trụ. Điều này không đồng nghĩa thiếu duyên, mà khía cạnh tình cảm cần được đọc thêm qua vận và cách hai người xây dựng sự gắn bó.`,
      spouseRelations.length?spouseRelations.slice(0,3).map(r=>`${r.kind} ${r.names.join(' – ')} chạm trụ Ngày. ${r.effect}`).join(' '):'Trụ Ngày không bị các tổ hợp chính đang xét tác động trực tiếp. Sự bền vững vẫn dựa nhiều vào khả năng chia sẻ nhu cầu và điều chỉnh kỳ vọng theo hoàn cảnh.',
      'Dù đang tìm hiểu hay đã gắn bó lâu dài, điều đáng quan sát là mức an tâm khi trao đổi khác biệt, cách giữ ranh giới với gia đình và sự nhất quán giữa lời nói với lựa chọn.'
    ],strengths:[`${profile.relationship}`],cautions:[b.strength==='Thân Vượng'?'Cần giữ chỗ cho lựa chọn riêng của người kia, tránh biến sự quan tâm thành quyết định thay.':'Đừng vì muốn được chấp nhận mà giữ kín nhu cầu của mình quá lâu. Sự chia sẻ rõ ràng giúp quan hệ bớt chênh lệch.']},
    {id:'van-trinh',title:`Đại Vận đang chọn & Vận trình năm ${viewYear}`,paragraphs:[
      `Khởi vận vào khoảng ${ageText(chart.startAge)}, tính đến mốc ${chart.luckBoundary.name}. Chiều vận ${chart.direction===1?'thuận':'nghịch'}.`,
      selectedCycle&&cycle?`Đại Vận ${selectedCycle.pillar.name} từ ${formatVN(selectedCycle.startAt)} đến trước ${formatVN(selectedCycle.endAt)}, mang ${cycle.pillar.god} trên Thiên Can. ${cycle.text} ${cycle.relations.slice(0,3).map(r=>`${r.kind} ${r.names.join(' – ')}. ${r.effect}`).join(' ')}`:'Chưa bước vào Đại Vận đầu tiên tại đầu năm đang xem. Giai đoạn này nên ưu tiên nền tảng phát triển phù hợp tuổi, không gán tính chất của một chu kỳ chưa bắt đầu.',
      `Lưu Niên ${annual.pillar.name} bắt đầu từ Lập Xuân ${formatVN(annual.startAt)}. ${annual.text} ${annual.relations.slice(0,3).map(r=>`${r.kind} ${r.names.join(' – ')}. ${r.effect}`).join(' ')}`,
      'Các tháng phía dưới được chia theo Tiết lệnh, từ Lập Xuân đến trước Lập Xuân năm sau. Tháng thuận có thể đi cùng sức ép, nên đọc cả phần hỗ trợ và phần cần lưu tâm.'
    ],strengths:months.filter(m=>m.favorable).slice(0,4).map(m=>`${m.label}, ${m.pillar.name}. ${m.text}`),cautions:months.filter(m=>m.pressure).slice(0,4).map(m=>`${m.label}, ${m.pillar.name}. ${m.text}`)}
  ];
  const detailedSections=sections.map(section=>{
    const readingBasis=buildBatTuReadingBasis(chart,section.id,annual,selectedCycle);
    return {...section,readingBasis,paragraphs:[section.paragraphs[0],...readingBasis.paragraphs,...section.paragraphs.slice(1)]};
  });
  return {sections:detailedSections,selectedCycle,annual,months};
}
