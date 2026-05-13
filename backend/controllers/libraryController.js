const { Reservation, BorrowRecord } = require('../models/LibraryModels');
const Book = require('../models/Book');
const User = require('../models/User');
const { Fine, Payment, Membership, Supplier, Acquisition, AuditLog } = require('../models/OtherModels');
const email = require('../utils/email');
const { createNotification, getSetting, paginate, paginationMeta, generatePaymentId } = require('../utils/helpers');
const { v4: uuidv4 } = require('uuid');

// ═══════════════════════════════════════════════════════
// RESERVATION CONTROLLER
// ═══════════════════════════════════════════════════════

exports.createReservation = async (req, res) => {
  try {
    const { memberId, bookId } = req.body;
    const [member, book] = await Promise.all([User.findById(memberId), Book.findById(bookId)]);

    if (!member || member.status !== 'active') return res.status(400).json({ success: false, message: 'Invalid member' });

    const existing = await Reservation.findOne({ member: memberId, book: bookId, status: { $in: ['pending', 'ready'] } });
    if (existing) return res.status(400).json({ success: false, message: 'Already reserved this book' });

    const queueCount = await Reservation.countDocuments({ book: bookId, status: 'pending' });

    let status = 'pending', expiresAt = null, readyAt = null;
    if (book.availableCopies > 0) {
      const expiryHours = await getSetting('reservation_expiry_hours', 48);
      expiresAt = new Date(Date.now() + expiryHours * 3600000);
      readyAt = new Date();
      status = 'ready';
      await Book.findByIdAndUpdate(bookId, { $inc: { availableCopies: -1, reservedCopies: 1 } });
    }

    const reservation = await Reservation.create({ member: memberId, book: bookId, queuePosition: queueCount + 1, status, expiresAt, readyAt });

    if (status === 'ready') {
      await email.sendReservationReadyEmail(member.email, member.fullName, book, expiresAt);
      await createNotification({ recipient: memberId, type: 'reservation_ready', title: 'Book Available', message: `"${book.title}" is ready for collection!` });
    } else {
      await createNotification({ recipient: memberId, type: 'announcement', title: 'Reservation Placed', message: `You are #${queueCount + 1} in queue for "${book.title}"` });
    }

    res.status(201).json({ success: true, data: reservation });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.cancelReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findByIdAndUpdate(req.params.id, { status: 'cancelled' }, { new: true });
    if (reservation.status === 'ready') {
      await Book.findByIdAndUpdate(reservation.book, { $inc: { availableCopies: 1, reservedCopies: -1 } });
    }
    res.json({ success: true, message: 'Reservation cancelled' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getReservations = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, memberId } = req.query;
    const query = {};
    if (status) query.status = status;
    if (memberId) query.member = memberId;
    const total = await Reservation.countDocuments(query);
    const reservations = await paginate(
      Reservation.find(query).populate('member', 'fullName email').populate('book', 'title isbn coverImage').sort('-reservedAt'),
      page, limit
    );
    res.json({ success: true, data: reservations, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ═══════════════════════════════════════════════════════
// FINE CONTROLLER
// ═══════════════════════════════════════════════════════

exports.getFines = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, memberId } = req.query;
    const query = {};
    if (status) query.status = status;
    if (memberId) query.member = memberId;
    const total = await Fine.countDocuments(query);
    const fines = await paginate(
      Fine.find(query).populate('member', 'fullName email').populate('borrowRecord').sort('-createdAt'),
      page, limit
    );
    res.json({ success: true, data: fines, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.waiveFine = async (req, res) => {
  try {
    const { amount, reason } = req.body;
    const fine = await Fine.findById(req.params.id).populate('member');
    const waivedAmount = amount || fine.amount;

    fine.waivedAmount = waivedAmount;
    fine.waivedBy = req.user._id;
    fine.waivedReason = reason;
    fine.status = waivedAmount >= fine.amount ? 'waived' : 'partial';
    await fine.save();

    await User.findByIdAndUpdate(fine.member._id, { $inc: { totalFinesDue: -waivedAmount } });
    await AuditLog.create({ action: 'FINE_WAIVED', module: 'Fines', performedBy: req.user._id, details: { fineId: fine._id, amount: waivedAmount, reason }, ip: req.ip });
    res.json({ success: true, message: 'Fine waived', data: fine });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMemberFines = async (req, res) => {
  try {
    const fines = await Fine.find({ member: req.params.memberId }).sort('-createdAt');
    const totalDue = fines.filter(f => f.status === 'pending').reduce((s, f) => s + f.amount, 0);
    res.json({ success: true, data: fines, totalDue });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ═══════════════════════════════════════════════════════
// PAYMENT CONTROLLER
// ═══════════════════════════════════════════════════════

exports.createPayment = async (req, res) => {
  try {
    const { memberId, type, amount, method, fineId, membershipId, notes } = req.body;
    const member = await User.findById(memberId);
    const paymentId = generatePaymentId();

    const payment = await Payment.create({
      paymentId, member: memberId, type, amount, method,
      fine: fineId, membership: membershipId,
      processedBy: req.user._id, notes, status: 'completed'
    });

    if (fineId) {
      const fine = await Fine.findById(fineId);
      fine.paidAmount = (fine.paidAmount || 0) + amount;
      fine.status = fine.paidAmount >= fine.amount ? 'paid' : 'partial';
      fine.paidAt = new Date();
      fine.processedBy = req.user._id;
      await fine.save();
      const paidAmt = Math.min(amount, member.totalFinesDue);
      await User.findByIdAndUpdate(memberId, { $inc: { totalFinesDue: -paidAmt } });
    }

    await email.sendFinePaymentEmail(member.email, member.fullName, amount, method);
    await createNotification({ recipient: memberId, type: 'fine_payment', title: 'Payment Confirmed', message: `Payment of LKR ${amount} received via ${method}` });
    await AuditLog.create({ action: 'PAYMENT_RECORDED', module: 'Payments', performedBy: req.user._id, details: { paymentId, amount, method, type }, ip: req.ip });

    res.status(201).json({ success: true, data: payment, message: 'Payment recorded' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getPayments = async (req, res) => {
  try {
    const { page = 1, limit = 10, type, memberId } = req.query;
    const query = {};
    if (type) query.type = type;
    if (memberId) query.member = memberId;
    const total = await Payment.countDocuments(query);
    const payments = await paginate(
      Payment.find(query).populate('member', 'fullName email').populate('processedBy', 'fullName').sort('-createdAt'),
      page, limit
    );
    res.json({ success: true, data: payments, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Mock PayHere payment initiation
exports.initiateOnlinePayment = async (req, res) => {
  try {
    const { amount, fineId, memberId } = req.body;
    const mockOrderId = `ORDER-${Date.now()}`;
    res.json({
      success: true,
      paymentData: {
        merchant_id: process.env.PAYHERE_MERCHANT_ID,
        return_url: `${process.env.FRONTEND_URL}/payment/success`,
        cancel_url: `${process.env.FRONTEND_URL}/payment/cancel`,
        notify_url: `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/payments/payhere-notify`,
        order_id: mockOrderId,
        items: 'Library Fine Payment',
        currency: 'LKR',
        amount: amount,
        first_name: 'Library',
        last_name: 'Member',
        email: req.user.email,
        phone: '0700000000',
        address: 'Library',
        city: 'Colombo',
        country: 'Sri Lanka',
        // Mock mode - simulate success
        mock: true,
        message: 'PayHere sandbox mode - payment will be simulated'
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ═══════════════════════════════════════════════════════
// MEMBERSHIP CONTROLLER
// ═══════════════════════════════════════════════════════

exports.createMembership = async (req, res) => {
  try {
    const { memberId, type, durationMonths = 12, fee } = req.body;
    const start = new Date();
    const expiry = new Date();
    expiry.setMonth(expiry.getMonth() + parseInt(durationMonths));

    const membership = await Membership.create({ member: memberId, type, startDate: start, expiryDate: expiry, fee, renewedBy: req.user._id, renewedAt: new Date() });
    await User.findByIdAndUpdate(memberId, { membershipType: type, membershipStart: start, membershipExpiry: expiry, status: 'active' });
    await AuditLog.create({ action: 'MEMBERSHIP_CREATED', module: 'Memberships', performedBy: req.user._id, details: { memberId, type }, ip: req.ip });
    res.status(201).json({ success: true, data: membership });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMemberships = async (req, res) => {
  try {
    const { page = 1, limit = 10, memberId } = req.query;
    const query = {};
    if (memberId) query.member = memberId;
    const total = await Membership.countDocuments(query);
    const memberships = await paginate(
      Membership.find(query).populate('member', 'fullName email').sort('-createdAt'),
      page, limit
    );
    res.json({ success: true, data: memberships, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ═══════════════════════════════════════════════════════
// SUPPLIER CONTROLLER
// ═══════════════════════════════════════════════════════

exports.getSuppliers = async (req, res) => {
  try {
    const suppliers = await Supplier.find({ isActive: true }).sort('name');
    res.json({ success: true, data: suppliers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.create({ ...req.body, addedBy: req.user._id });
    res.status(201).json({ success: true, data: supplier });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: supplier });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteSupplier = async (req, res) => {
  try {
    await Supplier.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'Supplier removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ═══════════════════════════════════════════════════════
// ACQUISITION CONTROLLER
// ═══════════════════════════════════════════════════════

exports.getAcquisitions = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const total = await Acquisition.countDocuments();
    const acquisitions = await paginate(
      Acquisition.find().populate('book', 'title isbn').populate('supplier', 'name').sort('-purchaseDate'),
      page, limit
    );
    res.json({ success: true, data: acquisitions, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createAcquisition = async (req, res) => {
  try {
    const { bookId, supplierId, type, numberOfCopies, costPerCopy, fundingSource, donorName, donorContact } = req.body;
    const totalCost = (costPerCopy || 0) * numberOfCopies;

    const acquisition = await Acquisition.create({
      book: bookId, supplier: supplierId, type, numberOfCopies,
      costPerCopy, totalCost, fundingSource, donorName, donorContact,
      processedBy: req.user._id
    });

    // Update book copy counts
    const { generateCopyId } = require('../utils/helpers');
    const book = await Book.findById(bookId);
    const { BookCopy } = require('../models/LibraryModels');
    const existingCopies = await BookCopy.countDocuments({ book: bookId });

    const copyDocs = [];
    for (let i = 1; i <= numberOfCopies; i++) {
      copyDocs.push({ book: bookId, copyId: generateCopyId(book.isbn, existingCopies + i), supplier: supplierId, acquisitionDate: new Date() });
    }
    await BookCopy.insertMany(copyDocs);
    await Book.findByIdAndUpdate(bookId, { $inc: { totalCopies: numberOfCopies, availableCopies: numberOfCopies } });

    res.status(201).json({ success: true, data: acquisition });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
