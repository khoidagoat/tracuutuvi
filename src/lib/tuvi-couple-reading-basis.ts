import { buildPalaceReadingBasis } from './tuvi-reading-basis';
import { coupleBehavior } from './tuvi-couple-narrative';
import { influenceFor } from './tuvi-couple-voices';
import type { BehaviorContext } from './tuvi-couple-voices';
import type { CrossTransformation, getCoupleYearRhythm } from './tuvi-couple';
import type { TuViChartData } from './tuviTypes';
import type { ReadingBasis, ReadingEvidence } from './reading-basis-types';

const chapters:Record<string,string[]>={overview:['Mệnh','Phu Thê'],personality:['Mệnh','Phu Thê'],finance:['Tài Bạch','Quan Lộc'],family:['Điền Trạch','Phúc Đức','Tử Nữ'],advice:['Mệnh','Phu Thê']};
export function buildCoupleReadingBasis(id:string,a:TuViChartData,b:TuViChartData,cross:CrossTransformation[],rhythms:ReturnType<typeof getCoupleYearRhythm>[]):ReadingBasis{
  const names=`${a.thienBan.fullName} và ${b.thienBan.fullName}`;
  const sameName=a.thienBan.fullName===b.thienBan.fullName;
  const display=(side:number)=>`${[a,b][side].thienBan.fullName}${sameName?` (người ${side===0?'A':'B'})`:''}`;
  if(id==='advice'){
    const concerns=cross.filter(c=>c.mutagen==='Kỵ'||c.mutagen==='Quyền');
    return {entries:concerns.map((c,i)=>({id:`advice-${i}`,title:`${display(c.from==='A'?0:1)} → ${display(c.from==='A'?1:0)}`,observation:`${c.star} Hóa ${c.mutagen} vào ${c.palaceName} (${c.earthlyBranch}) ở phía ${c.targetName}, theo Can ${c.stem} của ${c.sourceName}.`,interpretation:c.tension,tone:c.mutagen==='Kỵ'?'pressure':'context',sources:[{system:'tuvi',person:c.targetName,side:c.from==='A'?'B':'A',palaceIndex:c.palaceIndex,star:c.star,value:`Phi Hóa ${c.mutagen}`,origin:'natal'}]})),paragraphs:concerns.filter(c=>c.mutagen==='Kỵ').map(c=>`${display(c.from==='A'?0:1)} cần hiểu cảm giác của ${display(c.from==='A'?1:0)} khi bàn về ${influenceFor(c.palaceName).topic}. ${c.star} Hóa Kỵ chạm ${c.palaceName} khiến chủ đề này cần sự rõ ràng hơn, nên lời góp ý và cách giữ khoảng riêng có thể ảnh hưởng nhiều đến mức an tâm của ${c.targetName}.`)};
  }
  if(id==='cross'){
    const entries:ReadingEvidence[]=cross.map((item,i)=>{
      const target=item.from==='A'?b:a;
      return {id:`cross-${i}`,title:`${display(item.from==='A'?0:1)} → ${display(item.from==='A'?1:0)} · Hóa ${item.mutagen}`,observation:`Can ${item.stem} của ${item.sourceName} làm ${item.star} mang Hóa ${item.mutagen} tại ${item.palaceName} (${item.earthlyBranch}) trong lá số ${item.targetName}.`,interpretation:item.mutagen==='Kỵ'||item.mutagen==='Quyền'?item.tension:item.contribution,tone:item.mutagen==='Kỵ'?'pressure':'support',sources:[{system:'tuvi',person:target.thienBan.fullName,side:item.from==='A'?'B':'A',palaceIndex:item.palaceIndex,star:item.star,value:`Phi Hóa ${item.mutagen}`,origin:'natal'}]};
    });
    return {entries,paragraphs:[cross.filter(c=>c.mutagen==='Lộc').map(c=>`${c.sourceName} mang sự nâng đỡ tới ${c.targetName} ở ${influenceFor(c.palaceName).topic}, qua ${c.star} Hóa Lộc.`).join(' '),cross.filter(c=>c.mutagen==='Kỵ').map(c=>`${c.sourceName} và ${c.targetName} cần tế nhị hơn về ${influenceFor(c.palaceName).topic}, vì ${c.star} Hóa Kỵ chạm ${c.palaceName} ở phía ${c.targetName}.`).join(' ')]};
  }
  if(id==='year'){
    const entries:ReadingEvidence[]=rhythms.flatMap((r,side)=>{
      const chart=side===0?a:b;
      const result:ReadingEvidence[]=[{id:`year-${side}`,title:`Nhịp vận của ${display(side)}`,observation:`Năm ${r.year}, Lưu Niên tại ${r.yearly.name} (${r.yearly.canChi}), Tiểu Hạn tại ${r.minor.name} (${r.minor.canChi}).`,interpretation:`${r.name} đang đi qua các chủ đề của ${r.yearly.name} và ${r.minor.name}. Nhịp riêng này cần được hiểu trước khi ${names} đặt thêm kỳ vọng vào kế hoạch chung.`,tone:'context',sources:chart.palaces.filter(p=>p.isAgePalace||p.isYearlyPalace).map(p=>({system:'tuvi',person:r.name,side:side===0?'A' as const:'B' as const,palaceIndex:p.index,year:r.year,origin:'annual',value:p.name}))}];
      for(const [i,s] of r.signals.slice(0,4).entries()){
        const host=chart.palaces.find(p=>p.earthlyBranch===s.branch)!;
        result.push({id:`signal-${side}-${i}`,title:`${r.name} · ${s.star}`,observation:`${s.star} tại ${s.palace} (${s.branch}), ${s.relation} trong năm ${r.year}.`,interpretation:s.tone==='positive'?`${r.name} có thêm điều kiện để đón nhận sự hỗ trợ, nhưng mức tiến triển vẫn cần phù hợp với nhịp riêng của ${side?a.thienBan.fullName:b.thienBan.fullName}.`:`${r.name} dễ cần thêm sự kiên nhẫn ở chủ đề này, nên việc ít bộc lộ trong giai đoạn bận lòng cần được tìm hiểu trước khi xem là thiếu quan tâm.`,tone:s.tone==='positive'?'support':'pressure',sources:[{system:'tuvi',person:r.name,side:side===0?'A':'B',palaceIndex:host.index,star:s.star,year:r.year,origin:'annual'}]});
      }
      return result;
    });
    return {entries,paragraphs:rhythms.map(r=>`${r.name} có Lưu Niên tại ${r.yearly.name} và Tiểu Hạn tại ${r.minor.name} trong năm ${r.year}. ${r.signals.length?`Các dấu hiệu ${[...new Set(r.signals.map(s=>s.star))].join(', ')} khiến cách hỗ trợ nhau cần bám sát hoàn cảnh của từng người.`:'Chưa có sao lưu nổi bật trong nhóm đang xét, nên cần đọc thêm nền tảng và mức sẵn sàng thực tế.'}`)};
  }
  const palaces=chapters[id]||chapters.overview;
  const sides=[a,b].map(chart=>palaces.map(name=>buildPalaceReadingBasis(chart,chart.palaces.find(p=>p.name===name)!.index)));
  const entries=sides.flatMap((list,side)=>list.flatMap((basis,j)=>{
    const support=basis.entries.find(e=>e.tone==='support'),pressure=basis.entries.find(e=>e.tone==='pressure');
    return basis.entries.filter(e=>e.id==='primary'||e.id==='void'||e===support||e===pressure).map(e=>({...e,id:`${side}-${j}-${e.id}`,title:`${display(side)} · ${e.title}`,sources:e.sources.map(s=>({...s,side:side===0?'A' as const:'B' as const})),interpretation:e.interpretation.replace(/(?<![\p{L}])[Bb]ạn(?![\p{L}])/gu,[a,b][side].thienBan.fullName)}));
  }));
  const context:BehaviorContext=id==='finance'?'money':id==='family'?'home':id==='personality'||id==='advice'?'partner':'self';
  const withName=(chart:TuViChartData,side:number)=>({...chart,thienBan:{...chart.thienBan,fullName:display(side)}});
  const people=[coupleBehavior(withName(a,0),'A',context,display(1)),coupleBehavior(withName(b,1),'B',context,display(0))];
  const paragraphs=people.map((person,i)=>{
    const basis=sides[i][Math.max(0,palaces.indexOf(person.palace.name))],support=basis.entries.find(e=>e.tone==='support'),pressure=basis.entries.find(e=>e.tone==='pressure');
    const intro=`${person.name} có ${person.stars.map(s=>`${s.name}${s.brightness?` (${s.brightness})`:''}`).join(' và ')||'thế Vô Chính Diệu'} ${person.borrowed?'từ cung đối diện chiếu về':`tại ${person.palace.name}`}, nên ${i===0?'điều dễ nhận ra là':'điểm đáng hiểu thêm là'} ${person.good.slice(person.name.length+1)}.`;
    return `${intro} ${support?`${support.observation} ${i===0?'Đây là điểm có thể giúp':'Điều này bổ sung khả năng để'} ${person.name} hỗ trợ ${people[1-i].name} trong cách hai người cùng phát triển.`:''} ${pressure?`${pressure.observation} ${person.friction}.`:''}`.trim();
  });
  if(id==='family'){
    const x=coupleBehavior(a,'A','children',people[1].name),y=coupleBehavior(b,'B','children',people[0].name);
    paragraphs.push(`Nếu cùng quan tâm đến con cái, ${x.good}. ${y.good}. Những nhu cầu này cần được trao đổi riêng với mong muốn về nhà cửa và nếp gia đình.`);
  }
  return {entries,paragraphs};
}
