import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import ApplicationForm from '../components/ApplicationForm';
import ApplicationTable from '../components/ApplicationTable';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import ErrorNotice from '../components/ErrorNotice';
import Loading from '../components/Loading';
import api, { errorMessage } from '../services/api';

export default function Applications() {
  const [apps, setApps] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState(null); // null | 'new' | application being edited
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => {
    api.get('/applications').then((r) => setApps(r.data.data)).catch((e) => setError(errorMessage(e)));
  }, []);

  const upsert = (app) => setApps((list) => [app, ...list.filter((a) => a._id !== app._id)]);

  const save = async (payload) => {
    const res = form === 'new' ? await api.post('/applications', payload) : await api.patch(`/applications/${form._id}`, payload);
    upsert(res.data.data);
    setForm(null);
  };

  const changeStatus = async (app, status) => {
    try {
      upsert((await api.patch(`/applications/${app._id}`, { status })).data.data);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const remove = async () => {
    const target = toDelete;
    setToDelete(null);
    try {
      await api.delete(`/applications/${target._id}`);
      setApps((list) => list.filter((a) => a._id !== target._id));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <>
      <div className="page-head">
        <h1>Applications</h1>
        <Button icon={Plus} onClick={() => setForm('new')}>New application</Button>
      </div>
      <ErrorNotice message={error} onClose={() => setError('')} />
      {!apps && !error && <Loading />}
      {apps && (apps.length ? (
        <ApplicationTable applications={apps} onStatusChange={changeStatus} onEdit={setForm} onDelete={setToDelete} />
      ) : (
        <EmptyState title="No applications yet" text="Add the first role you have applied to and track it from here.">
          <Button icon={Plus} onClick={() => setForm('new')}>New application</Button>
        </EmptyState>
      ))}
      {form && <ApplicationForm initial={form === 'new' ? null : form} onSubmit={save} onClose={() => setForm(null)} />}
      {toDelete && (
        <ConfirmDialog
          title="Delete application?"
          message={`${toDelete.role} at ${toDelete.company} will be permanently removed.`}
          onConfirm={remove}
          onCancel={() => setToDelete(null)}
        />
      )}
    </>
  );
}
