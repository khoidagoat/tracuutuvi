import portraits from '@/data/tuvi/chan-dung-ban-doi.json';
import {getSurroundedIndices} from './tuviEngine';
import {NATAL_MUTAGENS} from './tuvi-natal-rules';
import {interpretPartnerDetails,type PersonalDetail} from './tuvi-personal-depth';
import {scanLoveTimingWindow} from './tuvi-love-timing';
import type {TuViChartData,PalaceView} from './tuviTypes';

const natal=(p:PalaceView)=>[...p.majorStars,...p.leftStars,...p.rightStars].filter(s=>!s.isYearly);
const pretty=(name:string)=>name==='Tử Nữ'?'Tử Tức':name;
const labels=['Lộc','Quyền','Khoa','Kỵ'] as const;
export interface SpouseInfluence {
  from:string; stem:string; mutagen:typeof labels[number]; star:string;
  palace:string; branch:string; relevant:boolean; text:string;
}
export interface SpousePortraitCard extends PersonalDetail { label?:string }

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
      const text=!relevant?`Hóa ${labels[i]} ở ${pretty(host.name)} nằm ngoài các cung đích đang xét trong chiều này, nên không gán thêm tác động cho quan hệ bạn đời.`
        :side===0?`Khi gắn bó, bạn ${words.outward[labels[i]]} trong ${topic}. ${labels[i]==='Quyền'?'Sự dẫn dắt dễ được đón nhận hơn khi người kia vẫn được nói điều mình muốn.':labels[i]==='Kỵ'?'Nói rõ điều khiến mình bất an giúp giảm việc dò đoán cảm xúc của nhau.':'Điều này có ích hơn khi sự hỗ trợ phù hợp với nhu cầu thật của đối phương.'}`
        :`Mối quan hệ với bạn đời ${words.inward[labels[i]]}, nhất là về ${topic}. ${labels[i]==='Kỵ'?'Cần tách cảm giác lo lắng khỏi kết luận về ý định của người kia.':'Khả năng bổ trợ phụ thuộc vào việc hai người tôn trọng mục tiêu và giới hạn của nhau.'}`;
      return {from:source.name,stem:source.heavenlyStem,mutagen:labels[i],star,palace:pretty(host.name),branch:host.earthlyBranch,relevant,text};
    });
    return {id:side?'partner-to-self':'self-to-partner',title:side?'Bạn đời tác động tới bạn thế nào':'Bạn mang lại điều gì cho đối phương',from:source.name,stem:source.heavenlyStem,effects};
  });
}

