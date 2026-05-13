const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/libraryController');
router.use(protect);
router.get('/',                 authorize('admin','librarian'), ctrl.getFines);
router.get('/member/:memberId', ctrl.getMemberFines);
router.put('/:id/waive',        authorize('admin','librarian'), ctrl.waiveFine);
module.exports = router;
