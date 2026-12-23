// Auth routes: /register, /verify-otp, /resend-otp, /login, /google, /forgot-password, /reset-password, /me

const express = require('express');
const router = express.Router();
const {
  register,
  verifyOtp,
  resendOtp,
  login,
  googleLogin,
  forgotPassword,
  resetPassword,
  getMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { verifyRecaptcha } = require('../middleware/recaptchaMiddleware');

router.post('/register', verifyRecaptcha, register);
router.post('/verify-otp', verifyOtp);
router.post('/resend-otp', verifyRecaptcha, resendOtp);
router.post('/login', login);
router.post('/google', googleLogin);
router.post('/forgot-password', verifyRecaptcha, forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/me', protect, getMe);

module.exports = router;
