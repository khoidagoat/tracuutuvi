import { PERSONAL_THEME_KEY, savePersonalTheme } from './tuvi-current-birth';
import type { ChartTheme } from './tuviTypes';

const THEME_EVENT = 'huyen-co-theme-change';
export const SITE_THEME_INIT_SCRIPT = `try{document.documentElement.dataset.siteTheme=localStorage.getItem('${PERSONAL_THEME_KEY}')==='light'?'light':'dark'}catch{document.documentElement.dataset.siteTheme='dark'}`;

export function getSiteTheme(): ChartTheme {
  return typeof document !== 'undefined' && document.documentElement.dataset.siteTheme === 'light' ? 'light' : 'dark';
}
export function getServerTheme(): ChartTheme { return 'dark'; }

export function setSiteTheme(theme: ChartTheme) {
  if (typeof window === 'undefined') return;
  document.documentElement.dataset.siteTheme = theme;
  savePersonalTheme(theme);
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function subscribeSiteTheme(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== PERSONAL_THEME_KEY && event.key !== null) return;
    document.documentElement.dataset.siteTheme = event.newValue === 'light' ? 'light' : 'dark';
    onChange();
  };
  window.addEventListener(THEME_EVENT, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener('storage', onStorage);
  };
}
