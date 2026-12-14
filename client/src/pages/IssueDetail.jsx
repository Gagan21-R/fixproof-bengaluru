import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, mediaUrl } from '../api';
import { useAuth } from '../auth';
import { useT } from '../i18n';
import { CatLabel, Flags, OPEN, StatusBadge } from '../components/IssueBits';
import { PointMap } from '../components/Maps';
import { Explain } from '../components/ChatBot';

const OFFICER_NEXT = {
  reported: [['acknowledged', 'aAck', 'blue'], ['rejected', 'aReject', 'danger']],
  acknowledged: [['in_progress', 'aStart', 'blue'], ['rejected', 'aReject', 'danger']],
  in_progress: [],
  reopened: [['in_progress', 'aRestart', 'blue']],
};
const CAN_RESOLVE = ['acknowledged', 'in_progress', 'reopened'];

/** Object URL for a picked file, revoked when the file changes or the page unmounts. */
export function usePreview(file) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  return url;
}

function TimelineItem({ e, issue }) {
  const { t, status, ward, role, date, loc } = useT();
  const head =
    e.kind === 'escalation' ? t('tl.hEsc') : e.kind === 'assign' ? t('tl.hAssign') : e.kind === 'note' ? t('tl.hNote') : status(e.status);
  const params = e.params ? { ...e.params, ward: ward(e.params.ward) } : undefined;
  const text = e.code ? t(`tl.${e.code}`, params) : '';
  // The officer's fix note has stored translations on the issue itself.
  const note = e.code === 'resolved' && e.note && e.note === issue.resolutionNote ? loc(issue, 'resolutionNote') : e.note;
  return (
    <div className={`tl-item ${e.kind === 'escalation' ? 'escalation' : e.status || ''}`}>
      <div className="tl-head">{head} · {date(e.at)}</div>
      {text && <div>{text}</div>}
      {note && <div className="tl-note">{t('tl.quote', { note })}</div>}
      <div className="mono muted" style={{ fontSize: 12 }}>
        {e.byRole === 'system' ? role('system') : `${e.byName} · ${role(e.byRole)}`}
      </div>
    </div>
  );
}

