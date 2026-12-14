import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../auth';
import { useT } from '../i18n';
import { IssueCard } from '../components/IssueBits';
import { Explain } from '../components/ChatBot';

const VIEWS = [['open', 'vOpen'], ['resolved', 'vResolved'], ['verified', 'vVerified'], ['rejected', 'vRejected']];

export default function OfficerDesk() {
  const { user, meta } = useAuth();
  const { t, ward } = useT();
  const [view, setView] = useState('open');
  const [wardF, setWardF] = useState('');
  const [items, setItems] = useState(null);
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    setItems(null);
    const query = { queue: 1, sort: 'priority', ...(view === 'open' ? {} : { status: view }), ...(wardF ? { ward: wardF } : {}) };
    api('/issues', { query }).then((r) => setItems(r.items)).catch(() => setItems([]));
  }, [view, wardF]);

  const list = items || [];
  const overdue = list.filter((i) => i.overdue).length;
  const escalated = list.filter((i) => i.escalated).length;

  return (
    <div className="wrap page">
      <div className="label-strip">{isAdmin ? t('officer.labelAdmin') : t('officer.labelOfficer')}</div>
      <h1>{isAdmin ? t('officer.h1Admin') : t('officer.h1Officer', { ward: ward(user.ward) })}<br />{t('officer.h1b')}</h1>
      <p className="lead" style={{ maxWidth: 720 }}>{t('officer.lead')}</p>

      <div className="row between" style={{ margin: '18px 0' }}>
        <div className="tabs">
          {VIEWS.map(([v, l]) => <button key={v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>{t(`officer.${l}`)}</button>)}
        </div>
        <div className="row">
          {isAdmin && (
            <select value={wardF} onChange={(e) => setWardF(e.target.value)} style={{ width: 240 }} aria-label={t('explore.ward')}>
              <option value="">{t('officer.allWards')}</option>
              {meta.wards.map((w) => <option key={w.name} value={w.name}>{ward(w.name)}</option>)}
            </select>
          )}
          <Explain id="officer.queue" />
        </div>
      </div>

      {view === 'open' && items && (
        <>
          <div className="row" style={{ justifyContent: 'flex-end', marginBottom: 8 }}><Explain id="officer.stats" /></div>
          <div className="grid g3" style={{ marginBottom: 22 }}>
            <div className="stat"><div className="num">{list.length}</div><div className="lbl">{t('officer.openQ')}</div></div>
            <div className="stat" style={{ background: overdue ? 'var(--lilac)' : 'var(--green)' }}><div className="num">{overdue}</div><div className="lbl">{t('officer.pastDeadline')}</div></div>
            <div className="stat" style={{ background: 'var(--ink)', color: 'var(--yellow)' }}><div className="num">{escalated}</div><div className="lbl">{t('officer.escDisputed')}</div></div>
          </div>
        </>
      )}

      {items === null ? (
        <div className="loading">{t('officer.loading')}</div>
      ) : list.length === 0 ? (
        <div className="empty-state">{t('officer.empty')}</div>
      ) : (
        <div className="stack">
          {list.map((i, idx) => (
            <div key={i._id} className="queue-row">
              <div className="card flat prio" style={{ background: idx < 3 && view === 'open' ? 'var(--yellow)' : 'var(--white)' }}>
                <div className="mono" style={{ fontSize: 10, fontWeight: 700 }}>{t('officer.priority')}</div>
                <div style={{ fontFamily: 'var(--display)', fontSize: 26 }}>{i.priority}</div>
              </div>
              <IssueCard issue={i} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
