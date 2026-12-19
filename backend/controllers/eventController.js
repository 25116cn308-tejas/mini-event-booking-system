import mongoose from 'mongoose';
import Event from '../models/Event.js';

/**
 * Parses and validates a non-negative (or positive) integer field.
 */
const parseSeatCount = (value, minValue) => {
  if (typeof value === 'boolean' || value === '' || value === null) {
    return null;
  }
  const num = Number(value);
  if (!Number.isInteger(num) || num < minValue) {
    return null;
  }
  return num;
};

/**
 * @desc    Create a new event (Admin only)
 * @route   POST /api/events
 * @access  Private/Admin
 */
export const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      location,
      totalSeats,
      availableSeats,
    } = req.body || {};

    if (
      typeof title !== 'string' ||
      typeof description !== 'string' ||
      typeof location !== 'string' ||
      !date ||
      totalSeats === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, date, location, and totalSeats are required',
      });
    }

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const trimmedLocation = location.trim();

    if (trimmedTitle.length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Event title must be at least 3 characters long',
      });
    }

    if (!trimmedDescription) {
      return res.status(400).json({
        success: false,
        message: 'Event description cannot be empty',
      });
    }

    if (!trimmedLocation) {
      return res.status(400).json({
        success: false,
        message: 'Event location cannot be empty',
      });
    }

    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid event date',
      });
    }

    const parsedTotalSeats = parseSeatCount(totalSeats, 1);
    if (parsedTotalSeats === null) {
      return res.status(400).json({
        success: false,
        message: 'totalSeats must be an integer of at least 1',
      });
    }

    let parsedAvailableSeats = parsedTotalSeats;
    if (availableSeats !== undefined) {
      parsedAvailableSeats = parseSeatCount(availableSeats, 0);
      if (parsedAvailableSeats === null) {
        return res.status(400).json({
          success: false,
          message: 'availableSeats must be a non-negative integer',
        });
      }
      if (parsedAvailableSeats > parsedTotalSeats) {
        return res.status(400).json({
          success: false,
          message: 'availableSeats cannot exceed totalSeats',
        });
      }
    }

    const event = await Event.create({
      title: trimmedTitle,
      description: trimmedDescription,
      date: parsedDate,
      location: trimmedLocation,
      totalSeats: parsedTotalSeats,
      availableSeats: parsedAvailableSeats,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: 'Event created successfully',
      event,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', '),
      });
    }

    console.error('Create event error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error while creating event',
    });
  }
};

/**
 * @desc    Fetch all events (optionally filter only events with available seats)
 * @route   GET /api/events
 * @access  Public
 */
export const getAllEvents = async (req, res) => {
  try {
    const filter = req.query.onlyAvailable === 'true'
      ? { availableSeats: { $gt: 0 } }
      : {};

    const events = await Event.find(filter)
      .populate('createdBy', 'name email')
      .sort({ date: 1 });

    return res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    console.error('Get all events error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching events',
    });
  }
};

/**
 * @desc    Fetch a single event by ID
 * @route   GET /api/events/:id
 * @access  Public
 */
export const getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID',
      });
    }

    const event = await Event.findById(id).populate('createdBy', 'name email');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    return res.status(200).json({
      success: true,
      event,
    });
  } catch (error) {
    console.error('Get event by ID error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching event',
    });
  }
};
