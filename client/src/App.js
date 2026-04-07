import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import PrivateRoute from './components/PrivateRoute';
import { useAuth } from './state/AuthContext';

export default function App() {
  const { token, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-babyPink-100 via-skyBlue-100 to-babyPink-50 text-slate-800">
      <header className="sticky top-0 z-10 border-b border-slate-900/10 bg-white/60 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="text-base font-semibold tracking-wide sm:text-lg">Smart Task & Notes</div>
          <nav className="flex items-center gap-3 text-sm">
            {!token ? (
              <>
                <Link className="rounded-lg px-2 py-1 text-sky-800 hover:bg-sky-100/60" to="/login">
                  Login
                </Link>
                <Link className="rounded-lg px-2 py-1 text-pink-800 hover:bg-pink-100/60" to="/register">
                  Register
                </Link>
              </>
            ) : (
              <button
                className="rounded-xl border border-slate-900/10 bg-white/70 px-3 py-1.5 text-sm font-medium hover:bg-white"
                onClick={logout}
                type="button"
              >
                Logout
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-6">
        <Routes>
          <Route path="/" element={<Navigate to={token ? '/dashboard' : '/login'} replace />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <DashboardPage />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<div className="rounded-2xl bg-white/70 p-6 shadow-sm">Page not found</div>} />
        </Routes>
      </main>
    </div>
  );
}
