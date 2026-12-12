import portraits from '@/data/tuvi/chan-dung-ban-doi.json';
import { getSurroundedIndices } from './tuviEngine';
import { explainTuViTerms } from './tuvi-reading-context';
import type { TuViChartData, PalaceView, StarView } from './tuviTypes';
export interface PersonalDetail { id: string; title: string; text: string; evidence: string[] }
const natal=(p:PalaceView)=>[...p.majorStars,...p.leftStars,...p.rightStars].filter(s=>!s.isYearly);
const describe=(s:StarView)=>`${s.name}${s.brightness?` (${s.brightness})`:''}`;
function context(chart:TuViChartData,palace:PalaceView){
  const around=getSurroundedIndices(palace.index);
  const opposite=chart.palaces[around.opposite];
  const borrowed=!palace.majorStars.filter(s=>!s.isYearly).length;
  const effective=(borrowed?opposite:palace).majorStars.filter(s=>!s.isYearly);
  const entries=around.all.flatMap(index=>natal(chart.palaces[index]).map(star=>({star,host:chart.palaces[index]})));
  const find=(names:string[])=>entries.filter(e=>names.includes(e.star.name)||names.includes(`Hóa ${e.star.mutagen}`));
  const evidence=(matches=entries)=>matches.map(({star,host})=>`${describe(star)}${star.mutagen?` Hóa ${star.mutagen}`:''} tại ${host.name} (${host.canChi}), ${host.index===palace.index?'tọa thủ':host.index===opposite.index?'xung chiếu':'tam hợp'}.`);
  const detail=(id:string,title:string,text:string,matches=entries):PersonalDetail=>({id,title,text:explainTuViTerms(text),evidence:evidence(matches)});
  return {opposite,borrowed,effective,entries,find,detail};
}

