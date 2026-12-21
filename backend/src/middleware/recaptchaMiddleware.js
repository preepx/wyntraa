// Google reCAPTCHA (v2 / v3) server-side verification middleware

const SITEVERIFY_URL = 'https://www.google.com/recaptcha/api/siteverify';

const getMinScore = () => {
  const parsed = Number(process.env.RECAPTCHA_MIN_SCORE);
  return Number.isFinite(parsed) && parsed >= 0 && parsed <= 1 ? parsed : 0.5;
};

/**
 * Verifies Google reCAPTCHA token from req.body.recaptchaToken or x-recaptcha-token header
 * when RECAPTCHA_ENABLED=true.
 */
const verifyRecaptcha = async (req, res, next) => {
  try {
    if (String(process.env.RECAPTCHA_ENABLED).toLowerCase() !== 'true') {
      return next();
    }

    const secret = process.env.RECAPTCHA_SECRET_KEY;
    if (!secret) {
      return res.status(500).json({
        message: 'Server configuration error: RECAPTCHA_SECRET_KEY missing',
      });
    }

    const token =
      (req.body && req.body.recaptchaToken) || req.headers['x-recaptcha-token'];

    if (!token || typeof token !== 'string' || !token.trim()) {
      return res.status(400).json({ message: 'reCAPTCHA token is required' });
    }

    const params = new URLSearchParams({
      secret,
      response: token.trim(),
    });
    if (req.ip) {
      params.append('remoteip', req.ip);
    }

    const response = await fetch(SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      return res.status(502).json({ message: 'Failed to reach reCAPTCHA verification service' });
    }

    const data = await response.json();
    if (!data.success) {
      return res.status(400).json({
        message: 'reCAPTCHA verification failed',
        errors: data['error-codes'] || [],
      });
    }

    // Enforce minimum score when Google returns a v3 score
    if (typeof data.score === 'number' && data.score < getMinScore()) {
      return res.status(403).json({
        message: 'reCAPTCHA score too low. Request blocked.',
      });
    }

    req.recaptcha = data;
    return next();
  } catch (err) {
    console.error('reCAPTCHA error:', err);
    return res.status(500).json({ message: 'reCAPTCHA verification error' });
  }
};

module.exports = { verifyRecaptcha };
