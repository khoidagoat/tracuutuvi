import assert from 'node:assert/strict';
import { test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Solar } from 'lunar-typescript';
import { solar2lunar } from 'lunar-lite';
import { ageText, annualTransits, formatVN, generateBatTuChart, makePillar, solarLongitude, solarTerms } from './bat-tu-engine';
import { BAT_TU_SAMPLE, batTuHref, defaultExactTime, normalizeBatTuInput, parseBatTuSearch, resolveBatTuInput, saveBatTuInput } from './bat-tu-input';
import { BRANCHES, ELEMENTS, findRelations, HIDDEN, mod, tenGod, voidBranches } from './bat-tu-rules';
import { generateBatTuReport } from './bat-tu-interpreter';
import type { BatTuInput } from './bat-tu-types';
import { CURRENT_BIRTH_KEY } from './tuvi-current-birth';
import { loadSavedCharts, saveChartToHistory } from './tuviShare';
import BatTuReading from '../components/battu/BatTuReading';
import ChartNavigation from '../components/ChartNavigation';

const fixtures=[
  {date:[2007,11,16,8,45],gender:'female',expected:['Đinh Hợi','Tân Hợi','Giáp Dần','Mậu Thìn']},
  {date:[1995,8,15,0,30],gender:'male',expected:['Ất Hợi','Giáp Thân','Mậu Dần','Nhâm Tý']},
  {date:[1994,7,6,20,0],gender:'male',expected:['Giáp Tuất','Canh Ngọ','Quý Tỵ','Nhâm Tuất']},
  {date:[2000,2,3,10,0],gender:'male',expected:['Kỷ Mão','Đinh Sửu','Tân Mão','Quý Tỵ']},
  {date:[2007,11,16,23,30],gender:'female',expected:['Đinh Hợi','Tân Hợi','Ất Mão','Bính Tý']}
] as const;
for(const fixture of fixtures)test(`Tứ Trụ chuẩn ${fixture.date.join('-')}`,()=>{
  const [year,month,day,hour,minute]=fixture.date;
  const chart=generateBatTuChart({...BAT_TU_SAMPLE,year,month,day,gender:fixture.gender,exactTime:{hour,minute}});
  assert.deepEqual(chart.pillars.map(p=>p.name),fixture.expected);
});

test('4.776 Tiết Khí 1901–2099 hội tụ, tăng dần và đối chiếu lịch thiên văn độc lập trong một phút',()=>{
  const keys=['小寒','大寒','立春','雨水','惊蛰','春分','清明','谷雨','立夏','小满','芒种','夏至','小暑','大暑','立秋','处暑','白露','秋分','寒露','霜降','立冬','小雪','大雪','DONG_ZHI'];
  let max=0;
  for(let year=1901;year<=2099;year++){
    const table=Solar.fromYmd(year,6,1).getLunar().getJieQiTable();
    const terms=solarTerms(year);
    assert.equal(terms.length,24); assert.equal(terms.filter(t=>t.branch!==null).length,12);
    terms.forEach((t,i)=>{
      assert.ok(Math.abs(mod(solarLongitude(t.at)-t.longitude+180,360)-180)<0.000001);
      if(i)assert.ok(t.at>terms[i-1].at);
      const reference=Date.parse(table[keys[i]].toYmdHms().replace(' ','T')+'+08:00');
      const diff=Math.abs(t.at-reference)/1000;
      max=Math.max(max,diff);
      assert.ok(diff<60,`${year} ${t.name}: ${diff} seconds`);
    });
  }
  console.log(`Largest solar-term difference versus ShouXing reference: ${max.toFixed(3)} seconds`);
  const cached=solarTerms(2026); cached[0].at=0;
  assert.notEqual(solarTerms(2026)[0].at,0);
});

