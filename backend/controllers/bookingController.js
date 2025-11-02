import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import { createPaymentOrder, verifyPayment } from '../utils/paymentVerification.js';
import { generateQRCode } from '../utils/generateQRCode.js';
import { sendTicketEmail } from '../utils/sendEmail.js';

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private
export const createBooking = async (req, res) => {
  try {
    const { eventId, ticketCategory, quantity } = req.body;

    // Check event availability
    const event = await Event.findById(eventId);
    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    // Find the selected ticket category
    const selectedCategory = event.ticketCategories.find(
      (cat) => cat.name === ticketCategory
    );

    if (!selectedCategory) {
      res.status(400);
      throw new Error('Invalid ticket category');
    }

    // Check ticket availability
    if (selectedCategory.remaining < quantity) {
      res.status(400);
      throw new Error('Not enough tickets available');
    }

    // Calculate total amount
    const totalAmount = selectedCategory.price * quantity;

    // Payment integration temporarily disabled
    // Will implement Razorpay later
    const order = await createPaymentOrder(totalAmount);

    // Create booking with auto-confirmed status for now
    const booking = await Booking.create({
      user: req.user._id,
      event: eventId,
      ticketCategory,
      quantity,
      totalAmount,
      paymentId: order.id,
      status: 'confirmed', // Auto-confirming for now
      paymentStatus: 'pending',
      qrCode: '', // Will be updated after payment
    });

    res.status(201).json({
      bookingId: booking._id,
      orderId: order.id,
      amount: totalAmount,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Verify payment and update booking
// @route   POST /api/bookings/verify-payment
// @access  Private
export const verifyBookingPayment = async (req, res) => {
  try {
    const { bookingId, razorpayPaymentId, razorpayOrderId, razorpaySignature } =
      req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    // Payment verification temporarily disabled
    // Will implement Razorpay verification later
    const isValid = true; // Auto-verify for now

    // Update event ticket count
    const event = await Event.findById(booking.event);
    const categoryIndex = event.ticketCategories.findIndex(
      (cat) => cat.name === booking.ticketCategory
    );
    event.ticketCategories[categoryIndex].remaining -= booking.quantity;
    await event.save();
    
    // Auto-update booking status
    booking.status = 'confirmed';
    booking.paymentStatus = 'completed';

    // Generate QR code
    const qrCode = await generateQRCode(booking);

    // Update booking
    booking.paymentStatus = 'completed';
    booking.paymentId = razorpayPaymentId;
    booking.qrCode = qrCode;
    await booking.save();

    // Send email with ticket
    await sendTicketEmail(req.user.email, {
      name: event.name,
      venue: event.venue,
      date: event.date,
      ticketCategory: booking.ticketCategory,
      quantity: booking.quantity,
    }, qrCode);

    res.json({ message: 'Payment verified and booking completed' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get user bookings
// @route   GET /api/bookings/my
// @access  Private
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('event', 'name venue date')
      .sort('-createdAt');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all bookings
// @route   GET /api/bookings
// @access  Private/Admin
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({})
      .populate('user', 'name email')
      .populate('event', 'name venue date')
      .sort('-createdAt');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};