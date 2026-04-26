const express = require('express');
const router = express.Router();
const {
  getEvents, getEvent, createEvent, updateEvent, deleteEvent,
  addVendorToEvent, removeVendorFromEvent,
} = require('../controllers/eventController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const { validateEvent, validateUpdateEvent } = require('../validators/eventValidator');

router.get('/', authenticate, getEvents);
router.get('/:id', authenticate, getEvent);
router.post('/', authenticate, authorize('admin', 'manager'), validateEvent, createEvent);
router.put('/:id', authenticate, authorize('admin', 'manager'), validateUpdateEvent, updateEvent);
router.delete('/:id', authenticate, authorize('admin'), deleteEvent);
router.post('/:id/vendors', authenticate, authorize('admin', 'manager'), addVendorToEvent);
router.delete('/:id/vendors/:vendorId', authenticate, authorize('admin', 'manager'), removeVendorFromEvent);

module.exports = router;
