import type { BirthInput } from './tuviTypes';
import type { ReadingBasis } from './reading-basis-types';

export type Element = 'Mộc' | 'Hỏa' | 'Thổ' | 'Kim' | 'Thủy';
export type BatTuInput = BirthInput & { exactTime?: { hour: number; minute: number } };
export interface SolarTerm { name: string; longitude: number; at: number; branch: number | null }
export interface HiddenStem { stem: number; share: number; role: string; god: string }
export interface Pillar {
  index: number; stem: number; branch: number; name: string; god: string;
  element: Element; hidden: HiddenStem[]; stage: string; napAm: string;
  voidDay: boolean; voidYear: boolean;
}
export interface Relation { kind: string; positions: number[]; names: string[]; effect: string }
export interface LuckCycle { index: number; pillar: Pillar; startAge: number; endAge: number; startAt: number; endAt: number; startYear: number }
export interface Combination extends Relation {
  target: Element;
  active: boolean;
  reason: string;
}
export interface ElementRoles {
  useful: Element;
  favorable: Element[];
  unfavorable: Element[];
}
export interface UsefulSelection {
  method: 'Hóa khí' | 'Tòng cách' | 'Điều hậu' | 'Phù ức';
  reason: string;
  ordinary: ElementRoles;
  adjusted: Record<Element,number>;
  adjustedSupport: number;
  combinations: Combination[];
  climate: {
    target: 'Hỏa' | 'Thủy';
    need: 'urgent' | 'secondary' | 'balanced';
    observation: string;
    reason: string;
  };
  following: {
    pattern: 'Tòng Nhi' | 'Tòng Tài' | 'Tòng Quan Sát' | 'Tòng Vượng' | 'Tòng Cường' | null;
    reason: string;
  };
}
export interface ElementBalance extends ElementRoles {
  selection: UsefulSelection;
  percentages: Record<Element, number>; raw: Record<Element, number>;
  support: number; strength: 'Thân Vượng' | 'Thân Nhược' | 'Trung Hòa';
  season: Element; roots: number; exposedSupport: number; gods: Record<string, number>;
}
export interface BatTuChart {
  input: BatTuInput; birthAt: number; solarDate: string; lunarDate: string; timeText: string;
  pillars: [Pillar, Pillar, Pillar, Pillar]; dayMaster: number; terms: SolarTerm[];
  previousTerm: SolarTerm; nextTerm: SolarTerm; balance: ElementBalance; relations: Relation[];
  voidDay: number[]; voidYear: number[]; direction: 1 | -1; startAge: number;
  luckBoundary: SolarTerm; cycles: LuckCycle[];
}
export interface Transit {
  pillar: Pillar; label: string; startAt: number; endAt: number;
  favorable: boolean; pressure: boolean; relations: Relation[]; text: string;
}
export interface BatTuSection { id: string; title: string; paragraphs: string[]; strengths: string[]; cautions: string[]; readingBasis:ReadingBasis }
export interface BatTuReport { sections: BatTuSection[]; selectedCycle: LuckCycle | null; annual: Transit; months: Transit[] }
