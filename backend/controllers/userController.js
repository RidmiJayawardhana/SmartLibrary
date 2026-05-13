const User = require('../models/User');
const { AuditLog, Notification } = require('../models/OtherModels');
const email = require('../utils/email');
const { createNotification, paginate, paginationMeta } = require('../utils/helpers');

// GET /api/users/members
exports.getMembers = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search, membershipType } = req.query;
    const query = { role: 'member' };
    if (status) query.status = status;
    if (membershipType) query.membershipType = membershipType;
    if (search) {
      query.$or = [
        { fullName: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { nic: new RegExp(search, 'i') }
      ];
    }
    const total = await User.countDocuments(query);
    const members = await paginate(User.find(query).sort({ createdAt: -1 }), page, limit);
    res.json({ success: true, data: members, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/users/librarians
exports.getLibrarians = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const query = { role: 'librarian' };
    if (search) query.$or = [{ fullName: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];
    const total = await User.countDocuments(query);
    const librarians = await paginate(User.find(query).sort({ createdAt: -1 }), page, limit);
    res.json({ success: true, data: librarians, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/users/librarians
exports.createLibrarian = async (req, res) => {
  try {
    const { fullName, email: userEmail, username, contactNumber, password } = req.body;
    const exists = await User.findOne({ email: userEmail });
    if (exists) return res.status(400).json({ success: false, message: 'Email already exists' });

    const librarian = await User.create({
      fullName, email: userEmail, username, contactNumber, password,
      role: 'librarian', status: 'active', createdBy: req.user._id
    });

    await AuditLog.create({ action: 'LIBRARIAN_CREATED', module: 'Users', performedBy: req.user._id, targetUser: librarian._id, ip: req.ip });
    res.status(201).json({ success: true, data: librarian, message: 'Librarian created successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/users/:id/approve
exports.approveUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.status = 'active';
    user.approvedBy = req.user._id;
    user.approvedAt = new Date();
    await user.save();

    await email.sendAccountApprovedEmail(user.email, user.fullName);
    await createNotification({ recipient: user._id, type: 'account_approved', title: 'Account Approved', message: 'Your SmartLibrary account has been approved. You can now borrow books!' });
    await AuditLog.create({ action: 'USER_APPROVED', module: 'Users', performedBy: req.user._id, targetUser: user._id, ip: req.ip });

    res.json({ success: true, message: 'User approved successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/users/:id/suspend
exports.suspendUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { status: 'suspended' }, { new: true });
    await AuditLog.create({ action: 'USER_SUSPENDED', module: 'Users', performedBy: req.user._id, targetUser: user._id, details: { reason: req.body.reason }, ip: req.ip });
    res.json({ success: true, message: 'User suspended', data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/users/:id/activate
exports.activateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { status: 'active' }, { new: true });
    res.json({ success: true, message: 'User activated', data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/users/:id
exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/users/profile
exports.updateProfile = async (req, res) => {
  try {
    const { fullName, contactNumber, address, preferredLanguage } = req.body;
    const update = { fullName, contactNumber, address, preferredLanguage };
    if (req.file) update.profileImage = `/uploads/profiles/${req.file.filename}`;
    const user = await User.findByIdAndUpdate(req.user._id, update, { new: true });
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/users/:id (admin only)
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    await AuditLog.create({ action: 'USER_DELETED', module: 'Users', performedBy: req.user._id, ip: req.ip });
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/users/pending
exports.getPendingMembers = async (req, res) => {
  try {
    const pending = await User.find({ role: 'member', status: 'pending' }).sort({ createdAt: -1 });
    res.json({ success: true, data: pending });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/users/stats
exports.getUserStats = async (req, res) => {
  try {
    const [totalMembers, activeMembers, pendingMembers, totalLibrarians] = await Promise.all([
      User.countDocuments({ role: 'member' }),
      User.countDocuments({ role: 'member', status: 'active' }),
      User.countDocuments({ role: 'member', status: 'pending' }),
      User.countDocuments({ role: 'librarian' })
    ]);
    res.json({ success: true, data: { totalMembers, activeMembers, pendingMembers, totalLibrarians } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
