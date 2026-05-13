const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const misc = require('../controllers/miscController');
router.get('/book/:bookId', protect, misc.getBookCopies);
router.put('/:id/status',   protect, authorize('admin','librarian'), misc.updateCopyStatus);
module.exports = router;
