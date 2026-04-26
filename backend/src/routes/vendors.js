const express = require('express');
const router = express.Router();
const {
  getVendors, getVendor, createVendor, updateVendor,
  deleteVendor, uploadPortfolio, rateVendor,
} = require('../controllers/vendorController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const { validateVendor, validateUpdateVendor } = require('../validators/vendorValidator');
const { upload } = require('../config/cloudinary');

router.get('/', authenticate, getVendors);
router.get('/:id', authenticate, getVendor);
router.post('/', authenticate, authorize('admin', 'manager'), validateVendor, createVendor);
router.put('/:id', authenticate, authorize('admin', 'manager'), validateUpdateVendor, updateVendor);
router.delete('/:id', authenticate, authorize('admin'), deleteVendor);
router.post('/:id/portfolio', authenticate, authorize('admin', 'manager'), upload.single('image'), uploadPortfolio);
router.post('/:id/rate', authenticate, rateVendor);

module.exports = router;
