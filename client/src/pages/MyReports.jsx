import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { useT } from '../i18n';
import { IssueCard, OPEN } from '../components/IssueBits';
import { Explain } from '../components/ChatBot';

export default function MyReports() {
  const { user } = useAuth();
  const { t } = useT();
  const [items, setItems] = useState(null);

  useEffect(() => {
    api('/issues', { query: { mine: 1 } }).then((r) => setItems(r.items)).catch(() => setItems([]));
  }, []);

  const needsVerify = (items || []).filter((i) => i.status === 'resolved');
  const count = (pred) => (items || []).filter(pred).length;

  return (
    <div className="wrap page">
      <div className="row between" style={{ alignItems: 'flex-end' }}>
        <div>
          <div className="label-strip">{t('me.label')}</div>
          <h1 style={{ marginBottom: 0 }}>{t('me.hello', { name: user.name.split(' ')[0] })}</h1>
        </div>
        <Link to="/report" className="btn primary big">{t('me.report')}</Link>
      </div>

      <div className="row" style={{ justifyContent: 'flex-end', marginTop: 20 }}><Explain id="me.stats" /></div>
      <div className="grid g4" style={{ marginTop: 8 }}>
        <div className="stat" style={{ background: 'var(--yellow)' }}><div className="num">{user.points}</div><div className="lbl">{t('me.points')}</div></div>
        <div className="stat"><div className="num">{count(() => true)}</div><div className="lbl">{t('me.myReports')}</div></div>
        <div className="stat"><div className="num">{count((i) => OPEN.includes(i.status))}</div><div className="lbl">{t('me.stillOpen')}</div></div>
        <div className="stat" style={{ background: 'var(--green)' }}><div className="num">{count((i) => i.status === 'verified')}</div><div className="lbl">{t('me.fixedVerified')}</div></div>
      </div>

      {needsVerify.length > 0 && (
        <div className="card lilac" style={{ marginTop: 28 }} data-testid="verify-callout">
          <span className="sticker" style={{ background: 'var(--yellow)', color: 'var(--ink)' }}>{t('me.actionNeeded')}</span>
          <div className="row between"><h2>{t('me.waiting', { n: needsVerify.length })}</h2><Explain id="me.verify" /></div>
          <p style={{ marginTop: 0 }}>{t('me.waitingBody')}</p>
          <div className="grid g2">{needsVerify.map((i) => <IssueCard key={i._id} issue={i} />)}</div>
        </div>
      )}

      <div className="section-head"><h2>{t('me.myReports')}</h2><Explain id="me.list" /></div>
      {items === null ? (
        <div className="loading">{t('common.loading')}</div>
      ) : items.length === 0 ? (
        <div className="empty-state">{t('me.empty')} <Link to="/report">{t('me.emptyLink')}</Link></div>
      ) : (
        <div className="grid g2">{items.map((i) => <IssueCard key={i._id} issue={i} />)}</div>
      )}
    </div>
  );
}
