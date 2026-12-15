import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="auth">
      <div className="auth-box">
        <h1>Page not found</h1>
        <p className="meta">The page you requested does not exist.</p>
        <Link to="/dashboard">Go to dashboard</Link>
      </div>
    </div>
  );
}
