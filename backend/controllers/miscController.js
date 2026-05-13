const { Category } = require('../models/LibraryModels');
const { AuditLog, Notification, Feedback, Settings } = require('../models/OtherModels');
const Book = require('../models/Book');
const User = require('../models/User');
const { BorrowRecord, Reservation } = require('../models/LibraryModels');
const { Fine, Payment } = require('../models/OtherModels');
const { paginate, paginationMeta } = require('../utils/helpers');
const emailUtil = require('../utils/email');

// ═══════════════════════════════════════════════════════
// CATEGORY CONTROLLER
// ═══════════════════════════════════════════════════════

exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort('name');
    res.json({ success: true, data: categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    const exists = await Category.findOne({ name: new RegExp(`^${name}$`, 'i') });
    if (exists) return res.status(400).json({ success: false, message: 'Category already exists' });
    const category = await Category.create({ name, description });
    res.status(201).json({ success: true, data: category });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: category });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const booksWithCat = await Book.countDocuments({ category: req.params.id, isActive: true });
    if (booksWithCat > 0) return res.status(400).json({ success: false, message: `Cannot delete: ${booksWithCat} books use this category` });
    await Category.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ═══════════════════════════════════════════════════════
// NOTIFICATION CONTROLLER
// ═══════════════════════════════════════════════════════

