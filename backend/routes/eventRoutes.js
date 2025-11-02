import express from 'express';
import {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} from '../controllers/eventController.js';
import { protect, isAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getEvents)
  .post(protect, isAdmin, createEvent);

router.route('/:id')
  .get(getEventById)
  .put(protect, isAdmin, updateEvent)
  .delete(protect, isAdmin, deleteEvent);

export default router;