import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useT } from '../i18n';
import { useAuth } from '../auth';

/*
 * FIXBOT: a rule-based explainer that works fully offline. Answers are keys into
 * the language dictionaries, so the whole conversation re-renders in whatever
 * language is selected, including past messages.
 */

// Keywords in all three languages, matched as substrings of the lower-cased question.
const KEYWORDS = {
  what: ['what is fixproof', 'fixproof', 'about', 'purpose', 'this app', 'फिक्सप्रूफ', 'ऐप', 'ಆ್ಯಪ್'],
  roles: ['role', 'who can', 'officer', 'admin', 'citizen', 'भूमिका', 'कौन', 'अधिकारी', 'एडमिन', 'ಪಾತ್ರ', 'ಯಾರು', 'ಅಧಿಕಾರಿ', 'ಆಡಳಿತ'],
  howReport: ['report', 'complain', 'complaint', 'file', 'submit', 'how do i', 'शिकायत', 'दर्ज', 'ದೂರು', 'ಸಲ್ಲಿಸ'],
  sla: ['sla', 'deadline', 'how long', 'hours', 'due', 'countdown', 'समय', 'सीमा', 'घंटे', 'ಗಡುವು', 'ಸಮಯ', 'ಗಂಟೆ'],
  escalation: ['escalat', 'gba', 'late', 'breach', 'एस्केलेट', 'ರವಾನೆ', 'ಮೀರಿ'],
  photo: ['photo', 'proof', 'picture', 'image', 'closure', 'close', 'फ़ोटो', 'फोटो', 'सबूत', 'बंद', 'ಫೋಟೋ', 'ಸಾಕ್ಷಿ', 'ಮುಚ್ಚ'],
  verify: ['verify', 'confirm', 'reopen', 'dispute', 'not fixed', 'पुष्टि', 'विवाद', 'फिर से', 'ದೃಢೀಕ', 'ಆಕ್ಷೇಪ', 'ಮರು ತೆರೆ'],
  grade: ['grade', 'score', 'report card', 'rank', 'ward', 'ग्रेड', 'स्कोर', 'वार्ड', 'ಶ್ರೇಣಿ', 'ವಾರ್ಡ್'],
  duplicate: ['duplicate', 'same issue', 'already reported', 'nearby', '75', 'दोहराव', 'पहले से', 'ಪುನರಾವರ್ತ', 'ಈಗಾಗಲೇ'],
  points: ['point', 'reward', 'civic points', 'अंक', 'ಅಂಕಗಳು', 'ಅಂಕ'],
  priority: ['priority', 'urgent', 'order', 'queue', 'sort', 'upvote', '+1', 'प्राथमिकता', 'ज़रूरी', 'कतार', 'समर्थन', 'ಆದ್ಯತೆ', 'ತುರ್ತು', 'ಸರತಿ', 'ಬೆಂಬಲ'],
  privacy: ['privacy', 'private', 'safe', 'secure', 'security', 'data', 'email', 'सुरक्षित', 'डेटा', 'ईमेल', 'ಸುರಕ್ಷಿತ', 'ಮಾಹಿತಿ', 'ಇಮೇಲ್'],
  language: ['language', 'hindi', 'kannada', 'english', 'translate', 'भाषा', 'हिन्दी', 'हिंदी', 'कन्नड़', 'ಭಾಷೆ', 'ಕನ್ನಡ', 'ಹಿಂದಿ'],
  demo: ['demo', 'account', 'login', 'log in', 'sign in', 'password', 'डेमो', 'खाता', 'लॉग इन', 'पासवर्ड', 'ಡೆಮೊ', 'ಖಾತೆ', 'ಲಾಗಿನ್', 'ಪಾಸ್‌ವರ್ಡ್'],
  mapUse: ['map', 'zoom', 'pin', 'scroll', 'location', 'नक्शा', 'नक्शे', 'ज़ूम', 'पिन', 'ನಕ್ಷೆ', 'ಜೂಮ್', 'ಪಿನ್', 'ಸ್ಥಳ'],
};
const GREET = ['hi', 'hello', 'hey', 'namaste', 'namaskara', 'नमस्ते', 'नमस्कार', 'ನಮಸ್ಕಾರ', 'ಹಲೋ'];
const THIS_PAGE = ['this page', 'explain', 'here', 'यह पेज', 'समझाओ', 'समझाएँ', 'ಈ ಪುಟ', 'ವಿವರಿಸು'];

