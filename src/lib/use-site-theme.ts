'use client';

import { useSyncExternalStore } from 'react';
import { getServerTheme, getSiteTheme, setSiteTheme, subscribeSiteTheme } from './tuvi-site-theme';

export function useSiteTheme() {
  const theme = useSyncExternalStore(subscribeSiteTheme, getSiteTheme, getServerTheme);
  return { theme, setTheme: setSiteTheme };
}
