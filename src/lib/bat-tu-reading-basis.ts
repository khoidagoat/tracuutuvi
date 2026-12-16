import profiles from '@/data/battu/day-masters.json';
import godMeanings from '@/data/battu/ten-gods.json';
import { formatVN } from './bat-tu-engine';
import { BRANCHES, STEMS, STEM_ELEMENTS, ELEMENTS } from './bat-tu-rules';
import type { BatTuChart, LuckCycle, Transit } from './bat-tu-types';
import type { ReadingBasis, ReadingEvidence, ReadingSource } from './reading-basis-types';

const labels=['Năm','Tháng','Ngày','Giờ'];
export function buildBatTuReadingBasis(chart:BatTuChart,id:string,annual:Transit,cycle:LuckCycle|null):ReadingBasis{
  const {pillars:p,balance:b,dayMaster:master}=chart;
  const sources=(indices:number[]):ReadingSource[]=>indices.map(pillarIndex=>({system:'battu',pillarIndex,value:p[pillarIndex].name,origin:'natal'}));
  const all=sources([0,1,2,3]);
  const sorted=Object.entries(b.gods).sort((a,c)=>c[1]-a[1]);
  const dominant=sorted[0][0] as keyof typeof godMeanings;
  const profile=profiles[master];
  const entries:ReadingEvidence[]=[
    {id:'day',title:'Nhật Chủ và cung gắn bó',observation:`Trụ Ngày ${p[2].name}, Nhật Chủ ${STEMS[master]} ${STEM_ELEMENTS[master]}, Địa Chi ${BRANCHES[p[2].branch]}.`,interpretation:`${profile.nature} Khi bước vào quan hệ gần gũi, ${profile.relationship.charAt(0).toLocaleLowerCase('vi')+profile.relationship.slice(1)}`,tone:'context',sources:sources([2])},
    {id:'season',title:'Mùa sinh và chỗ dựa của Nhật Chủ',observation:`Sinh trong tháng Tiết Khí ${p[1].name}, bản khí ${STEMS[p[1].hidden[0].stem]} mang ${p[1].hidden[0].god}. Có gốc ${STEM_ELEMENTS[master]} ở ${b.roots} trụ, thuộc ${b.strength}.`,interpretation:b.strength==='Thân Nhược'?`Khí mùa và các lực tiêu hao khiến ${STEM_ELEMENTS[master]} cần được nâng đỡ thêm. ${b.roots?'Có gốc giúp duy trì sự bền bỉ, nhưng chưa đủ để xem mọi trách nhiệm đều vừa sức.':'Nhật Chủ không có gốc cùng hành trong bốn Chi, nên môi trường nâng đỡ và nền kỹ năng ổn định càng đáng chú ý.'}`:b.strength==='Thân Vượng'?`Nhật Chủ có lực nâng đỡ rõ. ${b.roots>=2?'Gốc khí trải ở nhiều trụ giúp giữ lập trường, đồng thời dễ làm việc đổi cách nhìn trở nên chậm.':'Lực nâng đỡ không tập trung hoàn toàn ở gốc khí, nên vẫn cần phân biệt sự tự tin với sức bền thực tế.'}`:'Lực nâng đỡ và tiêu hao tương đối cân bằng. Mùa sinh và nguồn lực cụ thể vẫn quyết định lúc nào nên tiến thêm, lúc nào cần giữ nền.',tone:'context',sources:all}
  ];
  const godEntries=sorted.slice(0,3).map(([god],index):ReadingEvidence=>{
    const g=god as keyof typeof godMeanings;
    const visible=p.flatMap((pillar,i)=>i!==2&&pillar.god===god?[i]:[]);
    const hidden=p.flatMap((pillar,i)=>pillar.hidden.some(h=>h.god===god)?[i]:[]);
    return {id:`god-${index}`,title:`${god} và nơi biểu lộ`,observation:`${god}${visible.length?` lộ ở Thiên Can trụ ${visible.map(i=>labels[i]).join(', ')}`:' không lộ ở các Thiên Can ngoài Nhật Chủ'}${hidden.length?`, có trong Tàng Can của trụ ${hidden.map(i=>labels[i]).join(', ')}`:''}.`,interpretation:`${godMeanings[g].nature} ${visible.length?'Động lực này dễ thể hiện thành cách hành động và điều người khác nhận thấy.':'Động lực thiên về phần kín, có thể chỉ rõ hơn khi đã thân hoặc hoàn cảnh thực sự đòi hỏi.'} ${godMeanings[g].pressure}`,tone:'context',sources:sources([...new Set([...visible,...hidden])])};
  });
  const ordered=ELEMENTS.toSorted((x,y)=>b.raw[y]-b.raw[x]);
  const balanceEntry:ReadingEvidence={id:'balance',title:'Phần nổi trội và hướng điều hòa',observation:`${ordered[0]} chiếm ${b.percentages[ordered[0]].toFixed(1)}%, ${ordered[4]} chiếm ${b.percentages[ordered[4]].toFixed(1)}%. Dụng Thần ${b.useful}, Hỷ Thần ${b.favorable.join(', ')||b.useful}.`,interpretation:`${b.strength==='Thân Nhược'?'Ưu tiên hành nâng đỡ giúp giảm tình trạng phải cố đáp ứng khi nội lực chưa đủ.':b.strength==='Thân Vượng'?'Ưu tiên hành giúp biểu đạt nội lực, để sự chủ động chuyển thành đóng góp thay vì giữ thành áp lực.':'Mức cân bằng phù hợp với việc bổ sung phần đang thiếu, đồng thời tránh làm phần mạnh thêm lấn át.'} Một hành hiện diện ít vẫn cần được xét theo vai trò với Nhật Chủ.`,tone:'context',sources:all};
  const relationships:ReadingEvidence[]=chart.relations.map((r,i)=>({id:`relation-${i}`,title:r.kind,observation:`${r.kind} ${r.names.join(' – ')} tại trụ ${r.positions.map(i=>labels[i]).join(', ')}.`,interpretation:r.effect,tone:/Xung|Hình|Hại|Phá/.test(r.kind)?'pressure':'support',sources:sources(r.positions)}));
  let chosen:ReadingEvidence[];
  if(id==='ngu-hanh')chosen=[entries[1],balanceEntry,...godEntries.slice(0,1)];
  else if(id==='tinh-cach')chosen=[...godEntries,...relationships.slice(0,4)];
  else if(id==='su-nghiep')chosen=[entries[1],...godEntries,balanceEntry];
  else if(id==='tinh-cam')chosen=[entries[0],...godEntries.filter(e=>/Tài|Quan|Sát/.test(e.title)),...relationships.filter(e=>e.sources.some(s=>s.pillarIndex===2))];
  else if(id==='van-trinh'){
    const year=new Date(annual.startAt).getUTCFullYear();
    chosen=[{id:'annual',title:`Nhịp năm ${year}`,observation:`Lưu Niên ${annual.pillar.name}, ${annual.pillar.god}, từ ${formatVN(annual.startAt)} đến trước ${formatVN(annual.endAt)}.`,interpretation:`${annual.text} ${annual.relations.slice(0,3).map(r=>`${r.kind} ${r.names.join(' – ')}. ${r.effect}`).join(' ')}`,tone:annual.pressure?'pressure':annual.favorable?'support':'context',sources:[{system:'battu',pillarIndex:5,value:annual.pillar.name,year,origin:'annual'}]},cycle?{id:'cycle',title:'Đại Vận đang chọn',observation:`Đại Vận ${cycle.pillar.name} bắt đầu ${formatVN(cycle.startAt)}, mang ${cycle.pillar.god}.`,interpretation:`Chu kỳ này đưa thêm sắc thái ${cycle.pillar.god} vào cách phát triển của ${STEMS[master]} ${STEM_ELEMENTS[master]}. Những lựa chọn trong năm cần được xét cùng sức lực và hoàn cảnh của giai đoạn mười năm ấy.`,tone:'context',sources:[{system:'battu',pillarIndex:4,value:cycle.pillar.name,origin:'cycle'}]}:{...entries[1],id:'before-cycle',title:'Giai đoạn trước khởi vận'}];
  }else chosen=[...entries,...godEntries.slice(0,2)];
  if(chosen.length<2)chosen.push(entries[1]);
  const name=chart.input.fullName||'Đương số';
  const common=`${name} mang ${STEMS[master]} ${STEM_ELEMENTS[master]} nhưng sinh ở tháng ${p[1].name}, nên khí chất cần được nhìn cùng ${b.strength.toLocaleLowerCase('vi')} và nền ${b.roots} trụ có gốc cùng hành.`;
  const expressions=godEntries.slice(0,2).map(e=>`${e.observation} ${e.interpretation}`).join(' ');
  const dayLinks=relationships.filter(e=>e.sources.some(s=>s.pillarIndex===2));
  const paragraphs:Record<string,string[]>={
    'tong-quan':[`${common} ${godMeanings[dominant].contrast}`],
    'ngu-hanh':[`Lệnh tháng ${p[1].name} tạo nền ${b.season}, trong khi hành nổi trội là ${ordered[0]} và hành hiện diện ít hơn là ${ordered[4]}. ${balanceEntry.interpretation}`],
    'tinh-cach':[expressions,relationships.length?relationships.slice(0,2).map(e=>`${e.observation} ${e.interpretation}`).join(' '):`${common} Khác biệt nội tâm cần được nhìn ở cách các Thập Thần bộc lộ, thay vì gán một xung đột không có trong bốn trụ.`],
    'su-nghiep':[`${common} ${godMeanings[dominant].work} ${godEntries[0].observation} ${godEntries[0].interpretation}`],
    'tinh-cam':[`Bản khí của cung gắn bó ${BRANCHES[p[2].branch]} là ${STEMS[p[2].hidden[0].stem]}, mang ${p[2].hidden[0].god}. ${godMeanings[p[2].hidden[0].god as keyof typeof godMeanings].relationship} ${dayLinks.length?dayLinks.slice(0,2).map(e=>`${e.observation} ${e.interpretation}`).join(' '):`Cung Ngày chưa bị tổ hợp Hợp – Xung chính tác động trực tiếp, nên cần chú ý hơn nhu cầu ${godMeanings[dominant].keyword} trong cách gắn bó.`}`],
    'van-trinh':chosen.map(e=>`${e.observation} ${e.interpretation}`)
  };
  return {paragraphs:paragraphs[id]||[common],entries:chosen};
}
