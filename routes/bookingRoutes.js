const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const adminAuth = require('../middleware/adminAuth');

router.post('/', bookingController.createBooking);
router.get('/', adminAuth, bookingController.getBookings);
router.get('/:id', adminAuth, bookingController.getBookingById);
router.delete('/:id', adminAuth, bookingController.cancelBooking);

module.exports = router;
