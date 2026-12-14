import { useT } from '../i18n';

export default function Scorecard({ wards }) {
  const { t, ward } = useT();
  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="tbl" data-testid="scorecard">
        <thead>
          <tr>
            <th>#</th>
            <th>{t('score.ward')}</th>
            <th>{t('score.grade')}</th>
            <th>{t('score.reported')}</th>
            <th>{t('score.open')}</th>
            <th>{t('score.breached')}</th>
            <th>{t('score.fixed')}</th>
            <th>{t('score.disputed')}</th>
            <th>{t('score.avg')}</th>
            <th>{t('score.rate')}</th>
          </tr>
        </thead>
        <tbody>
          {wards.map((w, i) => (
            <tr key={w.ward}>
              <td className="mono">{String(i + 1).padStart(2, '0')}</td>
              <td style={{ fontWeight: 700 }}>{ward(w.ward)}</td>
              <td><span className={`grade ${w.grade}`}>{w.grade}</span></td>
              <td className="mono">{w.total}</td>
              <td className="mono">{w.open}</td>
              <td className="mono" style={{ color: w.overdue ? '#5b3fd0' : undefined, fontWeight: 700 }}>{w.overdue}</td>
              <td className="mono">{w.fixed}</td>
              <td className="mono">{w.reopened}</td>
              <td className="mono">{w.avgFixHours == null ? '—' : t('time.hm', { h: w.avgFixHours, m: 0 }).replace(/\s*0\s*\S+$/, '')}</td>
              <td>
                <div className="bar" title={`${w.total ? Math.round((100 * w.fixed) / w.total) : 0}%`}><i style={{ width: `${w.total ? Math.round((100 * w.fixed) / w.total) : 0}%` }} /></div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
