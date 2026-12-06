import type { BirthInput, CalendarType, GenderCode } from './tuviTypes';

export interface SavedChartItem {
  id: string;
  savedAt: string;
  input: BirthInput;
  summaryLabel: string;
}

const STORAGE_KEY = 'huyen_co_tu_vi_history_v1';
const MAX_SAVED_CHARTS = 10;

export function buildBirthKey(input: BirthInput): string {
  return [
    input.fullName.trim().toLowerCase(),
    input.gender,
    input.calendarType,
    input.year,
    input.month,
    input.day,
    input.isLeapMonth ? 1 : 0,
    input.timeIndex,
    input.viewYear,
  ].join('|');
}

export function serializeInputToQuery(input: BirthInput): string {
  const params = new URLSearchParams();
  params.set('name', input.fullName.trim() || 'Đương số ẩn danh');
  params.set(
    'dob',
    `${input.year}-${String(input.month).padStart(2, '0')}-${String(input.day).padStart(2, '0')}`
  );
  params.set('calendar', input.calendarType);
  params.set('hour', String(input.timeIndex));
  params.set('gender', input.gender);
  params.set('year', String(input.viewYear));
  if (input.calendarType === 'lunar' && input.isLeapMonth) {
    params.set('leap', '1');
  }
  return params.toString();
}

export function parseInputFromSearch(search: string): BirthInput | null {
  const params = new URLSearchParams(search);
  const dob = params.get('dob');
  if (!dob) return null;

  const match = dob.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1901 || year > 2099 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const calRaw = params.get('calendar');
  const calendarType: CalendarType = calRaw === 'lunar' ? 'lunar' : 'solar';

  const genderRaw = params.get('gender');
  const gender: GenderCode = genderRaw === 'female' ? 'female' : 'male';

  const hourNum = Number(params.get('hour'));
  const timeIndex = Number.isInteger(hourNum) && hourNum >= 0 && hourNum <= 12 ? hourNum : 2;

  const viewYearNum = Number(params.get('year'));
  const viewYear =
    Number.isInteger(viewYearNum) && viewYearNum >= 1920 && viewYearNum <= 2099
      ? viewYearNum
      : 2026;

  const isLeapMonth = calendarType === 'lunar' && params.get('leap') === '1';
  const fullName = params.get('name')?.trim() || 'Đương số ẩn danh';

  return {
    fullName,
    gender,
    calendarType,
    year,
    month,
    day,
    isLeapMonth,
    timeIndex,
    viewYear,
  };
}

export function loadSavedCharts(): SavedChartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedChartItem[]).slice(0, MAX_SAVED_CHARTS) : [];
  } catch {
    return [];
  }
}

export function saveChartToHistory(input: BirthInput, summaryLabel: string): SavedChartItem[] {
  if (typeof window === 'undefined') return [];
  const current = loadSavedCharts();
  const id = buildBirthKey(input);
  const nextItem: SavedChartItem = {
    id,
    savedAt: new Date().toISOString(),
    input: { ...input },
    summaryLabel,
  };
  const nextList = [nextItem, ...current.filter((item) => item.id !== id)].slice(0, MAX_SAVED_CHARTS);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
  } catch {
    // Ignore storage quota errors
  }
  return nextList;
}

export function deleteSavedChart(id: string): SavedChartItem[] {
  if (typeof window === 'undefined') return [];
  const nextList = loadSavedCharts().filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
  } catch {
    // Ignore storage errors
  }
  return nextList;
}
