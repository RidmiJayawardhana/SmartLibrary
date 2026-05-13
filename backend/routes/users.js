const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');
const { uploadProfile } = require('../middleware/upload');

router.use(protect);

router.get('/stats',                   authorize('admin', 'librarian'), ctrl.getUserStats);
router.get('/members',                 authorize('admin', 'librarian'), ctrl.getMembers);
router.get('/members/pending',         authorize('admin', 'librarian'), ctrl.getPendingMembers);
router.get('/librarians',              authorize('admin'), ctrl.getLibrarians);
router.post('/librarians',             authorize('admin'), ctrl.createLibrarian);
router.put('/profile',                 uploadProfile.single('profileImage'), ctrl.updateProfile);
router.get('/:id',                     authorize('admin', 'librarian'), ctrl.getUser);
router.put('/:id/approve',             authorize('admin', 'librarian'), ctrl.approveUser);
router.put('/:id/suspend',             authorize('admin', 'librarian'), ctrl.suspendUser);
router.put('/:id/activate',            authorize('admin', 'librarian'), ctrl.activateUser);
router.delete('/:id',                  authorize('admin'), ctrl.deleteUser);

module.exports = router;
