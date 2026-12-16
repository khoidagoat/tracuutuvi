import type { BirthInput } from './tuviTypes';
import type { BatTuInput } from './bat-tu-types';
import type { CouplePerson } from './tuvi-couple-input';

// Empty strings belong to form controls only. In particular, 0 is a valid birth hour.
type EmptyFields = 'gender' | 'year' | 'month' | 'day' | 'timeIndex';
export type PersonDraft = Omit<CouplePerson, EmptyFields> & {
  [K in EmptyFields]: CouplePerson[K] | '';
};
export type BirthDraft = PersonDraft & { viewYear: number };
export type CoupleDraft = { personA: PersonDraft; personB: PersonDraft; year: number };
export type BatTuDraft = BirthDraft & { exactTime?: BatTuInput['exactTime'] | null };

export function blankPerson(): PersonDraft {
  return {
    fullName: '',
    gender: '',
    calendarType: 'solar',
    isLeapMonth: false,
    year: '',
    month: '',
    day: '',
    timeIndex: '',
  };
}
export function blankBirth(viewYear: number): BirthDraft {
  return { ...blankPerson(), viewYear };
}
export function numericField(value: string) {
  return value === '' ? '' : Number(value);
}
export function hasDate(p: PersonDraft): p is PersonDraft & Pick<BirthInput, 'day' | 'month' | 'year'> {
  return p.day !== '' && p.month !== '' && p.year !== '' && p.year >= 1901 && p.year <= 2099;
}
export function hasBirth(p: PersonDraft): p is CouplePerson {
  return hasDate(p) && p.gender !== '' && p.timeIndex !== '';
}