export function interpretPartnerDetails(chart:TuViChartData,score:number):PersonalDetail[]{
  const palace=chart.palaces.find(p=>p.name==='Phu Thê')!;
  const c=context(chart,palace), partner=chart.birthInput.gender==='male'?'người vợ':'người chồng';
  const young=chart.thienBan.viewYear-chart.birthInput.year<18;
  const leading=c.effective.slice(0,2);
  const portrait=leading.map(star=>{
    const p=(portraits as Record<string,{appearance:string;character:string;weak:string}>)[star.name];
    return p?`${describe(star)} gợi ${p.appearance}, ${star.brightnessShort==='H'?p.weak:p.character}.`:'';
  }).filter(Boolean).join(' ');
  const flair=c.find(['Đào Hoa','Hồng Loan','Thiên Hỷ','Văn Xương','Văn Khúc','Thiên Riêu','Long Trì','Phượng Các','Thanh Long','Hóa Khoa']);
  const sourcing=c.borrowed?`Phu Thê Vô Chính Diệu nên đọc ${leading.map(describe).join(' và ')||'các sao hỗ trợ'} từ Quan Lộc xung chiếu; hình mẫu bạn đời vì vậy có thể gắn với môi trường trưởng thành và công việc.`:'';
  const voids=palace.tuanTrietBadges.length?`${palace.tuanTrietBadges.join('/')} nhắc rằng ấn tượng ban đầu và điều thực sự phù hợp có thể khác nhau, cần thời gian tìm hiểu.`:'';
  const resources=c.find(['Tử Vi','Thiên Phủ','Vũ Khúc','Lộc Tồn','Hóa Lộc','Hóa Quyền','Tả Phù','Hữu Bật','Thiên Khôi','Thiên Việt']);
  resources.push(...c.entries.filter(e=>e.star.name==='Thái Âm'&&e.star.brightnessShort==='M'));
  const skills=c.find(['Thiên Cơ','Thiên Lương','Thiên Đồng','Văn Xương','Văn Khúc','Hóa Khoa']);
  const bold=c.find(['Thất Sát','Phá Quân','Tham Lang']);
  const risk=c.find(['Kình Dương','Đà La','Địa Không','Địa Kiếp','Đại Hao','Hóa Kỵ']);
  let money=resources.length?`${resources.slice(0,4).map(e=>e.star.mutagen?`${e.star.name} Hóa ${e.star.mutagen}`:e.star.name).join(', ')} cho thấy ${partner} có thể có khả năng tổ chức nguồn lực, tạo thu nhập hoặc nhận hỗ trợ về kinh nghiệm và điều kiện ban đầu. Khuynh hướng phù hợp là công việc có trách nhiệm, quyền chủ động hoặc hoạt động kinh doanh có nền tảng.`
    :skills.length?`Năng lực của ${partner} thiên về chuyên môn, học hỏi và uy tín nghề nghiệp. Thu nhập có thể ổn định dần nhờ tay nghề và sự bền bỉ, thay vì dựa vào một bước đột phá ngắn hạn.`
    :`Căn cứ hiện có chưa đủ mạnh để xem nền tảng kinh tế của ${partner} là một lợi thế sẵn có. Cần nhìn vào khả năng tự lập, nghề nghiệp và trách nhiệm thực tế khi cùng tính chuyện lâu dài.`;
  if(bold.length&&risk.length)money+=` Bộ sao quyết liệt đi cùng ${risk.slice(0,3).map(e=>e.star.mutagen==='Kỵ'?'Hóa Kỵ':e.star.name).join(', ')} gợi cách kiếm tiền táo bạo nhưng biến động, cần thống nhất giới hạn rủi ro và giữ khả năng chi trả.`;
  else if(risk.length||score<60)money+=' Những sức ép trong cung vẫn đòi hỏi quản lý nguồn lực thận trọng, nên các dấu hiệu hỗ trợ chưa đủ để kết luận đối phương có kinh tế dư dả.';
  else money+=' Khả năng hỗ trợ kinh tế chung phụ thuộc vào cách hai người phối hợp; các dấu hiệu này không xác nhận sẵn việc giàu có hay được thừa hưởng.';
  const career=chart.palaces.find(p=>p.name==='Quan Lộc')!,travel=chart.palaces.find(p=>p.name==='Thiên Di')!;
  const bright=(p:PalaceView)=>natal(p).some(s=>s.type==='major'&&['M','V','Đ'].includes(s.brightnessShort));
  const social=c.find(['Đào Hoa','Hồng Loan','Thiên Hỷ','Thiên Khôi','Thiên Việt','Tả Phù','Hữu Bật']);
  const delayedSources=[...palace.tuanTrietBadges,...c.find(['Cô Thần','Quả Tú']).map(e=>e.star.name)];
  const delayed=delayedSources.length;
  const meet=bright(career)&&bright(travel)?'Môi trường công việc, đối tác hoặc những dịp thay đổi môi trường sống là hướng gặp gỡ đáng chú ý, vì Quan Lộc và Thiên Di có chính tinh sáng hỗ trợ.'
    :social.length?'Các mối quan hệ bạn bè, học tập và giao tiếp xã hội là hướng dễ mở ra cơ hội tìm hiểu, nhờ nhóm sao kết nối hội về Phu Thê.'
    :'Duyên gặp gỡ có thể phát triển từ quá trình cùng học hỏi và quan sát cách sống của nhau; lá số chưa đủ căn cứ để gán một nơi gặp cụ thể.';
  return [
    c.detail('appearance','Ngoại hình & Khí chất đối phương',`${young?'Về hình mẫu bạn đời lâu dài,':'Khi đọc hình mẫu'} ${partner} ${young?'có thể được hình dung qua':'qua'} cung Phu Thê, nên chú ý thần thái hơn một chuẩn ngoại hình cố định. ${sourcing} ${portrait||'Chưa có chính tinh rõ để mô tả nét diện mạo riêng.'} ${flair.length?`${[...new Set(flair.map(e=>e.star.mutagen==='Khoa'?'Hóa Khoa':e.star.name))].slice(0,4).join(', ')} bổ sung nét duyên, sự tinh tế hoặc cách thể hiện chỉn chu.`:''} ${voids}`.replace(/\s+/g,' ').trim(),[...c.entries.filter(e=>leading.includes(e.star)),...flair]),
    c.detail('partner-resources','Tài chính & Năng lực sự nghiệp của bạn đời',money,[...new Set([...resources,...skills,...bold,...risk])]),
    c.detail('meeting','Duyên gặp gỡ & Cách tiến tới',`${meet} ${delayed?`${[...new Set(delayedSources)].join(', ')} gợi nhu cầu trải nghiệm và xây niềm tin từ từ; sự chậm lại không đồng nghĩa duyên bị đóng.`:'Sự cởi mở có ích hơn khi đi cùng khả năng nói rõ mong muốn, mức độ cam kết và giới hạn riêng.'} ${young?'Ở tuổi hiện tại, trọng tâm là hiểu cảm xúc và giữ sự an toàn trong các mối quan hệ.':`Muốn tiến xa với ${partner}, nên quan sát cách hai người giải quyết bất đồng và chia sẻ trách nhiệm qua thời gian.`}`),
  ];
}

