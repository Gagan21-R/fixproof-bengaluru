import { useCallback, useEffect, useState } from 'react';
import { api, CAT_COLORS } from '../api';
import { useAuth } from '../auth';
import { useT } from '../i18n';
import Scorecard from '../components/Scorecard';
import { IssueCard, StatusBadge } from '../components/IssueBits';
import { Explain } from '../components/ChatBot';

export default function AdminPanel() {
  const { meta, user: me } = useAuth();
  const T = useT();
  const { t, cat, ward, role } = T;
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [esc, setEsc] = useState([]);
  const [users, setUsers] = useState([]);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const [nf, setNf] = useState({ name: '', email: '', password: '', role: 'officer', ward: 'Koramangala' });

  const load = useCallback(async () => {
    const [s, e, u] = await Promise.all([
      api('/stats'),
      api('/issues', { query: { escalated: 1, status: 'open', sort: 'priority' } }),
      api('/admin/users'),
    ]);
    setStats(s); setEsc(e.items); setUsers(u.users);
  }, []);
  useEffect(() => { load().catch(setErr); }, [load]);

  const flash = (key, params) => { setMsg([key, params]); setErr(null); setTimeout(() => setMsg(null), 3500); };

  const runSweep = async () => {
    try {
      const r = await api('/admin/escalations/run', { method: 'POST' });
      flash('admin.sweepDone', { n: r.escalated });
      load();
    } catch (e2) { setErr(e2); }
  };

  const createStaff = async (e) => {
    e.preventDefault();
    try {
      const body = nf.role === 'officer' ? nf : { ...nf, ward: undefined };
      await api('/admin/users', { method: 'POST', body });
      flash('admin.created', { name: nf.name });
      setNf({ ...nf, name: '', email: '', password: '' });
      load();
    } catch (e2) { setErr(e2); }
  };

  const toggle = async (u) => {
    try {
      await api(`/admin/users/${u._id}`, { method: 'PATCH', body: { active: !u.active } });
      flash(u.active ? 'admin.disabledMsg' : 'admin.enabledMsg', { name: u.name });
      load();
    } catch (e2) { setErr(e2); }
  };

  if (!stats) return <div className="loading">{err ? T.err(err) : t('admin.loading')}</div>;
  const s = stats.totals;
  const maxCat = Math.max(1, ...Object.values(stats.byCategory));

  return (
    <div className="wrap page">
      <div className="label-strip">{t('admin.label')}</div>
      <h1>{t('admin.h1')}</h1>
      {msg && <div className="alert ok" style={{ marginBottom: 14 }} data-testid="ok-msg">{t(msg[0], msg[1])}</div>}
      {err && <div className="alert err" style={{ marginBottom: 14 }} data-testid="err-msg">{T.err(err)}</div>}

      <div className="row between" style={{ marginBottom: 20 }}>
        <div className="tabs">
          {[['overview', t('admin.tOverview')], ['escalations', t('admin.tEsc', { n: esc.length })], ['people', t('admin.tPeople')]].map(([k, l]) => (
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
          ))}
        </div>
        <div className="row">
          <Explain id="admin.sweep" />
          <button className="btn danger" onClick={runSweep}>{t('admin.sweep')}</button>
        </div>
      </div>

      {tab === 'overview' && (
        <>
          <div className="row" style={{ justifyContent: 'flex-end', marginBottom: 8 }}><Explain id="admin.overview" /></div>
          <div className="grid g4">
            <div className="stat"><div className="num">{s.total}</div><div className="lbl">{t('admin.total')}</div></div>
            <div className="stat" style={{ background: 'var(--yellow)' }}><div className="num">{s.open}</div><div className="lbl">{t('admin.open')}</div></div>
            <div className="stat" style={{ background: 'var(--lilac)' }}><div className="num">{s.overdue}</div><div className="lbl">{t('admin.breached')}</div></div>
            <div className="stat" style={{ background: 'var(--green)' }}><div className="num">{s.fixed}</div><div className="lbl">{t('admin.fixed')}</div></div>
          </div>
          <div className="grid g2" style={{ marginTop: 22 }}>
            <div className="card">
              <div className="card-title"><span>{t('admin.byCat')}</span></div>
              {Object.entries(stats.byCategory).sort((a, b) => b[1] - a[1]).map(([k, v]) => (
                <div key={k} className="cat-bar">
                  <span className="mono" style={{ fontSize: 12, fontWeight: 700 }}>{cat(k)}</span>
                  <div className="bar" style={{ height: 22 }}><i style={{ width: `${(100 * v) / maxCat}%`, background: CAT_COLORS[k] }} /></div>
                  <b className="mono">{v}</b>
                </div>
              ))}
            </div>
            <div className="card">
              <div className="card-title"><span>{t('admin.byStatus')}</span></div>
              {Object.entries(stats.byStatus).map(([k, v]) => (
                <div key={k} className="row between mono" style={{ borderBottom: '2px solid var(--ink)', padding: '6px 0' }}>
                  <StatusBadge status={k} /><b>{v}</b>
                </div>
              ))}
            </div>
          </div>
          <div className="section-head"><h2>{t('admin.wardAcc')}</h2></div>
          <Scorecard wards={stats.wards} />
        </>
      )}

      {tab === 'escalations' && (
        <>
          <div className="row between"><p className="lead" style={{ margin: 0 }}>{t('admin.escLead')}</p><Explain id="admin.escalations" /></div>
          <div style={{ marginTop: 18 }}>
            {esc.length === 0 ? <div className="empty-state">{t('admin.escEmpty')}</div> : <div className="grid g2">{esc.map((i) => <IssueCard key={i._id} issue={i} />)}</div>}
          </div>
        </>
      )}

      {tab === 'people' && (
        <>
          <div className="row" style={{ justifyContent: 'flex-end', marginBottom: 8 }}><Explain id="admin.people" /></div>
          <div className="split">
            <div style={{ overflowX: 'auto' }}>
              <table className="tbl">
                <thead><tr><th>{t('admin.thName')}</th><th>{t('admin.thRole')}</th><th>{t('admin.thWard')}</th><th>{t('admin.thLoad')}</th><th>{t('admin.thStatus')}</th><th /></tr></thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id} style={{ opacity: u.active ? 1 : 0.5 }}>
                      <td><b>{u.name}</b><div className="mono" style={{ fontSize: 11 }}>{u.email}</div></td>
                      <td><span className={`role-chip ${u.role}`} style={{ borderColor: 'var(--ink)' }}>{role(u.role)}</span></td>
                      <td>{u.ward ? ward(u.ward) : '—'}</td>
                      <td className="mono">{u.role === 'officer' ? u.openAssigned : u.role === 'citizen' ? t('admin.pts', { n: u.points }) : '—'}</td>
                      <td className="mono">{u.active ? t('admin.active') : t('admin.disabled')}</td>
                      <td>{String(u._id) !== String(me._id) && <button className={`btn sm ${u.active ? 'danger' : 'go'}`} onClick={() => toggle(u)}>{u.active ? t('admin.disable') : t('admin.enable')}</button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <form className="card stack" onSubmit={createStaff}>
              <div className="card-title"><span>{t('admin.staffTitle')}</span><span>{t('admin.adminOnly')}</span></div>
              <div><label htmlFor="sn">{t('admin.name')}</label><input id="sn" required value={nf.name} onChange={(e) => setNf({ ...nf, name: e.target.value })} /></div>
              <div><label htmlFor="se">{t('admin.email')}</label><input id="se" type="email" required value={nf.email} onChange={(e) => setNf({ ...nf, email: e.target.value })} /></div>
              <div><label htmlFor="sp">{t('admin.tempPw')}</label><input id="sp" required minLength={8} value={nf.password} onChange={(e) => setNf({ ...nf, password: e.target.value })} /></div>
              <div className="grid g2">
                <div><label htmlFor="sr">{t('admin.role')}</label><select id="sr" value={nf.role} onChange={(e) => setNf({ ...nf, role: e.target.value })}><option value="officer">{role('officer')}</option><option value="admin">{role('admin')}</option></select></div>
                {nf.role === 'officer' && <div><label htmlFor="sw">{t('admin.ward')}</label><select id="sw" value={nf.ward} onChange={(e) => setNf({ ...nf, ward: e.target.value })}>{meta.wards.map((w) => <option key={w.name} value={w.name}>{ward(w.name)}</option>)}</select></div>}
              </div>
              <button className="btn primary full">{t('admin.createBtn')}</button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
