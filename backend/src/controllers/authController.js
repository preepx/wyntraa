// Auth controllers: register (with OTP), verifyOtp, resendOtp, login, forgotPassword, resetPassword, and getMe

const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    const { name, email, password } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser && existingUser.isVerified) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);

    let user;
    if (existingUser) {
      // Allow re-registration to refresh details & OTP when account is not yet verified
      existingUser.name = String(name).trim();
      existingUser.password = hashedPassword;
      user = existingUser;
    } else {
      user = new User({
        name: String(name).trim(),
        email: normalizedEmail,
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

const getMe = async (req, res) => {
  return res.status(200).json({ user: formatUser(req.user) });
};

module.exports = {
  register,
  verifyOtp,
  resendOtp,
  login,
  forgotPassword,
  resetPassword,
  getMe,
};
