import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Briefcase, LayoutGrid, CalendarDays, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ open, onNavigate }) {
  const { user, logout } = useAuth();
  const link = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;
  return (
    <aside className={`sidebar${open ? ' open' : ''}`}>
      <div className="brand">ApplyTrack</div>
      <nav onClick={onNavigate}>
        <NavLink to="/dashboard" className={link}><LayoutDashboard size={16} />Dashboard</NavLink>
        <NavLink to="/applications" className={link}><Briefcase size={16} />Applications</NavLink>
        <NavLink to="/board" className={link}><LayoutGrid size={16} />Board</NavLink>
        <NavLink to="/schedule" className={link}><CalendarDays size={16} />Schedule</NavLink>
      </nav>
      <div className="sidebar-foot">
        <div className="user" title={user.email}>{user.name}</div>
        <button type="button" className="nav-link" onClick={logout}><LogOut size={16} />Log out</button>
      </div>
    </aside>
  );
}
