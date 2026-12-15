import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import ErrorNotice from '../components/ErrorNotice';
import Loading from '../components/Loading';
import api, { errorMessage } from '../services/api';
import { fmtDateTime, fmtDay } from '../services/format';

const CLOSED_STATUSES = new Set(['Accepted', 'Rejected', 'Withdrawn']);
const EVENT_LABELS = {
  deadline: 'Application deadline',
  assessment: 'Assessment',
  interview: 'Interview',
};
const DAY_MS = 24 * 60 * 60 * 1000;

const localDayEnd = (dateOnly) => {
  const [year, month, day] = dateOnly.split('-').map(Number);
  return new Date(year, month - 1, day, 23, 59, 59, 999);
};

const localDayKey = (date) => [
  date.getFullYear(),
  String(date.getMonth() + 1).padStart(2, '0'),
  String(date.getDate()).padStart(2, '0'),
].join('-');

const localDateFromKey = (key) => {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
};

const groupLabel = (key, today, tomorrow) => {
  if (key === today) return 'Today';
  if (key === tomorrow) return 'Tomorrow';
  return localDateFromKey(key).toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

export default function Schedule() {
  const [events, setEvents] = useState(null);
  const [eventType, setEventType] = useState('all');
  const [period, setPeriod] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    api.get('/schedule', { signal: controller.signal })
      .then((response) => setEvents(response.data.data))
      .catch((err) => {
        if (err.code === 'ERR_CANCELED') return;
        setEvents(null);
        setError(errorMessage(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [reload]);

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const todayKey = localDayKey(todayStart);
  const tomorrowKey = localDayKey(tomorrowStart);
  const weekLimit = new Date(now.getTime() + 7 * DAY_MS);
  const monthLimit = new Date(now.getTime() + 30 * DAY_MS);
  const prepared = (events || []).map((event) => {
    const dueAt = event.dateOnly ? localDayEnd(event.scheduledAt) : new Date(event.scheduledAt);
    return {
      ...event,
      dueAt,
      dayKey: localDayKey(dueAt),
      overdue: dueAt < now && !CLOSED_STATUSES.has(event.status),
    };
  });
  const summary = {
    today: prepared.filter((event) => event.dayKey === todayKey).length,
    upcoming: prepared.filter((event) => event.dueAt > now && event.dueAt <= weekLimit).length,
    overdue: prepared.filter((event) => event.overdue).length,
  };
  const visibleEvents = prepared.filter((event) => {
    if (eventType !== 'all' && event.type !== eventType) return false;
    if (period === 'today') return event.dayKey === todayKey;
    if (period === 'next7') return event.dueAt >= now && event.dueAt <= weekLimit;
    if (period === 'next30') return event.dueAt >= now && event.dueAt <= monthLimit;
    if (period === 'overdue') return event.overdue;
    return true;
  }).sort((a, b) => a.dueAt - b.dueAt);
  const groups = visibleEvents.reduce((result, event) => {
    const last = result[result.length - 1];
    if (!last || last.key !== event.dayKey) result.push({ key: event.dayKey, events: [event] });
    else last.events.push(event);
    return result;
  }, []);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Schedule</h1>
          <div className="meta">Deadlines, assessments and interviews</div>
        </div>
        {error && <button type="button" className="btn btn-ghost schedule-retry" onClick={() => setReload((value) => value + 1)}>Retry</button>}
      </div>
      <ErrorNotice message={error} onClose={() => setError('')} />
      {loading && <Loading />}
      {!loading && events && (
        <>
          <dl className="stats schedule-summary">
            <div><dd>{summary.today}</dd><dt>Today</dt></div>
            <div><dd>{summary.upcoming}</dd><dt>Upcoming · 7 days</dt></div>
            <div><dd>{summary.overdue}</dd><dt>Overdue</dt></div>
          </dl>
          <div className="schedule-filters">
            <label className="field">
              <span>Event type</span>
              <select value={eventType} onChange={(event) => setEventType(event.target.value)}>
                <option value="all">All event types</option>
                <option value="deadline">Application deadlines</option>
                <option value="assessment">Assessments</option>
                <option value="interview">Interviews</option>
              </select>
            </label>
            <label className="field">
              <span>Time period</span>
              <select value={period} onChange={(event) => setPeriod(event.target.value)}>
                <option value="all">All dates</option>
                <option value="today">Today</option>
                <option value="next7">Next 7 days</option>
                <option value="next30">Next 30 days</option>
                <option value="overdue">Overdue</option>
              </select>
            </label>
          </div>
          {!visibleEvents.length ? (
            <EmptyState
              title={events.length ? 'No events match these filters' : 'No scheduled events'}
              text={events.length ? 'Try another event type or time period.' : 'Applications with a deadline, assessment, or interview date will appear here.'}
            />
          ) : (
            <div className="schedule-agenda">
              {groups.map((group) => (
                <section key={group.key} className="schedule-day" aria-label={groupLabel(group.key, todayKey, tomorrowKey)}>
                  <h2>{groupLabel(group.key, todayKey, tomorrowKey)}</h2>
                  <div className="schedule-day-events">
                    {group.events.map((event) => (
                      <article key={event.id} className={`schedule-event schedule-${event.type}${event.overdue ? ' is-overdue' : ''}`}>
                        <span className="schedule-category">{EVENT_LABELS[event.type]}</span>
                        <div className="schedule-event-main">
                          <Link to={`/applications/${event.applicationId}`} className="row-title">{event.company}</Link>
                          <div className="meta">{event.role}</div>
                        </div>
                        <time dateTime={event.scheduledAt}>
                          {event.dateOnly ? fmtDay(event.scheduledAt) : fmtDateTime(event.scheduledAt)}
                        </time>
                        {event.overdue && <span className="schedule-overdue">Overdue</span>}
                      </article>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
