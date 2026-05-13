// routes/auth.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register',       ctrl.register);
router.post('/login',          ctrl.login);
router.post('/forgot-password',ctrl.forgotPassword);
router.post('/reset-password', ctrl.resetPassword);
router.put('/change-password', protect, ctrl.changePassword);
router.post('/setup-2fa',      protect, ctrl.setup2FA);
router.post('/verify-2fa',     protect, ctrl.verify2FA);
router.post('/disable-2fa',    protect, ctrl.disable2FA);
router.get('/me',              protect, ctrl.getMe);

module.exports = router;