exports.getMyNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 20, unreadOnly } = req.query;
    const query = { recipient: req.user._id };
    if (unreadOnly === 'true') query.isRead = false;
    const total = await Notification.countDocuments(query);
    const notifications = await paginate(
      Notification.find(query).sort('-sentAt'), page, limit
    );
    const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
    res.json({ success: true, data: notifications, unreadCount, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.markRead = async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true, readAt: new Date() });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.markAllRead = async (req, res) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true, readAt: new Date() });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.sendAnnouncement = async (req, res) => {
  try {
    const { title, message, targetRole } = req.body;
    const query = {};
    if (targetRole && targetRole !== 'all') query.role = targetRole;
    else query.role = { $in: ['member', 'librarian'] };
    query.status = 'active';

    const users = await User.find(query).select('_id email fullName');
    const notifs = users.map(u => ({ recipient: u._id, type: 'announcement', title, message }));
    await Notification.insertMany(notifs);

    // Send emails in background
    users.forEach(u => emailUtil.sendAnnouncementEmail(u.email, u.fullName, title, message));

    await AuditLog.create({ action: 'ANNOUNCEMENT_SENT', module: 'Notifications', performedBy: req.user._id, details: { title, targetRole }, ip: req.ip });
    res.json({ success: true, message: `Announcement sent to ${users.length} users` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ═══════════════════════════════════════════════════════
// FEEDBACK CONTROLLER
// ═══════════════════════════════════════════════════════

exports.createFeedback = async (req, res) => {
  try {
    const { bookId, type, title, message, rating } = req.body;
    const feedback = await Feedback.create({ member: req.user._id, book: bookId, type, title, message, rating });
    res.status(201).json({ success: true, data: feedback });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getFeedback = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, type } = req.query;
    const query = {};
    if (status) query.status = status;
    if (type) query.type = type;
    const total = await Feedback.countDocuments(query);
    const feedback = await paginate(
      Feedback.find(query).populate('member', 'fullName email').populate('book', 'title').sort('-createdAt'),
      page, limit
    );
    res.json({ success: true, data: feedback, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.respondToFeedback = async (req, res) => {
  try {
    const { response } = req.body;
    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      { response, respondedBy: req.user._id, respondedAt: new Date(), status: 'responded' },
      { new: true }
    );
    res.json({ success: true, data: feedback });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.moderateFeedback = async (req, res) => {
  try {
    const { status } = req.body;
    const feedback = await Feedback.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json({ success: true, data: feedback });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ═══════════════════════════════════════════════════════
// SETTINGS CONTROLLER
// ═══════════════════════════════════════════════════════

exports.getSettings = async (req, res) => {
  try {
    const settings = await Settings.find().sort('key');
    const map = {};
    settings.forEach(s => map[s.key] = s.value);
    res.json({ success: true, data: map, raw: settings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateSetting = async (req, res) => {
  try {
    const { key, value } = req.body;
    const setting = await Settings.findOneAndUpdate(
      { key },
      { value, updatedBy: req.user._id },
      { upsert: true, new: true }
    );
    await AuditLog.create({ action: 'SETTING_UPDATED', module: 'Settings', performedBy: req.user._id, details: { key, value }, ip: req.ip });
    res.json({ success: true, data: setting });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const updates = req.body;
    const ops = Object.entries(updates).map(([key, value]) =>
      Settings.findOneAndUpdate({ key }, { value, updatedBy: req.user._id }, { upsert: true })
    );
    await Promise.all(ops);
    await AuditLog.create({ action: 'SETTINGS_BULK_UPDATED', module: 'Settings', performedBy: req.user._id, ip: req.ip });
    res.json({ success: true, message: 'Settings updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ═══════════════════════════════════════════════════════
// AUDIT LOG CONTROLLER
// ═══════════════════════════════════════════════════════

exports.getAuditLogs = async (req, res) => {
  try {
    const { page = 1, limit = 20, module, action, userId, from, to } = req.query;
    const query = {};
    if (module) query.module = module;
    if (action) query.action = new RegExp(action, 'i');
    if (userId) query.performedBy = userId;
    if (from || to) {
      query.createdAt = {};
      if (from) query.createdAt.$gte = new Date(from);
      if (to) query.createdAt.$lte = new Date(to);
    }
    const total = await AuditLog.countDocuments(query);
    const logs = await paginate(
      AuditLog.find(query).populate('performedBy', 'fullName email role').sort('-createdAt'),
      page, limit
    );
    res.json({ success: true, data: logs, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ═══════════════════════════════════════════════════════
// REPORTS CONTROLLER
// ═══════════════════════════════════════════════════════

exports.getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalMembers, activeMembers, pendingMembers,
      totalBooks, availableBooks, borrowedBooks, overdueBooks, reservedBooks,
      totalFinesCollected, monthlyBorrows, recentActivities
    ] = await Promise.all([
      User.countDocuments({ role: 'member' }),
      User.countDocuments({ role: 'member', status: 'active' }),
      User.countDocuments({ role: 'member', status: 'pending' }),
      Book.countDocuments({ isActive: true }),
      Book.aggregate([{ $group: { _id: null, total: { $sum: '$availableCopies' } } }]),
      Book.aggregate([{ $group: { _id: null, total: { $sum: '$borrowedCopies' } } }]),
      BorrowRecord.countDocuments({ status: 'overdue' }),
      Reservation.countDocuments({ status: { $in: ['pending', 'ready'] } }),
      Payment.aggregate([{ $match: { type: 'fine', status: 'completed' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      BorrowRecord.countDocuments({ borrowDate: { $gte: monthStart } }),
      AuditLog.find().sort('-createdAt').limit(10).populate('performedBy', 'fullName role')
    ]);

    res.json({
      success: true,
      data: {
        totalMembers, activeMembers, pendingMembers,
        totalBooks,
        availableBooks: availableBooks[0]?.total || 0,
        borrowedBooks: borrowedBooks[0]?.total || 0,
        overdueBooks, reservedBooks,
        totalFinesCollected: totalFinesCollected[0]?.total || 0,
        monthlyBorrows,
        recentActivities
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMostBorrowedBooks = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const books = await Book.find({ isActive: true }).sort('-borrowCount').limit(parseInt(limit)).populate('category', 'name');
    res.json({ success: true, data: books });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMonthlyBorrowStats = async (req, res) => {
  try {
    const stats = await BorrowRecord.aggregate([
      {
        $group: {
          _id: { year: { $year: '$borrowDate' }, month: { $month: '$borrowDate' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 }
    ]);
    res.json({ success: true, data: stats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getFinancialReport = async (req, res) => {
  try {
    const { from, to } = req.query;
    const match = {};
    if (from || to) {
      match.createdAt = {};
      if (from) match.createdAt.$gte = new Date(from);
      if (to) match.createdAt.$lte = new Date(to);
    }
    const report = await Payment.aggregate([
      { $match: { ...match, status: 'completed' } },
      { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]);
    res.json({ success: true, data: report });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getInventoryReport = async (req, res) => {
  try {
    const { BookCopy } = require('../models/LibraryModels');
    const { getSetting } = require('../utils/helpers');
    const threshold = await getSetting('low_stock_threshold', 2);

    const [byStatus, lowStock] = await Promise.all([
      BookCopy.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Book.find({ availableCopies: { $lte: threshold }, isActive: true }).populate('category', 'name').sort('availableCopies')
    ]);

    res.json({ success: true, data: { byStatus, lowStock } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getActiveMembers = async (req, res) => {
  try {
    const members = await BorrowRecord.aggregate([
      { $group: { _id: '$member', borrowCount: { $sum: 1 } } },
      { $sort: { borrowCount: -1 } },
      { $limit: 20 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'member' } },
      { $unwind: '$member' },
      { $project: { 'member.fullName': 1, 'member.email': 1, borrowCount: 1 } }
    ]);
    res.json({ success: true, data: members });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Export report as Excel
exports.exportExcel = async (req, res) => {
  try {
    const ExcelJS = require('exceljs');
    const { type } = req.query;
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Report');

    if (type === 'borrows') {
      ws.columns = [
        { header: 'Member', key: 'member', width: 25 },
        { header: 'Book', key: 'book', width: 35 },
        { header: 'Borrow Date', key: 'borrowDate', width: 20 },
        { header: 'Due Date', key: 'dueDate', width: 20 },
        { header: 'Status', key: 'status', width: 15 },
        { header: 'Fine (LKR)', key: 'fine', width: 15 }
      ];
      const borrows = await BorrowRecord.find().populate('member', 'fullName').populate('book', 'title');
      borrows.forEach(b => ws.addRow({
        member: b.member?.fullName, book: b.book?.title,
        borrowDate: b.borrowDate?.toLocaleDateString(), dueDate: b.dueDate?.toLocaleDateString(),
        status: b.status, fine: b.fine
      }));
    } else if (type === 'fines') {
      ws.columns = [
        { header: 'Member', key: 'member', width: 25 },
        { header: 'Amount (LKR)', key: 'amount', width: 15 },
        { header: 'Reason', key: 'reason', width: 15 },
        { header: 'Status', key: 'status', width: 15 }
      ];
      const fines = await Fine.find().populate('member', 'fullName');
      fines.forEach(f => ws.addRow({ member: f.member?.fullName, amount: f.amount, reason: f.reason, status: f.status }));
    }

    // Style header row
    ws.getRow(1).font = { bold: true };
    ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '1E3A5F' } };
    ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' } };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=${type}_report_${Date.now()}.xlsx`);
    await wb.xlsx.write(res);
    res.end();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ═══════════════════════════════════════════════════════
// BOOK COPIES CONTROLLER
// ═══════════════════════════════════════════════════════

exports.getBookCopies = async (req, res) => {
  try {
    const copies = await require('../models/LibraryModels').BookCopy
      .find({ book: req.params.bookId })
      .populate('supplier', 'name')
      .sort('copyId');
    res.json({ success: true, data: copies });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateCopyStatus = async (req, res) => {
  try {
    const { status, condition, notes } = req.body;
    const { BookCopy } = require('../models/LibraryModels');
    const copy = await BookCopy.findByIdAndUpdate(req.params.id, { status, condition, notes }, { new: true });

    // Update book aggregated counts
    const allCopies = await BookCopy.find({ book: copy.book });
    const counts = { availableCopies: 0, borrowedCopies: 0, reservedCopies: 0, lostCopies: 0, damagedCopies: 0 };
    allCopies.forEach(c => {
      if (c.status === 'Available') counts.availableCopies++;
      else if (c.status === 'Borrowed') counts.borrowedCopies++;
      else if (c.status === 'Reserved') counts.reservedCopies++;
      else if (c.status === 'Lost') counts.lostCopies++;
      else if (c.status === 'Damaged') counts.damagedCopies++;
    });
    await Book.findByIdAndUpdate(copy.book, counts);

    res.json({ success: true, data: copy });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ═══════════════════════════════════════════════════════
// SESSION CONTROLLER
// ═══════════════════════════════════════════════════════

exports.getSessions = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('activeSessions loginHistory');
    res.json({ success: true, data: { activeSessions: user.activeSessions, loginHistory: user.loginHistory } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.terminateSession = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.userId || req.user._id, {
      $pull: { activeSessions: { _id: req.params.sessionId } }
    });
    res.json({ success: true, message: 'Session terminated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllActiveSessions = async (req, res) => {
  try {
    const users = await User.find({ 'activeSessions.0': { $exists: true } }).select('fullName email role activeSessions');
    res.json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
