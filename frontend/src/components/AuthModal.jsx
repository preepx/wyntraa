import { useEffect } from 'react';
import LoginPage from '../pages/LoginPage';
import SignUpPage from '../pages/SignUpPage';

export default function AuthModal({ isOpen, mode, onChangeMode, onClose, onAuthSuccess }) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'login' ? 'Login' : 'Sign Up'}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="modal-shell">
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close modal"
          title="Close"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {mode === 'login' ? (
          <LoginPage
            onSwitchToSignUp={() => onChangeMode('signup')}
            onAuthSuccess={onAuthSuccess}
          />
        ) : (
          <SignUpPage
            onSwitchToLogin={() => onChangeMode('login')}
            onAuthSuccess={onAuthSuccess}
          />
        )}
      </div>
    </div>
  );
}
