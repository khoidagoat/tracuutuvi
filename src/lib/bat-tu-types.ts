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
export interface ElementBalance {
  percentages: Record<Element, number>; raw: Record<Element, number>;
  support: number; strength: 'Thân Vượng' | 'Thân Nhược' | 'Trung Hòa';
  useful: Element; favorable: Element[]; unfavorable: Element[];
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
