// ─── routes/categories.js ────────────────────────────────────────────────────
const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const misc = require('../controllers/miscController');

const catRouter = express.Router();
catRouter.get('/',     misc.getCategories);
catRouter.post('/',    protect, authorize('admin','librarian'), misc.createCategory);
catRouter.put('/:id',  protect, authorize('admin','librarian'), misc.updateCategory);
catRouter.delete('/:id', protect, authorize('admin'), misc.deleteCategory);
module.exports.categories = catRouter;

// ─── routes/bookCopies.js ─────────────────────────────────────────────────────
const copiesRouter = express.Router();
copiesRouter.get('/book/:bookId',  protect, misc.getBookCopies);
copiesRouter.put('/:id/status',   protect, authorize('admin','librarian'), misc.updateCopyStatus);
module.exports.bookCopies = copiesRouter;

// ─── routes/borrows.js ────────────────────────────────────────────────────────
const borrowCtrl = require('../controllers/borrowController');
const borrowsRouter = express.Router();
borrowsRouter.use(protect);
borrowsRouter.get('/',                     authorize('admin','librarian'), borrowCtrl.getBorrows);
borrowsRouter.get('/overdue',              authorize('admin','librarian'), borrowCtrl.getOverdue);
borrowsRouter.get('/member/:memberId',     borrowCtrl.getMemberBorrows);
borrowsRouter.post('/',                    authorize('admin','librarian'), borrowCtrl.borrowBook);
borrowsRouter.put('/:id/return',           authorize('admin','librarian'), borrowCtrl.returnBook);
borrowsRouter.put('/:id/renew',            borrowCtrl.renewBook);
module.exports.borrows = borrowsRouter;

// ─── routes/reservations.js ──────────────────────────────────────────────────
const libCtrl = require('../controllers/libraryController');
const resRouter = express.Router();
resRouter.use(protect);
resRouter.get('/',           authorize('admin','librarian'), libCtrl.getReservations);
resRouter.post('/',          libCtrl.createReservation);
resRouter.put('/:id/cancel', libCtrl.cancelReservation);
module.exports.reservations = resRouter;

// ─── routes/fines.js ──────────────────────────────────────────────────────────
const finesRouter = express.Router();
finesRouter.use(protect);
finesRouter.get('/',                  authorize('admin','librarian'), libCtrl.getFines);
finesRouter.get('/member/:memberId',  libCtrl.getMemberFines);
finesRouter.put('/:id/waive',         authorize('admin','librarian'), libCtrl.waiveFine);
module.exports.fines = finesRouter;

// ─── routes/payments.js ───────────────────────────────────────────────────────
const paymentsRouter = express.Router();
paymentsRouter.use(protect);
paymentsRouter.get('/',              authorize('admin','librarian'), libCtrl.getPayments);
paymentsRouter.post('/',             authorize('admin','librarian'), libCtrl.createPayment);
paymentsRouter.post('/initiate-online', libCtrl.initiateOnlinePayment);
module.exports.payments = paymentsRouter;

// ─── routes/memberships.js ───────────────────────────────────────────────────
const membershipsRouter = express.Router();
membershipsRouter.use(protect);
membershipsRouter.get('/',     authorize('admin','librarian'), libCtrl.getMemberships);
membershipsRouter.post('/',    authorize('admin','librarian'), libCtrl.createMembership);
module.exports.memberships = membershipsRouter;

// ─── routes/suppliers.js ─────────────────────────────────────────────────────
const suppliersRouter = express.Router();
suppliersRouter.use(protect, authorize('admin'));
suppliersRouter.get('/',       libCtrl.getSuppliers);
suppliersRouter.post('/',      libCtrl.createSupplier);
suppliersRouter.put('/:id',    libCtrl.updateSupplier);
suppliersRouter.delete('/:id', libCtrl.deleteSupplier);
module.exports.suppliers = suppliersRouter;

// ─── routes/acquisitions.js ──────────────────────────────────────────────────
const acquisitionsRouter = express.Router();
acquisitionsRouter.use(protect, authorize('admin','librarian'));
acquisitionsRouter.get('/',   libCtrl.getAcquisitions);
acquisitionsRouter.post('/',  libCtrl.createAcquisition);
module.exports.acquisitions = acquisitionsRouter;

// ─── routes/notifications.js ─────────────────────────────────────────────────
const notifsRouter = express.Router();
notifsRouter.use(protect);
notifsRouter.get('/',              misc.getMyNotifications);
notifsRouter.put('/:id/read',      misc.markRead);
notifsRouter.put('/mark-all-read', misc.markAllRead);
notifsRouter.post('/announce',     authorize('admin','librarian'), misc.sendAnnouncement);
module.exports.notifications = notifsRouter;

// ─── routes/feedback.js ───────────────────────────────────────────────────────
const feedbackRouter = express.Router();
feedbackRouter.use(protect);
feedbackRouter.get('/',              authorize('admin','librarian'), misc.getFeedback);
feedbackRouter.post('/',             authorize('member'), misc.createFeedback);
feedbackRouter.put('/:id/respond',   authorize('admin','librarian'), misc.respondToFeedback);
feedbackRouter.put('/:id/moderate',  authorize('admin'), misc.moderateFeedback);
module.exports.feedback = feedbackRouter;

// ─── routes/reports.js ───────────────────────────────────────────────────────
const reportsRouter = express.Router();
reportsRouter.use(protect, authorize('admin','librarian'));
reportsRouter.get('/dashboard',        misc.getDashboardStats);
reportsRouter.get('/most-borrowed',    misc.getMostBorrowedBooks);
reportsRouter.get('/monthly-borrows',  misc.getMonthlyBorrowStats);
reportsRouter.get('/financial',        misc.getFinancialReport);
reportsRouter.get('/inventory',        misc.getInventoryReport);
reportsRouter.get('/active-members',   misc.getActiveMembers);
reportsRouter.get('/export/excel',     misc.exportExcel);
module.exports.reports = reportsRouter;

// ─── routes/audit.js ─────────────────────────────────────────────────────────
const auditRouter = express.Router();
auditRouter.use(protect, authorize('admin'));
auditRouter.get('/', misc.getAuditLogs);
module.exports.audit = auditRouter;

// ─── routes/settings.js ──────────────────────────────────────────────────────
const settingsRouter = express.Router();
settingsRouter.get('/', misc.getSettings);
settingsRouter.put('/', protect, authorize('admin'), misc.updateSettings);
settingsRouter.put('/single', protect, authorize('admin'), misc.updateSetting);
module.exports.settings = settingsRouter;

// ─── routes/sessions.js ──────────────────────────────────────────────────────
const sessionsRouter = express.Router();
sessionsRouter.use(protect);
sessionsRouter.get('/my',     misc.getSessions);
sessionsRouter.get('/all',    authorize('admin'), misc.getAllActiveSessions);
sessionsRouter.delete('/:userId/:sessionId', authorize('admin'), misc.terminateSession);
module.exports.sessions = sessionsRouter;
