import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { homeFor, useAuth } from '../auth';
import { useT } from '../i18n';
import { Explain } from '../components/ChatBot';

const DEMO = [
  ['citizen', 'ananya@demo.in', 'Citizen@1234'],
  ['officer', 'officer.koramangala@fixproof.in', 'Officer@1234'],
  ['admin', 'admin@fixproof.in', 'Admin@1234'],
];

export function Login() {
  const { login, user } = useAuth();
  const T = useT();
  const { t, role } = T;
  const nav = useNavigate();
  const loc = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={homeFor(user)} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const u = await login(email, password);
      nav(loc.state?.from || homeFor(u), { replace: true });
    } catch (e2) {
      setErr(e2);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="wrap page">
      <div className="grid g2" style={{ alignItems: 'start' }}>
        <div>
          <div className="label-strip">{t('auth.loginLabel')}</div>
          <h1>{t('auth.loginH')}</h1>
          <p className="lead" style={{ fontSize: 18 }}>{t('auth.loginLead')}</p>
          <div className="card yellow demo-creds">
            <div className="card-title"><span>{t('auth.demo')}</span><span>{t('auth.clickFill')}</span></div>
            {DEMO.map(([r, e, p]) => (
              <button key={e} type="button" className="btn sm" onClick={() => { setEmail(e); setPassword(p); }}>{role(r)}</button>
            ))}
            <p style={{ marginBottom: 0 }}>{t('auth.demoNote')}</p>
          </div>
        </div>
        <form className="card stack" onSubmit={submit}>
          <div className="card-title"><span>{t('auth.creds')}</span><Explain id="auth.login" light /></div>
          <div><label htmlFor="email">{t('auth.email')}</label><input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" /></div>
          <div><label htmlFor="password">{t('auth.password')}</label><input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></div>
          {err && <div className="alert err" data-testid="err-msg">{T.err(err)}</div>}
          <button className="btn primary big full" disabled={busy}>{busy ? t('auth.checking') : t('auth.loginBtn')}</button>
          <p className="mono" style={{ margin: 0, fontSize: 13 }}>{t('auth.newCitizen')} <Link to="/register">{t('auth.createAcc')}</Link></p>
        </form>
      </div>
    </div>
  );
}

export function Register() {
  const { register, user } = useAuth();
  const T = useT();
  const { t } = T;
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={homeFor(user)} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      await register(f.name, f.email, f.password);
      nav('/report');
    } catch (e2) {
      setErr(e2);
    } finally {
      setBusy(false);
    }
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <div className="wrap page">
      <div className="grid g2" style={{ alignItems: 'start' }}>
        <div>
          <div className="label-strip">{t('auth.regLabel')}</div>
          <h1>{t('auth.regH')}</h1>
          <p className="lead" style={{ fontSize: 18 }}>{t('auth.regLead')}</p>
        </div>
        <form className="card stack" onSubmit={submit}>
          <div className="card-title"><span>{t('auth.newCit')}</span><Explain id="auth.register" light /></div>
          <div><label htmlFor="name">{t('auth.name')}</label><input id="name" required minLength={2} value={f.name} onChange={set('name')} /></div>
          <div><label htmlFor="remail">{t('auth.email')}</label><input id="remail" type="email" required value={f.email} onChange={set('email')} /></div>
          <div>
            <label htmlFor="rpass">{t('auth.password')}</label>
            <input id="rpass" type="password" required minLength={8} value={f.password} onChange={set('password')} autoComplete="new-password" />
            <div className="mono muted" style={{ fontSize: 12, marginTop: 4 }}>{t('auth.pwHint')}</div>
          </div>
          {err && <div className="alert err" data-testid="err-msg">{T.err(err)}</div>}
          <button className="btn primary big full" disabled={busy}>{busy ? t('auth.creating') : t('auth.createBtn')}</button>
          <p className="mono" style={{ margin: 0, fontSize: 13 }}>{t('auth.have')} <Link to="/login">{t('auth.loginLink')}</Link></p>
        </form>
      </div>
    </div>
  );
}