export default function IssueDetail() {
  const { id } = useParams();
  const { user, refresh } = useAuth();
  const T = useT();
  const { t, loc, ward, status, timeLeft } = T;
  const [issue, setIssue] = useState(null);
  const [err, setErr] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [fixPhoto, setFixPhoto] = useState(null);
  const [fixNote, setFixNote] = useState('');
  const [officers, setOfficers] = useState([]);
  const preview = usePreview(fixPhoto);

  const load = useCallback(() => api(`/issues/${id}`).then((r) => setIssue(r.issue)).catch((e) => setErr(e)), [id]);
  useEffect(() => { load(); }, [load, user?._id]);
  useEffect(() => {
    if (user?.role === 'admin') api('/admin/users', { query: { role: 'officer' } }).then((r) => setOfficers(r.users)).catch(() => {});
  }, [user]);

  // msg is stored as [key, params] so it re-renders when the language changes.
  const run = async (fn, okMsg) => {
    setBusy(true); setErr(null); setMsg(null);
    try {
      const r = await fn();
      if (r?.issue) setIssue(r.issue); else await load();
      setMsg(okMsg); setNote('');
      refresh();
      return true;
    } catch (e) { setErr(e); return false; } finally { setBusy(false); }
  };

  if (err && !issue) return <div className="wrap page"><div className="alert err">{T.err(err)}</div></div>;
  if (!issue) return <div className="loading">{t('common.loading')}</div>;

  const [lng, lat] = issue.location.coordinates;
  const open = OPEN.includes(issue.status);
  const sla = timeLeft(issue.slaDueAt);
  const isCitizen = user?.role === 'citizen';

  const submitFix = () => {
    if (!fixPhoto) {
      setMsg(null);
      setErr(new Error('An after-repair photo is mandatory. No photo, no closure.'));
      return;
    }
    if (fixNote.trim().length < 5) {
      setMsg(null);
      setErr(new Error('Describe what was fixed (min 5 characters).'));
      return;
    }
    const fd = new FormData();
    if (fixPhoto) fd.append('photo', fixPhoto);
    fd.append('note', fixNote);
    return run(() => api(`/issues/${id}/resolve`, { method: 'POST', form: fd }), ['detail.mFixed']).then((ok) => { if (ok) { setFixPhoto(null); setFixNote(''); } });
  };

  return (
    <div className="wrap page">
      <Link to="/explore" className="mono" style={{ fontWeight: 700 }}>{t('detail.back')}</Link>
      <div className="row" style={{ margin: '14px 0 6px', gap: 8 }}>
        <span className="code" style={{ fontSize: 16 }}>{issue.code}</span>
        <StatusBadge status={issue.status} />
        <Flags issue={issue} />
      </div>
      <h1 className="issue-title">{loc(issue, 'title')}</h1>
      <div className="kpi-inline" style={{ marginBottom: 22 }}>
        <CatLabel category={issue.category} />
        <span>{t('detail.sevOf', { n: issue.severity })}</span>
        <span>{t('detail.wardL', { w: ward(issue.ward) })}</span>
        <span>{t('detail.support', { n: issue.upvoteCount })}</span>
        <span>{t('detail.by', { name: issue.reporter?.name || '—' })}</span>
      </div>

      {msg && <div className="alert ok" style={{ marginBottom: 16 }} data-testid="ok-msg">{t(msg[0], msg[1])}</div>}
      {err && <div className="alert err" style={{ marginBottom: 16 }} data-testid="err-msg">{T.err(err)}</div>}

      <div className="split">
        <div className="stack">
          <div className="row between"><span className="mono upper" style={{ fontWeight: 700 }}>{t('detail.before')} / {t('detail.after')}</span><Explain id="detail.photos" /></div>
          <div className="ba">
            <div>
              <span className="tag">{t('detail.before')}</span>
              {issue.photo ? <img src={mediaUrl(issue.photo)} alt={t('detail.before')} /> : <div className="empty">{t('detail.noPhoto')}</div>}
            </div>
            <div>
              <span className="tag" style={{ background: issue.resolutionPhoto ? 'var(--green)' : 'var(--white)' }}>{t('detail.after')}</span>
              {issue.resolutionPhoto ? <img src={mediaUrl(issue.resolutionPhoto)} alt={t('detail.after')} /> : <div className="empty">{t('detail.awaiting')}</div>}
            </div>
          </div>
          {issue.resolutionNote && <div className="alert info"><b>{t('detail.fixNote')}</b> {loc(issue, 'resolutionNote')}</div>}
          <div className="card flat">
            <h3>{t('detail.details')}</h3>
            <p style={{ marginTop: 0 }}>{loc(issue, 'description') || '—'}</p>
            {issue.landmark && <p className="mono"><b>{t('detail.landmark')}</b> {loc(issue, 'landmark')}</p>}
          </div>
          <PointMap lat={lat} lng={lng} category={issue.category} />
        </div>

        <div className="stack">
          <div className={`card ${open ? (sla.overdue ? 'lilac' : 'yellow') : 'green'}`}>
            <div className="row between">
              <div className="mono upper" style={{ fontWeight: 700 }}>{open ? (sla.overdue ? t('detail.slaBreached') : t('detail.slaLeft')) : t('detail.statusL')}</div>
              <Explain id="detail.sla" />
            </div>
            <div className="sla">{open ? sla.txt : status(issue.status)}</div>
            <div className="mono" style={{ fontSize: 13 }}>
              {t('detail.assigned', {
                who: issue.assignedTo ? t('detail.officerOf', { name: issue.assignedTo.name, ward: ward(issue.assignedTo.ward) }) : t('detail.unassigned'),
              })}
            </div>
          </div>

          {/* ---- Citizen actions ---- */}
          {isCitizen && open && !issue.isReporter && (
            <div className="row" style={{ flexWrap: 'nowrap' }}>
              <button className={`btn full big ${issue.hasUpvoted ? 'on' : 'primary'}`} disabled={busy} data-testid="upvote"
                onClick={() => run(() => api(`/issues/${id}/upvote`, { method: 'POST' }), [issue.hasUpvoted ? 'detail.mUnup' : 'detail.mUp'])}>
                {issue.hasUpvoted ? t('detail.upvoted') : t('detail.upvote')}
              </button>
              <Explain id="detail.support" />
            </div>
          )}
          {!user && open && <Link to="/login" className="btn full">{t('detail.loginToSupport')}</Link>}

          {user && issue.isReporter && issue.status === 'resolved' && (
            <div className="card" data-testid="verify-box">
              <span className="sticker">{t('detail.verifySticker')}</span>
              <div className="card-title"><span>{t('detail.verifyTitle')}</span><Explain id="detail.verify" light /></div>
              <p style={{ marginTop: 0 }}>{t('detail.verifyBody')}</p>
              <textarea placeholder={t('detail.verifyPh')} value={note} onChange={(e) => setNote(e.target.value)} />
              <div className="grid g2" style={{ marginTop: 12 }}>
                <button className="btn go" disabled={busy} onClick={() => run(() => api(`/issues/${id}/verify`, { method: 'POST', body: { accepted: true, note } }), ['detail.mVerified'])}>{t('detail.yesFixed')}</button>
                <button className="btn danger" disabled={busy} onClick={() => run(() => api(`/issues/${id}/verify`, { method: 'POST', body: { accepted: false, note } }), ['detail.mReopened'])}>{t('detail.notFixed')}</button>
              </div>
            </div>
          )}

          {/* ---- Officer / admin actions ---- */}
          {issue.canManage && user && (
            <div className="card" data-testid="officer-box">
              <div className="card-title"><span>{t('detail.officerActions')}</span><span className="row" style={{ gap: 8 }}>{T.role(user.role)}<Explain id="detail.actions" light /></span></div>
              {(OFFICER_NEXT[issue.status] || []).length > 0 && (
                <>
                  <label htmlFor="onote">{t('detail.noteLabel')}</label>
                  <textarea id="onote" value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('detail.notePh')} />
                  <div className="row" style={{ marginTop: 10 }}>
                    {OFFICER_NEXT[issue.status].map(([s, label, cls]) => (
                      <button key={s} className={`btn ${cls}`} disabled={busy}
                        onClick={() => run(() => api(`/issues/${id}/status`, { method: 'PATCH', body: { status: s, note } }), ['detail.mStatus', { s: status(s) }])}>{t(`detail.${label}`)}</button>
                    ))}
                  </div>
                </>
              )}
              {CAN_RESOLVE.includes(issue.status) && (
                <div style={{ marginTop: 18, borderTop: 'var(--b)', paddingTop: 14 }}>
                  <h3>{t('detail.markFixed')}</h3>
                  <p className="mono" style={{ fontSize: 12, marginTop: 0 }}>{t('detail.noPhotoRule')}</p>
                  <label className="dropzone" htmlFor="fixphoto">
                    {preview ? <img src={preview} alt="" /> : null}
                    {fixPhoto ? fixPhoto.name : t('detail.attachAfter')}
                  </label>
                  <input id="fixphoto" type="file" accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} onChange={(e) => setFixPhoto(e.target.files[0] || null)} />
                  <div className="field" style={{ marginTop: 10 }}>
                    <label htmlFor="fixnote">{t('detail.whatDone')}</label>
                    <input id="fixnote" value={fixNote} onChange={(e) => setFixNote(e.target.value)} placeholder={t('detail.whatDonePh')} />
                  </div>
                  <button className="btn go full" style={{ marginTop: 12 }} disabled={busy} onClick={submitFix}>{t('detail.submitFix')}</button>
                </div>
              )}
              {issue.status === 'resolved' && <p className="mono">{t('detail.waitingCitizen')}</p>}
              {user.role === 'admin' && officers.length > 0 && open && (
                <div style={{ marginTop: 18, borderTop: 'var(--b)', paddingTop: 14 }}>
                  <label htmlFor="reassign">{t('detail.reassign')}</label>
                  <select id="reassign" defaultValue="" onChange={(e) => e.target.value && run(() => api(`/admin/issues/${id}/assign`, { method: 'PATCH', body: { officerId: e.target.value } }), ['detail.mReassigned'])}>
                    <option value="">{t('detail.chooseOfficer')}</option>
                    {officers.filter((o) => o.active).map((o) => <option key={o._id} value={o._id}>{o.name} ({ward(o.ward)}) · {t('detail.openLoad', { n: o.openAssigned })}</option>)}
                  </select>
                </div>
              )}
            </div>
          )}

          <div className="card">
            <div className="card-title"><span>{t('detail.trail')}</span><span className="row" style={{ gap: 8 }}>{t('detail.events', { n: issue.timeline.length })}<Explain id="detail.trail" light /></span></div>
            <div className="timeline" data-testid="timeline">
              {issue.timeline.map((e, i) => <TimelineItem key={i} e={e} issue={issue} />)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
