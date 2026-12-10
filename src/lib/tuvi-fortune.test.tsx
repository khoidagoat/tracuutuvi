import assert from 'node:assert/strict';
import { test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { generateTuViChart, SAMPLE_PRESETS } from './tuviEngine';
import { getDecadalReading, getFortuneDetails, ANNUAL_STAR_NAMES } from './tuvi-fortune';
import { chartHash, summarizeChart, makeAiRequest, aiCacheKey } from './tuvi-ai';
import FortuneSection from '../components/FortuneSection';
const chart = generateTuViChart({ ...SAMPLE_PRESETS[0].input, gender:'female',year:2007,month:11,day:16,timeIndex:4 });

test('Vận hạn 2026: đủ 9 sao lưu và 4 Lưu Tứ Hóa, có Khoa Văn Xương tại Ngọ',()=>{
  const report = getFortuneDetails(chart);
  assert.equal(report.annualStars.length,9);
  assert.deepEqual(report.annualStars.map(item=>item.star.name),ANNUAL_STAR_NAMES);
  for(const name of ['L. Thiên Khốc','L. Thiên Hư']) assert.equal(report.annualStars.find(item=>item.star.name===name)?.palace.earthlyBranch,'Tý');
  assert.equal(report.annualStars.find(item=>item.star.name==='L. Thái Tuế')?.palace.earthlyBranch,'Ngọ');
  assert.equal(report.transformations.length,4);
  const khoa = report.transformations.find(item=>item.mutagen==='Khoa')!;
  assert.equal(khoa.star,'Văn Xương'); assert.equal(khoa.palace.earthlyBranch,'Ngọ');
  for(const item of report.transformations) assert.ok([...item.palace.majorStars,...item.palace.leftStars,...item.palace.rightStars].some(star=>!star.isYearly && star.name===item.star));
});
test('12 mốc Đại vận có nội dung theo cung và tam hợp, xem mốc khác không đổi dữ liệu năm',()=>{
  const report = getFortuneDetails(chart);
  assert.equal(report.timeline.length,12);
  assert.equal(report.timeline.filter(item=>item.isCurrentDecadal).length,1);
  for(let i=0;i<12;i++){
    const palace=report.timeline[i];
    if(i) assert.equal(palace.decadalStart-report.timeline[i-1].decadalStart,10);
    const reading=getDecadalReading(chart,palace.index);
    assert.ok(reading.paragraphs.join(' ').includes('Hai cung tam hợp'));
    assert.ok(reading.paragraphs.join(' ').includes(palace.canChi));
    assert.equal(reading.paragraphs.join(' ').split(reading.reading.topic.opening).length-1,1,'Không lặp đoạn mở chủ đề');
    assert.deepEqual(reading.years,palace.decadalRange.map(age=>chart.thienBan.lunarYear+age-1));
  }
  assert.notDeepEqual(getDecadalReading(chart,report.timeline[0].index).paragraphs,getDecadalReading(chart,report.timeline[1].index).paragraphs);
  assert.equal(chart.thienBan.viewYear,2026);
});
test('12 tháng khớp Nguyệt Hạn; JSON AI đủ gốc/lưu/Tứ Trụ, cache tách năm, mục và Đại vận',()=>{
  const report=getFortuneDetails(chart);
  assert.deepEqual(report.months.map(item=>item.month),Array.from({length:12},(_,i)=>i+1));
  for(const month of report.months){
    assert.equal(month.palace.monthlyFortune,month.month);
    assert.ok(['Thuận lợi','Bình hòa','Cần thận trọng'].includes(month.level));
    assert.equal(month.lines.length,2);
    assert.ok(month.lines.every(line=>line.length>30));
  }
  const snapshot=summarizeChart(chart);
  assert.equal(snapshot.palaces.length,12);
  assert.deepEqual(snapshot.thienBan.fourPillars,chart.thienBan.fourPillars);
  assert.deepEqual(snapshot.palaces[chart.soulPalaceIndex].voids,['Tuần']);
  assert.ok(snapshot.palaces.flatMap(p=>p.yearlyStars).some(star=>star.source==='Văn Xương' && star.mutagen==='Khoa'));
  const next=generateTuViChart({...chart.birthInput,viewYear:2027});
  assert.notEqual(chartHash(chart),chartHash(next));
  assert.notEqual(aiCacheKey(makeAiRequest(chart,'menh')),aiCacheKey(makeAiRequest(chart,'career')));
  assert.notEqual(aiCacheKey(makeAiRequest(chart,'fortune',{decadalIndex:0})),aiCacheKey(makeAiRequest(chart,'fortune',{decadalIndex:1})));
  const html=renderToStaticMarkup(<FortuneSection chart={chart} />);
  assert.equal((html.match(/role="tab"/g)??[]).length,12);
  assert.equal((html.match(/data-lunar-month=/g)??[]).length,12);
  assert.equal((html.match(/data-annual-star=/g)??[]).length,9);
  assert.equal((html.match(/data-annual-mutagen=/g)??[]).length,4);
});
