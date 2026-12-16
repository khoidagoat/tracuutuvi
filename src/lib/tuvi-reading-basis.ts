import profiles from '@/data/tuvi/spouse-profiles.json';
import voices from '@/data/tuvi/van-phong-chinh-tinh.json';
import { getSurroundedIndices } from './tuviEngine';
import type { PalaceView, StarView, TuViChartData } from './tuviTypes';
import type { ReadingBasis, ReadingEvidence, ReadingSource } from './reading-basis-types';

const natal=(p:PalaceView)=>[...p.majorStars,...p.leftStars,...p.rightStars].filter(s=>!s.isYearly);
const pretty=(s:string)=>s==='Tử Nữ'?'Tử Tức':s;
const desc=(s:StarView)=>`${s.name}${s.brightness?` (${s.brightness})`:''}${s.mutagen?` Hóa ${s.mutagen}`:''}`;
const isBright=(s:StarView)=>['M','V','Đ'].includes(s.brightnessShort);
const unique=(items:string[])=>[...new Set(items)];
const themes:Record<string,{area:string;support:string;pressure:string;mixed:string}>={
  'Mệnh':{area:'cách nhìn nhận bản thân',support:'dễ bộc lộ năng lực khi có người ghi nhận đúng điều mình làm tốt',pressure:'có thể tự bảo vệ mình bằng cách giữ kín nhu cầu hoặc phản ứng mạnh khi bị đánh giá',mixed:'Khả năng tự chủ đi cùng sự nhạy cảm với phản hồi, nên điều cần học là tiếp nhận góp ý mà vẫn giữ được cách nhìn riêng.'},
  'Quan Lộc':{area:'công việc và vị trí nghề nghiệp',support:'có cơ hội được tin giao trách nhiệm hoặc phát triển bằng năng lực đã tích lũy',pressure:'dễ thấy việc chứng minh năng lực trở thành gánh nặng, nhất là khi tiêu chuẩn và quyền quyết định chưa rõ',mixed:'Cơ hội nghề nghiệp có thể đi cùng sức ép thể hiện, vì vậy chất lượng công việc cần được nhìn cùng giới hạn trách nhiệm.'},
  'Tài Bạch':{area:'cách tạo thu nhập và giữ nguồn lực',support:'có điểm tựa để biến chuyên môn, uy tín hoặc sự hợp tác thành nguồn thu',pressure:'dễ khó giữ thành quả khi kỳ vọng tăng nhanh hơn khả năng kiểm soát cam kết và biến động',mixed:'Khả năng tạo thu nhập và khả năng giữ tiền có thể khác nhau, nên một cơ hội tốt vẫn cần được xét cùng mức chịu rủi ro.'},
  'Phu Thê':{area:'cách gắn bó và đón nhận tình cảm',support:'dễ cảm nhận sự quan tâm khi đối phương cư xử nhất quán và tôn trọng nhu cầu riêng',pressure:'có thể vừa muốn được gần gũi vừa dè dặt trước cảm giác bị kiểm soát hoặc không được hiểu',mixed:'Sức hút và sự dè dặt cùng hiện diện, nên mức độ sẵn sàng gắn bó cần được hiểu qua cả nhu cầu gần gũi lẫn điều khiến mỗi người phòng thủ.'},
  'Điền Trạch':{area:'nhà cửa, sự ổn định và khoảng riêng',support:'có điểm tựa để vun đắp một môi trường sống dễ an tâm và duy trì lâu dài',pressure:'dễ thấy mong muốn ổn định bị giằng co với chi phí, trách nhiệm hoặc khác biệt nếp sống',mixed:'Mong muốn có chỗ dựa riêng cần đi cùng khả năng thích nghi với nếp sống và nguồn lực thực tế.'},
  'Tử Nữ':{area:'cách chăm sóc và kỳ vọng với thế hệ sau',support:'dễ phát huy sự nâng đỡ khi chú ý đến khả năng và nhu cầu riêng của trẻ',pressure:'có thể đặt kỳ vọng cao hoặc quá lo lắng, làm việc chăm sóc thiếu khoảng thở',mixed:'Sự tận tâm có thể thành sức ép nếu mong muốn bảo vệ lấn át khả năng tự lập của trẻ.'},
  'Phụ Mẫu':{area:'sự gắn bó và kỳ vọng giữa các thế hệ',support:'có thể nhận được sự nâng đỡ khi giữ được cách trao đổi tôn trọng',pressure:'dễ thấy bổn phận và lựa chọn riêng kéo về hai phía',mixed:'Tình thân và khác biệt quan điểm có thể cùng tồn tại, nên sự hiếu thuận cần có chỗ cho quyền tự quyết.'},
  'Huynh Đệ':{area:'sự gần gũi và ranh giới với anh chị em',support:'có thể giữ được sự hỗ trợ nhờ hiểu hoàn cảnh riêng của nhau',pressure:'dễ nhạy cảm khi sự quan tâm, trách nhiệm hoặc cơ hội bị đem ra so sánh',mixed:'Sự gắn bó không đòi hỏi mọi người cùng lựa chọn một cách sống, nhất là khi điều kiện riêng đã thay đổi.'},
  'Nô Bộc':{area:'quan hệ hợp tác và người đồng hành',support:'dễ nhận được sự cộng tác có ích khi vai trò và thiện chí được thể hiện rõ',pressure:'có thể khó chịu vì sự thiếu nhất quán, cạnh tranh hoặc kỳ vọng cho nhận không cân bằng',mixed:'Khả năng kết nối cần đi cùng việc nhận ra ai thực sự đáng tin và giới hạn mình sẵn lòng hỗ trợ.'},
  'Thiên Di':{area:'cách bước vào môi trường bên ngoài',support:'có thêm cơ hội khi chủ động trao đổi và để năng lực được nhìn thấy',pressure:'dễ tốn sức thích nghi khi nhịp bên ngoài thay đổi hoặc phải liên tục chứng minh mình',mixed:'Môi trường mới có thể mở đường đồng thời làm tăng nhu cầu tự bảo vệ, nên cần thời gian để hiểu người và việc.'},
  'Phúc Đức':{area:'điểm tựa tinh thần và nếp gia đình',support:'có thể tìm lại sự an tâm qua những giá trị và mối gắn bó đáng tin',pressure:'dễ mang kỳ vọng của gia đình hoặc nỗi lo chưa nói thành sức ép bên trong',mixed:'Gắn bó với cội nguồn có ích hơn khi vẫn cho phép bản thân điều chỉnh những kỳ vọng không còn phù hợp.'},
  'Tật Ách':{area:'cách giữ nhịp sinh hoạt và hồi phục',support:'có điều kiện giữ sức bền khi biết lắng nghe giới hạn cơ thể và duy trì nếp sống phù hợp',pressure:'dễ bỏ qua nhu cầu hồi phục khi căng thẳng hoặc trách nhiệm kéo dài',mixed:'Khả năng chịu đựng không đồng nghĩa đã hồi phục đủ, nên cảm nhận về sức khỏe cần đi cùng việc theo dõi thực tế.'}
};
type Entry={star:StarView;host:PalaceView;origin:'local'|'opposite'|'triad';rank:number};
const source=(chart:TuViChartData,e:Entry):ReadingSource=>({system:'tuvi',person:chart.thienBan.fullName,palaceIndex:e.host.index,star:e.star.name,...(e.star.mutagen?{mutagen:e.star.mutagen}:{}),origin:e.origin});
const at=(e:Entry)=>`${desc(e.star)} tại ${pretty(e.host.name)} (${e.host.canChi}), ${e.origin==='local'?'ngay tại cung':e.origin==='opposite'?'từ cung đối diện chiếu về':'từ cung tam hợp chiếu về'}`;
const groups=[
  {id:'khoa',names:['Văn Xương','Văn Khúc'],mutagen:'Khoa',tone:'support',meaning:'Sự rõ ràng, khả năng học hỏi và cách diễn đạt có thể giúp tháo gỡ vướng mắc'},
  {id:'loc',names:['Lộc Tồn'],mutagen:'Lộc',tone:'support',meaning:'Sự rộng rãi và khả năng tích lũy tạo thêm điểm tựa, nhưng vẫn cần xét khả năng giữ thành quả'},
  {id:'helpers',names:['Thiên Khôi','Thiên Việt','Tả Phù','Hữu Bật'],tone:'support',meaning:'Sự hỗ trợ từ người khác dễ phát huy khi biết tiếp nhận góp ý và làm rõ phần trách nhiệm của mình'},
  {id:'quyen',names:[],mutagen:'Quyền',tone:'support',meaning:'Nhu cầu chủ động và chịu trách nhiệm rõ hơn, cần đi cùng việc dành chỗ cho ý kiến khác'},
  {id:'joy',names:['Đào Hoa','Hồng Loan','Thiên Hỷ'],tone:'support',meaning:'Sự duyên dáng và nhu cầu kết nối dễ được nhận ra, còn mức bền vững vẫn cần thời gian'},
  {id:'mobility',names:['Thiên Mã'],tone:'support',meaning:'Việc mở rộng môi trường và phạm vi giao tiếp có thể giúp xuất hiện những hướng phát triển mới'},
  {id:'ky',names:[],mutagen:'Kỵ',tone:'pressure',meaning:'Kỳ vọng chưa được nói rõ dễ thành lo nghĩ, khiến sự cẩn trọng chuyển thành tự gây áp lực'},
  {id:'khong-kiep',names:['Địa Không','Địa Kiếp'],tone:'pressure',meaning:'Nhu cầu thay đổi hoặc phản ứng trước hụt hẫng có thể mạnh, dễ làm kế hoạch thiếu độ bền'},
  {id:'sharp',names:['Kình Dương'],tone:'pressure',meaning:'Xu hướng phản ứng thẳng và muốn tự quyết rõ hơn khi gặp cản trở, dễ làm việc nhường nhau trở nên khó'},
  {id:'entangled',names:['Đà La'],tone:'pressure',meaning:'Sự vướng mắc dễ kéo dài trong suy nghĩ, khiến điều chưa được giải quyết tích tụ thành bức xúc hoặc sự dè dặt'},
  {id:'hot',names:['Hỏa Tinh','Linh Tinh'],tone:'pressure',meaning:'Cường độ cảm xúc dễ tăng nhanh khi bị dồn ép, khiến cách phản ứng đôi lúc đi trước khả năng cân nhắc'},
  {id:'hao',names:['Đại Hao','Tiểu Hao'],tone:'pressure',meaning:'Nguồn lực dễ bị phân tán vào nhiều nhu cầu, nên cần phân biệt điều có giá trị lâu dài với sự thôi thúc trước mắt'},
  {id:'alone',names:['Cô Thần','Quả Tú'],tone:'pressure',meaning:'Nhu cầu tự xoay xở và giữ khoảng riêng dễ làm những băn khoăn không được chia sẻ kịp thời'}
] as const;

