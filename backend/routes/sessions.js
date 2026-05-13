const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const misc = require('../controllers/miscController');
router.use(protect);
router.get('/my',  misc.getSessions);
router.get('/all', authorize('admin'), misc.getAllActiveSessions);
router.delete('/:userId/:sessionId', authorize('admin'), misc.terminateSession);
module.exports = router;
