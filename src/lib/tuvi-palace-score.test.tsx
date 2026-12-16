import { SAMPLE_PRESETS } from '../../tests/birth-fixtures';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { generateTuViChart, getSurroundedIndices } from './tuviEngine';
import { calculatePalaceScore, getPalaceScoreLevel, generateReadingReport, interpretReadingPalace } from './tuvi-interpreter';
import { computeLifeAspects, interpretPalace } from './tuviInterpreter';
import { explainTuViTerms, getCurrentLifeContext } from './tuvi-reading-context';
import InterpretationPanel from '../components/InterpretationPanel';
import PrintableReport from '../components/PrintableReport';

const input = { ...SAMPLE_PRESETS[0].input, fullName: 'Lam Chi', gender: 'female' as const, year: 2007, month: 11, day: 16, timeIndex: 4, viewYear: 2026 };
const sample = generateTuViChart(input);
const all = sample.palaces.flatMap(p => [...p.majorStars, ...p.leftStars, ...p.rightStars]).filter(s => !s.isYearly);
const star = (name: string) => structuredClone(all.find(s => s.name === name)!);
const blank = () => {
  const chart = structuredClone(sample);
  for (const palace of chart.palaces) {
    palace.majorStars = []; palace.leftStars = []; palace.rightStars = []; palace.tuanTrietBadges = [];
  }
  return chart;
};

test('Nữ 16/11/2007 Thìn 2026: năm trục Radar lấy trực tiếp đúng điểm và nhãn của năm cung', () => {
  const report = generateReadingReport(sample);
  const expected = ['Quan Lộc', 'Tài Bạch', 'Phu Thê', 'Tật Ách', 'Nô Bộc'];
  assert.deepEqual(report.aspects, computeLifeAspects(sample));
  for (let i = 0; i < expected.length; i++) {
    const axis = report.aspects[i];
    const reading = report.palaces.find(p => p.palace.name === expected[i])!;
    assert.deepEqual(axis.relatedPalaces, [expected[i]]);
    assert.equal(axis.label.endsWith(`(${expected[i]})`), true);
    assert.equal(axis.score, calculatePalaceScore(reading.palace, sample));
    assert.equal(axis.score, interpretPalace(sample, reading.palace.index).palaceScore);
    assert.equal(axis.score, reading.palaceScore);
    assert.equal(reading.scoreLabel, String(axis.score));
    assert.equal(axis.level, reading.scoreLevel);
  }
});

test('Điểm /100, nhãn và giới hạn thanh tiến độ khớp trong HTML và bản xuất', () => {
  const report = generateReadingReport(sample);
  const html = renderToStaticMarkup(<InterpretationPanel chart={sample} theme="dark" overview={report.overview}
    fortune={report.fortune} aspects={report.aspects} selectedPalaceIndex={sample.soulPalaceIndex}
    onSelectPalace={() => {}} onJumpToPalace={() => {}} />);
  for (const axis of report.aspects) {
    const attrs = `data-score="${axis.score}" data-level="${axis.level}"`;
    assert.ok(html.includes(`data-radar-palace="${axis.relatedPalaces[0]}" ${attrs}`));
    assert.ok(html.includes(`data-palace-score="${axis.relatedPalaces[0]}" ${attrs}`));
  }
  assert.equal((html.match(/aria-valuemax="100"/g) ?? []).length, 12);
  assert.equal((html.match(/data-current-context="true"/g) ?? []).length, 5);
  assert.ok(!html.includes('>/10<'));
  const printable = renderToStaticMarkup(<PrintableReport chart={sample} theme="light" aspects={report.aspects} overview={report.overview} fortune={report.fortune} />);
  for (const reading of report.palaces) assert.ok(printable.includes(`${reading.palaceScore}/100 · ${reading.scoreLevel}`));
});

test('Bốn ngưỡng nhãn thống nhất tại mọi ranh giới', () => {
  for (const [points, label] of [[35, 'Nhiều thử thách cần lưu ý'], [49, 'Nhiều thử thách cần lưu ý'], [50, 'Trung bình (Có thuận có thử thách)'], [64, 'Trung bình (Có thuận có thử thách)'], [65, 'Khá thuận lợi'], [79, 'Khá thuận lợi'], [80, 'Rất cát lợi'], [100, 'Rất cát lợi']] as const) assert.equal(getPalaceScoreLevel(points), label);
});