export function buildPalaceReadingBasis(chart:TuViChartData,palaceIndex:number,score?:number,focus?:string[]):ReadingBasis{
  const palace=chart.palaces[palaceIndex],around=getSurroundedIndices(palaceIndex),opposite=chart.palaces[around.opposite];
  const entries:Entry[]=[palace,opposite,chart.palaces[around.triadA],chart.palaces[around.triadB]].flatMap((host,i)=>natal(host).map(star=>({star,host,origin:i===0?'local' as const:i===1?'opposite' as const:'triad' as const,rank:i===0?4:i===1?2:1})));
  const borrowed=!natal(palace).some(s=>s.type==='major');
  const majors=natal(borrowed?opposite:palace).filter(s=>s.type==='major');
  const main=entries.filter(e=>e.host.index===(borrowed?opposite:palace).index&&e.star.type==='major');
  const theme=themes[palace.name]||themes.Mệnh;
  const starNames=majors.map(desc).join(' và ');
  const coreObservation=borrowed?`${pretty(palace.name)} tại ${palace.canChi} Vô Chính Diệu, không có chính tinh trực tiếp tọa thủ${starNames?`, mượn ${starNames} ở ${pretty(opposite.name)} (${opposite.canChi}) từ phía đối diện`:''}.`:`${starNames} trực tiếp tọa ${pretty(palace.name)} tại ${palace.canChi}.`;
  const traits=majors.map(s=>(voices as Record<string,{bright:string;subdued:string}>)[s.name]?.[isBright(s)?'bright':'subdued']).filter(Boolean);
  const coreMeaning=traits.join(' ')||'Xu hướng của cung cần được nhìn qua môi trường và các sao hội về, nên khả năng thích nghi có vai trò đáng chú ý.';
  const evidence:ReadingEvidence[]=[{id:'primary',title:'Nét chính và nơi hình thành',observation:coreObservation,interpretation:coreMeaning,tone:'context',sources:main.length?main.map(e=>source(chart,e)):[{system:'tuvi',person:chart.thienBan.fullName,palaceIndex:palace.index,value:'Vô Chính Diệu',origin:'local'}]}];
  const matched=groups.filter(group=>!focus||focus.includes(group.id)).map(group=>({group,hits:entries.filter(e=>group.names.some(n=>n===e.star.name)||('mutagen' in group&&e.star.mutagen===group.mutagen))})).filter(g=>g.hits.length).map(g=>({...g,priority:Math.max(...g.hits.map(e=>e.rank))*10+('mutagen' in g.group?5:0)+g.hits.length})).sort((a,b)=>b.priority-a.priority||a.group.id.localeCompare(b.group.id));
  const selected=(['support','pressure'] as const).flatMap(tone=>matched.filter(g=>g.group.tone===tone).slice(0,2));
  for(const {group,hits} of selected){
    const chosen=hits.toSorted((a,b)=>b.rank-a.rank).slice(0,3);
    evidence.push({id:group.id,title:group.tone==='support'?'Điểm tựa đang hiện diện':'Sức ép cần hiểu đúng',observation:`${chosen.map(at).join('. ')}.`,interpretation:`${group.meaning}. ${chosen.some(e=>e.origin==='local')?'Ảnh hưởng ở ngay tại cung, nên dễ biểu lộ trực tiếp trong cách lựa chọn và phản ứng.':'Ảnh hưởng này đến qua người và hoàn cảnh bên ngoài, mức phát huy còn tùy môi trường thực tế.'} Trong ${theme.area}, điều này ${group.tone==='support'?theme.support:theme.pressure}.`,tone:group.tone,sources:chosen.map(e=>source(chart,e))});
  }
  if(palace.tuanTrietBadges.length)evidence.push({id:'void',title:'Nhịp phát triển và sự điều chỉnh',observation:`${unique(palace.tuanTrietBadges).join(' và ')} cùng án tại ${pretty(palace.name)} (${palace.canChi}).`,interpretation:borrowed?'Những ảnh hưởng được tiếp nhận qua cung đối diện cần được chọn lọc, vì vậy sự vững vàng thường hình thành sau khi đã hiểu môi trường phù hợp với mình.':majors.some(isBright)?'Năng lực sẵn có có thể gặp nhịp phát triển chậm hoặc phải đổi cách thể hiện, nên tiến độ ban đầu chưa phản ánh hết sức bền về sau.':'Một khoảng dừng có thể giúp điều chỉnh những phản ứng quá nhanh, đồng thời đòi hỏi sự kiên nhẫn trước lúc tìm được cách đi phù hợp.',tone:'context',sources:palace.tuanTrietBadges.map(value=>({system:'tuvi',person:chart.thienBan.fullName,palaceIndex:palace.index,value,origin:'local'}))});
  evidence.push({id:'field',title:'Phân biệt bản thân với ảnh hưởng bên ngoài',observation:`Cung đối diện là ${pretty(opposite.name)} tại ${opposite.canChi}, hai cung tam hợp là ${[around.triadA,around.triadB].map(i=>`${pretty(chart.palaces[i].name)} tại ${chart.palaces[i].canChi}`).join(' và ')}.`,interpretation:`Sao tại cung nói gần hơn đến cách biểu lộ trực tiếp, còn sao từ phía đối diện hoặc hai cung tam hợp nhấn mạnh tác động của người và hoàn cảnh. Với ${theme.area}, hai lớp ảnh hưởng cần được đọc cùng nhau.`,tone:'context',sources:[around.opposite,around.triadA,around.triadB].map(palaceIndex=>({system:'tuvi',person:chart.thienBan.fullName,palaceIndex,origin:palaceIndex===around.opposite?'opposite':'triad'}))});
  const helpful=evidence.find(e=>e.tone==='support'),hard=evidence.find(e=>e.tone==='pressure');
  const shade=majors.some(isBright)&&majors.some(s=>s.brightnessShort==='H')?'Các chính tinh có độ sáng khác nhau, nên mặt dễ bộc lộ và mặt cần rèn luyện có thể phát triển không cùng nhịp.':borrowed?'Nét riêng có thể rõ dần qua cách chọn môi trường và những người gắn bó lâu dài.':majors.some(s=>s.brightnessShort==='H')?'Khả năng này cần được rèn qua trải nghiệm để bớt bị chi phối bởi mặt nhạy cảm của chính tinh.':'Khuynh hướng này dễ bộc lộ hơn khi hoàn cảnh cho phép giữ được cách làm nhất quán.';
  const firstSentence=(s:string)=>s.split(/(?<=[.!?])\s+/)[0];
  const pairing=helpful?.id==='khoa'&&hard?.id==='ky'?'Khả năng suy xét kỹ có thể vừa giúp gỡ rối vừa làm nỗi lo kéo dài, nhất là khi chưa phân biệt được điều cần kiểm tra với điều đã đủ rõ.':helpful?.id==='joy'&&hard?.id==='alone'?'Nhu cầu được gần gũi có thể xuất hiện cùng sự dè dặt, khiến vẻ ngoài dễ mến chưa phản ánh hết khoảng riêng người này cần giữ.':helpful?.id==='loc'&&['hao','khong-kiep'].includes(hard?.id||'')?'Điểm thuận trong việc tạo nguồn lực có thể đi cùng khả năng phân tán thành quả, nên tạo ra giá trị và giữ được giá trị là hai việc cần quan sát riêng.':theme.mixed;
  const pivotal=hard||helpful;
  const opening=[coreObservation,traits.length?firstSentence(traits[0]):firstSentence(coreMeaning),pivotal?firstSentence(pivotal.interpretation):shade,score!==undefined&&score<60?`Trong ${theme.area}, những lợi thế riêng cần được đặt trong giới hạn sức lực và nguồn lực hiện có.`:helpful&&hard?pairing:evidence.find(e=>e.id==='void')?firstSentence(evidence.find(e=>e.id==='void')!.interpretation):theme.mixed].join(' ');
  const brief=(e:ReadingEvidence)=>{
    const s=e.sources[0],host=s.palaceIndex===undefined?palace:chart.palaces[s.palaceIndex];
    return `${s.star}${s.mutagen?` Hóa ${s.mutagen}`:''} ${s.origin==='local'?'tại cung':`từ ${pretty(host.name)} chiếu về`}`;
  };
  const synthesis=helpful&&hard?`${brief(helpful)} bổ sung một điểm tựa cho ${theme.area}. ${firstSentence(helpful.interpretation)} Đồng thời, ${brief(hard)} nhấn thêm mặt cần lưu tâm. ${firstSentence(hard.interpretation)} ${pairing}`:helpful?`${brief(helpful)} là điểm đáng chú ý khi nhìn về ${theme.area}. ${helpful.interpretation}`:hard?`${brief(hard)} tác động vào ${theme.area}. ${hard.interpretation}`:`${pretty(palace.name)} cần được đọc sát theo ${starNames||'các sao hội chiếu'} và thế cung cụ thể. ${theme.mixed}`;
  return {paragraphs:[opening,synthesis],entries:evidence};
}

