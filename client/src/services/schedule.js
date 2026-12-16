const CLOSED_STATUSES = new Set(['Accepted', 'Rejected', 'Withdrawn']);
const DAY_MS = 24 * 60 * 60 * 1000;

export const localDayKey = (date) => [
  date.getFullYear(),
  String(date.getMonth() + 1).padStart(2, '0'),
  String(date.getDate()).padStart(2, '0'),
].join('-');

const localDayEnd = (dateOnly) => {
  const [year, month, day] = dateOnly.split('-').map(Number);
  return new Date(year, month - 1, day, 23, 59, 59, 999);
};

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

export const prepareScheduleEvents = (events, now = new Date()) => events.flatMap((event) => {
  const dueAt = event.dateOnly ? localDayEnd(event.scheduledAt) : new Date(event.scheduledAt);
  if (Number.isNaN(dueAt.getTime())) return [];
  return [{
    ...event,
    dueAt,
    dayKey: localDayKey(dueAt),
    overdue: dueAt < now && !CLOSED_STATUSES.has(event.status),
  }];
});

export const summarizeScheduleEvents = (events, now = new Date()) => {
  const todayKey = localDayKey(now);
  const weekLimit = new Date(now.getTime() + 7 * DAY_MS);
  return {
    today: events.filter((event) => event.dayKey === todayKey).length,
    upcoming: events.filter((event) => event.dueAt > now && event.dueAt <= weekLimit).length,
    overdue: events.filter((event) => event.overdue).length,
  };
};

export const filterScheduleEvents = (events, { eventType = 'all', period = 'all' } = {}, now = new Date()) => {
  const todayKey = localDayKey(now);
  const weekLimit = new Date(now.getTime() + 7 * DAY_MS);
  const monthLimit = new Date(now.getTime() + 30 * DAY_MS);
  return events.filter((event) => {
    if (eventType !== 'all' && event.type !== eventType) return false;
    if (period === 'today') return event.dayKey === todayKey;
    if (period === 'next7') return event.dueAt >= now && event.dueAt <= weekLimit;
    if (period === 'next30') return event.dueAt >= now && event.dueAt <= monthLimit;
    if (period === 'overdue') return event.overdue;
    return true;
  }).sort((a, b) => a.dueAt - b.dueAt);
};

export const groupScheduleEvents = (events, now = new Date()) => {
  const todayKey = localDayKey(now);
  const tomorrowKey = localDayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  const groups = events.reduce((result, event) => {
    const last = result[result.length - 1];
    if (!last || last.key !== event.dayKey) result.push({ key: event.dayKey, events: [event] });
    else last.events.push(event);
    return result;
  }, []);
  return groups.map((group) => ({
    ...group,
    label: groupLabel(group.key, todayKey, tomorrowKey),
  }));
};
