const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  date: { type: Date, required: true },
  location: { type: String, required: true },
  organizer: { type: String, required: true },
  isPaid: { type: Boolean, default: false },
  price: { type: Number, default: 0 },
  capacity: { type: Number, required: true },
  registeredCount: { type: Number, default: 0 },
  imageUrl: { type: String },
  hiringVolunteers: { type: Boolean, default: false },
  volunteerRoles: [
    {
      role: { type: String },
      description: { type: String },
      requirements: { type: String },
      benefits: { type: String },
      schedule: { type: String },
      spots: { type: Number },
      filledSpots: { type: Number, default: 0 }
    }
  ],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Event', EventSchema);
