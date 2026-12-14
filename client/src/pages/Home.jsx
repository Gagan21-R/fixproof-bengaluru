import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { useT } from '../i18n';
import Scorecard from '../components/Scorecard';
import { IssueCard } from '../components/IssueBits';
import { Explain } from '../components/ChatBot';

export default function Home() {
  const { user } = useAuth();
  const { t } = useT();
  const [stats, setStats] = useState(null);
  const [hot, setHot] = useState([]);

  useEffect(() => {
    api('/stats').then(setStats).catch(() => {});
    api('/issues', { query: { status: 'open', sort: 'top', limit: 6 } }).then((r) => setHot(r.items.slice(0, 4))).catch(() => {});
  }, []);

  const s = stats?.totals;
  const tickerItems = s
    ? [
        <>{t('home.tOpen')} <b>{s.open}</b></>,
        <>{t('home.tBreached')} <b>{s.overdue}</b></>,
        <>{t('home.tFixed')} <b>{s.fixed}</b></>,
        <>{t('home.tVerified')} <b>{s.verified}</b></>,
        <>{t('home.tEscalated')} <b>{s.escalated}</b></>,
        <>{t('home.tRule')}</>,
      ]
    : [];

  return (
    <>
      <div className="ticker" aria-label="live stats">
        <div className="ticker-inner">
          {[...tickerItems, ...tickerItems].map((x, i) => <span key={i}>■ {x}</span>)}
        </div>
      </div>

      <section className="hero">
        <div className="wrap">
          <div className="hero-l">
            <div className="row" style={{ gap: 10, marginBottom: 14 }}>
              <div className="label-strip" style={{ margin: 0 }}>{t('home.label')}</div>
              <Explain id="home.hero" />
            </div>
            <h1>
              {t('home.h1a')} <span className="strike">{t('home.strike')}</span> <span className="hl">{t('home.hl')}</span> {t('home.h1b')}
            </h1>
            <p className="lead">
              {t('home.lead1')}<b>{t('home.leadB1')}</b>{t('home.lead2')}<b>{t('home.leadB2')}</b>{t('home.lead3')}
            </p>
            <div className="row" style={{ marginTop: 22 }}>
              {user?.role === 'citizen' || !user ? (
                <Link to={user ? '/report' : '/register'} className="btn primary big">{t('home.ctaReport')}</Link>
              ) : null}
              <Link to="/explore" className="btn big">{t('home.ctaMap')}</Link>
            </div>
          </div>
          <div className="hero-r">
            <div>
              <div className="mono upper" style={{ fontWeight: 700 }}>{t('home.whyLabel')}</div>
              <h2 style={{ marginTop: 8 }}>{t('home.whyTitle')}</h2>
            </div>
            <div className="quote">{t('home.quote1')}</div>
            <div className="quote">{t('home.quote2')}</div>
          </div>
        </div>
      </section>

      <div className="wrap page">
        {s && (
          <>
            <div className="row" style={{ justifyContent: 'flex-end', marginBottom: 8 }}><Explain id="home.stats" /></div>
            <div className="grid g4">
              <div className="stat"><div className="num">{s.total}</div><div className="lbl">{t('home.sTotal')}</div></div>
              <div className="stat" style={{ background: 'var(--lilac)' }}><div className="num">{s.overdue}</div><div className="lbl">{t('home.sBreached')}</div></div>
              <div className="stat" style={{ background: 'var(--green)' }}><div className="num">{s.verified}</div><div className="lbl">{t('home.sVerified')}</div></div>
              <div className="stat" style={{ background: 'var(--yellow)' }}><div className="num">{s.escalated}</div><div className="lbl">{t('home.sEscalated')}</div></div>
            </div>
          </>
        )}

        <div className="section-head"><h2>{t('home.howTitle')}</h2><div className="row"><span className="mono upper">{t('home.howSub')}</span><Explain id="home.how" /></div></div>
        <div className="grid g4 steps">
          {[1, 2, 3, 4].map((n) => (
            <div className="step" key={n}><h3>{t(`home.s${n}t`)}</h3><p>{t(`home.s${n}b`)}</p></div>
          ))}
        </div>

        {hot.length > 0 && (
          <>
            <div className="section-head"><h2>{t('home.hotTitle')}</h2><div className="row"><Explain id="home.hot" /><Link to="/explore" className="btn sm">{t('home.seeAll')}</Link></div></div>
            <div className="grid g2">{hot.map((i) => <IssueCard key={i._id} issue={i} />)}</div>
          </>
        )}

        {stats && (
          <>
            <div className="section-head"><h2>{t('home.scoreTitle')}</h2><div className="row"><span className="mono upper">{t('home.scoreSub')}</span><Explain id="home.score" /></div></div>
            <Scorecard wards={stats.wards} />
            <p className="mono muted" style={{ fontSize: 12 }}>{t('home.scoreNote')}</p>
          </>
        )}
      </div>
    </>
  );
}
