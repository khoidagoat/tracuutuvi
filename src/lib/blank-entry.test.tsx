import { loadSavedCharts } from './tuviShare';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import HomePage from '../app/page';
import SpouseWorkspace from '../components/spouse/SpouseWorkspace';
import CoupleWorkspace from '../components/couple/CoupleWorkspace';
import BatTuWorkspace from '../components/battu/BatTuWorkspace';
import { resolveCurrentBirth } from './tuvi-current-birth';
import { parseBatTuSearch } from './bat-tu-input';

for (const [name, page] of [
  ['Cá nhân', <HomePage key="home" />],
  ['Bạn đời', <SpouseWorkspace key="spouse" defaultYear={2026} />],
  ['Cặp đôi', <CoupleWorkspace key="couple" defaultYear={2026} />],
  ['Bát Tự', <BatTuWorkspace key="battu" defaultYear={2026} />],
] as const)
  test(`${name} mở bằng biểu mẫu trống, không xuất kết quả hay thông tin sinh vào HTML`, () => {
    const html = renderToStaticMarkup(page);
    assert.ok(
      !/lá số mẫu|mẫu thử|mẫu tý muộn|mẫu tháng nhuận|data-reading-basis|dob=|data-battu-section|data-spouse-results|data-couple-chapter/i.test(
        html,
      ),
    );
    assert.ok(/<form\b/.test(html));
    assert.ok(/<button[^>]*site-share[^>]*disabled/.test(html));
    assert.ok(!/value="(?:1995|1998|2007)"|ngày sinh hoặc tháng nhuận chưa hợp lệ/i.test(html));
  });

test('Link thiếu hoặc sai thông tin không tự gán giới tính, giờ sinh hay năm xem', () => {
  const complete = '?dob=2001-05-06&hour=0&gender=female&calendar=solar&year=2026';
  for (const invalid of [
    '?dob=2001-05-06',
    complete + '&hour=1',
    complete.replace('hour=0', 'hour='),
    complete.replace('female', 'x'),
    complete.replace('solar', 'x'),
    complete.replace('2026', 'x'),
  ]) {
    assert.equal(resolveCurrentBirth(invalid), null);
    assert.equal(parseBatTuSearch(invalid), null);
  }
  assert.equal(resolveCurrentBirth(complete)?.timeIndex, 0);
  assert.equal(parseBatTuSearch(complete + '&hm=23:30')?.timeIndex, 12);
});

test('Ẩn bản Bát Tự mẫu từng được tự lưu, giữ lịch sử người dùng trên máy', () => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const history = [
    { id: 'legacy', input: { fullName: 'Lá số mẫu' }, summaryLabel: 'Bát Tự · 01/01/2000 · 12:00' },
    { id: 'mine', input: { fullName: 'Tên tự nhập' }, summaryLabel: 'Bát Tự · 01/01/2000 · 12:00' },
  ];
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { localStorage: { getItem: () => JSON.stringify(history) } },
  });
  try {
    assert.deepEqual(
      loadSavedCharts().map((item) => item.id),
      ['mine'],
    );
  } finally {
    if (prior) Object.defineProperty(globalThis, 'window', prior);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});