// Section ids per page, used by "explain this page".
const PAGE_SECTIONS = {
  home: ['home.hero', 'home.stats', 'home.how', 'home.hot', 'home.score'],
  explore: ['explore.filters', 'explore.map', 'explore.list'],
  detail: ['detail.photos', 'detail.sla', 'detail.support', 'detail.verify', 'detail.actions', 'detail.trail'],
  report: ['report.map', 'report.form'],
  me: ['me.stats', 'me.verify', 'me.list'],
  officer: ['officer.stats', 'officer.queue'],
  admin: ['admin.overview', 'admin.escalations', 'admin.people', 'admin.sweep'],
  login: ['auth.login'],
  register: ['auth.register'],
  other: [],
};
const PAGE_TOPICS = {
  home: ['what', 'howReport', 'grade', 'roles'],
  explore: ['mapUse', 'sla', 'escalation', 'grade'],
  detail: ['photo', 'verify', 'sla', 'priority'],
  report: ['howReport', 'duplicate', 'sla', 'points'],
  me: ['verify', 'points', 'sla'],
  officer: ['priority', 'photo', 'escalation', 'sla'],
  admin: ['escalation', 'grade', 'roles', 'priority'],
  login: ['demo', 'roles', 'privacy'],
  register: ['roles', 'privacy', 'points'],
  other: ['what', 'roles', 'howReport'],
};

export function pageOf(pathname) {
  if (pathname === '/') return 'home';
  if (pathname.startsWith('/explore')) return 'explore';
  if (pathname.startsWith('/issues/')) return 'detail';
  if (pathname.startsWith('/report')) return 'report';
  if (pathname.startsWith('/me')) return 'me';
  if (pathname.startsWith('/officer')) return 'officer';
  if (pathname.startsWith('/admin')) return 'admin';
  if (pathname.startsWith('/login')) return 'login';
  if (pathname.startsWith('/register')) return 'register';
  return 'other';
}

function answer(text, page) {
  const q = text.toLowerCase().trim();
  if (!q) return null;
  if (GREET.some((g) => q === g || q.startsWith(`${g} `) || q.startsWith(`${g}!`))) return { kind: 'hello' };
  let best = null;
  let bestScore = 0;
  for (const [topic, words] of Object.entries(KEYWORDS)) {
    const score = words.reduce((s, w) => (q.includes(w) ? s + 100 + w.length : s), 0);
    if (score > bestScore) { best = topic; bestScore = score; }
  }
  if (best) return { kind: 'topic', id: best };
  if (THIS_PAGE.some((w) => q.includes(w))) return { kind: 'page', page };
  return { kind: 'fallback' };
}

const ChatCtx = createContext(null);

export function ChatProvider({ children }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{ from: 'bot', kind: 'hello' }]);
  const push = useCallback((...m) => setMsgs((prev) => [...prev, ...m].slice(-40)), []);

  const explain = useCallback((section) => {
    setOpen(true);
    push({ from: 'user', kind: 'explainReq', section }, { from: 'bot', kind: 'section', section });
  }, [push]);

  return <ChatCtx.Provider value={{ open, setOpen, msgs, push, explain }}>{children}</ChatCtx.Provider>;
}

export const useChat = () => useContext(ChatCtx);

/** Small "? Explain" button placed in every section; opens FIXBOT with that section's explanation. */
export function Explain({ id, light }) {
  const { explain } = useChat();
  const { t } = useT();
  return (
    <button type="button" className={`explain-btn${light ? ' light' : ''}`} onClick={(e) => { e.preventDefault(); e.stopPropagation(); explain(id); }} data-testid={`explain-${id}`} title={t('bot.explainThis')}>
      ? {t('common.explain')}
    </button>
  );
}

