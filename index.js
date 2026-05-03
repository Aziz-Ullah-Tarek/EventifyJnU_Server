require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const mongoURI = process.env.MONGO_URI;

mongoose.connect(mongoURI, {
  serverApi: {
    version: '1',
    strict: true,
    deprecationErrors: true,
  }
})
.then(() => console.log('Pinged your deployment. You successfully connected to MongoDB Atlas!'))
.catch((err) => console.log('MongoDB connection error:', err));

// Models
const Event = require('./models/Event');
const Room = require('./models/Room');
const RoomBooking = require('./models/RoomBooking');
const VolunteerApplication = require('./models/VolunteerApplication');
const User = require('./models/User');

// Basic Route
app.get('/', (req, res) => {
  res.send('EventifyJnU API is running...');
});

// API Routes

// 1. Get all events
app.get('/api/events', async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.status(200).json(events);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching events', error });
  }
});

// Get volunteer specific events
app.get('/api/volunteer/events', async (req, res) => {
  try {
    const events = await Event.find({ hiringVolunteers: true }).sort({ date: 1 });
    res.status(200).json(events);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching volunteer events', error });
  }
});

// 1.5 Get single event by ID
app.get('/api/events/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.status(200).json(event);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching event details', error });
  }
});

// 2. Create a single new event
app.post('/api/events', async (req, res) => {
  try {
    const newEvent = new Event(req.body);
    const savedEvent = await newEvent.save();
    res.status(201).json(savedEvent);
  } catch (error) {
    res.status(500).json({ message: 'Error creating event', error });
  }
});

// 3. Seed database with professional sample events
app.post('/api/events/seed', async (req, res) => {
  const sampleEvents = [
    {
      title: 'JnU Tech Fest 2026',
      description: 'Annual University Tech Festival featuring hackathons, project showcases, and tech talks from industry leaders.',
      date: new Date('2026-06-15T09:00:00Z'),
      location: 'JnU Main Auditorium',
      organizer: 'Computer Science Department',
      isPaid: false,
      price: 0,
      capacity: 500,
      imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&h=300&fit=crop',
      hiringVolunteers: true,
      volunteerRoles: [
        {
          role: 'Technical Assistant',
          description: 'Help with equipment setup, troubleshooting during presentations, and managing hackathon participants.',
          requirements: 'Basic knowledge of computers, networking, and presentation tools. Punctuality is key.',
          benefits: 'Experience working behind the scenes of a large tech event, networking with industry guests, and a certificate of appreciation.',
          spots: 10,
          filledSpots: 2
        },
        {
          role: 'Event Coordinator',
          description: 'Assist in managing guest registrations, directing attendees, and maintaining the schedule.',
          requirements: 'Good communication skills, leadership potential, and availability for the full day.',
          benefits: 'Leadership experience, free lunch, event t-shirt, and participation certificate.',
          spots: 5,
          filledSpots: 0
        }
      ]
    },
    {
      title: 'Career Fair & Networking',
      description: 'Connect with top companies hiring graduates and interns right here on campus. Bring your resumes!',
      date: new Date('2026-07-20T10:00:00Z'),
      location: 'Central Field, JnU',
      organizer: 'Career Placement Cell',
      isPaid: false,
      price: 0,
      capacity: 1000,
      imageUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600&h=300&fit=crop',
      hiringVolunteers: true,
      volunteerRoles: [
        {
          role: 'Company Liaison',
          description: 'Act as a point of contact for assigned companies, helping them set up booths and providing support.',
          requirements: 'Excellent interpersonal skills, professional attire, and knowledge of the campus layout.',
          benefits: 'Direct networking with corporate HRs, professional development, and resume building.',
          spots: 15,
          filledSpots: 5
        }
      ]
    },
    {
      title: 'Advanced React Native Workshop',
      description: 'A 2-day intensive hands-on workshop covering React Native, Expo, and backend integration for mobile app development.',
      date: new Date('2026-05-18T10:00:00Z'),
      location: 'CSE Lab 2',
      organizer: 'JnU IT Society',
      isPaid: true,
      price: 500,
      capacity: 50,
      imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&h=300&fit=crop',
      hiringVolunteers: true,
      volunteerRoles: [
        {
          role: 'Workshop Mentor',
          description: 'Help participants during coding exercises, debugging issues, and explaining concepts.',
          requirements: 'Proficiency in JavaScript and React. Prior experience with mobile dev preferred.',
          benefits: 'Deepen technical knowledge, get paid a small stipend, and certificate of mentorship.',
          spots: 5,
          filledSpots: 1
        }
      ]
    },
    {
      title: 'Annual Cultural Night',
      description: 'A beautiful evening celebrating the diverse culture, music, and talents of our university students.',
      date: new Date('2026-08-05T18:00:00Z'),
      location: 'Open Air Stage',
      organizer: 'JnU Cultural Club',
      isPaid: true,
      price: 200,
      capacity: 800,
      imageUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=300&fit=crop',
      hiringVolunteers: true,
      volunteerRoles: [
        {
          role: 'Stage Manager Assistant',
          description: 'Help coordinate performers, manage backstage flow, and assist with sound/light cues.',
          requirements: 'Interest in performing arts, ability to work in a fast-paced environment.',
          benefits: 'Backstage access, meeting performers, and event experience.',
          spots: 8,
          filledSpots: 0
        }
      ]
    }
  ];

  try {
    // Optional: Clear existing events first if you want a fresh start
    await Event.deleteMany({});
    
    const createdEvents = await Event.insertMany(sampleEvents);
    res.status(201).json({ message: 'Sample professional events added successfully!', count: createdEvents.length, events: createdEvents });
  } catch (error) {
    res.status(500).json({ message: 'Error seeding events', error });
  }
});

