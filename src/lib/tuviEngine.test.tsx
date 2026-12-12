import assert from 'node:assert/strict';
import { test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { astro } from 'iztro';
import { generateTuViChart, getElementRelation, SAMPLE_PRESETS } from './tuviEngine';
import { BRANCHES, STEMS, PALACE_GRID, getVoidBranches, getMinorFortune, getDecadalDirection, getVietnameseSoulMaster, getLuuHaIndex, getDauQuanIndex, getVoidBadgeAnchor, calculateBoneWeight, wrap12 } from './tuviRules';
import { natalStarPositions, effectiveLunarMonth, BAC_SI, THAI_TUE } from './tuvi-natal-rules';
import { isVietnameseStar, mapIztroStar } from './tuvi-mapper';
import type { BirthInput } from './tuviTypes';
import { computeLifeAspects, getMutagenBadgeStyle } from './tuviInterpreter';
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
    assert.ok(allStars(palace).some(star => star.name === palace.boshi12));
    assert.ok(allStars(palace).some(star => star.name === palace.suiqian12));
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

test('Giữ sao iztro dùng trong Tử Vi Việt Nam, hai vòng phụ và bổ sung sao Việt trên cả ba mẫu', () => {
  for (const preset of SAMPLE_PRESETS) {
    const result = generateTuViChart(preset.input);
    const date = `${preset.input.year}-${preset.input.month}-${preset.input.day}`;
    const raw = preset.input.calendarType === 'solar'
      ? astro.bySolar(date, preset.input.timeIndex, preset.input.gender, true, 'vi-VN')
      : astro.byLunar(date, preset.input.timeIndex, preset.input.gender, preset.input.isLeapMonth, true, 'vi-VN');
    const t=result.thienBan;
    const [can,chi]=t.yearlyCanChi.split(' ');
    const replaced=natalStarPositions(can,chi,preset.input.gender,effectiveLunarMonth(t.lunarMonth,t.lunarDay,t.isLeapMonth),t.lunarDay,preset.input.timeIndex);
    raw.palaces.forEach(p => {
      const palace = result.palaces[p.index];
      const names = new Set(allStars(palace).map(s => s.name));
      for (const star of [...p.majorStars, ...p.minorStars, ...p.adjectiveStars]) {
        const mapped = mapIztroStar(star.name, p.earthlyBranch);
        if (mapped.tenVN in replaced || BAC_SI.includes(mapped.tenVN) || THAI_TUE.includes(mapped.tenVN) || mapped.isTuanTriet || star.name === 'Thiên Không' || !isVietnameseStar(star.name)) continue;
        assert.ok(names.has(mapped.tenVN), `${p.earthlyBranch}: thiếu ${mapped.tenVN}`);
      }
      for (const name of [p.boshi12, palace.suiqian12]) {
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
  const html = renderToStaticMarkup(<TuViGrid theme="dark" onThemeChange={() => {}} chart={combined} selectedPalaceIndex={combined.soulPalaceIndex} onSelectPalace={() => {}} onExportPng={async () => {}} onExportPdf={async () => {}} />);
  assert.match(html, /TUẦN - TRIỆT/);
  const svg = html.match(/<svg viewBox="100 100 200 200"[\s\S]*?<\/svg>/)?.[0] ?? '';
  assert.equal((svg.match(/<line /g) ?? []).length, 3);
});


const femaleInput: BirthInput = {
  fullName: 'Nữ 16/11/2007', gender: 'female', calendarType: 'solar',
  year: 2007, month: 11, day: 16, isLeapMonth: false, timeIndex: 4, viewYear: 2026,
};

test('Nữ 16/11/2007 giờ Thìn — Mệnh chủ, Đẩu Quân, Lưu Hà và 5 lượng 1 chỉ', () => {
  const chart = generateTuViChart(femaleInput);
  assert.deepEqual([chart.thienBan.lunarDay, chart.thienBan.lunarMonth, chart.thienBan.lunarYear], [7, 10, 2007]);
  assert.equal(chart.thienBan.soulBranch, 'Mùi');
  assert.equal(chart.thienBan.soulStar, 'Cự Môn');
  assert.equal(chart.palaces.find(p => p.rightStars.some(s => s.name === 'Đẩu Quân'))?.canChi, 'Bính Ngọ');
  assert.equal(chart.palaces.find(p => p.rightStars.some(s => s.name === 'Lưu Hà'))?.canChi, 'Mậu Thân');
  assert.deepEqual(chart.thienBan.boneWeight, {
    yearChi: 16, monthChi: 18, dayChi: 8, hourChi: 9, totalChi: 51, label: '5 lượng 1 chỉ',
  });
  const center = renderToStaticMarkup(<ThienBanCenter thienBan={chart.thienBan} />);
  assert.ok(center.includes('5 lượng 1 chỉ'));
  const lunar = generateTuViChart({ ...femaleInput, calendarType: 'lunar', month: 10, day: 7 });
  assert.deepEqual(lunar.palaces, chart.palaces);
  assert.deepEqual(lunar.thienBan.boneWeight, chart.thienBan.boneWeight);
});

test('Mệnh chủ Việt đủ 12 chi và Lưu Hà đủ 10 Can', () => {
  assert.deepEqual(BRANCHES.map(getVietnameseSoulMaster), [
    'Tham Lang', 'Cự Môn', 'Lộc Tồn', 'Văn Khúc', 'Liêm Trinh', 'Vũ Khúc',
    'Phá Quân', 'Cự Môn', 'Liêm Trinh', 'Văn Khúc', 'Lộc Tồn', 'Vũ Khúc',
  ]);
  assert.deepEqual(STEMS.map(stem => BRANCHES[wrap12(getLuuHaIndex(stem) + 2)]),
    ['Dậu', 'Tuất', 'Mùi', 'Thân', 'Tỵ', 'Ngọ', 'Thìn', 'Mão', 'Hợi', 'Dần']);
  assert.throws(() => getVietnameseSoulMaster('không hợp lệ'));
  assert.throws(() => getLuuHaIndex('không hợp lệ'));
  assert.equal(getDauQuanIndex('Hợi', 10, 4), 4);
  assert.equal(getDauQuanIndex('Tý', 1, 0), 10);
  assert.equal(getDauQuanIndex('Tý', 1, 12), 10);
  assert.equal(getDauQuanIndex('Dần', 12, 1), 2);
});

test('Bảng cân lượng 12 tháng theo quy ước người dùng, đủ chu kỳ 60 năm và 12 giờ', () => {
  const monthWeights = Array.from({ length: 12 }, (_, month) => calculateBoneWeight(2007, month + 1, 7, 4).monthChi);
  assert.deepEqual(monthWeights, [6, 7, 18, 9, 5, 16, 9, 15, 18, 18, 9, 5]);
  for (let year = 1984; year < 2044; year++) {
    assert.equal(calculateBoneWeight(year, 10, 7, 4).yearChi, calculateBoneWeight(year + 60, 10, 7, 4).yearChi);
  }
  assert.deepEqual(Array.from({ length: 12 }, (_, hour) => calculateBoneWeight(2007, 10, 7, hour).hourChi),
    [16, 6, 7, 10, 9, 16, 10, 8, 8, 9, 6, 6]);
  assert.equal(calculateBoneWeight(2007, 10, 7, 12).hourChi, 16);
  assert.throws(() => calculateBoneWeight(2007, 13, 7, 4));
  assert.throws(() => calculateBoneWeight(2007, 10, 31, 4));
  assert.throws(() => calculateBoneWeight(2007, 10, 7, 13));
});

test('Loại vòng Tướng Tinh cả gốc/lưu, giữ Hoa Cái và Kiếp Sát bản mệnh độc lập', () => {
  const banned = new Set([
    'Tướng Tinh', 'Phan Án', 'Tuế Dịch', 'Tức Thần', 'Tai Sát', 'Thiên Sát',
    'Chỉ Bối', 'Hàm Trì', 'Nguyệt Sát', 'Vong Thần', 'Thiên Vu', 'Âm Sát', 'Niên Giải',
  ]);
  for (const preset of [femaleInput, ...SAMPLE_PRESETS.map(p => p.input)]) {
    const chart = generateTuViChart(preset);
    const stars = chart.palaces.flatMap(allStars);
    for (const star of stars) assert.ok(!banned.has(star.name.replace(/^L\. /, '')), star.name);
    for (const name of ['Hoa Cái', 'Kiếp Sát', 'Đào Hoa', 'Giải Thần', 'Tướng Quân', 'Đẩu Quân', 'Lưu Hà']) {
      assert.equal(stars.filter(star => star.name === name).length, 1, name);
    }
    for (const palace of chart.palaces) {
      assert.equal(palace.jiangqian12, '');
      assert.ok(!palace.leftStars.some(star => star.name.endsWith('Thái Tuế')));
    }
    assert.equal(stars.filter(star => star.name === 'L. Hoa Cái' || star.name === 'L. Kiếp Sát').length, 0);
    assert.equal(chart.palaces.flatMap(p => p.rightStars).filter(star => star.name === 'Thái Tuế').length, 1);
    assert.equal(chart.palaces.flatMap(p => p.rightStars).filter(star => star.name === 'L. Thái Tuế').length, 1);
  }
  assert.equal(isVietnameseStar('Âm Sát'), false);
});

test('Badge dọc Ngọ–Mùi và Tý–Sửu neo sát Thiên Bàn, Tứ Hóa giữ nguyên một dòng', () => {
  assert.deepEqual(getVoidBadgeAnchor([4, 5]), { x: 50, y: 25 });
  assert.deepEqual(getVoidBadgeAnchor([10, 11]), { x: 50, y: 75 });
  assert.deepEqual(getVoidBadgeAnchor([6, 7]), { x: 87.5, y: 25 });
  assert.deepEqual(getVoidBadgeAnchor([0, 1]), { x: 12.5, y: 75 });
  const female = generateTuViChart(femaleInput);
  const html = renderToStaticMarkup(<TuViGrid theme="dark" onThemeChange={() => {}} chart={female} selectedPalaceIndex={female.soulPalaceIndex}
    onSelectPalace={() => {}} onExportPng={async () => {}} onExportPdf={async () => {}} />);
  assert.match(html, /left:50%;top:25%[^>]*>TUẦN/);
  for (const mutagen of ['Lộc', 'Quyền', 'Khoa', 'Kỵ']) {
    const style = getMutagenBadgeStyle(mutagen);
    assert.ok(style.includes('whitespace-nowrap'));
    assert.ok(style.includes('shrink-0'));
  }
});

test('Bính Ngọ 2026 — L. Hóa Khoa của Văn Xương hiện rõ tại cung Ngọ', () => {
  const chart = generateTuViChart(femaleInput);
  const ngo = chart.palaces.find(palace => palace.earthlyBranch === 'Ngọ')!;
  assert.ok(ngo.leftStars.some(star => star.name === 'Văn Xương'));
  const khoa = ngo.leftStars.find(star => star.name === 'L. Hóa Khoa');
  assert.equal(khoa?.mutagenSource, 'Văn Xương');
  assert.equal(khoa?.mutagen, 'Khoa');
  assert.equal(khoa?.isYearly, true);
  assert.equal(allStars(ngo).filter(star => star.name === 'L. Hóa Khoa').length, 1);
  const html = renderToStaticMarkup(<PalaceCard palace={ngo} relationRole={null} isPinned={false}
    onSelect={() => {}} onHover={() => {}} />);
  assert.match(html, /data-source-star="Văn Xương"[\s\S]*?L\. Hóa Khoa/);
  assert.ok(html.includes('Văn Xương'));
});

test('Tứ Hóa gốc và lưu đủ Văn Xương, Văn Khúc, Tả Phù, Hữu Bật', () => {
  const cases = [
    { birthYear: 2006, viewYear: 2026, source: 'Văn Xương', mutagen: 'Khoa' },
    { birthYear: 2008, viewYear: 2028, source: 'Hữu Bật', mutagen: 'Khoa' },
    { birthYear: 2009, viewYear: 2029, source: 'Văn Khúc', mutagen: 'Kỵ' },
    { birthYear: 2011, viewYear: 2031, source: 'Văn Khúc', mutagen: 'Khoa' },
    { birthYear: 2011, viewYear: 2031, source: 'Văn Xương', mutagen: 'Kỵ' },
    { birthYear: 2012, viewYear: 2032, source: 'Tả Phù', mutagen: 'Khoa' },
  ];
  for (const { birthYear, viewYear, source, mutagen } of cases) {
    const chart = generateTuViChart({ ...femaleInput, year: birthYear, viewYear });
    const palace = chart.palaces.find(p => [...p.leftStars, ...p.rightStars].some(star => star.name === source))!;
    const natal = allStars(palace).find(star => star.name === source)!;
    assert.equal(natal.mutagen, mutagen, `${birthYear}: ${source}`);
    const annual = allStars(palace).find(star => star.name === `L. Hóa ${mutagen}`);
    assert.equal(annual?.mutagenSource, source, `${viewYear}: ${source}`);
    const html = renderToStaticMarkup(<PalaceCard palace={palace} relationRole={null} isPinned={false}
      onSelect={() => {}} onHover={() => {}} />);
    assert.ok(html.includes(`Hóa ${mutagen}`));
    assert.ok(html.includes(`L. Hóa ${mutagen}`));
    assert.ok(html.includes(`data-source-star="${source}"`));
  }
});

test('Lai nhân cung khớp Can năm sinh, mỗi lá số có một cung được đánh dấu', () => {
  const female = generateTuViChart(femaleInput);
  assert.equal(female.thienBan.originalPalaceName, 'Mệnh');
  assert.equal(female.palaces.find(p => p.isOriginalPalace)?.canChi, 'Đinh Mùi');
  const html = renderToStaticMarkup(<ThienBanCenter thienBan={female.thienBan} />);
  assert.ok(html.includes('Lai nhân cung'));
  for (let year = 2000; year < 2010; year++) {
    const chart = generateTuViChart({ ...femaleInput, year });
    const original = chart.palaces.filter(palace => palace.isOriginalPalace);
    assert.equal(original.length, 1);
    assert.equal(original[0].heavenlyStem, chart.thienBan.yearlyCanChi.split(' ')[0]);
    assert.equal(original[0].name, chart.thienBan.originalPalaceName);
  }
});

test('Lưới xuất đủ thông tin và điều khiển nền sáng/tối', () => {
  const chart = generateTuViChart(femaleInput);
  for (const theme of ['dark', 'light'] as const) {
    const html = renderToStaticMarkup(<TuViGrid chart={chart} theme={theme} onThemeChange={() => {}}
      selectedPalaceIndex={chart.soulPalaceIndex} onSelectPalace={() => {}}
      onExportPng={async () => {}} onExportPdf={async () => {}} />);
    assert.ok(html.includes(`data-chart-theme="${theme}"`));
    assert.ok(html.includes('Nền Huyền Học (Tối)'));
    assert.ok(html.includes('Nền Giấy Cổ (Sáng)'));
    assert.ok(html.includes('Lai nhân cung'));
    assert.ok(html.includes('L. Hóa Khoa'));
    assert.ok(html.includes('data-chart-canvas'));
  }
});

test('Nữ 16/11/2007 giờ Thìn, năm 2026 — đủ Hoa Cái, Kiếp Sát, Lưu Khốc và Lưu Hư', () => {
  const chart = generateTuViChart(femaleInput);
  const expected = [
    { name: 'Hoa Cái', branch: 'Mùi', column: 'leftStars', element: 'Kim', polarity: 'cat', yearly: false },
    { name: 'Kiếp Sát', branch: 'Thân', column: 'rightStars', element: 'Hỏa', polarity: 'hung', yearly: false },
    { name: 'L. Thiên Khốc', branch: 'Tý', column: 'rightStars', element: 'Kim', polarity: 'hung', yearly: true },
    { name: 'L. Thiên Hư', branch: 'Tý', column: 'rightStars', element: 'Thủy', polarity: 'hung', yearly: true },
  ] as const;

  for (const { name, branch, column, element, polarity, yearly } of expected) {
    const palace = chart.palaces.find(p => p.earthlyBranch === branch)!;
    const star = palace[column].find(s => s.name === name);
    assert.ok(star, `${name} phải ở ${branch}, ${column}`);
    assert.equal(star.element, element, name);
    assert.equal(star.polarity, polarity, name);
    assert.equal(star.isYearly, yearly, name);
    assert.equal(chart.palaces.flatMap(allStars).filter(s => s.name === name).length, 1, `${name} bị trùng`);

    // Each star must reach the actual palace renderer, including when natal and
    // annual versions share a palace or when the library also supplies Hoa Cái.
    const html = renderToStaticMarkup(<PalaceCard palace={palace} relationRole={null}
      isPinned={false} onSelect={() => {}} onHover={() => {}} />);
    assert.ok(html.includes(name), `${name} phải xuất hiện trên lá số`);
  }

  const raw = astro.bySolar('2007-11-16', 4, 'female', true, 'vi-VN');
  assert.ok(raw.palaces.some(p => p.adjectiveStars.some(s => s.name === 'Hoa Cái')));
});

test('Hoa Cái và Kiếp Sát đúng tam hợp của cả 12 chi, mỗi sao an một lần', () => {
  const positions = [
    ['Tý', 'Thìn', 'Tỵ'], ['Sửu', 'Sửu', 'Dần'],
    ['Dần', 'Tuất', 'Hợi'], ['Mão', 'Mùi', 'Thân'],
    ['Thìn', 'Thìn', 'Tỵ'], ['Tỵ', 'Sửu', 'Dần'],
    ['Ngọ', 'Tuất', 'Hợi'], ['Mùi', 'Mùi', 'Thân'],
    ['Thân', 'Thìn', 'Tỵ'], ['Dậu', 'Sửu', 'Dần'],
    ['Tuất', 'Tuất', 'Hợi'], ['Hợi', 'Mùi', 'Thân'],
  ];

  positions.forEach(([birthBranch, hoaCaiBranch, kiepSatBranch], offset) => {
    const chart = generateTuViChart({ ...femaleInput, calendarType: 'lunar', year: 2008 + offset, month: 10, day: 7 });
    assert.equal(chart.thienBan.yearlyCanChi.split(' ')[1], birthBranch);
    for (const [name, column, branch] of [
      ['Hoa Cái', 'leftStars', hoaCaiBranch],
      ['Kiếp Sát', 'rightStars', kiepSatBranch],
    ] as const) {
      const placements = chart.palaces.filter(p => p[column].some(star => star.name === name));
      assert.deepEqual(placements.map(p => p.earthlyBranch), [branch], `${birthBranch}: ${name}`);
      assert.equal(chart.palaces.flatMap(allStars).filter(star => star.name === name).length, 1);
    }
  });
});

test('Lưu Thiên Khốc nghịch và Lưu Thiên Hư thuận từ Ngọ, đủ 12 chi năm xem', () => {
  const positions = [
    ['Tý', 'Ngọ', 'Ngọ'], ['Sửu', 'Tỵ', 'Mùi'],
    ['Dần', 'Thìn', 'Thân'], ['Mão', 'Mão', 'Dậu'],
    ['Thìn', 'Dần', 'Tuất'], ['Tỵ', 'Sửu', 'Hợi'],
    ['Ngọ', 'Tý', 'Tý'], ['Mùi', 'Hợi', 'Sửu'],
    ['Thân', 'Tuất', 'Dần'], ['Dậu', 'Dậu', 'Mão'],
    ['Tuất', 'Thân', 'Thìn'], ['Hợi', 'Mùi', 'Tỵ'],
  ];

  positions.forEach(([viewBranch, khocBranch, huBranch], offset) => {
    const chart = generateTuViChart({ ...femaleInput, viewYear: 2020 + offset });
    assert.equal(chart.thienBan.viewYearCanChi.split(' ')[1], viewBranch);
    for (const [name, branch] of [['L. Thiên Khốc', khocBranch], ['L. Thiên Hư', huBranch]]) {
      const placements = chart.palaces.filter(p => p.rightStars.some(star => star.name === name));
      assert.deepEqual(placements.map(p => p.earthlyBranch), [branch], `${viewBranch}: ${name}`);
      assert.equal(chart.palaces.flatMap(allStars).filter(star => star.name === name).length, 1);
      assert.ok(placements[0].rightStars.find(star => star.name === name)?.isYearly);
      assert.ok(placements[0].yearlyStars.includes(name.slice(3)));
    }
  });
});
