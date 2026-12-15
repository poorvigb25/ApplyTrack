import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import Button from './Button';
import ErrorNotice from './ErrorNotice';
import { Input, Select, Textarea } from './Field';
import { TYPES, STATUSES, PRIORITIES } from '../services/constants';
import { errorMessage } from '../services/api';
import { fromLocalInput, toLocalInput } from '../services/format';

const blank = {
  company: '', role: '', employmentType: '', status: 'Applied', priority: 'Medium', source: '', location: '',
  appliedDate: '', deadline: '', assessmentDate: '', interviewDate: '', jobUrl: '', compensation: '', notes: '',
};

const initialState = (app) => {
  const v = { ...blank };
  if (app) for (const k in blank) v[k] = app[k] ?? '';
  v.assessmentDate = toLocalInput(v.assessmentDate);
  v.interviewDate = toLocalInput(v.interviewDate);
  return v;
};

export default function ApplicationForm({ initial, onSubmit, onClose }) {
  const [f, setF] = useState(() => initialState(initial));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const bind = (k) => ({ value: f[k], onChange: (e) => setF((s) => ({ ...s, [k]: e.target.value })), error: errors[k] });

  const validate = () => {
    const e = {};
    if (!f.company.trim()) e.company = 'Company name is required';
    if (!f.role.trim()) e.role = 'Job role is required';
    if (f.jobUrl.trim() && !/^https?:\/\/\S+$/i.test(f.jobUrl.trim())) e.jobUrl = 'Enter an http or https URL';
    if (f.notes.length > 5000) e.notes = 'Notes must be 5000 characters or fewer';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setServerError('');
    try {
      const payload = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.trim()]));
      payload.assessmentDate = fromLocalInput(f.assessmentDate);
      payload.interviewDate = fromLocalInput(f.interviewDate);
      await onSubmit(payload);
    } catch (err) {
      setServerError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="overlay" onMouseDown={onClose}>
      <form className="drawer" role="dialog" aria-modal="true" aria-labelledby="form-title" onSubmit={submit} onMouseDown={(e) => e.stopPropagation()} noValidate>
        <div className="drawer-head">
          <h2 id="form-title">{initial ? 'Edit application' : 'New application'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="drawer-body">
          <ErrorNotice message={serverError} onClose={() => setServerError('')} />
          <div className="grid2">
            <Input label="Company *" autoFocus maxLength={120} {...bind('company')} />
            <Input label="Job role *" maxLength={120} {...bind('role')} />
            <Select label="Employment type" blank="Not set" options={TYPES} {...bind('employmentType')} />
            <Select label="Status" options={STATUSES} {...bind('status')} />
            <Select label="Priority" options={PRIORITIES} {...bind('priority')} />
            <Input label="Source" maxLength={120} {...bind('source')} />
            <Input label="Location" maxLength={120} {...bind('location')} />
            <Input label="Compensation" maxLength={120} {...bind('compensation')} />
            <Input label="Application date" type="date" {...bind('appliedDate')} />
            <Input label="Application deadline" type="date" {...bind('deadline')} />
            <Input label="Assessment date and time" type="datetime-local" {...bind('assessmentDate')} />
            <Input label="Interview date and time" type="datetime-local" {...bind('interviewDate')} />
          </div>
          <Input label="Job posting URL" type="url" placeholder="https://" {...bind('jobUrl')} />
          <Textarea label="Notes" rows={5} {...bind('notes')} />
        </div>
        <div className="drawer-foot">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={busy}>{busy ? 'Saving…' : initial ? 'Save changes' : 'Create application'}</Button>
        </div>
      </form>
    </div>
  );
}
