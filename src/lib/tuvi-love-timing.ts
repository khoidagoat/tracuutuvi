import { BRANCHES, STEMS, wrap12, getMinorFortune } from './tuviRules';
import { NATAL_MUTAGENS } from './tuvi-natal-rules';
import { getSurroundedIndices } from './tuviEngine';
import type { TuViChartData } from './tuviTypes';

export interface LoveTimingSignal { id: string; kind: 'positive' | 'caution'; points: number; reason: string }
export interface LoveTimingYear {
  year: number; age: number; canChi: string; signalScore: number;
  level: 'Rất sáng duyên' | 'Có cơ hội tốt' | 'Bình ổn' | 'Cần chậm lại';
  explanation: string; guidance: string; highlighted: boolean;
  signals: LoveTimingSignal[]; yearlyBranch: string; minorBranch: string; annualSpouseBranch: string;
}
const natal = (p: TuViChartData['palaces'][number]) => [...p.majorStars,...p.leftStars,...p.rightStars].filter(s=>!s.isYearly);
const displayPalace=(name:string)=>name==='Tử Nữ'?'Tử Tức':name;
const joy = ['Hồng Loan','Đào Hoa','Thiên Hỷ'];
const label = (score: number): LoveTimingYear['level'] => score>=78?'Rất sáng duyên':score>=64?'Có cơ hội tốt':score>=48?'Bình ổn':'Cần chậm lại';

