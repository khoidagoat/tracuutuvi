import {buildSpousePortrait,SPOUSE_PROFILES} from './tuvi-spouse-reading';
import {getSurroundedIndices} from './tuviEngine';
import {NATAL_MUTAGENS} from './tuvi-natal-rules';
import type {PersonalDetail} from './tuvi-personal-depth';
import {scanLoveTimingWindow} from './tuvi-love-timing';
import type {TuViChartData,PalaceView} from './tuviTypes';
import type {ReadingBasis} from './reading-basis-types';

const natal=(p:PalaceView)=>[...p.majorStars,...p.leftStars,...p.rightStars].filter(s=>!s.isYearly);
const pretty=(name:string)=>name==='Tử Nữ'?'Tử Tức':name;
const labels=['Lộc','Quyền','Khoa','Kỵ'] as const;
export interface SpouseInfluence {
  from:string; stem:string; mutagen:typeof labels[number]; star:string;
  palace:string; branch:string; relevant:boolean; text:string;
}
export interface SpousePortraitCard extends PersonalDetail { label?:string;readingBasis:ReadingBasis }

export function getSpouseTransformations(chart:TuViChartData){
  const soul=chart.palaces[chart.soulPalaceIndex],spouse=chart.palaces.find(p=>p.name==='Phu Thê')!;
  const field=getSurroundedIndices(spouse.index);
  const toPartner=new Set([spouse.index,field.triadA,field.triadB]);
  const toSelf=new Set([soul.index,chart.bodyPalaceIndex,...chart.palaces.filter(p=>['Tài Bạch','Quan Lộc'].includes(p.name)).map(p=>p.index)]);
  const words={
    outward:{Lộc:'có xu hướng trao sự rộng rãi và động viên',Quyền:'thường muốn chủ động định hướng, đôi khi dễ tạo áp lực',Khoa:'có thể đem lại sự bình tĩnh và khả năng gỡ rối',Kỵ:'dễ mang theo kỳ vọng khó nói và nhu cầu được trấn an'},
    inward:{Lộc:'có thể giúp bạn cảm thấy được nâng đỡ và dễ chia sẻ nguồn lực hơn',Quyền:'có thể thúc đẩy bạn hành động, nhưng đôi lúc làm bạn thấy mất quyền tự chọn',Khoa:'có thể giúp bạn nhìn rõ vấn đề và bớt rối trước lựa chọn',Kỵ:'có thể khiến bạn nhạy cảm hơn với lời góp ý hoặc sự im lặng'},
  };
  const topics:Record<string,string>={'Mệnh':'cách nhìn nhận bản thân','Phu Thê':'mức độ gắn bó tình cảm','Phúc Đức':'kỳ vọng gia đình và sự an tâm','Thiên Di':'giao tiếp và quan hệ bên ngoài','Tài Bạch':'thái độ với tiền bạc','Quan Lộc':'hướng phát triển công việc'};
  return [soul,spouse].map((source,side)=>{
    const stems=NATAL_MUTAGENS[source.heavenlyStem];
    if(!stems)throw new Error('Can cung không hợp lệ khi xét Phi Hóa.');
    const effects=stems.map((star,i):SpouseInfluence=>{
      const host=chart.palaces.find(p=>natal(p).some(s=>s.name===star));
      if(!host)throw new Error(`Không tìm thấy sao gốc ${star}.`);
      const relevant=(side?toSelf:toPartner).has(host.index);
      const topic=topics[host.name]??(host.isBodyPalace?'lựa chọn và trách nhiệm cá nhân':'chủ đề của cung này');
      const text=!relevant?`Hóa ${labels[i]} ở ${pretty(host.name)} nhấn mạnh chủ đề riêng của cung này. Cần xét cùng các sao tại Mệnh và Phu Thê khi nhìn về duyên đôi lứa.`
        :side===0?`Khi gắn bó, bạn ${words.outward[labels[i]]} trong ${topic}. ${labels[i]==='Quyền'?'Sự dẫn dắt dễ được đón nhận hơn khi người kia vẫn được nói điều mình muốn.':labels[i]==='Kỵ'?'Nói rõ điều khiến mình bất an giúp giảm việc dò đoán cảm xúc của nhau.':'Điều này có ích hơn khi sự hỗ trợ phù hợp với nhu cầu thật của đối phương.'}`
        :`Mối quan hệ với bạn đời ${words.inward[labels[i]]}, nhất là về ${topic}. ${labels[i]==='Kỵ'?'Cần tách cảm giác lo lắng khỏi kết luận về ý định của người kia.':'Khả năng bổ trợ phụ thuộc vào việc hai người tôn trọng mục tiêu và giới hạn của nhau.'}`;
      const profile=SPOUSE_PROFILES[star];
      const sourceTrait=profile?`${star} gắn với nhu cầu ${profile.need}, nên ${labels[i]==='Kỵ'?profile.friction:profile.love}.`:`${star} nhấn mạnh ${star.includes('Văn')?'cách trao đổi rõ ràng và sự ghi nhận về hiểu biết':'sự hỗ trợ qua lại và cảm giác được đồng hành'}.`;
      return {from:source.name,stem:source.heavenlyStem,mutagen:labels[i],star,palace:pretty(host.name),branch:host.earthlyBranch,relevant,text:relevant?`${text} ${sourceTrait}`:text};
    });
    return {id:side?'partner-to-self':'self-to-partner',title:side?'Bạn đời tác động tới bạn thế nào':'Bạn mang lại điều gì cho đối phương',from:source.name,stem:source.heavenlyStem,effects};
  });
}

export function generateSpouseReport(chart:TuViChartData,spouseScore:number){
  return {name:chart.thienBan.fullName,year:chart.thienBan.viewYear,...buildSpousePortrait(chart,spouseScore),interactions:getSpouseTransformations(chart),years:scanLoveTimingWindow(chart,chart.thienBan.viewYear,5)};
}
export type SpouseReport=ReturnType<typeof generateSpouseReport>;
