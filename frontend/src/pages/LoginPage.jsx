import { useGoogleLogin } from '@react-oauth/google';
import { useRef, useState } from 'react';
import { authApi } from '../api/authApi';
import BrandPanel from '../components/BrandPanel';
import PasswordInput from '../components/PasswordInput';
import RecaptchaBox from '../components/RecaptchaBox';

export default function LoginPage({ onSwitchToSignUp, onAuthSuccess }) {
  const emailInputRef = useRef(null);

  const [view, setView] = useState('login'); // 'login' | 'forgot' | 'reset'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [recaptchaToken, setRecaptchaToken] = useState('');
  const [recaptchaReset, setRecaptchaReset] = useState(0);

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const triggerGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setError('');
      setInfo('');
      setGoogleLoading(true);
      try {
        const data = await authApi.googleLogin({ accessToken: tokenResponse.access_token });
        onAuthSuccess(data.token, data.user);
      } catch (err) {
        setError(err.message);
      } finally {
        setGoogleLoading(false);
      }
    },
    onError: () => {
      setGoogleLoading(false);
      setError('Google sign-in was cancelled or failed. Please try again.');
    },
  });

  const handleGoogleClick = () => {
    setError('');
    setInfo('');
    if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
      setError('Google Client ID is missing in frontend/.env');
      return;
    }
    triggerGoogleLogin();
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const data = await authApi.login({ email, password });
      onAuthSuccess(data.token, data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const data = await authApi.forgotPassword({ email, recaptchaToken });
      setInfo(data.message || 'Password reset OTP generated.');
      setView('reset');
      setRecaptchaReset((n) => n + 1);
    } catch (err) {
      setError(err.message);
      setRecaptchaReset((n) => n + 1);
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const data = await authApi.resetPassword({ email, otp, newPassword });
      setInfo(data.message || 'Password reset successful. Please log in.');
      setOtp('');
      setNewPassword('');
      setPassword('');
      setView('login');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const switchView = (nextView) => {
    setError('');
    setInfo('');
    setRecaptchaToken('');
    setRecaptchaReset((n) => n + 1);
    setView(nextView);
  };

  return (
    <div className="auth-card">
      <BrandPanel mode="login" />

      <section className={`form-panel${view !== 'login' ? ' form-panel-top' : ''}`}>
        {view === 'login' && (
          <>
            <h1 className="form-title">Welcome Back! 👋</h1>
            <p className="form-subtitle">Login to continue your journey</p>

            <div className="social-actions">
              <button
                type="button"
                className="btn btn-google"
                disabled={loading || googleLoading}
                onClick={handleGoogleClick}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z" />
                  <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1C3.3 21.3 7.3 24 12 24z" />
                  <path fill="#FBBC05" d="M5.3 14.2c-.2-.7-.4-1.4-.4-2.2s.2-1.5.4-2.2V6.7H1.3C.5 8.3 0 10.1 0 12s.5 3.7 1.3 5.3l4-3.1z" />
                  <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C18 1.2 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.7l4 3.1c.9-2.9 3.6-5 6.7-5z" />
                </svg>
                <span>{googleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
              </button>

              <button
                type="button"
                className="btn btn-dark"
                onClick={() => emailInputRef.current?.focus()}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z" />
                </svg>
                <span>Continue with Email</span>
              </button>
            </div>

            <div className="divider">
              <span>or</span>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {info && <div className="alert alert-info">{info}</div>}

            <form onSubmit={handleLoginSubmit} className="auth-form">
              <div className="field-group">
                <label htmlFor="login-email" className="field-label">
                  Email
                </label>
                <input
                  ref={emailInputRef}
                  id="login-email"
                  type="email"
                  className="field-input"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              <PasswordInput
                id="login-password"
                label="Password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <div className="forgot-row">
                <button
                  type="button"
                  className="text-link text-link-green"
                  onClick={() => switchView('forgot')}
                >
                  Forgot Password?
                </button>
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <p className="switch-row">
              Don&apos;t have an account?{' '}
              <button type="button" className="text-link" onClick={onSwitchToSignUp}>
                Sign Up
              </button>
            </p>
          </>
        )}

        {view === 'forgot' && (
          <>
            <h1 className="form-title">Forgot Password</h1>
            <p className="form-subtitle">Enter your email to receive a 6-digit reset OTP</p>

            {error && <div className="alert alert-error">{error}</div>}
            {info && <div className="alert alert-info">{info}</div>}

            <form onSubmit={handleForgotSubmit} className="auth-form">
              <div className="field-group">
                <label htmlFor="forgot-email" className="field-label">
                  Email
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  className="field-input"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <RecaptchaBox onTokenChange={setRecaptchaToken} resetSignal={recaptchaReset} />

              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Sending OTP...' : 'Send Reset OTP'}
              </button>
            </form>

            <p className="switch-row">
              Remembered your password?{' '}
              <button type="button" className="text-link" onClick={() => switchView('login')}>
                Back to Login
              </button>
            </p>
          </>
        )}

        {view === 'reset' && (
          <>
            <h1 className="form-title">Reset Password</h1>
            <p className="form-subtitle">Enter the OTP from server console and your new password</p>

            {error && <div className="alert alert-error">{error}</div>}
            {info && <div className="alert alert-info">{info}</div>}

            <form onSubmit={handleResetSubmit} className="auth-form">
              <div className="field-group">
                <label htmlFor="reset-otp" className="field-label">
                  6-Digit OTP
                </label>
                <input
                  id="reset-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  className="field-input"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                />
              </div>

              <PasswordInput
                id="reset-password"
                label="New Password"
                placeholder="Create a new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={6}
              />

              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>

            <p className="switch-row">
              <button type="button" className="text-link" onClick={() => switchView('login')}>
                Back to Login
              </button>
            </p>
          </>
        )}
      </section>
    </div>
  );
}
