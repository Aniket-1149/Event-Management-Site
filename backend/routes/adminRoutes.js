import express from 'express';
import {
  registerAdmin,
  loginAdmin,
  getAdminProfile,
  getDashboardStats,
  getEvents,
  createEvent,
  getEventById,
  updateEvent,
  deleteEvent,
  updateEventStatus,
  getBookings,
  getBookingById,
  updateBookingStatus,
  getUsers,
  getUserById,
  updateUserStatus,
  getUserBookings,
} from '../controllers/adminController.js';
import { protect as authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Auth routes
// Dev-only seed endpoint to recreate a known admin (only in development)
router.post('/seed', (req, res) => {
  // Lazy import to avoid circular issues
  import('../controllers/adminController.js').then((mod) => mod.seedAdmin(req, res));
});
router.post('/register', registerAdmin);
router.post('/login', loginAdmin);
router.get('/profile', authMiddleware, getAdminProfile);

// Dashboard routes
router.get('/dashboard/stats', authMiddleware, getDashboardStats);

// Event management routes
router.get('/events', authMiddleware, getEvents);
router.post('/events', authMiddleware, createEvent);
router.get('/events/:id', authMiddleware, getEventById);
router.put('/events/:id', authMiddleware, updateEvent);
router.delete('/events/:id', authMiddleware, deleteEvent);
router.patch('/events/:id/status', authMiddleware, updateEventStatus);

// Booking management routes
router.get('/bookings', authMiddleware, getBookings);
router.get('/bookings/:id', authMiddleware, getBookingById);
router.patch('/bookings/:id/status', authMiddleware, updateBookingStatus);

// User management routes
router.get('/users', authMiddleware, getUsers);
router.get('/users/:id', authMiddleware, getUserById);
router.patch('/users/:id/status', authMiddleware, updateUserStatus);
router.get('/users/:id/bookings', authMiddleware, getUserBookings);

export default router;