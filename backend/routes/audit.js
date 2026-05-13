const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const misc = require('../controllers/miscController');
router.use(protect, authorize('admin'));
router.get('/', misc.getAuditLogs);
module.exports = router;
