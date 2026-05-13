const { BorrowRecord } = require('../models/LibraryModels');
const { BookCopy } = require('../models/LibraryModels');
const Book = require('../models/Book');
const User = require('../models/User');
const { Fine, AuditLog, Settings } = require('../models/OtherModels');
const email = require('../utils/email');
const { calculateFine, createNotification, getSetting, paginate, paginationMeta } = require('../utils/helpers');

// POST /api/borrows
exports.borrowBook = async (req, res) => {
  try {
    const { memberId, bookId, copyId } = req.body;

    const [member, book, maxBorrow, loanDays, maxFineThreshold] = await Promise.all([
      User.findById(memberId),
      Book.findById(bookId),
      getSetting('max_borrow_limit', 5),
      getSetting('loan_days', 14),
      getSetting('max_fine_threshold', 1000)
    ]);

    if (!member) return res.status(404).json({ success: false, message: 'Member not found' });
    if (member.status !== 'active') return res.status(400).json({ success: false, message: 'Member account is not active' });
    if (member.currentBorrowCount >= maxBorrow) return res.status(400).json({ success: false, message: `Member has reached max borrow limit (${maxBorrow})` });
    if (member.totalFinesDue >= maxFineThreshold) return res.status(400).json({ success: false, message: 'Member has unpaid fines exceeding threshold. Please clear fines first.' });

    // Find available copy
    let copy;
    if (copyId) {
      copy = await BookCopy.findOne({ _id: copyId, status: 'Available' });
    } else {
      copy = await BookCopy.findOne({ book: bookId, status: 'Available' });
    }
    if (!copy) return res.status(400).json({ success: false, message: 'No available copy found' });

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + parseInt(loanDays));

    const borrow = await BorrowRecord.create({
      member: memberId, book: bookId, copy: copy._id,
      dueDate, processedBy: req.user._id
    });

    // Update copy and book
    await BookCopy.findByIdAndUpdate(copy._id, { status: 'Borrowed' });
    await Book.findByIdAndUpdate(bookId, { $inc: { availableCopies: -1, borrowedCopies: 1, borrowCount: 1 } });
    await User.findByIdAndUpdate(memberId, { $inc: { currentBorrowCount: 1 } });

    // Notifications
    await email.sendBorrowConfirmEmail(member.email, member.fullName, book, dueDate);
    await createNotification({ recipient: memberId, type: 'borrow_confirm', title: 'Book Borrowed', message: `You borrowed "${book.title}". Due: ${dueDate.toLocaleDateString()}` });
    await AuditLog.create({ action: 'BOOK_BORROWED', module: 'Borrows', performedBy: req.user._id, targetBook: book._id, details: { memberId, copyId: copy._id }, ip: req.ip });

    res.status(201).json({ success: true, data: borrow, message: 'Book borrowed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/borrows/:id/return
exports.returnBook = async (req, res) => {
  try {
    const { condition = 'Good', notes } = req.body;
    const borrow = await BorrowRecord.findById(req.params.id).populate('book member copy');
    if (!borrow) return res.status(404).json({ success: false, message: 'Borrow record not found' });
    if (borrow.status === 'returned') return res.status(400).json({ success: false, message: 'Book already returned' });

    const [finePerDay, maxFine, gracePeriod] = await Promise.all([
      getSetting('fine_per_day', 10),
      getSetting('max_fine', 500),
      getSetting('grace_period_days', 1)
    ]);

    const { daysOverdue, fine } = await calculateFine(borrow.dueDate, new Date(), finePerDay, maxFine, gracePeriod);

    borrow.returnDate = new Date();
    borrow.status = condition === 'Good' ? 'returned' : condition === 'Damaged' ? 'returned' : 'lost';
    borrow.fine = fine;
    borrow.copyConditionOnReturn = condition;
    borrow.notes = notes;
    borrow.processedBy = req.user._id;
    await borrow.save();

    // Determine new copy status
    let newCopyStatus = 'Available';
    if (condition === 'Damaged') newCopyStatus = 'Damaged';
    else if (condition === 'Lost') newCopyStatus = 'Lost';

    await BookCopy.findByIdAndUpdate(borrow.copy._id, { status: newCopyStatus });

    // Update book counts
    const bookUpdate = { $inc: { borrowedCopies: -1 } };
    if (newCopyStatus === 'Available') bookUpdate.$inc.availableCopies = 1;
    else if (newCopyStatus === 'Damaged') bookUpdate.$inc.damagedCopies = 1;
    else if (newCopyStatus === 'Lost') bookUpdate.$inc.lostCopies = 1;
    await Book.findByIdAndUpdate(borrow.book._id, bookUpdate);
    await User.findByIdAndUpdate(borrow.member._id, { $inc: { currentBorrowCount: -1 } });

    // Create fine if applicable
    if (fine > 0) {
      const fineDoc = await Fine.create({
        member: borrow.member._id, borrowRecord: borrow._id,
        amount: fine, reason: 'overdue', daysOverdue
      });
      await User.findByIdAndUpdate(borrow.member._id, { $inc: { totalFinesDue: fine } });
      await createNotification({ recipient: borrow.member._id, type: 'overdue_alert', title: 'Fine Incurred', message: `Fine of LKR ${fine} for late return of "${borrow.book.title}"` });
    }

    // Check if anyone has reserved this book
    const { Reservation } = require('../models/LibraryModels');
    if (newCopyStatus === 'Available') {
      const nextReservation = await Reservation.findOne({ book: borrow.book._id, status: 'pending' }).sort('reservedAt').populate('member');
      if (nextReservation) {
        const expiry = new Date();
        expiry.setHours(expiry.getHours() + (await getSetting('reservation_expiry_hours', 48)));
        nextReservation.status = 'ready';
        nextReservation.readyAt = new Date();
        nextReservation.expiresAt = expiry;
        nextReservation.notified = true;
        await nextReservation.save();
        await email.sendReservationReadyEmail(nextReservation.member.email, nextReservation.member.fullName, borrow.book, expiry);
        await createNotification({ recipient: nextReservation.member._id, type: 'reservation_ready', title: 'Reserved Book Available', message: `"${borrow.book.title}" is now available for collection!` });
      }
    }

    await AuditLog.create({ action: 'BOOK_RETURNED', module: 'Borrows', performedBy: req.user._id, targetBook: borrow.book._id, details: { condition, fine, daysOverdue }, ip: req.ip });

    res.json({ success: true, message: 'Book returned successfully', data: { fine, daysOverdue, condition } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/borrows/:id/renew
exports.renewBook = async (req, res) => {
  try {
    const borrow = await BorrowRecord.findById(req.params.id).populate('book member');
    if (!borrow || borrow.status !== 'active') return res.status(400).json({ success: false, message: 'Invalid borrow record' });

    const [maxRenewals, loanDays] = await Promise.all([
      getSetting('max_renewals', 2),
      getSetting('loan_days', 14)
    ]);

    if (borrow.renewalCount >= maxRenewals) return res.status(400).json({ success: false, message: `Max renewals (${maxRenewals}) reached` });

    // Check no active reservations
    const { Reservation } = require('../models/LibraryModels');
    const hasReservation = await Reservation.findOne({ book: borrow.book._id, status: 'pending' });
    if (hasReservation) return res.status(400).json({ success: false, message: 'Cannot renew - another member has reserved this book' });

    const newDueDate = new Date(borrow.dueDate);
    newDueDate.setDate(newDueDate.getDate() + parseInt(loanDays));
    borrow.dueDate = newDueDate;
    borrow.renewalCount += 1;
    borrow.status = 'renewed';
    await borrow.save();

    await createNotification({ recipient: borrow.member._id, type: 'borrow_confirm', title: 'Book Renewed', message: `"${borrow.book.title}" renewed. New due date: ${newDueDate.toLocaleDateString()}` });
    res.json({ success: true, message: 'Book renewed', data: borrow });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/borrows
exports.getBorrows = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, memberId, bookId } = req.query;
    const query = {};
    if (status) query.status = status;
    if (memberId) query.member = memberId;
    if (bookId) query.book = bookId;

    const total = await BorrowRecord.countDocuments(query);
    const borrows = await paginate(
      BorrowRecord.find(query)
        .populate('member', 'fullName email nic')
        .populate('book', 'title isbn authors')
        .populate('copy', 'copyId')
        .sort('-borrowDate'),
      page, limit
    );
    res.json({ success: true, data: borrows, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/borrows/overdue
exports.getOverdue = async (req, res) => {
  try {
    const overdue = await BorrowRecord.find({
      status: { $in: ['active', 'renewed'] },
      dueDate: { $lt: new Date() }
    }).populate('member', 'fullName email').populate('book', 'title isbn').sort('dueDate');

    // Update status
    const ids = overdue.map(b => b._id);
    await BorrowRecord.updateMany({ _id: { $in: ids } }, { status: 'overdue' });

    res.json({ success: true, data: overdue, total: overdue.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/borrows/member/:memberId
exports.getMemberBorrows = async (req, res) => {
  try {
    const borrows = await BorrowRecord.find({ member: req.params.memberId })
      .populate('book', 'title isbn authors coverImage')
      .populate('copy', 'copyId')
      .sort('-borrowDate');
    res.json({ success: true, data: borrows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
