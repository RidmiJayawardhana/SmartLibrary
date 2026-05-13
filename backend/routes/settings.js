const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const misc = require('../controllers/miscController');
router.get('/', misc.getSettings);
router.put('/', protect, authorize('admin'), misc.updateSettings);
router.put('/single', protect, authorize('admin'), misc.updateSetting);
module.exports = router;