function atMinute(at:number):BatTuInput{
  const d=new Date(at+7*3600000);
  return {...BAT_TU_SAMPLE,year:d.getUTCFullYear(),month:d.getUTCMonth()+1,day:d.getUTCDate(),exactTime:{hour:d.getUTCHours(),minute:d.getUTCMinutes()}};
}
test('Trụ Năm và Tháng đổi đúng hai phía giao Tiết, không theo tháng âm',()=>{
  for(const y of [1901,1994,2000,2026,2099])for(const t of solarTerms(y).filter(t=>t.branch!==null)){
    const before=generateBatTuChart(atMinute(Math.floor(t.at/60000)*60000));
    const after=generateBatTuChart(atMinute(Math.ceil(t.at/60000)*60000));
    assert.equal(mod(after.pillars[1].branch-before.pillars[1].branch,12),1);
    assert.equal(mod(after.pillars[0].index-before.pillars[0].index,60),t.name==='Lập Xuân'?1:0);
  }
});
test('Tý muộn đổi ngày một lần, Tý sớm hôm sau trùng Ngày và Giờ, trụ Tháng vẫn theo giờ thực',()=>{
  for(const [year,month,day] of [[2007,11,16],[1999,12,31],[2024,2,29]]){
    const late=generateBatTuChart({...BAT_TU_SAMPLE,year,month,day,timeIndex:12,exactTime:undefined});
    const nextDate=new Date(Date.UTC(year,month-1,day+1));
    const next=generateBatTuChart({...BAT_TU_SAMPLE,year:nextDate.getUTCFullYear(),month:nextDate.getUTCMonth()+1,day:nextDate.getUTCDate(),timeIndex:0,exactTime:undefined});
    assert.deepEqual(late.pillars.slice(2),next.pillars.slice(2));
  }
  assert.equal(defaultExactTime(0).minute,30);assert.equal(defaultExactTime(12).hour,23);
});
test('100 lá số 1950–2025, đủ lịch, giới tính, giờ, tổng tỷ lệ, 9 vận và sáu mục',()=>{
  let seed=20261215;
  const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<100;i++){
    const year=1950+Math.floor(i*75/99),month=1+Math.floor(random()*12),day=[1,15,28][i%3];
    const original:BatTuInput={...BAT_TU_SAMPLE,fullName:`Mẫu ${i}`,year,month,day,gender:i%2?'male':'female',timeIndex:i%13,exactTime:undefined};
    const lunar=solar2lunar(`${year}-${month}-${day}`);
    const converted:BatTuInput={...original,calendarType:'lunar',year:lunar.lunarYear,month:lunar.lunarMonth,day:lunar.lunarDay,isLeapMonth:lunar.isLeap};
    const a=generateBatTuChart(original),b=generateBatTuChart(converted);
    assert.deepEqual(a.pillars,b.pillars);
    const finite=(value:unknown):void=>{
      if(typeof value==='number')assert.ok(Number.isFinite(value));
      else if(value&&typeof value==='object')Object.values(value).forEach(finite);
    };
    finite(a);
    assert.equal(Object.values(a.balance.percentages).reduce((s,n)=>s+Math.round(n*10),0),1000);
    assert.equal(a.cycles.length,9);
    a.cycles.forEach((c,j)=>{assert.ok(c.startAt<c.endAt);if(j)assert.ok(c.startAt>a.cycles[j-1].startAt);});
    const before=structuredClone(a),report=generateBatTuReport(a,2026);
    assert.equal(report.sections.length,6);assert.equal(report.months.length,12);
    assert.ok(report.sections.every(s=>s.paragraphs.length>=3&&s.paragraphs.every(Boolean)));
    assert.deepEqual(a,before);
    assert.deepEqual(a.pillars,generateBatTuChart({...original,viewYear:2027}).pillars);
    if(i%10===0){const changed=generateBatTuReport(a,2026,8);assert.equal(changed.selectedCycle?.index,8);assert.notDeepEqual(changed.sections[5],report.sections[5]);assert.deepEqual(changed.sections.slice(0,5),report.sections.slice(0,5));}
  }
});
test('Âm lịch nhuận, ngày sai, giờ sai và giới hạn đầu cuối',()=>{
  for(const [year,month,day] of [[2023,4,5],[2023,4,10],[2025,8,3]]){
    const lunar=solar2lunar(`${year}-${month}-${day}`);
    const a=generateBatTuChart({...BAT_TU_SAMPLE,year,month,day});
    const b=generateBatTuChart({...BAT_TU_SAMPLE,calendarType:'lunar',year:lunar.lunarYear,month:lunar.lunarMonth,day:lunar.lunarDay,isLeapMonth:lunar.isLeap});
    assert.deepEqual(a.pillars,b.pillars);
  }
  for(const bad of [{year:2007,month:2,day:30},{calendarType:'lunar' as const,isLeapMonth:true},{exactTime:{hour:24,minute:0}},{exactTime:{hour:8,minute:60}}])assert.throws(()=>generateBatTuChart({...BAT_TU_SAMPLE,...bad}));
  for(const year of [1901,2099])assert.equal(generateBatTuChart({...BAT_TU_SAMPLE,year}).cycles.length,9);
});
test('Thập Thần, Tàng Can, Trường Sinh, Không Vong và tổ hợp cần đủ chi',()=>{
  assert.deepEqual(Array.from({length:10},(_,i)=>tenGod(0,i)),['Tỷ Kiên','Kiếp Tài','Thực Thần','Thương Quan','Thiên Tài','Chính Tài','Thất Sát','Chính Quan','Thiên Ấn','Chính Ấn']);
  assert.equal(tenGod(1,0),'Kiếp Tài');assert.equal(tenGod(1,6),'Chính Quan');
  assert.deepEqual(voidBranches(0),[10,11]);assert.deepEqual(voidBranches(10),[8,9]);
  assert.equal(HIDDEN.length,12);assert.equal(makePillar(0,0).napAm,'Hải Trung Kim');
  assert.equal(makePillar(11,0).stage,'Trường Sinh');assert.equal(makePillar(6,1).stage,'Trường Sinh');
  for(const group of [[8,0,4],[11,3,7],[2,6,10],[5,9,1]])assert.ok(findRelations([0,0,0],group).some(r=>r.kind==='Tam Hợp'));
  assert.ok(!findRelations([0,0],[8,4]).some(r=>r.kind==='Tam Hợp'||r.kind==='Bán Hợp'));
  assert.ok(findRelations([0,0],[8,0]).some(r=>r.kind==='Bán Hợp'));
  assert.ok(findRelations([0,5],[0,6]).some(r=>r.kind==='Thiên Can Hợp'));
  assert.ok(findRelations([0,6],[0,6]).some(r=>r.kind==='Thiên Can Xung'));
  assert.ok(findRelations([0,0],[0,6]).some(r=>r.kind==='Lục Xung'));
  assert.ok(findRelations([0,0,0],[2,3,4]).some(r=>r.kind==='Tam Hội'));
});
test('Bốn tổ hợp giới tính/âm dương, khởi vận và 12 tháng năm xem',()=>{
  for(const year of [1994,1995])for(const gender of ['male','female'] as const){
    const chart=generateBatTuChart({...BAT_TU_SAMPLE,year,gender});
    const direction=(year%2===0)===(gender==='male')?1:-1;
    assert.equal(chart.direction,direction);
    assert.equal(chart.startAge,Math.abs(chart.luckBoundary.at-chart.birthAt)/86400000/3);
    assert.equal(mod(chart.cycles[0].pillar.index-chart.pillars[1].index,60),direction===1?1:59);
    assert.ok(chart.startAge>=0&&chart.startAge<11);
    const {months,annual}=annualTransits(chart,2026);
    assert.equal(annual.pillar.name,'Bính Ngọ');assert.equal(months[0].pillar.name,'Canh Dần');assert.equal(months[11].pillar.name,'Tân Sửu');
    for(let i=0;i<11;i++)assert.equal(months[i].endAt,months[i+1].startAt);
    assert.equal(months[11].endAt,annual.endAt);
  }
  assert.equal(ageText(1.5),'1 tuổi 6 tháng 0 ngày');
  assert.match(formatVN(Date.UTC(2026,0,1)),/07:00/);
  for(const year of [1901,1950,1968,2099])assert.match(formatVN(Date.UTC(year,0,1)),/07:00/);
});
test('URL giữ phút, tháng nhuận và Tý muộn, dữ liệu sai bị loại',()=>{
  for(const input of [BAT_TU_SAMPLE,{...BAT_TU_SAMPLE,timeIndex:12,exactTime:undefined},{...BAT_TU_SAMPLE,calendarType:'lunar' as const,year:2023,month:2,day:16,isLeapMonth:true}]){
    assert.deepEqual(parseBatTuSearch(batTuHref(input).split('?')[1]),normalizeBatTuInput(input));
  }
  assert.equal(parseBatTuSearch('?dob=2007-11-16&hm=24:00'),null);
  assert.equal(parseBatTuSearch('?dob=2007-02-30'),null);
});
test('Ưu tiên URL, hồ sơ, lịch sử, mẫu. Chọn và lưu lịch sử giữ giờ chính xác',()=>{
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,'window');
  const data=new Map<string,string>();
  Object.defineProperty(globalThis,'window',{configurable:true,value:{localStorage:{getItem:(key:string)=>data.get(key)||null,setItem:(key:string,value:string)=>data.set(key,value)}}});
  try{
    assert.deepEqual(resolveBatTuInput(''),BAT_TU_SAMPLE);
    const older={...BAT_TU_SAMPLE,fullName:'Lịch sử'};saveChartToHistory(older,'Mẫu');
    assert.equal(resolveBatTuInput('').fullName,'Lịch sử');
    const current={...BAT_TU_SAMPLE,fullName:'Hồ sơ',exactTime:{hour:8,minute:47}};saveBatTuInput(current,'Mẫu');
    assert.equal(resolveBatTuInput('').fullName,'Hồ sơ');assert.deepEqual(resolveBatTuInput('').exactTime,current.exactTime);
    assert.equal(resolveBatTuInput(batTuHref(BAT_TU_SAMPLE).split('?')[1]).fullName,'Lá số mẫu');
    assert.deepEqual(normalizeBatTuInput(loadSavedCharts()[0].input),current);
    data.set(CURRENT_BIRTH_KEY,'broken');assert.equal(resolveBatTuInput('').fullName,'Hồ sơ');
    const storage=(globalThis.window as unknown as {localStorage:{getItem:()=>string}}).localStorage;
    storage.getItem=()=>{throw new Error('blocked');};
    assert.deepEqual(resolveBatTuInput(''),BAT_TU_SAMPLE);assert.doesNotThrow(()=>saveBatTuInput(current,'Mẫu'));
  }finally{if(descriptor)Object.defineProperty(globalThis,'window',descriptor);else Reflect.deleteProperty(globalThis,'window');}
});
test('Giao diện đủ sáu mục và điều hướng bốn trang với một mục hiện hành',()=>{
  const chart=generateBatTuChart(BAT_TU_SAMPLE);
  const html=renderToStaticMarkup(<BatTuReading report={generateBatTuReport(chart,2026)}/>);
  assert.equal((html.match(/data-battu-section=/g)||[]).length,6);
  const nav=renderToStaticMarkup(<ChartNavigation active="battu" input={BAT_TU_SAMPLE}/>);
  assert.equal((nav.match(/aria-current="page"/g)||[]).length,1);
  assert.match(nav,/grid-cols-2/);assert.match(nav,/Bát Tự/);
  assert.ok(nav.indexOf('Lá số cặp đôi')<nav.indexOf('Bát Tự'));
  assert.equal(ELEMENTS.length,5);assert.equal(BRANCHES.length,12);
});
