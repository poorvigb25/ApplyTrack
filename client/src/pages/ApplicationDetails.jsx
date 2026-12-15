import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import ApplicationForm from '../components/ApplicationForm';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import ErrorNotice from '../components/ErrorNotice';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';
import api, { errorMessage } from '../services/api';
import { STATUSES } from '../services/constants';
import { fmtDateTime, fmtDay } from '../services/format';

export default function ApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [missing, setMissing] = useState('');
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    api.get(`/applications/${id}`).then((r) => setApp(r.data.data)).catch((e) => setMissing(errorMessage(e)));
  }, [id]);

  const patch = async (payload) => setApp((await api.patch(`/applications/${id}`, payload)).data.data);

  const changeStatus = (e) => patch({ status: e.target.value }).catch((err) => setError(errorMessage(err)));
  const save = async (payload) => {
    await patch(payload);
    setEditing(false);
  };
  const remove = async () => {
    setConfirming(false);
    try {
      await api.delete(`/applications/${id}`);
      navigate('/applications', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  if (missing) {
    return (
      <EmptyState title="Application unavailable" text={missing}>
        <Link to="/applications">Back to applications</Link>
      </EmptyState>
    );
  }
  if (!app) return <Loading />;

  const rows = [
    ['Employment type', app.employmentType], ['Priority', app.priority], ['Source', app.source], ['Location', app.location],
    ['Application date', app.appliedDate && fmtDay(app.appliedDate)], ['Deadline', app.deadline && fmtDay(app.deadline)],
    ['Assessment', app.assessmentDate && fmtDateTime(app.assessmentDate)], ['Interview', app.interviewDate && fmtDateTime(app.interviewDate)],
    ['Compensation', app.compensation],
  ];
  const history = [...(app.statusHistory || [])].sort(
    (a, b) => new Date(a.changedAt).getTime() - new Date(b.changedAt).getTime()
  );

  return (
    <>
      <Link to="/applications" className="back"><ArrowLeft size={14} />Applications</Link>
      <div className="page-head">
        <div>
          <h1>{app.company}</h1>
          <div className="meta">{app.role}</div>
        </div>
        <div className="actions">
          <Button variant="ghost" icon={Pencil} onClick={() => setEditing(true)}>Edit</Button>
          <Button variant="danger-ghost" icon={Trash2} onClick={() => setConfirming(true)}>Delete</Button>
        </div>
      </div>
      <ErrorNotice message={error} onClose={() => setError('')} />
      <div className="panel">
        <div className="detail-row">
          <dt>Status</dt>
          <dd className="status-edit">
            <StatusBadge status={app.status} />
            <select className="status-select" value={app.status} onChange={changeStatus} aria-label="Change status">
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </dd>
        </div>
        {rows.map(([label, value]) => (
          <div className="detail-row" key={label}>
            <dt>{label}</dt>
            <dd>{value || '—'}</dd>
          </div>
        ))}
        <div className="detail-row">
          <dt>Job posting</dt>
          <dd>{app.jobUrl ? <a href={app.jobUrl} target="_blank" rel="noopener noreferrer">{app.jobUrl}</a> : '—'}</dd>
        </div>
        <div className="detail-row">
          <dt>Notes</dt>
          <dd className="notes">{app.notes || '—'}</dd>
        </div>
      </div>
      <section className="status-history" aria-labelledby="status-history-title">
        <h2 id="status-history-title">Status history</h2>
        {history.length ? (
          <ol>
            {history.map((entry, index) => (
              <li key={`${entry.changedAt}-${index}`}>
                <span>{entry.previousStatus} → {entry.newStatus}</span>
                <time dateTime={entry.changedAt}>{fmtDateTime(entry.changedAt)}</time>
              </li>
            ))}
          </ol>
        ) : (
          <p className="meta">No status changes recorded.</p>
        )}
      </section>
      {editing && <ApplicationForm initial={app} onSubmit={save} onClose={() => setEditing(false)} />}
      {confirming && (
        <ConfirmDialog title="Delete application?" message={`${app.role} at ${app.company} will be permanently removed.`} onConfirm={remove} onCancel={() => setConfirming(false)} />
      )}
    </>
  );
}
