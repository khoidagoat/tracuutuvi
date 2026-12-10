import assert from 'node:assert/strict';
import { test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { astro } from 'iztro';
import { generateTuViChart, getElementRelation, SAMPLE_PRESETS } from './tuviEngine';
import { BRANCHES, STEMS, PALACE_GRID, getVoidBranches, getMinorFortune, getDecadalDirection, wrap12 } from './tuviRules';
import { mapIztroStar } from './tuvi-mapper';
import type { BirthInput } from './tuviTypes';
import { computeLifeAspects } from './tuviInterpreter';
import PalaceCard from '../components/PalaceCard';
import TuViGrid from '../components/TuViGrid';
import ThienBanCenter from '../components/ThienBanCenter';

const input: BirthInput = { ...SAMPLE_PRESETS[0].input, timeIndex: 0 };
const sample = generateTuViChart(input);
const allStars = (palace: typeof sample.palaces[number]) => [...palace.majorStars, ...palace.leftStars, ...palace.rightStars];

test('15/08/1995, nam, Tý sớm, năm 2026 — Mệnh, Thân, Tuần, Triệt và Đại Vận', () => {
  assert.deepEqual([sample.thienBan.lunarYear, sample.thienBan.lunarMonth, sample.thienBan.lunarDay], [1995, 7, 20]);
  assert.equal(sample.thienBan.soulBranch, 'Thân');
  assert.equal(sample.thienBan.bodyBranch, 'Thân');
  assert.equal(sample.thienBan.bodyPalaceName, 'Mệnh');
  assert.equal(sample.palaces[sample.bodyPalaceIndex].isBodyPalace, true);
  assert.deepEqual(sample.palaces.filter(p => p.tuanTrietBadges.includes('Tuần')).map(p => p.earthlyBranch), ['Thân', 'Dậu']);
  assert.deepEqual(sample.palaces.filter(p => p.tuanTrietBadges.includes('Triệt')).map(p => p.earthlyBranch), ['Ngọ', 'Mùi']);
  assert.equal(sample.thienBan.decadalDirection, -1);
  assert.deepEqual([...sample.palaces].sort((a, b) => a.decadalStart - b.decadalStart).slice(0, 3).map(p => [p.earthlyBranch, p.decadalStart]), [['Thân', 2], ['Mùi', 12], ['Ngọ', 22]]);
  assert.equal(sample.thienBan.nominalAge, 32);
  assert.equal(sample.palaces.find(p => p.isAgePalace)?.earthlyBranch, 'Thân');
  assert.equal(sample.thienBan.currentDecadalPalace, 'Tử Nữ');
  for (const palace of sample.palaces) {
    assert.ok(allStars(palace).length >= 8, `${palace.earthlyBranch} thiếu sao`);
    assert.equal(new Set(allStars(palace).map(s => s.name)).size, allStars(palace).length);
    assert.ok(!allStars(palace).some(s => s.name === palace.changsheng12));
    assert.equal(palace.ages.includes(32), palace.isAgePalace);
  }
});

test('Tứ Trụ và tương quan đủ năm trường hợp Ngũ Hành', () => {
  assert.deepEqual(sample.thienBan.fourPillars, { year: 'Ất Hợi', month: 'Giáp Thân', day: 'Mậu Dần', hour: 'Nhâm Tý' });
  assert.match(getElementRelation('Hỏa', 'Thủy'), /^Cục Khắc Mệnh/);
  assert.match(getElementRelation('Thủy', 'Hỏa'), /^Mệnh Khắc Cục/);
  assert.match(getElementRelation('Mộc', 'Hỏa'), /^Mệnh Sinh Cục/);
  assert.match(getElementRelation('Hỏa', 'Mộc'), /^Cục Sinh Mệnh/);
  assert.match(getElementRelation('Kim', 'Kim'), /Tỷ Hòa/);
});

test('60 Can Chi — Tuần là hai chi còn lại của tuần Giáp, Triệt đúng bảng Can', () => {
  for (let year = 0; year < 60; year++) {
    const result = getVoidBranches(STEMS[year % 10], BRANCHES[year % 12]);
    const occupied = new Set(Array.from({ length: 10 }, (_, day) => BRANCHES[(Math.floor(year / 10) * 10 + day) % 12]));
    assert.deepEqual(new Set(result.tuan), new Set(BRANCHES.filter(b => !occupied.has(b))));
    assert.deepEqual(result.triet, [['Thân', 'Dậu'], ['Ngọ', 'Mùi'], ['Thìn', 'Tỵ'], ['Dần', 'Mão'], ['Tý', 'Sửu']][year % 5]);
  }
  assert.throws(() => getVoidBranches('Giáp', 'Sửu'));
});

test('Đại Vận đủ bốn tổ hợp âm dương và giới tính', () => {
  for (const stem of STEMS) {
    for (const gender of ['male', 'female'] as const) {
      const expected = (STEMS.indexOf(stem) % 2 === 0) === (gender === 'male') ? 1 : -1;
      assert.equal(getDecadalDirection(stem, gender), expected);
    }
  }
  for (const gender of ['male', 'female'] as const) {
    const chart = generateTuViChart({ ...input, gender });
    const ordered = [...chart.palaces].sort((a, b) => a.decadalStart - b.decadalStart);
    ordered.forEach((p, i) => assert.equal(p.index, wrap12(chart.soulPalaceIndex + chart.thienBan.decadalDirection * i)));
  }
});

test('Tiểu Hạn khởi theo tam hợp, nam thuận nữ nghịch, Nguyệt Hạn đủ 12 tháng', () => {
  for (let birth = 0; birth < 12; birth++) {
    for (const gender of ['male', 'female'] as const) {
      const age1 = getMinorFortune(BRANCHES[birth], gender, 1, 1, 0);
      assert.equal(wrap12(age1.palaceIndex + 2), [10, 7, 4, 1][birth % 4]);
      const age2 = getMinorFortune(BRANCHES[birth], gender, 2, 1, 0);
      assert.equal(age2.palaceIndex, wrap12(age1.palaceIndex + (gender === 'male' ? 1 : -1)));
    }
  }
  assert.deepEqual(sample.palaces.map(p => p.monthlyFortune), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.equal(sample.palaces[6].minorFortuneBranch, 'Ngọ');
  assert.equal(getMinorFortune('Hợi', 'male', 32, 7, 2).monthAtPalace(2), 1);
});

test('Map đúng tên chuẩn, alias và không lẫn các sao trong vòng sao', () => {
  for (const name of ['Tiểu Hao', 'Tử Phù', 'Thiên Đức', 'Phúc Đức', 'Bệnh Phù', 'Trực Phù']) {
    assert.equal(mapIztroStar(name, 'Tý').tenVN, name);
  }
  assert.equal(mapIztroStar('Đài Phụ', 'Ngọ').tenVN, 'Thai Phụ');
  assert.equal(mapIztroStar('Phụng Các', 'Hợi').tenVN, 'Phượng Các');
  assert.equal(mapIztroStar('Tả Phù', 'Tuất').tenVN, 'Tả Phù');
  assert.equal(mapIztroStar('Thiên Diêu', 'Mùi').tenVN, 'Thiên Riêu');
  assert.equal(mapIztroStar('Thiên La', 'Thìn').isHung, true);
  assert.equal(mapIztroStar('Tuần Trung', 'Thân').isTuanTriet, true);
});

test('Giữ các mảng sao iztro, ba vòng phụ và bổ sung sao Việt trên cả ba mẫu', () => {
  for (const preset of SAMPLE_PRESETS) {
    const result = generateTuViChart(preset.input);
    const date = `${preset.input.year}-${preset.input.month}-${preset.input.day}`;
    const raw = preset.input.calendarType === 'solar'
      ? astro.bySolar(date, preset.input.timeIndex, preset.input.gender, true, 'vi-VN')
      : astro.byLunar(date, preset.input.timeIndex, preset.input.gender, preset.input.isLeapMonth, true, 'vi-VN');
    raw.palaces.forEach(p => {
      const palace = result.palaces[p.index];
      const names = new Set(allStars(palace).map(s => s.name));
      for (const star of [...p.majorStars, ...p.minorStars, ...p.adjectiveStars]) {
        const mapped = mapIztroStar(star.name, p.earthlyBranch);
        if (mapped.isTuanTriet || star.name === 'Thiên Không') continue;
        assert.ok(names.has(mapped.tenVN), `${p.earthlyBranch}: thiếu ${mapped.tenVN}`);
      }
      for (const name of [p.boshi12, palace.suiqian12, p.jiangqian12]) {
        assert.ok(names.has(mapIztroStar(name, p.earthlyBranch).tenVN));
      }
    });
    const names = new Set(result.palaces.flatMap(p => allStars(p).filter(s => !s.isYearly).map(s => s.name)));
    for (const name of ['Quốc Ấn', 'Đường Phù', 'Thiên La', 'Địa Võng', 'Thiên Y', 'Thiên Giải', 'Địa Giải', 'Đào Hoa']) assert.ok(names.has(name), name);
  }
});

test('Đổi năm xem cập nhật sao lưu, Tiểu Hạn và Nguyệt Hạn, giữ sao bản mệnh', () => {
  const next = generateTuViChart({ ...input, viewYear: 2027 });
  const natal = (c: typeof sample) => c.palaces.map(p => allStars(p).filter(s => !s.isYearly).map(s => s.name));
  assert.deepEqual(natal(next), natal(sample));
  assert.deepEqual(computeLifeAspects(next), computeLifeAspects(sample));
  assert.notDeepEqual(next.palaces.map(p => p.monthlyFortune), sample.palaces.map(p => p.monthlyFortune));
  assert.notEqual(next.palaces.find(p => p.isAgePalace)?.index, sample.palaces.find(p => p.isAgePalace)?.index);
  for (const c of [sample, next]) {
    assert.equal(c.palaces.filter(p => allStars(p).some(s => s.name === 'L. Thái Tuế')).length, 1);
    for (const p of c.palaces) for (const s of allStars(p).filter(s => s.isYearly)) assert.match(s.name, /^L\. /);
  }
});

test('Dương/âm lịch tương đương, năm sinh trước Tết và tháng nhuận', () => {
  const lunar = generateTuViChart({ ...input, calendarType: 'lunar', day: 20, month: 7 });
  assert.deepEqual(lunar.palaces, sample.palaces);
  const beforeTet = generateTuViChart({ ...input, year: 1996, month: 1, day: 10 });
  assert.equal(beforeTet.thienBan.yearlyCanChi, 'Ất Hợi');
  assert.equal(beforeTet.thienBan.nominalAge, 32);
  const leap = generateTuViChart(SAMPLE_PRESETS[2].input);
  assert.equal(leap.thienBan.isLeapMonth, true);
  const lateTy = generateTuViChart({ ...input, day: 14, timeIndex: 12 });
  assert.deepEqual(lateTy.thienBan.fourPillars, sample.thienBan.fourPillars);
  assert.deepEqual(lateTy.palaces, sample.palaces);
});

test('Lưới đúng 12 chi, header/footer đầy đủ và không cắt danh sách phụ tinh', () => {
  assert.deepEqual(PALACE_GRID.filter(c => c.row === 0).map(c => sample.palaces[c.index].earthlyBranch), ['Tỵ', 'Ngọ', 'Mùi', 'Thân']);
  assert.deepEqual(PALACE_GRID.filter(c => c.row === 3).map(c => sample.palaces[c.index].earthlyBranch), ['Dần', 'Sửu', 'Tý', 'Hợi']);
  assert.deepEqual([...PALACE_GRID.filter(c => c.col === 0)].sort((a, b) => a.row - b.row).map(c => sample.palaces[c.index].earthlyBranch), ['Tỵ', 'Thìn', 'Mão', 'Dần']);
  assert.deepEqual([...PALACE_GRID.filter(c => c.col === 3)].sort((a, b) => a.row - b.row).map(c => sample.palaces[c.index].earthlyBranch), ['Thân', 'Dậu', 'Tuất', 'Hợi']);
  assert.equal(new Set(PALACE_GRID.map(c => `${c.col}-${c.row}`)).size, 12);
  const palace = sample.palaces[6];
  const html = renderToStaticMarkup(<PalaceCard palace={palace} relationRole="target" isPinned onSelect={() => {}} onHover={() => {}} />);
  for (const star of allStars(palace)) assert.ok(html.includes(star.name), star.name);
  assert.ok(html.includes('&lt;THÂN&gt;'));
  assert.ok(html.includes('Th.7'));
  const center = renderToStaticMarkup(<ThienBanCenter thienBan={sample.thienBan} />);
  for (const pillar of Object.values(sample.thienBan.fourPillars)) assert.ok(center.includes(pillar));
});

test('Tuần/Triệt chung ranh giới và SVG có đúng ba đường nối', () => {
  const combined = generateTuViChart({ ...input, year: 1994 });
  const html = renderToStaticMarkup(<TuViGrid chart={combined} selectedPalaceIndex={combined.soulPalaceIndex} onSelectPalace={() => {}} onExportPng={async () => {}} onExportPdf={async () => {}} />);
  assert.match(html, /TUẦN - TRIỆT/);
  const svg = html.match(/<svg viewBox="100 100 200 200"[\s\S]*?<\/svg>/)?.[0] ?? '';
  assert.equal((svg.match(/<line /g) ?? []).length, 3);
});
