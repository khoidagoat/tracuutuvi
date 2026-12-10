import assert from 'node:assert/strict';
import { test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { generateTuViChart } from './tuviEngine';
import { generateCoupleReport, getCrossTransformations, getCoupleYearRhythm } from './tuvi-couple';
import { normalizeCoupleInput, parseCoupleQuery, sampleCouple, serializeCoupleQuery } from './tuvi-couple-input';
import { compareBranches, comparePalaceBranches, compareStems, coupleScoreLabel, normalizeCoupleScore } from './tuvi-couple-rules';
import { natalStars } from './tuvi-interpreter';
import { coupleBehavior } from './tuvi-couple-narrative';
import { MAJOR_BEHAVIORS, MINOR_BEHAVIORS, TRANSFORMATION_BEHAVIORS, type BehaviorContext } from './tuvi-couple-voices';
import { getFortuneDetails } from './tuvi-fortune';
import CoupleReading from '../components/couple/CoupleReading';
import CoupleSummary from '../components/couple/CoupleSummary';
import CoupleComparison from '../components/couple/CoupleComparison';

const input = sampleCouple(2026);
const report = generateCoupleReport(input);
const scoreSnapshot = (value: typeof report) => ({ total: value.totalScore, layers: value.layers.map(layer => layer.score), aspects: value.aspects.map(aspect => aspect.score) });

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

test('Điểm tất định, đúng 5 trọng số, đúng công thức 48–95 và 6 chỉ số /10', () => {
  assert.deepEqual(report.layers.map(layer => layer.weight), [20, 20, 25, 20, 15]);
  assert.equal(report.layers.reduce((sum, layer) => sum + layer.weight, 0), 100);
  assert.equal(report.totalScore, Math.max(48, Math.min(95, Math.round(report.layers.reduce((sum, layer) => sum + layer.score * layer.weight / 100, 0)))));
  assert.equal(normalizeCoupleScore(15), 48);
  assert.equal(normalizeCoupleScore(100), 95);
  assert.deepEqual([48, 57, 58, 69, 70, 81, 82, 95].map(coupleScoreLabel), ['Nhiều thử thách cần nỗ lực', 'Nhiều thử thách cần nỗ lực', 'Bù trừ & Cần thấu hiểu', 'Bù trừ & Cần thấu hiểu', 'Khá hòa hợp', 'Khá hòa hợp', 'Rất hòa hợp', 'Rất hòa hợp']);
  assert.ok(report.totalScore >= 48 && report.totalScore <= 95);
  assert.equal(report.aspects.length, 6);
  assert.ok(report.aspects.every(aspect => Number.isFinite(aspect.score) && aspect.score >= 0 && aspect.score <= 10));
  assert.deepEqual(generateCoupleReport(input), report);
  const renamed = generateCoupleReport({ ...input, personA: { ...input.personA, fullName: 'A & B ❤️' }, personB: { ...input.personB, fullName: 'Tên khác' } });
  assert.deepEqual(scoreSnapshot(renamed), scoreSnapshot(report), 'Không dùng tên để ngẫu nhiên hóa điểm');
  const swapped = generateCoupleReport({ ...input, personA: input.personB, personB: input.personA });
  assert.deepEqual(scoreSnapshot(swapped), scoreSnapshot(report));
  assert.deepEqual(swapped.crossTransformations.slice(0, 4).map(item => [item.star, item.palaceName]), report.crossTransformations.slice(4).map(item => [item.star, item.palaceName]));
});

test('Đổi năm chỉ đổi tầng vận năm; Tứ Hóa chéo và bốn tầng bản mệnh giữ nguyên', () => {
  const next = generateCoupleReport({ ...input, year: 2027 });
  assert.deepEqual(next.layers.slice(0, 4), report.layers.slice(0, 4));
  assert.deepEqual(next.crossTransformations, report.crossTransformations);
  assert.notDeepEqual(next.yearRhythms, report.yearRhythms);
  const before = getCoupleYearRhythm(report.chartA);
  assert.ok(before.signals.every(signal => signal.star.startsWith('L.')));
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

const chapterText = (value: typeof report) => value.chapters.flatMap(chapter => [chapter.opening, ...chapter.compatible.map(point => point.text), ...chapter.frictions.map(point => point.text), chapter.reconciliation]);
const normalizeSentence = (sentence: string, names: string[]) => names.reduce((text, name) => text.replaceAll(name, ''), sentence).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

function assertFreshProse(value: typeof report) {
  const names = [value.chartA.thienBan.fullName, value.chartB.thienBan.fullName];
  const seen = new Map<string, string>();
  for (const text of chapterText(value)) {
    assert.ok(text.length > 40);
    assert.ok(names.some(name => text.includes(name)), `Thiếu tên riêng: ${text}`);
    assert.doesNotMatch(text, /theo lối đọc biểu tượng|chỉ tính nửa mức khớp|nhóm khí chất|trong bộ quy tắc này|undefined|NaN|tuyệt mệnh|khắc chết|chắc chắn chia tay|bạn (?:cần|nên|hãy|có|thường|dễ)/iu);
    for (const sentence of text.split(/(?<=[.!?])\s+/u)) {
      const normalized = normalizeSentence(sentence, names);
      if (normalized.length < 16) continue;
      assert.ok(!seen.has(normalized), `Lặp câu dù bỏ tên riêng: ${sentence}\nCâu trước: ${seen.get(normalized)}`);
      seen.set(normalized, sentence);
    }
  }
}

test('Minh Khôi – Ngọc Anh 2026: bảy chương đủ bốn phần, tên riêng và không lặp câu kể cả khi bỏ tên', () => {
  assert.equal(report.totalScore, 65, 'Viết lại văn bản không đổi điểm đã kiểm chứng');
  assert.equal(report.chapters.length, 7);
  assert.equal(new Set(report.chapters.map(item => item.id)).size, 7);
  for (const chapter of report.chapters) {
    assert.ok(chapter.compatible.length >= 2 && chapter.compatible.length <= 3);
    assert.ok(chapter.frictions.length >= 2 && chapter.frictions.length <= 3);
    assert.ok(chapter.opening.split(/(?<=[.!?])\s+/u).length >= 2);
    assert.ok(chapter.opening.split(/(?<=[.!?])\s+/u).length <= 3);
    assert.ok(chapter.reconciliation.split(/(?<=[.!?])\s+/u).length <= 2);
    assert.equal(new Set([...chapter.compatible, ...chapter.frictions].map(point => point.id)).size, chapter.compatible.length + chapter.frictions.length);
  }
  assertFreshProse(report);
  assert.match(report.chapters[1].compatible.map(point=>point.evidence.join(' ')).join(' '), /Vô Chính Diệu/);
  assert.equal(report.chapters[6].compatible.length, 3);
  report.chapters[6].compatible.forEach((rule, i) => assert.ok(rule.title.startsWith(`${i+1}.`)));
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
  for (const entry of [...MINOR_BEHAVIORS, ...Object.values(TRANSFORMATION_BEHAVIORS)]) {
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
  assert.equal((reading.match(/data-chapter-block=\"compatible\"/g) ?? []).length, 7);
  assert.equal((reading.match(/data-chapter-block=\"frictions\"/g) ?? []).length, 7);
  assert.equal((reading.match(/data-chapter-opening/g) ?? []).length, 7);
  assert.equal((reading.match(/data-chapter-reconciliation/g) ?? []).length, 7);
  assert.doesNotMatch(summary + comparison + reading, /data-ai|GEMINI|paywall|VIP|api\/interpret/i);
});
