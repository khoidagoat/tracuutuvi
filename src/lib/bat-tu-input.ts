import { normalizeCurrentBirth, CURRENT_BIRTH_KEY } from './tuvi-current-birth';
import { loadSavedCharts, parseInputFromSearch, saveChartToHistory, serializeInputToQuery } from './tuviShare';
import type { BatTuInput } from './bat-tu-types';

export const BAT_TU_SAMPLE: BatTuInput = {fullName:'Lá số mẫu',gender:'female',calendarType:'solar',year:2007,month:11,day:16,isLeapMonth:false,timeIndex:4,viewYear:2026,exactTime:{hour:8,minute:45}};
export function defaultExactTime(timeIndex: number) {
  return {hour:timeIndex===0?0:timeIndex===12?23:timeIndex*2,minute:timeIndex===0||timeIndex===12?30:0};
}
export function normalizeBatTuInput(value: BatTuInput): BatTuInput {
  const base=normalizeCurrentBirth(value);
  if(!base)throw new Error('Vui lòng kiểm tra ngày sinh, tháng nhuận, giờ sinh và năm xem.');
  if(value.exactTime){
    const {hour,minute}=value.exactTime;
    if(!Number.isInteger(hour)||!Number.isInteger(minute)||hour<0||hour>23||minute<0||minute>59)throw new Error('Giờ chính xác cần nằm trong 00:00–23:59.');
    return {...base,timeIndex:hour===23?12:Math.floor((hour+1)/2),exactTime:{hour,minute}};
  }
  return base;
}
export function batTuHref(value?: BatTuInput) {
  if(!value)return '/bat-tu/';
  const input=normalizeBatTuInput(value);
  const params=new URLSearchParams(serializeInputToQuery(input));
  if(input.exactTime)params.set('hm',`${String(input.exactTime.hour).padStart(2,'0')}:${String(input.exactTime.minute).padStart(2,'0')}`);
  return `/bat-tu/?${params}`;
}
export function parseBatTuSearch(search:string):BatTuInput|null {
  try{
    const birth=parseInputFromSearch(search);
    if(!birth)return null;
    const params=new URLSearchParams(search),hm=params.get('hm');
    if(hm!==null&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(hm))return null;
    return normalizeBatTuInput({...birth,...(hm?{exactTime:{hour:Number(hm.slice(0,2)),minute:Number(hm.slice(3))}}:{})});
  }catch{return null;}
}
export function resolveBatTuInput(search:string):BatTuInput {
  const query=parseBatTuSearch(search);
  if(query)return query;
  if(typeof window!=='undefined'){
    try{const saved=JSON.parse(window.localStorage.getItem(CURRENT_BIRTH_KEY)||'null');if(saved)return normalizeBatTuInput(saved);}catch{/* Try history next. */}
    for(const saved of loadSavedCharts())try{return normalizeBatTuInput(saved.input);}catch{/* Ignore invalid history entries. */}
  }
  return {...BAT_TU_SAMPLE};
}
export function saveBatTuInput(value:BatTuInput,summary:string){
  const input=normalizeBatTuInput(value);
  if(typeof window==='undefined')return;
  try{window.localStorage.setItem(CURRENT_BIRTH_KEY,JSON.stringify(input));}catch{/* Sharing still works. */}
  saveChartToHistory(input,summary);
}
