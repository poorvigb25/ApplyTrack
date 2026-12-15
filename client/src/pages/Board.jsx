import { useEffect, useRef, useState } from 'react';
import { GripVertical } from 'lucide-react';
import { DndContext, KeyboardSensor, PointerSensor, useDraggable, useDroppable, useSensor, useSensors } from '@dnd-kit/core';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import ErrorNotice from '../components/ErrorNotice';
import Loading from '../components/Loading';
import api, { errorMessage } from '../services/api';
import { STATUSES } from '../services/constants';

function ApplicationCard({ application, saving, onStatusChange }) {
  const { attributes, listeners, setNodeRef: setDragRef, transform, isDragging } = useDraggable({
    id: application._id,
    disabled: saving,
  });
  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`, opacity: isDragging ? 0.55 : 1 }
    : undefined;

  return (
    <article ref={setDragRef} className="kanban-card" style={style}>
      <div className="kanban-card-head">
        <Link to={`/applications/${application._id}`} className="row-title">{application.company}</Link>
        <button
          type="button"
          className="kanban-drag-handle"
          aria-label={`Move ${application.company} application`}
          disabled={saving}
          {...attributes}
          {...listeners}
        >
          <GripVertical size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="meta">{application.role}</div>
      <label className="kanban-status-field">
        <span className="meta">Status</span>
        <select
          className="status-select"
          value={application.status}
          aria-label={`Change status for ${application.company}`}
          disabled={saving}
          onChange={(event) => onStatusChange(application._id, event.target.value)}
        >
          {STATUSES.map((status) => <option key={status}>{status}</option>)}
        </select>
      </label>
    </article>
  );
}

function KanbanColumn({ status, applications, savingIds, onStatusChange }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section ref={setNodeRef} className={`kanban-column${isOver ? ' is-over' : ''}`} aria-label={`${status} applications`}>
      <header className="kanban-column-head">
        <h2>{status}</h2>
        <span className="meta">{applications.length}</span>
      </header>
      <div className="kanban-column-body">
        {applications.map((application) => (
          <ApplicationCard
            key={application._id}
            application={application}
            saving={savingIds.has(application._id)}
            onStatusChange={onStatusChange}
          />
        ))}
        {!applications.length && <span className="kanban-column-empty">Drop an application here</span>}
      </div>
    </section>
  );
}

export default function Board() {
  const [applications, setApplications] = useState(null);
  const [savingIds, setSavingIds] = useState(() => new Set());
  const savingIdsRef = useRef(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor)
  );

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    api.get('/applications/board', { signal: controller.signal })
      .then((response) => setApplications(response.data.data))
      .catch((err) => {
        if (err.code === 'ERR_CANCELED') return;
        setApplications(null);
        setError(errorMessage(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [reload]);

  const changeStatus = async (id, status) => {
    const current = applications?.find((application) => application._id === id);
    if (!current || current.status === status || savingIdsRef.current.has(id)) return;

    savingIdsRef.current.add(id);
    setSavingIds(new Set(savingIdsRef.current));
    setApplications((items) => items.map((application) => (
      application._id === id ? { ...application, status } : application
    )));
    try {
      const response = await api.patch(`/applications/${id}`, { status });
      setApplications((items) => items.map((application) => (
        application._id === id ? response.data.data : application
      )));
    } catch (err) {
      setApplications((items) => items.map((application) => (
        application._id === id ? { ...application, status: current.status } : application
      )));
      setError(errorMessage(err));
    } finally {
      savingIdsRef.current.delete(id);
      setSavingIds(new Set(savingIdsRef.current));
    }
  };

  const onDragEnd = ({ active, over }) => {
    if (over && STATUSES.includes(over.id)) changeStatus(active.id, over.id);
  };

  return (
    <>
      <div className="page-head"><h1>Application board</h1></div>
      <ErrorNotice message={error} onClose={() => setError('')} />
      {error && <button type="button" className="btn btn-ghost board-retry" onClick={() => setReload((value) => value + 1)}>Retry</button>}
      {loading && <Loading />}
      {!loading && applications && !applications.length && (
        <EmptyState title="No applications yet" text="Add applications to see them arranged by status on the board." />
      )}
      {!loading && applications && (
        <DndContext sensors={sensors} onDragEnd={onDragEnd}>
          <div className="kanban-board">
            {STATUSES.map((status) => (
              <KanbanColumn
                key={status}
                status={status}
                applications={applications.filter((application) => application.status === status)}
                savingIds={savingIds}
                onStatusChange={changeStatus}
              />
            ))}
          </div>
        </DndContext>
      )}
    </>
  );
}
