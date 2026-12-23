import { useEffect, useState } from 'react';
import { authApi } from './api/authApi';
import AuthModal from './components/AuthModal';
import HomePage from './pages/HomePage';
import './App.css';

const TOKEN_KEY = 'reusehub_token';

export default function App() {
  const [user, setUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'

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
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleOpenAuth = (mode) => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (token, authenticatedUser) => {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    }
    setUser(authenticatedUser);
    setAuthModalOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  return (
    <>
      <HomePage
        user={user}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
      />
      <AuthModal
        isOpen={authModalOpen}
        mode={authMode}
        onChangeMode={setAuthMode}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </>
  );
}
