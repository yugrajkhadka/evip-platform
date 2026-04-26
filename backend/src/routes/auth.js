const express = require('express');
const router = express.Router();
const { register, login, getProfile, updateProfile, listUsers, updateUser } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const { validateRegister, validateLogin, validateUpdateProfile } = require('../validators/authValidator');

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, validateUpdateProfile, updateProfile);
router.get('/users', authenticate, authorize('admin'), listUsers);
router.put('/users/:id', authenticate, authorize('admin'), updateUser);

module.exports = router;
