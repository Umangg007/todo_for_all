import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api, setAuthToken } from '../api/api';
import { useAuth } from '../state/AuthContext';
import TextInput from '../components/TextInput';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { setAuth } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/api/auth/register', { name, email, password });
      setAuth(res.data.token, res.data.user);
      setAuthToken(res.data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err?.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-md gap-4">
      <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Create account</h2>

        {error ? (
          <div className="mt-3 rounded-xl border border-pink-500/30 bg-babyPink-100 px-3 py-2 text-sm text-slate-800">
            {error}
          </div>
        ) : null}

        <form onSubmit={onSubmit} className="mt-4 grid gap-3">
          <label className="grid gap-1 text-sm text-slate-700">
            Name
            <TextInput value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="grid gap-1 text-sm text-slate-700">
            Email
            <TextInput value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
          </label>
          <label className="grid gap-1 text-sm text-slate-700">
            Password
            <TextInput value={password} onChange={(e) => setPassword(e.target.value)} type="password" />
          </label>
          <button
            className="mt-1 rounded-xl border border-sky-400/50 bg-gradient-to-r from-sky-200 to-pink-200 px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:from-sky-100 hover:to-pink-100 disabled:opacity-60"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Creating...' : 'Register'}
          </button>
        </form>

        <div className="mt-4 text-sm text-slate-600">
          Already have an account? <Link className="font-medium text-sky-800 hover:underline" to="/login">Login</Link>
        </div>
      </div>
    </div>
  );
}
