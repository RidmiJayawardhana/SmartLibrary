const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/libraryController');
router.use(protect);
router.get('/',           authorize('admin','librarian'), ctrl.getReservations);
router.post('/',          ctrl.createReservation);
router.put('/:id/cancel', ctrl.cancelReservation);
module.exports = router;
