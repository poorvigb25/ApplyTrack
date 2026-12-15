import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import ErrorNotice from '../components/ErrorNotice';
import { Input } from '../components/Field';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../services/api';

export default function Login() {
  const { login } = useAuth();
  const [f, setF] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!f.email.trim() || !f.password) return setError('Enter your email and password');
    setBusy(true);
    setError('');
    try {
      await login(f.email, f.password);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <form className="auth-box" onSubmit={submit} noValidate>
        <div className="brand">ApplyTrack</div>
        <h1>Log in</h1>
        <ErrorNotice message={error} onClose={() => setError('')} />
        <Input label="Email" type="email" autoComplete="email" autoFocus value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <Input label="Password" type="password" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        <Button type="submit" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</Button>
        <p className="meta">No account? <Link to="/register">Create one</Link></p>
      </form>
    </div>
  );
}
