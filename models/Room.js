const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  location: { type: String },
  capacity: { type: Number, required: true },
  amenities: [{ type: String }],
  floor: { type: String },
  isAvailable: { type: Boolean, default: true },
  pricePerHour: { type: Number, default: 0 },
  createdBy: { type: String },
  contactPerson: {
    name: { type: String },
    phone: { type: String },
    email: { type: String }
  },
  imageUrl: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Room', RoomSchema);
