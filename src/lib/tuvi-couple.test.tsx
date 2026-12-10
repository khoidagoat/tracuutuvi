import assert from 'node:assert/strict';
import { test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { generateTuViChart } from './tuviEngine';
import { generateCoupleReport, getCrossTransformations, getCoupleYearRhythm } from './tuvi-couple';
import { normalizeCoupleInput, parseCoupleQuery, sampleCouple, serializeCoupleQuery } from './tuvi-couple-input';
import { compareBranches, comparePalaceBranches, compareStems, coupleScoreLabel, normalizeCoupleScore } from './tuvi-couple-rules';
import { natalStars } from './tuvi-interpreter';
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
  assert.ok(report.crossTransformations.every(item => item.paragraph.includes(item.sourceName) && item.paragraph.includes(item.targetName) && item.paragraph.includes(item.star)));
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

test('Bảy chương là văn xuôi có căn cứ, không rỗng/trùng đoạn/đe dọa và xử lý Vô Chính Diệu', () => {
  assert.equal(report.chapters.length, 7);
  assert.equal(new Set(report.chapters.map(item => item.id)).size, 7);
  const paragraphs = [...report.chapters.flatMap(chapter => chapter.paragraphs), ...report.crossTransformations.map(item => item.paragraph)];
  assert.ok(paragraphs.every(text => text.trim().length > 80));
  assert.equal(new Set(paragraphs).size, paragraphs.length);
  assert.doesNotMatch(paragraphs.join(' '), /undefined|NaN|tuyệt mệnh|khắc chết|chắc chắn chia tay/i);
  assert.doesNotMatch(paragraphs.join(' '), /\b(người|cùng|có|của|và)\s+\1\b/iu);
  assert.match(report.chapters[1].paragraphs.join(' '), /Vô Chính Diệu/);
  const other = generateCoupleReport({ ...input, personA: { ...input.personA, timeIndex: 6, year: 1990 }, personB: { ...input.personB, timeIndex: 0, year: 1998 } });
  assert.notEqual(other.chapters[1].paragraphs.join(' '), report.chapters[1].paragraphs.join(' '));
  assert.notEqual(other.chapters[4].evidence.join(' '), report.chapters[4].evidence.join(' '));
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
  assert.doesNotMatch(summary + comparison + reading, /data-ai|GEMINI|paywall|VIP|api\/interpret/i);
});
