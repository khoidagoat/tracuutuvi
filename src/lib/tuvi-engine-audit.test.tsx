import assert from 'node:assert/strict';
import { test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { lunar2solar } from 'lunar-lite';
import { generateTuViChart } from './tuviEngine';
import { effectiveLunarMonth, natalStarPositions } from './tuvi-natal-rules';
import type { BirthInput, TuViChartData } from './tuviTypes';
import napAm from '../data/tuvi/napAm.json';
import PalaceCard from '../components/PalaceCard';

const branches = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const stems = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const mod = (x: number) => (x % 12 + 12) % 12;
const base: BirthInput = { fullName: 'Kiểm chứng', year: 2007, month: 11, day: 16, gender: 'female', calendarType: 'solar', timeIndex: 4, isLeapMonth: false, viewYear: 2026 };
const all = (c: TuViChartData) => c.palaces.flatMap(p => [...p.majorStars, ...p.leftStars, ...p.rightStars].map(s => ({ ...s, branch: branches.indexOf(p.earthlyBranch) })));
const majors = ['Tử Vi', 'Liêm Trinh', 'Thiên Đồng', 'Vũ Khúc', 'Thái Dương', 'Thiên Cơ', 'Thiên Phủ', 'Thái Âm', 'Tham Lang', 'Cự Môn', 'Thiên Tướng', 'Thiên Lương', 'Thất Sát', 'Phá Quân'];
// Independent expectations from the requested Vietnamese convention.
const mutagens = [
  ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'], ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'],
  ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'], ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'],
  ['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'], ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'],
  ['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'], ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'],
  ['Thiên Lương', 'Tử Vi', 'Tả Phù', 'Vũ Khúc'], ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang'],
];
function audit(c: TuViChartData) {
  const stars = all(c), natal = stars.filter(s => !s.isYearly);
  const t = c.thienBan, [stem, chi] = t.yearlyCanChi.split(' '), can = stems.indexOf(stem), y = branches.indexOf(chi);
  const hour = c.birthInput.timeIndex % 12, day = t.lunarDay;
  const month = (t.lunarMonth - 1 + (t.isLeapMonth && day >= 16 ? 1 : 0)) % 12 + 1;
  const m = month - 1, direction = (can % 2 === 0) === (c.birthInput.gender === 'male') ? 1 : -1;
  const at = (name: string, branch?: number) => {
    const hits = natal.filter(s => s.name === name);
    assert.equal(hits.length, 1, `${t.solarDateText} ${name} xuất hiện ${hits.length} lần`);
    if (branch !== undefined) assert.equal(hits[0].branch, mod(branch), name);
    return hits[0].branch;
  };
  for (const p of c.palaces) {
    const names = [...p.majorStars, ...p.leftStars, ...p.rightStars].map(s => s.name);
    assert.equal(new Set(names).size, names.length, `${p.canChi} trùng sao`);
  }
  for (const name of majors) at(name);
  assert.equal(c.palaces[c.soulPalaceIndex].earthlyBranch,branches[mod(2+m-hour)]);
  assert.equal(c.palaces[c.bodyPalaceIndex].earthlyBranch,branches[mod(2+m+hour)]);
  const menh=c.palaces[c.soulPalaceIndex];
  const expectedCuc=(napAm as Record<string,{element:string}>)[menh.canChi].element;
  assert.equal(t.cucElement,expectedCuc);
  const cuc = {Thủy:2,Mộc:3,Kim:4,Thổ:5,Hỏa:6}[t.cucElement];
  const extra=(cuc-day%cuc)%cuc, quotient=(day+extra)/cuc;
  const tuvi=mod(2+quotient-1+(extra%2?-extra:extra));
  const phu=mod(4-tuvi);
  const zOffsets: Record<string,number>={'Tử Vi':0,'Thiên Cơ':-1,'Thái Dương':-3,'Vũ Khúc':-4,'Thiên Đồng':-5,'Liêm Trinh':-8};
  const fOffsets: Record<string,number>={'Thiên Phủ':0,'Thái Âm':1,'Tham Lang':2,'Cự Môn':3,'Thiên Tướng':4,'Thiên Lương':5,'Thất Sát':6,'Phá Quân':10};
  for(const [name,offset] of Object.entries(zOffsets))at(name,tuvi+offset);
  for(const [name,offset] of Object.entries(fOffsets))at(name,phu+offset);
  const loc = [2,3,5,6,5,6,8,9,11,0][can];
  at('Lộc Tồn',loc); at('Kình Dương',loc+1); at('Đà La',loc-1);
  at('Thiên Khôi',[1,0,11,11,1,0,1,6,3,3][can]); at('Thiên Việt',[7,8,9,9,7,8,7,2,5,5][can]);
  at('Hỏa Tinh',[2,3,1,9][y%4]+direction*hour); at('Linh Tinh',[10,10,3,10][y%4]-direction*hour);
  at('Tả Phù',4+m);at('Hữu Bật',10-m);at('Văn Xương',10-hour);at('Văn Khúc',4+hour);
  at('Địa Không',11-hour);at('Địa Kiếp',11+hour);at('Tam Thai',at('Tả Phù')+day-1);at('Bát Tọa',at('Hữu Bật')-day+1);
  at('Ân Quang',at('Văn Xương')+day-2);at('Thiên Quý',at('Văn Khúc')-day+2);
  at('Thai Phụ',6+hour);at('Phong Cáo',2+hour);at('Thiên Hình',9+m);at('Thiên Riêu',1+m);at('Thiên Y',1+m);
  at('Thiên Giải',8+m);at('Địa Giải',7+m);at('Phượng Các',10-y);at('Giải Thần',at('Phượng Các'));
  at('Hồng Loan',3-y);at('Thiên Hỷ',9-y);at('Đào Hoa',[9,6,3,0][y%4]);at('Thiên Mã',[2,11,8,5][y%4]);
  at('Hoa Cái',[4,1,10,7][y%4]);at('Kiếp Sát',[5,2,11,8][y%4]);
  for (const name of ['Thiên La','Địa Võng','Lưu Hà','Đẩu Quân','Quốc Ấn','Đường Phù','Thiên Tài','Thiên Thọ','Thiên Quan','Thiên Phúc','Thiên Trù','Long Trì','Thiên Khốc','Thiên Hư','Cô Thần','Quả Tú','Phá Toái','Thiên Thương','Thiên Sứ','Thiên Nguyệt','Nguyệt Đức','Thiên Đức','Thiên Không']) at(name);
  const boshi = ['Bác Sỹ','Lực Sỹ','Thanh Long','Tiểu Hao','Tướng Quân','Tấu Thư','Phi Liêm','Hỷ Thần','Bệnh Phù','Đại Hao','Phục Binh','Quan Phủ'];
  boshi.forEach((name,i)=>at(name,loc+direction*i));
  const thai = ['Thái Tuế','Thiếu Dương','Tang Môn','Thiếu Âm','Quan Phù','Tử Phù','Tuế Phá','Long Đức','Bạch Hổ','Phúc Đức','Điếu Khách','Trực Phù'];
  thai.forEach((name,i)=>{
    at(name,y+i);
    const annual=stars.filter(s=>s.name===`L. ${name}`);
    assert.equal(annual.length,1,`L. ${name}`);
    assert.equal(annual[0].branch,mod(c.birthInput.viewYear-4+i));
  });
  const life = ['Tràng Sinh','Mộc Dục','Quan Đới','Lâm Quan','Đế Vượng','Suy','Bệnh','Tử','Mộ','Tuyệt','Thai','Dưỡng'];
  const start = {Thủy:8,Mộc:11,Kim:5,Thổ:8,Hỏa:2}[t.cucElement];
  life.forEach((name,i)=>assert.equal(c.palaces.find(p=>p.changsheng12===name)?.earthlyBranch, branches[mod(start+direction*i)]));
  const ordered = [...c.palaces].sort((a,b)=>a.decadalStart-b.decadalStart);
  ordered.forEach((p,i)=>assert.equal(p.index,mod(c.soulPalaceIndex+direction*i)));
  const minorStart = [10,7,4,1][y%4];
  assert.equal(c.palaces.find(p=>p.isAgePalace)?.earthlyBranch,branches[mod(minorStart+(c.birthInput.gender==='male'?1:-1)*(t.nominalAge-1))]);
  const triet = [['Thân','Dậu'],['Ngọ','Mùi'],['Thìn','Tỵ'],['Dần','Mão'],['Tý','Sửu']][can%5];
  assert.deepEqual(new Set(c.palaces.filter(p=>p.tuanTrietBadges.includes('Triệt')).map(p=>p.earthlyBranch)),new Set(triet));
  const occupied = new Set(Array.from({length:10},(_,i)=>branches[mod(y-can+i)]));
  assert.deepEqual(new Set(c.palaces.filter(p=>p.tuanTrietBadges.includes('Tuần')).map(p=>p.earthlyBranch)),new Set(branches.filter(b=>!occupied.has(b))));
  ['Lộc','Quyền','Khoa','Kỵ'].forEach((kind,i)=>{
    assert.deepEqual(natal.filter(s=>s.mutagen===kind).map(s=>s.name),[mutagens[can][i]]);
    const annual = stars.filter(s=>s.name===`L. Hóa ${kind}`);
    assert.equal(annual.length,1);
    const source = mutagens[((c.birthInput.viewYear-4)%10+10)%10][i];
    assert.equal(annual[0].mutagenSource,source);assert.equal(annual[0].branch,at(source));
  });
}

