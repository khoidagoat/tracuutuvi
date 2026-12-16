import { SAMPLE_PRESETS } from '../../tests/birth-fixtures';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import majorKnowledge from '@/data/tuvi/chinh-tinh.json';
import patternKnowledge from '@/data/tuvi/cach-cuc.json';
import tuHoaKnowledge from '@/data/tuvi/tu-hoa.json';
import { generateTuViChart } from './tuviEngine';
import { generateOverviewReport } from './tuviInterpreter';
import { generateReadingReport, interpretReadingPalace, KNOWLEDGE_SOURCES, READING_TOPICS } from './tuvi-interpreter';
import InterpretationPanel from '../components/InterpretationPanel';

const input = { ...SAMPLE_PRESETS[0].input, fullName: 'Nữ 2007', gender: 'female' as const, year: 2007, month: 11, day: 16, timeIndex: 4 };
const sample = generateTuViChart(input);

test('Năm nguồn kiến thức, 14 chính tinh × 12 cung, 27 cách cục và 48 ý nghĩa Tứ Hóa', () => {
  assert.equal(KNOWLEDGE_SOURCES.length, 5);
  assert.equal(Object.keys(majorKnowledge).length, 14);
  for (const knowledge of Object.values(majorKnowledge)) {
    assert.equal(Object.keys(knowledge.cung).length, 12);
    assert.ok(knowledge.nganhNghe.length >= 4);
    for (const meaning of Object.values(knowledge.cung)) {
      assert.ok(meaning.mieuVuong.trim().length > 0);
      assert.ok(meaning.hamDia.trim().length > 0);
      assert.notEqual(meaning.mieuVuong, meaning.hamDia);
      assert.ok(meaning.binhHoa.trim().length > 0);
    }
  }
  assert.ok(patternKnowledge.length >= 25);
  for (const entry of Object.values(tuHoaKnowledge)) assert.equal(Object.keys(entry.cung).length, 12);
});

test('Mệnh Mùi Vô Chính Diệu có Tuần, Nhật Nguyệt Sửu xung chiếu được nhận diện bằng dữ liệu thật', () => {
  const reading = interpretReadingPalace(sample, sample.soulPalaceIndex);
  assert.equal(reading.palace.earthlyBranch, 'Mùi');
  assert.equal(reading.isVoChinhDieu, true);
  const combination = reading.interactions.find(hit => hit.id === 'vcd-tuan-nhat-nguyet');
  assert.ok(combination);
  assert.deepEqual(combination.evidence.map(item => [item.star.name, item.canChi]), [['Thái Dương', 'Quý Sửu'], ['Thái Âm', 'Quý Sửu']]);
  assert.ok(reading.core.some(text => /Vô Chính Diệu.*có Tuần.*Nhật Nguyệt xung chiếu/u.test(text)));
  assert.ok(reading.core.some(text => text.includes('Thái Dương (Hãm)')));
  assert.ok(reading.core.some(text => text.includes('Thái Âm (Miếu)')));
  assert.equal(reading.factors.filter(item => item.id === 'interaction-vcd-tuan-nhat-nguyet').length, 1);
  assert.ok(!reading.interactions.some(hit => hit.id === 'vcd-tuan-triet'), 'Không lặp hai diễn giải Tuần/VCD');

  const noTuan = structuredClone(sample);
  noTuan.palaces[noTuan.soulPalaceIndex].tuanTrietBadges = [];
  assert.ok(!interpretReadingPalace(noTuan, noTuan.soulPalaceIndex).interactions.some(hit => hit.id === combination.id));
  const noMoon = structuredClone(sample);
  noMoon.palaces[(sample.soulPalaceIndex + 6) % 12].majorStars = noMoon.palaces[(sample.soulPalaceIndex + 6) % 12].majorStars.filter(star => star.name !== 'Thái Âm');
  assert.ok(!interpretReadingPalace(noMoon, noMoon.soulPalaceIndex).interactions.some(hit => hit.id === combination.id));
});