// ============================================
// VOLUNTEER API ROUTES
// ============================================

// Submit volunteer application
app.post('/api/volunteer/apply', async (req, res) => {
  try {
    const { event, role, applicantName, applicantEmail, applicantPhone, applicantDept, experience } = req.body;
    
    // Check if event exists
    const targetEvent = await Event.findById(event);
    if (!targetEvent) return res.status(404).json({ message: 'Event not found' });

    // Create application
    const application = new VolunteerApplication({
      event,
      role,
      applicantName,
      applicantEmail,
      applicantPhone,
      applicantDept,
      experience
    });

    await application.save();

    // Increment filledSpots for the role in the Event model
    const roleIndex = targetEvent.volunteerRoles.findIndex(r => r.role === role);
    if (roleIndex !== -1) {
      if (targetEvent.volunteerRoles[roleIndex].filledSpots >= targetEvent.volunteerRoles[roleIndex].spots) {
        return res.status(400).json({ message: 'This volunteer role is already full' });
      }
      targetEvent.volunteerRoles[roleIndex].filledSpots += 1;
      await targetEvent.save();
    }

    res.status(201).json({ message: 'Volunteer application submitted successfully!', application });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting volunteer application', error });
  }
});

// Get volunteer applications for an event (admin view)
app.get('/api/volunteer/applications/:eventId', async (req, res) => {
  try {
    const applications = await VolunteerApplication.find({ event: req.params.eventId }).sort({ createdAt: -1 });
    res.status(200).json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching applications', error });
  }
});

// Get volunteer applications by email (for a student to see their own status)
app.get('/api/volunteer/my-applications/:email', async (req, res) => {
  try {
    const applications = await VolunteerApplication.find({ applicantEmail: req.params.email })
      .populate('event', 'title date location')
      .sort({ createdAt: -1 });
    res.status(200).json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching your applications', error });
  }
});

// ============================================
// ROOM BOOKING API ROUTES
// ============================================

// Get all room bookings
app.get('/api/bookings', async (req, res) => {
  try {
    const bookings = await RoomBooking.find().populate('room').sort({ createdAt: -1 });
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching bookings', error });
  }
});

// Get bookings by user (organizer email)
app.get('/api/bookings/user/:email', async (req, res) => {
  try {
    // Note: We use the organizer field to store email in this context
    const bookings = await RoomBooking.find({ organizer: req.params.email }).populate('room').sort({ createdAt: -1 });
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching your bookings', error });
  }
});

// Create a new room booking
app.post('/api/bookings', async (req, res) => {
  try {
    const newBooking = new RoomBooking(req.body);
    const savedBooking = await newBooking.save();
    res.status(201).json(savedBooking);
  } catch (error) {
    res.status(500).json({ message: 'Error creating room booking', error });
  }
});

// Get single booking by ID
app.get('/api/bookings/:id', async (req, res) => {
  try {
    const booking = await RoomBooking.findById(req.params.id).populate('room');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.status(200).json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching booking details', error });
  }
});

// Update booking status (e.g., cancel)
app.patch('/api/bookings/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const updatedBooking = await RoomBooking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!updatedBooking) return res.status(404).json({ message: 'Booking not found' });
    res.status(200).json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: 'Error updating booking status', error });
  }
});

