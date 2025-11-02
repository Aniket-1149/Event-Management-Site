import express from 'express';
import {
  createBooking,
  verifyBookingPayment,
  getMyBookings,
  getAllBookings,
} from '../controllers/bookingController.js';
import { protect, isAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, createBooking)
  .get(protect, isAdmin, getAllBookings);

router.post('/verify-payment', protect, verifyBookingPayment);
router.get('/my', protect, getMyBookings);

export default router;