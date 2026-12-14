import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, CAT_COLORS } from '../api';
import { useAuth } from '../auth';
import { useT } from '../i18n';
import { PickMap } from '../components/Maps';
import { IssueCard } from '../components/IssueBits';
import { Explain } from '../components/ChatBot';
import { usePreview } from './IssueDetail';

const CATS = ['pothole', 'garbage', 'streetlight', 'waterlogging', 'footpath', 'water_leak'];

export default function Report() {
  const { meta, refresh } = useAuth();
  const T = useT();
  const { t, ward, cat } = T;
  const nav = useNavigate();
  const [point, setPoint] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', category: 'pothole', severity: 3, landmark: '' });
  const [photo, setPhoto] = useState(null);
  const [nearby, setNearby] = useState({ items: [], ward: null });
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const preview = usePreview(photo);

  useEffect(() => {
    if (!point) return;
    api('/issues/nearby', { query: { lat: point.lat, lng: point.lng, category: form.category } }).then(setNearby).catch(() => {});
  }, [point, form.category]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const pick = useCallback((p) => { setPoint(p); setErr(null); }, []);

  const useGps = () => {
    if (!navigator.geolocation) return setErr({ key: 'report.errGps' });
    navigator.geolocation.getCurrentPosition(
      (p) => pick({ lat: p.coords.latitude, lng: p.coords.longitude, src: 'gps' }),
      () => setErr({ key: 'report.errGps' }),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr(null);
    if (!point) return setErr({ key: 'report.errPin' });
    setBusy(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    fd.append('lat', point.lat);
    fd.append('lng', point.lng);
    if (photo) fd.append('photo', photo);
    try {
      const { issue } = await api('/issues', { method: 'POST', form: fd });
      refresh();
      nav(`/issues/${issue._id}`);
    } catch (e2) {
      setErr(e2);
    } finally {
      setBusy(false);
    }
  };

  const errText = err ? (err.key ? t(err.key) : T.err(err)) : '';

  return (
    <div className="wrap page">
      <div className="label-strip">{t('report.label')}</div>
      <h1>{t('report.h1a')}<br />{t('report.h1b')}</h1>
      <form onSubmit={submit} className="split" style={{ marginTop: 20 }}>
        <div className="stack">
          <div className="row between">
            <label style={{ margin: 0 }}>{t('report.step1')}</label>
            <div className="row" style={{ gap: 8 }}>
              <Explain id="report.map" />
              <button type="button" className="btn sm" onClick={useGps}>{t('report.gps')}</button>
            </div>
          </div>
          <PickMap value={point} onPick={pick} nearby={nearby.items} />
          {point && (
            <div className="alert info mono" data-testid="ward-detected">
              {t('report.pinInfo', { lat: point.lat.toFixed(5), lng: point.lng.toFixed(5), ward: nearby.ward ? ward(nearby.ward) : '…' })}
            </div>
          )}
          {nearby.items.length > 0 && (
            <div className="card yellow" data-testid="dupe-warning">
              <span className="sticker">{t('report.dupeSticker')}</span>
              <h3>{t('report.dupeTitle', { n: nearby.items.length })}</h3>
              <p style={{ marginTop: 0 }}>{t('report.dupeBody')}</p>
              <div className="stack">{nearby.items.map((i) => <IssueCard key={i._id} issue={i} />)}</div>
            </div>
          )}
        </div>

        <div className="card stack">
          <div className="card-title"><span>{t('report.step2')}</span><span className="row" style={{ gap: 8 }}>{t('report.public')}<Explain id="report.form" light /></span></div>
          <div>
            <label>{t('report.category')}</label>
            <div className="cat-grid">
              {CATS.map((k) => (
                <button type="button" key={k} className={form.category === k ? 'on' : ''} style={{ background: form.category === k ? CAT_COLORS[k] : undefined }} onClick={() => set('category', k)}>{cat(k)}</button>
              ))}
            </div>
          </div>
          <div>
            <label>{t('report.severity', { h: meta.slaHours[form.severity] ?? '—' })}</label>
            <div className="sev-row">
              {[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} className={form.severity === n ? 'on' : ''} onClick={() => set('severity', n)}>{n}</button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="title">{t('report.title')}</label>
            <input id="title" required minLength={5} maxLength={100} value={form.title} onChange={(e) => set('title', e.target.value)} placeholder={t('report.titlePh')} />
          </div>
          <div>
            <label htmlFor="landmark">{t('report.landmark')}</label>
            <input id="landmark" maxLength={140} value={form.landmark} onChange={(e) => set('landmark', e.target.value)} placeholder={t('report.landmarkPh')} />
          </div>
          <div>
            <label htmlFor="desc">{t('report.details')}</label>
            <textarea id="desc" maxLength={1000} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder={t('report.detailsPh')} />
          </div>
          <div>
            <label>{t('report.photo')}</label>
            <label className="dropzone" htmlFor="photo">
              {preview && <img src={preview} alt="" />}
              {photo ? photo.name : t('report.attach')}
            </label>
            <input id="photo" type="file" accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} onChange={(e) => setPhoto(e.target.files[0] || null)} />
          </div>
          {errText && <div className="alert err" data-testid="err-msg">{errText}</div>}
          <button className="btn primary big full" disabled={busy}>{busy ? t('report.submitting') : t('report.submit')}</button>
          <p className="mono muted" style={{ fontSize: 12, margin: 0 }}>{t('report.points')} <Link to="/explore">{t('report.seeExisting')}</Link></p>
        </div>
      </form>
    </div>
  );
}
