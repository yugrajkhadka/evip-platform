const express = require('express');
const router = express.Router();

router.use('/auth', require('./auth'));
router.use('/vendors', require('./vendors'));
router.use('/events', require('./events'));
router.use('/dashboard', require('./dashboard'));
router.use('/reports', require('./reports'));

module.exports = router;
