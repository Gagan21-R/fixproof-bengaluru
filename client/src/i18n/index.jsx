import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import en from './en';
import hi from './hi';
import kn from './kn';

export const DICTS = { en, hi, kn };
export const LANGS = [
  ['en', 'EN', 'English'],
  ['hi', 'हि', 'हिन्दी'],
  ['kn', 'ಕ', 'ಕನ್ನಡ'],
];
const LOCALE = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN' };
const KEY = 'fixproof_lang';

const get = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
const fill = (s, params) => (params ? s.replace(/\{(\w+)\}/g, (m, k) => (params[k] ?? m)) : s);

const LangCtx = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    const saved = typeof localStorage !== 'undefined' && localStorage.getItem(KEY);
    return DICTS[saved] ? saved : 'en';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
  }, [lang]);

  const setLang = useCallback((l) => {
    if (!DICTS[l]) return;
    localStorage.setItem(KEY, l);
    setLangState(l);
  }, []);

  const value = useMemo(() => {
    const dict = DICTS[lang];
    /** Translate a dotted key, falling back to English, then to the key itself. */
    const t = (key, params) => {
      const s = get(dict, key) ?? get(en, key);
      return typeof s === 'string' ? fill(s, params) : s ?? key;
    };
    /** Exact-key lookup with no dotted path (keys that contain dots or spaces). */
    const tk = (section, key) => dict[section]?.[key] ?? en[section]?.[key];
    const section = (id) => dict.bot.sections[id] ?? en.bot.sections[id] ?? id;
    const ward = (name) => (name ? tk('ward', name) || name : '');
    const cat = (k) => tk('cat', k) || k;
    const status = (s) => tk('status', s) || s;
    const role = (r) => tk('roles', r) || r;
    /** Localised user-content field of an issue, when a translation exists. */
    const loc = (issue, field) => (lang !== 'en' && issue?.i18n?.[lang]?.[field]) || issue?.[field] || '';
    const date = (d) => new Date(d).toLocaleString(LOCALE[lang], { dateStyle: 'medium', timeStyle: 'short' });
    const num = (n) => Number(n).toLocaleString(LOCALE[lang]);

    const ago = (d) => {
      const s = (Date.now() - new Date(d)) / 1000;
      if (s < 60) return t('time.justNow');
      if (s < 3600) return t('time.mAgo', { n: Math.floor(s / 60) });
      if (s < 86400) return t('time.hAgo', { n: Math.floor(s / 3600) });
      return t('time.dAgo', { n: Math.floor(s / 86400) });
    };
    const timeLeft = (due) => {
      const ms = new Date(due) - Date.now();
      const abs = Math.abs(ms);
      const h = Math.floor(abs / 36e5);
      const d = Math.floor(h / 24);
      const txt = d >= 1 ? t('time.dh', { d, h: h % 24 }) : t('time.hm', { h, m: Math.floor((abs % 36e5) / 6e4) });
      return { overdue: ms < 0, txt };
    };
    /** Turn an API error into a message in the current language. */
    const err = (e) => {
      if (!e) return '';
      if (e.network) return t('err.network');
      const exact = tk('err', e.message);
      if (exact) return exact;
      const field = e.details?.[0]?.field;
      if (field) return lang === 'en' ? e.message : t('err.validation', { field: tk('field', field) || field });
      return lang === 'en' ? e.message || t('err.generic') : t('err.generic');
    };
    return { lang, setLang, t, section, ward, cat, status, role, loc, date, num, ago, timeLeft, err, dict };
  }, [lang, setLang]);

  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export const useT = () => useContext(LangCtx);

export function LangSwitch() {
  const { lang, setLang, t } = useT();
  return (
    <div className="lang-switch" role="group" aria-label={t('common.language')}>
      {LANGS.map(([k, short, full]) => (
        <button key={k} type="button" className={lang === k ? 'on' : ''} title={full} aria-pressed={lang === k} onClick={() => setLang(k)} data-testid={`lang-${k}`}>
          {short}
        </button>
      ))}
    </div>
  );
}