test('Quét 200 lá số 1950–2025, đủ giới tính, Can Chi, giờ, ngày và tháng nhuận',()=>{
  let seed=20261212;
  const random=(n:number)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296);};
  const coverage = { years:new Set<number>(),hours:new Set<number>(),genders:new Set<string>(),directions:new Set<string>(),leapDays:new Set<number>(),stems:new Set<string>(),branches:new Set<string>() };
  for(let i=0;i<200;i++){
    const year=1950+(i*37)%76,month=random(12)+1;
    let day=[1,15,16,29,30][i%5];
    const person:BirthInput={...base,calendarType:'lunar',year,month,day,gender:Math.floor(i/2)%2?'male':'female',timeIndex:i%13};
    // Cycle through real leap months, including the day-15/day-16 boundary.
    if(i>=180){Object.assign(person,{year:i%2?2023:2025,month:i%2?2:6,isLeapMonth:true});}
    try { lunar2solar(`${person.year}-${person.month}-${person.day}`,person.isLeapMonth); }
    catch(error) { if(day!==30) throw error; day=29;person.day=day; }
    const c=generateTuViChart(person);audit(c);
    coverage.years.add(person.year);coverage.hours.add(person.timeIndex);coverage.genders.add(person.gender);
    coverage.directions.add(c.birthInput.gender+' '+c.thienBan.decadalDirection);
    coverage.stems.add(c.thienBan.yearlyCanChi.split(' ')[0]);coverage.branches.add(c.thienBan.yearlyCanChi.split(' ')[1]);
    if(person.isLeapMonth)coverage.leapDays.add(person.day);
  }
  assert.equal(coverage.years.size,76);assert.equal(coverage.hours.size,13);assert.equal(coverage.genders.size,2);
  assert.equal(coverage.directions.size,4);assert.equal(coverage.stems.size,10);assert.equal(coverage.branches.size,12);assert.ok(coverage.leapDays.has(15)&&coverage.leapDays.has(16));
});

