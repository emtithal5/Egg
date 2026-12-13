import { useEffect, useState } from 'react';
import { api } from './api.js';
import { DEFAULT_SETTINGS, publicSettings } from '../core/defaults.js';

export function applyTheme(theme) {
  const root = document.documentElement;
  for (const [k, v] of Object.entries(theme || {})) root.style.setProperty(`--${k}`, v);
}

export function useSettings() {
  const [state, setState] = useState({ settings: publicSettings(DEFAULT_SETTINGS), open: true, loaded: false });
  useEffect(() => {
    api('settings').then((d) => {
      applyTheme(d.settings.theme);
      document.title = `${d.settings.siteTitle} | ${d.settings.siteSubtitle}`;
      setState({ settings: d.settings, open: d.open, loaded: true });
    }).catch(() => setState((s) => ({ ...s, loaded: true })));
  }, []);
  return state;
}
