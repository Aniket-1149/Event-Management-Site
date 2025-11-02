import Event from '../models/Event.js';

// @desc    Get all events
// @route   GET /api/events
// @access  Public
export const getEvents = async (req, res) => {
  try {
    const events = await Event.find({});
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get event by ID
// @route   GET /api/events/:id
// @access  Public
export const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (event) {
      res.json(event);
    } else {
      res.status(404);
      throw new Error('Event not found');
    }
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

// @desc    Create a new event
// @route   POST /api/events
// @access  Private/Admin
export const createEvent = async (req, res) => {
  try {
    const {
      name,
      description,
      venue,
      date,
      capacity,
      ticketCategories,
    } = req.body;

    // Set initial remaining tickets equal to quantity for each category
    const processedTicketCategories = ticketCategories.map(category => ({
      ...category,
      remaining: category.quantity
    }));

    const event = await Event.create({
      name,
      description,
      venue,
      date,
      capacity,
      ticketCategories: processedTicketCategories,
    });

    res.status(201).json(event);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update an event
// @route   PUT /api/events/:id
// @access  Private/Admin
export const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (event) {
      const {
        name,
        description,
        venue,
        date,
        capacity,
        ticketCategories,
        status,
      } = req.body;

      event.name = name || event.name;
      event.description = description || event.description;
      event.venue = venue || event.venue;
      event.date = date || event.date;
      event.capacity = capacity || event.capacity;
      event.ticketCategories = ticketCategories || event.ticketCategories;
      event.status = status || event.status;

      const updatedEvent = await event.save();
      res.json(updatedEvent);
    } else {
      res.status(404);
      throw new Error('Event not found');
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete an event
// @route   DELETE /api/events/:id
// @access  Private/Admin
export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (event) {
      await event.deleteOne();
      res.json({ message: 'Event removed' });
    } else {
      res.status(404);
      throw new Error('Event not found');
    }
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};