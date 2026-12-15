import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import ApplicationForm from '../components/ApplicationForm';
import ApplicationTable from '../components/ApplicationTable';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import ErrorNotice from '../components/ErrorNotice';
import { Input, Select } from '../components/Field';
import Loading from '../components/Loading';
import api, { errorMessage } from '../services/api';
import { PRIORITIES, STATUSES, TYPES } from '../services/constants';

export default function Applications() {
  const [apps, setApps] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(null); // null | 'new' | application being edited
  const [toDelete, setToDelete] = useState(null);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [sortBy, setSortBy] = useState('appliedDate');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    api.get('/applications', {
      params: { search: search || undefined, status: status || undefined, priority: priority || undefined,
        employmentType: employmentType || undefined, sortBy, sortOrder, page },
      signal: controller.signal,
    }).then((res) => {
      setApps(res.data.data);
      setPagination(res.data.pagination);
      setPage(res.data.pagination.page);
    }).catch((err) => {
      if (err.code === 'ERR_CANCELED') return;
      setApps(null);
      setPagination(null);
      setError(errorMessage(err));
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [search, status, priority, employmentType, sortBy, sortOrder, page, refresh]);

  const save = async (payload) => {
    if (form === 'new') await api.post('/applications', payload);
    else await api.patch(`/applications/${form._id}`, payload);
    setForm(null);
    setRefresh((value) => value + 1);
  };

  const changeStatus = async (app, status) => {
    try {
      await api.patch(`/applications/${app._id}`, { status });
      setRefresh((value) => value + 1);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const remove = async () => {
    const target = toDelete;
    setToDelete(null);
    try {
      await api.delete(`/applications/${target._id}`);
      setRefresh((value) => value + 1);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const clearFilters = () => {
    setSearchInput('');
    setSearch('');
    setStatus('');
    setPriority('');
    setEmploymentType('');
    setSortBy('appliedDate');
    setSortOrder('desc');
    setPage(1);
  };
  const hasFilters = !!(searchInput.trim() || status || priority || employmentType);

  return (
    <>
      <div className="page-head">
        <h1>Applications</h1>
        <Button icon={Plus} onClick={() => setForm('new')}>New application</Button>
      </div>
      <ErrorNotice message={error} onClose={() => setError('')} />
      {error && <Button variant="ghost" onClick={() => setRefresh((value) => value + 1)}>Retry</Button>}
      <div className="application-filters">
        <Input
          label="Search company or role"
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search applications"
        />
        <Select label="Status" options={STATUSES} blank="All statuses" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} />
        <Select label="Priority" options={PRIORITIES} blank="All priorities" value={priority} onChange={(e) => { setPriority(e.target.value); setPage(1); }} />
        <Select label="Employment type" options={TYPES} blank="All types" value={employmentType} onChange={(e) => { setEmploymentType(e.target.value); setPage(1); }} />
        <label className="field">
          <span>Sort by</span>
          <select value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(1); }}>
            <option value="appliedDate">Application date</option>
            <option value="company">Company name</option>
          </select>
        </label>
        <label className="field">
          <span>Order</span>
          <select value={sortOrder} onChange={(e) => { setSortOrder(e.target.value); setPage(1); }}>
            <option value="desc">{sortBy === 'company' ? 'Z to A' : 'Newest first'}</option>
            <option value="asc">{sortBy === 'company' ? 'A to Z' : 'Oldest first'}</option>
          </select>
        </label>
        <Button variant="ghost" onClick={clearFilters}>Clear filters</Button>
      </div>
      {loading && <Loading />}
      {!loading && !error && apps && (apps.length ? (
        <>
          <ApplicationTable applications={apps} onStatusChange={changeStatus} onEdit={setForm} onDelete={setToDelete} />
          {pagination && pagination.total > 0 && (
            <div className="applications-pagination">
              <span className="meta">
                {pagination.total} {pagination.total === 1 ? 'application' : 'applications'} · Page {pagination.page} of {pagination.totalPages}
              </span>
              <div className="actions">
                <Button variant="ghost" disabled={pagination.page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</Button>
                <Button variant="ghost" disabled={pagination.page >= pagination.totalPages} onClick={() => setPage((current) => current + 1)}>Next</Button>
              </div>
            </div>
          )}
        </>
      ) : hasFilters ? (
        <EmptyState title="No matching applications" text="Try changing your search or filters.">
          <Button variant="ghost" onClick={clearFilters}>Clear filters</Button>
        </EmptyState>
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
