import { SAMPLE_PRESETS } from '../../tests/birth-fixtures';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import portraits from '../data/tuvi/chan-dung-ban-doi.json';
import { generateTuViChart } from './tuviEngine';
import {calculatePalaceScore,calculateLifeAspectScores,generateReadingReport,scanLoveTimingWindow} from './tuvi-interpreter';
import {interpretPartnerDetails,interpretPropertyDetails} from './tuvi-personal-depth';
import InterpretationPanel from '../components/InterpretationPanel';
import PrintableReport from '../components/PrintableReport';
import {generateSpouseReport} from './tuvi-spouse';
const inputs=[{...SAMPLE_PRESETS[0].input,timeIndex:0}, {...SAMPLE_PRESETS[0].input,year:2007,month:11,day:16,gender:'female' as const,timeIndex:4}];
const charts=inputs.map(generateTuViChart);
const natal=(p:typeof charts[number]['palaces'][number])=>[...p.majorStars,...p.leftStars,...p.rightStars].filter(s=>!s.isYearly);

test('Hai mốc 2026 giữ nguyên 12 điểm và Radar, thẻ Phu Thê chuyển sang hồ sơ riêng',()=>{
 const baseline=[[66,46,70,63,45,72,73,40,84,66,48,64],[74,65,83,53,80,57,90,62,77,78,86,70]];
 charts.forEach((chart,i)=>{
   const original=structuredClone(chart),report=generateReadingReport(chart);
   assert.deepEqual(chart.palaces.map(p=>calculatePalaceScore(p,chart)),baseline[i]);
   assert.deepEqual(report.aspects.map(a=>a.score),i?[78,65,53,74,86]:[48,70,45,46,64]);
   const spouse=report.palaces.find(p=>p.palace.name==='Phu Thê')!,home=report.palaces.find(p=>p.palace.name==='Điền Trạch')!;
   const dossier=generateSpouseReport(chart,spouse.palaceScore);
   assert.equal(dossier.cards.length,4);assert.equal(home.propertyDetails.length,4);
   assert.deepEqual(dossier.years.map(r=>r.year),[2026,2027,2028,2029,2030]);
   assert.equal(spouse.palaceScore,calculatePalaceScore(spouse.palace,chart));
   assert.deepEqual(chart,original);
   for(const theme of ['dark','light'] as const){
     const html=renderToStaticMarkup(<InterpretationPanel chart={chart} theme={theme} overview={report.overview} fortune={report.fortune} aspects={report.aspects} selectedPalaceIndex={chart.soulPalaceIndex} onSelectPalace={()=>{}} onJumpToPalace={()=>{}}/>);
     assert.equal((html.match(/data-personal-detail=/g)||[]).length,4);
     assert.equal((html.match(/data-love-year=/g)||[]).length,0);
     assert.ok(html.includes('data-spouse-cta='));
     assert.match(html,/href="\/ban-doi\/?\?name=/);
     assert.equal((html.match(/aria-valuemax="100"/g)||[]).length,12);
     for(const a of report.aspects)assert.ok(html.includes(`data-radar-palace="${a.relatedPalaces[0]}" data-score="${a.score}"`));
     const print=renderToStaticMarkup(<PrintableReport chart={chart} theme={theme} aspects={report.aspects} overview={report.overview} fortune={report.fortune}/>);
     for(const item of home.propertyDetails)assert.ok(print.includes(item.title.replaceAll('&','&amp;')));
     assert.ok(!print.includes('Nhịp tình duyên 2026–2030'));
   }
 });
});

test('Quét năm xác định đúng Lưu Niên, Tiểu Hạn, Lưu Phu Thê, Tứ Hóa trên chính tinh gốc',()=>{
 for(const chart of charts){
   const window=scanLoveTimingWindow(chart,2026);
   for(const row of window){
     const yearly=generateTuViChart({...chart.birthInput,viewYear:row.year});
     assert.equal(row.yearlyBranch,yearly.palaces.find(p=>p.isYearlyPalace)!.earthlyBranch);
     assert.equal(row.minorBranch,yearly.palaces.find(p=>p.isAgePalace)!.earthlyBranch);
     const yIndex=yearly.palaces.findIndex(p=>p.isYearlyPalace);
     assert.equal(row.annualSpouseBranch,yearly.palaces[(yIndex+10)%12].earthlyBranch);
     for(const signal of row.signals.filter(s=>s.id==='L. Hóa Lộc'||s.id==='L. Hóa Khoa')){
       const host=yearly.palaces.find(p=>[...p.leftStars,...p.rightStars].some(s=>s.name===signal.id))!;
       assert.ok(signal.reason.includes(host.earthlyBranch));
     }
     assert.equal(new Set(row.signals.map(s=>s.id)).size,row.signals.length);
   }
   assert.deepEqual(scanLoveTimingWindow(generateTuViChart({...chart.birthInput,viewYear:2030}),2026),window);
   const best=[...window].filter(r=>r.signalScore>=64).sort((a,b)=>b.signalScore-a.signalScore||a.year-b.year).slice(0,2).map(r=>r.year);
   assert.deepEqual(window.filter(r=>r.highlighted).map(r=>r.year).sort(),best.sort());
   assert.deepEqual(scanLoveTimingWindow(chart,2026,1),[{...window[0],highlighted:window[0].signalScore>=64}]);
 }
});

test('Dấu hiệu trực tiếp, hội chiếu và sức ép làm thay đổi đúng tín hiệu năm, không thay đổi lá số',()=>{
 const c=structuredClone(charts[0]);
 for(const p of c.palaces){p.leftStars=[];p.rightStars=[];}
 const sample=charts[0].palaces.flatMap(natal);
 const spouse=c.palaces.find(p=>p.name==='Phu Thê')!;
 const copy=(name:string)=>structuredClone(sample.find(s=>s.name===name)!);
 const base=scanLoveTimingWindow(c,2026,1)[0];
 spouse.leftStars.push(copy('Hồng Loan'));
 // Annual Mệnh is at Ngọ in 2026, the same location as this chart's natal Phu Thê.
 const joy=scanLoveTimingWindow(c,2026,1)[0];
 assert.ok(joy.signals.some(s=>s.id===`joy-${spouse.index}`));assert.ok(joy.signalScore>base.signalScore);
 spouse.rightStars.push(copy('Địa Không'),copy('Địa Kiếp'),copy('Cô Thần'));
 const stressed=scanLoveTimingWindow(c,2026,1)[0];assert.ok(stressed.signalScore<joy.signalScore);
 assert.ok(stressed.signals.some(s=>s.kind==='caution'&&s.reason.includes('Địa Không')));
 const teen=generateTuViChart({...charts[1].birthInput,year:2016});
 assert.ok(scanLoveTimingWindow(teen,2026).every(row=>!row.guidance.includes('cưới hỏi')));
 for(const [start,years]of [[2026,0],[2026,1.5],[2000,5],[2198,5],[NaN,5]])assert.throws(()=>scanLoveTimingWindow(charts[1],start,years));
});

test('Từ điển đủ 14 sao, đổi độ sáng đổi sắc thái, Vô Chính Diệu có đúng Quan Lộc và Tuần/Triệt',()=>{
 assert.equal(Object.keys(portraits).length,14);
 const chart=structuredClone(charts[0]);
 const spouse=chart.palaces.find(p=>p.name==='Phu Thê')!,career=chart.palaces.find(p=>p.name==='Quan Lộc')!;
 const sample=charts[0].palaces.flatMap(natal);
 for(const name of Object.keys(portraits)){
   const star=structuredClone(sample.find(s=>s.name===name)!);assert.ok(star);
   star.brightnessShort='M';star.brightness='Miếu';spouse.majorStars=[star];
   const bright=interpretPartnerDetails(chart,70)[0].text;
   star.brightnessShort='H';star.brightness='Hãm';
   assert.notEqual(interpretPartnerDetails(chart,70)[0].text,bright);
 }
 spouse.majorStars=[];spouse.tuanTrietBadges=['Tuần','Triệt'];career.majorStars=[structuredClone(sample.find(s=>s.name==='Thái Dương')!)];
 const details=interpretPartnerDetails(chart,50);
 assert.match(details[0].text,/Vô Chính Diệu.*Thái Dương.*Quan Lộc/);
 assert.ok(details[0].text.includes('Tuần'));assert.ok(details[0].text.includes('Triệt'));
 assert.ok(details[0].text.includes('người vợ'));
 chart.birthInput.gender='female';assert.ok(interpretPartnerDetails(chart,50)[0].text.includes('người chồng'));
});

test('Điền chỉ luận pháp lý và điện nước theo sao thực trong trường, không theo cung ngoài phạm vi',()=>{
 const c=structuredClone(charts[0]);const home=c.palaces.find(p=>p.name==='Điền Trạch')!;
 const sample=charts[0].palaces.flatMap(natal);
 for(const p of c.palaces){p.majorStars=[];p.leftStars=[];p.rightStars=[];p.tuanTrietBadges=[];}
 const legal=structuredClone(sample.find(s=>s.name==='Quan Phủ')!);
 c.palaces[(home.index+1)%12].rightStars.push(legal);
 assert.ok(!interpretPropertyDetails(c,60)[3].evidence.some(e=>e.includes('Quan Phủ')));
 home.rightStars.push(legal,structuredClone(sample.find(s=>s.name==='Linh Tinh')!));
 const details=interpretPropertyDetails(c,45);assert.ok(details[3].text.includes('sổ đỏ'));assert.ok(details[3].text.includes('phòng cháy'));
 assert.ok(details[3].evidence.some(e=>e.includes('Quan Phủ')));assert.ok(details[3].evidence.some(e=>e.includes('Linh Tinh')));
 for(const chart of charts){
  const report=generateReadingReport(chart);
  const text=report.palaces.flatMap(r=>r.propertyDetails).map(r=>r.text).join(' ');
  assert.doesNotMatch(text,/15 phút|2–3 câu|đặt vé|hóa đơn|chắc chắn kết hôn|chắc chắn giàu/iu);
  assert.deepEqual(calculateLifeAspectScores(chart),report.aspects);
 }
});
