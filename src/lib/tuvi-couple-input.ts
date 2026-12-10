import { lunar2solar, solar2lunar } from 'lunar-lite';
import type { BirthInput } from './tuviTypes';

export type CouplePerson = Omit<BirthInput, 'viewYear'>;
export interface CoupleInput { personA: CouplePerson; personB: CouplePerson; year: number }

export function sampleCouple(year: number): CoupleInput {
  return {
    year,
    personA: { fullName: 'Minh Khôi', gender: 'male', calendarType: 'solar', year: 1995, month: 8, day: 15, isLeapMonth: false, timeIndex: 0 },
    personB: { fullName: 'Ngọc Anh', gender: 'female', calendarType: 'solar', year: 2007, month: 11, day: 16, isLeapMonth: false, timeIndex: 4 },
  };
}

export function validateCouplePerson(person: CouplePerson, label: string): CouplePerson {
  if (typeof person.fullName !== 'string' || person.fullName.trim().length > 80) throw new Error(`${label}: họ tên tối đa 80 ký tự.`);
  if (!['male', 'female'].includes(person.gender) || !['solar', 'lunar'].includes(person.calendarType)) throw new Error(`${label}: giới tính hoặc loại lịch không hợp lệ.`);
  if (!Number.isInteger(person.year) || person.year < 1901 || person.year > 2099 ||
      !Number.isInteger(person.month) || person.month < 1 || person.month > 12 ||
      !Number.isInteger(person.day) || person.day < 1 || person.day > 31 ||
      !Number.isInteger(person.timeIndex) || person.timeIndex < 0 || person.timeIndex > 12 ||
      typeof person.isLeapMonth !== 'boolean') throw new Error(`${label}: kiểm tra ngày sinh (1901–2099) và giờ sinh.`);
  const date = `${person.year}-${person.month}-${person.day}`;
  if (person.calendarType === 'solar') {
    const check = new Date(Date.UTC(person.year, person.month - 1, person.day));
    if (check.getUTCFullYear() !== person.year || check.getUTCMonth() + 1 !== person.month || check.getUTCDate() !== person.day || person.isLeapMonth) throw new Error(`${label}: ngày dương lịch không tồn tại.`);
  } else {
    let valid = false;
    try {
      const solar = lunar2solar(date, person.isLeapMonth);
      const lunar = solar2lunar(`${solar.solarYear}-${solar.solarMonth}-${solar.solarDay}`);
      valid = lunar.lunarYear === person.year && lunar.lunarMonth === person.month && lunar.lunarDay === person.day && lunar.isLeap === person.isLeapMonth;
    } catch { /* Invalid lunar dates are reported with the person label below. */ }
    if (!valid) throw new Error(`${label}: ngày âm lịch hoặc tháng nhuận không tồn tại.`);
  }
  return { ...person, fullName: person.fullName.trim() || label };
}

export function normalizeCoupleInput(input: CoupleInput): CoupleInput {
  if (!Number.isInteger(input.year) || input.year < 1920 || input.year > 2099) throw new Error('Năm xem vận hạn phải từ 1920 đến 2099.');
  return { year: input.year, personA: validateCouplePerson(input.personA, 'Người A'), personB: validateCouplePerson(input.personB, 'Người B') };
}

export function serializeCoupleQuery(input: CoupleInput): string {
  const clean = normalizeCoupleInput(input);
  const params = new URLSearchParams();
  [clean.personA, clean.personB].forEach((person, index) => {
    const n = index + 1;
    params.set(`n${n}`, person.fullName);
    params.set(`d${n}`, `${person.year}-${String(person.month).padStart(2, '0')}-${String(person.day).padStart(2, '0')}`);
    params.set(`c${n}`, person.calendarType);
    params.set(`h${n}`, String(person.timeIndex));
    params.set(`g${n}`, person.gender);
    if (person.isLeapMonth) params.set(`l${n}`, '1');
  });
  params.set('y', String(clean.year));
  return params.toString();
}

export type CoupleQueryResult = { status: 'empty' } | { status: 'valid'; input: CoupleInput } | { status: 'invalid'; error: string };

export function parseCoupleQuery(search: string): CoupleQueryResult {
  const params = new URLSearchParams(search);
  const keys = ['n1', 'd1', 'c1', 'h1', 'g1', 'l1', 'n2', 'd2', 'c2', 'h2', 'g2', 'l2', 'y'];
  if (!keys.some(key => params.has(key))) return { status: 'empty' };
  try {
    for (const key of keys) if (params.getAll(key).length > 1) throw new Error('Link chứa thông số trùng nhau. Hãy tạo lại link từ nút chia sẻ.');
    const read = (n: number): CouplePerson => {
      const date = params.get(`d${n}`)?.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
      const calendarType = params.get(`c${n}`), gender = params.get(`g${n}`), hour = params.get(`h${n}`);
      const leap = params.get(`l${n}`);
      if (!date || !params.has(`n${n}`) || !['solar', 'lunar'].includes(calendarType ?? '') || !['male', 'female'].includes(gender ?? '') || !/^\d{1,2}$/.test(hour ?? '') || (leap !== null && leap !== '1')) throw new Error(`Link chưa có đủ thông tin hợp lệ của người ${n === 1 ? 'A' : 'B'}.`);
      return { fullName: params.get(`n${n}`)!, year: Number(date[1]), month: Number(date[2]), day: Number(date[3]), calendarType: calendarType as CouplePerson['calendarType'], gender: gender as CouplePerson['gender'], timeIndex: Number(hour), isLeapMonth: leap === '1' };
    };
    if (!/^\d{4}$/.test(params.get('y') ?? '')) throw new Error('Link thiếu năm xem vận hạn hợp lệ.');
    return { status: 'valid', input: normalizeCoupleInput({ personA: read(1), personB: read(2), year: Number(params.get('y')) }) };
  } catch (error) {
    return { status: 'invalid', error: error instanceof Error ? error.message : 'Link cặp đôi không hợp lệ.' };
  }
}
