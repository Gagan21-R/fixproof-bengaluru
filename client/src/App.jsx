import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Nav from './components/Nav';
import ChatBot from './components/ChatBot';
import { useAuth } from './auth';
import { useT } from './i18n';
import Home from './pages/Home';
import Explore from './pages/Explore';
import IssueDetail from './pages/IssueDetail';
import Report from './pages/Report';
import { Login, Register } from './pages/AuthPages';
import MyReports from './pages/MyReports';
import OfficerDesk from './pages/OfficerDesk';
import AdminPanel from './pages/AdminPanel';

function Protected({ roles, children }) {
  const { user, ready } = useAuth();
  const { t, role } = useT();
  const loc = useLocation();
  if (!ready) return <div className="loading">{t('common.loading')}</div>;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="wrap page">
        <div className="card lilac">
          <h2>{t('app.forbiddenTitle')}</h2>
          <p>{t('app.forbiddenBody', { roles: roles.map(role).join(', '), role: role(user.role) })}</p>
        </div>
      </div>
    );
  }
  return children;
}

export default function App() {
  const { pathname } = useLocation();
  const { t } = useT();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      <Nav />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/issues/:id" element={<IssueDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/report" element={<Protected roles={['citizen']}><Report /></Protected>} />
          <Route path="/me" element={<Protected roles={['citizen']}><MyReports /></Protected>} />
          <Route path="/officer" element={<Protected roles={['officer', 'admin']}><OfficerDesk /></Protected>} />
          <Route path="/admin" element={<Protected roles={['admin']}><AdminPanel /></Protected>} />
          <Route path="*" element={<div className="wrap page"><div className="card yellow"><h1>404</h1><p>{t('app.notFound')}</p></div></div>} />
        </Routes>
      </main>
      <footer className="footer">
        <div className="wrap row between">
          <span>{t('app.footerL')}</span>
          <span>{t('app.footerR')}</span>
        </div>
      </footer>
      <ChatBot />
    </>
  );
}