test('Mốc cố định đủ bốn Âm/Dương Nam/Nữ và các sao sửa lỗi',()=>{
  const cases = [
    {year:2007,month:11,day:16,timeIndex:4,gender:'female' as const,expected:['Sửu','Ngọ','Mão','Hợi','Tý','Tuất']},
    {year:1994,month:7,day:6,timeIndex:10,gender:'male' as const,expected:['Hợi','Tỵ','Tý','Tý','Thân','Dậu']},
    {year:1995,month:8,day:15,timeIndex:0,gender:'male' as const,expected:['Dậu','Tuất','Tuất','Hợi','Dậu','Tuất']},
    {year:2000,month:2,day:10,timeIndex:6,gender:'female' as const,expected:['Thân','Thìn','Ngọ','Ngọ','Dần','Mão']},
  ];
  for(const {expected,...birth} of cases){
    const c=generateTuViChart({...base,...birth});audit(c);
    if(expected.length)assert.deepEqual(['Hỏa Tinh','Linh Tinh','Thiên Quý','Giải Thần','Phi Liêm','Trực Phù'].map(name=>branches[all(c).find(s=>s.name===name)!.branch]),expected);
  }
  // Arithmetic at every hour of all 60 year Can Chi and both genders.
  for(let y=0;y<60;y++)for(const gender of ['male','female'] as const)for(let h=0;h<12;h++){
    const pos=natalStarPositions(stems[y%10],branches[y%12],gender,1,7,h);
    const dir=(y%2===0)===(gender==='male')?1:-1;
    assert.equal(mod(pos['Linh Tinh']+2),mod([10,10,3,10][y%4]-dir*h));
    assert.equal(mod(pos['Hỏa Tinh']+2),mod([2,3,1,9][y%4]+dir*h));
  }
});

