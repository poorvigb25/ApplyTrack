import { Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Header({ onMenu }) {
  const { user } = useAuth();
  return (
    <header className="topbar">
      <button type="button" className="icon-btn menu-btn" onClick={onMenu} aria-label="Open navigation">
        <Menu size={18} />
      </button>
      <span className="topbar-user">{user.email}</span>
    </header>
  );
}
