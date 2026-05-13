const mongoose = require('mongoose');

// ─── Fine ────────────────────────────────────────────────────────────────────
const fineSchema = new mongoose.Schema({
  member:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  borrowRecord: { type: mongoose.Schema.Types.ObjectId, ref: 'BorrowRecord' },
  amount:       { type: Number, required: true },
  reason:       { type: String, enum: ['overdue', 'lost', 'damaged'], default: 'overdue' },
  daysOverdue:  { type: Number },
  status:       { type: String, enum: ['pending', 'paid', 'waived', 'partial'], default: 'pending' },
  paidAmount:   { type: Number, default: 0 },
  waivedAmount: { type: Number, default: 0 },
  waivedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  waivedReason: { type: String },
  paidAt:       { type: Date },
  processedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });
const Fine = mongoose.model('Fine', fineSchema);

// ─── Payment ─────────────────────────────────────────────────────────────────
const paymentSchema = new mongoose.Schema({
  paymentId:    { type: String, required: true, unique: true },
  member:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type:         { type: String, enum: ['fine', 'membership', 'replacement', 'acquisition'], required: true },
  amount:       { type: Number, required: true },
  method:       { type: String, enum: ['cash', 'card', 'online'], required: true },
  status:       { type: String, enum: ['pending', 'completed', 'failed', 'refunded'], default: 'completed' },
  reference:    { type: String }, // PayHere ref or receipt no
  fine:         { type: mongoose.Schema.Types.ObjectId, ref: 'Fine' },
  membership:   { type: mongoose.Schema.Types.ObjectId, ref: 'Membership' },
  processedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes:        { type: String }
}, { timestamps: true });
const Payment = mongoose.model('Payment', paymentSchema);

// ─── Membership ───────────────────────────────────────────────────────────────
const membershipSchema = new mongoose.Schema({
  member:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type:        { type: String, enum: ['Student', 'Adult', 'Senior Citizen', 'Staff', 'Child'], required: true },
  startDate:   { type: Date, required: true },
  expiryDate:  { type: Date, required: true },
  fee:         { type: Number, default: 0 },
  status:      { type: String, enum: ['active', 'expired', 'suspended'], default: 'active' },
  renewedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  renewedAt:   { type: Date },
  paymentId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' }
}, { timestamps: true });
const Membership = mongoose.model('Membership', membershipSchema);

// ─── Supplier ─────────────────────────────────────────────────────────────────
const supplierSchema = new mongoose.Schema({
  name:          { type: String, required: true },
  contactPerson: { type: String },
  phone:         { type: String },
  email:         { type: String },
  address:       { type: String },
  isActive:      { type: Boolean, default: true },
  addedBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });
const Supplier = mongoose.model('Supplier', supplierSchema);

// ─── Acquisition ─────────────────────────────────────────────────────────────
const acquisitionSchema = new mongoose.Schema({
  book:          { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
  supplier:      { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
  type:          { type: String, enum: ['purchase', 'donation'], default: 'purchase' },
  purchaseDate:  { type: Date, default: Date.now },
  costPerCopy:   { type: Number },
  numberOfCopies:{ type: Number, required: true },
  totalCost:     { type: Number },
  fundingSource: { type: String, enum: ['Government', 'Donation', 'Library Fund', 'Other'] },
  donorName:     { type: String },
  donorContact:  { type: String },
  acknowledgedReceipt: { type: Boolean, default: false },
  notes:         { type: String },
  processedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });
const Acquisition = mongoose.model('Acquisition', acquisitionSchema);

// ─── AuditLog ─────────────────────────────────────────────────────────────────
const auditSchema = new mongoose.Schema({
  action:      { type: String, required: true },
  module:      { type: String, required: true },
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  targetUser:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  targetBook:  { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
  details:     { type: mongoose.Schema.Types.Mixed },
  ip:          { type: String },
  userAgent:   { type: String }
}, { timestamps: true });
const AuditLog = mongoose.model('AuditLog', auditSchema);

// ─── Notification ─────────────────────────────────────────────────────────────
const notificationSchema = new mongoose.Schema({
  recipient:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: ['borrow_confirm','due_reminder','overdue_alert','reservation_ready',
           'fine_payment','announcement','membership_expiry','account_approved']
  },
  title:       { type: String, required: true },
  message:     { type: String, required: true },
  isRead:      { type: Boolean, default: false },
  channel:     { type: String, enum: ['email', 'in-system'], default: 'in-system' },
  sentAt:      { type: Date, default: Date.now },
  readAt:      { type: Date }
}, { timestamps: true });
const Notification = mongoose.model('Notification', notificationSchema);

// ─── Feedback ─────────────────────────────────────────────────────────────────
const feedbackSchema = new mongoose.Schema({
  member:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  book:       { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
  type:       { type: String, enum: ['service', 'book_review', 'general'], default: 'general' },
  title:      { type: String },
  message:    { type: String, required: true },
  rating:     { type: Number, min: 1, max: 5 },
  status:     { type: String, enum: ['pending', 'reviewed', 'responded', 'hidden'], default: 'pending' },
  response:   { type: String },
  respondedBy:{ type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  respondedAt:{ type: Date }
}, { timestamps: true });
const Feedback = mongoose.model('Feedback', feedbackSchema);

// ─── Settings ─────────────────────────────────────────────────────────────────
const settingsSchema = new mongoose.Schema({
  key:         { type: String, required: true, unique: true },
  value:       { type: mongoose.Schema.Types.Mixed },
  description: { type: String },
  updatedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });
const Settings = mongoose.model('Settings', settingsSchema);

module.exports = { Fine, Payment, Membership, Supplier, Acquisition, AuditLog, Notification, Feedback, Settings };
