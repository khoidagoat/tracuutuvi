import { BAT_TU_SAMPLE } from '../../tests/birth-fixtures';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import BatTuElementsChart from '../components/battu/BatTuElementsChart';
import BatTuReading from '../components/battu/BatTuReading';
import { generateBatTuChart, transitFor } from './bat-tu-engine';
import { generateBatTuReport } from './bat-tu-interpreter';
import { ELEMENTS } from './bat-tu-rules';

function birth(year: number, month: number, day: number, timeIndex: number) {
  return generateBatTuChart({ ...BAT_TU_SAMPLE, year, month, day, timeIndex, exactTime: undefined });
}

test('Điều hậu ưu tiên Hỏa khi rét đậm và Thủy khi quá nóng dù phù ức chọn hành khác', () => {
  const cold = birth(1981, 12, 8, 6).balance;
  const hot = birth(1970, 7, 5, 6).balance;
  assert.equal(cold.useful, 'Hỏa');
  assert.equal(hot.useful, 'Thủy');
  for (const b of [cold, hot]) {
    assert.equal(b.selection.method, 'Điều hậu');
    assert.equal(b.selection.climate.need, 'urgent');
    assert.notEqual(b.selection.ordinary.useful, b.useful);
  }
});

test('Cùng tháng Tý nhưng Hỏa đã đủ thì giữ phù ức', () => {
  const b = birth(1980, 1, 1, 5).balance;
  assert.equal(b.selection?.climate.need, 'balanced');
  assert.equal(b.selection.method, 'Phù ức');
  assert.equal(b.useful, 'Mộc');
});

for (const [y, m, d, h, pattern, target] of [
  [1983, 11, 17, 9, 'Tòng Tài', 'Thủy'],
  [1973, 1, 1, 11, 'Tòng Quan Sát', 'Thủy'],
  [1974, 3, 2, 5, 'Tòng Nhi', 'Mộc'],
  [1971, 12, 12, 12, 'Tòng Vượng', 'Thủy'],
  [1974, 3, 26, 6, 'Tòng Cường', 'Hỏa'],
] as const)
  test(`${pattern} ưu tiên thuận thế, kể cả khi điều hậu có hướng khác`, () => {
    const b = birth(y, m, d, h).balance;
    assert.equal(b.selection?.following.pattern, pattern);
    assert.equal(b.selection.method, 'Tòng cách');
    assert.equal(b.useful, target);
    assert.ok(!b.favorable.includes(b.useful));
  });

test('Không tòng khi còn gốc hoặc có lực đối nghịch lộ rõ', () => {
  for (const b of [birth(1971, 12, 8, 12).balance, birth(1981, 3, 11, 3).balance]) {
    assert.ok(b.support < 10);
    assert.equal(b.selection?.following.pattern, null);
    assert.match(b.selection.following.reason, /gốc|đối nghịch/);
  }
});

test('Bán hợp, tranh hợp, cách trụ, xung và trái mùa không tự hóa', () => {
  for (const [chart, kind, reason] of [
    [birth(1971, 12, 8, 12), 'Bán Hợp', /chưa đủ ba Chi/i],
    [birth(1970, 1, 1, 8), 'Thiên Can Hợp', /tranh hợp/i],
    [birth(1980, 2, 1, 4), 'Thiên Can Hợp', /liền kề/],
    [birth(1940, 5, 1, 5), 'Thiên Can Hợp', /xung/],
    [birth(1980, 10, 1, 6), 'Lục Hợp', /tháng/i],
    [birth(1980, 10, 1, 6), 'Thiên Can Hợp', /cản hóa/],
    [birth(1970, 1, 1, 11), 'Thiên Can Hợp', /gốc/],
    [birth(1951, 1, 1, 8), 'Thiên Can Hợp', /thiếu trợ/],
    [birth(1977, 1, 1, 8), 'Tam Hợp', /xung/],
  ] as const) {
    const matches = chart.balance.selection?.combinations.filter((x) => x.kind === kind);
    assert.ok(matches?.length);
    for (const item of matches) {
      assert.equal(item.active, false);
      assert.match(item.reason, reason);
    }
  }
});