// Cancel booking (compat with frontend)
app.post('/api/bookings/:id/cancel', async (req, res) => {
  try {
    const updatedBooking = await RoomBooking.findByIdAndUpdate(
      req.params.id,
      { status: 'cancelled' },
      { new: true }
    );
    if (!updatedBooking) return res.status(404).json({ message: 'Booking not found' });
    res.status(200).json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: 'Error cancelling booking', error });
  }
});

// ============================================
// ROOM MANAGEMENT API ROUTES
// ============================================

// Get all rooms
app.get('/api/rooms', async (req, res) => {
  try {
    const rooms = await Room.find().sort({ name: 1 });
    res.status(200).json(rooms);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching rooms', error });
  }
});

// Get single room by ID
app.get('/api/rooms/:id', async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.status(200).json(room);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching room details', error });
  }
});

// Create a new room
app.post('/api/rooms', async (req, res) => {
  try {
    const newRoom = new Room(req.body);
    const savedRoom = await newRoom.save();
    res.status(201).json(savedRoom);
  } catch (error) {
    res.status(500).json({ message: 'Error creating room', error });
  }
});

// Update room
app.put('/api/rooms/:id', async (req, res) => {
  try {
    const updatedRoom = await Room.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedRoom) return res.status(404).json({ message: 'Room not found' });
    res.status(200).json(updatedRoom);
  } catch (error) {
    res.status(500).json({ message: 'Error updating room', error });
  }
});

// Delete room
app.delete('/api/rooms/:id', async (req, res) => {
  try {
    const deletedRoom = await Room.findByIdAndDelete(req.params.id);
    if (!deletedRoom) return res.status(404).json({ message: 'Room not found' });
    res.status(200).json({ message: 'Room deleted successfully', room: deletedRoom });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting room', error });
  }
});

// Seed rooms database with sample rooms
app.post('/api/rooms/seed', async (req, res) => {
  const sampleRooms = [
    {
      name: 'JnU Official Auditorium',
      description: 'Main auditorium for large events, conferences, and lectures. Equipped with modern audio-visual systems.',
      location: 'JnU Official Auditorium',
      capacity: 2000,
      amenities: ['Projector', 'Sound System', 'Microphone', 'AC', 'Cameras'],
      floor: 'Ground',
      isAvailable: true,
      pricePerHour: 0,
      createdBy: 'admin',
      contactPerson: { name: 'Mr. Ahmed', phone: '+88-XXX-XXXXXX', email: 'auditorium@jnu.ac.bd' },
      imageUrl: 'https://images.unsplash.com/photo-1535016120754-88f00569355d?w=600&h=300&fit=crop'
    },
    {
      name: 'Virtual Classroom',
      description: 'Online classroom facility with streaming and recording capabilities. Perfect for hybrid events.',
      location: 'Virtual Classroom',
      capacity: 500,
      amenities: ['WiFi', 'AC', 'Microphone', 'Cameras'],
      floor: 'Virtual',
      isAvailable: true,
      pricePerHour: 0,
      createdBy: 'admin',
      contactPerson: { name: 'Ms. Fatima', phone: '+88-XXX-XXXXXX', email: 'virtual@jnu.ac.bd' },
      imageUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=300&fit=crop'
    },
    {
      name: 'SW Lab',
      description: 'Software development lab with computers and workstations. Ideal for practical sessions and workshops.',
      location: 'SW Lab',
      capacity: 80,
      amenities: ['WiFi', 'AC', 'Projector', 'Whiteboard', 'Chairs'],
      floor: 'Third',
      isAvailable: true,
      pricePerHour: 0,
      createdBy: 'admin',
      contactPerson: { name: 'Dr. Hasan', phone: '+88-XXX-XXXXXX', email: 'swlab@jnu.ac.bd' },
      imageUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=300&fit=crop'
    },
    {
      name: 'Conference Room A',
      description: 'Medium-sized conference room suitable for meetings and seminars.',
      location: 'Main Hall',
      capacity: 100,
      amenities: ['Projector', 'Whiteboard', 'AC', 'WiFi', 'Tables', 'Chairs'],
      floor: 'Second',
      isAvailable: true,
      pricePerHour: 0,
      createdBy: 'admin',
      contactPerson: { name: 'Mr. Khan', phone: '+88-XXX-XXXXXX', email: 'confroom@jnu.ac.bd' },
      imageUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=300&fit=crop'
    },
    {
      name: 'Conference Room B',
      description: 'Intimate conference room for small meetings and discussions.',
      location: 'Main Hall',
      capacity: 30,
      amenities: ['Projector', 'AC', 'WiFi', 'Tables', 'Chairs'],
      floor: 'Second',
      isAvailable: true,
      pricePerHour: 0,
      createdBy: 'admin',
      contactPerson: { name: 'Ms. Rina', phone: '+88-XXX-XXXXXX', email: 'confroom@jnu.ac.bd' },
      imageUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=300&fit=crop'
    }
  ];

  try {
    const createdRooms = await Room.insertMany(sampleRooms);
    res.status(201).json({ 
      message: 'Sample rooms added successfully!', 
      count: createdRooms.length, 
      rooms: createdRooms 
    });
  } catch (error) {
    res.status(500).json({ message: 'Error seeding rooms', error });
  }
});

