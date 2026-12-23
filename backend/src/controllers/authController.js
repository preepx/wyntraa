// Auth controllers: register (with OTP), verifyOtp, resendOtp, login, forgotPassword, resetPassword, and getMe

const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');

const googleOAuthClient = new OAuth2Client();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+[1-9]\d{6,14}$/;

const getOtpExpiryMinutes = () => {
  const parsed = Number(process.env.OTP_EXPIRY_MINUTES);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 10;
};

const hashOtp = (otp) => crypto.createHash('sha256').update(String(otp)).digest('hex');

const safeHashEquals = (hashA, hashB) => {
  const bufA = Buffer.from(hashA, 'hex');
  const bufB = Buffer.from(hashB, 'hex');
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
};

const signToken = (userId) => {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }
  return jwt.sign({ id: userId }, jwtSecret, { expiresIn: '7d' });
};

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || null,
  avatar: user.avatar || null,
  authProvider: user.authProvider || 'local',
  isVerified: user.isVerified,
});

/**
 * Generates a 6-digit OTP, stores its SHA-256 hash + expiration on the given user fields,
 * and logs/delivers it (replace console.log with Nodemailer/SMTP for production).
 */
const issueAndSendOtp = async (
  user,
  { hashField = 'otpHash', expiresField = 'otpExpires', label = 'OTP' } = {}
) => {
  const otp = crypto.randomInt(100000, 1000000).toString();
  const expiryMinutes = getOtpExpiryMinutes();

  user[hashField] = hashOtp(otp);
  user[expiresField] = new Date(Date.now() + expiryMinutes * 60 * 1000);
  await user.save();

  // TODO: Integrate an email service (e.g. Nodemailer) here for production delivery.
  console.log(`[${label}] Email: ${user.email} | Code: ${otp} | Expires in ${expiryMinutes} min`);
};

const validateUserOtp = (
  user,
  otp,
  { hashField = 'otpHash', expiresField = 'otpExpires' } = {}
) => {
  const storedHash = user[hashField];
  const storedExpires = user[expiresField];

  if (!storedHash || !storedExpires || storedExpires.getTime() < Date.now()) {
    return { ok: false, message: 'OTP has expired. Please request a new OTP.' };
  }

  const candidateHash = hashOtp(String(otp).trim());
  if (!safeHashEquals(candidateHash, storedHash)) {
    return { ok: false, message: 'Invalid OTP' };
  }

  return { ok: true };
};