test('Hợp đủ điều kiện thay đổi lực xét Dụng, giữ tỷ lệ và Tàng Can gốc', () => {
  for (const [chart, kind, target] of [
    [birth(1947, 3, 1, 0), 'Lục Hợp', 'Mộc'],
    [birth(1970, 9, 1, 9), 'Tam Hội', 'Kim'],
    [birth(1988, 12, 18, 12), 'Tam Hợp', 'Thủy'],
    [birth(1970, 10, 6, 8), 'Thiên Can Hợp', 'Kim'],
  ] as const) {
    const b = chart.balance;
    const active = b.selection?.combinations.find((x) => x.kind === kind && x.active);
    assert.equal(active?.target, target);
    assert.ok(b.selection.adjusted[target] > b.raw[target]);
    assert.ok(
      Math.abs(
        Object.values(b.selection.adjusted).reduce((s, v) => s + v) - Object.values(b.raw).reduce((s, v) => s + v),
      ) < 1e-8,
    );
  }
  const c = birth(1988, 12, 18, 12);
  assert.deepEqual(c.balance.percentages, { Mộc: 18.8, Hỏa: 0, Thổ: 15, Kim: 5.7, Thủy: 60.5 });
  assert.equal(c.pillars[2].hidden[0].stem, 6);
});

test('Nhâm hợp Đinh hóa Mộc khi được tháng Dần, có trợ lực và Nhật Chủ vô căn', () => {
  const chart = birth(1975, 2, 5, 7);
  assert.equal(chart.balance.selection?.method, 'Hóa khí');
  assert.equal(chart.balance.useful, 'Mộc');
  assert.equal(chart.balance.selection.following.pattern, null);
  assert.equal(chart.dayMaster, 8);
  assert.equal(transitFor(chart, 51, 'Ất Mão', 0, 1).favorable, true);
});

test('Tóm tắt và căn cứ cùng giải thích quyết định cuối, không gán Hỏa sinh Thổ trong Tòng Tài', () => {
  const chart = birth(1983, 11, 17, 9);
  const report = generateBatTuReport(chart, 2026);
  const html = renderToStaticMarkup(<BatTuElementsChart chart={chart} />);
  assert.match(html, /Tòng Tài/);
  const reading = renderToStaticMarkup(<BatTuReading report={report} />);
  for (const term of ['Điều hậu', 'Hợp hóa', 'Tòng cách', 'Tòng Tài', 'Dụng Thần Thủy'])
    assert.ok(reading.includes(term), term);
  assert.doesNotMatch(reading, /Thủy nuôi dưỡng Thổ|undefined|NaN/);
  assert.equal(transitFor(chart, 48, 'Nhâm Tý', 0, 1).favorable, true);
  assert.equal(transitFor(chart, 42, 'Bính Ngọ', 0, 1).favorable, false);
});

test('Qua 12 tháng và 10 Nhật Chủ, Dụng Hỷ Kỵ tách biệt, cố định theo sinh, không tính trùng Can hoặc Chi', () => {
  const covered = new Set<string>();
  for (let month = 1; month <= 12; month++)
    for (let day = 10; day < 20; day++)
      for (const h of [0, 4, 8, 12]) {
        const c = birth(2007, month, day, h),
          b = c.balance;
        covered.add([c.dayMaster, c.pillars[1].branch].join('/'));
        assert.ok(b.selection);
        const roles = [b.useful, ...b.favorable, ...b.unfavorable];
        assert.equal(new Set(roles).size, roles.length);
        assert.ok(roles.every((e) => ELEMENTS.includes(e)));
        assert.ok(b.favorable.length && b.unfavorable.length);
        const slots = b.selection.combinations
          .filter((x) => x.active)
          .flatMap((x) => x.positions.map((i) => [x.kind === 'Thiên Can Hợp', i].join('/')));
        assert.equal(slots.length, new Set(slots).size);
        assert.deepEqual(generateBatTuChart({ ...c.input, viewYear: 2027, gender: 'male' }).balance, b);
      }
  assert.equal(covered.size, 120);
});

test('Quý hợp Mậu thiếu thế hóa khí thì giữ lực gốc của Can ngày', () => {
  const b = birth(2015, 5, 7, 6).balance;
  assert.equal(b.selection.combinations.find((r) => r.kind === 'Thiên Can Hợp')?.active, false);
  assert.deepEqual(b.selection.adjusted, b.raw);
});

test('Đinh hợp Nhâm làm tăng lực Mộc qua ngưỡng vượng, luận giải phân biệt với tỷ lệ gốc', () => {
  const c = birth(1997, 3, 3, 6);
  assert.equal(c.balance.strength, 'Trung Hòa');
  assert.equal(c.balance.useful, 'Hỏa');
  const reading = generateBatTuReport(c, 2026).sections[1];
  assert.ok(reading.readingBasis.entries.some((e) => e.observation.includes('65.7%')));
  assert.match(reading.paragraphs.join(' '), /Đinh.*Nhâm.*Mộc/);
});

