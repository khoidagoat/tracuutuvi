import { lunar2solar, solar2lunar } from 'lunar-lite';
import type { BirthInput, ChartTheme } from './tuviTypes';
import {parseInputFromSearch,serializeInputToQuery,loadSavedCharts} from './tuviShare';
export const CURRENT_BIRTH_KEY='huyen_co_tu_vi_current_birth_v1';
export const PERSONAL_THEME_KEY='huyen_co_tu_vi_personal_theme_v1';

export function normalizeCurrentBirth(value:unknown):BirthInput|null {
  if(!value||typeof value!=='object')return null;
  const b=value as BirthInput;
  if(typeof b.fullName!=='string'||!['male','female'].includes(b.gender)||!['solar','lunar'].includes(b.calendarType)||typeof b.isLeapMonth!=='boolean')return null;
  if(![b.year,b.month,b.day,b.timeIndex,b.viewYear].every(Number.isInteger)||b.year<1901||b.year>2099||b.month<1||b.month>12||b.day<1||b.day>31||b.timeIndex<0||b.timeIndex>12||b.viewYear<1920||b.viewYear>2099)return null;
  try {
    if(b.calendarType==='solar'){
      const d=new Date(Date.UTC(b.year,b.month-1,b.day));
      if(d.getUTCFullYear()!==b.year||d.getUTCMonth()+1!==b.month||d.getUTCDate()!==b.day||b.isLeapMonth)return null;
    }else{
      const d=lunar2solar(`${b.year}-${b.month}-${b.day}`,b.isLeapMonth);
      const check=solar2lunar(`${d.solarYear}-${d.solarMonth}-${d.solarDay}`);
      if(check.lunarYear!==b.year||check.lunarMonth!==b.month||check.lunarDay!==b.day||check.isLeap!==b.isLeapMonth)return null;
    }
    return {fullName:b.fullName,gender:b.gender,calendarType:b.calendarType,year:b.year,month:b.month,day:b.day,timeIndex:b.timeIndex,isLeapMonth:b.isLeapMonth,viewYear:b.viewYear};
  }catch{return null;}
}
export function loadCurrentBirth():BirthInput|null {
  if(typeof window==='undefined')return null;
  try{return normalizeCurrentBirth(JSON.parse(window.localStorage.getItem(CURRENT_BIRTH_KEY)||'null'))||normalizeCurrentBirth(loadSavedCharts()[0]?.input);}catch{return null;}
}
export function saveCurrentBirth(input:BirthInput){
  const clean=normalizeCurrentBirth(input);
  if(!clean||typeof window==='undefined')return;
  try{window.localStorage.setItem(CURRENT_BIRTH_KEY,JSON.stringify(clean));}catch{/* URLs retain input if storage is unavailable. */}
}
export function resolveCurrentBirth(search:string):BirthInput|null {
  // An explicit shared URL takes precedence over the last successfully generated chart.
  const query=normalizeCurrentBirth(parseInputFromSearch(search));
  return query||loadCurrentBirth();
}
export function personalChartHref(route:'/'|'/ban-doi/',input?:BirthInput){
  return input?`${route}?${serializeInputToQuery(input)}`:route;
}
export function loadPersonalTheme():ChartTheme {
  if(typeof window==='undefined')return 'dark';
  try{return window.localStorage.getItem(PERSONAL_THEME_KEY)==='light'?'light':'dark';}catch{return 'dark';}
}
export function savePersonalTheme(theme:ChartTheme){
  if(typeof window==='undefined')return;
  try{window.localStorage.setItem(PERSONAL_THEME_KEY,theme);}catch{/* The active view still changes. */}
}