const register = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body || {};

    if (!name || !email || !phone || !password) {
      return res
        .status(400)
        .json({ message: 'Name, email, mobile number, and password are required' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    const normalizedPhone = String(phone).trim();
    if (!PHONE_REGEX.test(normalizedPhone)) {
      return res
        .status(400)
        .json({ message: 'Please provide a valid mobile number with country code' });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser && existingUser.isVerified) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const existingPhoneUser = await User.findOne({ phone: normalizedPhone });
    if (existingPhoneUser && existingPhoneUser.email !== normalizedEmail) {
      if (existingPhoneUser.isVerified) {
        return res
          .status(409)
          .json({ message: 'An account with this mobile number already exists' });
      }
      // Clear stale phone on abandoned unverified record so the new user can claim it
      existingPhoneUser.phone = undefined;
      await existingPhoneUser.save();
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);

    let user;
    if (existingUser) {
      // Allow re-registration to refresh details & OTP when account is not yet verified
      existingUser.name = String(name).trim();
      existingUser.phone = normalizedPhone;
      existingUser.password = hashedPassword;
      user = existingUser;
    } else {
      user = new User({
        name: String(name).trim(),
        email: normalizedEmail,
        phone: normalizedPhone,
        password: hashedPassword,
        isVerified: false,
      });
    }

    await issueAndSendOtp(user);

    return res.status(existingUser ? 200 : 201).json({
      message: 'Account created. Please verify the OTP sent to your email (check server console in dev).',
      email: user.email,
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body || {};

    if (!email || !otp) {
      return res.status(400).json({ message: 'Email and OTP are required' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+otpHash +otpExpires');

    if (!user) {
      return res.status(404).json({ message: 'Account not found' });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: 'Account is already verified' });
    }

    const check = validateUserOtp(user, otp);
    if (!check.ok) {
      return res.status(400).json({ message: check.message });
    }

    user.isVerified = true;
    user.otpHash = undefined;
    user.otpExpires = undefined;
    await user.save();

    const token = signToken(user._id);

    return res.status(200).json({
      message: 'Account verified successfully',
      token,
      user: formatUser(user),
    });
  } catch (err) {
    console.error('Verify OTP error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const resendOtp = async (req, res) => {
  try {
    const { email } = req.body || {};

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({ message: 'Account not found' });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: 'Account is already verified' });
    }

    await issueAndSendOtp(user);

    return res.status(200).json({
      message: 'A new OTP has been generated (check server console in dev).',
      email: user.email,
    });
  } catch (err) {
    console.error('Resend OTP error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.password) {
      return res.status(400).json({
        message: 'This account uses Google Sign-In. Please click Continue with Google.',
      });
    }

    const isPasswordMatch = await bcrypt.compare(String(password), user.password);
    if (!isPasswordMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        message: 'Account not verified. Please verify your OTP before logging in.',
      });
    }

    const token = signToken(user._id);

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: formatUser(user),
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body || {};

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({ message: 'Account not found' });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        message: 'Account not verified. Please verify your account first.',
      });
    }

    await issueAndSendOtp(user, {
      hashField: 'resetOtpHash',
      expiresField: 'resetOtpExpires',
      label: 'RESET OTP',
    });

    return res.status(200).json({
      message: 'Password reset OTP generated (check server console in dev).',
      email: user.email,
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body || {};

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: 'Email, OTP, and newPassword are required' });
    }

    if (String(newPassword).length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters long' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select(
      '+resetOtpHash +resetOtpExpires'
    );

    if (!user) {
      return res.status(404).json({ message: 'Account not found' });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        message: 'Account not verified. Please verify your account first.',
      });
    }

    const check = validateUserOtp(user, otp, {
      hashField: 'resetOtpHash',
      expiresField: 'resetOtpExpires',
    });
    if (!check.ok) {
      return res.status(400).json({ message: check.message });
    }

    user.password = await bcrypt.hash(String(newPassword), 10);
    user.resetOtpHash = undefined;
    user.resetOtpExpires = undefined;
    await user.save();

    return res.status(200).json({
      message: 'Password reset successful. You can now log in with your new password.',
    });
  } catch (err) {
    console.error('Reset password error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const verifyGoogleCredentials = async ({ idToken, accessToken }) => {
  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  if (!googleClientId) {
    const err = new Error('Server configuration error: GOOGLE_CLIENT_ID missing');
    err.statusCode = 500;
    throw err;
  }

  if (idToken) {
    const ticket = await googleOAuthClient.verifyIdToken({
      idToken,
      audience: googleClientId,
    });
    const payload = ticket.getPayload();
    if (!payload || !payload.email || !payload.email_verified) {
      const err = new Error('Google account email is not verified');
      err.statusCode = 401;
      throw err;
    }
    return {
      sub: payload.sub,
      email: payload.email,
      name: payload.name,
      picture: payload.picture,
    };
  }

  if (accessToken) {
    const tokenInfoRes = await fetch(
      `https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=${encodeURIComponent(
        accessToken
      )}`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!tokenInfoRes.ok) {
      const err = new Error('Invalid or expired Google access token');
      err.statusCode = 401;
      throw err;
    }
    const tokenInfo = await tokenInfoRes.json();
    const audienceMatches =
      tokenInfo.aud === googleClientId || tokenInfo.azp === googleClientId;
    if (!audienceMatches) {
      const err = new Error('Google token does not match this application');
      err.statusCode = 401;
      throw err;
    }

    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(5000),
    });
    if (!userInfoRes.ok) {
      const err = new Error('Failed to fetch Google user profile');
      err.statusCode = 401;
      throw err;
    }
    const profile = await userInfoRes.json();
    if (!profile || !profile.email || !profile.email_verified) {
      const err = new Error('Google account email is not verified');
      err.statusCode = 401;
      throw err;
    }
    return {
      sub: profile.sub,
      email: profile.email,
      name: profile.name,
      picture: profile.picture,
    };
  }

  const err = new Error('Google token is required');
  err.statusCode = 400;
  throw err;
};

const googleLogin = async (req, res) => {
  try {
    const { idToken, accessToken } = req.body || {};
    const profile = await verifyGoogleCredentials({ idToken, accessToken });

    const normalizedEmail = String(profile.email).trim().toLowerCase();
    let user = await User.findOne({
      $or: [{ googleId: profile.sub }, { email: normalizedEmail }],
    });

    if (user) {
      let dirty = false;
      if (!user.googleId) {
        user.googleId = profile.sub;
        dirty = true;
      }
      if (!user.isVerified) {
        user.isVerified = true;
        user.otpHash = undefined;
        user.otpExpires = undefined;
        dirty = true;
      }
      if (!user.avatar && profile.picture) {
        user.avatar = profile.picture;
        dirty = true;
      }
      if (dirty) {
        await user.save();
      }
    } else {
      user = new User({
        name: (profile.name || normalizedEmail.split('@')[0]).trim(),
        email: normalizedEmail,
        googleId: profile.sub,
        authProvider: 'google',
        avatar: profile.picture || undefined,
        isVerified: true,
      });
      await user.save();
    }

    const token = signToken(user._id);

    return res.status(200).json({
      message: 'Google login successful',
      token,
      user: formatUser(user),
    });
  } catch (err) {
    console.error('Google login error:', err);
    const status = err.statusCode || 401;
    return res.status(status).json({ message: err.message || 'Google authentication failed' });
  }
};

const getMe = async (req, res) => {
  return res.status(200).json({ user: formatUser(req.user) });
};

module.exports = {
  register,
  verifyOtp,
  resendOtp,
  login,
  googleLogin,
  forgotPassword,
  resetPassword,
  getMe,
};
