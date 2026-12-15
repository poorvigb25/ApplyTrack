import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import ErrorNotice from '../components/ErrorNotice';
import { Input } from '../components/Field';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../services/api';

export default function Register() {
  const { register } = useAuth();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const bind = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }), error: errors[k] });

  const submit = async (e) => {
    e.preventDefault();
    const v = {};
    if (!f.name.trim()) v.name = 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) v.email = 'Enter a valid email address';
    if (f.password.length < 8) v.password = 'Use at least 8 characters';
    setErrors(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    setError('');
    try {
      await register(f.name, f.email, f.password);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <form className="auth-box" onSubmit={submit} noValidate>
        <div className="brand">ApplyTrack</div>
        <h1>Create account</h1>
        <ErrorNotice message={error} onClose={() => setError('')} />
        <Input label="Name" autoComplete="name" autoFocus {...bind('name')} />
        <Input label="Email" type="email" autoComplete="email" {...bind('email')} />
        <Input label="Password" type="password" autoComplete="new-password" {...bind('password')} />
        <Button type="submit" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</Button>
        <p className="meta">Already registered? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