test('Độ sáng, Tứ Hóa, cát/sát và giới hạn 35–95 có tác động thực lên điểm', () => {
  const chart = blank();
  const palace = chart.palaces.find(p => p.name === 'Tài Bạch')!;
  const major = star('Thiên Cơ'); major.mutagen = ''; major.brightnessShort = 'B';
  palace.majorStars = [major];
  const base = calculatePalaceScore(palace, chart);
  assert.equal(base, 60);
  for (const transformation of ['Lộc', 'Quyền', 'Khoa'] as const) {
    major.mutagen = transformation;
    assert.ok(calculatePalaceScore(palace, chart) > base);
  }
  major.mutagen = 'Kỵ'; assert.ok(calculatePalaceScore(palace, chart) < base);
  major.mutagen = ''; major.brightnessShort = 'M'; const bright = calculatePalaceScore(palace, chart);
  major.brightnessShort = 'H'; assert.ok(calculatePalaceScore(palace, chart) < bright);
  major.brightnessShort = 'B'; palace.leftStars = [star('Thiên Khôi')]; assert.ok(calculatePalaceScore(palace, chart) > base);
  palace.leftStars = []; palace.rightStars = [star('Địa Không'), star('Địa Kiếp'), star('Đại Hao')]; assert.ok(calculatePalaceScore(palace, chart) < base);
  major.brightnessShort = 'H'; major.mutagen = 'Kỵ'; assert.equal(calculatePalaceScore(palace, chart), 35);
  palace.rightStars = []; palace.leftStars = [star('Thiên Khôi'), star('Thiên Việt'), star('Tả Phù'), star('Hữu Bật')];
  major.brightnessShort = 'M'; major.mutagen = 'Lộc'; assert.equal(calculatePalaceScore(palace, chart), 95);
});

test('Vô Chính Diệu mượn độ sáng đối cung; Tuần/Triệt điều tiết khác với chính tinh sáng', () => {
  const chart = blank(); const palace = chart.palaces[0]; const opposite = chart.palaces[6];
  const major = star('Thái Âm'); major.mutagen = ''; major.brightnessShort = 'M'; opposite.majorStars = [major];
  const borrowedBright = calculatePalaceScore(palace, chart);
  major.brightnessShort = 'H'; assert.ok(calculatePalaceScore(palace, chart) < borrowedBright);
  const weak = calculatePalaceScore(palace, chart); palace.tuanTrietBadges = ['Tuần'];
  assert.ok(calculatePalaceScore(palace, chart) > weak);
  palace.majorStars = [star('Thiên Cơ')]; palace.majorStars[0].mutagen = ''; palace.tuanTrietBadges = [];
  const directBright = calculatePalaceScore(palace, chart); palace.tuanTrietBadges = ['Triệt'];
  assert.ok(calculatePalaceScore(palace, chart) < directBright);
});

test('Sao hội chiếu có trọng số, sao ngoài phạm vi và sao lưu không đổi điểm bản mệnh', () => {
  const chart = blank(); const palace = chart.palaces[0];
  palace.majorStars = [star('Thiên Cơ')]; palace.majorStars[0].mutagen = '';
  const base = calculatePalaceScore(palace, chart);
  chart.palaces[6].rightStars = [star('Địa Kiếp')]; const opposite = calculatePalaceScore(palace, chart);
  assert.ok(opposite < base);
  chart.palaces[6].rightStars = []; palace.rightStars = [star('Địa Kiếp')]; assert.ok(calculatePalaceScore(palace, chart) < opposite);
  palace.rightStars = []; chart.palaces[1].rightStars = [star('Địa Kiếp')]; assert.equal(calculatePalaceScore(palace, chart), base);
  palace.majorStars.push({ ...star('Thái Âm'), isYearly: true, mutagen: 'Kỵ' });
  palace.rightStars = [{ ...star('Địa Không'), isYearly: true }]; assert.equal(calculatePalaceScore(palace, chart), base);
  const anotherYear = generateTuViChart({ ...input, viewYear: 2036 });
  assert.deepEqual(computeLifeAspects(sample), computeLifeAspects(anotherYear));
});

test('Tài và Quan mẫu có nguyên nhân cụ thể, đúng sao và vị trí; không gán nợ người thân vô cớ', () => {
  const report = generateReadingReport(sample);
  const wealth = report.palaces.find(p => p.palace.name === 'Tài Bạch')!;
  assert.match(wealth.causality.find(f => f.id === 'wealth-skill-income')!.effect, /phân tích|chuyên môn/);
  assert.match(wealth.causality.find(f => f.id === 'wealth-unplanned-outflow')!.cause, /Địa Kiếp.*Đại Hao/);
  assert.match(wealth.causality.find(f => f.id === 'wealth-contract-pressure')!.cause, /Cự Môn.*Hóa Kỵ.*Tài Bạch/);
  assert.match(wealth.causality.find(f => f.id === 'wealth-contract-pressure')!.effect, /hợp đồng.*thanh toán/);
  const healthCost = wealth.causality.find(f => f.id === 'wealth-health-cost')!;
  assert.ok(healthCost.evidence.some(e => e.star === 'Thiên Riêu' && e.palace === 'Điền Trạch' && e.relation.startsWith('nhị hợp')));
  assert.ok(!wealth.causality.some(f => f.id === 'wealth-family-loans'));
  const career = report.palaces.find(p => p.palace.name === 'Quan Lộc')!;
  assert.ok(career.causality.some(f => f.id === 'career-self-pressure' && /Tài Bạch/.test(f.cause)));
  assert.ok(career.causality.some(f => f.id === 'career-environment-pressure' && /Thái Tuế/.test(f.cause)));
  for (const reading of [wealth, career]) {
    const allowed = new Set(getSurroundedIndices(reading.palace.index).all);
    for (const finding of reading.causality) for (const source of finding.evidence) assert.ok(allowed.has(source.palaceIndex) || source.relation.startsWith('nhị hợp'));
  }
});

