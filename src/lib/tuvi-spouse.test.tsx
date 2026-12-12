import assert from 'node:assert/strict';
import {test} from 'node:test';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {generateTuViChart,SAMPLE_PRESETS} from './tuviEngine';
import {calculatePalaceScore,calculateLifeAspectScores} from './tuvi-interpreter';
import {generateSpouseReport,getSpouseTransformations} from './tuvi-spouse';
import {generateCoupleReport} from './tuvi-couple';
import {sampleCouple} from './tuvi-couple-input';
import {CURRENT_BIRTH_KEY,saveCurrentBirth,loadCurrentBirth,resolveCurrentBirth,normalizeCurrentBirth,personalChartHref,savePersonalTheme,loadPersonalTheme} from './tuvi-current-birth';
import {parseInputFromSearch,serializeInputToQuery} from './tuviShare';
import SpouseReading from '../components/spouse/SpouseReading';
import ChartNavigation from '../components/ChartNavigation';

const first={...SAMPLE_PRESETS[0].input,timeIndex:0};
const second={...first,year:2007,month:11,day:16,timeIndex:4,gender:'female' as const};
const charts=[first,second].map(generateTuViChart);
const all=(c:typeof charts[number])=>c.palaces.flatMap(p=>[...p.majorStars,...p.leftStars,...p.rightStars].filter(s=>!s.isYearly).map(star=>({star,p})));

test('Hồ sơ hai giới có bốn khối, bốn thẻ, tám Phi Hóa và năm thanh tín hiệu, không sửa điểm',()=>{
 const coupleBefore=generateCoupleReport(sampleCouple(2026));
 charts.forEach((chart,i)=>{
   const before=structuredClone(chart),scores=chart.palaces.map(p=>calculatePalaceScore(p,chart)),radar=calculateLifeAspectScores(chart);
   const spouse=chart.palaces.find(p=>p.name==='Phu Thê')!;
   const report=generateSpouseReport(chart,calculatePalaceScore(spouse,chart));
   assert.ok(report.rhythm);assert.equal(report.keywords.length,4);assert.equal(report.cards.length,4);
   assert.equal(report.interactions.flatMap(d=>d.effects).length,8);
   assert.deepEqual(report.years.map(r=>r.year),[2026,2027,2028,2029,2030]);
   assert.match(report.cards[0].text,i?/người chồng tương lai/:/người vợ tương lai/);
   assert.ok(report.cards[0].label);
   const html=renderToStaticMarkup(<SpouseReading report={report}/>);
   assert.equal((html.match(/data-spouse-block=/g)||[]).length,4);
   assert.equal((html.match(/data-spouse-card=/g)||[]).length,4);
   assert.equal((html.match(/role="progressbar"/g)||[]).length,5);
   assert.ok(!/đặt vé|hóa đơn|15 phút|2–3 câu|undefined|NaN/iu.test(html));
   assert.deepEqual(chart,before);
   assert.deepEqual(chart.palaces.map(p=>calculatePalaceScore(p,chart)),scores);
   assert.deepEqual(calculateLifeAspectScores(chart),radar);
 });
 assert.deepEqual(generateCoupleReport(sampleCouple(2026)),coupleBefore);
});

test('Phi Hóa dùng Can cung Mệnh và Phu Thê, lấy đúng sao gốc, đánh dấu đúng phạm vi đích',()=>{
 // The sample uses Giáp at Mệnh and Nhâm at Phu Thê, distinct from the birth stem Ất.
 const c=charts[0],directions=getSpouseTransformations(c);
 const soul=c.palaces[c.soulPalaceIndex],spouse=c.palaces.find(p=>p.name==='Phu Thê')!;
 assert.deepEqual(directions.map(d=>d.stem),['Giáp','Nhâm']);
 assert.deepEqual(directions[0].effects.map(e=>e.star),['Liêm Trinh','Phá Quân','Vũ Khúc','Thái Dương']);
 assert.deepEqual(directions[1].effects.map(e=>e.star),['Thiên Lương','Tử Vi','Tả Phù','Vũ Khúc']);
 assert.equal(directions[0].stem,soul.heavenlyStem);assert.equal(directions[1].stem,spouse.heavenlyStem);
 assert.notEqual(soul.heavenlyStem,c.thienBan.yearlyCanChi.split(' ')[0]);
 for(const d of directions)for(const effect of d.effects){
   const host=all(c).find(e=>e.star.name===effect.star)!.p;
   assert.equal(effect.branch,host.earthlyBranch);
   const allowed=d.id==='self-to-partner'?[spouse.index,(spouse.index+4)%12,(spouse.index+8)%12]
    :[c.soulPalaceIndex,c.bodyPalaceIndex,...c.palaces.filter(p=>['Tài Bạch','Quan Lộc'].includes(p.name)).map(p=>p.index)];
   assert.equal(effect.relevant,allowed.includes(host.index));
 }
 const changed=structuredClone(c);changed.palaces[changed.soulPalaceIndex].heavenlyStem='Ất';
 assert.deepEqual(getSpouseTransformations(changed)[0].effects.map(e=>e.star),['Thiên Cơ','Thiên Lương','Tử Vi','Thái Âm']);
 assert.deepEqual(getSpouseTransformations(changed)[1],directions[1]);
});

