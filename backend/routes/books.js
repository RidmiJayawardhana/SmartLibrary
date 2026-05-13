const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/bookController');
const { protect, authorize } = require('../middleware/auth');
const { uploadBookCover, uploadCSV } = require('../middleware/upload');

router.get('/',                   ctrl.getBooks);
router.get('/stats',              protect, authorize('admin','librarian'), ctrl.getBookStats);
router.get('/recommendations/:memberId', protect, ctrl.getRecommendations);
router.get('/:id',                ctrl.getBook);
router.get('/:id/qr',             protect, ctrl.getBookQR);
router.post('/',                  protect, authorize('admin','librarian'), uploadBookCover.single('coverImage'), ctrl.createBook);
router.put('/:id',                protect, authorize('admin','librarian'), uploadBookCover.single('coverImage'), ctrl.updateBook);
router.delete('/:id',             protect, authorize('admin','librarian'), ctrl.deleteBook);
router.post('/bulk-import',       protect, authorize('admin','librarian'), uploadCSV.single('file'), ctrl.bulkImport);
router.post('/:id/rate',          protect, authorize('member'), ctrl.rateBook);

module.exports = router;