test('Cơ Cự tại Tài Bạch an Thân, ngành nghề Quan Lộc và chăm sóc Tật Ách có cơ sở sao', () => {
  const report = generateReadingReport(sample);
  const wealth = report.palaces.find(item => item.palace.name === 'Tài Bạch')!;
  assert.equal(wealth.palace.isBodyPalace, true);
  assert.equal(wealth.palace.earthlyBranch, 'Mão');
  assert.deepEqual(wealth.palace.majorStars.map(star => star.name), ['Thiên Cơ', 'Cự Môn']);
  assert.ok(wealth.interactions.some(hit => hit.id === 'co-cu'));
  assert.ok(wealth.financeModes.some(mode => mode.title === 'Chuyên môn và tri thức' && mode.evidence.includes('Thiên Cơ')));
  const career = report.palaces.find(item => item.palace.name === 'Quan Lộc')!;
  assert.equal(career.palace.earthlyBranch, 'Hợi');
  assert.equal(career.palace.majorStars[0].name, 'Thiên Đồng');
  assert.ok(career.careers.length >= 4 && career.careers.length <= 6);
  assert.ok(career.careers.every(item => item.evidence.includes('Thiên Đồng')));
  assert.ok(career.careers.some(item => item.name.includes('Dịch vụ')));
  const health = report.palaces.find(item => item.palace.name === 'Tật Ách')!;
  assert.ok(health.health.length > 0);
  assert.ok(health.health.every(item => item.evidence.length > 0 && item.action.length > 0));
  assert.ok(report.palaces.find(item => item.palace.name === 'Phu Thê')!.partner.length > 0);
});

test('Không nhận Nhật Nguyệt Tịnh Minh nếu hai sao sáng nằm ngoài vùng hội chiếu Mệnh', () => {
  const chart = structuredClone(sample);
  const source = chart.palaces.find(p => p.majorStars.some(star => star.name === 'Thái Dương'))!;
  const pair = source.majorStars.filter(star => ['Thái Dương', 'Thái Âm'].includes(star.name));
  pair.forEach(star => { star.brightnessShort = 'M'; star.brightness = 'Miếu'; });
  source.majorStars = source.majorStars.filter(star => !pair.includes(star));
  chart.palaces[(chart.soulPalaceIndex + 1) % 12].majorStars.push(...pair);
  assert.ok(!generateOverviewReport(chart).patternNames.some(pattern => pattern.id === 'nhat_nguyet_tinh_minh'));
  chart.palaces[(chart.soulPalaceIndex + 1) % 12].majorStars = chart.palaces[(chart.soulPalaceIndex + 1) % 12].majorStars.filter(star => !pair.includes(star));
  source.majorStars.push(...pair);
  assert.ok(generateOverviewReport(chart).patternNames.some(pattern => pattern.id === 'nhat_nguyet_tinh_minh'));
});

test('Mỗi cung có bốn lớp luận giải và nội dung riêng trên các mẫu khác nhau', () => {
  for (const birth of [input, ...SAMPLE_PRESETS.map(preset => preset.input)]) {
    const report = generateReadingReport(generateTuViChart(birth));
    assert.equal(report.palaces.length, 12);
    assert.equal(new Set(report.palaces.map(item => item.core.join(' '))).size, 12);
    assert.equal(new Set(report.palaces.map(item => item.advice.join(' '))).size, 12);
    for (const item of report.palaces) {
      assert.ok(item.core.length > 0 && item.strengths.length > 0 && item.challenges.length > 0 && item.advice.length > 0, item.palace.name);
      assert.ok(!JSON.stringify(item).includes('undefined'));
    }
  }
});

