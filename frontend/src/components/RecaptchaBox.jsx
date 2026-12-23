import { useEffect, useRef } from 'react';

const SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY || '';
let scriptPromise = null;

function loadRecaptchaScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.grecaptcha && window.grecaptcha.render) {
    return Promise.resolve(window.grecaptcha);
  }
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const callbackName = '__onRecaptchaApiLoad';
      window[callbackName] = () => {
        resolve(window.grecaptcha);
        delete window[callbackName];
      };
      const script = document.createElement('script');
      script.src = `https://www.google.com/recaptcha/api.js?onload=${callbackName}&render=explicit`;
      script.async = true;
      script.defer = true;
      script.onerror = () => {
        scriptPromise = null;
        reject(new Error('Failed to load Google reCAPTCHA script'));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

export default function RecaptchaBox({ onTokenChange, resetSignal = 0 }) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const callbackRef = useRef(onTokenChange);

  useEffect(() => {
    callbackRef.current = onTokenChange;
  }, [onTokenChange]);

  useEffect(() => {
    if (!SITE_KEY || !containerRef.current) return undefined;

    let cancelled = false;
    const container = containerRef.current;

    loadRecaptchaScript()
      .then((grecaptcha) => {
        if (cancelled || !container) return;
        if (widgetIdRef.current !== null) return;
        widgetIdRef.current = grecaptcha.render(container, {
          sitekey: SITE_KEY,
          callback: (token) => callbackRef.current(token),
          'expired-callback': () => callbackRef.current(''),
          'error-callback': () => callbackRef.current(''),
        });
      })
      .catch(() => {
        // Handled cleanly when user submits without token
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (resetSignal > 0 && widgetIdRef.current !== null && window.grecaptcha?.reset) {
      window.grecaptcha.reset(widgetIdRef.current);
      callbackRef.current('');
    }
  }, [resetSignal]);

  if (!SITE_KEY) {
    return null;
  }

  return (
    <div className="recaptcha-wrap">
      <div className="recaptcha-scaler">
        <div ref={containerRef} />
      </div>
      <span className="recaptcha-hint">Verification required</span>
    </div>
  );
}
