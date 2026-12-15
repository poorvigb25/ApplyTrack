import { Link } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { STATUSES } from '../services/constants';
import { fmtDay, fmtUpdated } from '../services/format';

export default function ApplicationTable({ applications, onStatusChange, onEdit, onDelete }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Company</th><th>Status</th><th>Priority</th><th>Type</th><th>Deadline</th><th>Updated</th>
            {onEdit && <th aria-label="Actions" />}
          </tr>
        </thead>
        <tbody>
          {applications.map((a) => (
            <tr key={a._id}>
              <td>
                <Link to={`/applications/${a._id}`} className="row-title">{a.company}</Link>
                <div className="meta">{a.role}</div>
              </td>
              <td>
                {onStatusChange ? (
                  <select className="status-select" value={a.status} aria-label={`Status for ${a.company}`} onChange={(e) => onStatusChange(a, e.target.value)}>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                ) : (
                  <StatusBadge status={a.status} />
                )}
              </td>
              <td>{a.priority}</td>
              <td>{a.employmentType || '—'}</td>
              <td>{fmtDay(a.deadline)}</td>
              <td>{fmtUpdated(a.updatedAt)}</td>
              {onEdit && (
                <td className="row-actions">
                  <button type="button" className="icon-btn" onClick={() => onEdit(a)} aria-label={`Edit ${a.company}`}><Pencil size={15} /></button>
                  <button type="button" className="icon-btn" onClick={() => onDelete(a)} aria-label={`Delete ${a.company}`}><Trash2 size={15} /></button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