test('Tháng nhuận 2023, ranh giới 15/16, tháng 12 nhuận và Tý muộn qua tháng/năm',()=>{
  for(const [day,ruleMonth] of [[5,2],[10,3]] as const){
    const c=generateTuViChart({...base,year:2023,month:4,day});audit(c);
    assert.deepEqual(['Hỏa Tinh','Linh Tinh','Thiên Quý','Giải Thần','Phi Liêm','Trực Phù'].map(n=>branches[all(c).find(s=>s.name===n)!.branch]),day===5?['Sửu','Ngọ','Mùi','Mùi','Ngọ','Dần']:['Sửu','Ngọ','Dần','Mùi','Ngọ','Dần']);
    assert.equal(c.thienBan.isLeapMonth,true);
    assert.equal(effectiveLunarMonth(c.thienBan.lunarMonth,c.thienBan.lunarDay,true),ruleMonth);
  }
  for(let m=1;m<=12;m++)for(const d of [1,15,16,30])assert.equal(effectiveLunarMonth(m,d,true),d<=15?m:m%12+1);
  assert.equal(effectiveLunarMonth(12,15,true),12);assert.equal(effectiveLunarMonth(12,16,true),1);
  for(const [year,month,day] of [[2023,4,5],[2023,4,6],[2023,4,19],[2024,2,9],[1995,8,14]]){
    const late=generateTuViChart({...base,year,month,day,timeIndex:12});
    const date=new Date(Date.UTC(year,month-1,day+1));
    const early=generateTuViChart({...base,year:date.getUTCFullYear(),month:date.getUTCMonth()+1,day:date.getUTCDate(),timeIndex:0});
    assert.deepEqual(late.palaces,early.palaces);assert.deepEqual(late.thienBan.fourPillars,early.thienBan.fourPillars);audit(late);
  }
});

test('Lưu Hóa hiển thị một huy hiệu, không in thêm tên sao gốc thành hàng mới',()=>{
  const c=generateTuViChart(base);
  for(const p of c.palaces){
    const html=renderToStaticMarkup(<PalaceCard palace={p} relationRole={null} isPinned={false} onSelect={()=>{}} onHover={()=>{}} />);
    for(const s of [...p.leftStars,...p.rightStars].filter(s=>s.isYearly&&s.mutagen)){
      assert.ok(html.includes(`data-source-star="${s.mutagenSource}"`));
      const annualButton=html.split(`data-source-star="${s.mutagenSource}"`)[1].split('</button>')[0];
      assert.ok(!annualButton.includes(`>${s.mutagenSource}</span>`));
    }
  }
});
