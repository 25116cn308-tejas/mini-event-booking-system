import express from 'express';
import { bookEvent, getMyBookings } from '../controllers/bookingController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/my-bookings', protect, getMyBookings);
router.get('/', protect, getMyBookings);
router.post('/', protect, bookEvent);
router.post('/:eventId', protect, bookEvent);

export default router;
