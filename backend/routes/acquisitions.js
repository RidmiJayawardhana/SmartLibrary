const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/libraryController');
router.use(protect, authorize('admin','librarian'));
router.get('/',  ctrl.getAcquisitions);
router.post('/', ctrl.createAcquisition);
module.exports = router;
