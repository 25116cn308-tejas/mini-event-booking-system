import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Event from '../models/Event.js';

/**
 * @desc    Book a seat for an event (Logged-in users only)
 * @route   POST /api/bookings or POST /api/bookings/:eventId
 * @access  Private
 */
export const bookEvent = async (req, res) => {
  try {
    const eventId = req.params.eventId || req.body?.eventId;
    const userId = req.user._id;

    if (!eventId || !mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid event ID is required',
      });
    }

    // Fast-path check for duplicate booking by the same user
    const existingBooking = await Booking.findOne({
      userId,
      eventId,
      status: 'confirmed',
    });

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: 'You have already booked this event',
      });
    }

    // Atomically verify availableSeats > 0 and decrement by 1 to prevent overbooking
    const updatedEvent = await Event.findOneAndUpdate(
      { _id: eventId, availableSeats: { $gt: 0 } },
      { $inc: { availableSeats: -1 } },
      { new: true }
    );

    if (!updatedEvent) {
      const eventExists = await Event.exists({ _id: eventId });
      if (!eventExists) {
        return res.status(404).json({
          success: false,
          message: 'Event not found',
        });
      }

      return res.status(400).json({
        success: false,
        message: 'Housefull',
      });
    }

    let booking;
    try {
      booking = await Booking.create({
        userId,
        eventId,
        status: 'confirmed',
      });
    } catch (createError) {
      // Roll back the decremented seat if creating the booking record fails
      await Event.updateOne({ _id: eventId }, { $inc: { availableSeats: 1 } });

      if (createError.code === 11000) {
        return res.status(409).json({
          success: false,
          message: 'You have already booked this event',
        });
      }

      throw createError;
    }

    const populatedBooking = await Booking.findById(booking._id).populate(
      'eventId',
      'title description date location totalSeats availableSeats'
    );

    return res.status(201).json({
      success: true,
      message: 'Event booked successfully',
      booking: populatedBooking,
    });
  } catch (error) {
    console.error('Book event error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error while booking event',
    });
  }
};

/**
 * @desc    Fetch bookings of the logged-in user with populated event details
 * @route   GET /api/bookings/my-bookings (and GET /api/bookings)
 * @access  Private
 */
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate(
        'eventId',
        'title description date location totalSeats availableSeats'
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error('Get my bookings error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching bookings',
    });
  }
};
