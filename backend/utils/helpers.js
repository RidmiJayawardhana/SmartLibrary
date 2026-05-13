const crypto = require('crypto');
const { Notification } = require('../models/OtherModels');

// ── OTP ───────────────────────────────────────────────────────────────────────
exports.generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

exports.otpExpiresAt = () => new Date(Date.now() + 10 * 60 * 1000); // 10 min

// ── Fine Calculator ───────────────────────────────────────────────────────────
exports.calculateFine = async (dueDate, returnDate, finePerDay = 10, maxFine = 500, gracePeriod = 1) => {
  const due = new Date(dueDate);
  const returned = new Date(returnDate || Date.now());
  const diffMs = returned - due;
  const daysOverdue = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)) - gracePeriod);
  const fine = Math.min(daysOverdue * finePerDay, maxFine);
  return { daysOverdue, fine };
};

// ── Pagination ─────────────────────────────────────────────────────────────────
exports.paginate = (query, page = 1, limit = 10) => {
  const skip = (parseInt(page) - 1) * parseInt(limit);
  return query.skip(skip).limit(parseInt(limit));
};

exports.paginationMeta = (total, page, limit) => ({
  total,
  page: parseInt(page),
  pages: Math.ceil(total / parseInt(limit)),
  limit: parseInt(limit)
});

// ── In-system Notification ────────────────────────────────────────────────────
exports.createNotification = async ({ recipient, type, title, message, channel = 'in-system' }) => {
  try {
    await Notification.create({ recipient, type, title, message, channel });
  } catch (err) {
    console.error('Notification error:', err.message);
  }
};

// ── Payment ID Generator ───────────────────────────────────────────────────────
exports.generatePaymentId = () => `PAY-${Date.now()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

// ── Copy ID Generator ─────────────────────────────────────────────────────────
exports.generateCopyId = (isbn, index) => `${isbn.slice(-4)}-COPY-${String(index).padStart(3, '0')}`;

// ── Get Setting Value ─────────────────────────────────────────────────────────
const { Settings } = require('../models/OtherModels');
exports.getSetting = async (key, fallback = null) => {
  const s = await Settings.findOne({ key });
  return s ? s.value : fallback;
};
