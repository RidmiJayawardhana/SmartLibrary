const jwt = require('jsonwebtoken');
const speakeasy = require('speakeasy');
const User = require('../models/User');
const { AuditLog } = require('../models/OtherModels');
const email = require('../utils/email');
const { generateOTP, otpExpiresAt, createNotification } = require('../utils/helpers');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { fullName, nic, email: userEmail, contactNumber, address, preferredLanguage, password, membershipType } = req.body;

    const exists = await User.findOne({ $or: [{ email: userEmail }, { nic }] });
    if (exists) return res.status(400).json({ success: false, message: 'Email or NIC already registered' });

    const user = await User.create({
      fullName, nic, email: userEmail, contactNumber, address,
      preferredLanguage: preferredLanguage || 'English',
      password, role: 'member', status: 'pending',
      membershipType: membershipType || 'Adult'
    });

    await email.sendWelcomeEmail(userEmail, fullName);
    await createNotification({ recipient: user._id, type: 'announcement', title: 'Registration Submitted', message: 'Your account is pending approval by a librarian or admin.' });

    res.status(201).json({ success: true, message: 'Registration successful. Awaiting approval.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email: userEmail, password, otpToken } = req.body;
    const user = await User.findOne({ email: userEmail }).select('+password +twoFactorSecret +otp +otpExpires');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    if (user.status === 'pending') return res.status(403).json({ success: false, message: 'Account pending approval' });
    if (user.status === 'suspended') return res.status(403).json({ success: false, message: 'Account suspended' });
    if (user.status === 'expired') return res.status(403).json({ success: false, message: 'Membership expired. Please renew.' });

    // 2FA check
    if (user.twoFactorEnabled) {
      if (!otpToken) return res.status(200).json({ success: false, requires2FA: true, message: 'Enter 2FA code' });
      const valid = speakeasy.totp.verify({ secret: user.twoFactorSecret, encoding: 'base32', token: otpToken, window: 1 });
      if (!valid) return res.status(401).json({ success: false, message: 'Invalid 2FA code' });
    }

    // Log login history
    user.loginHistory.push({ date: new Date(), ip: req.ip, userAgent: req.headers['user-agent'] });
    if (user.loginHistory.length > 20) user.loginHistory.shift();
    await user.save({ validateBeforeSave: false });

    const token = signToken(user._id);
    await AuditLog.create({ action: 'USER_LOGIN', module: 'Auth', performedBy: user._id, ip: req.ip });

    res.json({
      success: true,
      token,
      mustChangePassword: user.mustChangePassword,
      user: {
        _id: user._id, fullName: user.fullName, email: user.email,
        role: user.role, status: user.status, profileImage: user.profileImage,
        mustChangePassword: user.mustChangePassword, twoFactorEnabled: user.twoFactorEnabled
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/forgot-password
exports.forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(404).json({ success: false, message: 'No account with that email' });

    const otp = generateOTP();
    user.otp = otp;
    user.otpExpires = otpExpiresAt();
    await user.save({ validateBeforeSave: false });

    await email.sendPasswordResetEmail(user.email, user.fullName, otp);
    res.json({ success: true, message: 'OTP sent to your email' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/reset-password
exports.resetPassword = async (req, res) => {
  try {
    const { email: userEmail, otp, newPassword } = req.body;
    const user = await User.findOne({ email: userEmail }).select('+otp +otpExpires');
    if (!user || user.otp !== otp || user.otpExpires < Date.now()) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }
    user.password = newPassword;
    user.otp = undefined;
    user.otpExpires = undefined;
    user.mustChangePassword = false;
    await user.save();
    res.json({ success: true, message: 'Password reset successful' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/change-password (authenticated)
exports.changePassword = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.matchPassword(req.body.currentPassword))) {
      return res.status(400).json({ success: false, message: 'Current password incorrect' });
    }
    user.password = req.body.newPassword;
    user.mustChangePassword = false;
    await user.save();
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/setup-2fa
exports.setup2FA = async (req, res) => {
  try {
    const secret = speakeasy.generateSecret({ name: `SmartLibrary:${req.user.email}` });
    await User.findByIdAndUpdate(req.user._id, { twoFactorSecret: secret.base32 });
    res.json({ success: true, secret: secret.base32, otpAuthUrl: secret.otpauth_url });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/verify-2fa
exports.verify2FA = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('+twoFactorSecret');
    const valid = speakeasy.totp.verify({ secret: user.twoFactorSecret, encoding: 'base32', token: req.body.token, window: 1 });
    if (!valid) return res.status(400).json({ success: false, message: 'Invalid code' });
    await User.findByIdAndUpdate(req.user._id, { twoFactorEnabled: true });
    res.json({ success: true, message: '2FA enabled successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/disable-2fa
exports.disable2FA = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { twoFactorEnabled: false, twoFactorSecret: null });
    res.json({ success: true, message: '2FA disabled' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};