// ============================================
// ROOM BOOKING API ROUTES
// ============================================

// Get all room bookings with filters
app.get('/api/bookings', async (req, res) => {
  try {
    const { roomId, userId, status, dateFrom, dateTo } = req.query;
    let filter = {};

    if (roomId) filter.room = roomId;
    if (userId) filter['bookedBy.userId'] = userId;
    if (status) filter.status = status;
    if (dateFrom || dateTo) {
      filter.startDateTime = {};
      if (dateFrom) filter.startDateTime.$gte = new Date(dateFrom);
      if (dateTo) filter.startDateTime.$lte = new Date(dateTo);
    }

    const bookings = await RoomBooking.find(filter)
      .populate('room')
      .populate('event')
      .sort({ startDateTime: 1 });
    
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching bookings', error });
  }
});

// Get single booking by ID
app.get('/api/bookings/:id', async (req, res) => {
  try {
    const booking = await RoomBooking.findById(req.params.id)
      .populate('room')
      .populate('event');
    
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.status(200).json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching booking details', error });
  }
});

// Create a new room booking
app.post('/api/bookings', async (req, res) => {
  try {
    const { startDateTime, endDateTime, room } = req.body;
    
    // Validate date range
    const start = new Date(startDateTime);
    const end = new Date(endDateTime);
    
    if (start >= end) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    // Check for overlapping bookings
    const overlappingBooking = await RoomBooking.findOne({
      room,
      status: { $in: ['Pending', 'Approved'] },
      $or: [
        { startDateTime: { $lt: end, $gte: start } },
        { endDateTime: { $gt: start, $lte: end } },
        { startDateTime: { $lte: start }, endDateTime: { $gte: end } }
      ]
    });

    if (overlappingBooking) {
      return res.status(409).json({ 
        message: 'Room is already booked for this time period',
        conflictingBooking: overlappingBooking
      });
    }

    // Calculate duration and total cost
    const durationMs = end - start;
    const durationHours = durationMs / (1000 * 60 * 60);
    const roomData = await Room.findById(room);
    const totalCost = durationHours * (roomData?.pricePerHour || 0);

    const newBooking = new RoomBooking({
      ...req.body,
      duration: durationHours,
      totalCost: totalCost
    });

    const savedBooking = await newBooking.save();
    await savedBooking.populate(['room', 'event']);
    
    res.status(201).json(savedBooking);
  } catch (error) {
    res.status(500).json({ message: 'Error creating booking', error });
  }
});

// Update room booking
app.put('/api/bookings/:id', async (req, res) => {
  try {
    const booking = await RoomBooking.findById(req.params.id);
    
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    // If updating dates, recalculate duration and cost
    if (req.body.startDateTime || req.body.endDateTime) {
      const start = new Date(req.body.startDateTime || booking.startDateTime);
      const end = new Date(req.body.endDateTime || booking.endDateTime);
      
      if (start >= end) {
        return res.status(400).json({ message: 'End date must be after start date' });
      }

      const durationMs = end - start;
      const durationHours = durationMs / (1000 * 60 * 60);
      const roomData = await Room.findById(booking.room);
      
      req.body.duration = durationHours;
      req.body.totalCost = durationHours * (roomData?.pricePerHour || 0);
    }

    const updatedBooking = await RoomBooking.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate(['room', 'event']);

    res.status(200).json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: 'Error updating booking', error });
  }
});

// Approve room booking
app.put('/api/bookings/:id/approve', async (req, res) => {
  try {
    const { adminId, adminName, remarks } = req.body;
    
    const updatedBooking = await RoomBooking.findByIdAndUpdate(
      req.params.id,
      {
        status: 'Approved',
        approvedBy: {
          adminId,
          adminName,
          approvedAt: new Date(),
          remarks
        }
      },
      { new: true }
    ).populate(['room', 'event']);

    res.status(200).json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: 'Error approving booking', error });
  }
});

