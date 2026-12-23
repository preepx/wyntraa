// User schema for OTP registration, login, Google OAuth, and password reset

const mongoose = require('mongoose');

const isLocalNewUser = function () {
  return this.isNew && this.authProvider !== 'google';
};

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: {
      type: String,
      required: isLocalNewUser,
      unique: true,
      sparse: true,
      trim: true,
    },
    password: {
      type: String,
      required: isLocalNewUser,
      select: false,
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
    authProvider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local',
    },
    avatar: { type: String },
    isVerified: { type: Boolean, default: false },
    otpHash: { type: String, select: false },
    otpExpires: { type: Date, select: false },
    resetOtpHash: { type: String, select: false },
    resetOtpExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
