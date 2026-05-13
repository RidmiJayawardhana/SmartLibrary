const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  fullName:       { type: String, required: true, trim: true },
  email:          { type: String, required: true, unique: true, lowercase: true },
  password:       { type: String, required: true, minlength: 8 },
  role:           { type: String, enum: ['admin', 'librarian', 'member'], default: 'member' },
  username:       { type: String, sparse: true },
  nic:            { type: String, sparse: true },
  contactNumber:  { type: String },
  address:        { type: String },
  profileImage:   { type: String },
  preferredLanguage: { type: String, enum: ['English', 'Sinhala', 'Tamil'], default: 'English' },

  // Status
  status:         { type: String, enum: ['pending', 'active', 'suspended', 'expired'], default: 'pending' },
  isFirstLogin:   { type: Boolean, default: true },
  mustChangePassword: { type: Boolean, default: false },

  // 2FA
  twoFactorEnabled: { type: Boolean, default: false },
  twoFactorSecret:  { type: String },

  // OTP
  otp:            { type: String },
  otpExpires:     { type: Date },

  // Membership
  membershipType: { type: String, enum: ['Student', 'Adult', 'Senior Citizen', 'Staff', 'Child'] },
  membershipStart:  { type: Date },
  membershipExpiry: { type: Date },

  // Borrowing
  currentBorrowCount: { type: Number, default: 0 },
  totalFinesDue:      { type: Number, default: 0 },

  // Session tracking
  loginHistory: [{
    date:      Date,
    ip:        String,
    userAgent: String
  }],
  activeSessions: [{
    token:     String,
    ip:        String,
    userAgent: String,
    createdAt: { type: Date, default: Date.now }
  }],

  createdBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: { type: Date }
}, { timestamps: true });

// Hash password
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password
userSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', userSchema);
