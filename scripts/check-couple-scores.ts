// Run with npx tsx scripts/check-couple-scores.ts. Keep chart selection independent of scores.
import assert from 'node:assert/strict';
import { calculateBaseCompatibility } from '../src/lib/tuvi-couple';
import { generateTuViChart } from '../src/lib/tuviEngine';
import { BRANCHES } from '../src/lib/tuviRules';

type Birth = [year: number, month: number, day: number, timeIndex: number];
type Pair = [Birth, Birth];

let seed = 2026;
function random(limit: number) {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return Math.floor(limit * seed / 4294967296);
}

function shuffled(size: number) {
  const values = Array.from({ length: 100 }, (_, i) => i % size);
  for (let i = values.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

function births(): Birth[] {
  const years = shuffled(40), hours = shuffled(12);
  return years.map((y, i) => [1968 + y, 1 + random(12), 1 + random(28), hours[i]]);
}

function chart([year, month, day, timeIndex]: Birth, gender: 'male' | 'female', viewYear: number) {
  return generateTuViChart({ year, month, day, timeIndex, gender, viewYear,
    calendarType: 'solar', isLeapMonth: false, fullName: gender === 'male' ? 'Nam' : 'Nữ' });
}

function assess([a, b]: Pair, viewYear: number) {
  return calculateBaseCompatibility(chart(a, 'male', viewYear), chart(b, 'female', viewYear));
}

function describe([y, m, d, h]: Birth) {
  return `${y}-${m}-${d} ${BRANCHES[h]}`;
}

const men = births(), women = births();
const pairs: Pair[] = [
  [[1994, 7, 6, 10], [1999, 7, 17, 1]],
  [[1992, 7, 27, 11], [1996, 7, 5, 10]],
  [[1992, 7, 27, 11], [1997, 8, 1, 11]],
  // First two disjoint matches in the birth pools with Lục xung, opposing
  // Nạp Âm and both Kỵ on Mệnh or Phu Thê, selected before recalibration.
  [[1980, 12, 19, 0], [1998, 3, 17, 8]],
  [[1991, 5, 26, 6], [1997, 12, 3, 10]],
];
men.forEach((man, i) => pairs.push([man, women[i]]));

const rows = pairs.map((pair, i) => {
  const base = assess(pair, 2026), next = assess(pair, 2027);
  const id = i < 3 ? `M${i + 1}` : i < 5 ? `X${i - 2}` : `R${i - 4}`;
  assert.deepEqual(base.aspects, next.aspects, id);
  assert.equal(base.baseCompatibilityScore, next.baseCompatibilityScore, id);
  assert.deepEqual(base.aspects.map(a => a.weight), [15, 25, 25, 15, 12, 8]);
  assert.equal(base.baseCompatibilityScore, Math.round(base.aspects.reduce((n, a) => n + a.score * a.weight, 0) / 100));
  return { id, nam: describe(pair[0]), nu: describe(pair[1]),
    ...Object.fromEntries(base.aspects.map(a => [a.id, a.score])), total: base.baseCompatibilityScore };
});
console.table(rows);
const scores = rows.slice(5).map(row => row.total).sort((a, b) => a - b);
console.table({ min: scores[0], median: (scores[49] + scores[50]) / 2, p90: scores[89], max: scores[99],
  from55to76: scores.filter(n => n >= 55 && n <= 76).length, atLeast80: scores.filter(n => n >= 80).length });