export function generateSpouseReport(chart:TuViChartData,spouseScore:number){
  const spouse=chart.palaces.find(p=>p.name==='Phu Thê')!,soul=chart.palaces[chart.soulPalaceIndex];
  const field=getSurroundedIndices(spouse.index);
  const local=natal(spouse),effective=spouse.majorStars.length?spouse.majorStars:chart.palaces[field.opposite].majorStars;
  const entries=field.all.flatMap(index=>natal(chart.palaces[index]).map(star=>({star,index})));
  const core=[...natal(soul),...local];
  const delays=[...soul.tuanTrietBadges,...spouse.tuanTrietBadges,...core.filter(s=>['Cô Thần','Quả Tú'].includes(s.name)).map(s=>s.name)];
  const joy=core.filter(s=>['Đào Hoa','Hồng Loan','Thiên Hỷ'].includes(s.name));
  const rhythm=delays.length>=2?'Duyên muộn nhưng chắc':!delays.length&&joy.length>=2?'Duyên đến sớm':'Đúng độ chín';
  const rhythmReason=delays.length?`${[...new Set(delays)].join(', ')} tại Mệnh hoặc Phu Thê gợi nhu cầu trải nghiệm và xây niềm tin trước khi cam kết. ${delays.length>=2?'Duyên muộn nói tới sự cần thiết của thời gian tìm hiểu, không ấn định một tuổi kết hôn.':'Sự gắn bó dễ phù hợp hơn khi bạn đã hiểu rõ nhu cầu và giới hạn của mình.'}`
    :joy.length?`${[...new Set(joy.map(s=>s.name))].join(', ')} giúp dễ cởi mở và tạo kết nối, nhưng tiến xa vẫn cần sự sẵn sàng của cả hai.`
    :'Các dấu hiệu sớm hoặc chậm chưa tập trung rõ, nên sự gắn bó phù hợp với lúc đã hiểu nhu cầu và giới hạn của mình.';
  const aesthetic=new Set(['Đào Hoa','Hồng Loan','Thiên Hỷ','Thái Âm','Thái Dương','Tham Lang','Thiên Tướng','Văn Xương','Văn Khúc','Thanh Long','Long Trì','Phượng Các']);
  const pressure=new Set(['Cô Thần','Quả Tú','Kình Dương','Đà La','Địa Không','Địa Kiếp']);
  const direct=entries.filter(e=>e.index===spouse.index);
  const weighted=(list:typeof entries)=>list.reduce((sum,e)=>sum+(e.index===spouse.index?2:1)*(e.star.type==='major'&&e.star.brightnessShort==='H'?0.5:1),0);
  // Count each natal source once, even when it carries Hóa Khoa as well.
  const beauty=weighted(entries.filter(e=>aesthetic.has(e.star.name)||e.star.mutagen==='Khoa'));
  const harsh=weighted(entries.filter(e=>pressure.has(e.star.name)||e.star.mutagen==='Kỵ'));
  const strong=effective.some(s=>['Vũ Khúc','Thất Sát','Phá Quân','Liêm Trinh'].includes(s.name));
  const soft=effective.some(s=>['Thái Âm','Thiên Đồng','Thiên Lương'].includes(s.name));
  const appearanceLabel=beauty>=9&&beauty-harsh>=4?'Nhan sắc nổi bật, dễ thu hút ánh nhìn':beauty>=5&&beauty>=harsh?'Ưa nhìn, sáng sủa & có duyên':strong?'Khí chất sắc sảo, cuốn hút riêng':soft?'Hiền hòa, trẻ hơn tuổi':'Mộc mạc chân thành';
  const role=chart.birthInput.gender==='male'?'người vợ tương lai':'người chồng tương lai';
  const feminine=chart.birthInput.gender==='male';
  const appearanceTone=feminine
    ?strong?'Nét xinh của người vợ thiên về cá tính, ánh nhìn rõ và cách thể hiện tự tin.':'Hình mẫu người vợ có thể thu hút bằng nét dịu dàng, thanh tú hoặc vẻ duyên dáng tự nhiên.'
    :strong?'Người chồng có thể mang vẻ nam tính, đường nét rõ và thần thái vững vàng.':'Hình mẫu người chồng có thể tạo cảm giác bảnh bao, sáng sủa hoặc thư sinh trong cách cư xử.';
  const dress=entries.some(e=>['Văn Xương','Văn Khúc','Long Trì','Phượng Các'].includes(e.star.name)||e.star.mutagen==='Khoa')
    ?'Phong cách thường nghiêng về sự chỉn chu, hài hòa, có ý thức về cách xuất hiện trước người khác.'
    :strong?'Phong cách có thể gọn gàng, dứt khoát, coi trọng sự thoải mái và cá tính hơn sự cầu kỳ.':'Vẻ cuốn hút thường nằm ở biểu cảm và cách giao tiếp hơn là trang phục nổi bật.';
  const physique=effective.some(s=>['Thiên Phủ','Tử Vi','Thái Dương'].includes(s.name))?'Vóc dáng trong cách đọc truyền thống gợi sự đĩnh đạc, cân đối hoặc đầy đặn, với tư thế tạo cảm giác chững chạc.'
    :soft?'Dáng vẻ thiên về sự mềm mại, nhẹ nhàng, biểu cảm dễ gần hơn là gây ấn tượng bằng sự mạnh mẽ.':'Dáng vẻ có thể nhanh nhẹn, đường nét gọn và ánh nhìn tập trung; không suy ra chiều cao hay số đo cụ thể.';
  const details=interpretPartnerDetails(chart,spouseScore);
  const meanings=effective.map(star=>({star,...(portraits as Record<string,{appearance:string;character:string;weak:string}>)[star.name]})).filter(p=>p.character);
  const personality=meanings.map(p=>`${p.star.name} gợi ${p.character}; khi chịu áp lực, ${p.weak}.`).join(' ');
  const self=soul.majorStars.some(s=>['Thái Âm','Thiên Đồng','Thiên Lương'].includes(s.name));
  const personalText=`Về cách yêu, ${role} ${strong?'thường coi trọng sự tự chủ, thẳng thắn và cách thể hiện bằng hành động':'có xu hướng cần sự quan tâm nhất quán và cảm giác được lắng nghe'}. ${personality} ${strong&&self?'Sự quyết đoán của đối phương có thể làm bạn yên tâm lúc cần chỗ dựa, nhưng cách góp ý quá trực tiếp cũng dễ khiến bạn tủi thân.':'Hai người cần hiểu sự khác biệt giữa ý định quan tâm và cách người kia thực sự đón nhận, để tránh biến việc lo cho nhau thành quyết định thay nhau.'}`;
  const career=chart.palaces.find(p=>p.name==='Quan Lộc')!,travel=chart.palaces.find(p=>p.name==='Thiên Di')!;
  const hasBright=(p:PalaceView)=>p.majorStars.some(s=>['M','V','Đ'].includes(s.brightnessShort));
  const moving=entries.some(e=>e.star.name==='Thiên Mã');
  const social=entries.some(e=>['Đào Hoa','Hồng Loan','Thiên Hỷ','Thiên Khôi','Thiên Việt','Tả Phù','Hữu Bật'].includes(e.star.name));
  const socialNames=[...new Set(entries.filter(e=>['Đào Hoa','Hồng Loan','Thiên Hỷ','Thiên Khôi','Thiên Việt','Tả Phù','Hữu Bật'].includes(e.star.name)).map(e=>e.star.name))].slice(0,4).join(', ');
  const familiar=effective.some(s=>['Thiên Phủ','Thiên Lương','Thiên Đồng'].includes(s.name));
  const meetingBadge=moving?'Duyên qua môi trường mới':hasBright(career)&&hasBright(travel)?'Hay gặp qua công việc':social?'Duyên qua kết nối xã hội':familiar?'Gần gũi qua thời gian':'Gắn bó qua tìm hiểu';
  const meetingLead=moving?'Thiên Mã hội về trục Phu Thê gợi cơ hội quen nhau khi môi trường sống, học tập hoặc phạm vi giao tiếp thay đổi. Điều đáng chú ý là sự kết nối với người có trải nghiệm khác mình, không thể từ đó xác định một địa điểm gặp cụ thể.'
    :hasBright(career)&&hasBright(travel)?'Quan Lộc và Thiên Di có chính tinh sáng, nên công việc, học tập chuyên môn hoặc quan hệ đối tác là bối cảnh dễ mở ra cơ hội tìm hiểu. Sự tin cậy có thể bắt đầu từ cách người kia thể hiện năng lực và cư xử trong tập thể.'
    :social?`${socialNames} hội về Phu Thê cho thấy mạng lưới bạn bè, học tập và những người có cùng mối quan tâm có thể giúp hai người biết tới nhau. Sự gần gũi thường dễ phát triển khi có điều kiện trò chuyện tự nhiên.`
    :familiar?'Chính tinh nghiêng về sự ổn định gợi cách tình cảm lớn dần qua thời gian quen biết. Người phù hợp có thể đến từ một môi trường quen thuộc, nhưng lá số không xác nhận đó nhất thiết là người bạn đã biết.'
    :'Chưa có nhóm sao đủ rõ để ưu tiên một môi trường gặp gỡ riêng. Điều có thể quan sát là cách sự tin tưởng hình thành khi hai người có dịp trao đổi quan điểm và hiểu đời sống của nhau.';
  const meetingText=`${meetingLead} ${delays.length?'Các dấu hiệu cần thời gian ở Mệnh–Phu Thê nhắc đi từng bước, để sự thân thuộc được kiểm chứng bằng cách tôn trọng ranh giới và giữ lời với nhau.':'Mối quan hệ dễ phát triển lành mạnh hơn khi hai người nói rõ mong muốn thay vì để sự hấp dẫn ban đầu quyết định thay mọi điều.'}`;
  const cards:SpousePortraitCard[]=[
    {...details[0],label:appearanceLabel,text:`${appearanceTone} ${physique} ${dress}\n\n${details[0].text}`},
    {id:'personality',title:'Tính cách & Cách yêu',text:personalText,evidence:effective.map(s=>`${s.name}${s.brightness?` (${s.brightness})`:''} tại ${spouse.majorStars.length?'Phu Thê':'Quan Lộc xung chiếu'}.`)},
    {...details[1]}, {...details[2],text:meetingText},
  ];
  const skills=entries.some(e=>['Thiên Cơ','Thiên Lương','Văn Xương','Văn Khúc'].includes(e.star.name)||e.star.mutagen==='Khoa');
  const keywords=[beauty>=5?'Ngoại hình có duyên':strong?'Thần thái mạnh mẽ':'Phong thái gần gũi',skills?'Giỏi chuyên môn':strong?'Tự lập mạnh':'Coi trọng ổn định',meetingBadge,delays.length?'Gắn bó qua trải nghiệm':'Chủ động tìm hiểu'];
  return {name:chart.thienBan.fullName,role,year:chart.thienBan.viewYear,rhythm,rhythmReason,keywords,cards,interactions:getSpouseTransformations(chart),years:scanLoveTimingWindow(chart,chart.thienBan.viewYear,5),appearanceEvidence:{support:beauty,pressure:harsh,localSources:direct.map(e=>e.star.name)}};
}
export type SpouseReport=ReturnType<typeof generateSpouseReport>;