export function interpretPropertyDetails(chart:TuViChartData,score:number):PersonalDetail[]{
  const palace=chart.palaces.find(p=>p.name==='Điền Trạch')!;
  const c=context(chart,palace);
  const wealth=c.find(['Tử Vi','Thiên Phủ','Vũ Khúc','Lộc Tồn','Hóa Lộc','Ân Quang','Thiên Quý']);
  wealth.push(...c.entries.filter(e=>e.star.name==='Thái Âm'&&e.star.brightnessShort==='M'));
  const changing=c.find(['Phá Quân','Thiên Mã','Đại Hao']);
  const moves=c.find(['Thiên Mã','Phá Quân','Thiên Cơ','Tang Môn','Thiên Hư']);
  const roots=c.find(['Thiên Phủ','Thái Âm','Thiên Lương','Lộc Tồn']);
  const retain=c.find(['Thái Âm','Thiên Phủ','Lộc Tồn','Hóa Lộc']);
  const trading=c.find(['Vũ Khúc','Tham Lang']).concat(c.entries.filter(e=>e.star.name==='Thất Sát'&&['M','V','Đ'].includes(e.star.brightnessShort)));
  const risk=c.find(['Địa Không','Địa Kiếp','Đại Hao','Hóa Kỵ']);
  const law=c.find(['Hóa Kỵ','Quan Phủ','Thiên Hình','Kình Dương','Đà La']);
  const repair=c.find(['Hỏa Tinh','Linh Tinh','Địa Kiếp']);
  const effortSources=[...(c.borrowed?['Vô Chính Diệu']:[]),...palace.tuanTrietBadges,...changing.map(e=>e.star.name)];
  const effort=effortSources.length;
  const names=(entries:typeof c.entries)=>[...new Set(entries.map(e=>e.star.mutagen==='Kỵ'?'Hóa Kỵ':e.star.mutagen==='Lộc'?'Hóa Lộc':e.star.name))].slice(0,4).join(', ');
  const youth=chart.thienBan.viewYear-chart.birthInput.year<18?'Đây là định hướng tích lũy khi trưởng thành; hiện tại nên ưu tiên nền tảng học tập và khả năng tự lập. ':'';
  return [
    c.detail('ownership','Duyên sở hữu & Nguồn gốc nhà đất',`${youth}${wealth.length?`${names(wealth)} gợi khả năng tích lũy tài sản, giữ nền vật chất hoặc có cơ hội nhận sự giúp đỡ từ gia đình. Đây là dấu hiệu hỗ trợ, chưa đủ xác định một khoản thừa kế hay nhà đất sẵn có.`:'Nguồn sao chưa cho thấy lợi thế rõ về tài sản được trao sẵn; khả năng tạo lập chỗ ở nên được nhìn từ năng lực tích lũy của bản thân.'} ${effort?`${[...new Set(effortSources)].join(', ')} gợi quá trình tự gây dựng, có thể điều chỉnh nơi ở trước khi tìm được sự ổn định bền hơn.`:'Nền cung nghiêng về vun đắp từng bước, thích hợp củng cố nguồn lực trước khi mở rộng tài sản.'} ${score<60?'Điểm cung còn thấp nên cần tính tới trở ngại và chi phí duy trì, tránh suy từ sao tốt riêng lẻ thành việc sở hữu sẽ dễ dàng.':''}`),
    c.detail('stability','Xu hướng ổn định hay dịch chuyển',`${moves.length?`${names(moves)} làm nổi bật nhu cầu thay đổi nơi sống, điều chỉnh môi trường hoặc cải thiện điều kiện sinh hoạt.`:'Các sao dịch chuyển chưa nổi bật trong trục Điền, nên chưa có cơ sở nhấn mạnh việc đổi chỗ ở liên tục.'} ${roots.length?`${names(roots)} đồng thời coi trọng an cư, sự yên tĩnh và cảm giác có nơi để gắn bó lâu dài.`:'Sự ổn định có thể đến từ việc tìm được môi trường phù hợp với nhịp sống hơn là giữ nguyên một nơi ở bằng mọi giá.'} ${moves.length&&roots.length?'Hai xu hướng cùng tồn tại gợi việc thay đổi để tìm được chỗ an cư phù hợp, không nhất thiết là luôn muốn dịch chuyển.':'Nên phân biệt thay đổi vì nhu cầu thực tế với thay đổi do bất an nhất thời.'}`,[...moves,...roots]),
    c.detail('property-strategy','Duyên tích sản & Đầu tư bất động sản',`${retain.length?`${names(retain)} thiên về mua để ở lâu dài hoặc giữ tài sản bền, coi trọng giá trị sử dụng và sức chịu đựng qua biến động.`:'Khả năng tích sản cần được xây từ nguồn thu, thanh khoản và sự hiểu biết thị trường, chưa có bộ sao rõ để ưu tiên nắm giữ nhà đất.'} ${trading.length?`${names(trading)} có thể nghiêng về mua bán chủ động, tìm cơ hội cải tạo hoặc khai thác giá trị tài sản; hứng thú với giao dịch ngắn hạn cần đi cùng khả năng định giá và chịu rủi ro.`:''} ${risk.length?`${names(risk)} nhắc thận trọng với vay đòn bẩy và khoản tiền khó rút ra khi cần, ưu tiên khả năng trả nợ thay vì kỳ vọng tăng giá.`:'Dù nền sao hỗ trợ, quyết định đầu tư vẫn cần dựa vào dòng tiền, pháp lý và khoản dự phòng có thể sử dụng.'}`,[...retain,...trading,...risk]),
    c.detail('property-care','Lưu ý về nhà cửa & Giấy tờ',`${law.length?`${names(law)} gợi điểm cần kỹ về giấy tờ, quyền sở hữu và thỏa thuận. Nên kiểm tra sổ đỏ, hợp đồng mua bán, quy hoạch và ranh giới sử dụng để hạn chế tranh chấp.`:'Khi xác lập nơi ở hoặc tài sản, vẫn nên kiểm tra giấy tờ, tình trạng sở hữu và các nghĩa vụ liên quan trước khi thỏa thuận.'} ${repair.length?`${names(repair)} nhắc chú ý chất lượng điện nước, phòng cháy và khả năng phát sinh chi phí sửa chữa; đây là hướng kiểm tra thực tế, không phải kết luận sẽ có sự cố.`:'Chất lượng sử dụng và chi phí bảo trì cần được cân nhắc cùng giá mua để tránh tài sản trở thành gánh nặng kéo dài.'}`,[...law,...repair]),
  ];
}