// Reject room booking
app.put('/api/bookings/:id/reject', async (req, res) => {
  try {
    const { adminId, adminName, reason } = req.body;
    
    const updatedBooking = await RoomBooking.findByIdAndUpdate(
      req.params.id,
      {
        status: 'Rejected',
        approvedBy: {
          adminId,
          adminName,
          approvedAt: new Date(),
          remarks: reason
        }
      },
      { new: true }
    ).populate(['room', 'event']);

    res.status(200).json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: 'Error rejecting booking', error });
  }
});

// Cancel room booking
app.put('/api/bookings/:id/cancel', async (req, res) => {
  try {
    const { reason } = req.body;
    
    const updatedBooking = await RoomBooking.findByIdAndUpdate(
      req.params.id,
      {
        status: 'Cancelled',
        cancellationReason: reason,
        cancelledAt: new Date()
      },
      { new: true }
    ).populate(['room', 'event']);

    res.status(200).json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: 'Error cancelling booking', error });
  }
});

// Delete room booking
app.delete('/api/bookings/:id', async (req, res) => {
  try {
    const deletedBooking = await RoomBooking.findByIdAndDelete(req.params.id);
    
    if (!deletedBooking) return res.status(404).json({ message: 'Booking not found' });
    
    res.status(200).json({ 
      message: 'Booking deleted successfully', 
      booking: deletedBooking 
    });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting booking', error });
  }
});

// Check room availability for a time period
app.post('/api/rooms/:id/availability', async (req, res) => {
  try {
    const { startDateTime, endDateTime } = req.body;
    const start = new Date(startDateTime);
    const end = new Date(endDateTime);

    const overlappingBookings = await RoomBooking.find({
      room: req.params.id,
      status: { $in: ['Pending', 'Approved'] },
      $or: [
        { startDateTime: { $lt: end, $gte: start } },
        { endDateTime: { $gt: start, $lte: end } },
        { startDateTime: { $lte: start }, endDateTime: { $gte: end } }
      ]
    });

    const isAvailable = overlappingBookings.length === 0;
    
    res.status(200).json({
      isAvailable,
      conflictingBookings: overlappingBookings
    });
  } catch (error) {
    res.status(500).json({ message: 'Error checking availability', error });
  }
});

// Get booking statistics
app.get('/api/bookings/stats/summary', async (req, res) => {
  try {
    const totalBookings = await RoomBooking.countDocuments();
    const pendingBookings = await RoomBooking.countDocuments({ status: 'Pending' });
    const approvedBookings = await RoomBooking.countDocuments({ status: 'Approved' });
    const completedBookings = await RoomBooking.countDocuments({ status: 'Completed' });
    
    res.status(200).json({
      total: totalBookings,
      pending: pendingBookings,
      approved: approvedBookings,
      completed: completedBookings
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching statistics', error });
  }
});

// ============================================
// USER API ROUTES
// ============================================

// Sync user from Firebase (Create or Update)
app.post('/api/users/sync', async (req, res) => {
  try {
    const { email, name, photoURL, studentID } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    let user = await User.findOne({ email: email.toLowerCase() });

    if (user) {
      // Update existing user info
      user.name = name || user.name;
      user.photoURL = photoURL || user.photoURL;
      if (studentID) user.studentID = studentID;
      user.updatedAt = new Date();
      await user.save();
      return res.status(200).json({ message: 'User updated successfully', user });
    } else {
      // Create new user
      const newUser = new User({
        email: email.toLowerCase(),
        name: name || 'User',
        photoURL: photoURL || '',
        studentID: studentID || '',
        role: 'student' // Default role
      });
      await newUser.save();
      return res.status(201).json({ message: 'User created successfully', user: newUser });
    }
  } catch (error) {
    console.error('Error syncing user:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

// Get user by email
app.get('/api/users/:email', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user', error: error.message });
  }
});

// Update user role (Admin only - for future implementation)
app.put('/api/users/:email/role', async (req, res) => {
  try {
    const { role } = req.body;
    if (!['student', 'moderator', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const user = await User.findOneAndUpdate(
      { email: req.params.email.toLowerCase() },
      { role, updatedAt: new Date() },
      { new: true }
    );

    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json({ message: 'User role updated', user });
  } catch (error) {
    res.status(500).json({ message: 'Error updating user role', error: error.message });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});