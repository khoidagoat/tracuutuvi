import assert from 'node:assert/strict';
import { test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { generateTuViChart, SAMPLE_PRESETS } from './tuviEngine';
import { calculatePalaceScore, generateReadingReport } from './tuvi-interpreter';
import { generateSpouseReport } from './tuvi-spouse';
import { generateCoupleReport } from './tuvi-couple';
import { sampleCouple } from './tuvi-couple-input';
import { BAT_TU_SAMPLE } from './bat-tu-input';
import { generateBatTuChart } from './bat-tu-engine';
import { generateBatTuReport } from './bat-tu-interpreter';
import type { TuViChartData } from './tuviTypes';
import SpouseReading from '../components/spouse/SpouseReading';
import BatTuReading from '../components/battu/BatTuReading';
import CoupleReading from '../components/couple/CoupleReading';

interface Source {system:string;palaceIndex?:number;star?:string;mutagen?:string;person?:string;pillarIndex?:number;value?:string;year?:number;side?:'A'|'B'}
interface Basis {paragraphs:string[];entries:{id:string;tone:'support'|'pressure'|'context';observation:string;interpretation:string;sources:Source[]}[]}
function basis(value:unknown):Basis{
  assert.ok(value&&typeof value==='object'&&'readingBasis' in value,'Thiếu căn cứ gắn với lời luận');
  const result=(value as {readingBasis:Basis}).readingBasis;
  assert.ok(result.paragraphs.length>=1);assert.ok(result.entries.length>=2);
  assert.equal(new Set(result.entries.map(e=>e.id)).size,result.entries.length);
  for(const entry of result.entries){assert.ok(entry.observation.length>10);assert.ok(entry.interpretation.length>20);assert.ok(entry.sources.length>0);}
  return result;
}
function verifySources(reading:Basis,charts:TuViChartData[]){
  for(const entry of reading.entries)for(const s of entry.sources){
    if(s.system!=='tuvi'||!s.star)continue;
    const c=s.side?charts[s.side==='A'?0:1]:charts.find(c=>c.thienBan.fullName===s.person)||charts[0];
    const p=c.palaces[s.palaceIndex!];assert.ok(p);
    const star=[...p.majorStars,...p.leftStars,...p.rightStars].find(x=>x.name===s.star&&(s.year?x.isYearly:!x.isYearly));
    assert.ok(star,`${s.star} không có ở cung ${p.name}`);
    if(s.mutagen)assert.equal(star.mutagen,s.mutagen);
  }
}
test('12 cung, bốn chân dung, bảy chương và sáu mục Bát Tự đều có căn cứ giải nghĩa được',()=>{
  const couple=generateCoupleReport(sampleCouple(2026)),chart=couple.chartB,before=structuredClone(chart);
  const personal=generateReadingReport(chart);
  for(const p of personal.palaces)verifySources(basis(p),[chart]);
  basis(personal.overview);
  const spouse=generateSpouseReport(chart,calculatePalaceScore(chart.palaces.find(p=>p.name==='Phu Thê')!,chart));
  for(const card of spouse.cards)verifySources(basis(card),[chart]);
  for(const row of spouse.years){const reading=basis(row);assert.ok(reading.entries.every(e=>e.sources.every(s=>s.year===row.year)));}
  for(const chapter of couple.chapters)verifySources(basis(chapter),[couple.chartA,couple.chartB]);
  const bc=generateBatTuChart(BAT_TU_SAMPLE),report=generateBatTuReport(bc,2026);
  report.sections.forEach(section=>basis(section));
  assert.deepEqual(chart,before);
});
test('Cùng chính tinh, thay Hóa Kỵ và Tuần làm đổi ý nghĩa, không chỉ đổi vị trí hoặc tên',()=>{
  const original=generateTuViChart(SAMPLE_PRESETS[0].input);
  const changed=structuredClone(original),target=changed.palaces.find(p=>p.name==='Tài Bạch')!;
  const oldMajors=structuredClone(target.majorStars);
  target.tuanTrietBadges=['Tuần'];
  target.majorStars[0].mutagen='Kỵ';
  const before=generateReadingReport(original).palaces.find(p=>p.palace.name==='Tài Bạch')!;
  const after=generateReadingReport(changed).palaces.find(p=>p.palace.name==='Tài Bạch')!;
  const a=basis(before),b=basis(after);
  assert.deepEqual(oldMajors.map(s=>s.name),target.majorStars.map(s=>s.name));
  assert.notDeepEqual(a.paragraphs,b.paragraphs);
  assert.match(b.paragraphs.join(' '),/Kỵ|kỳ vọng|căng thẳng|áp lực/);
  assert.match(b.entries.map(e=>e.observation).join(' '),/Tuần/);
  assert.equal(after.palaceScore,calculatePalaceScore(target,changed));
});
test('Căn cứ cung Vô Chính Diệu giữ đúng nơi mượn, đổi sao lưu không đổi lời bản mệnh',()=>{
  const chart=generateTuViChart(SAMPLE_PRESETS[0].input),original=generateReadingReport(chart);
  const copied=structuredClone(chart);
  for(const p of copied.palaces){p.majorStars=p.majorStars.filter(s=>!s.isYearly);p.leftStars=p.leftStars.filter(s=>!s.isYearly);p.rightStars=p.rightStars.filter(s=>!s.isYearly);}
  const without=generateReadingReport(copied);
  for(let i=0;i<12;i++)assert.deepEqual(basis(original.palaces[i]),basis(without.palaces[i]));
  const empty=original.palaces.find(p=>p.isVoChinhDieu)!;
  const evidence=basis(empty);
  assert.match(evidence.entries.map(e=>e.observation).join(' '),/Vô Chính Diệu/);
  verifySources(evidence,[chart]);
});
test('Bản mệnh và điểm giữ nguyên khi đổi năm, căn cứ vận theo năm và chu kỳ được chọn',()=>{
  const a=generateCoupleReport(sampleCouple(2026)),b=generateCoupleReport(sampleCouple(2027));
  assert.equal(a.baseCompatibilityScore,b.baseCompatibilityScore);assert.deepEqual(a.aspects,b.aspects);
  for(let i=0;i<7;i++)if(i!==5)assert.deepEqual(basis(a.chapters[i]),basis(b.chapters[i]));
  assert.notDeepEqual(basis(a.chapters[5]),basis(b.chapters[5]));
  const chart=generateBatTuChart(BAT_TU_SAMPLE),r=generateBatTuReport(chart,2026,0),later=generateBatTuReport(chart,2026,8);
  for(let i=0;i<5;i++)assert.deepEqual(basis(r.sections[i]),basis(later.sections[i]));
  assert.notDeepEqual(basis(r.sections[5]),basis(later.sections[5]));
});
test('Cùng Nhật Chủ nhưng khác tháng sinh, Ấn/Tài/Quan và Hợp Xung tạo diễn giải riêng',()=>{
  const a=generateBatTuChart(BAT_TU_SAMPLE);
  let other:ReturnType<typeof generateBatTuChart>|undefined;
  for(let m=1;m<=12&&!other;m++)for(let d=1;d<=28;d++){
    const candidate=generateBatTuChart({...BAT_TU_SAMPLE,month:m,day:d});
    if(candidate.dayMaster===a.dayMaster&&candidate.pillars[1].branch!==a.pillars[1].branch){other=candidate;break;}
  }
  assert.ok(other);const x=generateBatTuReport(a,2026),y=generateBatTuReport(other,2026);
  for(const i of [0,1,3,4])assert.notDeepEqual(basis(x.sections[i]).paragraphs,basis(y.sections[i]).paragraphs);
});
test('Bốn chân dung không lặp lại cùng một đoạn bổ sung ở những khía cạnh khác nhau',()=>{
  const report=generateCoupleReport(sampleCouple(2026));
  const chart=report.chartB;
  const spouse=generateSpouseReport(chart,calculatePalaceScore(chart.palaces.find(p=>p.name==='Phu Thê')!,chart));
  const paragraphs=spouse.cards.flatMap(card=>basis(card).paragraphs);
  assert.equal(new Set(paragraphs).size,paragraphs.length);
});
test('Căn cứ chân dung nói đúng hình mẫu đối phương và đúng khía cạnh của từng thẻ',()=>{
  const chart=generateCoupleReport(sampleCouple(2026)).chartB;
  const report=generateSpouseReport(chart,calculatePalaceScore(chart.palaces.find(p=>p.name==='Phu Thê')!,chart));
  const primary=report.cards.map(c=>basis(c).entries.find(e=>e.id==='primary')!.interpretation);
  for(const text of primary)assert.doesNotMatch(text,/^Bạn\s/u);
  assert.match(primary[0],/khí chất|thần thái|vẻ ngoài|phong cách/);
  assert.match(primary[2],/nguồn thu|nghề nghiệp|tài chính|kiếm tiền/);
});
test('Đà La và Hỏa Tinh cùng gặp một chính tinh vẫn dẫn tới hai kiểu sức ép khác nhau',()=>{
  const original=generateTuViChart(SAMPLE_PRESETS[0].input);
  const stars=original.palaces.flatMap(p=>[...p.majorStars,...p.leftStars,...p.rightStars]);
  const forStar=(name:string)=>{
    const chart=structuredClone(original);
    for(const p of chart.palaces){p.leftStars=[];p.rightStars=[];p.tuanTrietBadges=[];for(const s of p.majorStars)s.mutagen='';}
    const target=chart.palaces.find(p=>p.name==='Mệnh')!;
    target.rightStars=[structuredClone(stars.find(s=>s.name===name)!)];
    return basis(generateReadingReport(chart).palaces.find(p=>p.palace.name==='Mệnh'));
  };
  const a=forStar('Đà La'),b=forStar('Hỏa Tinh');
  const pressure=(reading:Basis)=>reading.entries.find(e=>e.tone==='pressure')!.interpretation;
  assert.notEqual(pressure(a),pressure(b));
});
test('Năm truyền vào báo cáo Bát Tự là năm của căn cứ lưu niên dù hồ sơ gốc dùng năm khác',()=>{
  const chart=generateBatTuChart(BAT_TU_SAMPLE),report=generateBatTuReport(chart,2027);
  const annual=basis(report.sections[5]).entries.find(e=>e.id==='annual')!;
  assert.match(annual.observation,/2027/);assert.ok(!annual.observation.startsWith('Lưu Niên Bính Ngọ'));
  for(const source of annual.sources)assert.equal(source.year,2027);
});
test('Giao diện dùng phần mở rộng Căn cứ từ lá số, có quan sát và ý nghĩa cho từng nhận định',()=>{
  const couple=generateCoupleReport(sampleCouple(2026)),c=couple.chartB;
  const spouse=generateSpouseReport(c,calculatePalaceScore(c.palaces.find(p=>p.name==='Phu Thê')!,c));
  const battu=generateBatTuReport(generateBatTuChart(BAT_TU_SAMPLE),2026);
  for(const html of [renderToStaticMarkup(<SpouseReading report={spouse}/>),renderToStaticMarkup(<CoupleReading report={couple}/>),renderToStaticMarkup(<BatTuReading report={battu}/>)] ){
    assert.match(html,/Căn cứ từ lá số/);assert.match(html,/data-reading-basis/);assert.match(html,/data-basis-meaning/);
  }
});

test('Hai người trùng tên vẫn đối chiếu căn cứ đúng bên A/B, không lẫn sao của nhau',()=>{
  const input=sampleCouple(2026);input.personA.fullName='An';input.personB.fullName='An';
  const report=generateCoupleReport(input);
  for(const chapter of report.chapters){
    const reading=basis(chapter);
    for(const e of reading.entries)for(const source of e.sources)assert.ok(source.side==='A'||source.side==='B');
    verifySources(reading,[report.chartA,report.chartB]);
  }
});
test('Căn cứ cặp đôi giữ cả sức ép và Tuần/Triệt, không chỉ lấy các sao trợ lực đầu danh sách',()=>{
  const report=generateCoupleReport(sampleCouple(2026));
  for(const id of ['overview','personality','finance','family']){
    const reading=basis(report.chapters.find(c=>c.id===id));
    assert.ok(reading.entries.some(e=>e.tone==='pressure'),id);
  }
  assert.ok(basis(report.chapters[0]).entries.some(e=>e.id.endsWith('-void')&&e.observation.includes('Tuần')));
});
test('Chương cách yêu xét Phu Thê, không gọi cung đối của Mệnh là cung đối của Phu Thê',()=>{
  const report=generateCoupleReport(sampleCouple(2026));
  const paragraph=basis(report.chapters[1]).paragraphs[1];
  assert.match(paragraph,/Thiên Lương.*Phu Thê/);
  assert.doesNotMatch(paragraph,/Thái Âm[^.]*Thiên Di[^.]*cung đối diện/);
});
test('Phần bổ sung vận duyên ở tuổi nhỏ giữ trọng tâm tình bạn, học tập và an toàn',()=>{
  const chart=generateTuViChart({...BAT_TU_SAMPLE,viewYear:2015});
  const report=generateSpouseReport(chart,calculatePalaceScore(chart.palaces.find(p=>p.name==='Phu Thê')!,chart));
  for(const row of report.years){assert.ok(row.age<18);assert.match(basis(row).paragraphs.join(' '),/học tập|tình bạn/);}
});
