import { useEffect, useEffectEvent, useRef } from 'react';

// A normal visit starts empty, even when the browser has a saved chart.
// Keep explicit share links and browser history navigation working.
export function useSharedChart(restore: (search: string) => void) {
  const lastSearch = useRef('');
  const read = useEffectEvent(restore);
  useEffect(() => {
    let frame = 0;
    const refresh = () => {
      lastSearch.current = window.location.search;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => read(window.location.search));
    };
    // In-page links also emit popstate. They must not clear a reading.
    const onPop = () => {
      if (lastSearch.current !== window.location.search) refresh();
    };
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) refresh();
    };
    refresh();
    window.addEventListener('popstate', onPop);
    window.addEventListener('pageshow', onShow);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('pageshow', onShow);
    };
  }, []);

  return function clearSharedBirthQuery() {
    const url = new URL(window.location.href);
    const keys = url.searchParams.has('dob')
      ? ['name', 'dob', 'calendar', 'gender', 'hour', 'year', 'leap', 'hm']
      : ['n1', 'd1', 'c1', 'g1', 'h1', 'l1', 'n2', 'd2', 'c2', 'g2', 'h2', 'l2', 'y'];
    if (!url.searchParams.has('dob') && !url.searchParams.has('d1') && !url.searchParams.has('d2')) return;
    for (const key of keys) url.searchParams.delete(key);
    window.history.replaceState(null, '', url);
    lastSearch.current = url.search;
  };
}
