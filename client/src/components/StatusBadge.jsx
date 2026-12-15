export default function StatusBadge({ status }) {
  return <span className={`status s-${status.replace(/\s/g, '').toLowerCase()}`}>{status}</span>;
}