test('Nhãn ngoại hình phản hồi mật độ và độ sáng sao, nhận ra chiều sâu ở sao thật',()=>{
 const c=structuredClone(charts[0]),spouse=c.palaces.find(p=>p.name==='Phu Thê')!;
 const stars=all(c).map(e=>e.star);
 for(const p of c.palaces){p.majorStars=[];p.leftStars=[];p.rightStars=[];p.tuanTrietBadges=[];}
 // Keep all transformation sources in unrelated houses so the complete report remains valid.
 const sources=['Tử Vi','Liêm Trinh','Thiên Đồng','Vũ Khúc','Thái Dương','Thiên Cơ','Thiên Phủ','Thái Âm','Tham Lang','Cự Môn','Thiên Tướng','Thiên Lương','Thất Sát','Phá Quân','Tả Phù','Hữu Bật','Văn Xương','Văn Khúc'];
 c.palaces[(spouse.index+1)%12].majorStars=stars.filter(s=>sources.includes(s.name));
 const before=generateSpouseReport(c,60);
 const beauty=['Đào Hoa','Hồng Loan','Thiên Hỷ','Long Trì','Phượng Các','Thanh Long'].map(n=>structuredClone(stars.find(s=>s.name===n)!));
 spouse.leftStars.push(...beauty);
 const better=generateSpouseReport(c,60);
 assert.ok(better.appearanceEvidence.support>before.appearanceEvidence.support);
 assert.equal(better.cards[0].label,'Nhan sắc nổi bật, dễ thu hút ánh nhìn');
});

test('Ba mục điều hướng đúng thứ tự, mang theo đủ dữ liệu sinh, giờ Tý muộn và tháng nhuận',()=>{
 for(const input of [first,{...SAMPLE_PRESETS[2].input,timeIndex:12}]){
   const nav=renderToStaticMarkup(<ChartNavigation active="individual" input={input}/>);
   assert.ok(nav.indexOf('Lá số cá nhân')<nav.indexOf('Bạn đời &amp; Vận duyên'));
   assert.ok(nav.indexOf('Bạn đời &amp; Vận duyên')<nav.indexOf('Lá số cặp đôi'));
   assert.deepEqual(parseInputFromSearch(personalChartHref('/ban-doi/',input).split('?')[1]),input);
 }
});

test('Lưu/khôi phục thông tin sinh giữa hai trang, URL ưu tiên, dữ liệu lỗi và storage bị chặn không làm sập',()=>{
 const previous=Object.getOwnPropertyDescriptor(globalThis,'window');
 const data=new Map<string,string>();
 const storage={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v);}};
 Object.defineProperty(globalThis,'window',{value:{localStorage:storage},configurable:true});
 try{
   assert.equal(loadCurrentBirth(),null);saveCurrentBirth(first);assert.deepEqual(loadCurrentBirth(),first);
   assert.deepEqual(resolveCurrentBirth(''),first);
   assert.deepEqual(resolveCurrentBirth('?'+serializeInputToQuery(second)),second);
   saveCurrentBirth(second);assert.deepEqual(resolveCurrentBirth(''),second);
   assert.equal(normalizeCurrentBirth({...first,month:2,day:31}),null);
   assert.equal(normalizeCurrentBirth({...first,timeIndex:19}),null);
   assert.equal(normalizeCurrentBirth({...first,calendarType:'lunar',isLeapMonth:true,month:1}),null);
   savePersonalTheme('light');assert.equal(loadPersonalTheme(),'light');
   data.set(CURRENT_BIRTH_KEY,'bad JSON');assert.equal(loadCurrentBirth(),null);
   Object.defineProperty(globalThis,'window',{value:{get localStorage(){throw new Error('blocked');}},configurable:true});
   assert.doesNotThrow(()=>saveCurrentBirth(first));assert.equal(loadCurrentBirth(),null);
   assert.deepEqual(resolveCurrentBirth('?'+serializeInputToQuery(second)),second);
 }finally{if(previous)Object.defineProperty(globalThis,'window',previous);else Reflect.deleteProperty(globalThis,'window');}
});

