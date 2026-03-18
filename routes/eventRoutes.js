const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const adminAuth = require('../middleware/adminAuth');

router.post('/', adminAuth, eventController.createEvent);
router.get('/', eventController.getEvents);
router.get('/:id', eventController.getEventById);
router.put('/:id', adminAuth, eventController.updateEvent);
router.delete('/:id', adminAuth, eventController.deleteEvent);

module.exports = router;
