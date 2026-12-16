import { SAMPLE_PRESETS } from '../../tests/birth-fixtures';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import SiteHeader from '../components/SiteHeader';
import { PERSONAL_THEME_KEY } from './tuvi-current-birth';
import { getServerTheme, getSiteTheme, setSiteTheme, SITE_THEME_INIT_SCRIPT, subscribeSiteTheme } from './tuvi-site-theme';

test('Ba chức năng dùng cùng một header, đủ menu và chỉ một cặp nút nền bằng biểu tượng', () => {
  const headers = (['individual', 'spouse', 'couple'] as const).map(active => {
    const html = renderToStaticMarkup(<SiteHeader active={active} input={SAMPLE_PRESETS[0].input} onShare={() => {}} />);
    assert.equal((html.match(/aria-current="page"/gu) ?? []).length, 1);
    assert.match(html, /Lập Lá Số &amp; Luận Giải Đẩu Số Hiện Đại/u);
    assert.match(html, /Lá số đã lưu/u);
    assert.match(html, /Sao chép link lá số/u);
    assert.equal((html.match(/aria-pressed=/gu) ?? []).length, 2);
    for (const label of ['Chế độ tối', 'Chế độ sáng']) {
      const button = html.split(`aria-label="${label}"`)[1].split('</button>')[0];
      assert.match(button, /<svg/u);
      assert.doesNotMatch(button, /<span/u);
    }
    return html.replace(' aria-current="page"', '');
  });
  assert.equal(new Set(headers).size, 1);
});

test('Nạp nền trước khi hiển thị bằng lựa chọn đã lưu, kể cả khóa cũ và storage bị chặn', () => {
  for (const stored of ['light', 'dark', 'invalid', null]) {
    const document = { documentElement: { dataset: {} as Record<string, string> } };
    runInNewContext(SITE_THEME_INIT_SCRIPT, { document, localStorage: { getItem: (key: string) => {
      assert.equal(key, PERSONAL_THEME_KEY);
      return stored;
    } } });
    assert.equal(document.documentElement.dataset.siteTheme, stored === 'light' ? 'light' : 'dark');
  }
  const document = { documentElement: { dataset: {} as Record<string, string> } };
  runInNewContext(SITE_THEME_INIT_SCRIPT, { document, localStorage: { getItem: () => { throw new Error('blocked'); } } });
  assert.equal(document.documentElement.dataset.siteTheme, 'dark');
  assert.equal(getServerTheme(), 'dark');
});

test('Đổi nền phát cùng trạng thái cho mọi nơi đăng ký, đồng bộ tab và vẫn đổi được khi không lưu được', () => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const previousDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const target = new EventTarget();
  const data = new Map<string, string>();
  const document = { documentElement: { dataset: {} as Record<string, string> } };
  const localStorage = { setItem: (key: string, value: string) => { data.set(key, value); } };
  Object.defineProperty(globalThis, 'document', { configurable: true, value: document });
  Object.defineProperty(globalThis, 'window', { configurable: true, value: Object.assign(target, { localStorage }) });
  try {
    const seenA: string[] = [], seenB: string[] = [];
    const stopA = subscribeSiteTheme(() => seenA.push(getSiteTheme()));
    const stopB = subscribeSiteTheme(() => seenB.push(getSiteTheme()));
    setSiteTheme('light');
    assert.equal(data.get(PERSONAL_THEME_KEY), 'light');
    assert.equal(document.documentElement.dataset.siteTheme, 'light');
    assert.deepEqual(seenA, ['light']); assert.deepEqual(seenB, ['light']);
    const storageEvent = (key: string | null, newValue: string | null) => {
      const event = new Event('storage');
      Object.assign(event, { key, newValue }); target.dispatchEvent(event);
    };
    storageEvent('unrelated', 'dark');
    assert.equal(getSiteTheme(), 'light');
    storageEvent(PERSONAL_THEME_KEY, 'dark');
    assert.equal(getSiteTheme(), 'dark');
    storageEvent(PERSONAL_THEME_KEY, 'light');
    storageEvent(null, null);
    assert.equal(getSiteTheme(), 'dark');
    localStorage.setItem = () => { throw new Error('blocked'); };
    assert.doesNotThrow(() => setSiteTheme('light'));
    assert.equal(getSiteTheme(), 'light');
    assert.deepEqual(seenA, seenB);
    stopA(); stopB();
    const count = seenA.length;
    setSiteTheme('dark');
    assert.equal(seenA.length, count);
  } finally {
    if (previousWindow) Object.defineProperty(globalThis, 'window', previousWindow); else Reflect.deleteProperty(globalThis, 'window');
    if (previousDocument) Object.defineProperty(globalThis, 'document', previousDocument); else Reflect.deleteProperty(globalThis, 'document');
  }
});
