import { useState } from 'react';
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import { authApi } from '../api/authApi';
import BrandPanel from '../components/BrandPanel';
import PasswordInput from '../components/PasswordInput';
import RecaptchaBox from '../components/RecaptchaBox';

export default function SignUpPage({ onSwitchToLogin, onAuthSuccess }) {
  const [step, setStep] = useState('register'); // 'register' | 'verify'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [otp, setOtp] = useState('');
  const [recaptchaToken, setRecaptchaToken] = useState('');
  const [recaptchaReset, setRecaptchaReset] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!phone || !isValidPhoneNumber(phone)) {
      setError('Please enter a valid mobile number.');
      return;
    }

    if (!agreed) {
      setError('Please agree to the Terms & Conditions and Privacy Policy.');
      return;
    }

    setLoading(true);
    try {
      const data = await authApi.register({ name, email, phone, password, recaptchaToken });
      setInfo(data.message || 'Account created. Enter the OTP sent to your email.');
      setStep('verify');
      setRecaptchaToken('');
      setRecaptchaReset((n) => n + 1);
    } catch (err) {
      setError(err.message);
      setRecaptchaReset((n) => n + 1);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const data = await authApi.verifyOtp({ email, otp });
      onAuthSuccess(data.token, data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const data = await authApi.resendOtp({ email, recaptchaToken });
      setInfo(data.message || 'A new OTP was generated.');
      setRecaptchaReset((n) => n + 1);
    } catch (err) {
      setError(err.message);
      setRecaptchaReset((n) => n + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <BrandPanel mode="signup" />

      <section className="form-panel">
        {step === 'register' ? (
          <>
            <h1 className="form-title">Create an Account</h1>
            <p className="form-subtitle">Join ReUseHub and start selling or buying</p>

            {error && <div className="alert alert-error">{error}</div>}
            {info && <div className="alert alert-info">{info}</div>}

            <form onSubmit={handleRegisterSubmit} className="auth-form">
              <div className="field-group">
                <label htmlFor="signup-name" className="field-label">
                  Full Name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  className="field-input"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                />
              </div>

              <div className="field-group">
                <label htmlFor="signup-email" className="field-label">
                  Email
                </label>
                <input
                  id="signup-email"
                  type="email"
                  className="field-input"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              <div className="field-group">
                <label htmlFor="signup-phone" className="field-label">
                  Mobile Number
                </label>
                <PhoneInput
                  id="signup-phone"
                  international
                  defaultCountry="IN"
                  countryCallingCodeEditable={false}
                  placeholder="Enter mobile number"
                  value={phone}
                  onChange={(val) => setPhone(val || '')}
                  className="phone-input-field"
                />
              </div>

              <PasswordInput
                id="signup-password"
                label="Password"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
              />

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                />
                <span>
                  I agree to the <span className="terms-highlight">Terms &amp; Conditions</span> and{' '}
                  <span className="terms-highlight">Privacy Policy</span>
                </span>
              </label>

              <RecaptchaBox onTokenChange={setRecaptchaToken} resetSignal={recaptchaReset} />

              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <p className="switch-row">
              Already have an account?{' '}
              <button type="button" className="text-link" onClick={onSwitchToLogin}>
                Login
              </button>
            </p>
          </>
        ) : (
          <>
            <h1 className="form-title">Verify Your Email</h1>
            <p className="form-subtitle">
              Enter the 6-digit OTP sent to <strong>{email}</strong>
            </p>

            {error && <div className="alert alert-error">{error}</div>}
            {info && <div className="alert alert-info">{info}</div>}

            <form onSubmit={handleVerifySubmit} className="auth-form">
              <div className="field-group">
                <label htmlFor="verify-otp" className="field-label">
                  6-Digit OTP
                </label>
                <input
                  id="verify-otp"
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

              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Verifying...' : 'Verify & Continue'}
              </button>

              <RecaptchaBox onTokenChange={setRecaptchaToken} resetSignal={recaptchaReset} />

              <button
                type="button"
                className="btn btn-google"
                disabled={loading}
                onClick={handleResendOtp}
              >
                Resend OTP
              </button>
            </form>

            <p className="switch-row">
              Want to use another email?{' '}
              <button
                type="button"
                className="text-link"
                onClick={() => {
                  setError('');
                  setInfo('');
                  setStep('register');
                }}
              >
                Go Back
              </button>
            </p>
          </>
        )}
      </section>
    </div>
  );
}
