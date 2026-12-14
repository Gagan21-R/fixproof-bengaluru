import { Link } from 'react-router-dom';
import { CAT_COLORS, mediaUrl } from '../api';
import { useT } from '../i18n';

export const OPEN = ['reported', 'acknowledged', 'in_progress', 'reopened'];

export function StatusBadge({ status }) {
  const t = useT();
  return <span className={`badge st-${status}`}>{t.status(status)}</span>;
}

export function CatLabel({ category }) {
  const { cat } = useT();
  return (
    <span className="mono cat-label">
      <span className="cat-dot" style={{ background: CAT_COLORS[category] }} />
      {cat(category)}
    </span>
  );
}

export function Flags({ issue }) {
  const { t } = useT();
  return (
    <>
      {issue.overdue && <span className="badge b-overdue">{t('flags.overdue')}</span>}
      {issue.escalated && <span className="badge b-escalated">{t('flags.escalated')}</span>}
      {issue.reopenCount > 0 && <span className="badge st-reopened">{t('flags.disputed', { n: issue.reopenCount })}</span>}
    </>
  );
}

export function IssueCard({ issue, extra, onHover }) {
  const { t, loc, ward, ago, timeLeft } = useT();
  const sla = timeLeft(issue.slaDueAt);
  const open = OPEN.includes(issue.status);
  return (
    <Link
      to={`/issues/${issue._id}`}
      className="issue-card"
      data-testid="issue-card"
      onMouseEnter={onHover ? () => onHover(issue._id) : undefined}
      onMouseLeave={onHover ? () => onHover(null) : undefined}
      onFocus={onHover ? () => onHover(issue._id) : undefined}
    >
      <div className="thumb" style={{ backgroundImage: issue.photo ? `url(${mediaUrl(issue.photo)})` : undefined }} />
      <div className="body">
        <div className="row" style={{ gap: 6 }}>
          <span className="code">{issue.code}</span>
          <StatusBadge status={issue.status} />
          <Flags issue={issue} />
        </div>
        <div className="t">{loc(issue, 'title')}</div>
        <div className="meta">
          <CatLabel category={issue.category} />
          <span>{t('card.sev', { n: issue.severity })}</span>
          <span>▲ {issue.upvoteCount}</span>
          <span>{ward(issue.ward)}</span>
          <span>{ago(issue.createdAt)}</span>
          {open && (
            <span style={{ color: sla.overdue ? '#5b3fd0' : undefined, fontWeight: 700 }}>
              {sla.overdue ? t('time.late', { t: sla.txt }) : t('time.due', { t: sla.txt })}
            </span>
          )}
        </div>
        {extra}
      </div>
    </Link>
  );
}