test('Luận tiền người thân chỉ xuất hiện khi cung liên quan thực sự hội chiếu/nhị hợp', () => {
  const chart = blank(); const wealth = chart.palaces.find(p => p.name === 'Tài Bạch')!;
  const source = chart.palaces.find(p => p.name === 'Nô Bộc')!;
  source.rightStars = [star('Địa Kiếp')];
  assert.ok(!interpretReadingPalace(chart, wealth.index).causality.some(f => f.id === 'wealth-family-loans'));
  // Move the functional house to the real opposing position, preserving chart geometry.
  const opposite = chart.palaces[(wealth.index + 6) % 12];
  [source.name, opposite.name] = [opposite.name, source.name]; opposite.rightStars = source.rightStars; source.rightStars = [];
  assert.ok(interpretReadingPalace(chart, wealth.index).causality.some(f => f.id === 'wealth-family-loans' && f.evidence.every(e => e.palace === 'Nô Bộc')));
  opposite.rightStars[0].isYearly = true;
  assert.ok(!interpretReadingPalace(chart, wealth.index).causality.some(f => f.id === 'wealth-family-loans'));
});

test('Giọng văn theo điểm: khó khăn đặt giới hạn, điểm cao nêu điểm tựa; sức khỏe yếu là bối cảnh rõ nguồn', () => {
  const chart = blank(); const wealth = chart.palaces.find(p => p.name === 'Tài Bạch')!;
  const major = star('Thiên Cơ'); major.brightnessShort = 'H'; major.brightness = 'Hãm'; major.mutagen = 'Kỵ'; wealth.majorStars = [major];
  wealth.rightStars = [star('Địa Không'), star('Địa Kiếp'), star('Đại Hao')];
  const health = chart.palaces.find(p => p.name === 'Tật Ách')!;
  health.majorStars = [{ ...star('Tham Lang'), brightnessShort: 'H', mutagen: 'Kỵ' }];
  const reading = interpretReadingPalace(chart, wealth.index);
  assert.ok(reading.palaceScore < 50);
  assert.match(reading.core[0], /^Cung Tài Bạch cần ưu tiên giảm áp lực/);
  assert.match(reading.causality.find(f => f.id === 'wealth-skill-income')!.effect, /chưa nên coi/);
  const healthEvidence = reading.causality.find(f => f.id === 'wealth-health-cost')!.evidence[0];
  assert.match(healthEvidence.relation, /bối cảnh sức khỏe.*xét riêng/u);
  assert.equal(healthEvidence.palaceIndex, health.index);
  assert.equal(healthEvidence.palace, 'Tật Ách');
  const network = interpretReadingPalace(sample, sample.palaces.find(p => p.name === 'Nô Bộc')!.index);
  assert.ok(network.palaceScore >= 80); assert.match(network.core[0], /nền hỗ trợ/);
});

test('Bối cảnh dùng tuổi âm, năm xem và đúng Đại vận; không gán nghề hay hôn nhân cho trẻ nhỏ', () => {
  const context = getCurrentLifeContext(sample);
  assert.equal(context.age, 20); assert.equal(context.year, 2026);
  assert.deepEqual(context.decadalRange, [12, 21]); assert.equal(context.decadalPalace, 'Phụ Mẫu');
  const future = getCurrentLifeContext(generateTuViChart({ ...input, viewYear: 2036 }), 'Quan Lộc');
  assert.equal(future.age, 30); assert.deepEqual(future.decadalRange, [22, 31]); assert.notEqual(future.decadalPalace, context.decadalPalace);
  const child = generateTuViChart({ ...input, viewYear: 2012 });
  assert.match(getCurrentLifeContext(child, 'Quan Lộc').text, /chưa phải áp lực chọn việc làm/);
  assert.match(getCurrentLifeContext(child, 'Phu Thê').text, /hiện tại cần ưu tiên kỹ năng giao tiếp/);
  const noDecade = structuredClone(sample); noDecade.palaces.forEach(p => { p.isCurrentDecadal = false; });
  assert.equal(getCurrentLifeContext(noDecade).decadalRange, null);
});

test('Thuật ngữ có giải nghĩa ngay trong câu, gọi lại bộ giải nghĩa không nhân đôi', () => {
  for (const term of ['Vô Chính Diệu', 'Tam Phương Tứ Chính', 'Tuần/Triệt', 'Hóa Kỵ', 'Lộc Mã']) {
    const explained = explainTuViTerms(`Có ${term} trong cung này.`);
    assert.ok(explained.includes(`${term} (`));
    assert.equal(explainTuViTerms(explained), explained);
  }
});