function sectionTitle(t, id) {
  const [page] = id.split('.');
  const map = { auth: id === 'auth.register' ? 'register' : 'login' };
  return t(`bot.pages.${map[page] || page}`);
}

function BotText({ m }) {
  const { t, section } = useT();
  switch (m.kind) {
    case 'hello':
      return <p>{t('bot.hello')}</p>;
    case 'topic':
      return <p>{t(`bot.topics.${m.id}.a`)}</p>;
    case 'section':
      return <p><b>{sectionTitle(t, m.section)}:</b> {section(m.section)}</p>;
    case 'page': {
      const ids = PAGE_SECTIONS[m.page] || [];
      if (!ids.length) return <p>{t('bot.topics.what.a')}</p>;
      return (
        <ul>
          {ids.map((id) => <li key={id}>{section(id)}</li>)}
        </ul>
      );
    }
    case 'fallback':
      return <p>{t('bot.fallback')}</p>;
    default:
      return null;
  }
}

function UserText({ m }) {
  const { t } = useT();
  if (m.kind === 'explainReq') return <p>{t('bot.explainThis')}: {sectionTitle(t, m.section)}</p>;
  if (m.kind === 'topicReq') return <p>{t(`bot.topics.${m.id}.q`)}</p>;
  if (m.kind === 'pageReq') return <p>{t('bot.explainThis')}: {t(`bot.pages.${m.page}`)}</p>;
  return <p>{m.text}</p>;
}

export default function ChatBot() {
  const { open, setOpen, msgs, push } = useChat();
  const { t } = useT();
  const { user } = useAuth();
  const { pathname } = useLocation();
  const page = pageOf(pathname);
  const [text, setText] = useState('');
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ block: 'end' });
  }, [msgs, open]);
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);

  const ask = (e) => {
    e.preventDefault();
    const q = text.trim();
    if (!q) return;
    push({ from: 'user', kind: 'text', text: q }, { from: 'bot', ...answer(q, page) });
    setText('');
  };
  const askTopic = (id) => push({ from: 'user', kind: 'topicReq', id }, { from: 'bot', kind: 'topic', id });
  const askPage = () => push({ from: 'user', kind: 'pageReq', page }, { from: 'bot', kind: 'page', page });

  let topics = PAGE_TOPICS[page];
  if (!user && !topics.includes('demo')) topics = [...topics, 'demo'];
  const last = msgs[msgs.length - 1];
  const chips = last?.kind === 'fallback' ? Object.keys(KEYWORDS) : [...topics, 'language'];

  return (
    <>
      {!open && (
        <button type="button" className="bot-launch" onClick={() => setOpen(true)} data-testid="bot-launch" aria-label={t('bot.open')}>
          <span className="bot-face">?!</span>
          <span>{t('bot.open')}</span>
        </button>
      )}
      {open && (
        <aside className="bot" role="dialog" aria-label={t('bot.name')} data-testid="bot">
          <header className="bot-head">
            <div>
              <b>{t('bot.name')}</b>
              <small>{t('bot.youAreOn', { page: t(`bot.pages.${page}`) })}</small>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label={t('bot.close')}>✕</button>
          </header>
          <div className="bot-body" data-testid="bot-body">
            {msgs.map((m, i) => (
              <div key={i} className={`bot-msg from-${m.from}`}>
                {m.from === 'bot' ? <BotText m={m} /> : <UserText m={m} />}
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <div className="bot-chips">
            <span className="mono">{t('bot.suggest')}</span>
            {PAGE_SECTIONS[page]?.length > 0 && (
              <button type="button" className="chip hot" onClick={askPage}>{t('bot.explainThis')}</button>
            )}
            {chips.map((id) => (
              <button type="button" key={id} className="chip" onClick={() => askTopic(id)}>{t(`bot.topics.${id}.q`)}</button>
            ))}
          </div>
          <form className="bot-input" onSubmit={ask}>
            <input ref={inputRef} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('bot.placeholder')} data-testid="bot-input" />
            <button type="submit" className="btn sm primary">{t('bot.send')}</button>
          </form>
        </aside>
      )}
    </>
  );
}
