import assert from 'node:assert/strict';
import { test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { generateTuViChart } from './tuviEngine';
import { calculateBaseCompatibility, couplePalace, generateCoupleReport, getCrossTransformations, getCoupleYearRhythm, scoreCoupleAspects, type CoupleAspect } from './tuvi-couple';
import { normalizeCoupleInput, parseCoupleQuery, sampleCouple, serializeCoupleQuery } from './tuvi-couple-input';
import { compareBranches, compareElements, comparePalaceBranches, compareStems, coupleScoreLabel, yearlyFortuneLabel } from './tuvi-couple-rules';
import { natalStars } from './tuvi-interpreter';
import { buildCoupleNarrative, coupleBehavior, crossBehavior } from './tuvi-couple-narrative';
import { MAJOR_BEHAVIORS, MONEY_GUIDANCE, MINOR_BEHAVIORS, FAMILY_BEHAVIORS, WORK_BEHAVIORS, TRANSFORMATION_BEHAVIORS, influenceFor, type BehaviorContext } from './tuvi-couple-voices';
import { getFortuneDetails } from './tuvi-fortune';
import CoupleReading from '../components/couple/CoupleReading';
import CoupleSummary from '../components/couple/CoupleSummary';
import CoupleComparison from '../components/couple/CoupleComparison';

const input = sampleCouple(2026);
const report = generateCoupleReport(input);
const scoreSnapshot = (value: typeof report) => ({ base: value.baseCompatibilityScore, year: value.yearlyFortuneScore, aspects: value.aspects.map(aspect => aspect.score) });

test('Cặp mẫu 1995 Tý sớm và 2007 Thìn: Tứ Hóa Ất → Đinh và Đinh → Ất đúng sao và cung nhận', () => {
  assert.equal(report.chartA.thienBan.soulBranch, 'Thân');
  assert.equal(report.chartB.thienBan.yearlyCanChi, 'Đinh Hợi');
  assert.deepEqual(report.crossTransformations.map(item => [item.from, item.mutagen, item.star, item.palaceName, item.earthlyBranch]), [
    ['A', 'Lộc', 'Thiên Cơ', 'Tài Bạch', 'Mão'],
    ['A', 'Quyền', 'Thiên Lương', 'Phu Thê', 'Tỵ'],
    ['A', 'Khoa', 'Tử Vi', 'Tử Tức', 'Thìn'],
    ['A', 'Kỵ', 'Thái Âm', 'Thiên Di', 'Sửu'],
    ['B', 'Lộc', 'Thái Âm', 'Phu Thê', 'Ngọ'],
    ['B', 'Quyền', 'Thiên Đồng', 'Phu Thê', 'Ngọ'],
    ['B', 'Khoa', 'Thiên Cơ', 'Phúc Đức', 'Tuất'],
    ['B', 'Kỵ', 'Cự Môn', 'Mệnh', 'Thân'],
  ]);
  assert.ok(report.crossTransformations.every(item => item.contribution.startsWith(item.sourceName) && item.contribution.includes(item.targetName) && item.tension.startsWith(item.sourceName) && item.evidence.includes(item.star)));
});

test('Bảng Tứ Hóa đủ 10 Can khớp chính engine cá nhân, gồm Xương/Khúc/Tả/Hữu', () => {
  for (let year = 1984; year < 1994; year++) {
    const source = generateTuViChart({ ...input.personA, year, viewYear: 2026 });
    const crossed = getCrossTransformations(source, report.chartB, 'A');
    assert.equal(crossed.length, 4);
    const natal = source.palaces.flatMap(natalStars);
    for (const item of crossed) {
      assert.equal(natal.find(star => star.mutagen === item.mutagen)?.name, item.star, `${source.thienBan.yearlyCanChi}: Hóa ${item.mutagen}`);
      assert.ok(natalStars(report.chartB.palaces[item.palaceIndex]).some(star => star.name === item.star));
    }
  }
  const beforeTet = generateTuViChart({ ...input.personA, year: 2008, month: 1, day: 1, viewYear: 2026 });
  assert.equal(getCrossTransformations(beforeTet, report.chartA, 'B')[0].stem, 'Đinh');
});

test('Điểm tổng lấy trực tiếp từ sáu thanh /100, làm tròn sau khi cộng và không chặn khoảng cũ', () => {
  assert.deepEqual(report.aspects.map(item => item.id), ['foundation', 'affection', 'communication', 'finance', 'home', 'children']);
  assert.deepEqual(report.aspects.map(item => item.score), [87, 85, 58, 76, 67, 89]);
  assert.deepEqual(report.crossTransformations.map(x => x.supportPoints), [12, 10, 2, 0, 12, 10, 11, 0]);
  assert.deepEqual(report.crossTransformations.map(x => x.pressurePercent), [0, 0, 0, 2, 0, 0, 0, 40]);
  assert.deepEqual(report.aspects.map(item => item.weight), [15, 25, 25, 15, 12, 8]);
  assert.equal(report.weightedScore, 75.36);
  assert.equal(report.baseCompatibilityScore, 75);
  assert.equal(report.label, 'Khá hòa hợp');
  for (const score of [0, 35, 98, 100]) {
    assert.equal(scoreCoupleAspects(report.aspects.map(item => ({ ...item, score }))).total.score, score);
  }
  assert.deepEqual([0, 49, 50, 64, 65, 79, 80, 100].map(coupleScoreLabel), [
    'Nhiều thử thách', 'Nhiều thử thách', 'Bù trừ & Cần thấu hiểu', 'Bù trừ & Cần thấu hiểu',
    'Khá hòa hợp', 'Khá hòa hợp', 'Rất hòa hợp', 'Rất hòa hợp',
  ]);
  assert.deepEqual(generateCoupleReport(input), report);
  const renamed = generateCoupleReport({ ...input, personA: { ...input.personA, fullName: 'A & B ❤️' }, personB: { ...input.personB, fullName: 'Tên khác' } });
  assert.deepEqual(scoreSnapshot(renamed), scoreSnapshot(report), 'Không dùng tên để ngẫu nhiên hóa điểm');
  const swapped = generateCoupleReport({ ...input, personA: input.personB, personB: input.personA });
  assert.deepEqual(scoreSnapshot(swapped), scoreSnapshot(report));
  assert.deepEqual(swapped.crossTransformations.slice(0, 4).map(item => [item.star, item.palaceName]), report.crossTransformations.slice(4).map(item => [item.star, item.palaceName]));
});

test('Hóa Kỵ ở Thiên Di chỉ gây sức ép nhẹ, ngoại trừ khi Thân cư Thiên Di', () => {
  const target = structuredClone(report.chartB);
  const effect = () => getCrossTransformations(report.chartA, target, 'A')[3];
  assert.equal(effect().palaceName, 'Thiên Di');
  assert.equal(effect().pressurePercent, 2);
  target.bodyPalaceIndex = effect().palaceIndex;
  assert.equal(effect().pressurePercent, 20);
  const changed = calculateBaseCompatibility(report.chartA, target);
  assert.ok(changed.byId.communication.score < report.aspects[2].score);
});

test('Ba cặp thuận và hai cặp xung phân hóa ở cả hai đầu thang, đối xứng khi đảo vai', () => {
  const cases = [
    [[1994, 7, 6, 10], [1999, 7, 17, 1]],
    [[1992, 7, 27, 11], [1996, 7, 5, 10]],
    [[1992, 7, 27, 11], [1997, 8, 1, 11]],
    [[1980, 12, 19, 0], [1998, 3, 17, 8]],
    [[1991, 5, 26, 6], [1997, 12, 3, 10]],
  ];
  for (const [i, pair] of cases.entries()) {
    const [a, b] = pair.map(([year, month, day, timeIndex], side) =>
      generateTuViChart({ ...(side ? input.personB : input.personA), year, month, day, timeIndex, viewYear: 2026 }));
    const result = calculateBaseCompatibility(a, b);
    assert.deepEqual(result.aspects, calculateBaseCompatibility(b, a).aspects);
    const total = result.baseCompatibilityScore;
    if (i < 3) {
      assert.ok(total >= 78 && total <= 89);
      for (const axis of [result.byId.foundation, result.byId.affection]) assert.ok(axis.score >= 82 && axis.score <= 94);
    } else {
      const [x, y] = [a.thienBan, b.thienBan];
      assert.equal(compareElements(x.napAmElement, y.napAmElement).label, 'Tương khắc');
      assert.ok(compareBranches(x.yearlyCanChi.split(' ')[1], y.yearlyCanChi.split(' ')[1]).tags.includes('Lục xung'));
      const pressure = result.crossTransformations.filter(t => t.mutagen === 'Kỵ');
      assert.equal(pressure.length, 2);
      assert.ok(pressure.every(t => ['Mệnh', 'Phu Thê'].includes(t.palaceName) && t.pressurePercent === 40));
      assert.ok(total >= 42 && total <= 55);
    }
  }
});

test('2026 và 2027 giữ nguyên sáu chỉ số, bản mệnh, tóm tắt và mọi chương ngoài chương 06', () => {
  const next = generateCoupleReport({ ...input, year: 2027 });
  assert.deepEqual(next.aspects, report.aspects);
  assert.equal(next.baseCompatibilityScore, report.baseCompatibilityScore);
  assert.equal(next.weightedScore, report.weightedScore);
  assert.equal(next.label, report.label);
  assert.deepEqual(next.layers, report.layers);
  assert.deepEqual(next.crossTransformations, report.crossTransformations);
  assert.equal(next.summary, report.summary);
  const fixed = (r: typeof report) => r.chapters.filter(c => c.id !== 'year');
  assert.deepEqual(fixed(next), fixed(report));
  const annual = report.chapters[5], upcoming = next.chapters[5];
  assert.ok(annual.id === 'year' && upcoming.id === 'year');
  assert.notDeepEqual(upcoming.compatible, annual.compatible);
  assert.notDeepEqual(upcoming.frictions, annual.frictions);
  assert.deepEqual([report.yearlyFortuneScore, next.yearlyFortuneScore], [61, 46]);
  assert.deepEqual([59, 60, 74, 75].map(yearlyFortuneLabel), [
    'Cần kiên nhẫn giữ hòa khí', 'Ổn định', 'Ổn định', 'Thuận lợi tiến xa',
  ]);
  for (const r of [report, next]) {
    assert.equal(r.yearlyFortuneScore, Math.round((r.yearRhythms[0].score + r.yearRhythms[1].score) / 2));
    assert.ok(r.yearRhythms.every(person => person.signals.every(signal => signal.star.startsWith('L.'))));
  }
});

test('Thay sức mạnh cung Phúc Đức chỉ làm đổi Gia đạo, sao hỷ tại Tử Tức chỉ làm đổi Con cái', () => {
  const changed = (chart: typeof report.chartA) => calculateBaseCompatibility(chart, report.chartB).aspects
    .filter((aspect, i) => aspect.score !== report.aspects[i].score).map(aspect => aspect.id);
  const family = structuredClone(report.chartA);
  const roots = couplePalace(family, 'Phúc Đức');
  // A has no majors at Tài Bạch. Even that opposite palace must not re-use Phúc Đức.
  assert.equal(couplePalace(family, 'Tài Bạch').majorStars.length, 0);
  for (const star of roots.majorStars) star.brightnessShort = 'H';
  roots.tuanTrietBadges = ['Tuần', 'Triệt'];
  assert.deepEqual(changed(family), ['home']);
  const parent = structuredClone(report.chartA);
  const children = couplePalace(parent, 'Tử Tức');
  const joy = parent.palaces.flatMap(natalStars).find(star => star.name === 'Hồng Loan')!;
  children.leftStars.push({ ...joy, isYearly: true });
  assert.deepEqual(changed(parent), []);
  children.leftStars.push({ ...joy });
  assert.deepEqual(changed(parent), ['children']);
  const position = structuredClone(report.chartA);
  couplePalace(position, 'Phúc Đức').earthlyBranch = 'Dậu';
  assert.deepEqual(changed(position), ['foundation'], 'Nền tảng chỉ xét vị trí Phúc Đức');
});

test('Điểm năm phản ánh riêng cả Lưu Niên và Tiểu Hạn, không dùng điểm Đại vận', () => {
  const before = getCoupleYearRhythm(report.chartA);
  for (const flag of ['isYearlyPalace', 'isAgePalace', 'isCurrentDecadal'] as const) {
    const chart = structuredClone(report.chartA);
    chart.palaces.forEach(p => { p[flag] = p.name === 'Huynh Đệ'; });
    const after = getCoupleYearRhythm(chart);
    if (flag === 'isCurrentDecadal') assert.equal(after.score, before.score);
    else assert.notEqual(after.score, before.score);
    assert.deepEqual(calculateBaseCompatibility(chart, report.chartB).aspects, report.aspects);
  }
});

test('Can hợp/xung, Chi hợp/xung/hại/hình và vị trí cung dùng đúng vòng 12 chi', () => {
  assert.equal(compareStems('Giáp', 'Kỷ').label, 'Thiên Can hợp');
  assert.equal(compareStems('Ất', 'Tân').label, 'Thiên Can xung');
  assert.deepEqual(compareBranches('Dần', 'Hợi').tags, ['Lục hợp (Nhị hợp)']);
  assert.deepEqual(compareBranches('Hợi', 'Dần'), compareBranches('Dần', 'Hợi'));
  assert.ok(compareBranches('Tý', 'Mùi').tags.includes('Tương hại'));
  assert.ok(compareBranches('Dần', 'Thân').tags.includes('Tương hình'));
  assert.ok(compareBranches('Mão', 'Dậu').tags.includes('Lục xung'));
  assert.equal(comparePalaceBranches('Tỵ', 'Dậu').label, 'Tam hợp');
  assert.equal(comparePalaceBranches('Tý', 'Sửu').label, 'Nhị hợp');
  assert.equal(comparePalaceBranches('Mùi', 'Sửu').label, 'Xung chiếu');
  assert.equal(report.overlays.length, 5);
  assert.ok(report.overlays.some(item => item.label === 'Thân A ↔ Thân B'));
});

const chapterText = (value: typeof report) => value.chapters.flatMap(chapter => chapter.id === 'advice' ? chapter.rules.map(rule => rule.text) : [chapter.opening, ...chapter.compatible.map(point => point.text), ...chapter.frictions.map(point => point.text), chapter.reconciliation]);
const normalizeSentence = (sentence: string, names: string[]) => names.reduce((text, name) => text.replaceAll(name, ''), sentence).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

function assertFreshProse(value: typeof report) {
  const names = [value.chartA.thienBan.fullName, value.chartB.thienBan.fullName];
  const seen = new Map<string, string>();
  for (const text of chapterText(value)) {
    assert.ok(text.length > 40);
    assert.ok(names.some(name => text.includes(name)), `Thiếu tên riêng: ${text}`);
    assert.doesNotMatch(text, /theo lối đọc biểu tượng|chỉ tính nửa mức khớp|nhóm khí chất|tạo nhịp đệm|khí chất tương đồng|năng lượng hội chiếu|trong bộ quy tắc này|undefined|NaN|tuyệt mệnh|khắc chết|chắc chắn chia tay|bạn (?:cần|nên|hãy|có|thường|dễ)/iu);
    for (const sentence of text.split(/(?<=[.!?])\s+/u)) {
      const normalized = normalizeSentence(sentence, names);
      if (normalized.length < 16) continue;
      assert.ok(!seen.has(normalized), `Lặp câu dù bỏ tên riêng: ${sentence}\nCâu trước: ${seen.get(normalized)}`);
      seen.set(normalized, sentence);
    }
  }
}

test('Minh Khôi – Ngọc Anh 2026: sáu chương đủ bốn phần và ba nguyên tắc, tên riêng và không lặp câu kể cả khi bỏ tên', () => {
  assert.equal(report.chapters.length, 7);
  assert.equal(new Set(report.chapters.map(item => item.id)).size, 7);
  for (const chapter of report.chapters) {
    if (chapter.id === 'advice') continue;
    assert.ok(chapter.compatible.length >= 2 && chapter.compatible.length <= 3);
    assert.ok(chapter.frictions.length >= 2 && chapter.frictions.length <= 3);
    assert.ok(chapter.opening.split(/(?<=[.!?])\s+/u).length >= 2);
    assert.ok(chapter.opening.split(/(?<=[.!?])\s+/u).length <= 3);
    assert.ok(chapter.reconciliation.split(/(?<=[.!?])\s+/u).length <= 2);
    assert.equal(new Set([...chapter.compatible, ...chapter.frictions].map(point => point.id)).size, chapter.compatible.length + chapter.frictions.length);
  }
  assertFreshProse(report);
  assert.ok(report.chapters[1].id === 'personality');
  assert.ok(report.chapters[6].id === 'advice');
  assert.match(report.chapters[1].compatible.map(point=>point.evidence.join(' ')).join(' '), /Vô Chính Diệu/);
  assert.equal(report.chapters[6].rules.length, 3);
  report.chapters[6].rules.forEach((rule, i) => assert.ok(rule.title.startsWith(`${i+1}.`)));
});

test('Từ điển 14 chính tinh: vai A/B khác câu ở Mệnh, Phu Thê, Tài Bạch, Điền Trạch, Tử Tức', () => {
  assert.equal(Object.keys(MAJOR_BEHAVIORS).length, 14);
  const contexts = { self:'Mệnh',partner:'Phu Thê',money:'Tài Bạch',home:'Điền Trạch',children:'Tử Nữ' } as const;
  for (const [name, entries] of Object.entries(MAJOR_BEHAVIORS)) {
    const original = report.chartA.palaces.flatMap(palace => palace.majorStars).find(star => star.name === name)!;
    assert.ok(original, name);
    for (const context of Object.keys(contexts) as BehaviorContext[]) {
      for (const tone of ['good', 'friction'] as const) assert.notEqual(entries[context][tone][0], entries[context][tone][1], `${name}/${context}/${tone}`);
      const first = structuredClone(report.chartA), second = structuredClone(report.chartA);
      first.thienBan.fullName = 'Cùng tên'; second.thienBan.fullName = 'Cùng tên';
      first.palaces.find(palace => palace.name === contexts[context])!.majorStars = [original];
      second.palaces.find(palace => palace.name === contexts[context])!.majorStars = [original];
      const left = coupleBehavior(first, 'A', context, 'Cùng tên'), right = coupleBehavior(second, 'B', context, 'Cùng tên');
      assert.notEqual(normalizeSentence(left.good, ['Cùng tên']), normalizeSentence(right.good, ['Cùng tên']));
      assert.notEqual(normalizeSentence(left.friction, ['Cùng tên']), normalizeSentence(right.friction, ['Cùng tên']));
    }
  }
  for (const entry of Object.values(WORK_BEHAVIORS)) {
    assert.notEqual(entry.good[0], entry.good[1]);
    assert.notEqual(entry.friction[0], entry.friction[1]);
  }
});

test('Hai người cùng ngày giờ sinh, cùng sao và cùng tên vẫn không sao chép câu theo vai', () => {
  const sameStars = generateCoupleReport({ ...input, personB: { ...input.personA, fullName: input.personB.fullName } });
  assertFreshProse(sameStars);
  const sameNames = generateCoupleReport({ ...input, personB: { ...input.personA } });
  assertFreshProse(sameNames);
});

test('Nhịp năm dùng đủ dữ liệu tháng thực, tháng thuận và tháng cần chậm lại không trùng nhau', () => {
  const annual = report.chapters.find(chapter => chapter.id === 'year')!;
  assert.ok(annual.id === 'year');
  const good = annual.compatible.flatMap(point => point.months ?? []);
  const careful = annual.frictions.flatMap(point => point.months ?? []);
  assert.equal(good.length, 2); assert.equal(careful.length, 2);
  assert.ok(good.every(month => !careful.includes(month)));
  const sourceA = getFortuneDetails(report.chartA).months, sourceB = getFortuneDetails(report.chartB).months;
  for (const point of [...annual.compatible, ...annual.frictions].filter(item => item.months)) {
    for (const month of point.months!) {
      const a = sourceA.find(item => item.month === month)!, b = sourceB.find(item => item.month === month)!;
      const evidence = point.evidence.find(text => text.includes(`Tháng ${month} âm:`))!;
      assert.ok(evidence.includes(`Minh Khôi ${a.score}/100`));
      assert.ok(evidence.includes(`Ngọc Anh ${b.score}/100`));
    }
  }
  const next = generateCoupleReport({...input, year:2027});
  assert.notDeepEqual(next.chapters[5], annual);
  const other = generateCoupleReport({ ...input, personA: { ...input.personA, timeIndex: 6, year: 1990 }, personB: { ...input.personB, timeIndex: 0, year: 1998 } });
  assert.notDeepEqual(other.chapters[1], report.chapters[1]);
});

test('URL giữ Unicode/ký tự đặc biệt, hai loại lịch, tháng nhuận, giờ Tý muộn và năm chung', () => {
  const lunarInput = { ...input, personA: { ...input.personA, fullName: 'Khôi & An + ❤️ / #?', calendarType: 'lunar' as const, year: 2025, month: 6, day: 10, isLeapMonth: true, timeIndex: 12 } };
  const parsed = parseCoupleQuery(`?${serializeCoupleQuery(lunarInput)}`);
  assert.deepEqual(parsed, { status: 'valid', input: lunarInput });
  const restored = generateCoupleReport(parsed.status === 'valid' ? parsed.input : input);
  assert.deepEqual(restored.chartA.birthInput, { ...lunarInput.personA, viewYear: 2026 });
  assert.deepEqual(parseCoupleQuery('?utm_source=zalo'), { status: 'empty' });
  const clean = normalizeCoupleInput({ ...input, personA: { ...input.personA, fullName: '  ' } });
  assert.equal(clean.personA.fullName, 'Người A');
});

test('Ngày không tồn tại, tháng nhuận sai, năm trước sinh và link thiếu/trùng tham số báo lỗi', () => {
  assert.throws(() => generateCoupleReport({ ...input, personA: { ...input.personA, month: 2, day: 31 } }), /Người A.*không tồn tại/);
  assert.throws(() => generateCoupleReport({ ...input, personB: { ...input.personB, calendarType: 'lunar', year: 2025, month: 5, day: 10, isLeapMonth: true } }), /Người B.*không tồn tại/);
  assert.throws(() => generateCoupleReport({ ...input, year: 2000 }), /trước năm sinh/);
  const params = new URLSearchParams(serializeCoupleQuery(input));
  params.delete('h1');
  assert.equal(parseCoupleQuery(params.toString()).status, 'invalid');
  assert.equal(parseCoupleQuery(`${serializeCoupleQuery(input)}&y=2027`).status, 'invalid');
  assert.equal(parseCoupleQuery(serializeCoupleQuery(input).replace('h1=0', 'h1=13')).status, 'invalid');
  assert.equal(parseCoupleQuery('?n1=A').status, 'invalid');
});

test('UI mặc định đủ 6 cặp cung, 6 chỉ số, 7 chương và 8 Tứ Hóa chéo; không có khung hội thoại', () => {
  const summary = renderToStaticMarkup(<CoupleSummary report={report} onShare={() => {}} onExport={async () => {}} exporting={false} />);
  const comparison = renderToStaticMarkup(<CoupleComparison report={report} theme="light" onThemeChange={() => {}} onNotice={() => {}} />);
  const reading = renderToStaticMarkup(<CoupleReading report={report} />);
  assert.equal((summary.match(/data-couple-aspect=/g) ?? []).length, 6);
  assert.equal((comparison.match(/data-couple-palace=/g) ?? []).length, 6);
  assert.equal((comparison.match(/role="tab"/g) ?? []).length, 3);
  assert.equal((reading.match(/data-couple-chapter=/g) ?? []).length, 7);
  assert.equal((reading.match(/data-cross-mutagen=/g) ?? []).length, 8);
  assert.equal((reading.match(/data-chapter-block=\"compatible\"/g) ?? []).length, 6);
  assert.equal((reading.match(/data-chapter-block=\"frictions\"/g) ?? []).length, 6);
  assert.equal((reading.match(/data-chapter-opening/g) ?? []).length, 6);
  assert.equal((reading.match(/data-chapter-reconciliation/g) ?? []).length, 6);
  assert.doesNotMatch(summary + comparison + reading, /data-ai|GEMINI|paywall|VIP|api\/interpret/i);
});

test('Sáu thanh và tiêu đề 01–06 dùng cùng điểm, thang đo và nhãn, kể cả khi đổi năm hoặc đổi cặp', () => {
  const mapping = [['total', 'foundation'], ['affection'], ['communication'], ['finance'], ['home', 'children'], ['year']];
  for (const result of [report, generateCoupleReport({ ...input, year: 2027 }),
    generateCoupleReport({ ...input, personB: { ...input.personB, year: 1998, timeIndex: 0 } })]) {
    const summary = renderToStaticMarkup(<CoupleSummary report={result} onShare={() => {}} onExport={async () => {}} exporting={false} />);
    const reading = renderToStaticMarkup(<CoupleReading report={result} />);
    assert.doesNotMatch(summary + reading, /\/\s*10\b|trên 10\b|48–95/u);
    assert.equal((summary.match(/aria-valuemax="100"/g) ?? []).length, 6);
    assert.ok(summary.includes(`Tương hợp bản mệnh: ${result.baseCompatibilityScore} trên 100`));
    assert.ok(summary.includes(`Nhịp vận năm ${result.input.year}: `));
    assert.ok(summary.includes(`>${result.yearlyFortuneScore}/100</strong>`));
    assert.ok(summary.includes(result.yearlyFortuneLabel));
    assert.ok(!summary.includes('data-couple-aspect="year"'));
    assert.equal(result.aspects.reduce((sum, x) => sum + x.weight, 0), 100);
    assert.equal(result.baseCompatibilityScore, Math.round(result.aspects.reduce((sum, x) => sum + x.score * x.weight, 0) / 100));
    for (const aspect of result.aspects) {
      const bar = summary.split(`data-couple-aspect="${aspect.id}"`)[1].split('data-couple-aspect=')[0];
      assert.ok(Number.isInteger(aspect.score) && aspect.score >= 0 && aspect.score <= 100);
      assert.ok(bar.includes(`aria-valuenow="${aspect.score}"`) && bar.includes(`width:${aspect.score}%`));
      assert.ok(bar.replace(/<[^>]*>/g, '').includes(`${aspect.score}/100`));
      assert.ok(bar.includes(coupleScoreLabel(aspect.score).replace('&', '&amp;')));
    }
    for (const [i, ids] of mapping.entries()) {
      const chapter = result.chapters[i];
      assert.ok(chapter.id !== 'advice');
      assert.deepEqual(chapter.scores.map(item => item.id), ids);
      const header = reading.split(`data-couple-chapter="${chapter.id}"`)[1].split('</header>')[0];
      for (const id of ids) {
        const aspect = result.aspects.find(item => item.id === id);
        const score = id === 'total' ? result.baseCompatibilityScore : id === 'year' ? result.yearlyFortuneScore : aspect!.score;
        const titles: Record<string, string> = { total: 'Tương hợp bản mệnh', foundation: 'Nền tảng', home: 'Gia đạo',
          children: 'Con cái', year: `Nhịp vận năm ${result.input.year}` };
        const title = titles[id] ?? aspect!.label;
        const level = id === 'year' ? yearlyFortuneLabel(score) : coupleScoreLabel(score);
        const badge = header.split(`data-chapter-score="${id}"`)[1].split('</div>')[0];
        assert.ok(badge.includes(`${title.replace('&', '&amp;')}: ${score}/100`));
        assert.ok(badge.includes(level.replace('&', '&amp;')));
      }
    }
    assertFreshProse(result);
  }
});

const scripted = /đặt vé|bữa mừng|hóa đơn|khoản (?:vay|đến hạn)|vay (?:nợ|mượn)|cho (?:vay|mượn tiền)|cuộc gọi|dự án|khóa học|chia việc nhà|tách (?:ba|3) quỹ|chỗ gửi trẻ|ngày kỷ niệm|tăng ca|[“”?"]/iu;

test('Bảy chương và toàn bộ từ điển dùng xu hướng, không dựng sự kiện hoặc lời thoại', () => {
  assert.deepEqual(Object.keys(MONEY_GUIDANCE).sort(), Object.keys(MAJOR_BEHAVIORS).sort());
  function checkWords(value: unknown) {
    if (typeof value === 'string') assert.doesNotMatch(value, scripted);
    else if (value && typeof value === 'object') Object.values(value).forEach(checkWords);
  }
  checkWords([MAJOR_BEHAVIORS, MONEY_GUIDANCE, MINOR_BEHAVIORS, FAMILY_BEHAVIORS, TRANSFORMATION_BEHAVIORS, WORK_BEHAVIORS]);
  for (const value of [report, generateCoupleReport({ ...input, year: 2027 }),
    generateCoupleReport({ ...input, personB: input.personA })]) {
    assert.doesNotMatch([value.summary, ...chapterText(value)].join(' '), scripted);
  }
});

test('Đủ bốn Hóa ở 12 cung theo hai chiều, có người tác động và người nhận, kể cả khi trùng cung', () => {
  const groups = new Set();
  for (const palace of report.chartB.palaces) {
    const group = influenceFor(palace.name);
    groups.add(group);
    for (const kind of ['Lộc', 'Quyền', 'Khoa', 'Kỵ'] as const) {
      const field = kind === 'Quyền' || kind === 'Kỵ' ? 'tension' : 'contribution';
      const left = crossBehavior(report.chartA, report.chartB, 'A', kind, palace)[field];
      const right = crossBehavior(report.chartB, report.chartA, 'B', kind, report.chartA.palaces.find(p => p.name === palace.name)!)[field];
      assert.match(left, /^Minh Khôi .*Ngọc Anh/);
      assert.match(right, /^Ngọc Anh .*Minh Khôi/);
      assert.notEqual(normalizeSentence(left, ['Minh Khôi','Ngọc Anh']), normalizeSentence(right, ['Minh Khôi','Ngọc Anh']));
      assert.doesNotMatch(left + right, scripted);
    }
  }
  assert.equal(groups.size, Object.keys(TRANSFORMATION_BEHAVIORS).length);
  assert.equal(influenceFor('Tử Nữ'), influenceFor('Tử Tức'));
});

test('Gợi ý dung hòa theo đúng hai cung nhận Kỵ, giữ tháng âm từ dữ liệu thực', () => {
  const chapter = report.chapters[2];
  assert.ok(chapter.id === 'cross');
  assert.match(chapter.compatible[0].text, /Minh Khôi[\s\S]*Ngọc Anh[\s\S]*tiền[\s\S]*Ngọc Anh[\s\S]*Minh Khôi[\s\S]*dịu dàng/);
  assert.match(chapter.compatible[1].text, /tự lập[\s\S]*gia đình/);
  assert.match(chapter.frictions[0].text, /định hướng[\s\S]*cam kết/);
  assert.match(chapter.frictions[1].text, /quan hệ riêng[\s\S]*đánh giá/);
  for (const t of report.crossTransformations.filter(x => x.mutagen === 'Kỵ')) {
    assert.ok(chapter.reconciliation.includes(influenceFor(t.palaceName).advice));
  }
  const finance = report.chapters[3], family = report.chapters[4];
  assert.ok(finance.id === 'finance' && family.id === 'family');
  assert.ok(finance.reconciliation.includes(MONEY_GUIDANCE['Thiên Cơ']));
  assert.match(family.reconciliation, /thói quen riêng.*giữ ổn định/);
  const annual = report.chapters[5];
  assert.ok(annual.id === 'year');
  assert.match(annual.frictions[0].text, /Tháng 2 âm.*Minh Khôi.*tháng 8 âm.*gia đình/);
  assert.match(annual.reconciliation, /tháng 4 âm.*tháng 9 âm/);
});

test('Giữ nguyên hai lá số, đổi mức điểm làm nổi bật thử thách dưới 60 hoặc lợi thế từ 75', () => {
  const openings = (score: number) => {
    const pick = (id: CoupleAspect['id']): CoupleAspect => ({ ...report.aspects.find(item => item.id === id)!, score, level: coupleScoreLabel(score) });
    const { chapters } = buildCoupleNarrative({ ...report, scores: {
      foundation: pick('foundation'), total: { id: 'total', label: 'Tương hợp bản mệnh', score, level: coupleScoreLabel(score) },
      affection: pick('affection'), communication: pick('communication'), finance: pick('finance'),
      home: pick('home'), children: pick('children'), year: { id: 'year', label: 'Nhịp vận năm 2026', score, level: yearlyFortuneLabel(score) },
    } });
    return chapters.flatMap(c => c.id === 'advice' ? [] : [c.opening]);
  };
  const difficult = openings(59), middle = openings(60), upper = openings(74), strong = openings(75);
  assert.deepEqual(middle, upper);
  const pressures = [/Trở ngại/, /Lúc giận/, /hiểu lầm/, /bất đồng/, /Điểm khó.*khác nhau/, /căng thẳng/];
  const advantages = [/Lợi thế/, /Điểm mạnh/, /đặc biệt hợp/, /Lợi thế/, /thế mạnh.*lợi thế/, /Điểm thuận/];
  for (let i = 0; i < 6; i++) {
    assert.notEqual(difficult[i], middle[i]);
    assert.notEqual(strong[i], upper[i]);
    assert.match(difficult[i], pressures[i]);
    assert.match(strong[i], advantages[i]);
  }
});
