import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import Event from '../models/Event.js';
import Booking from '../models/Booking.js';
import User from '../models/User.js';

// Auth Controllers
export const registerAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if admin already exists
    const adminExists = await Admin.findOne({ email });
    if (adminExists) {
      return res.status(400).json({ message: 'Admin already exists' });
    }

    // Create admin (password will be hashed by Admin model pre-save hook)
    const admin = await Admin.create({
      name,
      email,
      password,
      role: 'admin',
    });

    if (admin) {
      const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, {
        expiresIn: '1d',
      });

      res.status(201).json({
        token,
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
        },
      });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log(`[adminLogin] attempt for ${email}`);
    const admin = await Admin.findOne({ email });
    console.log(`[adminLogin] admin found: ${!!admin}`);

    if (!admin) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Debug: show stored hash prefix and length (local dev only)
    try {
      console.log(`[adminLogin] stored hash prefix: ${admin.password?.slice(0, 10)}`);
      console.log(`[adminLogin] stored hash length: ${admin.password?.length}`);
    } catch (e) {
      console.log('[adminLogin] could not read stored password hash');
    }

    // Use model method for comparison (delegates to bcrypt)
    const isMatch = await admin.comparePassword(password);
    console.log(`[adminLogin] password match: ${isMatch}`);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, {
      expiresIn: '1d',
    });

    res.json({
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAdminProfile = async (req, res) => {
  try {
    // protect middleware already attaches the user/admin to req.user (without password)
    if (!req.user) {
      return res.status(404).json({ message: 'Admin not found' });
    }
    res.json(req.user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Dashboard Stats
export const getDashboardStats = async (req, res) => {
  try {
    // Get overall stats
    const [
      totalEvents,
      totalBookings,
      totalUsers,
      totalRevenue,
      recentEvents,
      recentBookings,
      upcomingEvents,
    ] = await Promise.all([
      Event.countDocuments(),
      Booking.countDocuments(),
      User.countDocuments(),
      Booking.aggregate([
        { $match: { status: 'confirmed' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      Event.find().sort({ createdAt: -1 }).limit(5),
      Booking.find()
        .populate('event user')
        .sort({ createdAt: -1 })
        .limit(5),
      Event.find({ status: 'upcoming' }).limit(5),
    ]);

    // Get event status distribution
    const eventsByStatus = await Event.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    // Get booking status distribution
    const bookingsByStatus = await Booking.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      totalEvents,
      totalBookings,
      totalUsers,
      totalRevenue: totalRevenue[0]?.total || 0,
      recentEvents,
      recentBookings,
      upcomingEvents,
      eventsByStatus: eventsByStatus.reduce(
        (acc, curr) => ({ ...acc, [curr._id]: curr.count }),
        { upcoming: 0, ongoing: 0, completed: 0, cancelled: 0 }
      ),
      bookingsByStatus: bookingsByStatus.reduce(
        (acc, curr) => ({ ...acc, [curr._id]: curr.count }),
        { pending: 0, confirmed: 0, cancelled: 0 }
      ),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Event Management
export const getEvents = async (req, res) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const createEvent = async (req, res) => {
  try {
    const event = new Event(req.body);
    await event.save();
    res.status(201).json(event);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json(event);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    // Delete associated bookings
    await Booking.deleteMany({ event: req.params.id });
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateEventStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json(event);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Booking Management
export const getBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('event user')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('event user');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('event user');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // If booking is cancelled, restore ticket quantities
    if (status === 'cancelled') {
      const event = await Event.findById(booking.event);
      booking.tickets.forEach((ticket) => {
        const category = event.ticketCategories.find(
          (cat) => cat.name === ticket.category
        );
        if (category) {
          category.remaining += ticket.quantity;
        }
      });
      await event.save();
    }

    res.json(booking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// User Management
export const getUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.params.id })
      .populate('event')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Dev-only: seed an admin account (useful for local testing)
export const seedAdmin = async (req, res) => {
  try {
    if (process.env.NODE_ENV !== 'development') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { name = 'Dev Admin', email = 'devanshagrawal01813@gmail.com', password = 'qwerty123' } = req.body || {};

    // Remove existing admin with this email so we recreate it cleanly
    await Admin.deleteMany({ email });

    const admin = await Admin.create({ name, email, password, role: 'admin' });

    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: '1d' });

    res.status(201).json({
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};