test('Đổi chính tinh Phu Thê làm đổi luận điểm, sao hội chiếu đơn lẻ không thay kết luận nghề chính',()=>{
 const c=structuredClone(charts[0]);
 const pool=all(charts[0]).map(e=>e.star);
 const spouse=c.palaces.find(p=>p.name==='Phu Thê')!;
 const source=(name:string)=>structuredClone(pool.find(s=>s.name===name)!);
 // Retain every source star globally, move only the tested star to Phu Thê.
 function put(name:string){
  for(const p of c.palaces){p.majorStars=p.majorStars.filter(s=>s.name!==name);p.leftStars=p.leftStars.filter(s=>s.name!==name);p.rightStars=p.rightStars.filter(s=>s.name!==name);}
  const old=spouse.majorStars; c.palaces[(spouse.index+1)%12].majorStars.push(...old);
  const s=source(name);s.brightnessShort='M';s.brightness='Miếu';spouse.majorStars=[s];
 }
 put('Thiên Phủ');const stable=generateSpouseReport(c,65);
 put('Phá Quân');const dynamic=generateSpouseReport(c,65);
 assert.notEqual(stable.basis.financialStyle,dynamic.basis.financialStyle);
 for(const i of [0,1,2])assert.notEqual(stable.cards[i].text,dynamic.cards[i].text);
 assert.match(stable.cards[2].text,/giữ nguồn lực|tích lũy/);
 assert.match(dynamic.cards[2].text,/tái tổ chức|đổi hướng/);
 const helper=source('Thiên Khôi');
 for(const p of c.palaces){p.leftStars=p.leftStars.filter(s=>s.name!=='Thiên Khôi');p.rightStars=p.rightStars.filter(s=>s.name!=='Thiên Khôi');}
 c.palaces[(spouse.index+4)%12].leftStars.push(helper);
 assert.equal(generateSpouseReport(c,65).basis.financialStyle,dynamic.basis.financialStyle);
 const afterHelper=generateSpouseReport(c,65);
 const rename=structuredClone(c);rename.thienBan.fullName='Tên khác';
 assert.deepEqual(generateSpouseReport(rename,65).cards,afterHelper.cards);
 const next=generateTuViChart({...charts[0].birthInput,viewYear:2027});
 const current=generateSpouseReport(charts[0],65),upcoming=generateSpouseReport(next,65);
 assert.deepEqual(current.cards,upcoming.cards);
 assert.notDeepEqual(current.years,upcoming.years);
});

test('Độ sáng của chính tinh và tín hiệu mạnh nhất thực sự điều khiển câu luận',()=>{
 const c=structuredClone(charts[0]),spouse=c.palaces.find(p=>p.name==='Phu Thê')!;
 const major=spouse.majorStars[0];assert.ok(major);
 major.brightnessShort='M';major.brightness='Miếu';
 const high=generateSpouseReport(c,65);
 major.brightnessShort='H';major.brightness='Hãm';
 const low=generateSpouseReport(c,65);
 assert.notEqual(high.cards[0].text,low.cards[0].text);
 assert.notEqual(high.cards[1].text,low.cards[1].text);
 for(const year of low.years){
   const kind=year.signalScore>=64?'positive':'caution';
   const strongest=year.signals.filter(s=>s.kind===kind).sort((a,b)=>b.points-a.points)[0];
   if(strongest)assert.ok(year.explanation.startsWith(strongest.reason));
 }
});
