const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const misc = require('../controllers/miscController');
router.get('/',       misc.getCategories);
router.post('/',      protect, authorize('admin','librarian'), misc.createCategory);
router.put('/:id',    protect, authorize('admin','librarian'), misc.updateCategory);
router.delete('/:id', protect, authorize('admin'), misc.deleteCategory);
module.exports = router;
