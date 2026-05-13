const mongoose = require('mongoose');

// ─── Category ────────────────────────────────────────────────────────────────
const categorySchema = new mongoose.Schema({
  name:        { type: String, required: true, unique: true, trim: true },
  description: { type: String },
  isActive:    { type: Boolean, default: true }
}, { timestamps: true });
const Category = mongoose.model('Category', categorySchema);

// ─── BookCopy ─────────────────────────────────────────────────────────────────
const bookCopySchema = new mongoose.Schema({
  book:            { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  copyId:          { type: String, required: true, unique: true },
  barcode:         { type: String, unique: true, sparse: true },
  status: {
    type: String,
    enum: ['Available', 'Borrowed', 'Reserved', 'Lost', 'Damaged', 'Under Maintenance'],
    default: 'Available'
  },
  condition:       { type: String, enum: ['New', 'Good', 'Worn'], default: 'New' },
  acquisitionDate: { type: Date, default: Date.now },
  acquisitionCost: { type: Number },
  supplier:        { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
  notes:           { type: String }
}, { timestamps: true });
const BookCopy = mongoose.model('BookCopy', bookCopySchema);

// ─── BorrowRecord ─────────────────────────────────────────────────────────────
const borrowSchema = new mongoose.Schema({
  member:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  book:         { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  copy:         { type: mongoose.Schema.Types.ObjectId, ref: 'BookCopy', required: true },
  borrowDate:   { type: Date, default: Date.now },
  dueDate:      { type: Date, required: true },
  returnDate:   { type: Date },
  renewalCount: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['active', 'returned', 'overdue', 'lost', 'renewed'],
    default: 'active'
  },
  fine:         { type: Number, default: 0 },
  finePaid:     { type: Boolean, default: false },
  copyConditionOnReturn: { type: String, enum: ['Good', 'Damaged', 'Lost'] },
  processedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes:        { type: String }
}, { timestamps: true });
const BorrowRecord = mongoose.model('BorrowRecord', borrowSchema);

// ─── Reservation ─────────────────────────────────────────────────────────────
const reservationSchema = new mongoose.Schema({
  member:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  book:        { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  queuePosition: { type: Number, default: 1 },
  status: {
    type: String,
    enum: ['pending', 'ready', 'collected', 'expired', 'cancelled'],
    default: 'pending'
  },
  reservedAt:   { type: Date, default: Date.now },
  readyAt:      { type: Date },
  expiresAt:    { type: Date },
  notified:     { type: Boolean, default: false }
}, { timestamps: true });
const Reservation = mongoose.model('Reservation', reservationSchema);

module.exports = { Category, BookCopy, BorrowRecord, Reservation };