test('Cả 14 mục đều có nội dung mặc định, đủ điều hướng và hỗ trợ sáng/tối', () => {
  const report = generateReadingReport(sample);
  for (const theme of ['dark', 'light'] as const) {
    const html = renderToStaticMarkup(<InterpretationPanel chart={sample} theme={theme} overview={report.overview}
      fortune={report.fortune} aspects={report.aspects} selectedPalaceIndex={sample.soulPalaceIndex}
      onSelectPalace={() => {}} onJumpToPalace={() => {}} />);
    assert.equal((html.match(/data-reading-link=/g) ?? []).length, 14);
    assert.equal((html.match(/data-reading-section=/g) ?? []).length, 14);
    for (const id of ['overview', ...READING_TOPICS.map(topic => topic.id), 'fortune']) assert.ok(html.includes(`id="reading-${id}"`));
    assert.match(html, /Vô Chính Diệu.*có Tuần.*Nhật Nguyệt xung chiếu/u);
    assert.ok(html.includes('&lt;CƯ THÂN&gt;'));
    assert.ok(html.includes(`data-chart-theme="${theme}"`));
    assert.ok(!/paywall|blur\(|blur-|line-clamp|premium|mua gói|đăng ký để đọc/i.test(html));
    assert.ok(html.includes('data-career-groups'));
    assert.ok(html.includes('data-finance-modes'));
    assert.ok(html.includes('data-health-guidance'));
    assert.ok(html.includes('data-spouse-cta'));
    assert.ok(!html.includes('data-partner-guidance'));
  }
});

test('Lộc Mã cần đúng thế đồng/xung và Thiên Mã được thông, Hỏa Tham cần đồng cung', () => {
  const chart = structuredClone(sample);
  const loc = structuredClone(chart.palaces.flatMap(p => p.leftStars).find(star => star.name === 'Lộc Tồn')!);
  const ma = structuredClone(chart.palaces.flatMap(p => p.leftStars).find(star => star.name === 'Thiên Mã')!);
  for (const palace of chart.palaces) {
    palace.leftStars = [];
    palace.rightStars = [];
    palace.majorStars.forEach(star => { star.mutagen = ''; });
  }
  const menh = chart.palaces[chart.soulPalaceIndex];
  const opposite = chart.palaces[(menh.index + 6) % 12];
  menh.leftStars.push(loc);
  opposite.leftStars.push(ma);
  assert.ok(interpretReadingPalace(chart, menh.index).interactions.some(hit => hit.id === 'loc-ma'));
  opposite.tuanTrietBadges.push('Triệt');
  assert.ok(!interpretReadingPalace(chart, menh.index).interactions.some(hit => hit.id === 'loc-ma'));
  assert.ok(interpretReadingPalace(chart, menh.index).interactions.some(hit => hit.id === 'ma-khon'));

  const tham = structuredClone(sample.palaces.flatMap(p => p.majorStars).find(star => star.name === 'Tham Lang')!);
  const hoa = structuredClone(sample.palaces.flatMap(p => p.rightStars).find(star => star.name === 'Hỏa Tinh')!);
  for (const palace of chart.palaces) palace.majorStars = palace.majorStars.filter(star => star.name !== 'Tham Lang');
  menh.majorStars = [tham];
  const related = chart.palaces[(menh.index + 4) % 12];
  related.rightStars.push(hoa);
  assert.ok(!interpretReadingPalace(chart, menh.index).interactions.some(hit => hit.id === 'hoa-tham'));
  related.rightStars = [];
  menh.rightStars.push(hoa);
  assert.ok(interpretReadingPalace(chart, menh.index).interactions.some(hit => hit.id === 'hoa-tham'));
});

test('Quan Lộc Thái Âm Miếu gặp Hóa Kỵ có văn xuôi liền mạch và chỉ một nhận định tổng hợp', () => {
  const chart = structuredClone(sample);
  const moon = structuredClone(chart.palaces.flatMap(p => p.majorStars).find(star => star.name === 'Thái Âm')!);
  for (const palace of chart.palaces) palace.majorStars = palace.majorStars.filter(star => star.name !== 'Thái Âm');
  Object.assign(moon, { brightness: 'Miếu', brightnessShort: 'M', mutagen: 'Kỵ' });
  const quan = chart.palaces.find(p => p.name === 'Quan Lộc')!;
  quan.majorStars = [moon];
  const reading = interpretReadingPalace(chart, quan.index);
  assert.match(reading.core.join(' '), /Thái Âm \(Miếu\) đi cùng Hóa Kỵ/);
  for (const phrase of ['chỉn chu', 'tài chính', 'tự nâng tiêu chuẩn', 'tiến độ', 'tiêu chí bàn giao']) assert.ok(reading.core.join(' ').includes(phrase), phrase);
  assert.equal(reading.factors.filter(item => item.evidenceKeys.includes('Thái Âm')).length, 1);
  assert.equal(reading.factors.find(item => item.evidenceKeys.includes('Thái Âm'))?.tone, 'caution');
  assert.ok(!reading.strengths.some(text => text.includes('Thái Âm')));
  assert.ok(reading.challenges.some(text => text.includes('Thái Âm (Miếu)') && text.includes('Hóa Kỵ')));
});

test('Văn phong 12 cung: 2–3 đoạn, mỗi đoạn 3–4 câu; nhận định ngắn và không dùng chung bằng chứng', () => {
  const sentenceCount = (text: string) => text.split(/(?<=[.!?])\s+/).filter(Boolean).length;
  for (const birth of [input, ...SAMPLE_PRESETS.map(preset => preset.input)]) {
    const report = generateReadingReport(generateTuViChart(birth));
    for (const reading of report.palaces) {
      assert.ok(reading.core.length >= 2 && reading.core.length <= 3, reading.palace.name);
      for (const text of reading.core) {
        assert.ok(sentenceCount(text) >= 3 && sentenceCount(text) <= 4, text);
        const sentences = text.split(/(?<=[.!?])\s+/);
        assert.equal(new Set(sentences).size, sentences.length, `Lặp câu trong đoạn: ${text}`);
      }
      for (const text of [...reading.strengths, ...reading.challenges]) assert.ok(sentenceCount(text) >= 1 && sentenceCount(text) <= 2, text);
      assert.ok(reading.strengths.length <= 4 && reading.challenges.length <= 4);
      assert.equal(reading.advice.length, 3);
      const used = new Set<string>();
      for (const factor of reading.factors) {
        for (const key of factor.evidenceKeys) {
          assert.ok(!used.has(key), `${reading.palace.name}: lặp ${key}`);
          used.add(key);
        }
      }
    }
    assert.ok(report.overview.corePersonality.includes('Mệnh'));
    assert.match(report.overview.elementAndHarmony, /Bạn|Nhịp cá nhân/);
    assert.ok(report.overview.bodyPalaceAnalysis.split(/(?<=[.!?])\s+/).length >= 3);
  }
});

test('Thay toàn bộ từ khóa sao không làm thay đổi văn xuôi và nhận định của 12 cung', () => {
  const poisoned = structuredClone(sample);
  for (const palace of poisoned.palaces) for (const star of [...palace.majorStars, ...palace.leftStars, ...palace.rightStars]) star.tuKhoa = ['KHÔNG ĐƯỢC GHÉP TỪ KHÓA', 'trợ lực, đồng đội, quý nhân'];
  const clean = generateReadingReport(sample);
  const actual = generateReadingReport(poisoned);
  for (let i = 0; i < 12; i++) {
    const pick = (reading: typeof actual.palaces[number]) => ({ core: reading.core, strengths: reading.strengths, challenges: reading.challenges, advice: reading.advice });
    assert.deepEqual(pick(actual.palaces[i]), pick(clean.palaces[i]));
  }
  assert.deepEqual(actual.overview, clean.overview);
});

test('Cô Quả và Đào Hồng được phân loại một lần theo cung và mức áp lực thực tế', () => {
  const chart = structuredClone(sample);
  const all = sample.palaces.flatMap(p => [...p.leftStars, ...p.rightStars]);
  const co = structuredClone(all.find(star => star.name === 'Cô Thần' || star.name === 'Quả Tú')!);
  const dao = structuredClone(all.find(star => star.name === 'Đào Hoa')!);
  const hong = structuredClone(all.find(star => star.name === 'Hồng Loan')!);
  for (const palace of chart.palaces) {
    palace.leftStars = [];
    palace.rightStars = [];
    palace.majorStars.forEach(star => { star.mutagen = ''; });
  }
  const home = chart.palaces.find(p => p.name === 'Điền Trạch')!;
  const love = chart.palaces.find(p => p.name === 'Phu Thê')!;
  home.rightStars = [co];
  let reading = interpretReadingPalace(chart, home.index);
  assert.equal(reading.factors.find(item => item.id === 'interaction-co-qua')?.tone, 'positive');
  home.rightStars = [];
  love.rightStars = [co];
  love.leftStars = [dao, hong];
  reading = interpretReadingPalace(chart, love.index);
  assert.equal(reading.factors.find(item => item.id === 'interaction-co-qua')?.tone, 'caution');
  assert.equal(reading.factors.find(item => item.id === 'interaction-dao-hong')?.tone, 'positive');
  love.majorStars[0].mutagen = 'Kỵ';
  reading = interpretReadingPalace(chart, love.index);
  assert.equal(reading.factors.find(item => item.id === 'interaction-dao-hong')?.tone, 'caution');
  for (const name of [co.name, dao.name, hong.name]) assert.equal(reading.factors.filter(item => item.evidenceKeys.includes(name)).length, 1);
});
