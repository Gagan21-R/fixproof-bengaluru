import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { LangSwitch, useT } from '../i18n';

export default function Nav() {
  const { user, logout } = useAuth();
  const { t, role, ward } = useT();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [pathname]);

  return (
    <header className="nav">
      <div className="wrap">
        <Link to="/" className="logo">
          <span className="logo-box">F!</span>
          <span className="logo-text">
            FIXPROOF<small>{t('common.city')}</small>
          </span>
        </Link>
        <button type="button" className="nav-burger" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>☰</button>
        <div className={`nav-collapse${menu ? ' open' : ''}`}>
          <nav className="nav-links">
            <NavLink to="/explore">{t('nav.map')}</NavLink>
            {user?.role === 'citizen' && (
              <>
                <NavLink to="/report">{t('nav.report')}</NavLink>
                <NavLink to="/me">{t('nav.mine')}</NavLink>
              </>
            )}
            {user?.role === 'officer' && <NavLink to="/officer">{t('nav.desk')}</NavLink>}
            {user?.role === 'admin' && (
              <>
                <NavLink to="/admin">{t('nav.control')}</NavLink>
                <NavLink to="/officer">{t('nav.queues')}</NavLink>
              </>
            )}
          </nav>
          <div className="nav-user">
            <LangSwitch />
            {user ? (
              <>
                <span className={`role-chip ${user.role}`} title={user.name}>{role(user.role)}{user.ward ? ` · ${ward(user.ward)}` : ''}</span>
                <button className="btn sm" onClick={() => { logout(); nav('/'); }}>{t('common.logout')}</button>
              </>
            ) : (
              <>
                <Link className="btn sm" to="/login">{t('common.login')}</Link>
                <Link className="btn sm primary" to="/register">{t('common.join')}</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
