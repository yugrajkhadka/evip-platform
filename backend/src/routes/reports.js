const express = require('express');
const router = express.Router();
const {
  getVendorPerformance,
  getEventCostBreakdown,
  getProfitLoss,
  exportReport,
} = require('../controllers/reportController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/vendor-performance', authenticate, getVendorPerformance);
router.get('/event-costs', authenticate, getEventCostBreakdown);
router.get('/profit-loss', authenticate, getProfitLoss);
router.get('/export', authenticate, authorize('admin', 'manager'), exportReport);

module.exports = router;
