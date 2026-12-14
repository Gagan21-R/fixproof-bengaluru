import { useEffect, useState } from 'react';
import { api, CAT_COLORS } from '../api';
import { useAuth } from '../auth';
import { useT } from '../i18n';
import { IssuesMap } from '../components/Maps';
import { IssueCard } from '../components/IssueBits';
import { Explain } from '../components/ChatBot';

const CATS = ['pothole', 'garbage', 'streetlight', 'waterlogging', 'footpath', 'water_leak'];

export default function Explore() {
  const { meta } = useAuth();
  const { t, ward, cat } = useT();
  const [f, setF] = useState({ ward: '', category: '', status: 'open', q: '', sort: 'new' });
  const [items, setItems] = useState(null);
  const [active, setActive] = useState(null);

  useEffect(() => {
    const tm = setTimeout(() => {
      api('/issues', { query: f }).then((r) => setItems(r.items)).catch(() => setItems([]));
    }, 200);
    return () => clearTimeout(tm);
  }, [f]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <div className="wrap page">
      <div className="row between" style={{ alignItems: 'flex-end' }}>
        <div>
          <div className="label-strip">{t('explore.label')}</div>
          <h1 style={{ marginBottom: 0 }}>{t('explore.h1a')}<br />{t('explore.h1b')}</h1>
        </div>
        <div className="tabs" role="tablist">
          {[['open', 'tOpen'], ['resolved,verified', 'tFixed'], ['reopened', 'tDisputed'], ['', 'tAll']].map(([v, l]) => (
            <button key={l} className={f.status === v ? 'on' : ''} onClick={() => setF({ ...f, status: v })}>{t(`explore.${l}`)}</button>
          ))}
        </div>
      </div>

      <div className="row" style={{ justifyContent: 'flex-end', marginTop: 18 }}><Explain id="explore.filters" /></div>
      <div className="grid g4" style={{ margin: '8px 0 22px' }}>
        <div><label htmlFor="q">{t('explore.search')}</label><input id="q" placeholder={t('explore.searchPh')} value={f.q} onChange={set('q')} /></div>
        <div>
          <label htmlFor="fw">{t('explore.ward')}</label>
          <select id="fw" value={f.ward} onChange={set('ward')}>
            <option value="">{t('explore.allWards')}</option>
            {meta.wards.map((w) => <option key={w.name} value={w.name}>{ward(w.name)}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="fc">{t('explore.category')}</label>
          <select id="fc" value={f.category} onChange={set('category')}>
            <option value="">{t('explore.allCats')}</option>
            {CATS.map((k) => <option key={k} value={k}>{cat(k)}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="fs">{t('explore.sort')}</label>
          <select id="fs" value={f.sort} onChange={set('sort')}>
            <option value="new">{t('explore.sNew')}</option>
            <option value="top">{t('explore.sTop')}</option>
            <option value="priority">{t('explore.sPriority')}</option>
          </select>
        </div>
      </div>

      <div className="pill-filter mono" style={{ fontSize: 12, fontWeight: 700, marginBottom: 14 }}>
        {CATS.map((k) => (
          <button type="button" key={k} className={`legend-btn${f.category === k ? ' on' : ''}`} onClick={() => setF({ ...f, category: f.category === k ? '' : k })}>
            <span className="cat-dot" style={{ background: CAT_COLORS[k] }} />{cat(k)}
          </button>
        ))}
        <span>◇ {t('explore.legendFixed')}</span>
      </div>

      {items === null ? (
        <div className="loading">{t('explore.loading')}</div>
      ) : (
        <div className="split">
          <div className="sticky-map">
            <div className="row between" style={{ marginBottom: 8 }}><span className="mono muted" style={{ fontSize: 12 }}>{t('map.scrollHint')}</span><Explain id="explore.map" /></div>
            <IssuesMap issues={items} height={600} activeId={active} onWardClick={(w) => setF((cur) => ({ ...cur, ward: cur.ward === w ? '' : w }))} />
          </div>
          <div>
            <div className="card-title" style={{ margin: 0, border: 'var(--b)', borderBottom: 0 }}>
              <span>{t('explore.count', { n: items.length })}</span>
              <span className="row" style={{ gap: 8 }}><span className="hide-sm">{t('explore.hint')}</span><Explain id="explore.list" light /></span>
            </div>
            <div className="stack list-scroll">
              {items.length === 0 && <div className="empty-state">{t('explore.empty')}</div>}
              {items.map((i) => <IssueCard key={i._id} issue={i} onHover={setActive} />)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