test('Điều hậu dùng cùng số làm tròn với biểu đồ gốc và không khuyên thêm Kỵ Thần', () => {
  const c = birth(1983, 11, 17, 9);
  const climate = c.balance.selection.climate;
  assert.equal(c.balance.percentages['Thủy'], 70.2);
  assert.match(climate.observation, /70\.2%/);
  const report = generateBatTuReport(c, 2026);
  const text = report.sections[1].readingBasis.entries.find((e) => e.id === 'climate')!.interpretation;
  assert.doesNotMatch(text, /nên cần Hỏa/);
  assert.match(text, /Tòng Tài/);
  const paragraphs = report.sections.flatMap((s) => s.paragraphs);
  assert.equal(paragraphs.filter((p) => p.includes(c.balance.selection.reason)).length, 1);
});

test('Hợi ở hai trụ cùng hợp Dần chỉ giải thích tranh hợp một lần, ghi đủ vị trí', () => {
  const c = generateBatTuChart(BAT_TU_SAMPLE);
  const evidence = generateBatTuReport(c, 2026).sections[1].readingBasis.entries;
  const tranh = evidence.filter((e) => e.interpretation.includes('tranh hợp'));
  assert.equal(tranh.length, 1);
  for (const label of ['Năm', 'Tháng', 'Ngày']) assert.ok(tranh[0].observation.includes(label));
});

test('Đối chiếu hành đích của 5 cặp Can, 6 cặp Chi và 8 bộ Tam Hợp, Tam Hội', () => {
  for (const [year, month, hour, names, target] of [
    [1951, 1, 8, 'Bính-Tân', 'Thủy'],
    [1958, 1, 5, 'Nhâm-Đinh', 'Mộc'],
    [1964, 1, 8, 'Giáp-Kỷ', 'Thổ'],
    [1966, 1, 9, 'Canh-Ất', 'Kim'],
    [1971, 1, 5, 'Mậu-Quý', 'Hỏa'],
    [1950, 1, 1, 'Tý-Sửu', 'Thổ'],
    [1953, 1, 9, 'Thìn-Dậu', 'Kim'],
    [1966, 1, 9, 'Tỵ-Thân', 'Thủy'],
    [1968, 1, 10, 'Ngọ-Mùi', 'Thổ'],
    [1978, 1, 2, 'Dần-Hợi', 'Mộc'],
    [1981, 1, 10, 'Mão-Tuất', 'Hỏa'],
    [1962, 1, 7, 'Hợi-Tý-Sửu', 'Thủy'],
    [1965, 1, 2, 'Dần-Mão-Thìn', 'Mộc'],
    [1981, 2, 9, 'Thân-Dậu-Tuất', 'Kim'],
    [2003, 2, 7, 'Tỵ-Ngọ-Mùi', 'Hỏa'],
    [1969, 1, 4, 'Thân-Tý-Thìn', 'Thủy'],
    [1955, 2, 9, 'Tỵ-Dậu-Sửu', 'Kim'],
    [2008, 2, 3, 'Hợi-Mão-Mùi', 'Mộc'],
    [1959, 3, 10, 'Dần-Ngọ-Tuất', 'Hỏa'],
  ] as const) {
    const matches = birth(year, month, 1, hour).balance.selection.combinations;
    const members = names.split('-').sort().join('-');
    assert.equal(matches.find((c) => c.names.toSorted().join('-') === members)?.target, target, names);
  }
});

test('Cùng lệnh Thổ, phân biệt ẩm của Sửu Thìn và khô của Mùi Tuất', () => {
  for (const [y, m, h, branch, target] of [
    [1953, 2, 8, 1, 'Hỏa'],
    [1951, 5, 4, 4, 'Hỏa'],
    [1950, 8, 7, 7, 'Thủy'],
    [1965, 11, 5, 10, 'Thủy'],
  ] as const) {
    const c = birth(y, m, 1, h);
    assert.equal(c.pillars[1].branch, branch);
    assert.equal(c.balance.season, 'Thổ');
    assert.equal(c.balance.selection.method, 'Điều hậu');
    assert.equal(c.balance.useful, target);
  }
});
