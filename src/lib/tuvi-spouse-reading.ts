import data from '@/data/tuvi/spouse-profiles.json';
import {buildSpouseReadingBasis} from './tuvi-reading-basis';
import {getSurroundedIndices} from './tuviEngine';
import type {PalaceView,StarView,TuViChartData} from './tuviTypes';
import type {SpousePortraitCard} from './tuvi-spouse';
export type SpouseProfile = {style:string;figure:string;dress:string;love:string;need:string;friction:string;finance:string;financeText:string};
export const SPOUSE_PROFILES=data as Record<string,SpouseProfile>;
const natal=(p:PalaceView)=>[...p.majorStars,...p.leftStars,...p.rightStars].filter(s=>!s.isYearly);
const lower=(s:string)=>s.charAt(0).toLocaleLowerCase('vi')+s.slice(1);
const desc=(s:StarView)=>`${s.name}${s.brightness?` (${s.brightness})`:''}`;
type Entry={star:StarView;host:PalaceView;weight:number};
const join=(entries:Entry[])=>entries.map(e=>`${e.star.mutagen?`${e.star.name} Hóa ${e.star.mutagen}`:desc(e.star)} tại ${e.host.name}`).slice(0,3).join(', ');

export function buildSpousePortrait(chart:TuViChartData,score:number){
 const spouse=chart.palaces.find(p=>p.name==='Phu Thê')!,soul=chart.palaces[chart.soulPalaceIndex];
 const around=getSurroundedIndices(spouse.index),opposite=chart.palaces[around.opposite];
 const borrowed=!spouse.majorStars.length;
 const primary=(borrowed?opposite:spouse).majorStars.filter(s=>!s.isYearly);
 const source=borrowed?opposite:spouse;
 const entries:Entry[]=around.all.flatMap(i=>natal(chart.palaces[i]).map(star=>({star,host:chart.palaces[i],weight:i===spouse.index?3:borrowed&&i===opposite.index&&star.type==='major'?2:0.5})));
 const find=(names:string[])=>entries.filter(e=>names.includes(e.star.name)||names.includes(`Hóa ${e.star.mutagen}`)).sort((a,b)=>b.weight-a.weight);
 const evidence=(list:Entry[])=>[...new Set(list.map(e=>`${desc(e.star)}${e.star.mutagen?` Hóa ${e.star.mutagen}`:''} tại ${e.host.name} (${e.host.canChi}), ${e.host.index===spouse.index?'tọa thủ':e.host.index===opposite.index?'xung chiếu':'tam hợp'}.`))];
 const core=entries.filter(e=>primary.includes(e.star));
 const role=chart.birthInput.gender==='male'?'người vợ tương lai':'người chồng tương lai';
 const leading=primary[0],profile=SPOUSE_PROFILES[leading?.name];
 const pressure=find(['Kình Dương','Đà La','Địa Không','Địa Kiếp','Cô Thần','Quả Tú','Hóa Kỵ']);
 const polish=find(['Văn Xương','Văn Khúc','Long Trì','Phượng Các','Hóa Khoa']);
 const charm=find(['Đào Hoa','Hồng Loan','Thiên Hỷ','Thiên Riêu']);
 const aesthetic=['Đào Hoa','Hồng Loan','Thiên Hỷ','Thái Âm','Thái Dương','Tham Lang','Thiên Tướng','Văn Xương','Văn Khúc','Thanh Long','Long Trì','Phượng Các'];
 const density=(list:Entry[])=>list.reduce((sum,e)=>sum+(e.host.index===spouse.index?2:1)*(e.star.type==='major'&&e.star.brightnessShort==='H'?0.5:1),0);
 const beauty=density(entries.filter(e=>aesthetic.includes(e.star.name)||e.star.mutagen==='Khoa')),harsh=density(pressure);
 const strong=primary.some(s=>['Vũ Khúc','Thất Sát','Phá Quân','Liêm Trinh'].includes(s.name));
 const soft=primary.some(s=>['Thái Âm','Thiên Đồng','Thiên Lương'].includes(s.name));
 const label=beauty>=9&&beauty-harsh>=4?'Nhan sắc nổi bật, dễ thu hút ánh nhìn':beauty>=5&&beauty>=harsh?'Ưa nhìn, sáng sủa & có duyên':strong?'Khí chất sắc sảo, cuốn hút riêng':soft?'Hiền hòa, trẻ hơn tuổi':'Mộc mạc chân thành';
 const appearance=primary.map((star,i)=>{
   const p=SPOUSE_PROFILES[star.name];
   if(!p)return '';
   return `${i?`${desc(star)} bổ sung`:`Ở hình mẫu ${role}, ${desc(star)} gợi`} ${lower(p.figure)}. ${star.brightnessShort==='H'?'Khi sao ở thế Hãm, vẻ ngoài có thể kín hoặc nghiêm hơn, cần chú ý cách người ấy biểu lộ khi thực sự thoải mái.':`Về phong cách, ${role} ${p.dress}.`}`;
 }).filter(Boolean).join(' ');
 const flair=polish.length?`${join(polish)} bổ sung nét chỉn chu và sức hút từ cách diễn đạt, ${polish[0].host.index===spouse.index?'ảnh hưởng này hiện rõ ngay ở cách thể hiện của đối phương':'đây là ảnh hưởng hội chiếu, không lấn át khí chất của chính tinh Phu Thê'}.`
   :charm.length?`${join(charm)} tăng nét duyên ở biểu cảm và cách tạo sự gần gũi, hơn là chỉ nhìn vào đường nét gương mặt.`:'';
 const voidText=spouse.tuanTrietBadges.length?`${spouse.tuanTrietBadges.join('/')} ở Phu Thê nhắc rằng ấn tượng ban đầu có thể khác với tính cách khi đã thân.`:'';
 const appearanceText=`${appearance||`Nét riêng của ${role} cần được nhìn thêm qua các sao phụ và thế hội chiếu của Phu Thê.`} ${borrowed?`Vì Phu Thê Vô Chính Diệu, các nét này được đọc từ ${primary.map(desc).join(' và ')} ở Quan Lộc xung chiếu, nên hình mẫu có thể rõ dần qua trải nghiệm trưởng thành.`:''}\n\n${flair} ${voidText}`.trim();
 const ideal=primary.map(s=>SPOUSE_PROFILES[s.name]).filter(Boolean);
 const selfPrimary=soul.majorStars.length?soul.majorStars:chart.palaces[getSurroundedIndices(soul.index).opposite].majorStars;
 const selfProfile=SPOUSE_PROFILES[selfPrimary[0]?.name];
 const love=primary.map(s=>`${desc(s)} ở ${source.name} gợi ${role} ${SPOUSE_PROFILES[s.name]?.love??'cần được hiểu theo cách bày tỏ riêng'}.`).join(' ');
 const comparison=profile&&selfProfile?`Bạn có xu hướng cần ${selfProfile.need}, còn hình mẫu đối phương đề cao ${profile.need}. ${selfPrimary[0]?.name===leading?.name?'Hai bên có điểm gần nhau về cách tìm sự yên tâm, nhưng sự quen thuộc cũng dễ khiến mỗi người cho rằng đối phương phải tự hiểu.':'Khi nhu cầu khác nhau, một hành động có ý quan tâm vẫn có thể không mang lại cảm giác được yêu như người nhận mong đợi.'}`
   :`Với ${role}, cần quan sát mức độ nhất quán khi đã thân để hiểu rõ nhu cầu riêng.`;
 const weakPrimary=primary.filter(s=>s.brightnessShort==='H');
 const weakTone=weakPrimary.map(s=>`${desc(s)} làm mặt cần lưu ý rõ hơn: ${SPOUSE_PROFILES[s.name]?.friction??'cần thời gian để bộc lộ nhu cầu'}.`).join(' ');
 const tension=pressure.length?`${join(pressure)} gợi điểm nhạy cảm về ${pressure[0].star.mutagen==='Kỵ'?'kỳ vọng chưa nói rõ':pressure[0].star.name==='Cô Thần'||pressure[0].star.name==='Quả Tú'?'khoảng riêng và nhu cầu được hỏi han':'cách phản ứng khi thấy bị thúc ép'}.`
   :ideal.length&&!weakPrimary.length?`Mặt cần để ý là ${ideal[0].friction}; đây là điều nên trao đổi sớm thay vì chờ sự bất mãn tích tụ.`:'';
 const financeScores:Record<string,number>={reserve:0,expert:0,business:0,lead:0,service:0};
 for(const e of entries){
   const p=SPOUSE_PROFILES[e.star.name];
   if(p)financeScores[p.finance]+=e.weight*(e.star.brightnessShort==='H'?0.6:1);
   if(e.star.mutagen==='Khoa'||['Văn Xương','Văn Khúc'].includes(e.star.name))financeScores.expert+=e.weight*0.45;
   if(e.star.mutagen==='Quyền')financeScores.lead+=e.weight*0.45;
   if(e.star.mutagen==='Lộc'||e.star.name==='Lộc Tồn')financeScores.reserve+=e.weight*0.45;
 }
 const finance=Object.entries(financeScores).sort((a,b)=>b[1]-a[1])[0];
 const financeStyle=finance[1]>=1.5?finance[0]:'unclear';
 const summaries:Record<string,string>={reserve:'Tích lũy và giữ nền tài chính',expert:'Kiếm tiền bằng chuyên môn',business:'Tự chủ, kinh doanh hoặc xử lý biến động',lead:'Tổ chức và chịu trách nhiệm',service:'Phối hợp và giữ nguồn thu đều',unclear:'Cần xem thêm nền nghề nghiệp thực tế'};
 const financialStars=core.length?core:entries.filter(e=>SPOUSE_PROFILES[e.star.name]).slice(0,2);
 const profession=financialStars.map(e=>`${desc(e.star)} ${e.host.index===spouse.index?'tọa Phu Thê':'từ '+e.host.name+' chiếu về'} — ${lower(SPOUSE_PROFILES[e.star.name]?.financeText??'cần đánh giá cùng các sao khác')}.`).join(' ');
 const resources=find(['Lộc Tồn','Hóa Lộc','Hóa Quyền','Hóa Khoa','Thiên Khôi','Thiên Việt','Tả Phù','Hữu Bật']);
 const support=resources.length?`${join(resources)} ${resources[0].host.index===spouse.index?'trực tiếp hỗ trợ nền nghề nghiệp của hình mẫu bạn đời':'đem lại sự hỗ trợ từ môi trường, không đủ riêng lẻ để kết luận đối phương có sẵn nền kinh tế vững'}.`:'Nền kinh tế chung cần được gây dựng bằng khả năng tự lập và cách hai người cùng chia sẻ trách nhiệm.';
 const risk=find(['Địa Không','Địa Kiếp','Đại Hao','Hóa Kỵ','Kình Dương','Đà La']);
 const moneyText=`${role.charAt(0).toLocaleUpperCase('vi')+role.slice(1)} nghiêng về ${summaries[financeStyle].toLocaleLowerCase('vi')}. ${profession}\n\n${support} ${risk.length?`${join(risk)} làm nổi bật ${risk[0].star.mutagen==='Kỵ'?'áp lực vì thiếu rõ ràng trong thỏa thuận và kỳ vọng tài chính':risk[0].star.name==='Đại Hao'?'nhu cầu kiểm soát các khoản chi và khả năng giữ tiền':'rủi ro khi thay đổi kế hoạch hoặc hành động quá quyết liệt'}, nên khả năng tạo thu nhập cần đi cùng kỷ luật sử dụng tiền.`:'Năng lực hỗ trợ kinh tế chung còn phụ thuộc vào nghề nghiệp thực tế và cách chia sẻ trách nhiệm của hai người.'} ${score<60?'Phu Thê còn nhiều sức ép, vì vậy các lợi thế riêng chưa đủ để xem đời sống kinh tế chung là nhẹ gánh.':''}`;
 const career=chart.palaces.find(p=>p.name==='Quan Lộc')!,travel=chart.palaces.find(p=>p.name==='Thiên Di')!;
 const bright=(p:PalaceView)=>p.majorStars.some(s=>['M','V','Đ'].includes(s.brightnessShort));
 const ma=find(['Thiên Mã']),social=find(['Đào Hoa','Hồng Loan','Thiên Hỷ','Thiên Khôi','Thiên Việt','Tả Phù','Hữu Bật']);
 const meetingScores={moving:ma.reduce((v,e)=>v+(e.host.index===spouse.index?5:1),0),work:(bright(career)?1.5:0)+(bright(travel)?1.5:0)+(financeStyle==='expert'||financeStyle==='lead'?1:0),social:social.reduce((v,e)=>v+(e.host.index===spouse.index?2:0.35),0),familiar:primary.some(s=>['Thiên Phủ','Thiên Lương','Thiên Đồng'].includes(s.name))?2.5:0};
 const meetingRank=Object.entries(meetingScores).sort((a,b)=>b[1]-a[1]);
 const meeting=meetingRank[0][1]>=2?meetingRank[0][0] as keyof typeof meetingScores:'open';
 const meetingText:Record<string,string>={
   moving:`${join(ma)} tạo dấu hiệu dịch chuyển nổi bật. Cơ hội tìm hiểu có thể tăng khi đổi môi trường học tập, làm việc hoặc phạm vi giao tiếp, nhất là lúc bạn đón nhận người có trải nghiệm khác mình.`,
   work:`Quan Lộc ${bright(career)?'có chính tinh sáng':'đem thêm dấu hiệu liên quan nghề nghiệp'} và trục Phu Thê nghiêng về ${summaries[financeStyle].toLocaleLowerCase('vi')}, nên môi trường công việc hoặc học chuyên môn đáng chú ý. Sức hút có thể bắt đầu từ việc quý năng lực và thái độ của nhau.`,
   social:`${join(social)} nghiêng về kết nối qua bạn bè, tập thể hoặc người có chung mối quan tâm. Sự gần gũi có điều kiện lớn dần khi có thể trao đổi tự nhiên, thay vì phải xác định tình cảm ngay.`,
   familiar:`${primary.map(desc).join(' và ')} đặt trọng tâm vào sự tin cậy, nên cách quen biết rồi hiểu nhau qua thời gian nổi bật hơn một cuộc gặp đột ngột. Điều này không xác nhận người phù hợp nhất thiết là người bạn đã biết.`,
   open:'Duyên gặp gỡ không nghiêng rõ về một môi trường riêng. Sự phù hợp dần hiện ra qua cách hai người giữ lời và đón nhận khác biệt sau khi đã quen.',
 };
 const delays=[soul,spouse].flatMap(p=>[...p.tuanTrietBadges.map(name=>({name,p})),...natal(p).filter(s=>['Cô Thần','Quả Tú'].includes(s.name)).map(s=>({name:s.name,p}))]);
 const joy=[soul,spouse].flatMap(p=>natal(p).filter(s=>['Đào Hoa','Hồng Loan','Thiên Hỷ'].includes(s.name)).map(s=>({star:s,p})));
 const rhythm=delays.length>=2?'Duyên muộn nhưng chắc':!delays.length&&joy.length>=2?'Duyên đến sớm':'Đúng độ chín';
 const rhythmReason=delays.length?`${delays.map(d=>`${d.name} tại ${d.p.name}`).join(', ')} gợi ${delays.some(d=>d.name==='Cô Thần'||d.name==='Quả Tú')?'sự dè dặt khi bộc lộ nhu cầu riêng':'những lần điều chỉnh kỳ vọng trước khi thực sự sẵn sàng gắn bó'}. ${joy.length?`${joy.map(d=>`${d.star.name} ở ${d.p.name}`).join(', ')} vẫn tạo nhu cầu gần gũi, nên sức hút và sự thận trọng có thể cùng tồn tại.`:'Nên có thời gian quan sát sự nhất quán thay vì tự ép tiến độ tình cảm.'}`
   :joy.length?`${joy.map(d=>`${d.star.name} tại ${d.p.name}`).join(', ')} tăng cơ hội mở lòng. ${profile?`Tuy vậy, nhu cầu ${profile.need} vẫn là điều quyết định bạn có muốn đi tiếp với hình mẫu này hay không.`:'Sự gắn bó vẫn cần được xác nhận bằng cách cư xử thực tế.'}`:'Mệnh–Phu Thê không nghiêng hẳn về duyên sớm hay muộn. Thời điểm tiến xa nên theo độ chín của tình cảm và khả năng cùng lo toan cuộc sống.';
 const details=(id:string,title:string,text:string,list:Entry[],label?:string):SpousePortraitCard=>{
   const readingBasis=buildSpouseReadingBasis(chart,id,score);
   return {id,title,text:`${text}\n\n${readingBasis.paragraphs.join('\n\n')}`,evidence:evidence(list),readingBasis,...(label?{label}:{})};
 };
 return {role,rhythm,rhythmReason,keywords:[profile?.style??'Nét riêng qua tìm hiểu',summaries[financeStyle],{moving:'Duyên qua môi trường mới',work:'Hay gặp qua công việc',social:'Duyên qua kết nối xã hội',familiar:'Gần gũi qua thời gian',open:'Gắn bó qua tìm hiểu'}[meeting],delays.length?'Gắn bó qua trải nghiệm':'Chủ động tìm hiểu'],
   cards:[details('appearance','Nhan sắc, Ngoại hình & Thần thái',appearanceText,[...core,...polish,...charm],label),details('personality','Tính cách & Cách yêu',`${love}\n\n${comparison} ${weakTone} ${tension}`,[...core,...pressure]),details('partner-resources','Tài chính & Sự nghiệp của bạn đời',moneyText,[...financialStars,...resources,...risk]),details('meeting','Bối cảnh dễ gặp gỡ & Cách tiến tới',`${meetingText[meeting]}\n\n${delays.length?`${delays.map(d=>d.name+' tại '+d.p.name).join(', ')} nhắc việc tiến tới cần vượt qua sự dè dặt hoặc kỳ vọng ban đầu. ${profile?`Để gần hơn, điều nên hiểu ở đối phương là nhu cầu ${profile.need}.`:''}`:`Khi cảm thấy có thiện cảm, ${role} vẫn cần ${profile?.need??'thời gian tìm hiểu'} trước khi xác định một sự gắn bó lâu dài.`}`,[...core,...ma,...social])],
   basis:{primaryStars:primary.map(s=>s.name),borrowed,financialStyle:financeStyle,meetingStyle:meeting,summary:primary.length?`${borrowed?'Phu Thê Vô Chính Diệu, mượn':'Phu Thê có'} ${primary.map(desc).join(' và ')}${borrowed?' từ Quan Lộc xung chiếu':''}`:'Hình mẫu bạn đời cần xét thêm các sao phụ và thế hội chiếu của Phu Thê'},
   appearanceEvidence:{support:beauty,pressure:harsh,localSources:entries.filter(e=>e.host.index===spouse.index).map(e=>e.star.name)},
 };
}
