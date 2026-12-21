import { useEffect, useState } from 'react';
import { authApi } from './api/authApi';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import './App.css';

const TOKEN_KEY = 'reusehub_token';

export default function App() {
  // Always start on the Login page by default
  const [page, setPage] = useState('login'); // 'login' | 'signup'
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return;

    let cancelled = false;
    authApi
      .getMe(token)
      .then((data) => {
        if (!cancelled && data.user) {
          setUser(data.user);
        }
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
      })
      .finally(() => {
        if (!cancelled) {
          setCheckingSession(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleAuthSuccess = (token, authenticatedUser) => {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    }
    setUser(authenticatedUser);
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setPage('login');
  };

  if (checkingSession) {
    return (
      <main className="page-shell">
        <div className="session-card">Loading...</div>
      </main>
    );
  }

  if (user) {
    return (
      <main className="page-shell">
        <section className="session-card">
          <div className="session-badge">Verified Account</div>
          <h1 className="form-title">Welcome, {user.name}!</h1>
          <p className="form-subtitle">Signed in to ReUseHub as {user.email}</p>
          <button type="button" className="btn btn-primary" onClick={handleLogout}>
            Logout
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="page-shell">
      {page === 'login' ? (
        <LoginPage
          onSwitchToSignUp={() => setPage('signup')}
          onAuthSuccess={handleAuthSuccess}
        />
      ) : (
        <SignUpPage
          onSwitchToLogin={() => setPage('login')}
          onAuthSuccess={handleAuthSuccess}
        />
      )}
    </main>
  );
}