/** Annual signals are independent of natal palace scores. No chart is mutated. */
export function scanLoveTimingWindow(chart: TuViChartData, startYear: number, years = 5): LoveTimingYear[] {
  if(!Number.isInteger(startYear)||startYear<chart.thienBan.lunarYear||!Number.isInteger(years)||years<1||years>20||startYear+years-1>2199)
    throw new Error('Khoảng quét cần từ năm sinh âm lịch trở đi, có 1–20 năm và kết thúc không quá 2199.');
  const spouse=chart.palaces.find(p=>p.name==='Phu Thê')!;
  const soul=chart.palaces[chart.soulPalaceIndex];
  const birthBranch=chart.thienBan.yearlyCanChi.split(' ')[1];
  const branchIndex=(index:number)=>chart.palaces[index].earthlyBranch;
  const majorAxes=chart.palaces.filter(p=>['Mệnh','Phu Thê','Thiên Di','Phúc Đức'].includes(p.name)).map(p=>p.index);
  const rows=Array.from({length:years},(_,offset):LoveTimingYear=>{
    const year=startYear+offset, age=year-chart.thienBan.lunarYear+1;
    const stem=STEMS[((year-4)%10+10)%10], y=wrap12(year-4), yearly=wrap12(y-2);
    const minor=getMinorFortune(birthBranch,chart.birthInput.gender,age,chart.thienBan.lunarMonth,chart.birthInput.timeIndex).palaceIndex;
    // The annual Mệnh is at the year's branch, Phu Thê is two houses backwards.
    const annualSpouse=wrap12(yearly-2);
    const axes=new Set([...majorAxes,annualSpouse]);
    const signals:LoveTimingSignal[]=[];
    const push=(id:string,kind:LoveTimingSignal['kind'],points:number,reason:string)=>signals.push({id,kind,points,reason});
    for(const host of new Set([yearly,minor])){
      const p=chart.palaces[host], modes=[host===yearly?'Lưu Niên':'',host===minor?'Tiểu Hạn':''].filter(Boolean).join(' và ');
      if(host===spouse.index||host===soul.index)push(`visit-${host}`,'positive',10,`${modes} đi vào ${displayPalace(p.name)} tại ${p.earthlyBranch}, làm rõ hơn nhu cầu kết nối và gắn bó.`);
      const fixed=natal(p).filter(s=>joy.includes(s.name));
      if(fixed.length)push(`joy-${host}`,'positive',6,`${modes} gặp ${fixed.map(s=>s.name).join(', ')} cố định ở ${displayPalace(p.name)}, tăng sự cởi mở trong giao tiếp tình cảm.`);
    }
    const annual=[
      {name:'L. Hồng Loan',index:wrap12(3-y-2)}, {name:'L. Thiên Hỷ',index:wrap12(9-y-2)},
      {name:'L. Đào Hoa',index:wrap12([9,6,3,0][y%4]-2)},
      {name:'L. Lộc Tồn',index:wrap12([2,3,5,6,5,6,8,9,11,0][STEMS.indexOf(stem)]-2)},
      {name:'L. Tang Môn',index:wrap12(y)}, {name:'L. Bạch Hổ',index:wrap12(y+6)},
    ];
    NATAL_MUTAGENS[stem].forEach((name,i)=>{
      const host=chart.palaces.find(p=>natal(p).some(s=>s.name===name));
      if(host)annual.push({name:`L. Hóa ${['Lộc','Quyền','Khoa','Kỵ'][i]}`,index:host.index});
    });
    for(const s of annual.filter(s=>['L. Hồng Loan','L. Thiên Hỷ','L. Đào Hoa','L. Lộc Tồn','L. Hóa Lộc','L. Hóa Khoa'].includes(s.name))){
      const direct=s.index===spouse.index||s.index===soul.index;
      const projected=[spouse,soul].some(p=>getSurroundedIndices(p.index).all.includes(s.index));
      const points=direct?7:projected?3:axes.has(s.index)?2:0;
      if(points)push(s.name,'positive',points,`${s.name.replace(/^L\. /,'Lưu ')} ở ${displayPalace(chart.palaces[s.index].name)} (${branchIndex(s.index)}), ${direct?'tăng tín hiệu mở lòng tại Mệnh hoặc Phu Thê':projected?'hội chiếu Mệnh hoặc Phu Thê, gợi cơ hội kết nối':'góp ảnh hưởng trên trục tình cảm'}.`);
    }
    const hop=[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]];
    for(const [id,b,title] of [['spouse',BRANCHES.indexOf(spouse.earthlyBranch),'cung Phu Thê'],['birth',BRANCHES.indexOf(birthBranch),'Chi năm sinh']] as const){
      const triad=y!==b&&y%4===b%4;
      const paired=hop.some(([a,c])=>a===y&&c===b||a===b&&c===y);
      if(triad||paired)push(`branch-${id}`,'positive',4,`Chi ${BRANCHES[y]} của năm ${triad?'tam hợp':'nhị hợp'} với ${title}, tạo thêm một dấu hiệu thuận để mở lòng.`);
    }
    for(const index of new Set([spouse.index,minor])){
      const p=chart.palaces[index];
      const ky=annual.some(s=>s.index===index&&s.name==='L. Hóa Kỵ');
      if(ky)push(`ky-${index}`,'caution',14,`L. Hóa Kỵ vào ${displayPalace(p.name)} (${p.earthlyBranch}), dễ làm kỳ vọng khó nói thành lo nghĩ hoặc hiểu lầm.`);
      const harsh=[...natal(p).filter(s=>['Tang Môn','Bạch Hổ','Cô Thần','Quả Tú','Phục Binh','Địa Không','Địa Kiếp'].includes(s.name)).map(s=>s.name),...annual.filter(s=>s.index===index&&['L. Tang Môn','L. Bạch Hổ'].includes(s.name)).map(s=>s.name)];
      if(harsh.length)push(`pressure-${index}`,'caution',Math.min(12,harsh.length*3),`${[...new Set(harsh)].join(', ')} ở ${displayPalace(p.name)} (${p.earthlyBranch}) nhắc chú ý trạng thái cảm xúc, tránh quyết định chỉ vì sợ mất nhau.`);
    }
    const plus=signals.filter(s=>s.kind==='positive').reduce((sum,s)=>sum+s.points,0);
    const minus=signals.filter(s=>s.kind==='caution').reduce((sum,s)=>sum+s.points,0);
    const signalScore=Math.max(20,Math.min(95,48+Math.min(44,plus)-Math.min(30,minus)));
    const top=signals.find(s=>s.kind==='positive'), concern=signals.find(s=>s.kind==='caution');
    const opportunity=top?.id.startsWith('visit-')?'Sự chú ý tới mối quan hệ rõ hơn, thuận để hai người trao đổi về mức độ gắn bó mình mong muốn.'
      :top?.id.startsWith('joy-')?'Những dịp giao tiếp có thể giúp nhận ra người có cùng mối quan tâm, nếu bản thân sẵn lòng tìm hiểu.'
      :top?.id.includes('Lộc')?'Sự hỗ trợ và cảm giác được đón nhận có thể giúp việc bày tỏ tình cảm tự nhiên hơn.'
      :top?.id.includes('Khoa')?'Các cuộc trao đổi có chiều sâu giúp hiểu nhu cầu của nhau trước khi quyết định tiến xa.'
      :'Sự cởi mở giúp mở rộng cơ hội gặp gỡ hoặc làm ấm lại quan hệ đang có.';
    const reminder=concern?.id.startsWith('ky-')?'Cần làm rõ kỳ vọng còn chưa nói ra để tránh sự quan tâm bị hiểu thành áp lực.'
      :'Nên giữ sự đồng thuận về nhịp tiến tới, nhất là lúc một người đang chịu áp lực riêng.';
    const explanation=signalScore>=64
      ? `${top?.reason??'Các dấu hiệu thuận giúp việc trao đổi tình cảm có phần cởi mở hơn.'} ${concern?reminder:opportunity}`
      : `${concern?.reason??'Các tín hiệu tình cảm chưa tập trung rõ trong năm này.'} ${top?'Vẫn có cơ hội kết nối, nhưng cần thời gian để nhận ra sự phù hợp.':'Nên chú ý chất lượng quan hệ hơn là tự đặt thời hạn phải tiến xa.'}`;
    const adult=year-chart.birthInput.year>=18;
    const guidance=!adult?'Ưu tiên hiểu cảm xúc, xây dựng tình bạn và giữ việc học cùng nhịp sống ổn định.'
      :signalScore>=64?'Nếu độc thân, có thể chủ động mở rộng cơ hội gặp gỡ. Nếu đã có đôi, thuận để trao đổi về công khai, cam kết hoặc cưới hỏi khi điều kiện thực tế phù hợp.'
      :signalScore<48?'Nên chăm sóc bản thân và làm rõ điều còn vướng trong quan hệ, tránh vội cam kết để tìm cảm giác an tâm.'
      :'Có thể tìm hiểu và củng cố sự tin cậy từng bước, chưa cần thúc ép một quyết định lớn.';
    return {year,age,canChi:`${stem} ${BRANCHES[y]}`,signalScore,level:label(signalScore),explanation,guidance,signals,highlighted:false,yearlyBranch:branchIndex(yearly),minorBranch:branchIndex(minor),annualSpouseBranch:branchIndex(annualSpouse)};
  });
  const best=[...rows].filter(r=>r.signalScore>=64).sort((a,b)=>b.signalScore-a.signalScore||a.year-b.year).slice(0,2);
  return rows.map(row=>({...row,highlighted:best.includes(row)}));
}
