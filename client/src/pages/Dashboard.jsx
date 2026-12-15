import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import ApplicationForm from '../components/ApplicationForm';
import ApplicationTable from '../components/ApplicationTable';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import ErrorNotice from '../components/ErrorNotice';
import Loading from '../components/Loading';
import api, { errorMessage } from '../services/api';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  const load = useCallback(() => {
    api.get('/dashboard').then((r) => setData(r.data.data)).catch((e) => setError(errorMessage(e)));
  }, []);
  useEffect(load, [load]);

  const create = async (payload) => {
    await api.post('/applications', payload);
    setCreating(false);
    load();
  };

  const stats = data && [
    ['Total applications', data.total],
    ['Active', data.active],
    ['Interviews', data.interviews],
    ['Offers received', data.offers],
  ];

  return (
    <>
      <div className="page-head">
        <h1>Dashboard</h1>
        <Button icon={Plus} onClick={() => setCreating(true)}>New application</Button>
      </div>
      <ErrorNotice message={error} onClose={() => setError('')} />
      {!data && !error && <Loading />}
      {data && (
        <>
          <dl className="stats">
            {stats.map(([label, value]) => (
              <div key={label}>
                <dd>{value}</dd>
                <dt>{label}</dt>
              </div>
            ))}
          </dl>
          <div className="section-head">
            <h2>Recently updated</h2>
            <Link to="/applications">View all</Link>
          </div>
          {data.recent.length ? (
            <ApplicationTable applications={data.recent} />
          ) : (
            <EmptyState title="No applications yet" text="Add the first role you have applied to and track it from here.">
              <Button icon={Plus} onClick={() => setCreating(true)}>New application</Button>
            </EmptyState>
          )}
        </>
      )}
      {creating && <ApplicationForm onSubmit={create} onClose={() => setCreating(false)} />}
    </>
  );
}
