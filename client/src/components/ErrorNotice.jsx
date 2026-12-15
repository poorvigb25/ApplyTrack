import { X } from 'lucide-react';

export default function ErrorNotice({ message, onClose }) {
  if (!message) return null;
  return (
    <div className="notice" role="alert">
      <span>{message}</span>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss">
          <X size={14} />
        </button>
      )}
    </div>
  );
}
