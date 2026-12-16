import type { BirthInput } from '../src/lib/tuviTypes';
import type { CoupleInput } from '../src/lib/tuvi-couple-input';
import type { BatTuInput } from '../src/lib/bat-tu-types';

// Calendar regression cases only. Never import fixtures from a page or a production module.
export const SAMPLE_PRESETS: { input: BirthInput }[] = [
  {
    input: {
      fullName: 'Hồ sơ A',
      gender: 'male',
      calendarType: 'solar',
      year: 1995,
      month: 8,
      day: 15,
      isLeapMonth: false,
      timeIndex: 2,
      viewYear: 2026,
    },
  },
  {
    input: {
      fullName: 'Hồ sơ B',
      gender: 'female',
      calendarType: 'lunar',
      year: 1998,
      month: 5,
      day: 20,
      isLeapMonth: false,
      timeIndex: 12,
      viewYear: 2026,
    },
  },
  {
    input: {
      fullName: 'Hồ sơ C',
      gender: 'male',
      calendarType: 'lunar',
      year: 2025,
      month: 6,
      day: 10,
      isLeapMonth: true,
      timeIndex: 6,
      viewYear: 2026,
    },
  },
];

export const BAT_TU_SAMPLE: BatTuInput = {
  fullName: 'Hồ sơ D',
  gender: 'female',
  calendarType: 'solar',
  year: 2007,
  month: 11,
  day: 16,
  isLeapMonth: false,
  timeIndex: 4,
  viewYear: 2026,
  exactTime: { hour: 8, minute: 45 },
};

export function sampleCouple(year: number): CoupleInput {
  return {
    year,
    personA: {
      fullName: 'An Bình',
      gender: 'male',
      calendarType: 'solar',
      year: 1995,
      month: 8,
      day: 15,
      isLeapMonth: false,
      timeIndex: 0,
    },
    personB: {
      fullName: 'Lam Chi',
      gender: 'female',
      calendarType: 'solar',
      year: 2007,
      month: 11,
      day: 16,
      isLeapMonth: false,
      timeIndex: 4,
    },
  };
}
