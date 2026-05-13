const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/libraryController');
router.use(protect);
router.get('/',   authorize('admin','librarian'), ctrl.getMemberships);
router.post('/',  authorize('admin','librarian'), ctrl.createMembership);
module.exports = router;