export function buildSpouseReadingBasis(chart:TuViChartData,id:string,score:number):ReadingBasis{
  const focus:Record<string,string[]>={appearance:['khoa','joy','sharp','entangled','hot','alone'],personality:['khoa','joy','ky','sharp','entangled','hot','alone','quyen'],'partner-resources':['loc','helpers','quyen','ky','khong-kiep','hao','sharp','entangled','hot'],meeting:['mobility','joy','helpers','alone']};
  const spouse=chart.palaces.find(p=>p.name==='Phu Thê')!,base=buildPalaceReadingBasis(chart,spouse.index,score,focus[id]);
  const soul=buildPalaceReadingBasis(chart,chart.soulPalaceIndex);
  const primary=(p:PalaceView)=>natal(p).filter(s=>s.type==='major').length?natal(p).filter(s=>s.type==='major'):natal(chart.palaces[getSurroundedIndices(p.index).opposite]).filter(s=>s.type==='major');
  const self=primary(chart.palaces[chart.soulPalaceIndex]),ideal=primary(spouse);
  const need=(stars:StarView[])=>unique(stars.map(s=>(profiles as Record<string,{need:string}>)[s.name]?.need).filter(Boolean)).join(' và ');
  const ownNeed=need(self)||'thời gian quan sát trước khi tin cậy',partnerNeed=need(ideal)||'sự nhất quán khi đã gần gũi';
  const context:Record<string,string>={
    appearance:`Khí chất của hình mẫu bạn đời chịu ảnh hưởng trước hết từ ${ideal.map(desc).join(' và ')||'các sao hội về Phu Thê'}. Các sao về cảm xúc, sự tinh tế hay tính quyết liệt chỉ bổ sung sắc thái biểu lộ, không ấn định một khuôn mặt cụ thể.`,
    personality:`Bạn thường cần ${ownNeed}, trong khi hình mẫu gắn bó đề cao ${partnerNeed}. ${ownNeed===partnerNeed?'Sự gần nhau về nhu cầu giúp dễ đồng cảm, nhưng cả hai vẫn có thể chờ người kia hiểu điều mình chưa nói.':'Khác biệt này có thể tạo sức hút, đồng thời khiến cách thể hiện thiện ý chưa chắc đã trúng điều người nhận đang cần.'}`,
    'partner-resources':`Phương diện nghề nghiệp của hình mẫu bạn đời cần đọc từ ${ideal.map(desc).join(' và ')||'thế hội chiếu Phu Thê'}. Các sao trợ lực nói về điều kiện gây dựng và cách đón nhận hỗ trợ, còn sao gây sức ép nhấn mạnh giới hạn cần giữ khi cùng chia sẻ trách nhiệm.`,
    meeting:`Duyên gặp gỡ cần được đặt trong mối liên hệ giữa Phu Thê tại ${spouse.canChi} và ${pretty(chart.palaces[getSurroundedIndices(spouse.index).opposite].name)} đối diện. Một dấu hiệu liên quan môi trường nghề nghiệp hoặc giao tiếp chỉ gợi phạm vi dễ kết nối, chưa xác nhận một cuộc gặp nhất định.`
  };
  const modifiers=base.entries.filter(e=>e.tone!=='context');
  const anchors=modifiers.slice(0,2).map(e=>e.sources[0]).map(s=>`${s.star}${s.mutagen?` Hóa ${s.mutagen}`:''} ${s.origin==='local'?'trực tiếp ở Phu Thê':'hội chiếu về Phu Thê'}`).join(' và ');
  const detail:Record<string,string>={
    appearance:modifiers.length?`${anchors} bổ sung sắc thái bên cạnh chính tinh. Những ảnh hưởng này ${modifiers.some(e=>e.tone==='pressure')?'làm cách thể hiện có thể kín hoặc nghiêm hơn khi chưa thấy an tâm':'tăng sức hút ở phong thái và cách biểu đạt khi đã thoải mái'}. Cần quan sát cả lúc mới quen lẫn khi đã thân để hiểu nét riêng ấy.`:`Các sao về nét duyên và cách biểu đạt chưa tạo một ảnh hưởng riêng đủ nổi bật trong phạm vi đang xét. Vì vậy, ${ideal.map(desc).join(' và ')||'thế hội chiếu'} vẫn giữ vai trò chính trong việc gợi khí chất của hình mẫu.`,
    personality:`${base.paragraphs[1]} Khi bạn cần ${ownNeed}, cách người kia đáp lại có thể khác với điều họ vẫn quen coi là sự quan tâm.`,
    'partner-resources':`${anchors?`${anchors} bổ sung ảnh hưởng tới cách cùng gây dựng nguồn lực.`:'Chưa có nhóm trợ lực hoặc sức ép tài chính riêng nổi trội trong phạm vi này.'} ${modifiers.slice(0,2).map(e=>e.interpretation.split(/(?<=[.!?])\s+/)[0]).join(' ')} Điều cần tìm hiểu là khả năng biến năng lực thành nguồn thu và cách giữ trách nhiệm tài chính vừa sức, trước khi hình dung về mức sung túc chung.`,
    meeting:`${anchors?`${anchors} là các dấu hiệu bổ sung khi nhìn về cơ hội kết nối.`:`Trục Phu Thê đối chiếu ${pretty(chart.palaces[getSurroundedIndices(spouse.index).opposite].name)} chưa tạo một dấu hiệu dịch chuyển hay kết nối xã hội riêng nổi trội.`} ${modifiers.some(e=>e.id==='mobility')?'Việc thay đổi môi trường có thể mở rộng phạm vi quen biết, còn sự phù hợp cần được kiểm chứng sau khi nhịp sống ổn định hơn.':modifiers.some(e=>e.id==='helpers')?'Sự kết nối qua tập thể hoặc người hỗ trợ có thể giúp bắt đầu trao đổi, nhưng không quyết định thay mức độ tự nguyện của hai người.':'Việc tiến tới nên dựa vào cảm giác tin cậy hình thành qua tìm hiểu, thay vì buộc một cuộc gặp phải khớp với hoàn cảnh đã hình dung.'}`
  };
  const primaryMeaning=ideal.map(star=>{
    const p=(profiles as Record<string,{figure:string;dress:string;love:string;need:string;financeText:string}>)[star.name];
    if(!p)return '';
    const lower=(s:string)=>s.charAt(0).toLocaleLowerCase('vi')+s.slice(1);
    if(id==='appearance')return `Về khí chất và vẻ ngoài, ${star.name} gợi ${lower(p.figure)}. ${star.brightnessShort==='H'?'Sắc thái Hãm khiến cách biểu lộ có thể kín hoặc nghiêm hơn khi chưa thực sự thoải mái.':`Về phong cách, hình mẫu đối phương ${p.dress}.`}`;
    if(id==='partner-resources')return `Về nghề nghiệp và tài chính, ${star.name} gợi ${lower(p.financeText)}. ${star.brightnessShort==='H'?'Khả năng này cần thêm điều kiện thực tế và kỷ luật để phát huy ổn định.':'Cần tìm hiểu nghề nghiệp thực tế trước khi suy ra mức thu nhập hoặc khả năng hỗ trợ kinh tế.'}`;
    if(id==='personality')return `Trong cách yêu, hình mẫu đối phương ${p.love}. Nhu cầu đáng hiểu là ${p.need}.`;
    return `${star.name} gắn với nhu cầu ${p.need}. Mức sẵn sàng tiến tới thường rõ hơn khi đã thấy đối phương cư xử nhất quán qua thời gian.`;
  }).filter(Boolean).join(' ');
  const cardEntries=id==='personality'?[...base.entries,...soul.entries.filter(e=>e.id==='primary').map(e=>({...e,id:'self-primary',title:'Nhu cầu của người xem'}))]:base.entries;
  return {paragraphs:[context[id]||base.paragraphs[0],detail[id]||base.paragraphs[1]],entries:cardEntries.map(e=>({...e,...(e.id==='primary'&&primaryMeaning?{interpretation:primaryMeaning}:{}),sources:e.sources.map(s=>({...s,person:undefined}))}))};
}
