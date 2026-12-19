import express from 'express';
import {
  createEvent,
  getAllEvents,
  getEventById,
} from '../controllers/eventController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getAllEvents);
router.get('/:id', getEventById);
router.post('/', protect, adminOnly, createEvent);

export default router;
