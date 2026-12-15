import { AstroTime, SunPosition } from 'astronomy-engine';
import { ShouXingUtil } from 'lunar-typescript';
import { lunar2solar, solar2lunar } from 'lunar-lite';
import napAmData from '@/data/tuvi/napAm.json';
import { defaultExactTime, normalizeBatTuInput } from './bat-tu-input';
import { BRANCHES, ELEMENTS, HIDDEN, mod, nameOf, STAGES, STAGE_START, STEM_ELEMENTS, TERM_NAMES, tenGod, voidBranches, findRelations } from './bat-tu-rules';
import type { BatTuChart, BatTuInput, ElementBalance, Pillar, SolarTerm, Transit } from './bat-tu-types';

const DAY = 86400000;
const ZONE = 7 * 3600000;
const termCache = new Map<number, readonly SolarTerm[]>();
export function solarLongitude(at: number) {
  const ut=(at-Date.UTC(2000,0,1,12))/DAY;
  // Use the calendar's documented Delta T model without changing Astronomy
  // Engine's global settings. VSOP solar coordinates are evaluated in TT.
  return SunPosition(AstroTime.FromTerrestrialTime(ut+ShouXingUtil.dtT(ut))).elon;
}

/** Apparent geocentric solar longitude, equinox of date. Iteration is in UT. */
export function solarTerms(year: number): SolarTerm[] {
  if (!Number.isInteger(year) || year < 1899 || year > 2102) throw new Error('Năm Tiết Khí ngoài khoảng hỗ trợ.');
  if (!termCache.has(year)) {
    const terms = TERM_NAMES.map((name, i) => {
      const longitude = mod(285 + i * 15, 360);
      let at = Date.UTC(year, 0, 5) + i * 15.2184 * DAY;
      for (let n = 0; n < 12; n++) {
        const difference = mod(solarLongitude(at) - longitude + 180, 360) - 180;
        const speed = (mod(solarLongitude(at + 3600000) - solarLongitude(at - 3600000) + 180, 360) - 180) / 7200000;
        const step = difference / speed;
        at -= step;
        if (Math.abs(step) < 1) break;
      }
      return Object.freeze({name, longitude, at: Math.round(at), branch: i % 2 === 0 ? mod(i / 2 + 1, 12) : null});
    });
    termCache.set(year, Object.freeze(terms));
  }
  return termCache.get(year)!.map(term => ({...term}));
}
export function formatVN(at: number) {
  return new Intl.DateTimeFormat('vi-VN', {timeZone: 'UTC', year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(at+ZONE);
}
export function makePillar(index: number, master: number, dayVoid: number[] = [], yearVoid: number[] = []): Pillar {
  index = mod(index, 60);
  const stem = index % 10, branch = index % 12;
  const shares = HIDDEN[branch].length === 3 ? [0.6,0.3,0.1] : HIDDEN[branch].length === 2 ? [0.7,0.3] : [1];
  return {index, stem, branch, name: nameOf(index), god: tenGod(master, stem), element: STEM_ELEMENTS[stem],
    hidden: HIDDEN[branch].map((s,i) => ({stem:s,share:shares[i],role:['Bản khí','Trung khí','Dư khí'][i],god:tenGod(master,s)})),
    stage: STAGES[mod((branch - STAGE_START[master]) * (master % 2 === 0 ? 1 : -1),12)],
    napAm: (napAmData as Record<string,{napAm:string}>)[nameOf(index)].napAm,
    voidDay: dayVoid.includes(branch), voidYear: yearVoid.includes(branch)};
}
function pillarIndex(stem: number, branch: number) {
  for (let i = 0; i < 60; i++) if (i % 10 === mod(stem,10) && i % 12 === mod(branch,12)) return i;
  throw new Error('Can Chi không hợp lệ.');
}
function elementBalance(pillars: Pillar[], master: number): ElementBalance {
  const raw = Object.fromEntries(ELEMENTS.map(e => [e,0])) as ElementBalance['raw'];
  const season = STEM_ELEMENTS[HIDDEN[pillars[1].branch][0]];
  const s = ELEMENTS.indexOf(season);
  // Prosperous, generated, generating, controlling, controlled by the month season.
  const seasonal = [1.6,1.3,0.65,0.5,0.85];
  const gods: Record<string, number> = {};
  const add = (stem: number, amount: number, countGod=true) => {
    const weighted = amount * seasonal[mod(ELEMENTS.indexOf(STEM_ELEMENTS[stem])-s,5)];
    raw[STEM_ELEMENTS[stem]] += weighted;
    const god = tenGod(master,stem); if(countGod)gods[god] = (gods[god] || 0) + weighted;
  };
  pillars.forEach((p,i) => { add(p.stem,1,i!==2); p.hidden.forEach(h => add(h.stem,h.share)); });
  const total = Object.values(raw).reduce((a,b) => a+b,0);
  const fractions = ELEMENTS.map(e => raw[e]/total*100);
  const tenths = fractions.map(v => Math.floor(v*10));
  const order = fractions.map((v,i) => ({i,remainder:v*10-tenths[i]})).sort((a,b) => b.remainder-a.remainder || a.i-b.i);
  for (let i=0, left=1000-tenths.reduce((a,b)=>a+b,0); i<left; i++) tenths[order[i%5].i]++;
  const percentages = Object.fromEntries(ELEMENTS.map((e,i)=>[e,tenths[i]/10])) as ElementBalance['percentages'];
  const own = Math.floor(master/2), resource = mod(own-1,5);
  const support = (raw[ELEMENTS[own]]+raw[ELEMENTS[resource]])/total*100;
  const strength = support >= 55 ? 'Thân Vượng' : support <= 40 ? 'Thân Nhược' : 'Trung Hòa';
  const usefulIndex = strength === 'Thân Nhược' ? resource : strength === 'Thân Vượng' ? mod(own+1,5) : ELEMENTS.indexOf(ELEMENTS.reduce((a,b)=>raw[a]<raw[b]?a:b));
  const favorable = strength === 'Thân Nhược' ? [ELEMENTS[own]] : strength === 'Thân Vượng' ? [ELEMENTS[mod(own+2,5)]] : [ELEMENTS[mod(usefulIndex-1,5)]];
  const unfavorable = strength === 'Thân Vượng' ? [ELEMENTS[resource],ELEMENTS[own]] : strength === 'Thân Nhược' ? [ELEMENTS[mod(own+3,5)],ELEMENTS[mod(own+2,5)]] : [ELEMENTS.reduce((a,b)=>raw[a]>raw[b]?a:b)];
  return {raw,percentages,support,strength,useful:ELEMENTS[usefulIndex],favorable:favorable.filter(e=>e!==ELEMENTS[usefulIndex]),unfavorable:unfavorable.filter(e=>e!==ELEMENTS[usefulIndex]&&!favorable.includes(e)),season,
    roots:pillars.filter(p=>p.hidden.some(h=>STEM_ELEMENTS[h.stem]===ELEMENTS[own])).length,
    exposedSupport:pillars.filter(p=>[own,resource].includes(Math.floor(p.stem/2))).length,gods};
}
export function generateBatTuChart(value: BatTuInput): BatTuChart {
  const input = normalizeBatTuInput(value);
  const solar = input.calendarType === 'lunar' ? lunar2solar(`${input.year}-${input.month}-${input.day}`,input.isLeapMonth) : {solarYear:input.year,solarMonth:input.month,solarDay:input.day};
  const {solarYear:y,solarMonth:m,solarDay:d} = solar;
  const lunar = solar2lunar(`${y}-${m}-${d}`);
  const time = input.exactTime || defaultExactTime(input.timeIndex);
  // The calendar conversion receives the civil birth date, never a pre-shifted Zi date.
  const civil = Date.UTC(y,m-1,d);
  const birthAt = civil + (time.hour*60+time.minute)*60000-ZONE;
  const all = [y-1,y,y+1].flatMap(solarTerms).sort((a,b)=>a.at-b.at);
  const boundaries = all.filter(t=>t.branch!==null);
  const previousTerm = boundaries.filter(t=>t.at<=birthAt).at(-1)!;
  const nextTerm = boundaries.find(t=>t.at>birthAt)!;
  const yearIndex = mod((birthAt < solarTerms(y)[2].at ? y-1 : y)-4,60);
  const monthBranch = previousTerm.branch!;
  const monthStem = mod((yearIndex%10%5)*2+2+mod(monthBranch-2,12),10);
  const jdn = Math.floor(civil/DAY)+2440588+(time.hour===23?1:0);
  const dayIndex = mod(jdn+49,60), master=dayIndex%10;
  const hourBranch = mod(Math.floor((time.hour+1)/2),12);
  const hourStem = mod((master%5)*2+hourBranch,10);
  const voidDay = voidBranches(dayIndex), voidYear = voidBranches(yearIndex);
  const pillars = [yearIndex,pillarIndex(monthStem,monthBranch),dayIndex,pillarIndex(hourStem,hourBranch)].map(i=>makePillar(i,master,voidDay,voidYear)) as BatTuChart['pillars'];
  const direction = (input.gender==='male') === (yearIndex%2===0) ? 1 : -1;
  const luckBoundary = direction===1?nextTerm:previousTerm;
  const startAge = Math.abs(luckBoundary.at-birthAt)/DAY/3;
  // 3 actual days = 1 age year. Fractional age is converted to calendar months,
  // then 30-day age months for the displayed starting date.
  const years=Math.floor(startAge), months=Math.floor((startAge-years)*12), days=(startAge-years-months/12)*360;
  const birthLocal = new Date(birthAt+ZONE);
  const cycleStart = Date.UTC(y+years,m-1+months,d,birthLocal.getUTCHours(),birthLocal.getUTCMinutes())-ZONE+days*DAY;
  const cycles = Array.from({length:9},(_,i)=>{
    const start = new Date(cycleStart+ZONE); start.setUTCFullYear(start.getUTCFullYear()+i*10);
    const end = new Date(start); end.setUTCFullYear(end.getUTCFullYear()+10);
    return {index:i,pillar:makePillar(pillars[1].index+direction*(i+1),master,voidDay,voidYear),startAge:startAge+i*10,endAge:startAge+(i+1)*10,startAt:start.getTime()-ZONE,endAt:end.getTime()-ZONE,startYear:start.getUTCFullYear()};
  });
  return {input,birthAt,solarDate:`${String(d).padStart(2,'0')}/${String(m).padStart(2,'0')}/${y}`,lunarDate:`${lunar.lunarDay}/${lunar.lunarMonth}${lunar.isLeap?' nhuận':''}/${lunar.lunarYear}`,timeText:`${String(time.hour).padStart(2,'0')}:${String(time.minute).padStart(2,'0')} (UTC+7)`,pillars,dayMaster:master,terms:all.filter(t=>t.at>=birthAt-32*DAY&&t.at<=birthAt+32*DAY),previousTerm,nextTerm,balance:elementBalance(pillars,master),relations:findRelations(pillars.map(p=>p.stem),pillars.map(p=>p.branch)),voidDay,voidYear,direction,startAge,luckBoundary,cycles};
}
export function transitFor(chart: BatTuChart, index: number, label: string, startAt: number, endAt: number): Transit {
  const pillar=makePillar(index,chart.dayMaster,chart.voidDay,chart.voidYear);
  const relations=findRelations([...chart.pillars.map(p=>p.stem),pillar.stem],[...chart.pillars.map(p=>p.branch),pillar.branch]).filter(r=>r.positions.includes(4));
  const helpful=[chart.balance.useful,...chart.balance.favorable];
  const weights=[{element:pillar.element,weight:1},...pillar.hidden.map(h=>({element:STEM_ELEMENTS[h.stem],weight:h.share}))];
  const favorable=weights.filter(w=>helpful.includes(w.element)).reduce((sum,w)=>sum+w.weight,0)>=0.7;
  const pressure=weights.filter(w=>chart.balance.unfavorable.includes(w.element)).reduce((sum,w)=>sum+w.weight,0)>=0.7||relations.some(r=>/Xung|Hình|Hại|Phá/.test(r.kind));
  return {pillar,label,startAt,endAt,favorable,pressure,relations,text: favorable?(pressure?'Có lực hỗ trợ, song các mối quan hệ và kế hoạch cần độ linh hoạt.':'Dễ phát huy sở trường, phù hợp củng cố hướng đi đã có nền tảng.'):(pressure?'Dễ cảm thấy sức ép tăng, nên thận trọng với cam kết vượt khả năng.':'Nhịp tiến triển vừa phải, thích hợp tích lũy kinh nghiệm và giữ sự ổn định.')};
}
export function annualTransits(chart: BatTuChart, year: number) {
  if(!Number.isInteger(year)||year<1920||year>2099)throw new Error('Năm xem cần nằm trong 1920–2099.');
  const terms=solarTerms(year),next=solarTerms(year+1);
  const yearIndex=mod(year-4,60);
  const starts=[...terms.filter(t=>t.branch!==null&&t.at>=terms[2].at),next[0]];
  const months=starts.map((term,i)=>{
    const branch=term.branch!,stem=mod((yearIndex%10%5)*2+2+i,10);
    return transitFor(chart,pillarIndex(stem,branch),`Tháng ${i+1} · ${term.name}`,term.at,starts[i+1]?.at||next[2].at);
  });
  return {annual:transitFor(chart,yearIndex,`Lưu Niên ${year}`,terms[2].at,next[2].at),months};
}
export function ageText(age: number) {
  const totalDays=Math.round(age*360);
  return `${Math.floor(totalDays/360)} tuổi ${Math.floor(totalDays%360/30)} tháng ${totalDays%30} ngày`;
}
export { BRANCHES };
